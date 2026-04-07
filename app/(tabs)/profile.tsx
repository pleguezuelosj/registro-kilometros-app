import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useAppContext } from '@/lib/app-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { state, setWorker, setVehicle, resetState } = useAppContext();
  const { worker, vehicle } = state;
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingVehicle, setIsEditingVehicle] = useState(false);

  const [workerData, setWorkerData] = useState({
    nombre: worker?.nombre || '',
    email: worker?.email || '',
    telefono: worker?.telefono || '',
  });

  const [vehicleData, setVehicleData] = useState({
    marca: vehicle?.marca || '',
    modelo: vehicle?.modelo || '',
    matricula: vehicle?.matricula || '',
  });

  const handleSaveWorker = async () => {
    if (!workerData.nombre.trim() || !workerData.email.trim() || !workerData.telefono.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!workerData.email.includes('@')) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    try {
      if (worker) {
        await setWorker({
          ...worker,
          nombre: workerData.nombre,
          email: workerData.email,
          telefono: workerData.telefono,
        });
        setIsEditing(false);
        Alert.alert('Éxito', 'Datos actualizados correctamente');
      }
    } catch (error) {
      Alert.alert('Error', 'Hubo un error al guardar los datos');
      console.error(error);
    }
  };

  const handleSaveVehicle = async () => {
    if (
      !vehicleData.marca.trim() ||
      !vehicleData.modelo.trim() ||
      !vehicleData.matricula.trim()
    ) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      if (vehicle) {
        await setVehicle({
          ...vehicle,
          marca: vehicleData.marca,
          modelo: vehicleData.modelo,
          matricula: vehicleData.matricula,
        });
        setIsEditingVehicle(false);
        Alert.alert('Éxito', 'Vehículo actualizado correctamente');
      }
    } catch (error) {
      Alert.alert('Error', 'Hubo un error al guardar los datos');
      console.error(error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que deseas cerrar sesión?', [
      {
        text: 'Cancelar',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Cerrar Sesión',
        onPress: async () => {
          await resetState();
          router.replace('/onboarding');
        },
        style: 'destructive',
      },
    ]);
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
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Mi Perfil</Text>
            <Text className="text-base text-muted">Gestiona tu información</Text>
          </View>

          {/* Sección de Trabajador */}
          <View className="bg-surface rounded-2xl p-6 border border-border gap-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-lg font-bold text-foreground">Datos Personales</Text>
              <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                <Text className="text-primary font-semibold">
                  {isEditing ? 'Cancelar' : 'Editar'}
                </Text>
              </TouchableOpacity>
            </View>

            {isEditing ? (
              <View className="gap-4">
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Nombre Completo</Text>
                  <TextInput
                    value={workerData.nombre}
                    onChangeText={(text) => setWorkerData({ ...workerData, nombre: text })}
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Email</Text>
                  <TextInput
                    value={workerData.email}
                    onChangeText={(text) => setWorkerData({ ...workerData, email: text })}
                    keyboardType="email-address"
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Teléfono</Text>
                  <TextInput
                    value={workerData.telefono}
                    onChangeText={(text) => setWorkerData({ ...workerData, telefono: text })}
                    keyboardType="phone-pad"
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <TouchableOpacity
                  onPress={handleSaveWorker}
                  className="bg-primary px-6 py-3 rounded-lg active:opacity-80 mt-2"
                >
                  <Text className="text-background font-semibold text-center">Guardar Cambios</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="gap-3">
                <View>
                  <Text className="text-xs text-muted mb-1">Nombre</Text>
                  <Text className="text-base font-semibold text-foreground">{worker.nombre}</Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Email</Text>
                  <Text className="text-base font-semibold text-foreground">{worker.email}</Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Teléfono</Text>
                  <Text className="text-base font-semibold text-foreground">{worker.telefono}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Sección de Vehículo */}
          <View className="bg-surface rounded-2xl p-6 border border-border gap-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-lg font-bold text-foreground">Mi Vehículo</Text>
              <TouchableOpacity onPress={() => setIsEditingVehicle(!isEditingVehicle)}>
                <Text className="text-primary font-semibold">
                  {isEditingVehicle ? 'Cancelar' : 'Editar'}
                </Text>
              </TouchableOpacity>
            </View>

            {isEditingVehicle ? (
              <View className="gap-4">
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Marca</Text>
                  <TextInput
                    value={vehicleData.marca}
                    onChangeText={(text) => setVehicleData({ ...vehicleData, marca: text })}
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Modelo</Text>
                  <TextInput
                    value={vehicleData.modelo}
                    onChangeText={(text) => setVehicleData({ ...vehicleData, modelo: text })}
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Matrícula</Text>
                  <TextInput
                    value={vehicleData.matricula}
                    onChangeText={(text) => setVehicleData({ ...vehicleData, matricula: text })}
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    placeholderTextColor="#687076"
                  />
                </View>

                <TouchableOpacity
                  onPress={handleSaveVehicle}
                  className="bg-primary px-6 py-3 rounded-lg active:opacity-80 mt-2"
                >
                  <Text className="text-background font-semibold text-center">Guardar Cambios</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="gap-3">
                <View>
                  <Text className="text-xs text-muted mb-1">Marca y Modelo</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {vehicle.marca} {vehicle.modelo}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Matrícula</Text>
                  <Text className="text-base font-semibold text-foreground">{vehicle.matricula}</Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Km Iniciales</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {vehicle.kmIniciales.toLocaleString()}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Botón de Cerrar Sesión */}
          <TouchableOpacity
            onPress={handleLogout}
            className="bg-error/20 px-6 py-4 rounded-lg border border-error active:opacity-80"
          >
            <Text className="text-error font-semibold text-center">Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
