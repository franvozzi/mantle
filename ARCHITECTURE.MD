# 🏗️ Technical Architecture & Stack

## 1. Tech Stack
* **Runtime (Dev & Build):** Bun (v1.1+). Usado para bundling, testing y gestión de paquetes.
* **Extension Core:** Manifest V3.
* **Language:** TypeScript (Strict Mode).
* **Storage:** IndexedDB (Logs), chrome.storage.session (Vault), chrome.storage.local (Config).
* **Cryptography:** Web Crypto API (Nativo del navegador).

## 2. Diseño de Componentes (Technical Deep Dive)

### 2.1. The Interceptor (Content Script Isolated World)
El script de contenido vive en un "Mundo Aislado".
* **Shadow DOM Injection:** La UI de la extensión (alertas, popups en el chat) se inyecta dentro de un Shadow Root cerrado para evitar conflictos CSS con la página huésped (ej. ChatGPT).
* **Event Hijacking:** Se interceptan eventos `keydown` (Enter) y `click` (Submit Button). Se usa `event.stopImmediatePropagation()` para congelar el envío hasta que el Service Worker autorice.

### 2.2. The Core (Background Service Worker)
Orquestador asíncrono que no tiene acceso al DOM.
* **Message Bus:** Sistema de mensajería tipado para coordinar Content Script <-> Worker.
* **Offscreen Document Strategy:** Para tareas de NLP intensivas que bloqueen el Event Loop, se levanta un documento oculto (`offscreen`) que procesa el texto sin congelar la UI del navegador.

### 2.3. The Vault (Ephemeral Storage Logic)
El sistema de "Vaulting" es la pieza clave de la des-anonimización.
* **Estructura:** Hash Map en memoria (`chrome.storage.session`).
* **Ciclo de vida:**
    1.  **Entrada:** `Dato Real` -> Generar UUID -> `[TOKEN_ID]`.
    2.  **Mapeo:** `{ "[TOKEN_ID]": "Dato Real" }` -> Guardar en Session.
    3.  **Salida:** Enviar `[TOKEN_ID]` a la IA.
    4.  **Restauración:** Recibir respuesta -> Regex busca `[TOKEN_ID]` -> Reemplazar con valor del Vault.
* **Seguridad:** Al cerrar el navegador, la memoria se purga. No hay persistencia en disco de las claves de mapeo.

### 2.4. Cryptography Standards
* **Logs en Reposo (IndexedDB):**
    * Algoritmo: **AES-GCM** (256-bit).
    * Clave: Derivada mediante **PBKDF2** (100k iteraciones) usando una "Salt" local única y un secreto del usuario.
    * Vector de Inicialización (IV): Único por registro.

## 3. Diagrama de Flujo de Datos

[Input Usuario] 
      ⬇
[Content Script Interceptor] --(Msg)--> [Service Worker Scrubbing]
                                                ⬇
                                          [Local NLP Analysis]
                                                ⬇
                                          [Decision: PII Found?]
                                          /           \
                                      (NO)           (YES)
                                       ⬇               ⬇
                                 [Allow Send]    [Vault & Tokenize]
                                                       ⬇
                                                 [Send Tokens to AI]