/**
 * Tests for Vault functionality
 * Note: These tests mock chrome.storage.session
 */

import { describe, test, expect, beforeEach, mock } from 'bun:test';

// Mock chrome.storage.session
const mockStorage: Record<string, unknown> = {};

globalThis.chrome = {
    storage: {
        session: {
            get: mock(async (key: string) => {
                return { [key]: mockStorage[key] };
            }),
            set: mock(async (items: Record<string, unknown>) => {
                Object.assign(mockStorage, items);
            }),
            remove: mock(async (key: string) => {
                delete mockStorage[key];
            }),
        },
    },
} as unknown as typeof chrome;

// Import after mocking
import { Vault } from '../src/shared/vault/vault';

describe('Vault', () => {
    let vault: Vault;

    beforeEach(() => {
        vault = new Vault();
        // Clear mock storage
        Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
    });

    describe('store()', () => {
        test('stores token mapping', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');

            const entries = await vault.getAll();
            expect(entries['[PERSON_1]']).toBeDefined();
            expect(entries['[PERSON_1]']?.original).toBe('John Smith');
            expect(entries['[PERSON_1]']?.type).toBe('PERSON');
        });

        test('stores multiple entries', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');
            await vault.store('[EMAIL_1]', 'john@example.com', 'EMAIL');

            const entries = await vault.getAll();
            expect(Object.keys(entries).length).toBe(2);
        });
    });

    describe('storeMany()', () => {
        test('stores multiple entries at once', async () => {
            await vault.storeMany([
                { token: '[PERSON_1]', original: 'John Smith', type: 'PERSON' },
                { token: '[EMAIL_1]', original: 'john@example.com', type: 'EMAIL' },
            ]);

            const entries = await vault.getAll();
            expect(Object.keys(entries).length).toBe(2);
        });
    });

    describe('restore()', () => {
        test('restores exact token matches', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');

            const text = 'Hello [PERSON_1], how are you?';
            const restored = await vault.restore(text);

            expect(restored).toBe('Hello John Smith, how are you?');
        });

        test('restores multiple tokens', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');
            await vault.store('[EMAIL_1]', 'john@example.com', 'EMAIL');

            const text = 'Contact [PERSON_1] at [EMAIL_1]';
            const restored = await vault.restore(text);

            expect(restored).toBe('Contact John Smith at john@example.com');
        });

        test('handles token variations - space instead of underscore', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');

            const text = 'Hello [PERSON 1], how are you?';
            const restored = await vault.restore(text);

            expect(restored).toBe('Hello John Smith, how are you?');
        });

        test('handles token variations - no brackets', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');

            const text = 'Hello PERSON_1, how are you?';
            const restored = await vault.restore(text);

            expect(restored).toBe('Hello John Smith, how are you?');
        });

        test('returns original text if no tokens found', async () => {
            const text = 'Hello World';
            const restored = await vault.restore(text);

            expect(restored).toBe('Hello World');
        });
    });

    describe('lookup()', () => {
        test('looks up existing token', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');

            const result = await vault.lookup('[PERSON_1]');
            expect(result).toBe('John Smith');
        });

        test('returns null for non-existent token', async () => {
            const result = await vault.lookup('[PERSON_99]');
            expect(result).toBeNull();
        });
    });

    describe('clear()', () => {
        test('clears all entries', async () => {
            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');
            await vault.store('[EMAIL_1]', 'john@example.com', 'EMAIL');

            await vault.clear();

            const count = await vault.getCount();
            expect(count).toBe(0);
        });
    });

    describe('getCount()', () => {
        test('returns correct count', async () => {
            expect(await vault.getCount()).toBe(0);

            await vault.store('[PERSON_1]', 'John Smith', 'PERSON');
            expect(await vault.getCount()).toBe(1);

            await vault.store('[EMAIL_1]', 'john@example.com', 'EMAIL');
            expect(await vault.getCount()).toBe(2);
        });
    });

    describe('pruneOld()', () => {
        test('removes entries older than max age', async () => {
            // Store with old timestamp
            await vault.store('[OLD_1]', 'Old Data', 'PERSON');

            // Manually set old timestamp
            const entries = await vault.getAll();
            entries['[OLD_1]']!.createdAt = Date.now() - 60 * 60 * 1000; // 1 hour ago
            await (chrome.storage.session.set as ReturnType<typeof mock>)({
                ai_shield_vault: entries,
            });

            // Store fresh entry
            await vault.store('[NEW_1]', 'New Data', 'PERSON');

            // Prune entries older than 30 minutes
            const pruned = await vault.pruneOld(30 * 60 * 1000);

            expect(pruned).toBe(1);
            expect(await vault.getCount()).toBe(1);
            expect(await vault.lookup('[NEW_1]')).toBe('New Data');
            expect(await vault.lookup('[OLD_1]')).toBeNull();
        });
    });
});
