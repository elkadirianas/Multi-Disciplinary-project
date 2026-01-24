import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, AreaChart, Area, ComposedChart, Bar
} from 'recharts';
import StatCard from '../components/StatCard';

const API_BASE = 'http://localhost:5000/api/weather';

const Dashboard = () => {
    const [data, setData] = useState([]);
    const [stats, setStats] = useState({ maxTemp: '-', avgWind: '-', totalRecords: '-' });
    const [prediction, setPrediction] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [historyRes, statsRes, predictRes, alertsRes] = await Promise.all([
                    axios.get(`${API_BASE}/history`),
                    axios.get(`${API_BASE}/stats`),
                    axios.get(`${API_BASE}/predict`),
                    axios.get(`${API_BASE}/alerts`)
                ]);
                // Handle wrapped response format: {success: true, data: [...]}
                const historyData = historyRes.data?.data || historyRes.data || [];
                const statsData = statsRes.data?.data || statsRes.data || {};
                const predictData = predictRes.data?.data || predictRes.data || null;
                const alertsData = alertsRes.data?.data || alertsRes.data || [];

                setData(Array.isArray(historyData) ? historyData.slice(-100) : []);
                setStats(statsData);
                setPrediction(predictData);
                setAlerts(Array.isArray(alertsData) ? alertsData : []);
                setLastUpdate(new Date().toLocaleTimeString());
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const getSystemStatus = () => {
        if (alerts.length === 0) return { status: 'SAFE', color: 'emerald-400' };
        if (alerts.some(a => a.details?.includes('Storm') || a.details?.includes('Critical'))) {
            return { status: 'DANGER', color: 'red-400' };
        }
        return { status: 'WARNING', color: 'orange-400' };
    };

    const systemStatus = getSystemStatus();

    if (loading) return (
        <div className="flex items-center justify-center h-full min-h-[60vh]">
            <div className="text-center space-y-4">
                <div className="relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 border-4 border-cyan-500/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-4 border-transparent border-t-purple-400 rounded-full animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
                </div>
                <p className="text-cyan-400 text-lg font-medium tracking-widest animate-pulse">
                    LOADING MODULES...
                </p>
                <p className="text-gray-500 text-sm">Connecting to AI Engine</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Climate <span className="text-gradient">Dashboard</span>
                    </h1>
                    <p className="text-gray-400 mt-1">Real-time weather monitoring & AI predictions</p>
                </div>
                <div className="text-right">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Live Data
                    </div>
                    {lastUpdate && (
                        <p className="text-xs text-gray-500 mt-1">Updated: {lastUpdate}</p>
                    )}
                </div>
            </div>

            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
                <StatCard
                    title="Peak Temperature"
                    value={stats.maxTemp || '--'}
                    unit="°C"
                    icon="🌡️"
                    color="neon-purple"
                    trend="up"
                    trendValue="+2.3° from avg"
                />
                <StatCard
                    title="Average Wind"
                    value={stats.avgWind || '--'}
                    unit="km/h"
                    icon="💨"
                    color="neon-blue"
                />
                <StatCard
                    title="AI Prediction"
                    value={prediction?.predicted_temperature?.toFixed(1) || '--'}
                    unit="°C"
                    icon="🤖"
                    color="pink-500"
                    trend={prediction?.predicted_temperature > 30 ? 'up' : 'down'}
                    trendValue="Next 24h"
                />
                <StatCard
                    title="Data Points"
                    value={stats.totalRecords || '--'}
                    unit="records"
                    icon="💾"
                    color="emerald-400"
                />
                <StatCard
                    title="System Status"
                    value={systemStatus.status}
                    unit=""
                    icon="🛡️"
                    color={systemStatus.color}
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Temperature Chart */}
                <div className="glass-panel p-6 lg:col-span-2 hover-lift">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-lg font-semibold text-white">Temperature Anomaly Detection</h2>
                            <p className="text-xs text-gray-500 mt-1">Real-time temperature monitoring with threshold alerts</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                                <span className="text-xs text-gray-400">Temperature</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/50 border border-red-500"></span>
                                <span className="text-xs text-gray-400">Threshold 30°C</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.4} />
                                        <stop offset="50%" stopColor="#bc13fe" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#bc13fe" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="lineGlow" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#00f3ff" />
                                        <stop offset="50%" stopColor="#bc13fe" />
                                        <stop offset="100%" stopColor="#ff2d92" />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="timestamp"
                                    tick={false}
                                    stroke="rgba(255,255,255,0.2)"
                                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                />
                                <YAxis
                                    stroke="rgba(255,255,255,0.2)"
                                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                    tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(17, 25, 40, 0.95)',
                                        borderColor: 'rgba(188, 19, 254, 0.3)',
                                        borderRadius: '12px',
                                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                                    }}
                                    labelStyle={{ color: '#9ca3af' }}
                                    itemStyle={{ color: '#bc13fe' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="temperature"
                                    stroke="#bc13fe"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorTemp)"
                                    dot={false}
                                    activeDot={{ r: 6, fill: '#bc13fe', stroke: '#fff', strokeWidth: 2 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Wind Speed Chart */}
                    <div className="glass-panel p-6 hover-lift">
                        <h2 className="text-lg font-semibold text-white mb-1">Wind Velocity</h2>
                        <p className="text-xs text-gray-500 mb-4">Storm threshold: 40 km/h</p>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.slice(-50)}>
                                    <defs>
                                        <linearGradient id="windGradient" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#00f3ff" />
                                            <stop offset="100%" stopColor="#0099cc" />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="timestamp" tick={false} stroke="rgba(255,255,255,0.1)" />
                                    <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'rgba(17, 25, 40, 0.95)',
                                            border: '1px solid rgba(0, 243, 255, 0.3)',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="wind_speed"
                                        stroke="url(#windGradient)"
                                        strokeWidth={2.5}
                                        dot={false}
                                        activeDot={{ r: 4, fill: '#00f3ff' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Active Alerts */}
                    <div className={`
                        glass-panel p-6 overflow-hidden relative
                        ${alerts.length > 0 ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-emerald-500'}
                    `}>
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="text-5xl">{alerts.length > 0 ? '⚠️' : '✅'}</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white mb-4">Active Alerts</h2>
                        <div className="space-y-3 max-h-32 overflow-y-auto custom-scrollbar">
                            {alerts.length === 0 ? (
                                <div className="flex items-center gap-3 text-sm text-emerald-400 bg-emerald-500/10 p-3 rounded-lg">
                                    <span>✓</span>
                                    <span>All systems nominal</span>
                                </div>
                            ) : (
                                alerts.slice(0, 3).map((alert, idx) => (
                                    <div key={idx} className="flex items-center gap-3 text-sm text-gray-300 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                                        <span className="text-red-400 animate-pulse">●</span>
                                        <span className="flex-1 truncate">{alert.details}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Pressure Chart */}
            <div className="glass-panel p-6 hover-lift">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-lg font-semibold text-white">Atmospheric Pressure</h2>
                        <p className="text-xs text-gray-500 mt-1">Low pressure (&lt;1000 hPa) indicates storm risk</p>
                    </div>
                </div>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={data.slice(-80)}>
                            <defs>
                                <linearGradient id="pressureGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#39ff14" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#39ff14" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="timestamp" tick={false} stroke="rgba(255,255,255,0.1)" />
                            <YAxis
                                stroke="rgba(255,255,255,0.1)"
                                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                                domain={['dataMin - 5', 'dataMax + 5']}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(17, 25, 40, 0.95)',
                                    border: '1px solid rgba(57, 255, 20, 0.3)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="pressure"
                                fill="url(#pressureGradient)"
                                stroke="#39ff14"
                                strokeWidth={2}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
