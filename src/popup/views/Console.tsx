/**
 * Console View - Main Dashboard with REAL data
 */

import React from 'react';
import { motion } from 'framer-motion';
import { ProtectionCard } from '../components/ProtectionCard';
import { ActivityItem, type ActivityItemData } from '../components/ActivityItem';
import {
    ShieldCheckIcon,
    UserIcon,
    CreditCardIcon,
    MapPinIcon,
    KeyIcon,
    ZapIcon,
} from '../components/Icons';
import {
    useStats,
    useProtection,
    useConfig,
    formatRelativeTime,
    getTotalEntities,
} from '../hooks/useBackgroundData';

export function Console() {
    const { stats, loading } = useStats();
    const { enabled: isActive, toggle: toggleActive } = useProtection();
    const { config, updateConfig } = useConfig();

    // Convert activity log to display format
    const activities: ActivityItemData[] = (stats?.activityLog || []).slice(0, 5).map((log) => ({
        id: log.id,
        type: log.type,
        title: log.type === 'redacted'
            ? `Redacted ${log.entitiesCount} item${log.entitiesCount > 1 ? 's' : ''}`
            : log.type === 'safe'
                ? 'No sensitive data'
                : 'Blocked',
        platform: log.platform,
        time: formatRelativeTime(log.timestamp),
    }));

    const totalEntities = stats ? getTotalEntities(stats.entitiesProtected) : 0;
    const latencyMs = stats?.averageLatencyMs ?? stats?.lastLatencyMs ?? 0;

    return (
        <div style={{ padding: 'var(--space-lg)', height: '100%', overflowY: 'auto' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-xl)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-md)',
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--bg-primary)',
                    }}>
                        <div style={{ width: 22, height: 22 }}>
                            <ShieldCheckIcon />
                        </div>
                    </div>
                    <div>
                        <h1 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                            Privacy Shield
                        </h1>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            color: isActive ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                        }}>
                            <div
                                style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: isActive ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                                }}
                            />
                            {isActive ? 'TUNNEL ACTIVE' : 'DISABLED'}
                        </div>
                    </div>
                </div>
            </div>

            {/* System Status Card */}
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    padding: 'var(--space-lg)',
                    marginBottom: 'var(--space-lg)',
                    background: isActive
                        ? 'linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 206, 201, 0.05))'
                        : 'var(--bg-card)',
                    borderColor: isActive ? 'var(--border-accent)' : 'var(--border-subtle)',
                }}
            >
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-lg)',
                }}>
                    <div>
                        <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 4 }}>
                            SYSTEM STATUS
                        </div>
                        <div style={{
                            fontSize: 24,
                            fontWeight: 700,
                            color: isActive ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                        }}>
                            {isActive ? 'Protected' : 'Disabled'}
                        </div>
                    </div>
                    <button
                        onClick={toggleActive}
                        style={{
                            width: 56,
                            height: 32,
                            borderRadius: 'var(--radius-full)',
                            background: isActive ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                            border: 'none',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'background 150ms ease',
                        }}
                    >
                        <motion.div
                            animate={{ x: isActive ? 24 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            style={{
                                position: 'absolute',
                                top: 4,
                                left: 4,
                                width: 24,
                                height: 24,
                                background: 'white',
                                borderRadius: '50%',
                                boxShadow: 'var(--shadow-sm)',
                            }}
                        />
                    </button>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-sm)',
                    padding: 'var(--space-md)',
                    background: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: 'var(--radius-md)',
                }}>
                    <div style={{ width: 20, height: 20, color: 'var(--accent-cyan)' }}>
                        <ZapIcon />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                            {loading ? 'Loading...' : `${totalEntities} entities protected`}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                            {stats?.totalInterceptions ?? 0} interceptions this session
                        </div>
                    </div>
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 'var(--space-lg)',
                    paddingTop: 'var(--space-md)',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 12,
                    color: 'var(--text-tertiary)',
                }}>
                    <span>Session: {stats?.sessionId ?? '---'}</span>
                    <span style={{ color: 'var(--accent-cyan)' }}>
                        ⚡ {latencyMs > 0 ? `${latencyMs}ms` : '--'}  Latency
                    </span>
                </div>
            </motion.div>

            {/* Protection Matrix */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-md)',
                }}>
                    <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                        Protection Matrix
                    </h2>
                </div>

                <div className="stats-grid">
                    <ProtectionCard
                        icon={<UserIcon />}
                        title="PII Redaction"
                        description="Names, Emails, Phones"
                        enabled={config.piiEnabled}
                        onToggle={() => updateConfig({ piiEnabled: !config.piiEnabled })}
                        accentColor="var(--accent-cyan)"
                    />
                    <ProtectionCard
                        icon={<CreditCardIcon />}
                        title="Financial"
                        description="CCs, IBANs, Crypto"
                        enabled={config.financialEnabled}
                        onToggle={() => updateConfig({ financialEnabled: !config.financialEnabled })}
                        accentColor="var(--accent-green)"
                    />
                    <ProtectionCard
                        icon={<MapPinIcon />}
                        title="Location"
                        description="IP & GPS Spoofing"
                        enabled={config.locationEnabled}
                        onToggle={() => updateConfig({ locationEnabled: !config.locationEnabled })}
                        accentColor="var(--accent-red)"
                    />
                    <ProtectionCard
                        icon={<KeyIcon />}
                        title="Secrets"
                        description="API Keys, Tokens"
                        enabled={config.secretsEnabled}
                        onToggle={() => updateConfig({ secretsEnabled: !config.secretsEnabled })}
                        accentColor="var(--accent-purple)"
                    />
                </div>
            </div>

            {/* Live Activity */}
            <div>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-md)',
                }}>
                    <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                        Live Activity
                    </h2>
                    <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                        {activities.length > 0 ? `${activities.length} recent` : 'No activity yet'}
                    </span>
                </div>

                <div>
                    {activities.length === 0 ? (
                        <div style={{
                            padding: 'var(--space-xl)',
                            textAlign: 'center',
                            color: 'var(--text-tertiary)',
                            fontSize: 13,
                        }}>
                            No activity yet. Start chatting with an AI!
                        </div>
                    ) : (
                        activities.map((activity, index) => (
                            <ActivityItem key={activity.id} item={activity} index={index} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
