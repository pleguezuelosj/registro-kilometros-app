/**
 * SyncProvider - Componente para sincronización automática de viajes con backend
 * Maneja:
 * - Envío de viajes pendientes al backend (tRPC)
 * - Carga de viajes del backend
 * - Sincronización automática cuando hay conexión
 */

import React, { useEffect, useCallback } from 'react';
import { useAppContext } from '@/lib/app-context';
import { trpc } from '@/lib/trpc';
import { Trip } from '@/types';

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, dispatch, currentWorkerId } = useAppContext();

  // Mutation para crear viaje en backend
  const createTripMutation = trpc.trips.create.useMutation();

  /**
   * Enviar un viaje individual al backend
   */
  const sendTripToBackend = useCallback(
    async (trip: Trip): Promise<boolean> => {
      if (!currentWorkerId) {
        console.log('[SyncProvider] No hay trabajador actual, saltando sincronización');
        return false;
      }

      try {
        console.log('[SyncProvider] Enviando viaje al backend:', trip.id);

        const fecha = typeof trip.fecha === 'string' ? new Date(trip.fecha) : trip.fecha;

        await createTripMutation.mutateAsync({
          trabajadorId: currentWorkerId,
          vehiculoId: trip.vehiculoId,
          fecha,
          kmInicial: parseInt(trip.kmInicial.toString(), 10),
          kmFinal: parseInt(trip.kmFinal.toString(), 10),
          origen: trip.origen,
          destino: trip.destino,
          notas: trip.notas,
        });

        console.log('[SyncProvider] Viaje enviado exitosamente:', trip.id);
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        console.error('[SyncProvider] Error enviando viaje:', errorMessage);
        return false;
      }
    },
    [currentWorkerId, createTripMutation]
  );

  /**
   * Sincronizar viajes pendientes
   */
  const syncPendingTrips = useCallback(async () => {
    if (!currentWorkerId) {
      console.log('[SyncProvider] No hay trabajador actual, saltando sincronización');
      return;
    }

    const pendingTrips = state.trips.filter((t) => !t.sincronizado);
    if (pendingTrips.length === 0) {
      console.log('[SyncProvider] No hay viajes pendientes de sincronizar');
      return;
    }

    console.log(`[SyncProvider] Sincronizando ${pendingTrips.length} viaje(s)...`);

    let successCount = 0;
    const syncedTrips: string[] = [];

    for (const trip of pendingTrips) {
      const success = await sendTripToBackend(trip);
      if (success) {
        successCount++;
        syncedTrips.push(trip.id);
      }
    }

    // Actualizar estado local: marcar viajes como sincronizados
    if (syncedTrips.length > 0) {
      const updatedTrips = state.trips.map((trip) =>
        syncedTrips.includes(trip.id) ? { ...trip, sincronizado: true } : trip
      );
      dispatch({ type: 'SET_TRIPS', payload: updatedTrips });
      console.log(`[SyncProvider] Sincronización completada: ${successCount}/${pendingTrips.length}`);
    }
  }, [state.trips, currentWorkerId, dispatch, sendTripToBackend]);

  /**
   * Sincronizar cada 30 segundos si hay viajes pendientes
   */
  useEffect(() => {
    const interval = setInterval(() => {
      syncPendingTrips();
    }, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, [syncPendingTrips]);

  return <>{children}</>;
};
