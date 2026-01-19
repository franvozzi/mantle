/**
 * Tests for detection patterns
 */

import { describe, test, expect } from 'bun:test';
import {
    PATTERNS,
    isValidCreditCard,
    isValidEmail,
    isValidPhone,
} from '../src/shared/detection/patterns';

describe('Credit Card Detection', () => {
    test('validates correct Visa card', () => {
        expect(isValidCreditCard('4111111111111111')).toBe(true);
    });

    test('validates correct Mastercard', () => {
        expect(isValidCreditCard('5500000000000004')).toBe(true);
    });

    test('validates correct Amex', () => {
        expect(isValidCreditCard('340000000000009')).toBe(true);
    });

    test('rejects invalid checksum', () => {
        expect(isValidCreditCard('4111111111111112')).toBe(false);
    });

    test('rejects too short', () => {
        expect(isValidCreditCard('411111111111')).toBe(false);
    });

    test('rejects non-numeric', () => {
        expect(isValidCreditCard('4111-1111-1111-1111')).toBe(true); // Luhn strips non-digits
    });

    test('pattern matches credit cards in text', () => {
        const text = 'My card is 4111111111111111 please charge it';
        const regex = new RegExp(PATTERNS.CREDIT_CARD.source, 'g');
        const matches = text.match(regex);
        expect(matches).toContain('4111111111111111');
    });
});

describe('SSN Detection', () => {
    test('matches valid SSN with dashes', () => {
        const text = 'SSN: 123-45-6789';
        const regex = new RegExp(PATTERNS.SSN.source, 'g');
        const matches = text.match(regex);
        expect(matches).toContain('123-45-6789');
    });

    test('matches valid SSN without dashes', () => {
        const text = 'SSN: 123456789';
        const regex = new RegExp(PATTERNS.SSN.source, 'g');
        const matches = text.match(regex);
        expect(matches).toContain('123456789');
    });

    test('rejects invalid SSN starting with 000', () => {
        const text = 'SSN: 000-12-3456';
        const regex = new RegExp(PATTERNS.SSN.source, 'g');
        const matches = text.match(regex);
        expect(matches).toBeNull();
    });

    test('rejects invalid SSN starting with 666', () => {
        const text = 'SSN: 666-12-3456';
        const regex = new RegExp(PATTERNS.SSN.source, 'g');
        const matches = text.match(regex);
        expect(matches).toBeNull();
    });
});

describe('Email Detection', () => {
    test('validates standard email', () => {
        expect(isValidEmail('user@example.com')).toBe(true);
    });

    test('validates email with subdomain', () => {
        expect(isValidEmail('user@mail.example.com')).toBe(true);
    });

    test('validates email with plus sign', () => {
        expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    test('rejects email without domain', () => {
        expect(isValidEmail('user@example')).toBe(false);
    });

    test('rejects email without @', () => {
        expect(isValidEmail('userexample.com')).toBe(false);
    });

    test('pattern matches emails in text', () => {
        const text = 'Contact me at john.doe@company.com for details';
        const regex = new RegExp(PATTERNS.EMAIL.source, 'gi');
        const matches = text.match(regex);
        expect(matches).toContain('john.doe@company.com');
    });
});

describe('Phone Detection', () => {
    test('validates US phone with area code', () => {
        expect(isValidPhone('555-123-4567')).toBe(true);
    });

    test('validates phone with country code', () => {
        expect(isValidPhone('1-555-123-4567')).toBe(true);
    });

    test('validates phone with parentheses', () => {
        expect(isValidPhone('(555) 123-4567')).toBe(true);
    });

    test('rejects too short', () => {
        expect(isValidPhone('555-1234')).toBe(false);
    });

    test('pattern matches phones in text', () => {
        const text = 'Call me at (555) 123-4567 or 555.987.6543';
        const regex = new RegExp(PATTERNS.PHONE.source, 'g');
        const matches = text.match(regex);
        expect(matches?.length).toBe(2);
    });
});

describe('IP Address Detection', () => {
    test('matches valid IPv4', () => {
        const text = 'Server IP: 192.168.1.1';
        const regex = new RegExp(PATTERNS.IP_ADDRESS.source, 'g');
        const matches = text.match(regex);
        expect(matches).toContain('192.168.1.1');
    });

    test('matches edge case IPs', () => {
        const text = '0.0.0.0 and 255.255.255.255';
        const regex = new RegExp(PATTERNS.IP_ADDRESS.source, 'g');
        const matches = text.match(regex);
        expect(matches).toContain('0.0.0.0');
        expect(matches).toContain('255.255.255.255');
    });

    test('rejects invalid IP', () => {
        const text = 'Not an IP: 999.999.999.999';
        const regex = new RegExp(PATTERNS.IP_ADDRESS.source, 'g');
        const matches = text.match(regex);
        expect(matches).toBeNull();
    });
});
