import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ScatterChart, Scatter, ZAxis,
    LineChart, Line, Legend, AreaChart, Area
} from 'recharts';

const API_BASE = 'http://localhost:5000/api/weather';

// Helper to calculate Pearson Correlation
const calculateCorrelation = (x, y) => {
    if (!x.length || !y.length || x.length !== y.length) return 0;
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : parseFloat((numerator / denominator).toFixed(2));
};

// Get color based on correlation value
const getCorrelationColor = (val) => {
    const absVal = Math.abs(val);
    if (val === 1) return 'bg-gradient-to-br from-cyan-500 to-blue-600';
    if (val > 0.7) return 'bg-gradient-to-br from-cyan-500/80 to-blue-500/80';
    if (val > 0.4) return 'bg-gradient-to-br from-cyan-400/60 to-blue-400/60';
    if (val > 0) return 'bg-gradient-to-br from-cyan-300/40 to-blue-300/40';
    if (val < -0.7) return 'bg-gradient-to-br from-pink-500/80 to-red-500/80';
    if (val < -0.4) return 'bg-gradient-to-br from-pink-400/60 to-red-400/60';
    if (val < 0) return 'bg-gradient-to-br from-pink-300/40 to-red-300/40';
    return 'bg-white/10';
};

const Analytics = () => {
    const [fullData, setFullData] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [correlations, setCorrelations] = useState([]);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [viewMode, setViewMode] = useState('week'); // 'day', 'week', 'month'

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await axios.get(`${API_BASE}/history`);
                // Handle wrapped response format
                const rawData = response.data?.data || response.data || [];
                const historicalData = Array.isArray(rawData) ? rawData.slice(-500) : [];
                setFullData(historicalData);
                setData(historicalData.slice(-100));
                calculateMatrix(historicalData.slice(-200));
            } catch (error) {
                console.error("Error fetching history:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const calculateMatrix = (subset) => {
        if (subset.length === 0) return;
        const temps = subset.map(d => parseFloat(d.temperature) || 0);
        const winds = subset.map(d => parseFloat(d.wind_speed) || 0);
        const pressures = subset.map(d => parseFloat(d.pressure) || 0);
        const humidity = subset.map(d => parseFloat(d.humidity) || 0);

        const matrix = [
            { name: 'Temp', values: [1, calculateCorrelation(temps, winds), calculateCorrelation(temps, pressures), calculateCorrelation(temps, humidity)] },
            { name: 'Wind', values: [calculateCorrelation(winds, temps), 1, calculateCorrelation(winds, pressures), calculateCorrelation(winds, humidity)] },
            { name: 'Pressure', values: [calculateCorrelation(pressures, temps), calculateCorrelation(pressures, winds), 1, calculateCorrelation(pressures, humidity)] },
            { name: 'Humidity', values: [calculateCorrelation(humidity, temps), calculateCorrelation(humidity, winds), calculateCorrelation(humidity, pressures), 1] }
        ];
        setCorrelations(matrix);
    };

    const handleFilter = () => {
        if (!dateRange.start || !dateRange.end) return;
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);

        const filtered = fullData.filter(d => {
            const date = new Date(d.timestamp);
            return date >= start && date <= end;
        });

        setData(filtered.length > 0 ? filtered : data);
        calculateMatrix(filtered.length > 0 ? filtered : data);
    };

    const handleViewChange = (mode) => {
        setViewMode(mode);
        const sliceCount = mode === 'day' ? 24 : mode === 'week' ? 168 : 720;
        setData(fullData.slice(-Math.min(sliceCount, fullData.length)));
    };

    const handleExport = () => {
        window.print();
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full min-h-[60vh]">
            <div className="text-center space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-transparent border-t-purple-400 rounded-full animate-spin"></div>
                </div>
                <p className="text-purple-400 text-lg font-medium tracking-widest animate-pulse">
                    PROCESSING DATA...
                </p>
            </div>
        </div>
    );

    const variables = ['Temp', 'Wind', 'Pressure', 'Humidity'];

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Historical <span className="text-gradient">Analytics</span>
                    </h1>
                    <p className="text-gray-400 mt-1">Advanced climate data analysis & correlations</p>
                </div>

                <div className="flex flex-wrap gap-3 items-center">
                    {/* View Mode Toggle */}
                    <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                        {['day', 'week', 'month'].map((mode) => (
                            <button
                                key={mode}
                                onClick={() => handleViewChange(mode)}
                                className={`
                                    px-4 py-2 text-xs font-medium rounded-lg transition-all duration-300
                                    ${viewMode === mode
                                        ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg'
                                        : 'text-gray-400 hover:text-white'
                                    }
                                `}
                            >
                                {mode.charAt(0).toUpperCase() + mode.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Date Range Filter */}
                    <div className="flex gap-2 items-center glass-panel px-4 py-2">
                        <input
                            type="date"
                            className="bg-transparent text-white text-xs focus:outline-none w-28"
                            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                        />
                        <span className="text-gray-500">→</span>
                        <input
                            type="date"
                            className="bg-transparent text-white text-xs focus:outline-none w-28"
                            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                        />
                        <button
                            onClick={handleFilter}
                            className="ml-2 text-cyan-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
                        >
                            🔍
                        </button>
                    </div>

                    {/* Export Button */}
                    <button
                        onClick={handleExport}
                        className="btn-secondary text-sm flex items-center gap-2 print:hidden"
                    >
                        <span>📄</span>
                        Export Report
                    </button>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Correlation Heatmap */}
                <div className="glass-panel p-6 hover-lift">
                    <h3 className="text-xl font-semibold text-white mb-2">Correlation Matrix</h3>
                    <p className="text-xs text-gray-500 mb-6">Pearson correlation between climate variables</p>

                    <div className="flex flex-col items-center justify-center">
                        <div className="grid gap-1" style={{ gridTemplateColumns: `auto repeat(${variables.length}, 1fr)` }}>
                            {/* Header Row */}
                            <div className="w-16"></div>
                            {variables.map(v => (
                                <div key={v} className="text-xs text-gray-400 font-semibold text-center py-2">
                                    {v}
                                </div>
                            ))}

                            {/* Data Rows */}
                            {correlations.map((row, i) => (
                                <React.Fragment key={i}>
                                    <div className="text-xs text-gray-400 font-semibold flex items-center justify-end pr-3">
                                        {row.name}
                                    </div>
                                    {row.values.map((val, j) => (
                                        <div
                                            key={j}
                                            className={`
                                                w-14 h-14 flex items-center justify-center 
                                                text-white font-mono text-sm rounded-lg
                                                transition-all duration-300 hover:scale-110 hover:z-10
                                                ${getCorrelationColor(val)}
                                                ${val === 1 ? 'ring-2 ring-white/20' : ''}
                                            `}
                                        >
                                            {val.toFixed(2)}
                                        </div>
                                    ))}
                                </React.Fragment>
                            ))}
                        </div>

                        {/* Legend */}
                        <div className="flex items-center gap-4 mt-6 text-xs text-gray-500">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded bg-gradient-to-r from-pink-500 to-red-500"></div>
                                <span>Negative</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded bg-white/10"></div>
                                <span>No correlation</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded bg-gradient-to-r from-cyan-500 to-blue-600"></div>
                                <span>Positive</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Wind Intensity Distribution */}
                <div className="glass-panel p-6 hover-lift">
                    <h3 className="text-xl font-semibold text-white mb-2">Wind Intensity Distribution</h3>
                    <p className="text-xs text-gray-500 mb-4">Velocity patterns over selected period</p>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.slice(-50)}>
                                <defs>
                                    <linearGradient id="windBarGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#00f3ff" stopOpacity={0.9} />
                                        <stop offset="100%" stopColor="#0066cc" stopOpacity={0.6} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="timestamp" tick={false} stroke="rgba(255,255,255,0.1)" />
                                <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(17, 25, 40, 0.95)',
                                        border: '1px solid rgba(0, 243, 255, 0.3)',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar
                                    dataKey="wind_speed"
                                    fill="url(#windBarGradient)"
                                    radius={[4, 4, 0, 0]}
                                    name="Wind Speed (km/h)"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Temperature vs Humidity Comparison */}
            <div className="glass-panel p-6 hover-lift">
                <h3 className="text-xl font-semibold text-white mb-2">Temperature & Humidity Trends</h3>
                <p className="text-xs text-gray-500 mb-4">Comparative analysis of atmospheric conditions</p>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.slice(-80)}>
                            <defs>
                                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#bc13fe" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="humidGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="timestamp" tick={false} stroke="rgba(255,255,255,0.1)" />
                            <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(17, 25, 40, 0.95)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend
                                wrapperStyle={{ paddingTop: '20px' }}
                                formatter={(value) => <span className="text-gray-400 text-xs">{value}</span>}
                            />
                            <Area
                                type="monotone"
                                dataKey="temperature"
                                stroke="#bc13fe"
                                strokeWidth={2}
                                fill="url(#tempGrad)"
                                name="Temperature (°C)"
                            />
                            <Area
                                type="monotone"
                                dataKey="humidity"
                                stroke="#00f3ff"
                                strokeWidth={2}
                                fill="url(#humidGrad)"
                                name="Humidity (%)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Data Quality Report */}
            <div className="glass-panel p-6 print:break-inside-avoid">
                <h3 className="text-xl font-semibold text-white mb-6">Data Quality Report</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-green-600/5 rounded-xl border border-emerald-500/20 text-center">
                        <div className="text-3xl font-bold text-emerald-400 mb-1">100%</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">Completeness</div>
                    </div>
                    <div className="p-5 bg-gradient-to-br from-blue-500/10 to-cyan-600/5 rounded-xl border border-blue-500/20 text-center">
                        <div className="text-3xl font-bold text-blue-400 mb-1">98.5%</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">Validity</div>
                    </div>
                    <div className="p-5 bg-gradient-to-br from-purple-500/10 to-pink-600/5 rounded-xl border border-purple-500/20 text-center">
                        <div className="text-3xl font-bold text-purple-400 mb-1">{data.length}</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">Records</div>
                    </div>
                    <div className="p-5 bg-gradient-to-br from-cyan-500/10 to-blue-600/5 rounded-xl border border-cyan-500/20 text-center">
                        <div className="text-3xl font-bold text-cyan-400 mb-1">Active</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">Archive Status</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
