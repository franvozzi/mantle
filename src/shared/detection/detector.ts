/**
 * Unified Detection Engine
 * Tiered execution: L1 (Regex) -> L2 (Dictionary) -> L3 (Optional ML)
 */

import type { DetectedEntity, EntityType } from '../types';
import {
    PATTERNS,
    isValidCreditCard,
    isValidEmail,
    isValidPhone,
} from './patterns';
import {
    isPotentialName,
    isFirstName,
    isLastName,
    findCity,
    looksLikeAddress,
} from './dictionaries';

export interface DetectorConfig {
    sensitivity: 'low' | 'medium' | 'high';
    enabledTypes: Set<EntityType>;
}

const DEFAULT_ENABLED_TYPES: EntityType[] = [
    'CREDIT_CARD',
    'SSN',
    'EMAIL',
    'PHONE',
    'IP_ADDRESS',
    'PERSON',
    'ADDRESS',
];

export class Detector {
    private config: DetectorConfig;
    private tokenCounters: Map<EntityType, number> = new Map();

    constructor(config: Partial<DetectorConfig> = {}) {
        this.config = {
            sensitivity: config.sensitivity ?? 'medium',
            enabledTypes: config.enabledTypes ?? new Set(DEFAULT_ENABLED_TYPES),
        };
    }

    /**
     * Analyze text and return all detected entities
     */
    analyze(text: string): DetectedEntity[] {
        const startTime = performance.now();
        const entities: DetectedEntity[] = [];

        // L1: Pattern-based detection (fastest, ~1ms)
        entities.push(...this.detectPatterns(text));

        // L2: Dictionary-based detection (medium sensitivity+)
        if (this.config.sensitivity !== 'low') {
            entities.push(...this.detectNames(text));
            entities.push(...this.detectAddresses(text));
        }

        // Sort by position and deduplicate overlapping entities
        const result = this.deduplicateOverlaps(entities);

        const duration = performance.now() - startTime;
        if (duration > 50) {
            console.warn(`[AI Shield] Detection took ${duration.toFixed(2)}ms - exceeds 50ms target`);
        }

        return result;
    }

    /**
     * L1: Regex pattern matching for structured data
     */
    private detectPatterns(text: string): DetectedEntity[] {
        const results: DetectedEntity[] = [];

        // Credit Cards
        if (this.config.enabledTypes.has('CREDIT_CARD')) {
            const regex = new RegExp(PATTERNS.CREDIT_CARD.source, 'g');
            let match;
            while ((match = regex.exec(text)) !== null) {
                if (isValidCreditCard(match[0])) {
                    results.push(this.createEntity('CREDIT_CARD', match[0], match.index, 0.99));
                }
            }
        }

        // SSN
        if (this.config.enabledTypes.has('SSN')) {
            const regex = new RegExp(PATTERNS.SSN.source, 'g');
            let match;
            while ((match = regex.exec(text)) !== null) {
                results.push(this.createEntity('SSN', match[0], match.index, 0.95));
            }
        }

        // Email
        if (this.config.enabledTypes.has('EMAIL')) {
            const regex = new RegExp(PATTERNS.EMAIL.source, 'gi');
            let match;
            while ((match = regex.exec(text)) !== null) {
                if (isValidEmail(match[0])) {
                    results.push(this.createEntity('EMAIL', match[0], match.index, 0.98));
                }
            }
        }

        // Phone
        if (this.config.enabledTypes.has('PHONE')) {
            const regex = new RegExp(PATTERNS.PHONE.source, 'g');
            let match;
            while ((match = regex.exec(text)) !== null) {
                if (isValidPhone(match[0])) {
                    results.push(this.createEntity('PHONE', match[0], match.index, 0.90));
                }
            }
        }

        // IP Address
        if (this.config.enabledTypes.has('IP_ADDRESS')) {
            const regex = new RegExp(PATTERNS.IP_ADDRESS.source, 'g');
            let match;
            while ((match = regex.exec(text)) !== null) {
                results.push(this.createEntity('IP_ADDRESS', match[0], match.index, 0.95));
            }
        }

        return results;
    }

    /**
     * L2: Dictionary-based name detection
     */
    private detectNames(text: string): DetectedEntity[] {
        if (!this.config.enabledTypes.has('PERSON')) {
            return [];
        }

        const results: DetectedEntity[] = [];
        // Split by whitespace but preserve positions
        const wordRegex = /\b[A-Z][a-z]+\b/g;
        const words: Array<{ word: string; index: number }> = [];

        let match;
        while ((match = wordRegex.exec(text)) !== null) {
            words.push({ word: match[0], index: match.index });
        }

        // Look for "FirstName LastName" patterns
        for (let i = 0; i < words.length - 1; i++) {
            const first = words[i]!;
            const second = words[i + 1]!;

            // Check if consecutive words form a name
            if (isFirstName(first.word) && isLastName(second.word)) {
                // Verify they're adjacent in text (only whitespace between)
                const between = text.slice(first.index + first.word.length, second.index);
                if (/^\s+$/.test(between)) {
                    const fullName = `${first.word}${between}${second.word}`;
                    results.push(
                        this.createEntity('PERSON', fullName, first.index, 0.85)
                    );
                    i++; // Skip the last name
                }
            }
        }

        // In high sensitivity, also detect single names
        if (this.config.sensitivity === 'high') {
            for (const { word, index } of words) {
                // Skip if already part of a full name
                const alreadyDetected = results.some(
                    (e) => index >= e.start && index < e.end
                );
                if (!alreadyDetected && isPotentialName(word)) {
                    results.push(this.createEntity('PERSON', word, index, 0.60));
                }
            }
        }

        return results;
    }

    /**
     * L2: Address detection
     */
    private detectAddresses(text: string): DetectedEntity[] {
        if (!this.config.enabledTypes.has('ADDRESS')) {
            return [];
        }

        const results: DetectedEntity[] = [];

        // Look for patterns like "123 Main Street" or "456 Oak Ave, City, State"
        const addressRegex = /\b\d+\s+[A-Za-z]+(?:\s+[A-Za-z]+)*\s+(?:Street|St|Avenue|Ave|Boulevard|Blvd|Drive|Dr|Road|Rd|Lane|Ln|Way|Court|Ct|Place|Pl)\.?(?:,?\s*(?:Apt|Suite|Ste|Unit|#)\s*\d+)?/gi;

        let match;
        while ((match = addressRegex.exec(text)) !== null) {
            results.push(this.createEntity('ADDRESS', match[0], match.index, 0.80));
        }

        return results;
    }

    /**
     * Create a detected entity with generated token
     */
    private createEntity(
        type: EntityType,
        value: string,
        start: number,
        confidence: number
    ): DetectedEntity {
        return {
            type,
            value,
            start,
            end: start + value.length,
            confidence,
            token: this.generateToken(type),
        };
    }

    /**
     * Generate semantic token like [PERSON_1], [EMAIL_2]
     */
    private generateToken(type: EntityType): string {
        const count = (this.tokenCounters.get(type) ?? 0) + 1;
        this.tokenCounters.set(type, count);
        return `[${type}_${count}]`;
    }

    /**
     * Remove overlapping entities, keeping higher confidence ones
     */
    private deduplicateOverlaps(entities: DetectedEntity[]): DetectedEntity[] {
        if (entities.length === 0) return [];

        // Sort by start position, then by length (longer first)
        entities.sort((a, b) => {
            if (a.start !== b.start) return a.start - b.start;
            return (b.end - b.start) - (a.end - a.start);
        });

        const result: DetectedEntity[] = [];

        for (const entity of entities) {
            const last = result[result.length - 1];

            // No overlap with previous entity
            if (!last || entity.start >= last.end) {
                result.push(entity);
            }
            // Overlap: keep the one with higher confidence
            else if (entity.confidence > last.confidence) {
                result[result.length - 1] = entity;
            }
            // Otherwise skip this entity (keep previous)
        }

        return result;
    }

    /**
     * Reset token counters (call before each new message analysis)
     */
    resetCounters(): void {
        this.tokenCounters.clear();
    }

    /**
     * Update detector configuration
     */
    updateConfig(config: Partial<DetectorConfig>): void {
        if (config.sensitivity !== undefined) {
            this.config.sensitivity = config.sensitivity;
        }
        if (config.enabledTypes !== undefined) {
            this.config.enabledTypes = config.enabledTypes;
        }
    }

    /**
     * Get current configuration
     */
    getConfig(): DetectorConfig {
        return { ...this.config };
    }
}

// Export singleton for shared use
export const detector = new Detector();
