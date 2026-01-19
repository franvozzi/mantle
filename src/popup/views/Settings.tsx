/**
 * Settings View - Configuration with REAL data
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Toggle } from '../components/Toggle';
import { Slider } from '../components/Slider';
import {
    KeyIcon,
    UserIcon,
    AlertTriangleIcon,
    SearchIcon,
} from '../components/Icons';
import {
    useStats,
    useConfig,
    useActivityLog,
    getTotalEntities,
    formatRelativeTime,
} from '../hooks/useBackgroundData';

export function Settings() {
    const { stats } = useStats();
    const { config, updateConfig } = useConfig();
    const { activities } = useActivityLog();

    const totalEntities = stats ? getTotalEntities(stats.entitiesProtected) : 0;

    // Get recent interceptions for live view
    const liveInterceptions = activities
        .filter(a => a.type === 'redacted')
        .slice(0, 3)
        .map(a => ({
            id: a.id,
            platform: a.platform,
            type: a.entityTypes[0] ?? 'PII',
            time: formatRelativeTime(a.timestamp),
            count: a.entitiesCount,
        }));

    return (
        <div style={{ height: '100%', overflowY: 'auto' }}>
            {/* Header */}
            <div style={{
                padding: 'var(--space-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                <div>
                    <h1 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                        Protection Console
                    </h1>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        color: 'var(--accent-primary)',
                        marginTop: 4,
                    }}>
                        <div
                            style={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: 'var(--accent-primary)',
                            }}
                        />
                        OPERATIONAL • {stats?.sessionId ?? '---'}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{ padding: '0 var(--space-lg) var(--space-lg)' }}>
                <div className="stats-grid">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card stat-card"
                    >
                        <div className="stat-value">
                            {totalEntities < 1000 ? totalEntities : `${(totalEntities / 1000).toFixed(1)}k`}
                        </div>
                        <div className="stat-label">ENTITIES PROTECTED</div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="glass-card stat-card"
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <div className="stat-value">{stats?.totalInterceptions ?? 0}</div>
                            <div
                                style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'rgba(0, 212, 170, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                            </div>
                        </div>
                        <div className="stat-label">INTERCEPTIONS</div>
                    </motion.div>
                </div>
            </div>

            {/* Detection Settings */}
            <div style={{ padding: '0 var(--space-lg)' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-md)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
                            <line x1="4" y1="21" x2="4" y2="14" />
                            <line x1="4" y1="10" x2="4" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12" y2="3" />
                            <line x1="20" y1="21" x2="20" y2="16" />
                            <line x1="20" y1="12" x2="20" y2="3" />
                        </svg>
                        <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                            Detection Settings
                        </h2>
                    </div>
                </div>

                {/* Sensitivity Slider */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-md)' }}
                >
                    <Slider
                        value={config.sensitivity}
                        onChange={(sensitivity) => updateConfig({ sensitivity })}
                    />
                </motion.div>

                {/* Category Toggles */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="glass-card"
                    style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-md)' }}
                >
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-lg)',
                    }}>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'rgba(0, 212, 170, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--accent-primary)',
                                }}
                            >
                                <div style={{ width: 16, height: 16 }}><UserIcon /></div>
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                    PII Data
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                                    Names, SSN, Phones, Emails
                                </div>
                            </div>
                        </div>
                        <Toggle
                            enabled={config.piiEnabled}
                            onChange={() => updateConfig({ piiEnabled: !config.piiEnabled })}
                        />
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-lg)',
                    }}>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'rgba(0, 184, 148, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--accent-green)',
                                }}
                            >
                                <div style={{ width: 16, height: 16 }}><KeyIcon /></div>
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                    API Keys & Secrets
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                                    AWS, Stripe, OpenAI keys
                                </div>
                            </div>
                        </div>
                        <Toggle
                            enabled={config.secretsEnabled}
                            onChange={() => updateConfig({ secretsEnabled: !config.secretsEnabled })}
                        />
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'rgba(253, 203, 110, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--accent-orange)',
                                }}
                            >
                                <div style={{ width: 16, height: 16 }}><AlertTriangleIcon /></div>
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                    Financial Data
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                                    Credit cards, SSNs
                                </div>
                            </div>
                        </div>
                        <Toggle
                            enabled={config.financialEnabled}
                            onChange={() => updateConfig({ financialEnabled: !config.financialEnabled })}
                        />
                    </div>
                </motion.div>
            </div>

            {/* Live Interceptions */}
            {liveInterceptions.length > 0 && (
                <div style={{ padding: 'var(--space-lg)' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-md)',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <div className="activity-dot" />
                            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                                Recent Detections
                            </h2>
                        </div>
                    </div>

                    {liveInterceptions.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-card"
                            style={{
                                padding: 'var(--space-md)',
                                marginBottom: 'var(--space-sm)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                    {item.platform}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                                    {item.count} items • {item.time}
                                </div>
                            </div>
                            <span
                                style={{
                                    padding: '4px 8px',
                                    fontSize: 10,
                                    fontWeight: 600,
                                    background: 'rgba(0, 212, 170, 0.15)',
                                    color: 'var(--accent-primary)',
                                    borderRadius: 'var(--radius-sm)',
                                    textTransform: 'uppercase',
                                }}
                            >
                                {item.type}
                            </span>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
