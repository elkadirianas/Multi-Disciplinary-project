import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
    const navItems = [
        { icon: '📊', path: '/', label: 'Overview' },
        { icon: '🌪️', path: '/analytics', label: 'Analytics' },
        { icon: '⚠️', path: '/alerts', label: 'Alerts' },
    ];

    return (
        <div className="glass-panel h-full w-20 flex flex-col items-center py-8 space-y-8 fixed left-4 top-4 bottom-4 z-50">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple shadow-[0_0_15px_rgba(0,243,255,0.5)] mb-4"></div>

            <nav className="flex flex-col space-y-6 w-full px-2">
                {navItems.map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        className={({ isActive }) => `
              w-full h-12 rounded-xl flex items-center justify-center text-xl transition-all duration-300 relative group
              ${isActive ? 'bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]' : 'text-gray-500 hover:text-white hover:bg-white/5'}
            `}
                        title={item.label}
                    >
                        {item.icon}
                        {/* Tooltip on hover */}
                        <span className="absolute left-14 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-gray-700">
                            {item.label}
                        </span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
};

export default Sidebar;
