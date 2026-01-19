# 🚀 Setup & Developer Guide: AI Privacy Shield

> Este es el archivo setup-guide.md detallado y optimizado para tu flujo de trabajo en Google Antigravity utilizando Bun. Está diseñado para que cualquier desarrollador (o tú mismo en el futuro) pueda levantar el entorno de la AI Privacy Shield de forma determinista y segura.

Este documento describe el proceso de configuración, desarrollo y despliegue local de la extensión. Se asume un entorno basado en **Bun** para la gestión de paquetes y ejecución de tareas.

---

## 1. Requisitos Previos

Antes de comenzar, asegúrate de tener instaladas las siguientes herramientas:

- **Runtime:** Bun (v1.1 o superior).
- **Navegador:** Google Chrome (versión estable) o cualquier navegador basado en Chromium (Edge, Brave, Opera).
- **IDE:** Recomendado usar herramientas compatibles con Google Antigravity para integración fluida de las `rules/`.

---

## 2. Inicialización del Proyecto

Sigue estos pasos para preparar el entorno local:

```bash
# 1. Clonar el repositorio (o inicializar carpeta en Antigravity)
mkdir ai-privacy-shield && cd ai-privacy-shield

# 2. Inicializar el proyecto con Bun
bun init -y

# 3. Instalar dependencias de producción (UI y Utilidades)
bun add react react-dom framer-motion clsx tailwind-merge dompurify

# 4. Instalar dependencias de desarrollo
bun add -d @types/chrome @types/react @types/react-dom @types/node typescript bun-types vite @vitejs/plugin-react
```

---

## 3. Estructura de Scripts (package.json)

Configura los siguientes scripts en tu `package.json` para automatizar el ciclo de vida del desarrollo:

```json
"scripts": {
  "dev": "vite build --watch",
  "build": "vite build",
  "test": "bun test",
  "lint": "eslint src/**/*.ts",
  "clean": "rm -rf dist"
}
```

---

## 4. Flujo de Desarrollo

### 4.1. Compilación en tiempo real

Para desarrollar la extensión y ver los cambios reflejados (requiere recarga manual en la página de extensiones):

```bash
bun run dev
```

### 4.2. Ejecución de Pruebas

Dado que el proyecto maneja lógica crítica de Scrubbing y Criptografía, es obligatorio pasar los tests antes de cualquier build:

```bash
bun test
```

> [!NOTE]
> Los tests utilizan el runner nativo de Bun para validar los patrones de Regex y la integridad del cifrado AES-GCM.

---

## 5. Carga de la Extensión en Chrome

Una vez ejecutado el comando de build, sigue estos pasos:

1. Abre Chrome y navega a `chrome://extensions/`.
2. Activa el **"Modo de desarrollador"** (Developer mode) en la esquina superior derecha.
3. Haz clic en **"Cargar desempaquetada"** (Load unpacked).
4. Selecciona la carpeta `dist/` generada en la raíz del proyecto.

---

## 6. Configuración de Seguridad Local

Siguiendo las Security Rules del proyecto:

- **Variables de Entorno:** Crea un archivo `.env` para las claves de desarrollo (ej. Licencia de testing). Nunca incluyas este archivo en el control de versiones.
- **CSP Local:** El entorno de desarrollo está configurado para permitir `wasm-unsafe-eval` únicamente para pruebas de modelos NLP locales en el Offscreen Document.

---

## 7. Troubleshooting Común

| Problema | Causa Probable | Solución |
|----------|----------------|----------|
| El Service Worker no carga | Error en `manifest.json` | Revisa que la ruta al worker sea relativa a `dist/`. |
| El Vault se vacía solo | Comportamiento esperado | `chrome.storage.session` se limpia al cerrar el navegador por diseño de seguridad. |
| Error de "Content Security Policy" | Script externo detectado | Asegúrate de que todas las dependencias estén bundleadas. Prohibido usar CDNs. |