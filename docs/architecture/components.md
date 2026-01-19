# Component Architecture

## 1. Content Scripts (The Sensors)
Actúan en el "Isolated World" de cada pestaña de LLM soportada.
- **Inyector de UI:** Renderiza elementos de Shadow DOM para evitar colisiones de CSS.
- **DOM Interceptor:** Escucha eventos de red y cambios en el árbol del DOM (`MutationObserver`).

## 2. Background Service Worker (The Orchestrator)
El núcleo lógico en Manifest V3.
- **Message Router:** Canaliza comunicaciones entre la UI de la extensión y los scripts de página.
- **Vault Controller:** Gestiona el ciclo de vida de los tokens en `chrome.storage.session`.

## 3. Offscreen Document (The Heavy Lifter)
Levantado dinámicamente para tareas que requieren APIs de DOM o cómputo intensivo (NLP pesado) que el Service Worker no puede ejecutar eficientemente.

## 4. Storage Layer
- **Session (Ephemeral):** Almacena el mapeo `Token -> Data`.
- **Local (Persistent):** Configuraciones de usuario y estado de suscripción.
- **IndexedDB (Audit):** Logs cifrados de larga duración.