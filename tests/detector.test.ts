/**
 * Tests for the unified Detector class
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { Detector } from '../src/shared/detection/detector';

describe('Detector', () => {
    let detector: Detector;

    beforeEach(() => {
        detector = new Detector({ sensitivity: 'medium' });
    });

    describe('Credit Card Detection', () => {
        test('detects valid credit card', () => {
            const text = 'Please charge my card 4111111111111111';
            const entities = detector.analyze(text);

            expect(entities.length).toBe(1);
            expect(entities[0]?.type).toBe('CREDIT_CARD');
            expect(entities[0]?.value).toBe('4111111111111111');
            expect(entities[0]?.token).toBe('[CREDIT_CARD_1]');
        });

        test('skips invalid credit card (fails Luhn)', () => {
            const text = 'Invalid card 1234567890123456';
            const entities = detector.analyze(text);

            const ccEntities = entities.filter((e) => e.type === 'CREDIT_CARD');
            expect(ccEntities.length).toBe(0);
        });
    });

    describe('Email Detection', () => {
        test('detects email address', () => {
            const text = 'Email me at john.doe@example.com';
            const entities = detector.analyze(text);

            expect(entities.length).toBe(1);
            expect(entities[0]?.type).toBe('EMAIL');
            expect(entities[0]?.value).toBe('john.doe@example.com');
        });

        test('detects multiple emails', () => {
            detector.resetCounters();
            const text = 'Contact alice@example.com or bob@test.org';
            const entities = detector.analyze(text);

            const emails = entities.filter((e) => e.type === 'EMAIL');
            expect(emails.length).toBe(2);
            expect(emails[0]?.token).toBe('[EMAIL_1]');
            expect(emails[1]?.token).toBe('[EMAIL_2]');
        });
    });

    describe('Phone Detection', () => {
        test('detects US phone number', () => {
            const text = 'Call me at 555-123-4567';
            const entities = detector.analyze(text);

            expect(entities.length).toBe(1);
            expect(entities[0]?.type).toBe('PHONE');
        });

        test('detects phone with parentheses', () => {
            const text = 'My number is (555) 123-4567';
            const entities = detector.analyze(text);

            const phones = entities.filter((e) => e.type === 'PHONE');
            expect(phones.length).toBe(1);
        });
    });

    describe('SSN Detection', () => {
        test('detects SSN with dashes', () => {
            const text = 'My SSN is 123-45-6789';
            const entities = detector.analyze(text);

            expect(entities.length).toBe(1);
            expect(entities[0]?.type).toBe('SSN');
            expect(entities[0]?.value).toBe('123-45-6789');
        });
    });

    describe('Name Detection', () => {
        test('detects full name pattern', () => {
            const text = 'Hello, I am John Smith';
            const entities = detector.analyze(text);

            const names = entities.filter((e) => e.type === 'PERSON');
            expect(names.length).toBe(1);
            expect(names[0]?.value).toBe('John Smith');
        });

        test('detects multiple names', () => {
            detector.resetCounters();
            const text = 'Meeting with John Smith and Mary Johnson tomorrow';
            const entities = detector.analyze(text);

            const names = entities.filter((e) => e.type === 'PERSON');
            expect(names.length).toBe(2);
        });
    });

    describe('Address Detection', () => {
        test('detects street address', () => {
            const text = 'Ship to 123 Main Street';
            const entities = detector.analyze(text);

            const addresses = entities.filter((e) => e.type === 'ADDRESS');
            expect(addresses.length).toBe(1);
        });

        test('detects address with abbreviation', () => {
            const text = 'Located at 456 Oak Ave';
            const entities = detector.analyze(text);

            const addresses = entities.filter((e) => e.type === 'ADDRESS');
            expect(addresses.length).toBe(1);
        });
    });

    describe('Mixed Content', () => {
        test('detects multiple entity types', () => {
            detector.resetCounters();
            const text = `
        Hi, I'm John Smith. 
        Email: john@example.com
        Phone: 555-123-4567
        Card: 4111111111111111
      `;

            const entities = detector.analyze(text);

            expect(entities.some((e) => e.type === 'PERSON')).toBe(true);
            expect(entities.some((e) => e.type === 'EMAIL')).toBe(true);
            expect(entities.some((e) => e.type === 'PHONE')).toBe(true);
            expect(entities.some((e) => e.type === 'CREDIT_CARD')).toBe(true);
        });
    });

    describe('Sensitivity Levels', () => {
        test('low sensitivity only detects high-confidence patterns', () => {
            const lowDetector = new Detector({ sensitivity: 'low' });
            const text = 'Hi John, call me at 555-123-4567';

            const entities = lowDetector.analyze(text);

            // Should detect phone but not name at low sensitivity
            const phones = entities.filter((e) => e.type === 'PHONE');
            const names = entities.filter((e) => e.type === 'PERSON');

            expect(phones.length).toBe(1);
            expect(names.length).toBe(0);
        });
    });

    describe('Token Generation', () => {
        test('generates semantic tokens', () => {
            const text = 'Email: test@example.com, Phone: 555-123-4567';
            const entities = detector.analyze(text);

            const email = entities.find((e) => e.type === 'EMAIL');
            const phone = entities.find((e) => e.type === 'PHONE');

            expect(email?.token).toMatch(/\[EMAIL_\d+\]/);
            expect(phone?.token).toMatch(/\[PHONE_\d+\]/);
        });

        test('resets counters correctly', () => {
            detector.analyze('Email: a@b.com');
            detector.resetCounters();

            const entities = detector.analyze('Email: c@d.com');
            expect(entities[0]?.token).toBe('[EMAIL_1]');
        });
    });

    describe('Overlap Handling', () => {
        test('deduplicates overlapping entities', () => {
            // This shouldn't happen frequently, but ensure robustness
            const text = 'Contact: 555-123-4567';
            const entities = detector.analyze(text);

            // Should not have duplicate entries for same text
            const phones = entities.filter((e) => e.type === 'PHONE');
            expect(phones.length).toBe(1);
        });
    });

    describe('Performance', () => {
        test('processes text under 50ms', () => {
            const longText = `
        Customer: John Smith
        Email: john.smith@example.com
        Phone: (555) 123-4567
        SSN: 123-45-6789
        Card: 4111111111111111
        Address: 123 Main Street
      `.repeat(10);

            const start = performance.now();
            detector.analyze(longText);
            const duration = performance.now() - start;

            expect(duration).toBeLessThan(50);
        });
    });
});
