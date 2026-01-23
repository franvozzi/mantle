/**
 * Logs View - Activity History Log matching activity_history_log design
 */

import React, { useState } from 'react';
import { useStats } from '../hooks/useBackgroundData';

type FilterType = 'all' | 'redacted' | 'blocked' | 'safe';
type TimeFilter = '24h' | '7d' | '30d';

interface LogEntry {
    id: string;
    platform: string;
    platformIcon: string;
    platformId: string;
    timestamp: string;
    isDark: boolean;
    tags: Array<{ label: string; icon?: string; filled?: boolean; dashed?: boolean }>;
    snippet?: string;
    redactedParts?: Array<{ placeholder: string }>;
    canReveal: boolean;
}

// Filter Pill Component
function FilterPill({
    label,
    active,
    onClick,
}: {
    label: string;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className={`filter-pill ${active ? 'active' : ''}`}
        >
            {label}
        </button>
    );
}

// Log Entry Component
function LogEntryCard({ entry }: { entry: LogEntry }) {
    const [revealed, setRevealed] = useState(false);

    const handleReveal = () => {
        if (!entry.canReveal) return;

        if (!revealed) {
            // Simulate auth check
            const confirmed = window.confirm('Authenticate to reveal sensitive data?');
            if (confirmed) {
                setRevealed(true);
            }
        } else {
            setRevealed(false);
        }
    };

    return (
        <article className="log-entry">
            <div className={`log-entry-indicator ${entry.isDark ? '' : 'light'}`} />
            <div className="log-entry-content">
                {/* Header */}
                <div className="log-entry-header">
                    <div className="log-entry-platform">
                        <div className="log-entry-platform-icon">
                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                {entry.platformIcon}
                            </span>
                        </div>
                        <div>
                            <div className="log-entry-platform-name">{entry.platform}</div>
                            <div className="log-entry-platform-id">ID: {entry.platformId}</div>
                        </div>
                    </div>
                    <div className={`log-entry-time ${entry.isDark ? 'dark' : ''}`}>
                        {entry.timestamp}
                    </div>
                </div>

                {/* Body */}
                <div className="log-entry-body">
                    {/* Tags */}
                    <div className="log-entry-tags">
                        {entry.tags.map((tag, index) => (
                            <span
                                key={index}
                                className={`badge ${tag.filled ? 'badge-primary' : 'badge-secondary'} ${tag.dashed ? 'badge-dashed' : ''}`}
                            >
                                {tag.icon && (
                                    <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                                        {tag.icon}
                                    </span>
                                )}
                                {tag.label}
                            </span>
                        ))}
                    </div>

                    {/* Snippet */}
                    {entry.snippet && (
                        <div className="snippet-box">
                            <div className="snippet-label">Snippet</div>
                            <div className="snippet-content">
                                {renderSnippetContent(entry.snippet, entry.redactedParts || [], revealed)}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="log-entry-footer">
                    <button
                        onClick={handleReveal}
                        className={`log-entry-action ${!entry.canReveal ? 'disabled' : ''}`}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                            {!entry.canReveal ? 'lock' : revealed ? 'lock_open' : 'visibility_off'}
                        </span>
                        {!entry.canReveal ? 'Nothing to reveal' : revealed ? 'Hide Content' : 'Reveal Content'}
                    </button>
                </div>
            </div>
        </article>
    );
}

// Helper to render snippet with redacted parts
function renderSnippetContent(
    snippet: string,
    redactedParts: Array<{ placeholder: string }>,
    revealed: boolean
) {
    if (redactedParts.length === 0) {
        return snippet;
    }

    // Simple rendering with redacted placeholders inline
    const parts = snippet.split(/(\[REDACTED[^\]]*\])/g);
    let redactedIndex = 0;

    return parts.map((part, index) => {
        if (part.match(/^\[REDACTED[^\]]*\]$/)) {
            const redacted = redactedParts[redactedIndex] || { placeholder: part };
            redactedIndex++;
            return (
                <span key={index} className="redacted">
                    {revealed ? redacted.placeholder : part}
                </span>
            );
        }
        return part;
    });
}

export function Logs() {
    const { stats } = useStats();
    const [filter, setFilter] = useState<FilterType>('all');
    const [timeFilter, setTimeFilter] = useState<TimeFilter>('24h');
    const [searchQuery, setSearchQuery] = useState('');

    // Get threat count (use totalInterceptions as proxy)
    const threatCount = stats?.totalInterceptions ?? 142;

    // Calculate Data Saved (approx. 10 chars per redacted item * 1 byte)
    // In real app, this would be summed from actual redacted content length
    const redactedItemsCount = stats?.entitiesProtected
        ? Object.values(stats.entitiesProtected).reduce((a, b) => a + b, 0)
        : 2450;
    const dataSavedKB = ((redactedItemsCount * 10) / 1024).toFixed(1);

    // Filter Data by Time
    const getTimeCutoff = () => {
        const now = Date.now();
        switch (timeFilter) {
            case '24h': return now - 24 * 60 * 60 * 1000;
            case '7d': return now - 7 * 24 * 60 * 60 * 1000;
            case '30d': return now - 30 * 24 * 60 * 60 * 1000;
        }
    };

    // Sample log entries matching the design
    const sampleEntries: LogEntry[] = [
        {
            id: '1',
            platform: 'ChatGPT-4',
            platformIcon: 'smart_toy',
            platformId: '#8X92',
            timestamp: '10:42 AM',
            isDark: true,
            tags: [
                { label: 'PII Blocked', icon: 'block', filled: true },
                { label: 'Finance', filled: false },
            ],
            snippet: 'Please analyze statement for [REDACTED CORP] regarding Q3 liabilities. Focus on merger with [REDACTED NAME].',
            redactedParts: [
                { placeholder: 'Acme Corp' },
                { placeholder: 'John Smith' },
            ],
            canReveal: true,
        },
        {
            id: '2',
            platform: 'Claude 3',
            platformIcon: 'psychology',
            platformId: '#C3-99',
            timestamp: '09:15 AM',
            isDark: false,
            tags: [
                { label: 'Email Redacted', icon: 'mail', filled: false, dashed: true },
                { label: 'Communication', filled: false },
            ],
            snippet: 'Reply to [REDACTED EMAIL] with the project status update. Need breakdown by EOD.',
            redactedParts: [
                { placeholder: 'john@company.com' },
            ],
            canReveal: true,
        },
        {
            id: '3',
            platform: 'Gemini Pro',
            platformIcon: 'code',
            platformId: '#G-12',
            timestamp: '08:50 AM',
            isDark: false,
            tags: [
                { label: 'Safe', icon: 'check_circle', filled: false },
                { label: 'Dev', filled: false },
            ],
            snippet: 'Write a python function to sort a list of integers using quicksort. O(n log n).',
            redactedParts: [],
            canReveal: false,
        },
    ];

    // Get entries from stats or use samples
    const logEntries = (stats?.activityLog?.length ?? 0) > 0
        ? stats!.activityLog.map((log, index): LogEntry => ({
            id: log.id,
            platform: log.platform,
            platformIcon: getPlatformIcon(log.platform),
            platformId: `#${log.id.slice(0, 4).toUpperCase()}`,
            timestamp: formatTimestamp(log.timestamp),
            isDark: index === 0,
            tags: [
                {
                    label: log.type === 'redacted' ? 'Redacted' : log.type === 'blocked' ? 'Blocked' : 'Safe',
                    icon: log.type === 'redacted' ? 'visibility_off' : log.type === 'blocked' ? 'block' : 'check_circle',
                    filled: log.type === 'blocked',
                },
                ...(log.entityTypes.length > 0 ? [{ label: String(log.entityTypes[0]), filled: false }] : []),
            ],
            snippet: log.previewText,
            redactedParts: [],
            canReveal: log.type === 'redacted' || log.type === 'blocked',
        }))
        : sampleEntries;

    // Filter entries
    const cutoff = getTimeCutoff();

    // Note: Since we don't have real timestamps on all sample data, we'll just show all for sample
    // In production, we'd filter by entry.timestamp (parsed)

    const filteredEntries = logEntries.filter(entry => {
        // Search
        if (searchQuery && !entry.snippet?.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !entry.platform.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }

        // Type Filter
        if (filter === 'all') return true;
        if (filter === 'redacted') return entry.tags.some(t => t.label.toLowerCase().includes('redacted'));
        if (filter === 'blocked') return entry.tags.some(t => t.label.toLowerCase().includes('blocked'));
        if (filter === 'safe') return entry.tags.some(t => t.label.toLowerCase() === 'safe');
        return true;
    });

    const exportCSV = () => {
        const headers = ['ID', 'Platform', 'Timestamp', 'Type', 'Snippet'];
        const rows = filteredEntries.map(e => [
            e.id,
            e.platform,
            e.timestamp,
            e.tags.map(t => t.label).join(', '),
            e.snippet || ''
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `mantle_logs_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header style={{ background: 'var(--mono-card)', borderBottom: '3px solid var(--mono-black)', flexShrink: 0 }}>
                {/* Title Bar */}
                <div style={{
                    padding: '16px 20px',
                    borderBottom: '3px solid var(--mono-black)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            background: 'var(--mono-black)',
                            color: 'var(--mono-card)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid var(--mono-black)',
                            boxShadow: 'var(--shadow-hard-sm)',
                        }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                security
                            </span>
                        </div>
                        <div>
                            <h1 style={{
                                fontSize: 18,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '-0.5px',
                                lineHeight: 1,
                            }}>
                                Activity Log
                            </h1>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                marginTop: 4,
                            }}>
                                <div style={{ width: 6, height: 6, background: 'var(--mono-black)' }} />
                                <span style={{
                                    fontSize: 9,
                                    fontFamily: 'var(--font-mono)',
                                    fontWeight: 700,
                                    color: 'var(--mono-gray-500)',
                                    letterSpacing: '0.5px',
                                }}>
                                    SYSTEM ACTIVE
                                </span>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            borderLeft: '3px solid var(--mono-black)',
                            paddingLeft: 16,
                            height: 36,
                            justifyContent: 'center',
                        }}>
                            <span style={{
                                fontSize: 9,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                            }}>
                                Data Saved
                            </span>
                            <span style={{
                                fontSize: 20,
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 700,
                                lineHeight: 1,
                            }}>
                                {dataSavedKB}k
                            </span>
                        </div>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            borderLeft: '3px solid var(--mono-black)',
                            paddingLeft: 16,
                            height: 36,
                            justifyContent: 'center',
                        }}>
                            <span style={{
                                fontSize: 9,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                            }}>
                                Threats
                            </span>
                            <span style={{
                                fontSize: 20,
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 700,
                                lineHeight: 1,
                            }}>
                                {threatCount}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Search & Filters */}
                <div style={{
                    padding: 16,
                    background: 'var(--mono-bg)',
                    borderBottom: '3px solid var(--mono-black)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {/* Search Input */}
                        <div className="input-wrapper" style={{ flex: 1 }}>
                            <span className="input-icon material-symbols-outlined" style={{ fontSize: 20 }}>
                                search
                            </span>
                            <input
                                type="text"
                                className="input"
                                placeholder="Search logs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Time Filter & Export */}
                        <div style={{ display: 'flex', gap: 8 }}>
                            <select
                                className="input"
                                style={{ width: 'auto', paddingRight: 32 }}
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
                            >
                                <option value="24h">24h</option>
                                <option value="7d">7d</option>
                                <option value="30d">30d</option>
                            </select>

                            <button
                                className="btn btn-secondary"
                                onClick={exportCSV}
                                title="Export CSV"
                                style={{ padding: '0 12px' }}
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                    download
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="filter-pills hide-scrollbar">
                        <FilterPill
                            label="All Events"
                            active={filter === 'all'}
                            onClick={() => setFilter('all')}
                        />
                        <FilterPill
                            label="Redacted"
                            active={filter === 'redacted'}
                            onClick={() => setFilter('redacted')}
                        />
                        <FilterPill
                            label="Blocked"
                            active={filter === 'blocked'}
                            onClick={() => setFilter('blocked')}
                        />
                        <FilterPill
                            label="Safe"
                            active={filter === 'safe'}
                            onClick={() => setFilter('safe')}
                        />
                    </div>
                </div>
            </header>

            {/* Log Entries */}
            <main style={{ flex: 1, overflowY: 'auto', padding: 16, paddingBottom: 80 }} className="hide-scrollbar">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {filteredEntries.map((entry) => (
                        <LogEntryCard key={entry.id} entry={entry} />
                    ))}

                    {/* Load More */}
                    <button className="btn btn-primary btn-full">
                        Load More Entries
                    </button>
                </div>
            </main>
        </div>
    );
}

// Helper functions
function getPlatformIcon(platform: string): string {
    const platformLower = platform.toLowerCase();
    if (platformLower.includes('chatgpt')) return 'smart_toy';
    if (platformLower.includes('claude')) return 'psychology';
    if (platformLower.includes('gemini')) return 'code';
    return 'chat';
}

function formatTimestamp(ts: number): string {
    const date = new Date(ts);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
}
