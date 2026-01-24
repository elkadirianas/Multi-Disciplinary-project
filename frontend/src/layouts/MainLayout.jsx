import React from 'react';
import Sidebar from '../components/Sidebar';
import { Outlet } from 'react-router-dom';

const MainLayout = () => {
    return (
        <div className="flex min-h-screen text-gray-100 font-sans">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="flex-1 ml-72 p-8 overflow-x-hidden">
                {/* Top Header Bar */}
                <header className="flex justify-between items-center mb-8 animate-fadeIn">
                    <div className="flex items-center gap-4">
                        {/* Breadcrumb could go here */}
                    </div>

                    <div className="flex items-center gap-4">
                        {/* System Status */}
                        <div className="
                            flex items-center gap-2 px-4 py-2 
                            rounded-xl bg-emerald-500/10 
                            border border-emerald-500/20
                        ">
                            <div className="relative">
                                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                                <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75"></div>
                            </div>
                            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                                System Online
                            </span>
                        </div>

                        {/* Time Display */}
                        <div className="
                            px-4 py-2 rounded-xl 
                            bg-white/5 border border-white/10
                            text-xs text-gray-400 font-mono
                        ">
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="animate-slideUp">
                    <Outlet />
                </div>

                {/* Footer */}
                <footer className="mt-12 pt-6 border-t border-white/5 text-center">
                    <p className="text-xs text-gray-600">
                        ClimateAI v2.0 • Multi-Disciplinary Project • Powered by LSTM Neural Networks
                    </p>
                </footer>
            </main>
        </div>
    );
};

export default MainLayout;
