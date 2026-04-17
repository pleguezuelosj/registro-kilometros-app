import { ScrollView, Text, View, FlatList, TouchableOpacity } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAppContext } from '@/lib/app-context';
import { useRouter } from 'expo-router';

export default function HistoryScreen() {
  const router = useRouter();
  const { state } = useAppContext();
  const { trips } = state;

  const sortedTrips = [...trips].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'validado':
        return 'bg-success/20';
      case 'rechazado':
        return 'bg-error/20';
      default:
        return 'bg-warning/20';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'validado':
        return 'text-success';
      case 'rechazado':
        return 'text-error';
      default:
        return 'text-warning';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'validado':
        return 'Validado';
      case 'rechazado':
        return 'Rechazado';
      default:
        return 'Pendiente';
    }
  };

  return (
    <ScreenContainer className="flex-1 p-6 bg-background">
      <View className="gap-4 flex-1">
        <View className="gap-2">
          <Text className="text-3xl font-bold text-foreground">Historial de Viajes</Text>
          <Text className="text-base text-muted">{trips.length} viaje{trips.length !== 1 ? 's' : ''} registrado{trips.length !== 1 ? 's' : ''}</Text>
        </View>

        {trips.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-lg text-muted text-center">
              No hay viajes registrados aún.{'\n'}Comienza registrando tu primer viaje.
            </Text>
          </View>
        ) : (
          <FlatList
            data={sortedTrips}
            keyExtractor={(item) => item.id}
            renderItem={({ item: trip }) => (
              <TouchableOpacity
                onPress={() => router.push(`/trip-detail?tripId=${trip.id}`)}
                activeOpacity={0.7}
              >
              <View className="bg-surface rounded-xl p-4 border border-border mb-3">
                <View>
                  <View className="flex-row justify-between items-start mb-3">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {trip.origen} → {trip.destino}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {new Date(trip.fecha).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View className={`${getStatusColor(trip.estado)} px-3 py-1 rounded-full`}>
                      <Text className={`text-xs font-semibold ${getStatusTextColor(trip.estado)}`}>
                        {getStatusLabel(trip.estado)}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row justify-between items-center">
                    <View className="flex-1">
                      <Text className="text-xs text-muted mb-1">Kilómetros</Text>
                      <Text className="text-lg font-bold text-primary">
                        {(trip.kmFinal - trip.kmInicial).toFixed(1)} km
                      </Text>
                    </View>
                    <View className="flex-1 items-end">
                      <Text className="text-xs text-muted mb-1">Detalles</Text>
                      <Text className="text-xs text-foreground font-semibold">
                        {trip.kmInicial.toFixed(0)} - {trip.kmFinal.toFixed(0)}
                      </Text>
                    </View>
                  </View>

                  {trip.sincronizado === false && (
                    <View className="mt-3 pt-3 border-t border-border">
                      <Text className="text-xs text-warning font-semibold">⚠ Pendiente de sincronizar</Text>
                    </View>
                  )}

                  {trip.notas && (
                    <View className="mt-3 pt-3 border-t border-border">
                      <Text className="text-xs text-muted mb-1">Notas</Text>
                      <Text className="text-xs text-foreground">{trip.notas}</Text>
                    </View>
                  )}
                </View>
              </View>
              </TouchableOpacity>
            )}
            scrollEnabled={false}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
