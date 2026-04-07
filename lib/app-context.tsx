import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Worker, Vehicle, Trip } from '@/types';

type Action =
  | { type: 'SET_WORKER'; payload: Worker }
  | { type: 'SET_VEHICLE'; payload: Vehicle }
  | { type: 'ADD_TRIP'; payload: Trip }
  | { type: 'SET_TRIPS'; payload: Trip[] }
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'RESET' };

const initialState: AppState = {
  worker: null,
  vehicle: null,
  trips: [],
  isOnboarded: false,
};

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
  setWorker: (worker: Worker) => Promise<void>;
  setVehicle: (vehicle: Vehicle) => Promise<void>;
  addTrip: (trip: Trip) => Promise<void>;
  loadState: () => Promise<void>;
  resetState: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Cargar estado desde AsyncStorage al montar
  useEffect(() => {
    loadState();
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

  const resetState = async () => {
    dispatch({ type: 'RESET' });
    await AsyncStorage.removeItem('appState');
  };

  const value: AppContextType = {
    state,
    dispatch,
    setWorker,
    setVehicle,
    addTrip,
    loadState,
    resetState,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
