# 🎨 Mantle UI Design Reference

**Última actualización:** 2026-01-22

Este documento contiene las referencias visuales del diseño de la interfaz de usuario de Mantle (Privacy Shield).

---

## Navegación Principal

La extensión utiliza una **barra de navegación inferior** con 4 tabs principales:

| Tab | Función |
|-----|---------|
| **Console** | Panel principal de control y estado |
| **Logs** | Historial de interceptaciones (Audit Log) |
| **Rules** | Configuración de reglas de detección |
| **Account** | Configuración de cuenta y preferencias |

---

## 1. Main Console

**Función:** Pantalla principal que muestra el estado de protección y controles rápidos.

### Componentes Clave:
- **Header:** Logo + versión + indicador de túnel activo
- **System Status:** Estado PROTECTED/INACTIVE con toggle
- **Scrubbing Mode:** Indicador de anonimización activa
- **Connection Info:** Session ID + latencia en tiempo real
- **Protection Matrix:** Grid 2x2 con toggles (PII, Financial, Location, Secrets)
- **Live Activity:** Feed de interceptaciones recientes

![Main Console](./ui-mockups/01-main-console.png)

![Console Alternativa](./ui-mockups/05-console-alt.png)

---

## 2. Settings Dashboard

**Función:** Configuración avanzada de sensibilidad por categoría.

### Componentes Clave:
- **Sidebar:** Navegación vertical con iconos
- **Stats Cards:** Métricas globales (Redacted Items, Threats Blocked)
- **Sensitivity Levels:** Slider LAX/STD/STRICT por categoría
- **Reset Default:** Restaurar configuración predeterminada

![Settings Dashboard](./ui-mockups/02-settings-dashboard.png)

---

## 3. Audit Log

**Función:** Historial completo de interceptaciones con búsqueda y filtros.

### Componentes Clave:
- **Header Stats:** Threats blocked + Data saved (MB)
- **Search Bar:** Búsqueda de texto en logs
- **Filters:** Por período (24H) y categoría (PII, Financial)
- **Interception Cards:** Detalles de cada interceptación
- **Snippet Preview:** Vista previa con datos redactados
- **Export CSV:** Exportación de datos

![Audit Log](./ui-mockups/03-audit-log.png)

---

## 4. Real-time Detection Modal

**Función:** Overlay que aparece al detectar datos sensibles en un prompt.

### Componentes Clave:
- **Shield Active Header:** Indicador de escaneo activo
- **Alert Banner:** Conteo de items sensibles encontrados
- **Detected Data List:** Lista con tipo, estado y acción
- **Anonymize Now:** CTA principal para confirmar sanitización

![Detection Modal](./ui-mockups/04-detection-modal.png)

---

## Design Tokens

### Colores
| Rol | Valor | Uso |
|-----|-------|-----|
| Background | `#FFFFFF` | Fondo principal |
| Surface | `#F5F5F5` | Cards y contenedores |
| Primary | `#000000` | Texto y elementos principales |
| Accent | `#000000` | Botones y CTAs |
| Success | Verde | Estado SAFE/PROTECTED |
| Warning | Ámbar | Alertas |

### Tipografía
- **Font Family:** Monospace/Technical (estilo terminal)
- **Headers:** Bold, uppercase
- **Body:** Regular weight

### Iconografía
- Estilo: Outlined/Linear
- Tamaño base: 24px
- Consistencia: Todos los iconos siguen el mismo peso de línea

---

> **Nota:** Estos mockups sirven como referencia para la implementación. El diseño final puede variar ligeramente durante el desarrollo.
