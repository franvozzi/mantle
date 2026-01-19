# Data Flow Pipeline

## Flujo de Salida (Outbound)
1. **Captura:** El usuario envía un mensaje. El Content Script bloquea el evento original.
2. **Análisis:** El texto viaja al Service Worker.
3. **Scrubbing:** Se identifican entidades sensibles (PII/Secrets).
4. **Tokenización:** Se generan IDs únicos; los originales van al Vault.
5. **Transmisión:** Se envía el texto sanitizado al servidor de la IA.

## Flujo de Entrada (Inbound)
1. **Recepción:** La IA responde.
2. **Escaneo:** El Content Script busca patrones de tokens (`[REDACTED_...]`).
3. **Lookup:** Se solicita el valor real al Vault mediante el ID del token.
4. **Restauración:** Se inyecta el valor real visualmente en el DOM del chat.