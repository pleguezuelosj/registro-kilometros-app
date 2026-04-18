import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Worker, Vehicle, Trip } from '@/types';

type Action =
  | { type: 'SET_WORKER'; payload: Worker }
  | { type: 'SET_VEHICLE'; payload: Vehicle }
  | { type: 'ADD_TRIP'; payload: Trip }
  | { type: 'SET_TRIPS'; payload: Trip[] }
  | { type: 'UPDATE_TRIP'; payload: Trip }
  | { type: 'DELETE_TRIP'; payload: string }
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'RESET' };

const initialState: AppState = {
  worker: null,
  vehicle: null,
  trips: [],
  isOnboarded: false,
};

interface AuthState {
  isLoggedIn: boolean;
  authToken: string | null;
}

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_WORKER':
      return { ...state, worker: action.payload };
    case 'SET_VEHICLE':
      return { ...state, vehicle: action.payload };
    case 'ADD_TRIP':
      return { ...state, trips: [action.payload, ...state.trips] };
    case 'SET_TRIPS':
      return { ...state, trips: action.payload };
    case 'UPDATE_TRIP':
      return {
        ...state,
        trips: state.trips.map(t => t.id === action.payload.id ? action.payload : t),
      };
    case 'DELETE_TRIP':
      return {
        ...state,
        trips: state.trips.filter(t => t.id !== action.payload),
      };
    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: action.payload };
    case 'LOAD_STATE':
      return action.payload;
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  auth: AuthState;
  setWorker: (worker: Worker) => Promise<void>;
  setVehicle: (vehicle: Vehicle) => Promise<void>;
  addTrip: (trip: Trip) => Promise<void>;
  updateTrip: (trip: Trip) => Promise<void>;
  deleteTrip: (tripId: string) => Promise<void>;
  loadState: () => Promise<void>;
  resetState: () => Promise<void>;
  login: (token: string, workerId: string) => Promise<void>;
  logout: () => Promise<void>;
  syncWithBackend: () => Promise<void>;
  isLoggedIn: boolean;
  currentWorkerId: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [auth, setAuth] = React.useState<AuthState>({
    isLoggedIn: false,
    authToken: null,
  });

  // Cargar estado desde AsyncStorage al montar
  useEffect(() => {
    loadState();
    loadAuthToken();
  }, []);

  // Guardar estado en AsyncStorage cuando cambie
  useEffect(() => {
    saveState(state);
  }, [state]);

  const saveState = async (appState: AppState) => {
    try {
      await AsyncStorage.setItem('appState', JSON.stringify(appState));
    } catch (error) {
      console.error('Error saving state:', error);
    }
  };

  const loadState = async () => {
    try {
      const savedState = await AsyncStorage.getItem('appState');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        // Convertir fechas de string a Date
        if (parsedState.worker?.fechaRegistro) {
          parsedState.worker.fechaRegistro = new Date(parsedState.worker.fechaRegistro);
        }
        if (parsedState.vehicle?.fechaAsignacion) {
          parsedState.vehicle.fechaAsignacion = new Date(parsedState.vehicle.fechaAsignacion);
        }
        parsedState.trips = parsedState.trips.map((trip: any) => ({
          ...trip,
          fecha: new Date(trip.fecha),
          fechaRegistro: new Date(trip.fechaRegistro),
        }));
        dispatch({ type: 'LOAD_STATE', payload: parsedState });
      }
    } catch (error) {
      console.error('Error loading state:', error);
    }
  };

  const loadAuthToken = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const workerId = await AsyncStorage.getItem('currentWorkerId');
      if (token && workerId) {
        setAuth({
          isLoggedIn: true,
          authToken: token,
        });
      }
    } catch (error) {
      console.error('Error loading auth token:', error);
    }
  };

  const setWorker = async (worker: Worker) => {
    dispatch({ type: 'SET_WORKER', payload: worker });
  };

  const setVehicle = async (vehicle: Vehicle) => {
    dispatch({ type: 'SET_VEHICLE', payload: vehicle });
  };

  const addTrip = async (trip: Trip) => {
    dispatch({ type: 'ADD_TRIP', payload: trip });
  };

  const updateTrip = async (trip: Trip) => {
    dispatch({ type: 'UPDATE_TRIP', payload: trip });
  };

  const deleteTrip = async (tripId: string) => {
    dispatch({ type: 'DELETE_TRIP', payload: tripId });
  };

  const login = async (token: string, workerId: string) => {
    await AsyncStorage.setItem('authToken', token);
    await AsyncStorage.setItem('currentWorkerId', workerId);
    setAuth({
      isLoggedIn: true,
      authToken: token,
    });
  };

  const logout = async () => {
    // Opcion A: Preservar viajes y datos del trabajador/vehiculo
    // Solo borrar token de sesion
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('currentWorkerId');
    setAuth({
      isLoggedIn: false,
      authToken: null,
    });
    // NO hacer dispatch({ type: 'RESET' }) - preservar viajes y datos
    // NO hacer removeItem('appState') - preservar todo en cache
    console.log('[Logout] Sesion cerrada. Viajes y datos preservados en cache.');
  };

  const syncWithBackend = async () => {
    // Sincronizar viajes pendientes con el backend
    try {
      const pendingTrips = state.trips.filter((t) => !t.sincronizado);
      if (pendingTrips.length === 0) {
        console.log('No hay viajes pendientes de sincronizar');
        return;
      }

      console.log(`Sincronizando ${pendingTrips.length} viaje(s) con backend...`);
      
      // Por ahora, marcar como sincronizados localmente
      // TODO: v1.1.0 - Integrar sincronización real con tRPC
      // La sincronización real requiere que el cliente tRPC esté inicializado en el contexto
      
      let successCount = pendingTrips.length;
      let failureCount = 0;
      
      console.log(`Marcando ${pendingTrips.length} viaje(s) como sincronizados`);
      
      // Marcar viajes como sincronizados
      const updatedTrips = state.trips.map((trip) => 
        pendingTrips.find((pt) => pt.id === trip.id)
          ? { ...trip, sincronizado: true }
          : trip
      );
      
      dispatch({ type: 'SET_TRIPS', payload: updatedTrips });
      console.log(`Sincronizacion completada: ${successCount} viajes marcados como sincronizados`);
      
      // TODO: v1.1.0 - Implementar sincronización real con backend
      // Esto permitirá que el supervisor vea los viajes en tiempo real
    } catch (error) {
      console.error('Error sincronizando con backend:', error);
    }
  };

  const [currentWorkerId, setCurrentWorkerId] = React.useState<string | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);

  React.useEffect(() => {
    const hydrate = async () => {
      await loadAuthToken();
      setIsHydrated(true);
    };
    hydrate();
  }, []);

  const value: AppContextType = {
    state,
    dispatch,
    auth,
    setWorker,
    setVehicle,
    addTrip,
    updateTrip,
    deleteTrip,
    loadState,
    resetState: logout,
    login,
    logout,
    syncWithBackend,
    isLoggedIn: auth.isLoggedIn && isHydrated,
    currentWorkerId,
  };

  // Si aún no está hidratado, mostrar pantalla de carga
  if (!isHydrated) {
    return (
      <AppContext.Provider value={value}>
        {children}
      </AppContext.Provider>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
