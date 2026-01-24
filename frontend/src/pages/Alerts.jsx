import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Alerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/weather/alerts');
                setAlerts(response.data);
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

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-white">System Alerts Log</h2>
                <span className="text-sm text-gray-400">Real-time Inference Engine</span>
            </div>

            {loading && <div className="text-neon-blue animate-pulse">Scanning data stream...</div>}

            {!loading && alerts.length === 0 && (
                <div className="glass-panel p-8 text-center">
                    <span className="text-4xl">✅</span>
                    <h3 className="text-white mt-4 font-bold">No Active Threats</h3>
                    <p className="text-gray-400">All atmospheric parameters are within safe thresholds.</p>
                </div>
            )}

            {alerts.map((alert, index) => (
                <div key={index} className={`glass-panel p-6 border-l-4 ${alert.type.includes('Heatwave') ? 'border-red-500' : 'border-yellow-500'} flex justify-between items-center animate-pulse-slow`}>
                    <div>
                        <h3 className="text-lg font-bold text-white uppercase tracking-wider">{alert.type}</h3>
                        <p className="text-gray-300 text-sm mt-1">{alert.details}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-gray-500 block">{alert.timestamp}</span>
                        <button className="mt-2 text-xs bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-white transition">Ack</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Alerts;
