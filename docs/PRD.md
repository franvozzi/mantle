# 🛡️ Mantle - Product Requirements Document

**Version:** 2.1 (Bun Edition)  
**Status:** Active Development  
**Última actualización:** 2026-01-22  

---

## 1. Resumen Ejecutivo

Mantle es una extensión de navegador **Local-First** que intercepta, sanitiza y restaura información sensible (PII, Secretos, Datos Financieros) en tiempo real al interactuar con LLMs (ChatGPT, Claude, Gemini). Actúa como un proxy de seguridad de capa de aplicación sin depender de servidores externos.

### 1.1 Problema

Los usuarios comparten información sensible con asistentes de IA sin darse cuenta de los riesgos de privacidad y seguridad que esto conlleva. Datos como números de tarjetas de crédito, direcciones IP, credenciales y otra información personal pueden quedar expuestos.

### 1.2 Solución

Una extensión de navegador que actúa como un escudo invisible entre el usuario y los LLMs, detectando y tokenizando automáticamente la información sensible antes de que salga del dispositivo.

---

## 2. Funcionalidades Core (Functional Requirements)

### 2.1. Protection Console (UI)

La interfaz de usuario consiste en 4 pantallas principales accesibles desde una barra de navegación inferior.

#### 2.1.1 Main Console (Pantalla Principal)

| Componente | Descripción | Estado |
|------------|-------------|--------|
| **Header** | Logo de Privacy Shield, versión (v2.4.0), indicador "Tunnel Active" e icono de settings | 🔄 En desarrollo |
| **System Status Card** | Estado de protección (PROTECTED/INACTIVE) con toggle principal y modo Scrubbing Active | 🔄 En desarrollo |
| **Connection Info** | ID de sesión único y latencia en tiempo real (ej: 24ms) | 🔄 En desarrollo |
| **Protection Matrix** | Grid 2x2 con toggles individuales para: PII Redaction, Financial, Location, Secrets | 🔄 En desarrollo |
| **Live Activity Feed** | Lista de interceptaciones recientes con auto-clear 24h y badge de historial | 🔄 En desarrollo |
| **Bottom Navigation** | Tabs: Console, Logs, Rules, Account | 🔄 En desarrollo |

#### 2.1.2 Settings Dashboard

| Componente | Descripción | Estado |
|------------|-------------|--------|
| **Sidebar Navigation** | Iconos para Dashboard, Settings, Logs, Account, y Power/Logout | 🔄 En desarrollo |
| **Stats Cards** | Métricas globales: Redacted Items (con % cambio) y Threats Blocked (con badge SAFE) | 🔄 En desarrollo |
| **Sensitivity Levels** | Control granular por categoría (Credentials, PII Data, etc.) con slider LAX/STD/STRICT | 🔄 En desarrollo |
| **Reset Default** | Botón para restaurar niveles de sensibilidad predeterminados | 🔄 En desarrollo |
| **Intercepts Section** | Vista rápida de interceptaciones con enlace "View All" | 🔄 En desarrollo |

#### 2.1.3 Audit Log

| Componente | Descripción | Estado |
|------------|-------------|--------|
| **Header Stats** | Threats Blocked count y Data Saved (MB) en la barra superior | 🔄 En desarrollo |
| **Search Bar** | Campo de búsqueda "SEARCH_LOGS..." con filtrado de texto | 🔄 En desarrollo |
| **Time Filter** | Dropdown/badge para filtrar por período (Last 24H, etc.) | 🔄 En desarrollo |
| **Category Filters** | Chips seleccionables: PII Redacted, Financial, etc. | 🔄 En desarrollo |
| **Export CSV** | Botón para exportar interceptaciones en formato CSV | 🔄 En desarrollo |
| **Interception Cards** | Tarjetas con: icono del LLM, nombre/modelo, timestamp, ID, tags (Warning, Finance, PII Blocked) | 🔄 En desarrollo |
| **Snippet Preview** | Vista previa del texto con datos redactados visibles [REDACTED NAME], [REDACTED CORP] | 🔄 En desarrollo |
| **Reveal Original** | Botón para mostrar el contenido original (requiere autenticación) | 🔄 En desarrollo |

#### 2.1.4 Real-time Detection Modal

| Componente | Descripción | Estado |
|------------|-------------|--------|
| **Shield Active Header** | Overlay con logo, título "SHIELD ACTIVE" y estado "SCANNING PROMPT..." | 🔄 En desarrollo |
| **Alert Banner** | Mensaje de alerta: "X SENSITIVE ITEMS FOUND" con descripción | 🔄 En desarrollo |
| **Detected Data List** | Lista de items detectados con icono, tipo (Email, Phone, API Credential), estado [REDACTED] y checkmark | 🔄 En desarrollo |
| **Anonymize Button** | CTA principal "ANONYMIZE NOW" para confirmar la sanitización | 🔄 En desarrollo |
| **Dismiss** | Botón X para cerrar el modal sin acción | 🔄 En desarrollo |

#### 2.1.5 Referencias Visuales (Mockups)

Los mockups de diseño se encuentran en `/docs/ui-mockups/`:

| Archivo | Descripción |
|---------|-------------|
| [01-main-console.png](./ui-mockups/01-main-console.png) | Pantalla principal con Protection Matrix y Live Activity |
| [02-settings-dashboard.png](./ui-mockups/02-settings-dashboard.png) | Dashboard de configuración con niveles de sensibilidad |
| [03-audit-log.png](./ui-mockups/03-audit-log.png) | Log de auditoría con búsqueda y filtros |
| [04-detection-modal.png](./ui-mockups/04-detection-modal.png) | Modal de detección en tiempo real |
| [05-console-alt.png](./ui-mockups/05-console-alt.png) | Variante de consola con System Status |

### 2.2. The Sentinel (Intercepción)

| Feature | Descripción | Estado |
|---------|-------------|--------|
| **DOM Watcher** | Detección agnóstica de campos de entrada en SPAs (React/Vue/Svelte) utilizados por proveedores de IA | ✅ Implementado |
| **Payload Scrubbing** | Análisis del texto antes de la transmisión de red | ✅ Implementado |
| **Visual Masking** | El usuario ve sus datos reales, pero el navegador envía tokens opacos | ✅ Implementado |

### 2.3. Audit Vault (Persistencia)

| Feature | Descripción | Estado |
|---------|-------------|--------|
| **Historial Cifrado** | Registro de actividad guardado localmente con AES-256 | ✅ Implementado |
| **Search & Export** | Búsqueda por tipo de amenaza y exportación cifrada (requiere re-autenticación) | 🔄 En progreso |

---

## 3. Plataformas Soportadas

### 3.1 LLMs Compatibles

| Plataforma | Estado | Notas |
|------------|--------|-------|
| ChatGPT | ✅ Soportado | Detección completa de inputs |
| Claude | ✅ Soportado | Detección completa de inputs |
| Gemini | 🔄 En desarrollo | Próxima versión |

### 3.2 Navegadores

| Navegador | Estado |
|-----------|--------|
| Chrome | ✅ Soportado |
| Edge | ✅ Soportado (Chromium) |
| Brave | ✅ Soportado (Chromium) |
| Firefox | 📋 Planificado |

---

## 4. Requerimientos No Funcionales

### 4.1 Rendimiento

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Latencia de scrubbing | < 50ms p95 | 🔴 Crítica |
| Latencia de restauración de tokens | < 20ms | 🔴 Crítica |
| Tiempo de inicialización de extensión | < 500ms | 🟡 Alta |
| Impacto en tiempo de carga de página | < 100ms | 🟡 Alta |
| Uso máximo de CPU durante análisis | < 30% | 🟢 Media |

### 4.2 Seguridad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Cifrado en reposo | AES-256-GCM con claves PBKDF2 | 🔴 Crítica |
| Cifrado en tránsito (interno) | Web Crypto API nativa | 🔴 Crítica |
| Derivación de claves | PBKDF2 con 100,000 iteraciones | 🔴 Crítica |
| Rotación de tokens de sesión | Cada reinicio de navegador | 🟡 Alta |
| Sanitización de inputs | Prevención de XSS/Injection | 🔴 Crítica |
| Integridad del código | CSP strict, no eval() | 🟡 Alta |

### 4.3 Privacidad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Arquitectura Zero-Knowledge | Datos sensibles nunca salen del dispositivo | 🔴 Crítica |
| Telemetría | Opt-in explícito, datos anónimos | 🔴 Crítica |
| Almacenamiento local | Solo en chrome.storage.local/session | 🟡 Alta |
| Logs de auditoría | Cifrados y purgables por el usuario | 🟡 Alta |
| Comunicación externa | Solo para verificación de licencia (opcional) | 🟢 Media |

### 4.4 Usabilidad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Instalación sin configuración | One-click install desde Chrome Web Store | 🔴 Crítica |
| Curva de aprendizaje | < 2 minutos para uso básico | 🟡 Alta |
| Feedback visual | Notificación inmediata al proteger datos | 🟡 Alta |
| Accesibilidad | WCAG 2.1 Level AA en popup UI | 🟢 Media |
| Internacionalización | Español e Inglés en v1.0 | 🟢 Media |

### 4.5 Compatibilidad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Manifest Version | V3 (requisito Chrome 2024+) | 🔴 Crítica |
| Navegadores Chromium | Chrome 120+, Edge 120+, Brave | 🔴 Crítica |
| Firefox | v1.0+ (adaptación a Manifest V2/V3 híbrido) | 🟢 Media |
| Sistemas Operativos | Windows 10+, macOS 12+, Linux (Ubuntu 22+) | 🟡 Alta |
| Frameworks JS detectados | React, Vue, Svelte, Vanilla | 🟡 Alta |

### 4.6 Mantenibilidad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Cobertura de tests | > 80% en módulos core | 🟡 Alta |
| Documentación de código | JSDoc en funciones públicas | 🟢 Media |
| Linting estricto | TypeScript strict mode, ESLint | 🟡 Alta |
| Modularidad | Separación clara background/content/popup | 🟡 Alta |
| CI/CD | Build y tests automáticos en cada PR | 🟢 Media |

### 4.7 Confiabilidad

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Disponibilidad | 99.9% (extensión funcional) | 🔴 Crítica |
| Fail-open policy | Si hay error, permitir envío (no bloquear usuario) | 🔴 Crítica |
| Recuperación de errores | Auto-reinicio de observers tras crash | 🟡 Alta |
| Persistencia de vault | Recuperación tras cierre inesperado | 🟢 Media |
| Rate limiting interno | Max 100 análisis/minuto | 🟢 Media |

### 4.8 Recursos

| Requerimiento | Target | Prioridad |
|---------------|--------|-----------|
| Uso de memoria (idle) | < 20MB | 🟡 Alta |
| Uso de memoria (activo) | < 50MB | 🟡 Alta |
| Tamaño del bundle | < 500KB (sin compresión) | 🟢 Media |
| Almacenamiento local máximo | < 10MB por perfil | 🟢 Media |

---

## 5. Categorías de Detección

### 5.1 PII (Personally Identifiable Information)

- [x] Números de teléfono
- [x] Direcciones de email
- [x] Direcciones IP
- [x] Nombres propios
- [ ] Números de documento (DNI, Passport)
- [ ] Direcciones físicas

### 5.2 Datos Financieros

- [x] Números de tarjeta de crédito
- [x] CVV
- [ ] Números de cuenta bancaria
- [ ] Códigos SWIFT/BIC

### 5.3 Credenciales

- [x] API Keys
- [x] Tokens de autenticación
- [x] Passwords (patrones comunes)
- [ ] SSH Keys
- [ ] Certificados

---

## 6. Roadmap

### v0.1.0 (MVP) - ✅ Completado
- [x] Intercepción básica de inputs
- [x] Detección de PII básica
- [x] UI de popup funcional
- [x] Almacenamiento local cifrado

### v0.2.0 (Current) - 🔄 En desarrollo
- [x] Soporte para ChatGPT
- [x] Soporte para Claude
- [ ] Mejoras en detección de credenciales
- [ ] Export de logs descifrado

### v0.2.5 (UI Redesign) - 📋 Planificado
**Fase 1: Navegación**
- [ ] Actualizar App.tsx con 4 tabs (Console, Logs, Rules, Account)
- [ ] Crear vista Rules.tsx
- [ ] Crear vista Account.tsx

**Fase 2: Console**
- [ ] Rediseñar Console.tsx según mockups
- [ ] Añadir header con versión y estado del túnel
- [ ] Implementar System Status card con toggle
- [ ] Mostrar Session ID y latencia en tiempo real
- [ ] Añadir badge "AUTO-CLEARS 24H" en Live Activity

**Fase 3: Settings Dashboard**
- [ ] Crear Dashboard.tsx con sidebar de navegación
- [ ] Implementar Stats Cards (Redacted Items, Threats Blocked)
- [ ] Añadir Sensitivity Levels con sliders LAX/STD/STRICT
- [ ] Implementar Reset Default

**Fase 4: Audit Log**
- [ ] Renombrar History.tsx a Logs.tsx
- [ ] Añadir header con stats (Threats Blocked, Data Saved)
- [ ] Implementar barra de búsqueda y filtros
- [ ] Añadir Export CSV funcional
- [ ] Crear Interception Cards con snippets y Reveal Original

**Fase 5: Detection Modal**
- [ ] Crear DetectionModal.tsx overlay component
- [ ] Implementar Alert Banner con conteo de items
- [ ] Lista de datos detectados con estados
- [ ] Botón "ANONYMIZE NOW"

### v0.3.0 (Next)
- [ ] Soporte para Gemini
- [ ] Detección de datos financieros avanzada
- [ ] Dashboard de analytics

### v1.0.0 (Release)
- [ ] Firefox support
- [ ] Modo enterprise
- [ ] Integración con sistemas SIEM

---

## 7. Stack Técnico

| Componente | Tecnología |
|------------|------------|
| **Runtime** | Bun v1.1+ |
| **Extension Core** | Manifest V3 |
| **Lenguaje** | TypeScript (Strict Mode) |
| **UI Framework** | React 19 |
| **Storage** | IndexedDB (Logs), chrome.storage.session (Vault), chrome.storage.local (Config) |
| **Criptografía** | Web Crypto API (Native) |

---

## 8. Métricas de Éxito

| Métrica | Target | Actual |
|---------|--------|--------|
| Latencia de procesamiento | < 50ms | TBD |
| Tasa de falsos positivos | < 5% | TBD |
| Tasa de detección | > 95% | TBD |
| Uso de memoria | < 50MB | TBD |

---

## 9. Changelog

### 2026-01-22 (Update 3 - New UI Design)
- Rediseño completo de la sección 2.1 (Protection Console UI)
- Añadidas 4 pantallas principales: Main Console, Settings Dashboard, Audit Log, Real-time Detection Modal
- Documentados todos los componentes de UI basados en mockups de Figma
- Añadida carpeta `/docs/ui-mockups/` con referencias visuales

### 2026-01-22 (Update 2)
- Expandida sección 4 (NFRs) con 8 subcategorías: Rendimiento, Seguridad, Privacidad, Usabilidad, Compatibilidad, Mantenibilidad, Confiabilidad, Recursos
- Añadidos targets específicos y niveles de prioridad para cada requerimiento

### 2026-01-22
- Documento movido a `/docs/PRD.md`
- Añadidas secciones de roadmap, métricas y changelog
- Actualizado formato con tablas de estado

---

> **Nota:** Este documento se actualiza continuamente a medida que el proyecto evoluciona. Consultar el historial de git para cambios detallados.
