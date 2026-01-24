import React from 'react';

const colorMap = {
    'neon-blue': {
        gradient: 'from-cyan-500/20 to-blue-600/20',
        border: 'border-cyan-400/30',
        text: 'text-cyan-400',
        glow: 'shadow-cyan-500/20',
        ring: 'ring-cyan-400/20'
    },
    'neon-purple': {
        gradient: 'from-purple-500/20 to-pink-600/20',
        border: 'border-purple-400/30',
        text: 'text-purple-400',
        glow: 'shadow-purple-500/20',
        ring: 'ring-purple-400/20'
    },
    'pink-500': {
        gradient: 'from-pink-500/20 to-rose-600/20',
        border: 'border-pink-400/30',
        text: 'text-pink-400',
        glow: 'shadow-pink-500/20',
        ring: 'ring-pink-400/20'
    },
    'emerald-400': {
        gradient: 'from-emerald-500/20 to-green-600/20',
        border: 'border-emerald-400/30',
        text: 'text-emerald-400',
        glow: 'shadow-emerald-500/20',
        ring: 'ring-emerald-400/20'
    },
    'blue-400': {
        gradient: 'from-blue-500/20 to-indigo-600/20',
        border: 'border-blue-400/30',
        text: 'text-blue-400',
        glow: 'shadow-blue-500/20',
        ring: 'ring-blue-400/20'
    },
    'orange-400': {
        gradient: 'from-orange-500/20 to-amber-600/20',
        border: 'border-orange-400/30',
        text: 'text-orange-400',
        glow: 'shadow-orange-500/20',
        ring: 'ring-orange-400/20'
    },
    'red-400': {
        gradient: 'from-red-500/20 to-rose-600/20',
        border: 'border-red-400/30',
        text: 'text-red-400',
        glow: 'shadow-red-500/20',
        ring: 'ring-red-400/20'
    }
};

const StatCard = ({ title, value, unit, icon, color = 'neon-blue', trend, trendValue }) => {
    const colors = colorMap[color] || colorMap['neon-blue'];

    return (
        <div className={`
            group relative overflow-hidden rounded-2xl p-5
            bg-gradient-to-br ${colors.gradient}
            backdrop-blur-xl
            border ${colors.border}
            hover:border-opacity-50
            transition-all duration-500 ease-out
            hover:translate-y-[-4px]
            hover:shadow-xl ${colors.glow}
            animate-fadeIn
        `}>
            {/* Background Glow Effect */}
            <div className={`
                absolute -top-12 -right-12 w-24 h-24
                bg-gradient-to-br ${colors.gradient}
                rounded-full blur-2xl opacity-50
                group-hover:opacity-80 transition-opacity duration-500
            `} />

            {/* Icon Container */}
            <div className={`
                absolute top-4 right-4
                w-12 h-12 flex items-center justify-center
                rounded-xl bg-white/5
                ring-1 ${colors.ring}
                group-hover:scale-110 transition-transform duration-300
            `}>
                <span className="text-2xl filter drop-shadow-lg">
                    {icon}
                </span>
            </div>

            {/* Content */}
            <div className="relative z-10">
                <p className="text-xs font-medium uppercase tracking-widest text-gray-400 mb-2">
                    {title}
                </p>

                <div className="flex items-baseline gap-2">
                    <span className={`
                        text-3xl font-bold ${colors.text}
                        tracking-tight
                        group-hover:scale-105 transition-transform duration-300 origin-left
                    `}>
                        {value}
                    </span>
                    {unit && (
                        <span className="text-sm font-medium text-gray-500">
                            {unit}
                        </span>
                    )}
                </div>

                {/* Trend Indicator */}
                {trend && (
                    <div className={`
                        mt-3 flex items-center gap-1.5 text-xs font-medium
                        ${trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-gray-400'}
                    `}>
                        <span className={`
                            inline-flex items-center justify-center
                            w-5 h-5 rounded-full
                            ${trend === 'up' ? 'bg-emerald-400/20' : trend === 'down' ? 'bg-red-400/20' : 'bg-gray-400/20'}
                        `}>
                            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
                        </span>
                        <span>{trendValue}</span>
                    </div>
                )}
            </div>

            {/* Bottom Accent Line */}
            <div className={`
                absolute bottom-0 left-0 right-0 h-1
                bg-gradient-to-r from-transparent via-current to-transparent
                ${colors.text} opacity-30
                group-hover:opacity-60 transition-opacity duration-300
            `} />
        </div>
    );
};

export default StatCard;
