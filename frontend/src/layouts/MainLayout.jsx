import React from 'react';
import Sidebar from '../components/Sidebar';
import { Outlet } from 'react-router-dom';

const MainLayout = () => {
    return (
        <div className="flex min-h-screen bg-[#020617] text-gray-100 font-sans">
            <Sidebar />
            <main className="flex-1 ml-20 p-8">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-4xl font-black text-white tracking-tight mb-2">CLIMATE<span className="text-neon-blue">OS</span></h1>
                        <p className="text-gray-400 uppercase tracking-widest text-xs">Advanced Atmospheric Monitoring System</p>
                    </div>
                    <div className="text-right">
                        <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 animate-pulse">
                            ● SYSTEM ONLINE
                        </div>
                    </div>
                </header>

                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
