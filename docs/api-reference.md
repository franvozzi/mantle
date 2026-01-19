# Internal Message API

## `SEND_FOR_SCRUBBING`
**De:** Content Script -> Service Worker.
**Payload:** `{ text: string, context: string }`.
**Response:** `{ cleanText: string, detectedCount: number }`.

## `GET_VAULT_VALUE`
**De:** Content Script -> Service Worker.
**Payload:** `{ tokenId: string }`.
**Response:** `{ originalValue: string }`.