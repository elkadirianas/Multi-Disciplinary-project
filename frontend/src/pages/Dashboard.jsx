import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import StatCard from '../components/StatCard';

const Dashboard = () => {
    const [data, setData] = useState([]);
    const [stats, setStats] = useState({ maxTemp: '-', avgWind: '-', totalRecords: '-' });
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [historyRes, statsRes, predictRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/weather/history'),
                    axios.get('http://localhost:5000/api/weather/stats'),
                    axios.get('http://localhost:5000/api/weather/predict')
                ]);
                setData(historyRes.data);
                setStats(statsRes.data);
                setPrediction(predictRes.data);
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

    if (loading) return (
        <div className="flex items-center justify-center h-full text-neon-blue">
            <div className="animate-pulse text-xl tracking-widest">LOADING MODULES...</div>
        </div>
    );

    return (
        <div>
            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <StatCard title="Peak Temp" value={stats.maxTemp || '--'} unit="°C" icon="🌡️" color="neon-purple" />
                <StatCard title="Avg Wind" value={stats.avgWind || '--'} unit="km/h" icon="💨" color="neon-blue" />
                <StatCard title="AI Forecast" value={prediction?.predicted_temperature?.toFixed(1) || '--'} unit="°C" icon="🤖" color="pink-500" />
                <StatCard title="Records" value={stats.totalRecords || '--'} unit="pts" icon="💾" color="emerald-400" />
                <StatCard title="Status" value="SAFE" unit="" icon="🛡️" color="blue-400" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="glass-panel p-6 lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-semibold text-white">Temperature Anomaly Detection</h2>
                        <div className="flex gap-2">
                            <span className="w-3 h-3 rounded-full bg-neon-purple"></span>
                            <span className="text-xs text-gray-400">Heatwave Threshold</span>
                        </div>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#bc13fe" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="timestamp" tick={false} stroke="#475569" />
                                <YAxis stroke="#475569" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(17, 25, 40, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                                    itemStyle={{ color: '#bc13fe' }}
                                />
                                <Area type="monotone" dataKey="temperature" stroke="#bc13fe" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Secondary Charts & Alerts */}
                <div className="space-y-8">
                    <div className="glass-panel p-6">
                        <h2 className="text-lg font-semibold text-white mb-4">Wind Velocity</h2>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data}>
                                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="timestamp" tick={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none' }} />
                                    <Line type="monotone" dataKey="wind_speed" stroke="#00f3ff" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="glass-panel p-6 border-l-4 border-l-red-500 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="text-6xl">⚠️</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white mb-4">Active Alerts</h2>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-gray-300 bg-white/5 p-3 rounded-lg">
                                <span className="text-red-400">●</span> System monitoring active
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
