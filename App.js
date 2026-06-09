import React, { useState } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Analyzer from './pages/Analyzer';
import Alerts from './pages/Alerts';
import NetworkGraph from './pages/NetworkGraph';

const NAV = [
  { id: 'dashboard', label: '⬡ Dashboard',    icon: '📊' },
  { id: 'analyzer',  label: '⬡ Analyzer',      icon: '🔍' },
  { id: 'alerts',    label: '⬡ Alerts',        icon: '🚨' },
  { id: 'network',   label: '⬡ Network Graph', icon: '🕸️' },
];

export default function App() {
  // ✅ SABHI useState PEHLE
  const [loggedIn, setLoggedIn]     = useState(false);
  const [page, setPage]             = useState('dashboard');
  const [lastResult, setLastResult] = useState(null);

  // ✅ if BAAD MEIN
  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  const s = {
    layout: { display:'flex', minHeight:'100vh' },
    sidebar: {
      width: 220, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', padding: '24px 0',
      position: 'sticky', top: 0, height: '100vh',
    },
    logo: { padding: '0 24px 32px', borderBottom: '1px solid var(--border)' },
    logoTop: { fontSize: 11, letterSpacing: 4, color: 'var(--accent)', fontFamily:'Space Mono', marginBottom: 4 },
    logoMain: { fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: 1 },
    logoSub: { fontSize: 11, color: 'var(--muted)', marginTop: 2 },
    nav: { flex: 1, padding: '24px 12px' },
    navBtn: (active) => ({
      display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px',
      borderRadius: 8, border: 'none', cursor: 'pointer', marginBottom: 4,
      fontFamily: 'DM Sans', fontSize: 14, fontWeight: active ? 600 : 400,
      background: active ? 'rgba(0,212,255,0.12)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--muted)',
      transition: 'all 0.15s',
    }),
    live: {
      margin: '0 16px', padding: '8px 12px', borderRadius: 8,
      background: 'rgba(0,255,157,0.08)', border: '1px solid rgba(0,255,157,0.2)',
      display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--accent3)',
    },
    dot: {
      width: 8, height: 8, borderRadius: '50%', background: 'var(--accent3)',
      animation: 'glow 1.5s ease-in-out infinite',
    },
    main: { flex: 1, padding: 32, overflowY: 'auto' },
  };

  return (
    <div style={s.layout}>
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <div style={s.logoTop}>NEUROSHIELD</div>
          <div style={s.logoMain}>FraudShield AI</div>
          <div style={s.logoSub}>v1.0 · CYBERSHIELD 2026</div>
        </div>
        <nav style={s.nav}>
          {NAV.map(n => (
            <button key={n.id} style={s.navBtn(page===n.id)} onClick={()=>setPage(n.id)}>
              {n.icon} {n.label.replace('⬡ ','')}
            </button>
          ))}
        </nav>
        <div style={s.live}>
          <div style={s.dot}></div>
          <span>Live Detection Active</span>
        </div>
        <div style={{padding:'12px 16px', fontSize:11, color:'var(--muted)', marginTop:8}}>
          Bank of India × IIT Hyderabad<br/>
          <span style={{color:'var(--accent)'}}>Team NeuroShield</span>
        </div>
        <button onClick={()=>setLoggedIn(false)} style={{
          margin:'8px 16px 16px', padding:'8px 12px', borderRadius:8,
          border:'1px solid #ff4d6d', background:'transparent',
          color:'#ff4d6d', cursor:'pointer', fontSize:13, fontFamily:'DM Sans'}}>
          🚪 Logout
        </button>
      </aside>
      <main style={s.main}>
        {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
        {page === 'analyzer'  && <Analyzer onResult={setLastResult} />}
        {page === 'alerts'    && <Alerts />}
        {page === 'network'   && <NetworkGraph lastResult={lastResult} />}
      </main>
    </div>
  );
}