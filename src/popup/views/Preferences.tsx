/**
 * Preferences View - General App Settings
 * Industrial Design System
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Toggle Switch Component (Reused)
function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
    return (
        <button
            onClick={onToggle}
            className={`toggle ${active ? 'active' : ''}`}
        >
            <div className="toggle-thumb" />
        </button>
    );
}

function PreferenceItem({
    title,
    subtitle,
    control,
}: {
    title: string;
    subtitle: string;
    control: React.ReactNode;
}) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 16,
            background: 'var(--mono-card)',
            border: '3px solid var(--mono-black)',
            boxShadow: 'var(--shadow-hard-sm)',
        }}>
            <div>
                <div style={{
                    fontSize: 14,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                }}>
                    {title}
                </div>
                <div style={{
                    fontSize: 11,
                    color: 'var(--mono-gray-500)',
                    marginTop: 2,
                }}>
                    {subtitle}
                </div>
            </div>
            {control}
        </div>
    );
}

export function Preferences({ onNavigate, onClose }: { onNavigate?: (view: any) => void; onClose?: () => void }) {
    const [notifications, setNotifications] = useState(true);
    const [sound, setSound] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [autoUpdate, setAutoUpdate] = useState(true);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header className="header" style={{ background: 'var(--mono-bg)' }}>
                {onClose ? (
                    <button
                        onClick={onClose}
                        className="header-btn"
                        style={{ marginRight: 12 }}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                            arrow_back
                        </span>
                    </button>
                ) : (
                    <div className="header-logo">
                        <div className="header-icon">
                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                                settings
                            </span>
                        </div>
                    </div>
                )}

                <div>
                    <div className="header-title">Preferences</div>
                    <div className="header-subtitle">App Configuration</div>
                </div>
                {onClose && <div style={{ flex: 1 }} />}
            </header>

            {/* Content */}
            <main style={{ flex: 1, padding: 16, overflowY: 'auto' }} className="hide-scrollbar">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                    <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                        <h3 className="section-title">General</h3>
                    </div>

                    <PreferenceItem
                        title="Notifications"
                        subtitle="Alerts for threats and activity"
                        control={<Toggle active={notifications} onToggle={() => setNotifications(!notifications)} />}
                    />
                    <PreferenceItem
                        title="Sound Effects"
                        subtitle="Play sounds on interactions"
                        control={<Toggle active={sound} onToggle={() => setSound(!sound)} />}
                    />
                    <PreferenceItem
                        title="Dark Mode"
                        subtitle="System default"
                        control={<Toggle active={darkMode} onToggle={() => setDarkMode(!darkMode)} />}
                    />

                    <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4, marginTop: 16 }}>
                        <h3 className="section-title">System</h3>
                    </div>

                    <PreferenceItem
                        title="Auto-Updates"
                        subtitle="Install security patches automatically"
                        control={<Toggle active={autoUpdate} onToggle={() => setAutoUpdate(!autoUpdate)} />}
                    />

                    <div style={{
                        padding: 16,
                        background: 'var(--mono-card)',
                        border: '3px solid var(--mono-black)',
                        marginTop: 8
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
                            Language
                        </div>
                        <select style={{
                            width: '100%',
                            padding: '12px 16px',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background: 'var(--mono-bg)',
                            border: '3px solid var(--mono-black)',
                            appearance: 'none',
                            cursor: 'pointer'
                        }}>
                            <option>English (US)</option>
                            <option>Spanish (ES)</option>
                            <option>French (FR)</option>
                        </select>
                    </div>

                </div>
            </main>
        </div>
    );
}
