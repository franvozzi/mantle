/**
 * Main App Component with Sidebar Navigation
 * Industrial Design System
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Console } from './views/Console';
import { Logs } from './views/Logs';
import { Settings } from './views/Settings';
import { Account } from './views/Account';
import { Rules } from './views/Rules';
import { Preferences } from './views/Preferences';

type ViewId = 'console' | 'logs' | 'rules' | 'settings' | 'account' | 'preferences';

interface NavItem {
    id: ViewId;
    icon: string;
    label: string;
    position: 'top' | 'bottom';
}

const navItems: NavItem[] = [
    { id: 'console', icon: 'home', label: 'Console', position: 'top' },
    { id: 'logs', icon: 'list_alt', label: 'Logs', position: 'top' },
    { id: 'rules', icon: 'rule', label: 'Rules', position: 'top' },
    { id: 'settings', icon: 'tune', label: 'Settings', position: 'bottom' },
    { id: 'account', icon: 'person', label: 'Account', position: 'bottom' },
];

export function App() {
    const [activeView, setActiveView] = useState<ViewId>('console');

    const topNavItems = navItems.filter(item => item.position === 'top');
    const bottomNavItems = navItems.filter(item => item.position === 'bottom');

    const renderView = () => {
        switch (activeView) {
            case 'console':
                return <Console onNavigate={setActiveView} />;
            case 'logs':
                return <Logs />;
            case 'settings':
                return <Settings onClose={() => setActiveView('console')} onNavigate={setActiveView} />;
            case 'account':
                return <Account onNavigate={setActiveView} />;
            case 'preferences':
                return <Preferences onClose={() => setActiveView('account')} />;
            case 'rules':
                return <Rules />;
            default:
                return <Console onNavigate={setActiveView} />;
        }
    };

    return (
        <>
            {/* Main Content Area */}
            <div className="main-content">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeView}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                    >
                        {renderView()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Vertical Navigation Sidebar */}
            <nav className="nav-sidebar">
                <div className="nav-sidebar-top">
                    {topNavItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className={`nav-btn ${activeView === item.id ? 'active' : ''}`}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                                {item.icon}
                            </span>
                            <span className="nav-tooltip">{item.label}</span>
                        </button>
                    ))}
                </div>

                <div className="nav-sidebar-bottom">
                    {bottomNavItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className={`nav-btn ${activeView === item.id ? 'active' : ''}`}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                                {item.icon}
                            </span>
                            <span className="nav-tooltip">{item.label}</span>
                        </button>
                    ))}
                </div>
            </nav>
        </>
    );
}
