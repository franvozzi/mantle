/**
 * Account View - User Preferences and Help
 * Industrial Design System
 */

import React from 'react';
import { motion } from 'framer-motion';

// Menu Item Component
function MenuItem({
    icon,
    label,
    sublabel,
    onClick,
}: {
    icon: string;
    label: string;
    sublabel: string;
    onClick?: () => void;
}) {
    return (
        <button
            onClick={onClick}
            style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                marginBottom: 8,
                background: 'var(--mono-card)',
                border: '3px solid var(--mono-black)',
                boxShadow: 'var(--shadow-hard-sm)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
            }}
            onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translate(1px, 1px)';
                e.currentTarget.style.boxShadow = 'none';
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'var(--shadow-hard-sm)';
            }}
        >
            <div style={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--mono-bg)',
                border: '3px solid var(--mono-black)',
            }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    {icon}
                </span>
            </div>
            <div style={{ flex: 1 }}>
                <div style={{
                    fontSize: 14,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                }}>
                    {label}
                </div>
                <div style={{
                    fontSize: 11,
                    color: 'var(--mono-gray-500)',
                    marginTop: 2,
                }}>
                    {sublabel}
                </div>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--mono-gray-400)' }}>
                chevron_right
            </span>
        </button>
    );
}

import { useActivityLog, useStats } from '../hooks/useBackgroundData';

// ... (MenuItem component unchanged)

type ViewId = 'console' | 'logs' | 'rules' | 'settings' | 'account' | 'preferences';

interface AccountProps {
    onNavigate?: (view: ViewId) => void;
}

export function Account({ onNavigate }: AccountProps) {
    const version = 'v2.4.0';
    const { clear: clearLogs } = useActivityLog();
    const { stats } = useStats();

    const handleExportData = () => {
        if (!stats) return;
        const dataStr = JSON.stringify(stats, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mantle-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* ... Header and Profile Card ... */}
            <header className="header" style={{ background: 'var(--mono-bg)' }}>
                <div className="header-logo">
                    <div className="header-icon">
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                            person
                        </span>
                    </div>
                    <div>
                        <div className="header-title">Account</div>
                        <div className="header-subtitle">Settings & Preferences</div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main style={{ flex: 1, padding: 16, overflowY: 'auto' }} className="hide-scrollbar">
                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        padding: 16,
                        marginBottom: 24,
                        background: 'var(--mono-card)',
                        border: '3px solid var(--mono-black)',
                        boxShadow: 'var(--shadow-hard)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <div style={{
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--mono-black)',
                        color: 'var(--mono-card)',
                        border: '3px solid var(--mono-black)',
                    }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                            person
                        </span>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{
                            fontSize: 14,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                        }}>
                            Local User
                        </div>
                        <div style={{
                            fontSize: 11,
                            color: 'var(--mono-gray-500)',
                            marginTop: 2,
                        }}>
                            Privacy Shield Active
                        </div>
                    </div>
                    <span className="badge badge-primary">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                            verified_user
                        </span>
                        Protected
                    </span>
                </motion.div>

                {/* Menu Items */}
                <div style={{ marginBottom: 24 }}>
                    <MenuItem
                        icon="settings"
                        label="Preferences"
                        sublabel="Language, notifications"
                        onClick={() => onNavigate?.('preferences')}
                    />
                    <MenuItem
                        icon="help"
                        label="Help & Support"
                        sublabel="Documentation, FAQ"
                        onClick={() => window.open('https://github.com/franvozzi/mantle', '_blank')}
                    />
                    <MenuItem
                        icon="info"
                        label="About"
                        sublabel="Version info, licenses"
                        onClick={() => alert(`Mantle Privacy Shield\nVersion: ${version}\n\nLocal-first security for AI assistants.`)}
                    />
                </div>

                {/* Quick Actions */}
                <div>
                    <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                        <h3 className="section-title">Quick Actions</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button
                            className="btn btn-secondary"
                            style={{ flex: 1 }}
                            onClick={handleExportData}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                download
                            </span>
                            Export Data
                        </button>
                        <button
                            className="btn btn-secondary"
                            style={{ flex: 1 }}
                            onClick={clearLogs}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                delete
                            </span>
                            Clear Logs
                        </button>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <div style={{
                textAlign: 'center',
                padding: 16,
                borderTop: '3px solid var(--mono-black)',
                background: 'var(--mono-card)',
            }}>
                <div style={{
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                }}>
                    Mantle Privacy Shield
                </div>
                <div style={{
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--mono-gray-500)',
                    marginTop: 4,
                }}>
                    {version} • Local-First Security
                </div>
            </div>
        </div>
    );
}
