import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppContext } from '@/lib/app-context';
import { ScreenContainer } from '@/components/screen-container';
import { useEffect } from 'react';

export default function HomeScreen() {
  const router = useRouter();
  const { state, isLoggedIn } = useAppContext();
  const { worker, vehicle, trips } = state;

  useEffect(() => {
    // Redirigir a onboarding si no esta logueado
    if (!isLoggedIn && router) {
      // Usar setTimeout para evitar navegacion durante el montaje
      const timer = setTimeout(() => {
        router.replace('/onboarding');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, router]);

  if (!isLoggedIn || !worker || !vehicle) {
    return (
      <ScreenContainer className="flex-1 justify-center items-center">
        <Text className="text-foreground">Cargando...</Text>
      </ScreenContainer>
    );
  }

  // Calcular kilómetros de hoy
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tripsToday = trips.filter((trip) => {
    const tripDate = new Date(trip.fecha);
    tripDate.setHours(0, 0, 0, 0);
    return tripDate.getTime() === today.getTime();
  });

  const kmToday = tripsToday.reduce((acc, trip) => acc + (trip.kmFinal - trip.kmInicial), 0);

  return (
    <ScreenContainer className="flex-1 p-6 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Hola, {worker.nombre}</Text>
            <Text className="text-base text-muted">
              {vehicle.marca} {vehicle.modelo} • {vehicle.matricula}
            </Text>
          </View>

          {/* Resumen de hoy */}
          <View className="bg-primary rounded-2xl p-6 gap-4">
            <Text className="text-sm font-semibold text-background opacity-90">Kilómetros Hoy</Text>
            <View className="flex-row items-baseline gap-2">
              <Text className="text-5xl font-bold text-background">{kmToday}</Text>
              <Text className="text-lg text-background opacity-75">km</Text>
            </View>
            <Text className="text-sm text-background opacity-75">
              {tripsToday.length} viaje{tripsToday.length !== 1 ? 's' : ''} registrado{tripsToday.length !== 1 ? 's' : ''}
            </Text>
          </View>

          {/* Botón principal */}
          <TouchableOpacity
            onPress={() => {
              router.push('/register-trip' as any);
            }}
            className="bg-primary px-8 py-6 rounded-2xl active:opacity-80"
          >
            <Text className="text-background font-bold text-center text-xl">
              + Registrar Viaje
            </Text>
          </TouchableOpacity>

          {/* Información del vehículo */}
          <View className="bg-surface rounded-2xl p-6 gap-4 border border-border">
            <Text className="text-lg font-bold text-foreground">Información del Vehículo</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Marca y Modelo</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {vehicle.marca} {vehicle.modelo}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Matrícula</Text>
                <Text className="text-sm font-semibold text-foreground">{vehicle.matricula}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Km Iniciales</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {vehicle.kmIniciales.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Últimos viajes */}
          {trips.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Últimos Viajes</Text>
              {trips.slice(0, 3).map((trip) => (
                <View key={trip.id} className="bg-surface rounded-xl p-4 border border-border">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {trip.origen} → {trip.destino}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {new Date(trip.fecha).toLocaleDateString('es-ES')}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-bold text-primary">
                        {(trip.kmFinal - trip.kmInicial).toFixed(1)} km
                      </Text>
                      <View
                        className={`mt-1 px-2 py-1 rounded ${
                          trip.estado === 'validado'
                            ? 'bg-success/20'
                            : trip.estado === 'rechazado'
                              ? 'bg-error/20'
                              : 'bg-warning/20'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            trip.estado === 'validado'
                              ? 'text-success'
                              : trip.estado === 'rechazado'
                                ? 'text-error'
                                : 'text-warning'
                          }`}
                        >
                          {trip.estado === 'validado'
                            ? 'Validado'
                            : trip.estado === 'rechazado'
                              ? 'Rechazado'
                              : 'Pendiente'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
