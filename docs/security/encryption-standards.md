# Encryption & Cryptography Specs

## Algoritmos
- **Cifrado Simétrico:** AES-GCM de 256 bits.
- **Derivación de Claves:** PBKDF2 con 100,000 iteraciones.
- **Hashing:** SHA-256 para validación de integridad.

## Implementación con Web Crypto API
El sistema utiliza el runtime del navegador para generar un `CryptoKey` no exportable. 
- El `IV` (Initialization Vector) se genera de forma aleatoria para cada entrada del log.
- La clave de cifrado nunca se guarda en texto plano; se deriva de un secreto local único generado durante la instalación.