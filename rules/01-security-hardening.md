# Security Hardening Rules

1. **Zero Exfiltration:** Ninguna función puede realizar `fetch()` a dominios que no sean el servidor de licencias. El texto del prompt nunca sale.
2. **DOM Safety:** Prohibido usar `innerHTML`. Usar `textContent` o `innerText` para prevenir XSS al restaurar datos desde el Vault.
3. **Dependency Audit:** Ejecutar `bun audit` en el pipeline de CI antes de cada build de producción.
4. **CSP (Content Security Policy):** `script-src 'self' 'wasm-unsafe-eval'; object-src 'none'`.