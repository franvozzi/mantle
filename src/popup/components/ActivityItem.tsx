/**
 * Activity Item Component for Live Feed
 */

import React from 'react';
import { motion } from 'framer-motion';
import { EyeOffIcon } from './Icons';

export interface ActivityItemData {
    id: string;
    type: 'redacted' | 'blocked' | 'safe';
    title: string;
    platform: string;
    time: string;
    details?: string;
}

interface ActivityItemProps {
    item: ActivityItemData;
    index: number;
}

const typeStyles = {
    redacted: {
        icon: <EyeOffIcon />,
        color: 'var(--accent-primary)',
        bg: 'rgba(0, 212, 170, 0.1)',
    },
    blocked: {
        icon: <EyeOffIcon />,
        color: 'var(--accent-purple)',
        bg: 'rgba(168, 85, 247, 0.1)',
    },
    safe: {
        icon: <EyeOffIcon />,
        color: 'var(--text-tertiary)',
        bg: 'var(--bg-elevated)',
    },
};

export function ActivityItem({ item, index }: ActivityItemProps) {
    const style = typeStyles[item.type];

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 'var(--space-md)',
                padding: 'var(--space-md) 0',
                borderBottom: '1px solid var(--border-subtle)',
            }}
        >
            <div
                style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-md)',
                    background: style.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: style.color,
                    flexShrink: 0,
                }}
            >
                <div style={{ width: 16, height: 16 }}>
                    {style.icon}
                </div>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 'var(--space-sm)',
                }}>
                    <span style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                    }}>
                        {item.title}
                    </span>
                    <span style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        flexShrink: 0,
                    }}>
                        {item.time}
                    </span>
                </div>
                <div style={{
                    fontSize: 12,
                    color: 'var(--text-tertiary)',
                    marginTop: 2,
                }}>
                    {item.platform}
                </div>
            </div>
        </motion.div>
    );
}
