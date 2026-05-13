import React, { useState, useEffect, useContext } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { AlertTriangle, MapPin, Users, Waves } from 'lucide-react';
import { ThemeContext } from '../App';

const pulseIcon = new L.divIcon({
  className: 'custom-pulsing-icon',
  html: '<div class="pulsing-marker"></div>',
  iconSize: [10, 10],
  iconAnchor: [5, 5]
});

// Component to auto-fit map bounds to markers
function MapBounds({ cities }) {
  const map = useMap();
  useEffect(() => {
    if (cities.length > 0) {
      const bounds = L.latLngBounds(cities.map(c => [c.lat, c.lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [cities, map]);
  return null;
}

export default function CoastalRiskMap() {
  const theme = useContext(ThemeContext);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // If theme is light, we use OpenStreetMap (colorful).
  // If theme is dark, we use CartoDB Dark.
  const tileUrl = theme === 'light' 
    ? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    : "https://cartodb-basemaps-{s}.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png";

  useEffect(() => {
    axios.get('http://localhost:8000/cities-risk')
      .then(res => {
        const apiCities = res.data.data.cities || [];

        // Check independently if we have MODERATE and LOW risk cities.
        const hasModerate = apiCities.some(c => c.risk_level === 'MODERATE');
        const hasLow = apiCities.some(c => c.risk_level === 'LOW');

        const demoExtraCities = [];
        
        if (!hasModerate) {
          demoExtraCities.push({
            name: 'Lisbon (Sample)',
            lat: 38.7223,
            lng: -9.1393,
            population: 545000,
            elevation: 45,
            risk_score: 72,
            risk_level: 'MODERATE',
          });
        }
        
        if (!hasLow) {
          demoExtraCities.push({
            name: 'Auckland (Sample)',
            lat: -36.8485,
            lng: 174.7633,
            population: 1657000,
            elevation: 35,
            risk_score: 48,
            risk_level: 'LOW',
          });
        }

        setCities([...apiCities, ...demoExtraCities]);
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  const getMarkerColor = (risk) => {
    if (risk === 'MODERATE') return '#f59e0b';
    return '#10b981'; // LOW
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 className="page-title">Advanced Global Vulnerability Map</h1>
        <p className="page-subtitle">Interactive geographical tracking of coastal inundation risk metrics simulated for 2050.</p>
      </div>

      <div className="glass-panel" style={{ padding: '8px', zIndex: 1, position: 'relative' }}>
        {loading ? (
          <div style={{ height: '700px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Processing satellite map topologies...
          </div>
        ) : (
          <MapContainer 
            key={theme} // Force re-render of tiles on theme swap 
            center={[20, 0]} 
            zoom={2} 
            scrollWheelZoom={true} 
            maxZoom={12}
            minZoom={2}
            maxBounds={[[-90, -180], [90, 180]]}
            maxBoundsViscosity={1.0}
            style={{ height: '700px', width: '100%', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--bg-dark)' }}
          >
            <TileLayer url={tileUrl} noWrap={true} />
            <MapBounds cities={cities} />
            
            {cities.map((city, idx) => (
              city.risk_level === 'HIGH' ? (
                <Marker key={idx} position={[city.lat, city.lng]} icon={pulseIcon}>
                  <Popup className="premium-popup">
                    <div style={{ color: 'var(--text-main)', minWidth: '260px', padding: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <AlertTriangle color="var(--risk-high)" size={24} />
                        <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{city.name}</h3>
                      </div>
                      
                      <div style={{ borderBottom: '2px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '12px' }}>
                        <span className="badge high" style={{ display: 'inline-block', width: '100%', textAlign: 'center', boxSizing: 'border-box' }}>CRITICAL RISK DETECTED</span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '12px 0', fontSize: '1.1rem' }}>
                        <Users size={20} color="var(--text-muted)" />
                        <strong>Population:</strong> {city.population.toLocaleString()}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '12px 0', fontSize: '1.1rem' }}>
                        <MapPin size={20} color="var(--text-muted)" />
                        <strong>Elevation:</strong> {city.elevation}m
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '12px 0', fontSize: '1.1rem', color: 'var(--risk-high)' }}>
                        <Waves size={20} />
                        <strong>Index Score:</strong> {city.risk_score}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ) : (
                <CircleMarker
                  key={idx}
                  center={[city.lat, city.lng]}
                  radius={city.risk_level === 'MODERATE' ? 5 : 4}
                  pathOptions={{
                    fillColor: getMarkerColor(city.risk_level),
                    color: getMarkerColor(city.risk_level),
                    weight: 3,
                    fillOpacity: 0.8
                  }}
                >
                  <Popup className="premium-popup">
                    <div style={{ color: 'var(--text-main)', minWidth: '240px', padding: '10px' }}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '1.4rem', fontWeight: 700 }}>{city.name}</h3>
                      <div style={{ marginBottom: '16px' }}>
                        <span className={`badge ${city.risk_level.toLowerCase()}`}>{city.risk_level} RISK</span>
                      </div>
                      <p style={{ margin: '0 0 8px', fontSize: '1.1rem' }}><strong>Population:</strong> {city.population.toLocaleString()}</p>
                      <p style={{ margin: '0 0 8px', fontSize: '1.1rem' }}><strong>Elevation:</strong> {city.elevation}m</p>
                      <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Risk Score:</strong> {city.risk_score}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              )
            ))}
          </MapContainer>
        )}
      </div>

      <div style={{ display: 'flex', gap: '24px', marginTop: '32px', padding: '0 16px', flexWrap: 'wrap', fontSize: '1.1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-panel)', padding: '12px 20px', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
          <div className="pulsing-marker" style={{ width: 12, height: 12 }}></div>
          <span style={{ fontWeight: 600 }}>High Risk (&gt;90) - Critical</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-panel)', padding: '12px 20px', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--risk-mod)' }}></div>
          <span style={{ fontWeight: 600 }}>Moderate Risk (50-90)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-panel)', padding: '12px 20px', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--risk-low)' }}></div>
          <span style={{ fontWeight: 600 }}>Low Risk (&lt;50)</span>
        </div>
      </div>
    </div>
  );
}
