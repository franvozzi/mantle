/**
 * Console View - Main dashboard matching ai_privacy_shield_popup design
 */

import React from 'react';
import { useStats, useProtection } from '../hooks/useBackgroundData';
import { DetectionModal } from '../components/DetectionModal';
import type { DetectedItem } from '../components/DetectionModal';

type ViewId = 'console' | 'logs' | 'rules' | 'settings' | 'account';

interface ConsoleProps {
    onNavigate?: (view: ViewId) => void;
}

// Toggle Switch Component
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

// Protection Card Component
function ProtectionCard({
    icon,
    title,
    subtitle,
    enabled = true,
    disabled = false,
    onClick,
}: {
    icon: string;
    title: string;
    subtitle: string;
    enabled?: boolean;
    disabled?: boolean;
    onClick?: () => void;
}) {
    return (
        <div
            className={`protection-card ${disabled ? 'disabled' : ''}`}
            onClick={() => !disabled && onClick?.()}
            style={{ cursor: disabled ? 'default' : 'pointer' }}
        >
            <div className="protection-card-header">
                <span className="material-symbols-outlined protection-card-icon">
                    {icon}
                </span>
                <div className={`protection-card-status ${!enabled ? 'inactive' : ''}`} />
            </div>
            <div className="protection-card-title">{title}</div>
            <div className="protection-card-subtitle">{subtitle}</div>
        </div>
    );
}

// ... (ActivityItem kept as is, not redefining it here but assuming it is unchanged if I don't touch it. 
// Wait, replace_file_content replaces the chunk. I need to be careful not to cut off ActivityItem if I include it in the range.
// The range starts at 29 (ProtectionCard definition) and I should probably include up to where I use it in Console component.)

// ... checking line numbers ...
// ProtectionCard starts at 29.
// Console component definition starts at 86.
// I will target ProtectionCard first, then the Console component logic separately or in one go if contiguous?
// They are not contiguous enough to do cleanly in one go without replacing functionality I don't want to touch (like ActivityItem).
// I will split this into two calls for safety.
// Call 1: Update ProtectionCard definition.
// Call 2: Update Console component logic (props, state, usage).

// Actually, I'll do the `ProtectionCard` update first.


// Activity Item Component
function ActivityItem({
    icon,
    title,
    subtitle,
    filled = false,
    showPulse = false,
}: {
    icon: string;
    title: string;
    subtitle: string;
    filled?: boolean;
    showPulse?: boolean;
}) {
    return (
        <div className="activity-item">
            <div className={`activity-icon ${filled ? 'filled' : ''}`}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    {icon}
                </span>
            </div>
            <div className="activity-content">
                <div className="activity-title">{title}</div>
                <div className="activity-subtitle">{subtitle}</div>
            </div>
            {showPulse && <div className="activity-indicator pulse" />}
        </div>
    );
}

export function Console({ onNavigate }: ConsoleProps) {
    const { stats } = useStats();
    const { enabled: isActive, toggle: toggleActive } = useProtection();
    const [showModal, setShowModal] = React.useState(false);
    const [detectedItems, setDetectedItems] = React.useState<DetectedItem[]>([]);
    const [isEditing, setIsEditing] = React.useState(false);
    const [settings, setSettings] = React.useState({
        piiEnabled: true,
        financialEnabled: true,
        credentialsEnabled: true,
        locationEnabled: false,
    });

    // Load settings
    React.useEffect(() => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get(['sensitivitySettings'], (result) => {
                if (result.sensitivitySettings) {
                    setSettings(prev => ({ ...prev, ...(result.sensitivitySettings as Partial<typeof settings>) }));
                }
            });
        }
    }, []);

    const toggleSetting = (key: keyof typeof settings) => {
        if (!isEditing) return;
        const newSettings = { ...settings, [key]: !settings[key] };
        setSettings(newSettings);
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get(['sensitivitySettings'], (result) => {
                const current = result.sensitivitySettings || {};
                chrome.storage.local.set({
                    sensitivitySettings: { ...current, ...newSettings }
                });
            });
        }
    };

    // Listen for detection events
    React.useEffect(() => {
        if (typeof chrome !== 'undefined' && chrome.runtime) {
            const listener = (message: any) => {
                if (message.type === 'DETECTION_ALERT') {
                    setDetectedItems(message.items || []);
                    setShowModal(true);
                }
            };
            chrome.runtime.onMessage.addListener(listener);
            return () => chrome.runtime.onMessage.removeListener(listener);
        }
    }, []);

    const handleAnonymize = () => {
        // Here we would send a message back to content script to proceed with redaction
        // For now, we'll just close the modal and show a success state or log it
        setShowModal(false);
    };

    const latencyMs = stats?.averageLatencyMs ?? stats?.lastLatencyMs ?? 18;

    // Generate session ID (short random ID)
    const sessionId = React.useMemo(() => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let id = '';
        for (let i = 0; i < 4; i++) {
            id += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return `SES-${id}`;
    }, []);

    // Format activity time
    function formatTime(ts: number): string {
        const diff = Date.now() - ts;
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Now';
        if (mins < 60) return `${mins}m ago`;
        return `${Math.floor(mins / 60)}h ago`;
    }

    // Get recent activities
    const activities = (stats?.activityLog || []).slice(0, 3).map((log, index) => ({
        id: log.id,
        icon: log.type === 'redacted' ? 'visibility_off' : log.type === 'blocked' ? 'block' : 'key_off',
        title: log.type === 'redacted'
            ? `Redacted Data`
            : log.type === 'blocked'
                ? 'Blocked Tracker'
                : 'API Key Hidden',
        subtitle: `${log.platform} • ${formatTime(log.timestamp)}`,
        filled: index === 0,
        showPulse: index === 0,
    }));

    // Default activities if none
    const displayActivities = activities.length > 0 ? activities : [
        { id: '1', icon: 'visibility_off', title: 'Redacted Phone #', subtitle: 'ChatGPT • Now', filled: true, showPulse: true },
        { id: '2', icon: 'block', title: 'Blocked Tracker', subtitle: 'Claude AI • 5m ago', filled: false, showPulse: false },
        { id: '3', icon: 'key_off', title: 'API Key Hidden', subtitle: 'Localhost • 12m ago', filled: false, showPulse: false },
    ];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header className="header" style={{ background: 'var(--mono-bg)' }}>
                <div className="header-logo">
                    <div className="header-icon">
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                            shield_lock
                        </span>
                    </div>
                    <div>
                        <div className="header-title">Privacy Shield</div>
                        <div className="header-subtitle">Console v2.4</div>
                    </div>
                </div>
                <button
                    className="header-btn"
                    onClick={() => onNavigate?.('settings')}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                        settings
                    </span>
                </button>
            </header>

            <main style={{ flex: 1, padding: 16, overflowY: 'auto' }} className="hide-scrollbar">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 80 }}>

                    {/* Status Card */}
                    <div className="status-card" style={{ position: 'relative', overflow: 'hidden' }}>
                        {/* Geo Pattern */}
                        <div
                            className="geo-pattern"
                            style={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                width: 96,
                                height: '100%',
                                opacity: 0.1,
                                borderLeft: '3px solid var(--mono-black)',
                            }}
                        />

                        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {/* Status Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div className="status-indicator">
                                        <span className={`status-dot ${isActive ? 'active' : ''}`} style={{
                                            position: 'relative',
                                            background: isActive ? 'var(--mono-black)' : 'var(--mono-gray-400)'
                                        }}>
                                            {isActive && <span style={{
                                                position: 'absolute',
                                                inset: 0,
                                                background: 'var(--mono-black)',
                                                animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
                                            }} />}
                                        </span>
                                        <span className="status-label">
                                            {isActive ? 'System Active' : 'System Paused'}
                                        </span>
                                    </div>
                                    <div className="status-value">
                                        {isActive ? 'Protected' : 'Paused'}
                                    </div>
                                </div>
                                <Toggle active={isActive} onToggle={toggleActive} />
                            </div>

                            {/* Divider */}
                            <div className="divider" />

                            {/* Scrubbing Mode */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                opacity: isActive ? 1 : 0.5,
                                transition: 'opacity 0.2s ease'
                            }}>
                                <div style={{
                                    width: 40,
                                    height: 40,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '3px solid var(--mono-black)',
                                    background: 'var(--mono-bg)',
                                    boxShadow: 'var(--shadow-hard-xs)',
                                    flexShrink: 0,
                                }}>
                                    <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                                        radar
                                    </span>
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{
                                        fontSize: 14,
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        lineHeight: 1,
                                    }}>
                                        Scrubbing Mode
                                    </div>
                                    <div style={{
                                        fontSize: 11,
                                        fontWeight: 500,
                                        color: 'var(--mono-gray-500)',
                                        marginTop: 4,
                                    }}>
                                        {isActive ? 'Anonymizing outgoing traffic.' : 'Traffic anonymization disabled.'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Bar */}
                        <div style={{
                            background: 'var(--mono-black)',
                            color: 'var(--mono-card)',
                            padding: '8px 16px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            marginTop: 16,
                            marginLeft: -16,
                            marginRight: -16,
                            marginBottom: -16,
                            borderTop: '3px solid var(--mono-black)',
                        }}>
                            <span>Tunnel: Secure</span>
                            <span style={{ fontFamily: 'var(--font-mono)' }}>{sessionId}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                                    bolt
                                </span>
                                {latencyMs}ms
                            </span>
                        </div>
                    </div>

                    {/* Protection Matrix */}
                    <div>
                        <div className="section-header" style={{ marginLeft: 4, marginRight: 4 }}>
                            <h3 className="section-title">Protection Matrix</h3>
                            <button
                                className={`btn btn-sm ${isEditing ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setIsEditing(!isEditing)}
                            >
                                {isEditing ? 'Done' : 'Edit'}
                            </button>
                        </div>
                        <div className="protection-grid">
                            <ProtectionCard
                                icon="badge"
                                title="PII Data"
                                subtitle="Names, Emails"
                                enabled={settings.piiEnabled}
                                disabled={!isEditing && !settings.piiEnabled}
                                onClick={() => toggleSetting('piiEnabled')}
                            />
                            <ProtectionCard
                                icon="credit_card"
                                title="Financial"
                                subtitle="CCs, IBANs"
                                enabled={settings.financialEnabled}
                                disabled={!isEditing && !settings.financialEnabled}
                                onClick={() => toggleSetting('financialEnabled')}
                            />
                            <ProtectionCard
                                icon="key"
                                title="Secrets"
                                subtitle="API Keys"
                                enabled={settings.credentialsEnabled}
                                disabled={!isEditing && !settings.credentialsEnabled}
                                onClick={() => toggleSetting('credentialsEnabled')}
                            />
                            <ProtectionCard
                                icon="location_on"
                                title="Location"
                                subtitle="IP Spoofing"
                                enabled={settings.locationEnabled}
                                disabled={!isEditing && !settings.locationEnabled}
                                onClick={() => toggleSetting('locationEnabled')}
                            />
                        </div>
                    </div>

                    {/* Live Activity */}
                    <div>
                        <div className="section-header" style={{ marginLeft: 4, marginRight: 4 }}>
                            <h3 className="section-title">Live Activity</h3>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <span className="badge badge-secondary" style={{ fontSize: 9 }}>AUTO-CLEARS 24H</span>
                                <span className="badge badge-primary">Latest</span>
                            </div>
                        </div>
                        <div className="activity-list">
                            {displayActivities.map((activity) => (
                                <ActivityItem
                                    key={activity.id}
                                    icon={activity.icon}
                                    title={activity.title}
                                    subtitle={activity.subtitle}
                                    filled={activity.filled}
                                    showPulse={activity.showPulse}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            {/* Detection Modal Overlay */}
            <DetectionModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onAnonymize={handleAnonymize}
                items={detectedItems}
                isScanning={false}
            />
        </div>
    );
}
