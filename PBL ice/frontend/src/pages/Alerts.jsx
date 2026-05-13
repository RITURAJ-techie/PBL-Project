import React, { useState, useEffect } from 'react';
import { AlertCircle, BellRing } from 'lucide-react';
import axios from 'axios';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:8000/alerts')
      .then(res => {
        setAlerts(res.data.data.alerts || []);
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BellRing size={28} /> Automated Alerts Stream
        </h1>
        <p className="page-subtitle">Real-time format triggers matching system requirements.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>Fetching alert data...</div>
        ) : alerts.length === 0 ? (
          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--risk-low)' }}>No urgent alerts found.</div>
        ) : (
          alerts.map((alert, idx) => (
            <div key={idx} className="glass-panel" style={{ 
              padding: '24px', 
              borderLeft: '4px solid var(--risk-high)',
              display: 'flex',
              gap: '20px',
              alignItems: 'flex-start'
            }}>
              <AlertCircle size={32} color="var(--risk-high)" style={{ flexShrink: 0 }} />
              <div>
                <pre style={{ 
                    fontFamily: 'monospace', 
                    fontSize: '1.1rem', 
                    margin: 0, 
                    color: 'white',
                    whiteSpace: 'pre-wrap'
                }}>
                  {alert.message}
                </pre>
                <div style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Generated from backend API</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
