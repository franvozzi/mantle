# Threat Model & Mitigations

| Amenaza | Vector de Ataque | Mitigación |
| :--- | :--- | :--- |
| **Data Leakage** | El script de la página lee el prompt antes del proxy. | Intercepción en fase de "Capture" (Priority listeners). |
| **Vault Access** | Otra extensión intenta leer el storage. | Uso de `chrome.storage.session` (aislado por extensión). |
| **Malicious AI** | La IA intenta extraer datos mediante inyección. | Sanitización estricta de la respuesta con DOMPurify. |
| **Local Exposure** | Alguien accede físicamente a la PC. | Logs en IndexedDB cifrados con AES-GCM 256. |