/**
 * Rules View - Detection Rules Management
 * Industrial Design System
 */

import React from 'react';
import { motion } from 'framer-motion';

// Feature Item Component
function FeatureItem({ label, index }: { label: string; index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                marginBottom: 8,
                background: 'var(--mono-card)',
                border: '3px solid var(--mono-black)',
            }}
        >
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--mono-gray-400)', fontVariationSettings: "'FILL' 1" }}>
                check_circle
            </span>
            <span style={{
                fontSize: 13,
                fontWeight: 600,
            }}>
                {label}
            </span>
        </motion.div>
    );
}

export function Rules() {
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header className="header" style={{ background: 'var(--mono-bg)' }}>
                <div className="header-logo">
                    <div className="header-icon">
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                            playlist_remove
                        </span>
                    </div>
                    <div>
                        <div className="header-title">Detection Rules</div>
                        <div className="header-subtitle">Customize Protection</div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main style={{ flex: 1, padding: 16, overflowY: 'auto' }} className="hide-scrollbar">
                {/* Coming Soon Card */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        padding: 32,
                        textAlign: 'center',
                        background: 'var(--mono-card)',
                        border: '3px solid var(--mono-black)',
                        boxShadow: 'var(--shadow-hard)',
                        marginBottom: 24,
                    }}
                >
                    <div style={{
                        width: 56,
                        height: 56,
                        margin: '0 auto 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--mono-bg)',
                        border: '3px solid var(--mono-black)',
                    }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 28 }}>
                            filter_alt
                        </span>
                    </div>
                    <h2 style={{
                        fontSize: 16,
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        marginBottom: 8,
                    }}>
                        Custom Rules Coming Soon
                    </h2>
                    <p style={{
                        fontSize: 12,
                        color: 'var(--mono-gray-500)',
                        lineHeight: 1.6,
                    }}>
                        Create custom detection patterns, whitelists, and blacklists to fine-tune your privacy protection.
                    </p>
                </motion.div>

                {/* Planned Features */}
                <div>
                    <div className="section-header" style={{ paddingLeft: 4, paddingRight: 4 }}>
                        <h3 className="section-title">
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                upcoming
                            </span>
                            Planned Features
                        </h3>
                    </div>

                    {[
                        'Custom regex patterns',
                        'Domain whitelists',
                        'Keyword blacklists',
                        'Per-site rules',
                        'Import/Export rules',
                    ].map((feature, index) => (
                        <FeatureItem key={feature} label={feature} index={index} />
                    ))}
                </div>
            </main>

            {/* Footer */}
            <div style={{
                padding: 16,
                borderTop: '3px solid var(--mono-black)',
                background: 'var(--mono-bg)',
            }}>
                <button className="btn btn-primary btn-full" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        add
                    </span>
                    Add New Rule
                </button>
            </div>
        </div>
    );
}
