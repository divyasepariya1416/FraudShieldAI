import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000';
const SEV_COLOR = { CRITICAL:'#ff4d6d', HIGH:'#ff8c42', MEDIUM:'#ffb800', LOW:'#00ff9d' };

export default function Analyzer({ onResult }) {
  const [form, setForm]     = useState({
    account_id:'', amount:'', channel:'UPI', beneficiary_id:'', device_id:'', location:''
  });
  const [demos, setDemos]   = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  useEffect(() => {
    axios.get(`${API}/api/demo-transactions`).then(r => setDemos(r.data)).catch(()=>{});
  }, []);

  const loadDemo = (d) => setForm(d.data);

  const submit = async () => {
    if (!form.account_id || !form.amount || !form.beneficiary_id) {
      setError('Please fill Account ID, Amount and Beneficiary ID'); return;
    }
    setError(''); setLoading(true);
    try {
      const res = await axios.post(`${API}/api/analyze`, {
        ...form, amount: parseFloat(form.amount)
      });
      setResult(res.data);
      onResult(res.data);
    } catch(e) {
      setError('Backend not running. Start it with: uvicorn main:app --reload');
    }
    setLoading(false);
  };

  const s = {
    heading: { fontSize:28, fontWeight:700, color:'#fff', marginBottom:4 },
    sub: { fontSize:14, color:'var(--muted)', marginBottom:32 },
    layout: { display:'grid', gridTemplateColumns:'400px 1fr', gap:24 },
    panel: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:24 },
    panelTitle: { fontSize:13, color:'var(--muted)', letterSpacing:1, textTransform:'uppercase', marginBottom:20 },
    label: { fontSize:12, color:'var(--muted)', marginBottom:6, display:'block', letterSpacing:0.5 },
    input: {
      width:'100%', padding:'10px 14px', background:'var(--bg3)', border:'1px solid var(--border)',
      borderRadius:8, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'DM Sans',
      marginBottom:16,
    },
    select: {
      width:'100%', padding:'10px 14px', background:'var(--bg3)', border:'1px solid var(--border)',
      borderRadius:8, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'DM Sans',
      marginBottom:16, cursor:'pointer',
    },
    btn: (color='var(--accent)') => ({
      width:'100%', padding:'12px', background: `${color}22`, border:`1px solid ${color}`,
      borderRadius:8, color, fontSize:15, fontWeight:600, cursor:'pointer',
      fontFamily:'DM Sans', transition:'all 0.2s',
    }),
    demoBtn: {
      width:'100%', textAlign:'left', padding:'10px 12px', background:'transparent',
      border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontSize:13,
      cursor:'pointer', marginBottom:8, fontFamily:'DM Sans', transition:'all 0.15s',
    },
    error: { color:'var(--critical)', fontSize:13, marginBottom:12, padding:'8px 12px',
             background:'rgba(255,77,109,0.1)', borderRadius:6 },
    riskNum: (sev) => ({
      fontSize:72, fontWeight:700, fontFamily:'Space Mono',
      color: SEV_COLOR[sev] || '#fff', lineHeight:1,
    }),
    badge: (sev) => ({
      display:'inline-block', padding:'4px 14px', borderRadius:4, fontSize:12, fontWeight:700,
      background:`${SEV_COLOR[sev]}22`, color: SEV_COLOR[sev], fontFamily:'Space Mono', marginTop:8,
    }),
    actionBox: (sev) => ({
      marginTop:20, padding:16, borderRadius:10,
      background:`${SEV_COLOR[sev]}12`, border:`1px solid ${SEV_COLOR[sev]}44`,
    }),
    actionLabel: { fontSize:11, color:'var(--muted)', letterSpacing:1, textTransform:'uppercase' },
    actionText:  (sev) => ({ fontSize:22, fontWeight:700, color:SEV_COLOR[sev], marginTop:4 }),
    featGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:16 },
    featItem: { background:'var(--bg3)', borderRadius:8, padding:10 },
    featKey:  { fontSize:11, color:'var(--muted)', letterSpacing:0.5 },
    featVal:  { fontSize:16, fontWeight:600, fontFamily:'Space Mono', color:'var(--accent)', marginTop:2 },
    reasonList: { marginTop:16 },
    reasonItem: { padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:13, color:'var(--text)' },
    stepRow: { display:'flex', gap:10, marginBottom:12, alignItems:'flex-start' },
    stepNum: { width:28, height:28, borderRadius:'50%', background:'var(--bg3)',
               border:'1px solid var(--accent)', color:'var(--accent)', fontSize:12,
               display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Space Mono', flexShrink:0 },
    stepContent: { flex:1 },
    stepLabel: { fontSize:12, color:'var(--muted)', letterSpacing:0.5 },
    stepVal: (color='var(--text)') => ({ fontSize:14, fontWeight:600, color, marginTop:2 }),
  };

  return (
    <div>
      <div style={s.heading}>Transaction Analyzer</div>
      <div style={s.sub}>Submit a transaction to run full AI fraud detection pipeline</div>

      <div style={s.layout}>
        {/* LEFT: Input */}
        <div>
          <div style={s.panel}>
            <div style={s.panelTitle}>⚡ Quick Demo Scenarios</div>
            {demos.map((d,i)=>(
              <button key={i} style={s.demoBtn} onClick={()=>loadDemo(d)}>{d.label}</button>
            ))}
          </div>

          <div style={{...s.panel, marginTop:16}}>
            <div style={s.panelTitle}>Transaction Details</div>
            {error && <div style={s.error}>{error}</div>}
            <label style={s.label}>Account ID</label>
            <input style={s.input} placeholder="e.g. ACC_9821" value={form.account_id}
              onChange={e=>setForm({...form,account_id:e.target.value})} />
            <label style={s.label}>Amount (₹)</label>
            <input style={s.input} type="number" placeholder="e.g. 95000" value={form.amount}
              onChange={e=>setForm({...form,amount:e.target.value})} />
            <label style={s.label}>Channel</label>
            <select style={s.select} value={form.channel}
              onChange={e=>setForm({...form,channel:e.target.value})}>
              {['UPI','NEFT','RTGS','IMPS','ATM'].map(c=><option key={c}>{c}</option>)}
            </select>
            <label style={s.label}>Beneficiary ID</label>
            <input style={s.input} placeholder="e.g. BEN_3310" value={form.beneficiary_id}
              onChange={e=>setForm({...form,beneficiary_id:e.target.value})} />
            <label style={s.label}>Device ID</label>
            <input style={s.input} placeholder="e.g. DEV_X991" value={form.device_id}
              onChange={e=>setForm({...form,device_id:e.target.value})} />
            <label style={s.label}>Location</label>
            <input style={s.input} placeholder="e.g. Mumbai" value={form.location}
              onChange={e=>setForm({...form,location:e.target.value})} />
            <button style={s.btn()} onClick={submit} disabled={loading}>
              {loading ? '⏳ Analyzing...' : '🔍 Analyze Transaction'}
            </button>
          </div>
        </div>

        {/* RIGHT: Results */}
        <div>
          {!result ? (
            <div style={{...s.panel, textAlign:'center', padding:64}}>
              <div style={{fontSize:48,marginBottom:16}}>🛡️</div>
              <div style={{fontSize:18,fontWeight:600,color:'#fff',marginBottom:8}}>FraudShield AI Ready</div>
              <div style={{color:'var(--muted)',fontSize:14}}>
                Select a demo scenario or enter transaction details, then click Analyze.
              </div>
            </div>
          ) : (
            <div style={{animation:'slideIn 0.4s ease'}}>
              {/* Risk Score */}
              <div style={{...s.panel, textAlign:'center', marginBottom:16}}>
                <div style={{fontSize:12,color:'var(--muted)',letterSpacing:2,textTransform:'uppercase',marginBottom:8}}>
                  Risk Score · {result.alert_id}
                </div>
                <div style={s.riskNum(result.risk.severity)}>{result.risk.risk_score}</div>
                <div style={{color:'var(--muted)',fontSize:12,marginTop:4}}>out of 100</div>
                <div style={s.badge(result.risk.severity)}>{result.risk.severity}</div>
                <div style={s.actionBox(result.risk.severity)}>
                  <div style={s.actionLabel}>Recommended Action</div>
                  <div style={s.actionText(result.risk.severity)}>
                    {result.risk.recommended_action === 'AUTO_BLOCK' && '🚫 AUTO BLOCK'}
                    {result.risk.recommended_action === 'FREEZE'    && '❄️ FREEZE ACCOUNT'}
                    {result.risk.recommended_action === 'REVIEW'    && '👁️ MANUAL REVIEW'}
                    {result.risk.recommended_action === 'ALLOW'     && '✅ ALLOW'}
                  </div>
                </div>
              </div>

              {/* Detection Pipeline */}
              <div style={{...s.panel, marginBottom:16}}>
                <div style={s.panelTitle}>Detection Pipeline</div>
                {[
                  ['1', 'Data Ingested', result.transaction.channel + ' · ₹' + result.transaction.amount.toLocaleString(), 'var(--accent)'],
                  ['2', 'Features Extracted', '8 features computed', 'var(--accent)'],
                  ['3', 'Isolation Forest', `Score: ${result.ai_detection.isolation_forest_score}`, 
                        result.ai_detection.isolation_forest_score > 0.6 ? 'var(--critical)' : 'var(--accent3)'],
                  ['4', 'XGBoost Classifier', `Fraud Prob: ${(result.ai_detection.xgboost_fraud_prob*100).toFixed(1)}%`,
                        result.ai_detection.xgboost_fraud_prob > 0.6 ? 'var(--critical)' : 'var(--accent3)'],
                  ['5', 'Mule Detection', result.mule_detection.is_known_mule_account ? '🔴 Mule Account Detected' : '✅ No mule pattern',
                        result.mule_detection.is_known_mule_account ? 'var(--critical)' : 'var(--accent3)'],
                  ['6', 'I4C Blacklist Check', result.i4c_check.account_in_i4c_blacklist ? '⚠️ BLACKLISTED +40pts' : '✅ Clean',
                        result.i4c_check.account_in_i4c_blacklist ? 'var(--critical)' : 'var(--accent3)'],
                  ['7', 'Final Risk Score', `${result.risk.risk_score}/100 → ${result.risk.severity}`,
                        SEV_COLOR[result.risk.severity]],
                ].map(([n,label,val,color])=>(
                  <div key={n} style={s.stepRow}>
                    <div style={s.stepNum}>{n}</div>
                    <div style={s.stepContent}>
                      <div style={s.stepLabel}>{label}</div>
                      <div style={s.stepVal(color)}>{val}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Features */}
              <div style={{...s.panel, marginBottom:16}}>
                <div style={s.panelTitle}>Engineered Features</div>
                <div style={s.featGrid}>
                  {Object.entries(result.features).map(([k,v])=>(
                    <div key={k} style={s.featItem}>
                      <div style={s.featKey}>{k.replace(/_/g,' ').toUpperCase()}</div>
                      <div style={s.featVal}>{typeof v === 'number' ? v : String(v)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Explainable AI Reasons */}
              <div style={s.panel}>
                <div style={s.panelTitle}>🧠 Explainable AI — Reasons</div>
                <div style={s.reasonList}>
                  {result.reasons.map((r,i)=>(
                    <div key={i} style={s.reasonItem}>{r}</div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}