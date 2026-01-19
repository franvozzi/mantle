/**
 * Vault - Secure ephemeral storage for token ↔ data mapping
 * Uses chrome.storage.session which is purged on browser close
 */

import type { VaultEntry, EntityType } from '../types';

const STORAGE_KEY = 'ai_shield_vault';

export class Vault {
    /**
     * Store a token-to-original mapping
     */
    async store(token: string, original: string, type: EntityType): Promise<void> {
        const entries = await this.getAll();

        entries[token] = {
            token,
            original,
            type,
            createdAt: Date.now(),
        };

        await chrome.storage.session.set({ [STORAGE_KEY]: entries });
    }

    /**
     * Store multiple entries at once (more efficient for batch operations)
     */
    async storeMany(items: Array<{ token: string; original: string; type: EntityType }>): Promise<void> {
        const entries = await this.getAll();
        const now = Date.now();

        for (const item of items) {
            entries[item.token] = {
                token: item.token,
                original: item.original,
                type: item.type,
                createdAt: now,
            };
        }

        await chrome.storage.session.set({ [STORAGE_KEY]: entries });
    }

    /**
     * Restore tokens in text back to original values
     * Uses exact matching first, then fuzzy matching for variations
     */
    async restore(text: string): Promise<string> {
        const entries = await this.getAll();

        if (Object.keys(entries).length === 0) {
            return text;
        }

        let restored = text;

        for (const [token, entry] of Object.entries(entries)) {
            // Try exact match first
            if (restored.includes(token)) {
                restored = this.replaceAll(restored, token, entry.original);
                continue;
            }

            // Try common variations that AI might produce
            const variations = this.getTokenVariations(token);
            for (const variation of variations) {
                if (restored.includes(variation)) {
                    restored = this.replaceAll(restored, variation, entry.original);
                    break;
                }
            }
        }

        return restored;
    }

    /**
     * Look up a specific token
     */
    async lookup(token: string): Promise<string | null> {
        const entries = await this.getAll();
        return entries[token]?.original ?? null;
    }

    /**
     * Get all vault entries
     */
    async getAll(): Promise<Record<string, VaultEntry>> {
        try {
            const result = await chrome.storage.session.get(STORAGE_KEY);
            return (result[STORAGE_KEY] as Record<string, VaultEntry>) ?? {};
        } catch {
            // storage.session might not be available in all contexts
            return {};
        }
    }

    /**
     * Get count of stored entries
     */
    async getCount(): Promise<number> {
        const entries = await this.getAll();
        return Object.keys(entries).length;
    }

    /**
     * Clear all vault entries
     */
    async clear(): Promise<void> {
        await chrome.storage.session.remove(STORAGE_KEY);
    }

    /**
     * Remove entries older than specified age (in milliseconds)
     */
    async pruneOld(maxAgeMs: number): Promise<number> {
        const entries = await this.getAll();
        const now = Date.now();
        let pruned = 0;

        for (const [token, entry] of Object.entries(entries)) {
            if (now - entry.createdAt > maxAgeMs) {
                delete entries[token];
                pruned++;
            }
        }

        if (pruned > 0) {
            await chrome.storage.session.set({ [STORAGE_KEY]: entries });
        }

        return pruned;
    }

    /**
     * Generate common variations of a token that AI might produce
     */
    private getTokenVariations(token: string): string[] {
        // Extract type and number from token like [PERSON_1]
        const match = token.match(/\[(\w+)_(\d+)\]/);
        if (!match) return [];

        const [, type, num] = match;

        return [
            // Space instead of underscore: [PERSON 1]
            `[${type} ${num}]`,
            // No brackets: PERSON_1
            `${type}_${num}`,
            // Lowercase: [person_1]
            token.toLowerCase(),
            // Title case with space: Person 1
            `${type!.charAt(0)}${type!.slice(1).toLowerCase()} ${num}`,
            // Just the placeholder style: <PERSON_1>
            `<${type}_${num}>`,
            // Curly braces: {PERSON_1}
            `{${type}_${num}}`,
        ];
    }

    /**
     * Cross-browser compatible replaceAll
     */
    private replaceAll(str: string, search: string, replacement: string): string {
        return str.split(search).join(replacement);
    }
}

// Export singleton
export const vault = new Vault();
