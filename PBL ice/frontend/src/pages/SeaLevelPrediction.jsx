import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { runSeaLevelModel } from '../services/mlModel';

export default function SeaLevelPrediction() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const payload = runSeaLevelModel([2030, 2040, 2050]);
      const combined = [
        ...payload.historical.map(d => ({
          year: d.year,
          historical: d.sea_level_rise,
          predicted: null
        })),
        ...payload.predictions.map(d => ({
          year: d.year,
          historical: null,
          predicted: d.predicted_sea_level_rise
        }))
      ];
      // Connect historical to first prediction point
      if (payload.historical.length > 0 && payload.predictions.length > 0) {
        const lastHist = payload.historical[payload.historical.length - 1];
        const firstPredYear = payload.predictions[0].year;
        const firstPredPoint = combined.find(c => c.year === firstPredYear);
        if (firstPredPoint) firstPredPoint.predicted = lastHist.sea_level_rise;
      }
      setData(combined);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setError(true);
      setLoading(false);
    }
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'rgba(15, 17, 26, 0.95)', border: '1px solid var(--border-subtle)', padding: '12px', borderRadius: '8px' }}>
          <p style={{ margin: '0 0 8px', fontWeight: 600, color: 'white' }}>Year: {label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: 0, color: entry.color }}>
              {entry.name}: {entry.value > 0 ? '+' : ''}{(entry.value / 10).toFixed(2)} cm
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="page-title">ML Sea Level Trajectory</h1>
        <p className="page-subtitle">
          Historical observations fitted with a simple regression-based model and extrapolated to 2030, 2040, and 2050.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '24px', position: 'relative' }}>
        {loading ? (
          <div style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Calculating ML predictions...
          </div>
        ) : error ? (
           <div style={{ height: '500px', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center', color: 'var(--risk-mod)' }}>
             <AlertTriangle size={48} />
             <div style={{ fontSize: '1.2rem'}}>Model Not Found or Not Trained.</div>
             <p style={{ color: 'var(--text-muted)' }}>Please hit "Train ML Engine" on the Global Dashboard first so the system can generate the .pkl file!</p>
           </div>
        ) : (
          <>
            <div style={{ height: '500px', width: '100%', marginTop: '16px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis 
                    dataKey="year" 
                    stroke="var(--text-muted)" 
                    tick={{ fill: 'var(--text-muted)' }}
                    tickMargin={10}
                  />
                  <YAxis 
                    stroke="var(--text-muted)" 
                    tick={{ fill: 'var(--text-muted)' }}
                    tickFormatter={(value) => `${(value / 10).toFixed(0)}cm`}
                    tickMargin={10}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  
                  <ReferenceArea x1={2029} x2={2050} fill="var(--risk-mod)" fillOpacity={0.05} />

                  <Line 
                    type="monotone" 
                    name="Historical Rise"
                    dataKey="historical" 
                    stroke="var(--accent-blue)" 
                    strokeWidth={3}
                    dot={{ fill: 'var(--bg-dark)', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    name="ML Extrapolation"
                    dataKey="predicted" 
                    stroke="var(--risk-mod)" 
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{ fill: 'var(--bg-dark)', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
