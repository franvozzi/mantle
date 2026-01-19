# 🛡️ AI Privacy Shield - Product Requirements Document
**Version:** 2.1 (Bun Edition)
**Status:** Active Development

## 1. Resumen Ejecutivo
AI Privacy Shield es una extensión de navegador "Local-First" que intercepta, sanitiza y restaura información sensible (PII, Secretos, Datos Financieros) en tiempo real al interactuar con LLMs (ChatGPT, Claude, Gemini). Actúa como un proxy de seguridad de capa de aplicación sin depender de servidores externos.

## 2. Funcionalidades Core (Functional Requirements)

### 2.1. Protection Console (UI)
* **Matrix Dashboard:** Panel de control para activar/desactivar categorías de protección (Financiero, PII, Credenciales).
* **Sensitivity Control:** Slider (Low/Med/High) que ajusta los umbrales de confianza del motor de detección.
* **Live Stats:** Visualización en tiempo real de latencia de intercepción (ms) y amenazas bloqueadas.

### 2.2. The Sentinel (Intercepción)
* **DOM Watcher:** Detección agnóstica de campos de entrada en SPAs (React/Vue/Svelte) utilizados por proveedores de IA.
* **Payload Scrubbing:** Análisis del texto antes de la transmisión de red.
* **Visual Masking:** El usuario ve sus datos reales, pero el navegador envía tokens opacos.

### 2.3. Audit Vault (Persistencia)
* **Historial Cifrado:** Registro de actividad guardado localmente.
* **Search & Export:** Capacidad de búsqueda por tipo de amenaza y exportación descifrada (requiere re-autenticación).

## 3. Requerimientos No Funcionales
* **Privacidad:** Arquitectura Zero-Knowledge. El servidor de licencias no ve el tráfico.
* **Performance:** Latencia añadida por el scrubbing < 50ms.
* **Seguridad:** Cifrado AES-256 en reposo para logs.