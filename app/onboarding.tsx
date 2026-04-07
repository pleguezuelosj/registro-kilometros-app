import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useAppContext } from '@/lib/app-context';
import { Worker, Vehicle } from '@/types';
import { generateUUID } from '@/lib/uuid-generator';

type OnboardingStep = 'splash' | 'worker' | 'vehicle';

export default function OnboardingScreen() {
  const router = useRouter();
  const { setWorker, setVehicle } = useAppContext();
  const [step, setStep] = useState<OnboardingStep>('splash');

  // Worker form state
  const [workerData, setWorkerData] = useState({
    nombre: '',
    email: '',
    telefono: '',
  });

  // Vehicle form state
  const [vehicleData, setVehicleData] = useState({
    marca: '',
    modelo: '',
    matricula: '',
    kmIniciales: '',
  });

  const handleWorkerNext = () => {
    if (!workerData.nombre.trim() || !workerData.email.trim() || !workerData.telefono.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!workerData.email.includes('@')) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    setStep('vehicle');
  };

  const handleVehicleFinish = async () => {
    if (
      !vehicleData.marca.trim() ||
      !vehicleData.modelo.trim() ||
      !vehicleData.matricula.trim() ||
      !vehicleData.kmIniciales.trim()
    ) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    const kmInitiales = parseFloat(vehicleData.kmIniciales);
    if (isNaN(kmInitiales) || kmInitiales < 0) {
      Alert.alert('Error', 'Por favor ingresa un número válido de kilómetros');
      return;
    }

    try {
      // Create worker
      const workerId = generateUUID();
      const vehicleId = generateUUID();
      const worker: Worker = {
        id: workerId,
        nombre: workerData.nombre,
        email: workerData.email,
        telefono: workerData.telefono,
        vehiculoId: vehicleId,
        fechaRegistro: new Date(),
      };

      // Create vehicle
      const vehicle: Vehicle = {
        id: vehicleId,
        marca: vehicleData.marca,
        modelo: vehicleData.modelo,
        matricula: vehicleData.matricula,
        kmIniciales: kmInitiales,
        trabajadorId: workerId,
        fechaAsignacion: new Date(),
      };

      // Save to context
      await setWorker(worker);
      await setVehicle(vehicle);

      // Navigate to home
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', 'Hubo un error al guardar los datos');
      console.error(error);
    }
  };

  if (step === 'splash') {
    return (
      <ScreenContainer className="flex-1 justify-center items-center p-6 bg-background">
        <View className="items-center gap-6">
          <Text className="text-5xl font-bold text-primary">📍</Text>
          <Text className="text-3xl font-bold text-foreground text-center">
            Registro de Kilómetros
          </Text>
          <Text className="text-lg text-muted text-center leading-relaxed">
            Controla el uso de tu vehículo de empresa de forma sencilla
          </Text>
          <TouchableOpacity
            onPress={() => setStep('worker')}
            className="bg-primary px-8 py-4 rounded-full mt-8 active:opacity-80"
          >
            <Text className="text-background font-semibold text-lg">Comenzar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  if (step === 'worker') {
    return (
      <ScreenContainer className="flex-1 p-6 bg-background">
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
          <View className="gap-6">
            <View className="items-center gap-2 mb-4">
              <Text className="text-3xl font-bold text-foreground">Tus Datos</Text>
              <Text className="text-base text-muted">Paso 1 de 2</Text>
            </View>

            <View className="gap-4">
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Nombre Completo</Text>
                <TextInput
                  placeholder="Ej: Juan García"
                  value={workerData.nombre}
                  onChangeText={(text) => setWorkerData({ ...workerData, nombre: text })}
                  className="border border-border rounded-lg p-4 text-foreground bg-surface"
                  placeholderTextColor="#687076"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Email</Text>
                <TextInput
                  placeholder="Ej: juan@empresa.com"
                  value={workerData.email}
                  onChangeText={(text) => setWorkerData({ ...workerData, email: text })}
                  keyboardType="email-address"
                  className="border border-border rounded-lg p-4 text-foreground bg-surface"
                  placeholderTextColor="#687076"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Teléfono</Text>
                <TextInput
                  placeholder="Ej: +34 612 345 678"
                  value={workerData.telefono}
                  onChangeText={(text) => setWorkerData({ ...workerData, telefono: text })}
                  keyboardType="phone-pad"
                  className="border border-border rounded-lg p-4 text-foreground bg-surface"
                  placeholderTextColor="#687076"
                />
              </View>
            </View>

            <View className="gap-3 mt-6">
              <TouchableOpacity
                onPress={handleWorkerNext}
                className="bg-primary px-8 py-4 rounded-full active:opacity-80"
              >
                <Text className="text-background font-semibold text-center text-lg">Siguiente</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setStep('splash')}
                className="px-8 py-4 rounded-full border border-border active:opacity-80"
              >
                <Text className="text-foreground font-semibold text-center text-lg">Atrás</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1 p-6 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View className="gap-6">
          <View className="items-center gap-2 mb-4">
            <Text className="text-3xl font-bold text-foreground">Tu Vehículo</Text>
            <Text className="text-base text-muted">Paso 2 de 2</Text>
          </View>

          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Marca</Text>
              <TextInput
                placeholder="Ej: Volkswagen"
                value={vehicleData.marca}
                onChangeText={(text) => setVehicleData({ ...vehicleData, marca: text })}
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Modelo</Text>
              <TextInput
                placeholder="Ej: Golf"
                value={vehicleData.modelo}
                onChangeText={(text) => setVehicleData({ ...vehicleData, modelo: text })}
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Matrícula</Text>
              <TextInput
                placeholder="Ej: ABC-1234"
                value={vehicleData.matricula}
                onChangeText={(text) => setVehicleData({ ...vehicleData, matricula: text })}
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Kilómetros Iniciales</Text>
              <TextInput
                placeholder="Ej: 45000"
                value={vehicleData.kmIniciales}
                onChangeText={(text) => setVehicleData({ ...vehicleData, kmIniciales: text })}
                keyboardType="decimal-pad"
                className="border border-border rounded-lg p-4 text-foreground bg-surface"
                placeholderTextColor="#687076"
              />
            </View>
          </View>

          <View className="gap-3 mt-6">
            <TouchableOpacity
              onPress={handleVehicleFinish}
              className="bg-primary px-8 py-4 rounded-full active:opacity-80"
            >
              <Text className="text-background font-semibold text-center text-lg">
                Finalizar Configuración
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setStep('worker')}
              className="px-8 py-4 rounded-full border border-border active:opacity-80"
            >
              <Text className="text-foreground font-semibold text-center text-lg">Atrás</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
