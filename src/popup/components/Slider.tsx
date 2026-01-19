/**
 * Sensitivity Slider Component
 */

import React from 'react';
import { motion } from 'framer-motion';

interface SliderProps {
    value: 'low' | 'medium' | 'high';
    onChange: (value: 'low' | 'medium' | 'high') => void;
}

const levels = ['low', 'medium', 'high'] as const;
const levelColors = {
    low: 'var(--accent-cyan)',
    medium: 'var(--accent-primary)',
    high: 'var(--accent-orange)',
};

export function Slider({ value, onChange }: SliderProps) {
    const currentIndex = levels.indexOf(value);
    const percentage = (currentIndex / (levels.length - 1)) * 100;

    return (
        <div className="slider-container">
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-sm)',
                }}
            >
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    SENSITIVITY
                </span>
                <span
                    style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: levelColors[value],
                        textTransform: 'uppercase',
                    }}
                >
                    {value}
                </span>
            </div>

            <div
                className="slider-track"
                style={{ position: 'relative', cursor: 'pointer' }}
                onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const percent = x / rect.width;

                    if (percent < 0.33) onChange('low');
                    else if (percent < 0.66) onChange('medium');
                    else onChange('high');
                }}
            >
                <motion.div
                    className="slider-fill"
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    style={{
                        background: `linear-gradient(90deg, var(--accent-cyan), ${levelColors[value]})`,
                    }}
                />
                <motion.div
                    className="slider-thumb"
                    animate={{ left: `${percentage}%` }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
            </div>

            <div className="slider-labels">
                <span>LOW</span>
                <span>MED</span>
                <span>HIGH</span>
            </div>
        </div>
    );
}
