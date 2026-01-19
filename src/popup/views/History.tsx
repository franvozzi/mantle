/**
 * History View - Anonymization Audit Trail with REAL data
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SearchIcon, DownloadIcon } from '../components/Icons';
import {
    useStats,
    useActivityLog,
    formatRelativeTime,
    getTotalEntities,
    type ActivityLogEntry,
} from '../hooks/useBackgroundData';

const statusColors = {
    redacted: { bg: 'rgba(255, 107, 107, 0.15)', color: '#ff6b6b', label: 'REDACTED' },
    blocked: { bg: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', label: 'BLOCKED' },
    safe: { bg: 'rgba(0, 184, 148, 0.15)', color: '#00b894', label: 'SAFE' },
};

const platformIcons: Record<string, string> = {
    'ChatGPT': '◐',
    'Claude': '◑',
    'Gemini': '◈',
    'Copilot': '◇',
    'AI Platform': '○',
    'Unknown': '○',
};

export function History() {
    const { stats } = useStats();
    const { activities, clear } = useActivityLog();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<string>('all');

    const filters = [
        { id: 'all', label: 'All', dot: null },
        { id: 'redacted', label: 'Redacted', dot: '#ff6b6b' },
        { id: 'safe', label: 'Safe', dot: '#00b894' },
    ];

    // Filter activities
    const filteredActivities = activities.filter((log) => {
        if (activeFilter !== 'all' && log.type !== activeFilter) return false;
        if (searchQuery && !log.previewText.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    const totalEntities = stats ? getTotalEntities(stats.entitiesProtected) : 0;

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ padding: 'var(--space-lg)', paddingBottom: 0 }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 'var(--space-lg)',
                }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
                                Anonymization History
                            </h1>
                            <span className="live-badge">LIVE</span>
                        </div>
                        <div style={{
                            fontSize: 11,
                            color: 'var(--text-tertiary)',
                            marginTop: 4,
                            letterSpacing: '0.5px',
                        }}>
                            AUDIT TRAIL • SESSION {stats?.sessionId ?? '---'}
                        </div>
                    </div>
                </div>

                {/* Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{
                        padding: 'var(--space-lg)',
                        marginBottom: 'var(--space-lg)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <div>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>
                            Entities Protected
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-sm)' }}>
                            <span style={{ fontSize: 32, fontWeight: 700, color: 'var(--text-primary)' }}>
                                {totalEntities}
                            </span>
                            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>total</span>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>
                            Interceptions
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
                            {stats?.totalInterceptions ?? 0}
                        </div>
                    </div>
                </motion.div>

                {/* Search */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-sm)',
                    padding: 'var(--space-md)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 'var(--space-md)',
                }}>
                    <div style={{ width: 16, height: 16, color: 'var(--text-tertiary)' }}>
                        <SearchIcon />
                    </div>
                    <input
                        type="text"
                        placeholder="Search logs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: 'var(--text-primary)',
                            fontSize: 13,
                        }}
                    />
                </div>

                {/* Filters */}
                <div className="filter-pills" style={{ marginBottom: 'var(--space-lg)' }}>
                    {filters.map((filter) => (
                        <button
                            key={filter.id}
                            className={`filter-pill ${activeFilter === filter.id ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter.id)}
                        >
                            {filter.dot && (
                                <span className="dot" style={{ background: filter.dot }} />
                            )}
                            {filter.label}
                        </button>
                    ))}
                </div>

                {/* Section Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-md)',
                }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                        RECENT ACTIVITY ({filteredActivities.length})
                    </span>
                    {activities.length > 0 && (
                        <button
                            onClick={clear}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 12,
                                color: 'var(--accent-red)',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                            }}
                        >
                            Clear All
                        </button>
                    )}
                </div>
            </div>

            {/* Log Entries */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 var(--space-lg) var(--space-lg)' }}>
                {filteredActivities.length === 0 ? (
                    <div style={{
                        padding: 'var(--space-2xl)',
                        textAlign: 'center',
                        color: 'var(--text-tertiary)',
                        fontSize: 13,
                    }}>
                        {activities.length === 0
                            ? 'No activity yet. Start chatting with an AI!'
                            : 'No matching results'
                        }
                    </div>
                ) : (
                    filteredActivities.map((log, index) => (
                        <LogEntry key={log.id} log={log} index={index} />
                    ))
                )}
            </div>
        </div>
    );
}

function LogEntry({ log, index }: { log: ActivityLogEntry; index: number }) {
    const style = statusColors[log.type];
    const icon = platformIcons[log.platform] ?? '○';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="glass-card"
            style={{
                padding: 'var(--space-lg)',
                marginBottom: 'var(--space-md)',
            }}
        >
            {/* Log Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'var(--space-md)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <span style={{
                        width: 24,
                        height: 24,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--bg-elevated)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 14,
                    }}>
                        {icon}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                        {log.platform}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {formatRelativeTime(log.timestamp)} • ID: {log.id}
                    </span>
                </div>
                <span
                    className="status-badge"
                    style={{
                        background: style.bg,
                        color: style.color,
                    }}
                >
                    {log.type === 'redacted'
                        ? `${log.entitiesCount} REDACTED`
                        : style.label
                    }
                </span>
            </div>

            {/* Log Content */}
            <p style={{
                fontSize: 13,
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-mono)',
            }}>
                {log.previewText}
            </p>

            {/* Entity Types */}
            {log.entityTypes.length > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                    {log.entityTypes.map((type) => (
                        <span
                            key={type}
                            style={{
                                padding: '2px 8px',
                                fontSize: 10,
                                color: 'var(--text-tertiary)',
                                background: 'var(--bg-elevated)',
                                borderRadius: 'var(--radius-sm)',
                                textTransform: 'uppercase',
                            }}
                        >
                            {type}
                        </span>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
