import React, { useState } from 'react';

const Settings = () => {
    const [settings, setSettings] = useState({
        theme: 'dark',
        refreshInterval: 5,
        alertsEnabled: true,
        soundEnabled: false,
        heatwaveThreshold: 30,
        stormWindThreshold: 40,
        stormPressureThreshold: 1000,
        apiEndpoint: 'http://localhost:5000',
        aiEndpoint: 'http://localhost:5001'
    });

    const [saved, setSaved] = useState(false);

    const handleChange = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setSaved(false);
    };

    const handleSave = () => {
        // In a real app, save to localStorage or backend
        localStorage.setItem('climateAI_settings', JSON.stringify(settings));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleReset = () => {
        setSettings({
            theme: 'dark',
            refreshInterval: 5,
            alertsEnabled: true,
            soundEnabled: false,
            heatwaveThreshold: 30,
            stormWindThreshold: 40,
            stormPressureThreshold: 1000,
            apiEndpoint: 'http://localhost:5000',
            aiEndpoint: 'http://localhost:5001'
        });
        setSaved(false);
    };

    return (
        <div className="space-y-8 animate-fadeIn max-w-4xl">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    <span className="text-gradient">Settings</span>
                </h1>
                <p className="text-gray-400 mt-1">Configure your ClimateAI dashboard preferences</p>
            </div>

            {/* Success Toast */}
            {saved && (
                <div className="fixed top-6 right-6 z-50 animate-slideUp">
                    <div className="glass-panel p-4 flex items-center gap-3 border-l-4 border-l-emerald-500">
                        <span className="text-emerald-400">✓</span>
                        <span className="text-white text-sm">Settings saved successfully!</span>
                    </div>
                </div>
            )}

            {/* Appearance Settings */}
            <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                    <span className="text-xl">🎨</span>
                    Appearance
                </h2>

                <div className="space-y-6">
                    {/* Theme Selection */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white font-medium">Theme</p>
                            <p className="text-xs text-gray-500">Choose your preferred color scheme</p>
                        </div>
                        <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                            {['dark', 'light', 'auto'].map((theme) => (
                                <button
                                    key={theme}
                                    onClick={() => handleChange('theme', theme)}
                                    className={`
                                        px-4 py-2 text-xs font-medium rounded-lg transition-all duration-300
                                        ${settings.theme === theme
                                            ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg'
                                            : 'text-gray-400 hover:text-white'
                                        }
                                    `}
                                >
                                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Settings */}
            <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                    <span className="text-xl">📊</span>
                    Data & Refresh
                </h2>

                <div className="space-y-6">
                    {/* Refresh Interval */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white font-medium">Refresh Interval</p>
                            <p className="text-xs text-gray-500">How often to fetch new data</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="range"
                                min="1"
                                max="30"
                                value={settings.refreshInterval}
                                onChange={(e) => handleChange('refreshInterval', parseInt(e.target.value))}
                                className="w-32 accent-cyan-500"
                            />
                            <span className="text-cyan-400 font-mono text-sm w-16">
                                {settings.refreshInterval}s
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alert Settings */}
            <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                    <span className="text-xl">🚨</span>
                    Alert Configuration
                </h2>

                <div className="space-y-6">
                    {/* Alerts Toggle */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white font-medium">Enable Alerts</p>
                            <p className="text-xs text-gray-500">Receive real-time weather alerts</p>
                        </div>
                        <button
                            onClick={() => handleChange('alertsEnabled', !settings.alertsEnabled)}
                            className={`
                                relative w-14 h-7 rounded-full transition-all duration-300
                                ${settings.alertsEnabled
                                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500'
                                    : 'bg-white/10'
                                }
                            `}
                        >
                            <div className={`
                                absolute top-1 w-5 h-5 rounded-full bg-white shadow-lg
                                transition-all duration-300
                                ${settings.alertsEnabled ? 'left-8' : 'left-1'}
                            `} />
                        </button>
                    </div>

                    {/* Sound Toggle */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white font-medium">Sound Notifications</p>
                            <p className="text-xs text-gray-500">Play sound on critical alerts</p>
                        </div>
                        <button
                            onClick={() => handleChange('soundEnabled', !settings.soundEnabled)}
                            className={`
                                relative w-14 h-7 rounded-full transition-all duration-300
                                ${settings.soundEnabled
                                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500'
                                    : 'bg-white/10'
                                }
                            `}
                        >
                            <div className={`
                                absolute top-1 w-5 h-5 rounded-full bg-white shadow-lg
                                transition-all duration-300
                                ${settings.soundEnabled ? 'left-8' : 'left-1'}
                            `} />
                        </button>
                    </div>

                    <hr className="border-white/10" />

                    {/* Thresholds */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="text-white text-sm font-medium block mb-2">
                                Heatwave Threshold (°C)
                            </label>
                            <input
                                type="number"
                                value={settings.heatwaveThreshold}
                                onChange={(e) => handleChange('heatwaveThreshold', parseInt(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-white text-sm font-medium block mb-2">
                                Storm Wind Threshold (km/h)
                            </label>
                            <input
                                type="number"
                                value={settings.stormWindThreshold}
                                onChange={(e) => handleChange('stormWindThreshold', parseInt(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-white text-sm font-medium block mb-2">
                                Storm Pressure Threshold (hPa)
                            </label>
                            <input
                                type="number"
                                value={settings.stormPressureThreshold}
                                onChange={(e) => handleChange('stormPressureThreshold', parseInt(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* API Configuration */}
            <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                    <span className="text-xl">🔗</span>
                    API Configuration
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-white text-sm font-medium block mb-2">
                            Backend API Endpoint
                        </label>
                        <input
                            type="text"
                            value={settings.apiEndpoint}
                            onChange={(e) => handleChange('apiEndpoint', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                        />
                    </div>
                    <div>
                        <label className="text-white text-sm font-medium block mb-2">
                            AI Engine Endpoint
                        </label>
                        <input
                            type="text"
                            value={settings.aiEndpoint}
                            onChange={(e) => handleChange('aiEndpoint', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4">
                <button
                    onClick={handleReset}
                    className="btn-secondary"
                >
                    Reset to Defaults
                </button>
                <button
                    onClick={handleSave}
                    className="btn-primary"
                >
                    Save Changes
                </button>
            </div>

            {/* Version Info */}
            <div className="text-center text-xs text-gray-600 py-4">
                ClimateAI v2.0 • Multi-Disciplinary Project • Built with React + Tailwind
            </div>
        </div>
    );
};

export default Settings;
