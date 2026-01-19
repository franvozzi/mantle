/**
 * Reusable Toggle Component
 */

import React from 'react';
import { motion } from 'framer-motion';

interface ToggleProps {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    size?: 'sm' | 'md';
}

export function Toggle({ enabled, onChange, size = 'md' }: ToggleProps) {
    const width = size === 'sm' ? 36 : 44;
    const height = size === 'sm' ? 20 : 24;
    const thumbSize = size === 'sm' ? 14 : 18;
    const padding = 3;

    return (
        <button
            onClick={() => onChange(!enabled)}
            style={{
                position: 'relative',
                width,
                height,
                background: enabled ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                cursor: 'pointer',
                transition: 'background 150ms ease',
                padding: 0,
            }}
        >
            <motion.div
                animate={{ x: enabled ? width - thumbSize - padding * 2 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{
                    position: 'absolute',
                    top: padding,
                    left: padding,
                    width: thumbSize,
                    height: thumbSize,
                    background: 'white',
                    borderRadius: '50%',
                    boxShadow: 'var(--shadow-sm)',
                }}
            />
        </button>
    );
}
