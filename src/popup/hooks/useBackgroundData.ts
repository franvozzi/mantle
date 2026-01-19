/**
 * Hooks for communicating with background worker
 */

import { useState, useEffect, useCallback } from 'react';
import type { EntityType } from '../../shared/types';

// Extended stats interface matching background
export interface ActivityLogEntry {
    id: string;
    timestamp: number;
    platform: string;
    type: 'redacted' | 'blocked' | 'safe';
    entitiesCount: number;
    entityTypes: EntityType[];
    previewText: string;
}

export interface ExtendedStats {
    totalInterceptions: number;
    entitiesProtected: Record<EntityType, number>;
    lastActivity: number;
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

/**
 * Send message to background worker
 */
async function sendMessage<T>(type: string, payload?: unknown): Promise<T> {
    return new Promise((resolve, reject) => {
        try {
            chrome.runtime.sendMessage(
                { type, payload, timestamp: Date.now() },
                (response) => {
                    if (chrome.runtime.lastError) {
                        reject(new Error(chrome.runtime.lastError.message));
                    } else {
                        resolve(response as T);
                    }
                }
            );
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Hook for fetching and managing stats
 */
export function useStats() {
    const [stats, setStats] = useState<ExtendedStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            const data = await sendMessage<ExtendedStats>('GET_STATS');
            setStats(data);
            setError(null);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();

        // Poll for updates every 2 seconds
        const interval = setInterval(refresh, 2000);
        return () => clearInterval(interval);
    }, [refresh]);

    return { stats, loading, error, refresh };
}

/**
 * Hook for fetching activity log
 */
export function useActivityLog() {
    const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const data = await sendMessage<ActivityLogEntry[]>('GET_ACTIVITY_LOG');
            setActivities(data || []);
        } catch {
            // Fallback to empty
        } finally {
            setLoading(false);
        }
    }, []);

    const clear = useCallback(async () => {
        await sendMessage('CLEAR_ACTIVITY_LOG');
        setActivities([]);
    }, []);

    useEffect(() => {
        refresh();
        const interval = setInterval(refresh, 2000);
        return () => clearInterval(interval);
    }, [refresh]);

    return { activities, loading, refresh, clear };
}

/**
 * Hook for managing protection toggle
 */
export function useProtection() {
    const [enabled, setEnabled] = useState(true);

    useEffect(() => {
        sendMessage<ExtendedStats>('GET_STATS').then((stats) => {
            if (stats) setEnabled(stats.protectionEnabled);
        }).catch(() => { });
    }, []);

    const toggle = useCallback(async () => {
        const result = await sendMessage<{ success: boolean; enabled: boolean }>(
            'SET_PROTECTION_ENABLED',
            !enabled
        );
        if (result.success) {
            setEnabled(result.enabled);
        }
    }, [enabled]);

    return { enabled, toggle };
}

/**
 * Hook for managing config
 */
export function useConfig() {
    const [config, setConfig] = useState<{
        piiEnabled: boolean;
        financialEnabled: boolean;
        locationEnabled: boolean;
        secretsEnabled: boolean;
        sensitivity: 'low' | 'medium' | 'high';
    }>({
        piiEnabled: true,
        financialEnabled: true,
        locationEnabled: false,
        secretsEnabled: true,
        sensitivity: 'medium',
    });

    useEffect(() => {
        sendMessage<ExtendedStats>('GET_STATS').then((stats) => {
            if (stats?.config) setConfig(stats.config);
        }).catch(() => { });
    }, []);

    const updateConfig = useCallback(async (updates: Partial<typeof config>) => {
        const newConfig = { ...config, ...updates };
        const result = await sendMessage<{ success: boolean }>('UPDATE_CONFIG', newConfig);
        if (result.success) {
            setConfig(newConfig);
        }
    }, [config]);

    return { config, updateConfig };
}

/**
 * Format relative time
 */
export function formatRelativeTime(timestamp: number): string {
    const diff = Date.now() - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return new Date(timestamp).toLocaleDateString();
}

/**
 * Calculate total entities protected
 */
export function getTotalEntities(entitiesProtected: Record<string, number>): number {
    return Object.values(entitiesProtected).reduce((sum, count) => sum + count, 0);
}
