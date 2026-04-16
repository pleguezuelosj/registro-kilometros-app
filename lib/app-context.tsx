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

interface AppContextType {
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
        setAuth({ isLoggedIn: true, authToken: token });
        setCurrentWorkerId(workerId);
        // Cargar el estado guardado (worker, vehicle, trips)
        await loadState();
      }
    } catch (error) {
      console.error('Error loading auth token:', error);
    }
  };

  const setWorker = async (worker: Worker) => {
    dispatch({ type: 'SET_WORKER', payload: worker });
    dispatch({ type: 'SET_ONBOARDED', payload: true });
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
    setAuth({ isLoggedIn: true, authToken: token });
    await AsyncStorage.setItem('authToken', token);
    await AsyncStorage.setItem('currentWorkerId', workerId);
  };

  const logout = async () => {
    setAuth({ isLoggedIn: false, authToken: null });
    setCurrentWorkerId(null);
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('currentWorkerId');
    await AsyncStorage.removeItem('appState');
    dispatch({ type: 'RESET' });
  };

  const resetState = async () => {
    dispatch({ type: 'RESET' });
    await AsyncStorage.removeItem('appState');
  };

  const syncWithBackend = async () => {
    // Esta función sincronizará los datos con el backend
    // Se implementará cuando integremos con las APIs tRPC
    console.log('Sincronizando con backend...');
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
    resetState,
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
