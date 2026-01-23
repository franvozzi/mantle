/**
 * Detection Modal - Real-time sensitive data detection overlay
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheckIcon,
    AlertTriangleIcon,
    MailIcon,
    PhoneIcon,
    KeyIcon,
    XIcon,
    CheckIcon,
} from './Icons';

export interface DetectedItem {
    id: string;
    type: 'email' | 'phone' | 'credential' | 'financial' | 'location' | 'pii';
    label: string;
    value: string;
    redacted: boolean;
}

interface DetectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAnonymize: () => void;
    items: DetectedItem[];
    isScanning?: boolean;
}

const typeIcons: Record<string, React.ReactNode> = {
    email: <MailIcon />,
    phone: <PhoneIcon />,
    credential: <KeyIcon />,
    financial: <KeyIcon />,
    location: <KeyIcon />,
    pii: <KeyIcon />,
};

const typeLabels: Record<string, string> = {
    email: 'EMAIL ADDRESS',
    phone: 'PHONE NUMBER',
    credential: 'API CREDENTIAL',
    financial: 'FINANCIAL DATA',
    location: 'LOCATION DATA',
    pii: 'PERSONAL INFO',
};

export function DetectionModal({
    isOpen,
    onClose,
    onAnonymize,
    items,
    isScanning = false
}: DetectionModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'flex-end',
                        background: 'rgba(0, 0, 0, 0.6)',
                        backdropFilter: 'blur(4px)',
                    }}
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        style={{
                            width: '100%',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
                            border: '1px solid var(--border-subtle)',
                            borderBottom: 'none',
                            maxHeight: '80vh',
                            overflowY: 'auto',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: 'var(--space-lg)',
                            borderBottom: '1px solid var(--border-subtle)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 36,
                                    height: 36,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'var(--accent-primary)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--bg-primary)',
                                }}>
                                    <div style={{ width: 20, height: 20 }}>
                                        <ShieldCheckIcon />
                                    </div>
                                </div>
                                <div>
                                    <div style={{
                                        fontSize: 14,
                                        fontWeight: 600,
                                        color: 'var(--text-primary)',
                                        letterSpacing: '0.5px',
                                    }}>
                                        SHIELD ACTIVE
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        fontSize: 11,
                                        color: 'var(--accent-primary)'
                                    }}>
                                        <div style={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            background: 'var(--accent-primary)',
                                            animation: isScanning ? 'pulse 1s infinite' : 'none',
                                        }} />
                                        {isScanning ? 'SCANNING PROMPT...' : 'SCAN COMPLETE'}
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
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--text-tertiary)',
                                    cursor: 'pointer',
                                }}
                            >
                                <div style={{ width: 20, height: 20 }}>
                                    <XIcon />
                                </div>
                            </button>
                        </div>

                        {/* Alert Banner */}
                        {items.length > 0 && (
                            <div style={{
                                margin: 'var(--space-lg)',
                                padding: 'var(--space-md)',
                                background: 'rgba(255, 107, 107, 0.1)',
                                border: '1px solid rgba(255, 107, 107, 0.3)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 'var(--space-md)',
                            }}>
                                <div style={{
                                    width: 20,
                                    height: 20,
                                    color: 'var(--accent-red)',
                                    flexShrink: 0,
                                    marginTop: 2,
                                }}>
                                    <AlertTriangleIcon />
                                </div>
                                <div>
                                    <div style={{
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: 'var(--text-primary)',
                                        marginBottom: 4,
                                    }}>
                                        {items.length} SENSITIVE ITEM{items.length > 1 ? 'S' : ''} FOUND
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                        Personal data detected. Anonymize this data before sending to AI.
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Detected Data List */}
                        <div style={{ padding: '0 var(--space-lg)' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: 11,
                                color: 'var(--text-tertiary)',
                                marginBottom: 'var(--space-sm)',
                                letterSpacing: '0.5px',
                            }}>
                                <span>DETECTED DATA</span>
                                <span>ACTION</span>
                            </div>

                            {items.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: 'var(--space-md)',
                                        marginBottom: 'var(--space-sm)',
                                        background: 'var(--bg-card)',
                                        border: '1px solid var(--border-subtle)',
                                        borderRadius: 'var(--radius-md)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                        <div style={{
                                            width: 20,
                                            height: 20,
                                            color: 'var(--text-tertiary)'
                                        }}>
                                            {typeIcons[item.type] || <KeyIcon />}
                                        </div>
                                        <div>
                                            <div style={{
                                                fontSize: 11,
                                                color: 'var(--text-tertiary)',
                                                letterSpacing: '0.5px',
                                                marginBottom: 2,
                                            }}>
                                                {typeLabels[item.type] || item.label}
                                            </div>
                                            <div style={{
                                                fontSize: 12,
                                                fontFamily: 'var(--font-mono)',
                                                padding: '2px 6px',
                                                background: 'rgba(255, 107, 107, 0.15)',
                                                color: 'var(--accent-red)',
                                                borderRadius: 'var(--radius-sm)',
                                            }}>
                                                [ REDACTED ]
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{
                                        width: 24,
                                        height: 24,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'var(--accent-primary)',
                                        borderRadius: 'var(--radius-full)',
                                        color: 'var(--bg-primary)',
                                    }}>
                                        <div style={{ width: 14, height: 14 }}>
                                            <CheckIcon />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Anonymize Button */}
                        <div style={{ padding: 'var(--space-lg)' }}>
                            <button
                                onClick={onAnonymize}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 'var(--space-sm)',
                                    padding: 'var(--space-md) var(--space-lg)',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: 'var(--bg-primary)',
                                    background: 'var(--text-primary)',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                <div style={{ width: 18, height: 18 }}>
                                    <ShieldCheckIcon />
                                </div>
                                ANONYMIZE NOW
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
