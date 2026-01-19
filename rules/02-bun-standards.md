# Bun & Coding Standards

1. **Package Manager:** Usar exclusivamente `bun install` y `bun add`. No mezclar con `npm` o `yarn` para evitar conflictos en el `bun.lockb`.
2. **Testing:**
   * Usar el test runner nativo: `bun test`.
   * Los tests de Regex deben cubrir casos borde (falsos positivos).
3. **TypeScript:**
   * `noImplicitAny`: true.
   * Interfaces estrictas para todos los mensajes entre Content Script y Background.
4. **Performance:** Preferir las APIs nativas de Bun (`Bun.hash`, etc.) en scripts de build/CLI sobre librerías de Node.js.