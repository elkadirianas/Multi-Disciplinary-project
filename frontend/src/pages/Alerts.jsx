import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/weather';

const severityConfig = {
    critical: {
        bg: 'from-red-500/20 to-rose-600/10',
        border: 'border-red-500',
        icon: '🔴',
        badge: 'badge-critical',
        pulse: true
    },
    warning: {
        bg: 'from-orange-500/20 to-amber-600/10',
        border: 'border-orange-500',
        icon: '🟠',
        badge: 'badge-warning',
        pulse: false
    },
    info: {
        bg: 'from-blue-500/20 to-cyan-600/10',
        border: 'border-blue-500',
        icon: '🔵',
        badge: 'bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold',
        pulse: false
    }
};

const getAlertSeverity = (alert) => {
    const details = (alert.details || '').toLowerCase();
    if (details.includes('storm') || details.includes('critical') || details.includes('danger')) {
        return 'critical';
    }
    if (details.includes('heatwave') || details.includes('warning') || details.includes('high')) {
        return 'warning';
    }
    return 'info';
};

const Alerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [acknowledgedAlerts, setAcknowledgedAlerts] = useState(new Set());

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const response = await axios.get(`${API_BASE}/alerts`);
                // Handle wrapped response format
                const alertsData = response.data?.data || response.data || [];
                setAlerts(Array.isArray(alertsData) ? alertsData : []);
            } catch (error) {
                console.error("Error fetching alerts:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleAcknowledge = (index) => {
        setAcknowledgedAlerts(prev => new Set([...prev, index]));
    };

    const handleClearAll = () => {
        setAcknowledgedAlerts(new Set(alerts.map((_, i) => i)));
    };

    const filteredAlerts = alerts.filter((alert, index) => {
        if (filter === 'active') return !acknowledgedAlerts.has(index);
        if (filter === 'acknowledged') return acknowledgedAlerts.has(index);
        return true;
    });

    const activeCount = alerts.filter((_, i) => !acknowledgedAlerts.has(i)).length;
    const criticalCount = alerts.filter(a => getAlertSeverity(a) === 'critical').length;

    if (loading) return (
        <div className="flex items-center justify-center h-full min-h-[60vh]">
            <div className="text-center space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 border-4 border-red-500/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-transparent border-t-red-400 rounded-full animate-spin"></div>
                </div>
                <p className="text-red-400 text-lg font-medium tracking-widest animate-pulse">
                    SCANNING ALERTS...
                </p>
            </div>
        </div>
    );

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        System <span className="text-gradient">Alerts</span>
                    </h1>
                    <p className="text-gray-400 mt-1">Real-time inference engine & threat detection</p>
                </div>

                <div className="flex flex-wrap gap-3 items-center">
                    {/* Filter Tabs */}
                    <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                        {[
                            { key: 'all', label: 'All' },
                            { key: 'active', label: `Active (${activeCount})` },
                            { key: 'acknowledged', label: 'Acknowledged' }
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`
                                    px-4 py-2 text-xs font-medium rounded-lg transition-all duration-300
                                    ${filter === tab.key
                                        ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg'
                                        : 'text-gray-400 hover:text-white'
                                    }
                                `}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Clear All Button */}
                    {activeCount > 0 && (
                        <button
                            onClick={handleClearAll}
                            className="btn-secondary text-sm flex items-center gap-2"
                        >
                            <span>✓</span>
                            Acknowledge All
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`
                    glass-panel p-5 flex items-center gap-4
                    ${criticalCount > 0 ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-emerald-500'}
                `}>
                    <div className={`
                        w-12 h-12 rounded-xl flex items-center justify-center
                        ${criticalCount > 0 ? 'bg-red-500/20' : 'bg-emerald-500/20'}
                    `}>
                        <span className="text-2xl">{criticalCount > 0 ? '⚠️' : '✅'}</span>
                    </div>
                    <div>
                        <p className={`text-2xl font-bold ${criticalCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {criticalCount}
                        </p>
                        <p className="text-xs text-gray-400">Critical Alerts</p>
                    </div>
                </div>

                <div className="glass-panel p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                        <span className="text-2xl">🔔</span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-orange-400">{activeCount}</p>
                        <p className="text-xs text-gray-400">Active Alerts</p>
                    </div>
                </div>

                <div className="glass-panel p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <span className="text-2xl">📊</span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-blue-400">{alerts.length}</p>
                        <p className="text-xs text-gray-400">Total Today</p>
                    </div>
                </div>
            </div>

            {/* No Alerts State */}
            {!loading && filteredAlerts.length === 0 && (
                <div className="glass-panel p-12 text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-500/20 to-green-600/10 flex items-center justify-center">
                        <span className="text-5xl">✅</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                        {filter === 'all' ? 'No Active Threats' : filter === 'active' ? 'All Alerts Acknowledged' : 'No Acknowledged Alerts'}
                    </h3>
                    <p className="text-gray-400 max-w-md mx-auto">
                        {filter === 'all'
                            ? 'All atmospheric parameters are within safe thresholds. The AI inference engine is actively monitoring for anomalies.'
                            : filter === 'active'
                                ? 'Great job! All alerts have been reviewed and acknowledged.'
                                : 'No alerts have been acknowledged yet.'
                        }
                    </p>
                </div>
            )}

            {/* Alerts List */}
            <div className="space-y-4">
                {filteredAlerts.map((alert, index) => {
                    const severity = getAlertSeverity(alert);
                    const config = severityConfig[severity];
                    const isAcknowledged = acknowledgedAlerts.has(index);

                    return (
                        <div
                            key={index}
                            className={`
                                glass-panel p-6 border-l-4 ${config.border}
                                bg-gradient-to-r ${config.bg}
                                transition-all duration-500
                                ${isAcknowledged ? 'opacity-50 scale-[0.98]' : 'hover-lift'}
                                animate-slideUp
                            `}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-start gap-4 flex-1">
                                    {/* Severity Icon */}
                                    <div className="relative">
                                        <span className={`text-2xl ${config.pulse ? 'animate-pulse' : ''}`}>
                                            {config.icon}
                                        </span>
                                        {config.pulse && (
                                            <span className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-25"></span>
                                        )}
                                    </div>

                                    {/* Alert Content */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                                                {alert.type || 'System Alert'}
                                            </h3>
                                            <span className={config.badge}>
                                                {severity.toUpperCase()}
                                            </span>
                                            {isAcknowledged && (
                                                <span className="badge-success">
                                                    ACKNOWLEDGED
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-gray-300 text-sm leading-relaxed">
                                            {alert.details}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-4 md:text-right">
                                    <div>
                                        <span className="text-xs text-gray-500 block mb-2">
                                            {alert.timestamp || new Date().toLocaleTimeString()}
                                        </span>
                                        {!isAcknowledged && (
                                            <button
                                                onClick={() => handleAcknowledge(index)}
                                                className="
                                                    text-xs bg-white/10 hover:bg-white/20 
                                                    px-4 py-2 rounded-lg text-white 
                                                    transition-all duration-300
                                                    hover:scale-105
                                                    flex items-center gap-2
                                                "
                                            >
                                                <span>✓</span>
                                                Acknowledge
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* System Status Footer */}
            <div className="glass-panel p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></div>
                        <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-400 animate-ping opacity-50"></div>
                    </div>
                    <span className="text-sm text-gray-400">
                        Inference Engine Active • Monitoring 24/7
                    </span>
                </div>
                <span className="text-xs text-gray-500">
                    Last scan: {new Date().toLocaleTimeString()}
                </span>
            </div>
        </div>
    );
};

export default Alerts;
