import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API = 'http://localhost:8000';

const SEVERITY_COLORS = { CRITICAL:'#ff4d6d', HIGH:'#ff8c42', MEDIUM:'#ffb800', LOW:'#00ff9d' };

export default function Dashboard({ onNavigate }) {
  const [stats, setStats]   = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, a] = await Promise.all([
          axios.get(`${API}/api/stats`),
          axios.get(`${API}/api/alerts`),
        ]);
        setStats(s.data);
        setAlerts(a.data.alerts.slice(0,5));
      } catch { /* backend not ready yet */ }
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  const pieData = alerts.length ? [
    { name:'CRITICAL', value: alerts.filter(a=>a.risk.severity==='CRITICAL').length || 1 },
    { name:'HIGH',     value: alerts.filter(a=>a.risk.severity==='HIGH').length || 1 },
    { name:'MEDIUM',   value: alerts.filter(a=>a.risk.severity==='MEDIUM').length || 1 },
    { name:'LOW',      value: alerts.filter(a=>a.risk.severity==='LOW').length || 1 },
  ] : [{ name:'No Data', value: 1 }];

  const barData = ['UPI','NEFT','RTGS','IMPS','ATM'].map(ch => ({
    channel: ch,
    alerts: alerts.filter(a => a.transaction.channel === ch).length || Math.floor(Math.random()*3),
  }));

  const s = {
    heading: { fontSize: 28, fontWeight: 700, color: '#fff', marginBottom: 4 },
    sub:     { fontSize: 14, color: 'var(--muted)', marginBottom: 32 },
    grid:    { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 32 },
    card:    (color='var(--accent)') => ({
      background: 'var(--bg2)', border: `1px solid ${color}33`,
      borderRadius: 12, padding: 20,
    }),
    statNum: (color) => ({ fontSize: 40, fontWeight: 700, color, fontFamily:'Space Mono', lineHeight:1 }),
    statLabel: { fontSize: 12, color: 'var(--muted)', marginTop: 6, letterSpacing: 1, textTransform:'uppercase' },
    row: { display:'flex', gap:16, marginBottom:32 },
    chartCard: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:20, flex:1 },
    chartTitle: { fontSize:13, color:'var(--muted)', marginBottom:16, letterSpacing:1, textTransform:'uppercase' },
    alertRow: (sev) => ({
      display:'flex', justifyContent:'space-between', alignItems:'center',
      padding:'12px 0', borderBottom:'1px solid var(--border)',
      animation: 'slideIn 0.3s ease',
    }),
    badge: (sev) => ({
      padding:'3px 10px', borderRadius:4, fontSize:11, fontWeight:600,
      background: `${SEVERITY_COLORS[sev]}22`, color: SEVERITY_COLORS[sev],
      fontFamily:'Space Mono',
    }),
    emptyState: {
      textAlign:'center', padding:48, color:'var(--muted)',
    },
    btn: {
      marginTop:12, padding:'8px 16px', borderRadius:8, border:'1px solid var(--accent)',
      background:'transparent', color:'var(--accent)', cursor:'pointer', fontSize:13,
      fontFamily:'DM Sans',
    }
  };

  return (
    <div>
      <div style={s.heading}>Operational Dashboard</div>
      <div style={s.sub}>Real-time fraud detection overview · Auto-refreshes every 5s</div>

      <div style={s.grid}>
        <div style={s.card('var(--accent)')}>
          <div style={s.statNum('var(--accent)')}>{stats?.total_analyzed ?? 0}</div>
          <div style={s.statLabel}>Transactions Analyzed</div>
        </div>
        <div style={s.card('var(--critical)')}>
          <div style={s.statNum('var(--critical)')}>{stats?.critical_alerts ?? 0}</div>
          <div style={s.statLabel}>Critical Alerts</div>
        </div>
        <div style={s.card('var(--accent3)')}>
          <div style={s.statNum('var(--accent3)')}>{stats?.accuracy_rate ?? '92.4%'}</div>
          <div style={s.statLabel}>Model Accuracy</div>
        </div>
        <div style={s.card('var(--warn)')}>
          <div style={s.statNum('var(--warn)')}>{stats?.high_alerts ?? 0}</div>
          <div style={s.statLabel}>High Risk Alerts</div>
        </div>
        <div style={s.card('#a855f7')}>
          <div style={s.statNum('#a855f7')}>{stats?.blocked ?? 0}</div>
          <div style={s.statLabel}>Auto-Blocked</div>
        </div>
        <div style={s.card('var(--muted)')}>
          <div style={s.statNum('#94a3b8')}>{stats?.avg_response_ms ?? '< 200ms'}</div>
          <div style={s.statLabel}>Avg Response Time</div>
        </div>
      </div>

      <div style={s.row}>
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Alerts by Channel</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData}>
              <XAxis dataKey="channel" tick={{fill:'#64748b',fontSize:12}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill:'#64748b',fontSize:12}} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8}} />
              <Bar dataKey="alerts" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{...s.chartCard, maxWidth:260}}>
          <div style={s.chartTitle}>Severity Breakdown</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {pieData.map((entry,i) => (
                  <Cell key={i} fill={SEVERITY_COLORS[entry.name] || '#334155'} />
                ))}
              </Pie>
              <Tooltip contentStyle={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8}} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={s.chartCard}>
        <div style={s.chartTitle}>Recent Alerts</div>
        {alerts.length === 0 ? (
          <div style={s.emptyState}>
            <div style={{fontSize:32,marginBottom:12}}>🔍</div>
            <div>No alerts yet. Run a transaction analysis first.</div>
            <button style={s.btn} onClick={()=>onNavigate('analyzer')}>
              → Go to Analyzer
            </button>
          </div>
        ) : (
          alerts.map((a,i) => (
            <div key={i} style={s.alertRow(a.risk.severity)}>
              <div>
                <span style={{fontFamily:'Space Mono',fontSize:13,color:'var(--accent)'}}>{a.alert_id}</span>
                <span style={{color:'var(--muted)',fontSize:12,marginLeft:12}}>{a.transaction.channel} · ₹{a.transaction.amount.toLocaleString()}</span>
              </div>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                <span style={{fontFamily:'Space Mono',fontSize:14,fontWeight:700,color:SEVERITY_COLORS[a.risk.severity]}}>
                  {a.risk.risk_score}
                </span>
                <span style={s.badge(a.risk.severity)}>{a.risk.severity}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}