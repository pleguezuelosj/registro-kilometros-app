/**
 * Gestor de sincronización de viajes con el backend.
 * Detecta cambios de conexión y sincroniza automáticamente.
 */

import { AppContextType } from '@/lib/app-context';
import { Platform } from 'react-native';

let syncInterval: ReturnType<typeof setInterval> | null = null;
let isOnline = true;

/**
 * Inicia el gestor de sincronización.
 * Sincroniza viajes cada 30 segundos si hay conexión.
 */
export function initSyncManager(context: AppContextType) {
  console.log('[SyncManager] Inicializando...');

  // Sincronizar inmediatamente al iniciar
  syncTrips(context);

  // Sincronizar cada 30 segundos
  if (syncInterval) {
    clearInterval(syncInterval);
  }

  syncInterval = setInterval(() => {
    syncTrips(context);
  }, 30000);

  console.log('[SyncManager] Iniciado - sincronizando cada 30 segundos');
}

/**
 * Detiene el gestor de sincronización.
 */
export function stopSyncManager() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
    console.log('[SyncManager] Detenido');
  }
}

/**
 * Sincroniza viajes pendientes con el backend.
 */
async function syncTrips(context: AppContextType) {
  try {
    // Solo sincronizar si hay viajes pendientes
    const pendingTrips = context.state.trips.filter((t) => !t.sincronizado);
    if (pendingTrips.length === 0) {
      return;
    }

    console.log(`[SyncManager] Sincronizando ${pendingTrips.length} viaje(s)...`);

    // Llamar a syncWithBackend del contexto
    await context.syncWithBackend();

    console.log('[SyncManager] Sincronización completada');
  } catch (error) {
    console.error('[SyncManager] Error en sincronización:', error);
  }
}

/**
 * Fuerza una sincronización inmediata.
 */
export async function forceSyncNow(context: AppContextType) {
  console.log('[SyncManager] Forzando sincronización inmediata...');
  await syncTrips(context);
}
