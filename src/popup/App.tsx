/**
 * Main App Component with Tab Navigation
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Console } from './views/Console';
import { History } from './views/History';
import { Settings } from './views/Settings';
import {
    GridIcon,
    ClockIcon,
    SettingsIcon
} from './components/Icons';

type TabId = 'console' | 'history' | 'settings';

interface Tab {
    id: TabId;
    label: string;
    icon: React.ReactNode;
}

const tabs: Tab[] = [
    { id: 'console', label: 'Console', icon: <GridIcon /> },
    { id: 'history', label: 'History', icon: <ClockIcon /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
];

export function App() {
    const [activeTab, setActiveTab] = useState<TabId>('console');

    return (
        <div className="app">
            <main className="app-content">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        style={{ height: '100%' }}
                    >
                        {activeTab === 'console' && <Console />}
                        {activeTab === 'history' && <History />}
                        {activeTab === 'settings' && <Settings />}
                    </motion.div>
                </AnimatePresence>
            </main>

            <nav className="tab-nav">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </nav>

            <style>{`
        .app {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: var(--bg-primary);
        }
        
        .app-content {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
        }
      `}</style>
        </div>
    );
}
