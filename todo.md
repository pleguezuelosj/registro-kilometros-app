# Registro de Kilómetros y Vehículos - TODO

## App Móvil

### Onboarding y Configuración Inicial
- [x] Pantalla de Splash/Onboarding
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

### Historial de Viajes
- [x] Pantalla de Historial (lista de viajes)
- [x] Mostrar viajes ordenados por fecha (más recientes primero)
- [x] Información resumida: Fecha, Origen → Destino, Kilómetros, Estado
- [ ] Detalle de viaje (pantalla opcional)
- [x] Indicador de estado (pendiente/validado)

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
- [ ] Configurar autenticación de usuarios
- [ ] Endpoints de login/registro
- [ ] Gestión de sesiones

### API de Trabajadores
- [ ] POST /api/workers - Crear trabajador
- [ ] GET /api/workers/:id - Obtener datos del trabajador
- [ ] PUT /api/workers/:id - Actualizar datos del trabajador

### API de Vehículos
- [ ] POST /api/vehicles - Crear vehículo
- [ ] GET /api/vehicles/:id - Obtener datos del vehículo
- [ ] PUT /api/vehicles/:id - Actualizar datos del vehículo
- [ ] GET /api/vehicles/worker/:workerId - Obtener vehículos de un trabajador

### API de Viajes
- [ ] POST /api/trips - Crear viaje
- [ ] GET /api/trips - Listar viajes (con filtros)
- [ ] GET /api/trips/:id - Obtener detalles de un viaje
- [ ] PUT /api/trips/:id - Actualizar estado de viaje (validar/rechazar)
- [ ] GET /api/trips/worker/:workerId - Obtener viajes de un trabajador

### Base de Datos
- [ ] Crear tabla de Trabajadores
- [ ] Crear tabla de Vehículos
- [ ] Crear tabla de Viajes
- [ ] Crear relaciones entre tablas
- [ ] Migrations y seeds

## Panel Web de Supervisión

### Autenticación
- [ ] Login de supervisor/administrador
- [ ] Gestión de sesiones

### Dashboard
- [ ] Vista general de trabajadores y vehículos
- [ ] Resumen de viajes registrados (hoy, semana, mes)
- [ ] Indicadores clave (total km, viajes pendientes, etc.)

### Gestión de Trabajadores
- [ ] Listar todos los trabajadores
- [ ] Ver detalles de un trabajador
- [ ] Crear nuevo trabajador
- [ ] Editar datos del trabajador
- [ ] Eliminar trabajador

### Gestión de Vehículos
- [ ] Listar todos los vehículos
- [ ] Ver detalles de un vehículo
- [ ] Crear nuevo vehículo
- [ ] Asignar vehículo a trabajador
- [ ] Editar datos del vehículo

### Validación de Viajes
- [ ] Listar viajes pendientes de validación
- [ ] Ver detalles de un viaje
- [ ] Validar/Aprobar viaje
- [ ] Rechazar viaje con comentario
- [ ] Filtrar viajes por estado, fecha, trabajador

### Reportes
- [ ] Reporte de viajes por trabajador
- [ ] Reporte de uso de vehículos
- [ ] Exportar datos a CSV/Excel
- [ ] Gráficos de kilómetros por período

## Integración y Despliegue

### Sincronización
- [ ] Sincronizar datos de AsyncStorage con backend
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

(Se actualizará según se descubran problemas durante el desarrollo)

