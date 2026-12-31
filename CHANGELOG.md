# Changelog

All notable changes to this project will be documented in this file.

## [1.3.0] - 2026-12-30

### Added
- **Followers I Don't Follow:** Finds the people who follow you and you don't follow, and removes the ones you select.
- **Everyone Except Close Friends:** Unfollows everyone but your close friends, which are detected during the scan and tagged "CF".
- **Queue Controls:** Pause and Stop buttons in the unfollow queue.

### Fixed
- **Pasted usernames did not protect anyone:** the whitelist now matches by username as well as by id.
- **Whitelisted accounts could still be unfollowed:** they leave the selection, and the queue checks the whitelist again before every account.
- **The queue went on after switching Instagram account:** it now stops.
- **One whitelist was shared by all accounts:** each Instagram account has its own, starting from a copy of the old one.
- **Searching or filtering from a later page showed no results:** the list goes back to page 1.
- **A pause pressed after a scan froze the next one:** every scan starts unpaused.
- **Saved scans were misleading:** they show their date, stay locked when incomplete and drop accounts already unfollowed.
- **An empty page from Instagram ended the list early:** the scan goes on while Instagram announces more.
- **A failed scan could look finished:** it is now marked as incomplete, and unfollowing stays locked.
- **Export, Import and Clear closed the settings:** they no longer do.
- **Pending requests CSV:** protected against spreadsheet formulas and saved as UTF-8 for Excel.
- **Long waits read "5m seconds":** they show the real number of seconds.

## [1.2.0] - 2026-04-04

### Added
- **Whitelist Star Button:** Dedicated star (★) button on each profile row for instant whitelist management.
- **Sticky Actions:** The "UNFOLLOW" button is now fixed at the bottom of the sidebar for constant accessibility.
- **Anti-Detection Measures:** Randomized micro-pauses (500ms-2k ms) and dynamic sleep cycles (+/- 5s randomization) to mimic human behavior and avoid Instagram rate limits.
- **Data Persistence:** Whitelist state and scan timing settings are now saved in `localStorage`.

### Changed
- **UI Density:** Restructured sidebar layout to be more compact. Combined "Pause" and "Pagination" into a single row.
- **Grid Layouts:** Filters and Smart Select buttons are now organized in a 2-column grid, reducing vertical height by 50%.
- **Scan Summary:** Modernized the summary layout with a 3-column grid and clearer labels ("Private" instead of "P").
- **Visuals:** Updated sidebar with glassmorphism effects and optimized scrollbars.

## [1.1.0] - 2026-03-10

### Added
- **Smart Selection (UX Improvements):**
  - Added "Select Verified" button to quickly select all verified users.
  - Added "Select Private" button to select all private accounts.
  - Added "Select No Profile Pic" button to identify and select users without a profile picture (useful for bot cleanup).
  - Added "Clear Selection" button to reset the current unfollow queue.
- **Data Exporting Tools:**
  - Added "JSON Export" button in the toolbar to download filtered results as a JSON file.
  - Added "CSV Export" button in the toolbar to download filtered results as a CSV file (compatible with Excel).
- **Profile Preview:**
  - Implemented high-quality avatar preview on hover. Passing the mouse over a user's avatar now shows a large, clear version of their profile picture.
- **Style Enhancements:**
  - Created `_ux_improvements.scss` with refined button styles, layout gaps, and preview animations.

### Changed
- **Technical Robustness:**
  - Refactored selection logic to be 100% compatible with ES5 (fixing Set iteration errors in older browsers).
  - Improved TypeScript typings across all Icon components.
  - Optimized `getUsersForDisplay` utility with new helper functions.

### Fixed
- Fixed issues where the build would fail due to missing dependencies (restored via `npm install`).
- Fixed several "Implicit Any" and JSX typing errors in the component tree.

---

## [1.0.0] - Initial Release
- Core scanning functionality.
- Whitelist management.
- Basic unfollow automation.
- Timing settings to prevent rate limits.

---

# Historial de Cambios (Spanish)

Todos los cambios notables en este proyecto serán documentados en este archivo.

## [1.3.0] - 2026-12-30

### Añadido
- **Seguidores que no sigo:** Encuentra a quienes te siguen y tú no sigues, y elimina a los que selecciones.
- **Todos menos mejores amigos (CF):** Deja de seguir a todos excepto a tus mejores amigos, que se detectan durante el escaneo y llevan la etiqueta "CF".
- **Control de la cola:** Botones de Pausar y Detener al dejar de seguir.

### Solucionado
- **Los nombres pegados no protegían a nadie:** la lista blanca ahora compara por nombre de usuario además de por ID.
- **Se podía dejar de seguir a cuentas protegidas:** salen de la selección y la cola vuelve a mirar la lista blanca antes de cada cuenta.
- **La cola seguía al cambiar de cuenta de Instagram:** ahora se detiene.
- **Todas las cuentas compartían una lista blanca:** cada cuenta de Instagram tiene la suya, que empieza con una copia de la anterior.
- **Buscar o filtrar desde una página avanzada no mostraba resultados:** la lista vuelve a la página 1.
- **Pausar tras un escaneo congelaba el siguiente:** cada escaneo empieza sin pausa.
- **Los escaneos guardados confundían:** muestran su fecha, siguen bloqueados si están incompletos y quitan las cuentas que ya dejaste de seguir.
- **Una página vacía de Instagram cortaba la lista:** el escaneo continúa mientras Instagram anuncie más.
- **Un escaneo fallido podía parecer terminado:** ahora se marca como incompleto y no deja actuar.
- **Exportar, Importar y Limpiar cerraban los ajustes:** ya no.
- **CSV de solicitudes pendientes:** protegido contra fórmulas y guardado en UTF-8 para Excel.
- **Las esperas largas decían "5m segundos":** muestran los segundos reales.

## [1.2.0] - 2026-04-04

### Añadido
- **Botón de Estrella (Whitelist):** Botón (★) dedicado en cada usuario para añadir o quitar de la lista blanca al instante.
- **Acciones Fijas:** El botón "UNFOLLOW" ahora está fijado en la parte inferior del lateral para que siempre esté accesible.
- **Medidas Anti-Detección:** Micro-pausas aleatorias (500ms-2k ms) y ciclos de espera dinámicos (variación de +/- 5s) para imitar comportamiento humano y evitar bloqueos.
- **Persistencia de Datos:** El estado de la Whitelist y la configuración de tiempos ahora se guardan en el navegador (`localStorage`).

### Cambiado
- **Densidad de UI:** Reestructurado el panel lateral para que sea más compacto. Botón de "Pausa" y "Paginación" ahora comparten fila.
- **Diseño en Rejilla:** Los filtros y botones de selección inteligente ahora están en modo 2 columnas, reduciendo la altura vertical un 50%.
- **Resumen de Escaneo:** Diseño de resumen en 3 columnas y etiquetas más claras ("Private" en lugar de "P").
- **Estética:** Actualizado el lateral con efectos de desenfoque (glassmorphism) y optimización de barras de scroll.

## [1.1.0] - 2026-03-10

### Añadido
- **Selecciones Inteligentes (Mejoras de UX):**
  - Botón "Select Verified" para seleccionar rápidamente a todos los usuarios verificados.
  - Botón "Select Private" para seleccionar todas las cuentas privadas.
  - Botón "Select No Profile Pic" para identificar y seleccionar usuarios sin foto de perfil (útil para limpiar bots).
  - Botón "Clear Selection" para reiniciar la cola de unfollow actual.
- **Herramientas de Exportación de Datos:**
  - Botón "JSON Export" en la barra de herramientas para descargar los resultados filtrados como archivo JSON.
  - Botón "CSV Export" en la barra de herramientas para descargar los resultados filtrados como archivo CSV (compatible con Excel).
- **Previsualización de Perfil:**
  - Implementación de previsualización de avatares en alta calidad al pasar el ratón. Al poner el cursor sobre el avatar de un usuario, ahora se muestra una versión grande y clara de su foto de perfil.
- **Mejoras de Estilo:**
  - Creado `_ux_improvements.scss` con estilos de botones refinados, ajustes de espaciado y animaciones para la previsualización.

### Cambiado
- **Robustez Técnica:**
  - Refactorizada la lógica de selección para ser 100% compatible con ES5 (corrigiendo errores de iteración de `Set` en navegadores antiguos).
  - Mejorados los tipados de TypeScript en todos los componentes de Iconos.
  - Optimizado el servicio `getUsersForDisplay` con nuevas funciones de ayuda.

### Solucionado
- Corregidos problemas donde la compilación fallaba debido a dependencias faltantes (restauradas vía `npm install`).
- Solucionados varios errores de "Implicit Any" y tipado de JSX en el árbol de componentes.

---

## [1.0.0] - Lanzamiento Inicial
- Funcionalidad principal de escaneo.
- Gestión de lista blanca (Whitelist).
- Automatización básica de unfollow.
- Configuración de tiempos para evitar límites de Instagram.
