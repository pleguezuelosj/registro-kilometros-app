/**
 * Tipos compartidos para la aplicación de Registro de Kilómetros
 */

export interface Worker {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  vehiculoId: string | null;
  fechaRegistro: Date;
}

export interface Vehicle {
  id: string;
  marca: string;
  modelo: string;
  matricula: string;
  kmIniciales: number;
  trabajadorId: string;
  fechaAsignacion: Date;
}

export interface Trip {
  id: string;
  trabajadorId: string;
  vehiculoId: string;
  fecha: Date;
  kmInicial: number;
  kmFinal: number;
  origen: string;
  destino: string;
  notas?: string;
  estado: 'pendiente' | 'validado' | 'rechazado';
  fechaRegistro: Date;
  sincronizado?: boolean; // true si se ha sincronizado con backend, false si está pendiente
}

export interface AppState {
  worker: Worker | null;
  vehicle: Vehicle | null;
  trips: Trip[];
  isOnboarded: boolean;
}
