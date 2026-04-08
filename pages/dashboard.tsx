import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { trpc } from '@/lib/trpc';
import { useRouter } from 'expo-router';
import type { Trip } from '@/drizzle/schema';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'workers'>('pending');

  // Queries
  const { data: pendingTrips = [], isLoading: loadingPending } = trpc.trips.listPending.useQuery(
    undefined,
    { enabled: isAuthenticated && activeTab === 'pending' }
  );

  const { data: allTrips = [], isLoading: loadingAll } = trpc.trips.listAll.useQuery(
    undefined,
    { enabled: isAuthenticated && activeTab === 'all' }
  );

  const { data: workers = [], isLoading: loadingWorkers } = trpc.workers.list.useQuery(
    undefined,
    { enabled: isAuthenticated && activeTab === 'workers' }
  );

  // Mutations
  const updateStatusMutation = trpc.trips.updateStatus.useMutation({
    onSuccess: () => {
      // Refetch pending trips
      trpc.useContext().trips.listPending.invalidate();
      trpc.useContext().trips.listAll.invalidate();
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    router.push('/login' as any);
    return null;
  }

  const handleApproveTrip = (tripId: string) => {
    updateStatusMutation.mutate({ id: tripId, estado: 'validado' });
  };

  const handleRejectTrip = (tripId: string) => {
    updateStatusMutation.mutate({ id: tripId, estado: 'rechazado' });
  };

  const handleLogout = () => {
    logout();
    router.push('/login' as any);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'validado':
        return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">Validado</span>;
      case 'rechazado':
        return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">Rechazado</span>;
      default:
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">Pendiente</span>;
    }
  };

  const getTotalKm = (trips: Trip[]) => {
    return trips.reduce((sum, trip) => sum + (parseFloat(trip.kmFinal.toString()) - parseFloat(trip.kmInicial.toString())), 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Panel de Supervisión</h1>
            <p className="text-gray-600 mt-1">Bienvenido, {user?.name || 'Supervisor'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Viajes Pendientes</dt>
                  <dd className="text-lg font-medium text-gray-900">{pendingTrips.length}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Viajes Validados</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {allTrips.filter(t => t.estado === 'validado').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Trabajadores</dt>
                  <dd className="text-lg font-medium text-gray-900">{workers.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Viajes Pendientes
              </button>
              <button
                onClick={() => setActiveTab('all')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'all'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Todos los Viajes
              </button>
              <button
                onClick={() => setActiveTab('workers')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'workers'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Trabajadores
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'pending' && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Viajes Pendientes de Validación</h3>
                {loadingPending ? (
                  <p className="text-gray-500">Cargando...</p>
                ) : pendingTrips.length === 0 ? (
                  <p className="text-gray-500">No hay viajes pendientes</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ruta</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Km</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {pendingTrips.map((trip) => (
                          <tr key={trip.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(trip.fecha).toLocaleDateString('es-ES')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {trip.origen} → {trip.destino}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {(parseFloat(trip.kmFinal.toString()) - parseFloat(trip.kmInicial.toString())).toFixed(1)} km
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                              <button
                                onClick={() => handleApproveTrip(trip.id)}
                                disabled={updateStatusMutation.isPending}
                                className="text-green-600 hover:text-green-900 disabled:opacity-50"
                              >
                                Validar
                              </button>
                              <button
                                onClick={() => handleRejectTrip(trip.id)}
                                disabled={updateStatusMutation.isPending}
                                className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              >
                                Rechazar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'all' && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Todos los Viajes</h3>
                <p className="text-gray-600 mb-4">Total: {getTotalKm(allTrips).toFixed(1)} km registrados</p>
                {loadingAll ? (
                  <p className="text-gray-500">Cargando...</p>
                ) : allTrips.length === 0 ? (
                  <p className="text-gray-500">No hay viajes registrados</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ruta</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Km</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {allTrips.map((trip) => (
                          <tr key={trip.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(trip.fecha).toLocaleDateString('es-ES')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {trip.origen} → {trip.destino}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {(parseFloat(trip.kmFinal.toString()) - parseFloat(trip.kmInicial.toString())).toFixed(1)} km
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {getStatusBadge(trip.estado)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'workers' && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Trabajadores</h3>
                {loadingWorkers ? (
                  <p className="text-gray-500">Cargando...</p>
                ) : workers.length === 0 ? (
                  <p className="text-gray-500">No hay trabajadores registrados</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {workers.map((worker) => (
                      <div key={worker.id} className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900">{worker.nombre}</h4>
                        <p className="text-sm text-gray-600">{worker.email}</p>
                        <p className="text-sm text-gray-600">{worker.telefono}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          Registrado: {new Date(worker.fechaRegistro).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
