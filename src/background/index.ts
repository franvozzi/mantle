/**
 * Background Service Worker - Central Orchestrator for Mantle
 * Handles message routing, detection, vault management, and activity logging
 */

import { Detector } from '../shared/detection';
import { Vault } from '../shared/vault';
import type { Message, DetectedEntity, AnalysisResult, ShieldStats, EntityType, UserConfig } from '../shared/types';

// Initialize core components
const detector = new Detector();
const vault = new Vault();

// Extended stats with activity log
interface ActivityLogEntry {
    id: string;
    timestamp: number;
    platform: string;
    type: 'redacted' | 'blocked' | 'safe';
    entitiesCount: number;
    entityTypes: EntityType[];
    previewText: string;
}

interface ExtendedStats extends ShieldStats {
    sessionId: string;
    activityLog: ActivityLogEntry[];
    protectionEnabled: boolean;
    averageLatencyMs: number;
    lastLatencyMs: number;
    config: {
        piiEnabled: boolean;
        financialEnabled: boolean;
        locationEnabled: boolean;
        secretsEnabled: boolean;
        sensitivity: 'low' | 'medium' | 'high';
    };
}

// Generate session ID
const sessionId = Math.random().toString(36).substring(2, 8).toUpperCase();

// Statistics and config tracking
let stats: ExtendedStats = {
    totalInterceptions: 0,
    entitiesProtected: {} as Record<EntityType, number>,
    lastActivity: Date.now(),
    sessionId,
    activityLog: [],
    protectionEnabled: true,
    averageLatencyMs: 0,
    lastLatencyMs: 0,
    config: {
        piiEnabled: true,
        financialEnabled: true,
        locationEnabled: false,
        secretsEnabled: true,
        sensitivity: 'medium',
    },
};

// Load persisted stats on startup
loadStats();

/**
 * Load stats from storage
 */
async function loadStats(): Promise<void> {
    try {
        const result = await chrome.storage.local.get('shieldStats');
        if (result.shieldStats) {
            const saved = result.shieldStats as Partial<ExtendedStats>;
            stats = {
                ...stats,
                totalInterceptions: saved.totalInterceptions ?? 0,
                entitiesProtected: saved.entitiesProtected ?? {},
                lastActivity: saved.lastActivity ?? Date.now(),
                activityLog: saved.activityLog ?? [],
                protectionEnabled: saved.protectionEnabled ?? true,
                config: saved.config ?? stats.config,
            };

            // Apply saved config to detector
            detector.updateConfig({ sensitivity: stats.config.sensitivity });
        }
    } catch (error) {
        console.error('[Mantle] Failed to load stats:', error);
    }
}

/**
 * Save stats to storage
 */
async function saveStats(): Promise<void> {
    try {
        await chrome.storage.local.set({ shieldStats: stats });
    } catch (error) {
        console.error('[Mantle] Failed to save stats:', error);
    }
}

/**
 * Message handler for incoming requests
 */
chrome.runtime.onMessage.addListener(
    (message: Message, sender, sendResponse: (response: unknown) => void) => {
        handleMessage(message, sender)
            .then(sendResponse)
            .catch((error) => {
                console.error('[Mantle] Message handler error:', error);
                sendResponse({ error: error.message });
            });

        return true;
    }
);

/**
 * Action click handler - Opens the side panel
 */
chrome.action.onClicked.addListener((tab) => {
    if (tab.id) {
        chrome.sidePanel.open({ tabId: tab.id });
    }
});

/**
 * Route messages to appropriate handlers
 */
async function handleMessage(message: Message, sender: chrome.runtime.MessageSender): Promise<unknown> {
    switch (message.type) {
        case 'ANALYZE_TEXT':
            return analyzeText(message.payload as string, sender);

        case 'RESTORE_TOKENS':
            return vault.restore(message.payload as string);

        case 'GET_STATS':
            return getStats();

        case 'GET_ACTIVITY_LOG':
            return stats.activityLog.slice(-50); // Last 50 entries

        case 'CLEAR_VAULT':
            await vault.clear();
            return { success: true };

        case 'CLEAR_ACTIVITY_LOG':
            stats.activityLog = [];
            await saveStats();
            return { success: true };

        case 'UPDATE_CONFIG':
            return updateConfig(message.payload as Partial<ExtendedStats['config']>);

        case 'SET_PROTECTION_ENABLED':
            stats.protectionEnabled = message.payload as boolean;
            await saveStats();
            return { success: true, enabled: stats.protectionEnabled };

        default:
            console.warn('[Mantle] Unknown message type:', message.type);
            return null;
    }
}

/**
 * Analyze text for sensitive data and return scrubbed version
 */
async function analyzeText(text: string, sender: chrome.runtime.MessageSender): Promise<AnalysisResult> {
    const startTime = performance.now();

    // Check if protection is enabled
    if (!stats.protectionEnabled) {
        return {
            entities: [],
            scrubbedText: text,
            processingTimeMs: performance.now() - startTime,
        };
    }

    // Reset token counters for clean numbering
    detector.resetCounters();

    // Detect entities
    const entities = detector.analyze(text);

    if (entities.length === 0) {
        // Log as safe
        addActivityLog({
            platform: getPlatformFromUrl(sender.tab?.url),
            type: 'safe',
            entitiesCount: 0,
            entityTypes: [],
            previewText: truncateText(text, 60),
        });

        return {
            entities: [],
            scrubbedText: text,
            processingTimeMs: performance.now() - startTime,
        };
    }

    // Store entities in vault and build scrubbed text
    let scrubbedText = text;

    // Process in reverse order to maintain string positions
    const reversedEntities = [...entities].sort((a, b) => b.start - a.start);

    for (const entity of reversedEntities) {
        await vault.store(entity.token, entity.value, entity.type);
        scrubbedText =
            scrubbedText.slice(0, entity.start) +
            entity.token +
            scrubbedText.slice(entity.end);
    }

    const processingTimeMs = performance.now() - startTime;

    // Update statistics with latency
    updateStats(entities, processingTimeMs);

    // Log activity
    addActivityLog({
        platform: getPlatformFromUrl(sender.tab?.url),
        type: 'redacted',
        entitiesCount: entities.length,
        entityTypes: [...new Set(entities.map(e => e.type))],
        previewText: truncateText(scrubbedText, 60),
    });

    console.log(
        `[Mantle] Analyzed text: ${entities.length} entities found in ${processingTimeMs.toFixed(2)}ms`
    );

    return {
        entities,
        scrubbedText,
        processingTimeMs,
    };
}

/**
 * Add entry to activity log
 */
function addActivityLog(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>): void {
    const logEntry: ActivityLogEntry = {
        id: `#${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        timestamp: Date.now(),
        ...entry,
    };

    stats.activityLog.unshift(logEntry);

    // Keep only last 100 entries
    if (stats.activityLog.length > 100) {
        stats.activityLog = stats.activityLog.slice(0, 100);
    }

    // Persist to storage
    saveStats();
}

/**
 * Get platform name from URL
 */
function getPlatformFromUrl(url?: string): string {
    if (!url) return 'Unknown';

    if (url.includes('chat.openai.com') || url.includes('chatgpt.com')) return 'ChatGPT';
    if (url.includes('claude.ai')) return 'Claude';
    if (url.includes('gemini.google.com')) return 'Gemini';
    if (url.includes('copilot.microsoft.com')) return 'Copilot';

    return 'AI Platform';
}

/**
 * Truncate text for preview
 */
function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Update protection statistics
 */
function updateStats(entities: DetectedEntity[], latencyMs: number): void {
    stats.totalInterceptions++;
    stats.lastActivity = Date.now();
    stats.lastLatencyMs = Math.round(latencyMs);

    // Calculate running average latency
    if (stats.averageLatencyMs === 0) {
        stats.averageLatencyMs = latencyMs;
    } else {
        // Exponential moving average for smoother updates
        stats.averageLatencyMs = Math.round(stats.averageLatencyMs * 0.8 + latencyMs * 0.2);
    }

    for (const entity of entities) {
        stats.entitiesProtected[entity.type] =
            (stats.entitiesProtected[entity.type] ?? 0) + 1;
    }

    // Persist stats
    saveStats();
}

/**
 * Get current statistics
 */
async function getStats(): Promise<ExtendedStats> {
    return {
        ...stats,
        sessionId,
    };
}

/**
 * Update detector configuration
 */
async function updateConfig(config: Partial<ExtendedStats['config']>): Promise<{ success: boolean }> {
    stats.config = { ...stats.config, ...config };

    if (config.sensitivity) {
        detector.updateConfig({ sensitivity: config.sensitivity });
    }

    await saveStats();
    return { success: true };
}

/**
 * Periodic vault cleanup
 */
setInterval(
    async () => {
        const pruned = await vault.pruneOld(30 * 60 * 1000);
        if (pruned > 0) {
            console.log(`[Mantle] Pruned ${pruned} old vault entries`);
        }
    },
    5 * 60 * 1000
);

// Log startup
console.log(`[Mantle] Background service worker initialized (Session: ${sessionId})`);
