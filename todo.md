# Registro de Kilómetros - TODO

## Características Completadas

### v1.0.0 - MVP Base
- [x] Pantalla de onboarding (login, datos trabajador, datos vehículo)
- [x] Pantalla de inicio con resumen de viajes
- [x] Formulario para registrar nuevos viajes
- [x] Historial de viajes con búsqueda y filtros
- [x] Pantalla de detalles de viaje con edición
- [x] Eliminación de viajes
- [x] Persistencia local con AsyncStorage
- [x] Tema claro/oscuro

### v1.0.8 - Fix Crítico UI
- [x] BUG: Pantalla de detalle de viaje no abre al hacer clic en el historial (ARREGLADO - Pressable className issue)
- [x] BUG: Pressable con className no dispara onPress (ARREGLADO - Cambiar a TouchableOpacity en history.tsx y trip-detail.tsx)

### v1.0.9 - Persistencia de Sesión
- [x] BUG: Persistencia de sesión - debe rescatar datos de caché después de login (ARREGLADO)
- [x] Mejorar flujo de login: rescatar datos de caché después de login
- [x] Agregar campo 'sincronizado' a viajes
- [x] Implementar syncWithBackend() para marcar viajes como sincronizados
- [x] Crear sync-manager.ts para sincronización automática
- [x] Marcar viajes como 'pendiente de sincronización' en UI
- [x] Exportar AppContextType para uso en otros módulos

### v1.1.0 - Persistencia Completa
- [x] BUG CRÍTICO: Logout borra todos los viajes (ARREGLADO - ahora preserva)
- [x] BUG: Logout borra datos del trabajador y vehículo (ARREGLADO - ahora preserva)
- [x] BUG: No hay forma de recuperar viajes después de logout (ARREGLADO)
- [x] Modificar logout() para preservar viajes en AsyncStorage
- [x] Modificar logout() para preservar datos del trabajador/vehículo
- [x] Mejorar handleLogin() para detectar datos en caché
- [x] Flujo: Si hay datos en caché → ir directo a Home
- [x] Flujo: Si no hay datos → mostrar formulario de worker

## Bugs Reportados
- [x] BUG: Pantalla de detalle de viaje no abre al hacer clic en el historial (ARREGLADO - v1.0.8: Pressable className issue)
- [x] BUG: Pressable con className no dispara onPress (ARREGLADO - Cambiar a TouchableOpacity en history.tsx y trip-detail.tsx)
- [x] BUG: Persistencia de sesión - debe rescatar datos de caché después de login (ARREGLADO - v1.0.9)
- [x] BUG: Los datos se borran al salir de la app (ARREGLADO - v1.1.0)

## Mejoras Completadas (v1.0.9)
- [x] Mejorar flujo de login: rescatar datos de caché después de login
- [x] Agregar campo 'sincronizado' a viajes
- [x] Implementar syncWithBackend() para marcar viajes como sincronizados
- [x] Crear sync-manager.ts para sincronización automática
- [x] Marcar viajes como 'pendiente de sincronización' en UI
- [x] Exportar AppContextType para uso en otros módulos

## v1.2.0 - Autenticación Real con Backend
- [x] Crear hook useBackendAuth para autenticación real
- [x] Integrar auth.login de tRPC en onboarding.tsx
- [x] Guardar token JWT en SecureStore
- [x] Mejorar syncWithBackend para persistencia
## v1.2.1 - Mejoras de Persistencia Local
- [x] Mejorar syncWithBackend con mejor logging
- [x] Agregar persistencia de cambios en AsyncStorage
- [x] Simular sincronización con delay realista
- [x] Preparar arquitectura para v1.3.0

## Tareas Pendientes (v1.3.0)
- [ ] Integración real de sincronización con tRPC backend (trips.create)
- [ ] Detectar cambios de conexión automáticamente
- [ ] Reintentos automáticos para viajes que fallan
- [ ] Notificaciones de validación de viajes
- [ ] Implementar carga de viajes del backend al hacer login
- [ ] Agregar detección de conexión con expo-network

## Tareas Pendientes (v1.3.0+)
- [ ] Panel web de supervisión (validar/rechazar viajes)
- [ ] Notificaciones push para cambios de estado
- [ ] Reportes avanzados (filtros, exportación PDF/Excel)

## Próximas Fases
- [ ] Panel web de supervisión (validar/rechazar viajes)
- [ ] Notificaciones push para cambios de estado
- [ ] Reportes avanzados (filtros, exportación PDF/Excel)
- [ ] Integración con sistemas de GPS
- [ ] Autenticación real con backend
