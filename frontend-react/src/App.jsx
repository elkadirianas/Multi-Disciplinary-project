import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import './App.css'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

function App() {
  // --- STATE MANAGEMENT ---
  const [formData, setFormData] = useState({
    temperature: 35,
    humidity: 0.85,
    pressure: 1010
  })

  const [result, setResult] = useState({
    is_extreme: false,
    dl_probability: 0,
    knowledge_analysis: {
      alert_type: "EN ATTENTE",
      description: "Système prêt...",
      reasoning: [],
      action: ""
    }
  })

  const [loading, setLoading] = useState(false)
  
  // Fake history for the chart
  const [chartData, setChartData] = useState({
    labels: ['-5h', '-4h', '-3h', '-2h', '-1h', 'Maintenant'],
    datasets: [
      {
        label: 'Température (°C)',
        data: [28, 29, 30, 32, 33, 35],
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
    ],
  })

  // --- API CALL ---
  const handlePredict = async () => {
    setLoading(true)
    try {
      // Connect to your Flask Backend
      const response = await axios.post('http://localhost:5000/predict', formData)
      setResult(response.data)
      
      // Update chart dynamically
      const newHistory = [...chartData.datasets[0].data.slice(1), formData.temperature]
      setChartData({
        ...chartData,
        datasets: [{ ...chartData.datasets[0], data: newHistory }]
      })
    } catch (error) {
      console.error("Erreur Backend:", error)
      alert("Erreur: Le backend est-il lancé sur le port 5000 ?")
    }
    setLoading(false)
  }

  // Run once on load
  useEffect(() => {
    handlePredict()
  }, [])

  return (
    <div className="container">
      <header>
        <h1>🌩️ Dashboard ClimaSafe</h1>
        <p>Architecture Hybride: Deep Learning (LSTM) & Système Expert</p>
      </header>

      <div className="grid">
        {/* LEFT COLUMN: Controls */}
        <div className="card">
          <h2>📊 Paramètres Météo</h2>
          <div className="form-group">
            <label>Température (°C)</label>
            <input 
              type="number" 
              value={formData.temperature} 
              onChange={(e) => setFormData({...formData, temperature: parseFloat(e.target.value)})}
            />
          </div>
          <div className="form-group">
            <label>Humidité (0.0 - 1.0)</label>
            <input 
              type="number" step="0.01"
              value={formData.humidity} 
              onChange={(e) => setFormData({...formData, humidity: parseFloat(e.target.value)})}
            />
          </div>
          <div className="form-group">
            <label>Pression (hPa)</label>
            <input 
              type="number" 
              value={formData.pressure} 
              onChange={(e) => setFormData({...formData, pressure: parseFloat(e.target.value)})}
            />
          </div>
          <button onClick={handlePredict} disabled={loading}>
            {loading ? 'Analyse en cours...' : 'Lancer la Prédiction'}
          </button>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="card">
          <h2>État du Système</h2>
          
          {/* Dynamic Status Box */}
          <div className={`status-box ${result.is_extreme ? 'alert' : 'normal'}`}>
            <h3>{result.knowledge_analysis.alert_type}</h3>
            <p>{result.knowledge_analysis.description}</p>
          </div>

          {/* Logic Explanation (Requirement: Knowledge Engineering) */}
          {result.is_extreme && (
            <div className="reasoning-box">
              <strong>⚠️ Analyse Logique :</strong>
              <ul>
                {result.knowledge_analysis.reasoning.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
              <div className="action-required">
                <strong>Action :</strong> {result.knowledge_analysis.action}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM: Chart */}
      <div className="card chart-container">
        <Line options={{ responsive: true, maintainAspectRatio: false }} data={chartData} />
      </div>
    </div>
  )
}

export default App