# Diseño de Interfaz Móvil - Registro de Kilómetros y Vehículos

## Visión General

La aplicación es una herramienta operativa para que los trabajadores registren diariamente el uso de vehículos de empresa. El diseño prioriza la **rapidez de entrada de datos**, la **claridad visual** y el **flujo intuitivo** desde el onboarding hasta el registro diario de viajes.

**Principios de diseño:**
- Diseño móvil portrait (9:16), optimizado para uso con una mano
- Interfaz limpia y minimalista, sin elementos innecesarios
- Flujos lineales y claros: sin confusión sobre qué hacer a continuación
- Alineación con estándares iOS (Human Interface Guidelines)

---

## Lista de Pantallas

| Pantalla | Propósito | Flujo |
|----------|-----------|-------|
| **Splash/Onboarding** | Presentación inicial y bienvenida | Inicial |
| **Registro de Trabajador** | Capturar datos del trabajador (nombre, email, teléfono) | Onboarding |
| **Configuración de Vehículo** | Asignar vehículo (marca, modelo, matrícula, km iniciales) | Onboarding |
| **Home/Dashboard** | Vista principal con acceso rápido a registrar viaje | Principal |
| **Registro de Viaje** | Formulario para registrar un nuevo viaje (origen, destino, km) | Diario |
| **Historial de Viajes** | Lista de viajes registrados con detalles y estado | Consulta |
| **Perfil/Configuración** | Datos del trabajador, vehículo asignado, cambiar datos | Configuración |

---

## Flujos de Usuario Principales

### Flujo 1: Onboarding (Primera vez)
```
Splash → Registro de Trabajador → Configuración de Vehículo → Home
```

**Pantalla: Splash/Onboarding**
- Título: "Registro de Kilómetros"
- Subtítulo: "Controla el uso de tu vehículo de empresa"
- Botón: "Comenzar"

**Pantalla: Registro de Trabajador**
- Campos: Nombre completo, Email, Teléfono
- Validación: Campos requeridos
- Botón: "Siguiente"

**Pantalla: Configuración de Vehículo**
- Campos: Marca, Modelo, Matrícula, Kilómetros iniciales
- Validación: Todos los campos requeridos, km iniciales deben ser número
- Botón: "Finalizar configuración"
- Resultado: Redirige a Home

### Flujo 2: Registro Diario de Viaje (Uso diario)
```
Home → Registro de Viaje → Confirmación → Home
```

**Pantalla: Home/Dashboard**
- Información del trabajador (nombre, vehículo asignado)
- Botón principal grande: "Registrar Viaje"
- Acceso a: Historial de viajes, Perfil/Configuración
- Resumen: Kilómetros totales registrados hoy (si los hay)

**Pantalla: Registro de Viaje**
- Campos:
  - Fecha (pre-rellenada con hoy, editable)
  - Kilómetros iniciales (pre-rellenado con últimos km finales, editable)
  - Kilómetros finales (requerido)
  - Origen (texto libre o selección)
  - Destino (texto libre o selección)
  - Notas opcionales (descripción del viaje)
- Validación: km finales > km iniciales
- Botón: "Guardar Viaje"
- Resultado: Confirmación visual y vuelta a Home

### Flujo 3: Consulta de Historial
```
Home → Historial de Viajes → Detalle de Viaje (opcional)
```

**Pantalla: Historial de Viajes**
- Lista de viajes registrados (más recientes primero)
- Cada item muestra: Fecha, Origen → Destino, Kilómetros, Estado (pendiente/validado)
- Filtros opcionales: Por fecha, por estado
- Botón: Volver a Home

---

## Contenido y Funcionalidad por Pantalla

### Pantalla: Home/Dashboard
**Contenido:**
- Encabezado con nombre del trabajador y vehículo asignado
- Tarjeta de resumen: Kilómetros registrados hoy (si existen)
- Botón principal: "Registrar Viaje" (prominente, color primario)
- Acceso a: "Ver Historial", "Mi Perfil"

**Funcionalidad:**
- Mostrar información del trabajador y vehículo
- Acceso rápido al registro de viajes
- Consulta de historial
- Acceso a configuración

### Pantalla: Registro de Viaje
**Contenido:**
- Formulario con campos claramente etiquetados
- Validación en tiempo real (km finales > km iniciales)
- Botón "Guardar Viaje" y "Cancelar"

**Funcionalidad:**
- Pre-rellenar km iniciales con últimos km finales
- Guardar viaje localmente (AsyncStorage)
- Mostrar confirmación visual

### Pantalla: Historial de Viajes
**Contenido:**
- Lista de viajes con información resumida
- Cada item es tocable para ver detalles
- Indicador de estado (pendiente/validado)

**Funcionalidad:**
- Listar todos los viajes registrados
- Permitir ver detalles de un viaje
- Filtrar por fecha o estado (opcional en MVP)

### Pantalla: Perfil/Configuración
**Contenido:**
- Datos del trabajador (nombre, email, teléfono)
- Datos del vehículo (marca, modelo, matrícula)
- Botón: "Editar datos"
- Botón: "Cerrar sesión" (si hay autenticación)

**Funcionalidad:**
- Mostrar datos actuales
- Permitir editar datos del trabajador y vehículo
- Guardar cambios localmente

---

## Paleta de Colores

| Elemento | Color | Uso |
|----------|-------|-----|
| **Primary** | #0a7ea4 (Azul) | Botones principales, acentos |
| **Background** | #ffffff (Blanco) | Fondo de pantalla |
| **Surface** | #f5f5f5 (Gris claro) | Tarjetas, superficies elevadas |
| **Foreground** | #11181C (Gris oscuro) | Texto principal |
| **Muted** | #687076 (Gris medio) | Texto secundario |
| **Border** | #E5E7EB (Gris muy claro) | Bordes, divisores |
| **Success** | #22C55E (Verde) | Estados exitosos, validación |
| **Warning** | #F59E0B (Naranja) | Estados pendientes |
| **Error** | #EF4444 (Rojo) | Errores, validación fallida |

---

## Consideraciones de Diseño

1. **Accesibilidad**: Texto suficientemente grande, contraste adecuado, etiquetas claras
2. **Validación**: Mostrar errores de forma clara y permitir corrección fácil
3. **Retroalimentación**: Confirmaciones visuales al guardar datos
4. **Rendimiento**: Listas deben ser rápidas, sin lag al desplazarse
5. **Persistencia**: Los datos se guardan localmente (AsyncStorage) y se sincronizan con backend cuando esté disponible

---

## Estructura de Datos (Modelos)

### Trabajador
```
{
  id: string (UUID)
  nombre: string
  email: string
  telefono: string
  vehiculoId: string (referencia a Vehículo)
  fechaRegistro: Date
}
```

### Vehículo
```
{
  id: string (UUID)
  marca: string
  modelo: string
  matricula: string
  kmIniciales: number
  trabajadorId: string (referencia a Trabajador)
  fechaAsignacion: Date
}
```

### Viaje
```
{
  id: string (UUID)
  trabajadorId: string
  vehiculoId: string
  fecha: Date
  kmInicial: number
  kmFinal: number
  origen: string
  destino: string
  notas: string (opcional)
  estado: 'pendiente' | 'validado' | 'rechazado'
  fechaRegistro: Date
}
```

---

## Notas Técnicas

- **Persistencia local**: AsyncStorage para almacenamiento temporal
- **Sincronización**: Backend (Express + PostgreSQL) para almacenamiento persistente
- **Autenticación**: Opcional en MVP, puede implementarse después
- **Validación**: Tanto en cliente (React Native) como en servidor (Express)
- **Interfaz web**: Panel de administración para supervisión y validación de registros

