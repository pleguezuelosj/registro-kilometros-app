import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useAppContext } from '@/lib/app-context';
import { Trip } from '@/types';
import { generateUUID } from '@/lib/uuid-generator';

export default function RegisterTripScreen() {
  const router = useRouter();
  const { state, addTrip } = useAppContext();
  const { worker, vehicle, trips } = state;
  const [isLoading, setIsLoading] = useState(false);

  // Get last trip's final km or vehicle's initial km
  const lastTrip = trips.length > 0 ? trips[0] : null;
  const defaultKmInicial = lastTrip ? lastTrip.kmFinal : vehicle?.kmIniciales || 0;

  const [tripData, setTripData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    kmInicial: defaultKmInicial.toString(),
    kmFinal: '',
    origen: '',
    destino: '',
    notas: '',
  });

  const handleRegisterTrip = async () => {
    // Validación
    if (!tripData.kmFinal.trim() || !tripData.origen.trim() || !tripData.destino.trim()) {
      Alert.alert('Error', 'Por favor completa los campos requeridos');
      return;
    }

    const kmInicial = parseFloat(tripData.kmInicial);
    const kmFinal = parseFloat(tripData.kmFinal);

    if (isNaN(kmInicial) || isNaN(kmFinal)) {
      Alert.alert('Error', 'Por favor ingresa números válidos de kilómetros');
      return;
    }

    if (kmFinal <= kmInicial) {
      Alert.alert('Error', 'Los km finales deben ser mayores que los km iniciales');
      return;
    }

    try {
      setIsLoading(true);

      const trip: Trip = {
        id: generateUUID(),
        trabajadorId: worker!.id,
        vehiculoId: vehicle!.id,
        fecha: new Date(tripData.fecha),
        kmInicial,
        kmFinal,
        origen: tripData.origen,
        destino: tripData.destino,
        notas: tripData.notas || undefined,
        estado: 'pendiente',
        fechaRegistro: new Date(),
        sincronizado: false, // Marcar como pendiente de sincronizar
      };

      await addTrip(trip);

      Alert.alert('Éxito', 'Viaje registrado correctamente', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Hubo un error al registrar el viaje');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!worker || !vehicle) {
    return (
      <ScreenContainer className="flex-1 justify-center items-center">
        <Text className="text-foreground">Cargando...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1 p-6 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2 mb-4">
            <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-2 mb-4">
              <Text className="text-2xl text-primary">←</Text>
              <Text className="text-base text-primary font-semibold">Volver</Text>
            </TouchableOpacity>
            <Text className="text-3xl font-bold text-foreground">Registrar Viaje</Text>
            <Text className="text-base text-muted">
              {vehicle.marca} {vehicle.modelo}
            </Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {/* Fecha */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Fecha</Text>
              <TextInput
                value={tripData.fecha}
                onChangeText={(text) => setTripData({ ...tripData, fecha: text })}
                placeholder="YYYY-MM-DD"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            {/* Km Iniciales */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Km Iniciales</Text>
              <TextInput
                value={tripData.kmInicial}
                onChangeText={(text) => setTripData({ ...tripData, kmInicial: text })}
                keyboardType="decimal-pad"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            {/* Km Finales */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Km Finales *</Text>
              <TextInput
                value={tripData.kmFinal}
                onChangeText={(text) => setTripData({ ...tripData, kmFinal: text })}
                keyboardType="decimal-pad"
                placeholder="Ej: 45050"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            {/* Origen */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Origen *</Text>
              <TextInput
                value={tripData.origen}
                onChangeText={(text) => setTripData({ ...tripData, origen: text })}
                placeholder="Ej: Oficina Madrid"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            {/* Destino */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Destino *</Text>
              <TextInput
                value={tripData.destino}
                onChangeText={(text) => setTripData({ ...tripData, destino: text })}
                placeholder="Ej: Cliente Barcelona"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            {/* Notas */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Notas (Opcional)</Text>
              <TextInput
                value={tripData.notas}
                onChangeText={(text) => setTripData({ ...tripData, notas: text })}
                placeholder="Ej: Reunión con cliente"
                multiline
                numberOfLines={3}
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>
          </View>

          {/* Resumen */}
          {tripData.kmFinal && (
            <View className="bg-surface rounded-xl p-4 border border-border">
              <Text className="text-sm text-muted mb-2">Resumen del viaje</Text>
              <View className="flex-row justify-between items-center">
                <Text className="text-lg text-foreground font-semibold">
                  {(parseFloat(tripData.kmFinal) - parseFloat(tripData.kmInicial)).toFixed(1)} km
                </Text>
                <Text className="text-sm text-muted">
                  {tripData.origen} → {tripData.destino}
                </Text>
              </View>
            </View>
          )}

          {/* Botones */}
          <View className="gap-3 mt-6">
            <TouchableOpacity
              onPress={handleRegisterTrip}
              disabled={isLoading}
              className="bg-primary px-8 py-4 rounded-full active:opacity-80"
            >
              <Text className="text-background font-semibold text-center text-lg">
                {isLoading ? 'Guardando...' : 'Guardar Viaje'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.back()}
              className="px-8 py-4 rounded-full border border-border active:opacity-80"
            >
              <Text className="text-foreground font-semibold text-center text-lg">Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
