import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊', description: 'Overview & Stats' },
    { path: '/analytics', label: 'Analytics', icon: '📈', description: 'Historical Data' },
    { path: '/alerts', label: 'Alerts', icon: '🚨', description: 'System Alerts' },
    { path: '/settings', label: 'Settings', icon: '⚙️', description: 'Configuration' },
];

const Sidebar = () => {
    const location = useLocation();

    return (
        <aside className="
            fixed left-0 top-0 h-screen w-72
            bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950/95
            backdrop-blur-2xl
            border-r border-white/10
            flex flex-col
            z-50
            animate-slideInLeft
        ">
            {/* Logo Section */}
            <div className="p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="
                        w-12 h-12 rounded-xl
                        bg-gradient-to-br from-cyan-500 to-purple-600
                        flex items-center justify-center
                        shadow-lg shadow-cyan-500/25
                        animate-float
                    ">
                        <span className="text-2xl">🌡️</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-wide">
                            Climate<span className="text-cyan-400">AI</span>
                        </h1>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                            Weather Intelligence
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                <p className="px-4 py-2 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                    Main Menu
                </p>

                {navItems.map((item, index) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={`
                                group relative flex items-center gap-4 px-4 py-3.5 rounded-xl
                                transition-all duration-300 ease-out
                                ${isActive
                                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/10 text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }
                            `}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            {/* Active Indicator */}
                            {isActive && (
                                <div className="
                                    absolute left-0 top-1/2 -translate-y-1/2
                                    w-1 h-8 rounded-r-full
                                    bg-gradient-to-b from-cyan-400 to-purple-500
                                    shadow-lg shadow-cyan-400/50
                                " />
                            )}

                            {/* Icon */}
                            <span className={`
                                text-xl transition-transform duration-300
                                ${isActive ? 'scale-110' : 'group-hover:scale-110'}
                            `}>
                                {item.icon}
                            </span>

                            {/* Label & Description */}
                            <div className="flex-1">
                                <p className={`
                                    font-medium text-sm
                                    ${isActive ? 'text-white' : ''}
                                `}>
                                    {item.label}
                                </p>
                                <p className="text-[10px] text-gray-500 group-hover:text-gray-400 transition-colors">
                                    {item.description}
                                </p>
                            </div>

                            {/* Hover Arrow */}
                            <span className={`
                                text-gray-600 transition-all duration-300
                                ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'}
                            `}>
                                →
                            </span>

                            {/* Glow Effect */}
                            {isActive && (
                                <div className="
                                    absolute inset-0 rounded-xl
                                    bg-gradient-to-r from-cyan-500/10 to-transparent
                                    blur-xl -z-10
                                " />
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer Section */}
            <div className="p-4 border-t border-white/10">
                {/* System Status */}
                <div className="
                    flex items-center gap-3 px-4 py-3
                    bg-emerald-500/10 rounded-xl
                    border border-emerald-500/20
                ">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping opacity-75" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-emerald-400">System Online</p>
                        <p className="text-[10px] text-gray-500">All services running</p>
                    </div>
                </div>

                {/* Version */}
                <p className="mt-4 text-center text-[10px] text-gray-600">
                    ClimateAI v2.0 • Multi-Disciplinary Project
                </p>
            </div>
        </aside>
    );
};

export default Sidebar;
