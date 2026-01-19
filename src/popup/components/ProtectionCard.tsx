/**
 * Protection Category Card Component
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Toggle } from './Toggle';

interface ProtectionCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    enabled: boolean;
    onToggle: (enabled: boolean) => void;
    accentColor?: string;
}

export function ProtectionCard({
    icon,
    title,
    description,
    enabled,
    onToggle,
    accentColor = 'var(--accent-primary)',
}: ProtectionCardProps) {
    return (
        <motion.div
            className="glass-card"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
                padding: 'var(--space-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-md)',
            }}
        >
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
            }}>
                <div
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-md)',
                        background: `${accentColor}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: accentColor,
                    }}
                >
                    <div style={{ width: 20, height: 20 }}>
                        {icon}
                    </div>
                </div>
                <Toggle enabled={enabled} onChange={onToggle} />
            </div>

            <div>
                <h4 style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: 2,
                }}>
                    {title}
                </h4>
                <p style={{
                    fontSize: 12,
                    color: 'var(--text-tertiary)',
                    lineHeight: 1.4,
                }}>
                    {description}
                </p>
            </div>
        </motion.div>
    );
}
