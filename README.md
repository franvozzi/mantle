# 🛡️ AI Privacy Shield

> **Protect your sensitive data when using AI assistants**

AI Privacy Shield is a browser extension that intercepts, sanitizes, and restores sensitive information (PII, Secrets, Financial Data) in real-time when interacting with LLMs like ChatGPT, Claude, and Gemini. It acts as an application-layer security proxy without relying on external servers.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-Private-red)
![Manifest](https://img.shields.io/badge/Manifest-V3-green)

## ✨ Features

### 🎛️ Protection Console
- **Matrix Dashboard** — Control panel to enable/disable protection categories (Financial, PII, Credentials)
- **Sensitivity Control** — Adjustable slider (Low/Med/High) for detection confidence thresholds
- **Live Stats** — Real-time visualization of interception latency and blocked threats

### 🔍 The Sentinel (Interception)
- **DOM Watcher** — Agnostic detection of input fields in SPAs (React/Vue/Svelte) used by AI providers
- **Payload Scrubbing** — Text analysis before network transmission
- **Visual Masking** — Users see their real data, but the browser sends opaque tokens

### 🔐 Audit Vault (Persistence)
- **Encrypted History** — Activity log stored locally with AES-256 encryption
- **Search & Export** — Search by threat type and encrypted export (requires re-authentication)

## 🏗️ Architecture

```
[User Input] 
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
```

For detailed technical architecture, see [ARCHITECTURE.MD](./ARCHITECTURE.MD).

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Runtime** | Bun v1.1+ |
| **Extension Core** | Manifest V3 |
| **Language** | TypeScript (Strict Mode) |
| **UI Framework** | React 19 |
| **Storage** | IndexedDB (Logs), chrome.storage.session (Vault), chrome.storage.local (Config) |
| **Cryptography** | Web Crypto API (Native) |

## 📦 Installation

### Prerequisites

- [Bun](https://bun.sh) v1.1 or higher
- Chrome/Chromium-based browser

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ai-shield.git
   cd ai-shield
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Build the extension**
   ```bash
   bun run build
   ```

4. **Load in Chrome**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## 🚀 Development

```bash
# Start development mode with hot reload
bun run dev

# Run tests
bun test

# Type checking
bun run typecheck
```

## 📁 Project Structure

```
ai-shield/
├── src/
│   ├── background/       # Service Worker (core orchestration)
│   ├── content/          # Content scripts (DOM interception)
│   ├── popup/            # Extension popup UI (React)
│   ├── offscreen/        # Offscreen document for heavy NLP tasks
│   ├── shared/           # Shared utilities and types
│   └── manifest.json     # Extension manifest
├── docs/                 # Documentation
├── tests/                # Test files
├── scripts/              # Build and utility scripts
└── dist/                 # Built extension (generated)
```

## 🔒 Security

- **Zero-Knowledge Architecture** — The license server never sees your traffic
- **Local-First Processing** — All PII detection happens on your device
- **AES-256 Encryption** — Logs at rest are encrypted with PBKDF2-derived keys
- **Session-Based Vault** — Token mappings purge when the browser closes

## 📚 Documentation

- [Setup Guide](./docs/setup-guide.md)
- [Architecture Details](./ARCHITECTURE.MD)
- [API Reference](./docs/api-reference.md)

## 🤝 Contributing

This is a private project. Please contact the maintainers for contribution guidelines.

## 📄 License

Private — All rights reserved.

---

<p align="center">
  <strong>Built with 🛡️ for privacy-conscious AI users</strong>
</p>
