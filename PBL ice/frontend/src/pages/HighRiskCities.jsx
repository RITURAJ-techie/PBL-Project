import React, { useState, useEffect } from 'react';
import { Search, Download, RefreshCw } from 'lucide-react';
import axios from 'axios';

export default function HighRiskCities() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/cities-risk');
      if (res.data.data.cities) {
        setCities(res.data.data.cities.sort((a,b) => b.risk_score - a.risk_score));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCities = cities.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const downloadReport = () => {
    if (cities.length === 0) return;
    const header = "Name,Latitude,Longitude,Population,Elevation,Risk_Score,Risk_Level\\n";
    const csv = cities.map(c => `${c.name},${c.lat},${c.lng},${c.population},${c.elevation},${c.risk_score},${c.risk_level}`).join('\\n');
    const blob = new Blob([header + csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'cryowatch_city_report.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="page-title">City Vulnerability Analysis</h1>
          <p className="page-subtitle">Complete global dataset with FastAPI generated risk categorizations.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search cities..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)',
                color: 'white', padding: '10px 12px 10px 40px', borderRadius: '8px',
                outline: 'none', width: '250px'
              }}
            />
          </div>
          <button className="btn" onClick={downloadReport}><Download size={18} /> Export</button>
          <button className="btn btn-primary" onClick={fetchData}><RefreshCw size={18} className={loading ? 'spin' : ''} /> Refresh</button>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading via Axios...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>City</th>
                <th>Location</th>
                <th>Population</th>
                <th>Elevation (m)</th>
                <th>Risk Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCities.map((city, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>{city.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{city.lat.toFixed(2)}, {city.lng.toFixed(2)}</td>
                  <td>{city.population.toLocaleString()}</td>
                  <td>{city.elevation}m</td>
                  <td>{city.risk_score}</td>
                  <td>
                    <span className={`badge ${city.risk_level.toLowerCase()}`}>
                      {city.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredCities.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No cities found matching search "{searchTerm}".</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
