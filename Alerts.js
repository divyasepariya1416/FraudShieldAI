import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000';
const SEV_COLOR = { CRITICAL:'#ff4d6d', HIGH:'#ff8c42', MEDIUM:'#ffb800', LOW:'#00ff9d' };
const ACTION_ICON = { AUTO_BLOCK:'🚫', FREEZE:'❄️', REVIEW:'👁️', ALLOW:'✅' };

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');

  const load = async () => {
    try {
      const r = await axios.get(`${API}/api/alerts`);
      setAlerts(r.data.alerts);
    } catch {}
  };
  useEffect(() => { load(); const t=setInterval(load,4000); return ()=>clearInterval(t); }, []);

  const closeAlert = async (id, status) => {
    await axios.post(`${API}/api/alerts/${id}/action`, { status, note }).catch(()=>{});
    setSelected(null); setNote(''); load();
  };

  const s = {
    heading: { fontSize:28, fontWeight:700, color:'#fff', marginBottom:4 },
    sub: { fontSize:14, color:'var(--muted)', marginBottom:32 },
    layout: { display:'grid', gridTemplateColumns:'1fr 380px', gap:24 },
    table: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' },
    thead: { background:'var(--bg3)', borderBottom:'1px solid var(--border)' },
    th: { padding:'12px 16px', fontSize:11, color:'var(--muted)', letterSpacing:1,
          textTransform:'uppercase', textAlign:'left', fontWeight:500 },
    tr: (sel) => ({
      borderBottom:'1px solid var(--border)', cursor:'pointer',
      background: sel ? 'rgba(0,212,255,0.05)' : 'transparent',
      transition:'background 0.15s',
    }),
    td: { padding:'12px 16px', fontSize:13 },
    badge: (sev) => ({
      padding:'2px 8px', borderRadius:4, fontSize:11, fontWeight:600,
      background:`${SEV_COLOR[sev]}22`, color:SEV_COLOR[sev], fontFamily:'Space Mono',
    }),
    statusBadge: (st) => ({
      padding:'2px 8px', borderRadius:4, fontSize:11,
      background: st==='OPEN' ? 'rgba(0,212,255,0.15)' : 'rgba(100,116,139,0.2)',
      color: st==='OPEN' ? 'var(--accent)' : 'var(--muted)',
    }),
    detail: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:24 },
    detailTitle: { fontSize:13, color:'var(--muted)', letterSpacing:1, textTransform:'uppercase', marginBottom:16 },
    row: { display:'flex', justifyContent:'space-between', padding:'8px 0',
           borderBottom:'1px solid var(--border)', fontSize:13 },
    key: { color:'var(--muted)' },
    val: { color:'var(--text)', fontFamily:'Space Mono', fontSize:12 },
    textarea: {
      width:'100%', padding:10, background:'var(--bg3)', border:'1px solid var(--border)',
      borderRadius:8, color:'var(--text)', fontSize:13, fontFamily:'DM Sans',
      marginTop:12, resize:'none', outline:'none',
    },
    btn: (color, bg='transparent') => ({
      flex:1, padding:'10px', background:`${color}22`, border:`1px solid ${color}`,
      borderRadius:8, color, fontSize:13, fontWeight:600, cursor:'pointer',
      fontFamily:'DM Sans',
    }),
    emptyState: { textAlign:'center', padding:64, color:'var(--muted)' },
  };

  return (
    <div>
      <div style={s.heading}>Alert Management</div>
      <div style={s.sub}>Investigate and action fraud alerts · Auto-refreshes every 4s</div>
      <div style={s.layout}>
        <div style={s.table}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead style={s.thead}>
              <tr>
                {['Alert ID','Account','Channel','Amount','Score','Severity','Action','Status'].map(h=>(
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr><td colSpan={8} style={{...s.td,...s.emptyState}}>
                  No alerts yet. Run transaction analysis first.
                </td></tr>
              ) : alerts.map((a,i) => (
                <tr key={i} style={s.tr(selected?.alert_id===a.alert_id)}
                    onClick={()=>setSelected(a)}>
                  <td style={{...s.td,color:'var(--accent)',fontFamily:'Space Mono',fontSize:12}}>{a.alert_id}</td>
                  <td style={{...s.td,fontFamily:'Space Mono',fontSize:11}}>{a.transaction.account_id}</td>
                  <td style={s.td}>{a.transaction.channel}</td>
                  <td style={{...s.td,fontFamily:'Space Mono'}}>₹{a.transaction.amount.toLocaleString()}</td>
                  <td style={{...s.td,fontFamily:'Space Mono',fontWeight:700,
                               color:SEV_COLOR[a.risk.severity]}}>{a.risk.risk_score}</td>
                  <td style={s.td}><span style={s.badge(a.risk.severity)}>{a.risk.severity}</span></td>
                  <td style={s.td}>{ACTION_ICON[a.risk.recommended_action]} {a.risk.recommended_action}</td>
                  <td style={s.td}><span style={s.statusBadge(a.status)}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={s.detail}>
          {!selected ? (
            <div style={s.emptyState}>
              <div style={{fontSize:32,marginBottom:8}}>👆</div>
              <div>Click an alert to inspect it</div>
            </div>
          ) : (
            <>
              <div style={s.detailTitle}>Alert Detail</div>
              {[
                ['Alert ID', selected.alert_id],
                ['Account', selected.transaction.account_id],
                ['Beneficiary', selected.transaction.beneficiary_id],
                ['Amount', `₹${selected.transaction.amount.toLocaleString()}`],
                ['Channel', selected.transaction.channel],
                ['Risk Score', selected.risk.risk_score],
                ['Severity', selected.risk.severity],
                ['I4C Hit', selected.i4c_check.account_in_i4c_blacklist ? '⚠️ YES' : '✅ NO'],
                ['Mule Detected', selected.mule_detection.is_known_mule_account ? '🔴 YES' : '✅ NO'],
                ['XGBoost Prob', `${(selected.ai_detection.xgboost_fraud_prob*100).toFixed(1)}%`],
              ].map(([k,v])=>(
                <div key={k} style={s.row}>
                  <span style={s.key}>{k}</span>
                  <span style={s.val}>{v}</span>
                </div>
              ))}
              <div style={{marginTop:16,fontSize:12,color:'var(--muted)',marginBottom:6}}>AI Reasons:</div>
              {selected.reasons.slice(0,3).map((r,i)=>(
                <div key={i} style={{fontSize:12,color:'var(--text)',padding:'4px 0'}}>{r}</div>
              ))}
              {selected.status === 'OPEN' && (
                <>
                  <textarea style={s.textarea} rows={2} placeholder="Investigator note..."
                    value={note} onChange={e=>setNote(e.target.value)} />
                  <div style={{display:'flex',gap:8,marginTop:12}}>
                    <button style={s.btn('var(--critical)')} onClick={()=>closeAlert(selected.alert_id,'BLOCKED')}>
                      🚫 Block
                    </button>
                    <button style={s.btn('var(--warn)')} onClick={()=>closeAlert(selected.alert_id,'REVIEWED')}>
                      👁️ Reviewed
                    </button>
                    <button style={s.btn('var(--accent3)')} onClick={()=>closeAlert(selected.alert_id,'CLEARED')}>
                      ✅ Clear
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}