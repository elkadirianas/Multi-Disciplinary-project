import React from 'react';

const StatCard = ({ title, value, unit, icon, color = "neon-blue" }) => {
    return (
        <div className={`glass-panel p-6 transform hover:scale-105 transition-all duration-300 relative overflow-hidden group`}>
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-${color} opacity-10 rounded-full blur-xl group-hover:opacity-20 transition-opacity`}></div>
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-1">{title}</h3>
                    <div className="flex items-baseline">
                        <span className={`text-3xl font-bold text-white text-glow`}>{value}</span>
                        <span className="ml-1 text-gray-500 text-sm">{unit}</span>
                    </div>
                </div>
                <div className={`text-${color} text-3xl opacity-80`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

export default StatCard;
