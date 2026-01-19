/**
 * L1: High-speed regex patterns for structured data detection
 * These patterns are optimized for accuracy and speed (~1ms execution)
 */

export const PATTERNS = {
    // Credit cards (Visa, MC, Amex, Discover) - requires Luhn validation
    CREDIT_CARD:
        /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,

    // US Social Security Numbers (with basic validation)
    SSN: /\b(?!000|666|9\d{2})\d{3}[-\s]?(?!00)\d{2}[-\s]?(?!0000)\d{4}\b/g,

    // Email addresses (RFC 5322 simplified)
    EMAIL: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,

    // Phone numbers (international formats)
    PHONE:
        /(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g,

    // IP addresses (IPv4)
    IP_ADDRESS:
        /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,

    // Dates (various formats: MM/DD/YYYY, DD-MM-YYYY, YYYY-MM-DD)
    DATE: /\b(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}[-/]\d{1,2}[-/]\d{1,2})\b/g,

    // API Keys / Secrets (common patterns)
    API_KEY:
        /\b(?:sk-[a-zA-Z0-9]{32,}|api[_-]?key[_-]?[=:]\s*['"]?[a-zA-Z0-9]{20,}['"]?)\b/gi,

    // AWS Access Keys
    AWS_KEY: /\b(?:AKIA|ABIA|ACCA|ASIA)[A-Z0-9]{16}\b/g,
} as const;

export type PatternType = keyof typeof PATTERNS;

/**
 * Luhn algorithm for credit card validation
 * Returns true if the number passes the checksum
 */
export function isValidCreditCard(number: string): boolean {
    const digits = number.replace(/\D/g, '');

    if (digits.length < 13 || digits.length > 19) {
        return false;
    }

    let sum = 0;
    let isEven = false;

    for (let i = digits.length - 1; i >= 0; i--) {
        let digit = parseInt(digits[i]!, 10);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    return sum % 10 === 0;
}

/**
 * Validate email format more strictly
 */
export function isValidEmail(email: string): boolean {
    // Basic structure check
    const parts = email.split('@');
    if (parts.length !== 2) return false;

    const [local, domain] = parts;
    if (!local || !domain) return false;

    // Domain must have at least one dot
    if (!domain.includes('.')) return false;

    // TLD must be at least 2 chars
    const tld = domain.split('.').pop();
    if (!tld || tld.length < 2) return false;

    return true;
}

/**
 * Check if phone number has valid structure
 */
export function isValidPhone(phone: string): boolean {
    const digits = phone.replace(/\D/g, '');
    // US numbers: 10 digits, or 11 with country code
    return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
}
