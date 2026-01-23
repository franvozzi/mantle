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

export function Account() {
    const version = 'v2.4.0';

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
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
                    />
                    <MenuItem
                        icon="help"
                        label="Help & Support"
                        sublabel="Documentation, FAQ"
                    />
                    <MenuItem
                        icon="info"
                        label="About"
                        sublabel="Version info, licenses"
                    />
                </div>

                {/* Quick Actions */}
                <div>
                    <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                        <h3 className="section-title">Quick Actions</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button className="btn btn-secondary" style={{ flex: 1 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                download
                            </span>
                            Export Data
                        </button>
                        <button className="btn btn-secondary" style={{ flex: 1 }}>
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
