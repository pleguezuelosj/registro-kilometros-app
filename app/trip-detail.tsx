import { ScrollView, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAppContext } from '@/lib/app-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { Trip } from '@/types';

export default function TripDetailScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { state, updateTrip, deleteTrip } = useAppContext();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    kmInicial: '',
    kmFinal: '',
    origen: '',
    destino: '',
    notas: '',
  });

  useEffect(() => {
    if (tripId) {
      const foundTrip = state.trips.find(t => t.id === tripId);
      if (foundTrip) {
        setTrip(foundTrip);
        setFormData({
          kmInicial: foundTrip.kmInicial.toString(),
          kmFinal: foundTrip.kmFinal.toString(),
          origen: foundTrip.origen,
          destino: foundTrip.destino,
          notas: foundTrip.notas || '',
        });
      }
    }
  }, [tripId, state.trips]);

  const handleSave = async () => {
    if (!trip) return;

    const kmInicial = parseInt(formData.kmInicial, 10);
    const kmFinal = parseInt(formData.kmFinal, 10);

    if (isNaN(kmInicial) || isNaN(kmFinal)) {
      Alert.alert('Error', 'Los kilómetros deben ser números válidos');
      return;
    }

    if (kmFinal <= kmInicial) {
      Alert.alert('Error', 'Los km finales deben ser mayores que los km iniciales');
      return;
    }

    if (!formData.origen.trim() || !formData.destino.trim()) {
      Alert.alert('Error', 'Origen y destino son requeridos');
      return;
    }

    const updatedTrip: Trip = {
      ...trip,
      kmInicial,
      kmFinal,
      origen: formData.origen.trim(),
      destino: formData.destino.trim(),
      notas: formData.notas.trim(),
    };

    await updateTrip(updatedTrip);
    setIsEditing(false);
    Alert.alert('Éxito', 'Viaje actualizado correctamente');
  };

  const handleDelete = () => {
    if (!trip) return;

    Alert.alert(
      'Eliminar viaje',
      '¿Estás seguro de que deseas eliminar este viaje?',
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            await deleteTrip(trip.id);
            Alert.alert('Éxito', 'Viaje eliminado correctamente');
            router.back();
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (!trip) {
    return (
      <ScreenContainer className="p-4 justify-center items-center">
        <Text className="text-gray-600">Viaje no encontrado</Text>
      </ScreenContainer>
    );
  }

  const estadoColor = {
    pendiente: 'bg-yellow-100 text-yellow-800',
    validado: 'bg-green-100 text-green-800',
    rechazado: 'bg-red-100 text-red-800',
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold text-foreground">Detalles del Viaje</Text>
            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
              <Text className="text-blue-600 font-semibold">Atrás</Text>
            </TouchableOpacity>
          </View>

          {/* Estado */}
          <View className="bg-surface rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Estado</Text>
            <View className={`px-3 py-1 rounded-full w-fit ${estadoColor[trip.estado]}`}>
              <Text className="font-semibold capitalize">{trip.estado}</Text>
            </View>
          </View>

          {/* Fecha */}
          <View className="bg-surface rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Fecha</Text>
            <Text className="text-lg font-semibold text-foreground">
              {trip.fecha.toLocaleDateString('es-ES')}
            </Text>
          </View>

          {/* Formulario de edición */}
          {isEditing ? (
            <View className="gap-4">
              {/* Km Iniciales */}
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Km Iniciales</Text>
                <TextInput
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholder="Km iniciales"
                  keyboardType="number-pad"
                  value={formData.kmInicial}
                  onChangeText={(text) => setFormData({ ...formData, kmInicial: text })}
                />
              </View>

              {/* Km Finales */}
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Km Finales</Text>
                <TextInput
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholder="Km finales"
                  keyboardType="number-pad"
                  value={formData.kmFinal}
                  onChangeText={(text) => setFormData({ ...formData, kmFinal: text })}
                />
              </View>

              {/* Origen */}
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Origen</Text>
                <TextInput
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholder="Origen"
                  value={formData.origen}
                  onChangeText={(text) => setFormData({ ...formData, origen: text })}
                />
              </View>

              {/* Destino */}
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Destino</Text>
                <TextInput
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholder="Destino"
                  value={formData.destino}
                  onChangeText={(text) => setFormData({ ...formData, destino: text })}
                />
              </View>

              {/* Notas */}
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Notas</Text>
                <TextInput
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholder="Notas (opcional)"
                  value={formData.notas}
                  onChangeText={(text) => setFormData({ ...formData, notas: text })}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Botones de edición */}
              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={() => setIsEditing(false)}
                  activeOpacity={0.7}
                  className="flex-1 bg-gray-300 rounded-lg p-3"
                >
                  <Text className="text-center font-semibold text-gray-800">Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  activeOpacity={0.7}
                  className="flex-1 bg-blue-600 rounded-lg p-3"
                >
                  <Text className="text-center font-semibold text-white">Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View className="gap-4">
              {/* Vista de lectura */}
              <View className="bg-surface rounded-lg p-4">
                <Text className="text-sm text-muted mb-2">Kilómetros</Text>
                <Text className="text-lg font-semibold text-foreground">
                  {trip.kmInicial} → {trip.kmFinal} km ({trip.kmFinal - trip.kmInicial} km)
                </Text>
              </View>

              <View className="bg-surface rounded-lg p-4">
                <Text className="text-sm text-muted mb-2">Ruta</Text>
                <Text className="text-lg font-semibold text-foreground">
                  {trip.origen} → {trip.destino}
                </Text>
              </View>

              {trip.notas && (
                <View className="bg-surface rounded-lg p-4">
                  <Text className="text-sm text-muted mb-2">Notas</Text>
                  <Text className="text-foreground">{trip.notas}</Text>
                </View>
              )}

              {/* Botones de acción */}
              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={() => setIsEditing(true)}
                  activeOpacity={0.7}
                  className="flex-1 bg-blue-600 rounded-lg p-3"
                >
                  <Text className="text-center font-semibold text-white">Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDelete}
                  activeOpacity={0.7}
                  className="flex-1 bg-red-600 rounded-lg p-3"
                >
                  <Text className="text-center font-semibold text-white">Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
