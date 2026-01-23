/**
 * Settings View - Protection Settings Dashboard matching protection_settings_dashboard design
 */

import React, { useState } from 'react';
import { useStats, getTotalEntities } from '../hooks/useBackgroundData';

type ViewId = 'console' | 'logs' | 'rules' | 'settings' | 'account';

interface SettingsProps {
    onClose?: () => void;
    onNavigate?: (view: ViewId) => void;
}

// ... (Toggle and Slider components remain unchanged, they are above or below this range? 
// Wait, Toggle is lines 23-33. Slider is 36-81.
// SettingsProps is lines 8-10.
// I need to be careful with the range.
// ViewId definition should go before SettingsProps.
// Settings component starts at line 219.

// Let's split this into two replacements or one large one?
// Lines 8-10 (SettingsProps) and 219-230 (Settings sig + state).
// They are far apart. I will use multi_replace_file_content or two replace_file_content calls.
// Using single replace_file_content for Props and ViewId first.


interface SensitivitySettings {
    credentialsEnabled?: boolean;
    credentialsLevel?: number;
    piiEnabled?: boolean;
    piiLevel?: number;
    financialEnabled?: boolean;
    financialLevel?: number;
    locationEnabled?: boolean;
    locationLevel?: number;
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

// Slider Component
function Slider({
    value,
    onChange,
    label,
}: {
    value: number;
    onChange: (value: number) => void;
    label: string;
}) {
    const percentage = value;

    return (
        <div className="slider-container">
            <div className="slider-header">
                <span className="slider-label">Filter Level</span>
                <span className={`slider-value ${value > 80 ? 'dark' : ''}`}>
                    {label}
                </span>
            </div>
            <div className="slider-track" style={{ position: 'relative' }}>
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer',
                        zIndex: 10,
                    }}
                />
                <div
                    className="slider-fill"
                    style={{ width: `calc(${percentage}% - 4px)` }}
                />
                <div
                    className="slider-thumb"
                    style={{ left: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

// Sensitivity Category Card
function SensitivityCard({
    icon,
    title,
    subtitle,
    enabled,
    onToggle,
    sliderValue,
    sliderLabel,
    onSliderChange,
    filled = true,
}: {
    icon: string;
    title: string;
    subtitle: string;
    enabled: boolean;
    onToggle: () => void;
    sliderValue: number;
    sliderLabel: string;
    onSliderChange: (value: number) => void;
    filled?: boolean;
}) {
    return (
        <div className="sensitivity-card">
            <div className="sensitivity-header">
                <div className="sensitivity-info">
                    <div className={`sensitivity-icon ${filled ? 'filled' : ''}`}>
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                            {icon}
                        </span>
                    </div>
                    <div>
                        <div className="sensitivity-title">{title}</div>
                        <div className="sensitivity-subtitle">{subtitle}</div>
                    </div>
                </div>
                <Toggle active={enabled} onToggle={onToggle} />
            </div>
            <Slider
                value={sliderValue}
                onChange={onSliderChange}
                label={sliderLabel}
            />
        </div>
    );
}

// Log Preview Item
function LogPreviewItem({
    title,
    time,
    tag,
    value,
    filled = false,
}: {
    title: string;
    time: string;
    tag: string;
    value: string;
    filled?: boolean;
}) {
    return (
        <div style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: 12,
            borderBottom: '3px solid var(--mono-black)',
            cursor: 'pointer',
            transition: 'background 0.15s ease',
        }}
            onMouseOver={(e) => e.currentTarget.style.background = 'var(--mono-gray-100)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
            <div style={{
                width: 12,
                height: 12,
                marginTop: 4,
                background: filled ? 'var(--mono-black)' : 'var(--mono-card)',
                border: filled ? 'none' : '3px solid var(--mono-black)',
                flexShrink: 0,
            }} />
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 4,
                }}>
                    <h4 style={{
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                    }}>
                        {title}
                    </h4>
                    <span style={{
                        fontSize: 10,
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                    }}>
                        {time}
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: filled ? 'var(--mono-black)' : 'transparent',
                        color: filled ? 'var(--mono-card)' : 'var(--mono-black)',
                        border: '2px solid var(--mono-black)',
                        padding: '2px 6px',
                        fontSize: 9,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                    }}>
                        {tag}
                    </span>
                    <span style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: 'var(--mono-gray-500)',
                        textTransform: 'uppercase',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}>
                        {value}
                    </span>
                </div>
            </div>
        </div>
    );
}

export function Settings({ onClose, onNavigate }: SettingsProps) {
    const { stats } = useStats();

    // Local state for settings
    const [credentialsEnabled, setCredentialsEnabled] = useState(true);
    const [credentialsLevel, setCredentialsLevel] = useState(100);
    const [piiEnabled, setPiiEnabled] = useState(true);
    const [piiLevel, setPiiLevel] = useState(60);
    const [financialEnabled, setFinancialEnabled] = useState(true);
    const [financialLevel, setFinancialLevel] = useState(80);
    const [locationEnabled, setLocationEnabled] = useState(true);
    const [locationLevel, setLocationLevel] = useState(30);

    // Load settings from chrome.storage on mount
    React.useEffect(() => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get(['sensitivitySettings'], (result: { sensitivitySettings?: SensitivitySettings }) => {
                if (result.sensitivitySettings) {
                    const s = result.sensitivitySettings;
                    setCredentialsEnabled(s.credentialsEnabled ?? true);
                    setCredentialsLevel(s.credentialsLevel ?? 100);
                    setPiiEnabled(s.piiEnabled ?? true);
                    setPiiLevel(s.piiLevel ?? 60);
                    setFinancialEnabled(s.financialEnabled ?? true);
                    setFinancialLevel(s.financialLevel ?? 80);
                    setLocationEnabled(s.locationEnabled ?? false);
                    setLocationLevel(s.locationLevel ?? 30);
                }
            });
        }
    }, []);

    // Save settings to chrome.storage on change
    const saveSettings = React.useCallback(() => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({
                sensitivitySettings: {
                    credentialsEnabled,
                    credentialsLevel,
                    piiEnabled,
                    piiLevel,
                    financialEnabled,
                    financialLevel,
                    locationEnabled,
                    locationLevel,
                }
            });
        }
    }, [credentialsEnabled, credentialsLevel, piiEnabled, piiLevel, financialEnabled, financialLevel, locationEnabled, locationLevel]);

    React.useEffect(() => {
        saveSettings();
    }, [saveSettings]);

    // Reset to defaults
    const resetDefaults = () => {
        setCredentialsEnabled(true);
        setCredentialsLevel(80);
        setPiiEnabled(true);
        setPiiLevel(60);
        setFinancialEnabled(true);
        setFinancialLevel(80);
        setLocationEnabled(false);
        setLocationLevel(50);
    };

    // Stats
    const redactedCount = stats?.entitiesProtected ? getTotalEntities(stats.entitiesProtected) : 24500;
    const threatsBlocked = stats?.totalInterceptions ?? 142;

    const getSliderLabel = (value: number): string => {
        if (value >= 90) return 'Strict';
        if (value >= 60) return 'Standard';
        if (value >= 30) return 'Relaxed';
        return 'Minimal';
    };

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--mono-bg)',
            position: 'relative',
        }}>
            {/* Header */}
            <header style={{
                height: 64,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                background: 'var(--mono-black)',
                color: 'var(--mono-card)',
                borderBottom: '3px solid var(--mono-black)',
                flexShrink: 0,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        width: 32,
                        height: 32,
                        background: 'var(--mono-card)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px solid var(--mono-card)',
                    }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--mono-black)' }}>
                            shield_lock
                        </span>
                    </div>
                    <div>
                        <h1 style={{
                            fontSize: 14,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '-0.5px',
                            lineHeight: 1,
                        }}>
                            Privacy Guard
                        </h1>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            marginTop: 4,
                        }}>
                            <div style={{
                                width: 8,
                                height: 8,
                                background: '#4ade80',
                                border: '1px solid #4ade80',
                            }} />
                            <span style={{
                                fontSize: 9,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                opacity: 0.8,
                            }}>
                                Active
                            </span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    style={{
                        width: 32,
                        height: 32,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--mono-card)',
                        color: 'var(--mono-black)',
                        border: '3px solid var(--mono-card)',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                    }}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                        close
                    </span>
                </button>
            </header>

            {/* Content */}
            <main style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                padding: 16,
                paddingBottom: 80,
            }} className="hide-scrollbar">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                    {/* Stats Grid */}
                    <div className="stats-grid">
                        <div className="stat-card light">
                            <div className="stat-header">
                                <span className="stat-label">Redacted</span>
                                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                                    visibility_off
                                </span>
                            </div>
                            <div className="stat-value">
                                {redactedCount >= 1000
                                    ? `${(redactedCount / 1000).toFixed(1)}k`
                                    : redactedCount.toString()}
                            </div>
                            <span className="stat-change positive">+12%</span>
                        </div>
                        <div className="stat-card dark">
                            <div className="stat-header">
                                <span className="stat-label">Threats</span>
                                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                                    security
                                </span>
                            </div>
                            <div className="stat-value">{threatsBlocked}</div>
                            <span className="stat-change safe">SAFE</span>
                        </div>
                    </div>

                    {/* Sensitivity Section */}
                    <div>
                        <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                            <h2 className="section-title">
                                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                    tune
                                </span>
                                Sensitivity
                            </h2>
                            <button
                                onClick={resetDefaults}
                                style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    textDecoration: 'underline',
                                    textUnderlineOffset: 2,
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: 4,
                                }}>
                                Reset
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <SensitivityCard
                                icon="key"
                                title="Credentials"
                                subtitle="AWS, Stripe, Keys"
                                enabled={credentialsEnabled}
                                onToggle={() => setCredentialsEnabled(!credentialsEnabled)}
                                sliderValue={credentialsLevel}
                                sliderLabel={getSliderLabel(credentialsLevel)}
                                onSliderChange={setCredentialsLevel}
                                filled={true}
                            />
                            <SensitivityCard
                                icon="badge"
                                title="PII Data"
                                subtitle="SSN, Phone, Email"
                                enabled={piiEnabled}
                                onToggle={() => setPiiEnabled(!piiEnabled)}
                                sliderValue={piiLevel}
                                sliderLabel={getSliderLabel(piiLevel)}
                                onSliderChange={setPiiLevel}
                                filled={false}
                            />
                            <SensitivityCard
                                icon="credit_card"
                                title="Financial"
                                subtitle="CCs, IBANs"
                                enabled={financialEnabled}
                                onToggle={() => setFinancialEnabled(!financialEnabled)}
                                sliderValue={financialLevel}
                                sliderLabel={getSliderLabel(financialLevel)}
                                onSliderChange={setFinancialLevel}
                                filled={false}
                            />
                            <SensitivityCard
                                icon="location_on"
                                title="Location"
                                subtitle="IP Spoofing"
                                enabled={locationEnabled}
                                onToggle={() => setLocationEnabled(!locationEnabled)}
                                sliderValue={locationLevel}
                                sliderLabel={getSliderLabel(locationLevel)}
                                onSliderChange={setLocationLevel}
                                filled={false}
                            />
                        </div>
                    </div>

                    {/* Latest Logs */}
                    <div>
                        <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                            <h2 className="section-title">
                                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                    history
                                </span>
                                Latest Logs
                            </h2>
                            <button
                                onClick={() => onNavigate?.('logs')}
                                style={{
                                    width: 24,
                                    height: 24,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'var(--mono-card)',
                                    border: '3px solid var(--mono-black)',
                                    cursor: 'pointer',
                                }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                                    arrow_forward
                                </span>
                            </button>
                        </div>

                        <div style={{
                            background: 'var(--mono-card)',
                            border: '3px solid var(--mono-black)',
                        }}>
                            <LogPreviewItem
                                title="OpenAI Chat"
                                time="10:42"
                                tag="Key"
                                value="sk-proj-********************"
                                filled={true}
                            />
                            <LogPreviewItem
                                title="Claude"
                                time="09:15"
                                tag="PII"
                                value="user@company.com"
                                filled={false}
                            />
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer Action */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'var(--mono-bg)',
                borderTop: '3px solid var(--mono-black)',
                padding: 16,
            }}>
                <button
                    className="btn btn-primary btn-full"
                    style={{ height: 48, gap: 8 }}
                >
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                        security_update_good
                    </span>
                    Run Scan
                </button>
            </div>
        </div>
    );
}
