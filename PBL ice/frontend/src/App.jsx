import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Waves, Map as MapIcon, ShieldAlert, AlertTriangle, Sun, Moon } from 'lucide-react';
import HomeDashboard from './pages/HomeDashboard';
import SeaLevelPrediction from './pages/SeaLevelPrediction';
import CoastalRiskMap from './pages/CoastalRiskMap';
import HighRiskCities from './pages/HighRiskCities';
import Alerts from './pages/Alerts';

export const ThemeContext = createContext();

const Sidebar = ({ theme, toggleTheme }) => (
  <nav className="sidebar">
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
      <Waves size={36} color="var(--accent-blue)" />
      <span className="page-title" style={{ fontSize: '1.8rem', marginBottom: 0 }}>CryoWatch</span>
    </div>
    
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
      <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
        <LayoutDashboard size={24} /> Dashboard
      </NavLink>
      <NavLink to="/predictions" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
        <Waves size={24} /> Sea Level Model
      </NavLink>
      <NavLink to="/map" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
        <MapIcon size={24} /> Global Risk Map
      </NavLink>
      <NavLink to="/high-risk" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
        <ShieldAlert size={24} /> High Risk Cities
      </NavLink>
      <NavLink to="/alerts" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
        <AlertTriangle size={24} /> Alerts Feed
      </NavLink>
    </div>

    <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)' }}>
      <button 
        onClick={toggleTheme} 
        className="btn" 
        style={{ width: '100%', justifyContent: 'center', padding: '16px' }}
      >
        {theme === 'dark' ? <Sun size={24} color="#f59e0b" /> : <Moon size={24} color="#3b82f6" />}
        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </button>
    </div>
  </nav>
);

function App() {
  const [theme, setTheme] = useState('dark');

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    document.body.className = `${theme}-mode`;
  }, [theme]);

  return (
    <ThemeContext.Provider value={theme}>
      <Router>
        <div className="app-layout">
          {/* Background Video (now pointing to the actual local mp4) */}
          <video autoPlay loop muted playsInline className="video-background">
            <source src="/Ocean_water_moving_202603191633.mp4" type="video/mp4" />
          </video>
          
          <Sidebar theme={theme} toggleTheme={toggleTheme} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomeDashboard />} />
              <Route path="/predictions" element={<SeaLevelPrediction />} />
              <Route path="/map" element={<CoastalRiskMap />} />
              <Route path="/high-risk" element={<HighRiskCities />} />
              <Route path="/alerts" element={<Alerts />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeContext.Provider>
  );
}

export default App;
