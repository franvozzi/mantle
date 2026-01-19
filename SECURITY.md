# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

### 1. Do NOT create a public GitHub issue

Security vulnerabilities should never be reported through public channels.

### 2. Contact us privately

Send details to the repository owner via GitHub's private vulnerability reporting feature or direct contact.

### 3. Include the following information

- Type of vulnerability (XSS, injection, data leak, etc.)
- Full path to the affected source file(s)
- Steps to reproduce the issue
- Potential impact assessment
- Suggested fix (if any)

### 4. Response timeline

- **Initial response:** Within 48 hours
- **Status update:** Within 7 days
- **Resolution target:** Within 30 days for critical issues

## Security Measures

### Data Protection
- All sensitive data processing occurs locally (zero-knowledge architecture)
- No PII is transmitted to external servers
- Vault data uses `chrome.storage.session` (ephemeral, cleared on browser close)
- Logs are encrypted with AES-256-GCM

### Extension Security
- Content Security Policy (CSP) enforced
- No external CDN dependencies
- All scripts are bundled locally
- Manifest V3 compliance

### Development Practices
- Dependabot enabled for automatic security updates
- CodeQL static analysis on all PRs
- Required code review before merging
- Protected main branch

## Acknowledgments

We appreciate responsible disclosure and will acknowledge security researchers who report valid vulnerabilities.
