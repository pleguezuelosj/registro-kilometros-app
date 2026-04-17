# Registro de Kilómetros y Vehículos - TODO

## App Móvil

### Onboarding y Configuración Inicial
- [x] Pantalla de Splash/Onboarding
- [x] Pantalla de Login con usuario/contraseña
- [x] Pantalla de Registro de Trabajador (nombre, email, teléfono)
- [x] Pantalla de Configuración de Vehículo (marca, modelo, matrícula, km iniciales)
- [x] Validación de formularios en onboarding
- [x] Persistencia de datos de trabajador y vehículo en AsyncStorage

### Home/Dashboard
- [x] Pantalla Home con información del trabajador y vehículo
- [x] Mostrar resumen de kilómetros registrados hoy
- [x] Botón principal "Registrar Viaje"
- [x] Acceso a Historial de Viajes
- [x] Acceso a Perfil/Configuración

### Registro de Viajes
- [x] Pantalla de Registro de Viaje (formulario)
- [x] Pre-rellenar km iniciales con últimos km finales
- [x] Validación: km finales > km iniciales
- [x] Campos: Fecha, km iniciales, km finales, origen, destino, notas
- [x] Guardar viaje en AsyncStorage
- [x] Confirmación visual al guardar
- [x] Pantalla de detalle de viaje (trip-detail.tsx)
- [x] Editar viajes existentes
- [x] Eliminar viajes

### Historial de Viajes
- [x] Pantalla de Historial (lista de viajes)
- [x] Mostrar viajes ordenados por fecha (más recientes primero)
- [x] Información resumida: Fecha, Origen → Destino, Kilómetros, Estado
- [x] Detalle de viaje (pantalla trip-detail.tsx)
- [x] Indicador de estado (pendiente/validado)
- [x] Navegación a detalles desde el historial

### Perfil/Configuración
- [x] Pantalla de Perfil con datos del trabajador
- [x] Mostrar datos del vehículo asignado
- [x] Opción para editar datos del trabajador
- [x] Opción para editar datos del vehículo
- [x] Guardar cambios en AsyncStorage

### UI/UX
- [x] Implementar paleta de colores (colores definidos en design.md)
- [x] Diseñar componentes reutilizables (botones, inputs, tarjetas)
- [x] Asegurar responsividad en portrait (9:16)
- [x] Feedback visual en interacciones (press states, haptics)
- [ ] Animaciones sutiles (fade in, transiciones)

## Backend (Express + PostgreSQL)

### Autenticación
- [ ] Sistema de login con usuario/contraseña (no OAuth)
- [ ] Hash seguro de contraseñas (bcrypt)
- [ ] Tokens JWT para sesiones
- [ ] Endpoint de login
- [ ] Endpoint de cambio de contraseña
- [ ] Endpoint de recuperación de contraseña

### API de Trabajadores
- [x] GET /trpc/workers.list - Listar trabajadores
- [x] GET /trpc/workers.getById - Obtener datos del trabajador
- [ ] POST /trpc/workers.create - Crear trabajador (super-admin)
- [ ] PUT /trpc/workers.update - Actualizar datos del trabajador
- [ ] DELETE /trpc/workers.delete - Eliminar trabajador
- [ ] GET /trpc/workers.me - Obtener datos del trabajador logueado

### API de Vehículos
- [ ] POST /trpc/vehicles.create - Crear vehículo (super-admin)
- [x] GET /trpc/vehicles.getById - Obtener datos del vehículo
- [ ] PUT /trpc/vehicles.update - Actualizar datos del vehículo
- [ ] DELETE /trpc/vehicles.delete - Eliminar vehículo
- [x] GET /trpc/vehicles.listByWorker - Obtener vehículos de un trabajador
- [ ] GET /trpc/vehicles.list - Listar todos los vehículos
- [ ] POST /trpc/vehicles.assignToWorker - Asignar vehículo a trabajador

### API de Viajes
- [ ] POST /trpc/trips.create - Crear viaje (desde app móvil)
- [x] GET /trpc/trips.listAll - Listar viajes
- [x] GET /trpc/trips.getById - Obtener detalles de un viaje
- [x] PUT /trpc/trips.updateStatus - Actualizar estado de viaje
- [x] GET /trpc/trips.listByWorker - Obtener viajes de un trabajador
- [ ] GET /trpc/trips.listByVehicle - Obtener viajes de un vehículo
- [ ] GET /trpc/trips.listByDateRange - Obtener viajes por rango de fechas

### Base de Datos
- [x] Crear tabla de Trabajadores
- [x] Crear tabla de Vehículos
- [x] Crear tabla de Viajes
- [x] Crear relaciones entre tablas
- [x] Migrations y seeds

## Panel Web de Supervisión

### Autenticación
- [x] Login de supervisor/administrador
- [x] Gestión de sesiones

### Dashboard
- [x] Vista general de trabajadores y vehículos
- [x] Resumen de viajes registrados
- [x] Indicadores clave (total km, viajes pendientes, etc.)

### Gestión de Trabajadores
- [x] Listar todos los trabajadores
- [ ] Ver detalles de un trabajador
- [ ] Crear nuevo trabajador (super-admin)
- [ ] Editar datos del trabajador (super-admin)
- [ ] Eliminar trabajador (super-admin)
- [ ] Asignar vehículos a trabajador

### Gestión de Vehículos
- [ ] Listar todos los vehículos
- [ ] Ver detalles de un vehículo
- [ ] Crear nuevo vehículo (super-admin)
- [ ] Asignar vehículo a trabajador (super-admin)
- [ ] Editar datos del vehículo (super-admin)
- [ ] Eliminar vehículo (super-admin)

### Validación de Viajes
- [x] Listar viajes pendientes de validación
- [ ] Ver detalles de un viaje
- [x] Validar/Aprobar viaje
- [x] Rechazar viaje
- [ ] Filtrar viajes por estado, fecha, trabajador

### Reportes
- [ ] Reporte de viajes por trabajador
- [ ] Reporte de uso de vehículos
- [ ] Reporte por fechas (rango personalizado)
- [ ] Exportar a PDF
- [ ] Exportar a Excel
- [ ] Gráficos de kilómetros por período

## Integración y Despliegue

### Sincronización
- [ ] App móvil: Login con usuario/contraseña
- [ ] App móvil: Sincronizar viajes con backend
- [ ] App móvil: Descargar vehículos asignados
- [ ] App móvil: Cambio de contraseña
- [ ] Manejar conflictos de sincronización
- [ ] Offline-first: permitir uso sin conexión

### Testing
- [ ] Tests unitarios para componentes
- [ ] Tests de integración para flujos principales
- [ ] Tests de API (backend)

### Despliegue
- [ ] Preparar build de producción (iOS/Android)
- [ ] Configurar variables de entorno
- [ ] Desplegar backend en servidor
- [ ] Configurar base de datos en producción

## Bugs y Mejoras

### Bugs Reportados
- [x] BUG: Pantalla de detalle de viaje no abre al hacer clic en el historial (ARREGLADO - v1.0.8: Pressable className issue)
- [x] BUG: Pressable con className no dispara onPress (ARREGLADO - Cambiar a TouchableOpacity en history.tsx y trip-detail.tsx)
- [x] BUG: Persistencia de sesión - debe rescatar datos de caché después de login (ARREGLADO - v1.0.9)
- [ ] BUG: Los datos se borran al salir de la app (en progreso - sincronización con backend)

### Mejoras Completadas (v1.0.9)
- [x] Mejorar flujo de login: rescatar datos de caché después de login
- [x] Agregar campo 'sincronizado' a viajes
- [x] Implementar syncWithBackend() para marcar viajes como sincronizados
- [x] Crear sync-manager.ts para sincronización automática
- [x] Marcar viajes como 'pendiente de sincronización' en UI
- [x] Exportar AppContextType para uso en otros módulos

### Mejoras Pendientes (v1.1.0)
- [ ] Integración real de sincronización con tRPC backend
- [ ] Detectar cambios de conexión automáticamente
- [ ] Reintentos automáticos para viajes que fallan
- [ ] Notificaciones de validación de viajes

