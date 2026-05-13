import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert, Waves, RefreshCw, Database, Thermometer, MapPin, BarChart3, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export default function HomeDashboard() {
  const [data, setData] = useState({ totalAnalyzed: 0, highRisk: 0, latestPrediction: 0, latestTemp: 0 });
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [modelReady, setModelReady] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const citiesRes = await axios.get('http://localhost:8000/cities-risk');
      const citiesData = citiesRes.data.data;
      
      const predRes = await axios.get('http://localhost:8000/predict-sea-level');
      const predData = predRes.data.data;

      const totalAnalyzed = citiesData.cities ? citiesData.cities.length : 0;
      const highRisk = citiesData.cities ? citiesData.cities.filter(c => c.risk_level === 'HIGH').length : 0;
      
      let latestPrediction = 0;
      let latestTemp = 0;
      if (predData.predictions && predData.predictions.length > 0) {
        latestPrediction = predData.predictions[predData.predictions.length - 1].predicted_sea_level_rise;
        latestTemp = predData.predictions[predData.predictions.length - 1].temp_anomaly;
        setModelReady(true);
      }

      setData({ totalAnalyzed, highRisk, latestPrediction, latestTemp });
    } catch (e) {
      console.error(e);
      // Usually fails if model not trained yet
      setData({ totalAnalyzed: 0, highRisk: 0, latestPrediction: 0, latestTemp: 0 });
      setModelReady(false);
    } finally {
      setLoading(false);
    }
  };

  const trainModel = async () => {
    setTraining(true);
    try {
      await axios.post('http://localhost:8000/generate');
      fetchData();
    } catch (e) {
      console.error(e);
      alert("Error training model via API.");
    } finally {
      setTraining(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="animate-fade-in">
      
      {/* Top Header / Hero Section */}
      <div className="glass-panel" style={{ padding: '40px', marginBottom: '32px', background: 'linear-gradient(135deg, var(--bg-panel), rgba(6, 182, 212, 0.05))', borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: modelReady ? 'var(--risk-low)' : 'var(--risk-mod)', boxShadow: `0 0 10px ${modelReady ? 'var(--risk-low)' : 'var(--risk-mod)'}` }}></div>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                System Status: {modelReady ? 'Online & Analyzing' : 'Awaiting Model Training'}
              </span>
            </div>
            <h1 className="page-title" style={{ fontSize: '2.5rem' }}>Scientific Command Center</h1>
            <p className="page-subtitle" style={{ margin: 0 }}>Aggregating Greenland and Antarctica ice mass losses against global temperature anomalies to simulate 2050 coastal impacts.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={trainModel} disabled={training}>
              <Database size={20} className={training ? "spin" : ""} /> 
              {training ? "Executing Spark Job..." : "Compile ML Engine"}
            </button>
            <button className="btn" onClick={fetchData} disabled={loading}>
              <RefreshCw size={20} className={loading ? "spin" : ""} /> Refresh
            </button>
          </div>
        </div>
      </div>

      {!modelReady && !loading && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: '1px solid var(--risk-mod)', background: 'var(--risk-mod-bg)', color: 'var(--text-main)', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <Database size={28} color="var(--risk-mod)" />
          <div>
            <h4 style={{ fontSize: '1.1rem', margin: '0 0 4px' }}>Machine Learning Model Required</h4>
            <p style={{ margin: 0, opacity: 0.9 }}>The Scikit-Learn linear regression engine is currently offline. Please click <strong>"Compile ML Engine"</strong> to generate the predictive weights pipeline.</p>
          </div>
        </div>
      )}

      {/* Project Overview Section */}
      <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Overview</h2>
      <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '16px', color: 'var(--text-main)' }}>About CryoWatch</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '1.05rem', marginBottom: '24px', maxWidth: '1000px' }}>
          CryoWatch is an advanced scientific monitoring system designed to correlate glacial ice mass loss in Greenland and Antarctica with global temperature anomalies. By leveraging a Scikit-Learn machine learning pipeline, it predicts future sea-level rise and overlays these projections onto a global map of highly vulnerable coastal cities to assess critical risk levels through 2050.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <Activity color="var(--accent-cyan)" size={24} style={{ marginBottom: '12px' }} />
            <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>Big Data Aggregation</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>Simulating real-time ingestion from climate databases to track severe temperature anomaly shifts.</p>
          </div>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <Database color="var(--accent-blue)" size={24} style={{ marginBottom: '12px' }} />
            <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>Predictive ML Engine</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>Utilizing linear regression vectors to project cumulative sea-level rise from mass displacements.</p>
          </div>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <ShieldAlert color="var(--risk-high)" size={24} style={{ marginBottom: '12px' }} />
            <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>Threat Assessment</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>Dynamically calculating critical threat thresholds for major coastal metropolitan economies.</p>
          </div>
        </div>
      </div>

      {/* Real-time Global Metrics Grid */}
      <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Key Risk Metrics</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        <div className="glass-panel" style={{ padding: '32px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>Tracked Infrastructure</span>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: '1' }}>
                {loading ? '...' : data.totalAnalyzed}
              </div>
            </div>
            <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '16px' }}>
              <MapPin size={28} color="var(--accent-blue)" />
            </div>
          </div>
          <p style={{ margin: '16px 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Cities analyzed in the geographical pipeline.</p>
        </div>

        <div className="glass-panel" style={{ padding: '32px', position: 'relative', borderBottom: '4px solid var(--risk-high)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ color: 'var(--risk-high)', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>Critical Threat Zones</span>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--risk-high)', lineHeight: '1' }}>
                {loading ? '...' : data.highRisk}
              </div>
            </div>
            <div style={{ padding: '12px', background: 'var(--risk-high-bg)', borderRadius: '16px' }}>
              <ShieldAlert size={28} color="var(--risk-high)" />
            </div>
          </div>
          <p style={{ margin: '16px 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Cities scoring &gt;90 on the risk assessment index.</p>
        </div>

        <div className="glass-panel" style={{ padding: '32px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>2050 Sea Level Delta</span>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--accent-cyan)', lineHeight: '1' }}>
                {loading ? '...' : `+${(data.latestPrediction / 10).toFixed(1)}`}
                <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)', marginLeft: '4px' }}>cm</span>
              </div>
            </div>
            <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '16px' }}>
              <Waves size={28} color="var(--accent-cyan)" />
            </div>
          </div>
          <p style={{ margin: '16px 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Based on linear regression of cumulative ice loss.</p>
        </div>

      </div>

      {modelReady && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', gap: '24px', alignItems: 'center' }}>
             <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(251, 191, 36, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Thermometer color="var(--risk-mod)" size={32} />
             </div>
             <div>
               <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>Climate Anomaly Trajectory</h3>
               <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: '1.5' }}>
                 The model forecasts a **{data.latestTemp.toFixed(2)}°C** global temperature increase baseline by 2050, accelerating glacial mass displacement.
               </p>
             </div>
          </div>
          
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', gap: '24px', alignItems: 'center' }}>
             <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--risk-low-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <CheckCircle2 color="var(--risk-low)" size={32} />
             </div>
             <div>
               <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>ML Integrations Active</h3>
               <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: '1.5' }}>
                 The `sea_level_model.pkl` weights are structurally sound and feeding live geographical risk computations to the CartoDB topology layers.
               </p>
             </div>
          </div>
        </div>
      )}
      
    </div>
  );
}
