import React, { useState } from 'react';

export default function Auth({ onLogin }) {
  const [mode, setMode]       = useState('signin'); // signin | signup | forgot
  const [step, setStep]       = useState(1);        // 1=form, 2=otp
  const [contact, setContact] = useState('');
  const [name, setName]       = useState('');
  const [otp, setOtp]         = useState(['','','','','','']);
  const [fakeOtp, setFakeOtp] = useState('');
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const isEmail = contact.includes('@');

  const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

  const sendOtp = () => {
    if (!contact) { setError('Email ya phone number bharein'); return; }
    if (mode === 'signup' && !name) { setError('Naam bharein'); return; }
    setError('');
    const code = generateOtp();
    setFakeOtp(code);
    setStep(2);
    setSuccess(`OTP bheja gaya: ${isEmail ? contact : '+91 ' + contact}`);
  };

  const verifyOtp = () => {
    const entered = otp.join('');
    if (entered === fakeOtp) {
      setError('');
      onLogin({ name: name || 'User', contact });
    } else {
      setError('Galat OTP! Sahi OTP: ' + fakeOtp);
    }
  };

  const handleOtpChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx+1}`)?.focus();
    }
  };

  const handleOtpKey = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx-1}`)?.focus();
    }
  };

  const s = {
    page: {
      minHeight: '100vh', background: '#0a0e1a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'sans-serif',
    },
    card: {
      background: '#0f1526', border: '1px solid #1e2d50',
      borderRadius: 16, padding: 40, width: 420,
      boxShadow: '0 0 60px rgba(0,212,255,0.08)',
    },
    logo: { textAlign: 'center', marginBottom: 32 },
    logoTop: { fontSize: 11, color: '#00d4ff', letterSpacing: 4, textTransform: 'uppercase' },
    logoMain: { fontSize: 26, fontWeight: 700, color: '#fff', marginTop: 4 },
    logoSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
    tabs: { display: 'flex', gap: 8, marginBottom: 28 },
    tab: (active) => ({
      flex: 1, padding: '10px', borderRadius: 8, border: 'none', cursor: 'pointer',
      background: active ? 'rgba(0,212,255,0.15)' : 'transparent',
      color: active ? '#00d4ff' : '#64748b', fontSize: 14, fontWeight: active ? 600 : 400,
      border: active ? '1px solid #00d4ff' : '1px solid #1e2d50',
      fontFamily: 'sans-serif', transition: 'all 0.2s',
    }),
    label: { fontSize: 12, color: '#64748b', marginBottom: 6, display: 'block', letterSpacing: 0.5 },
    input: {
      width: '100%', padding: '12px 14px', background: '#151d35',
      border: '1px solid #1e2d50', borderRadius: 8, color: '#e2e8f0',
      fontSize: 14, outline: 'none', marginBottom: 16, fontFamily: 'sans-serif',
      boxSizing: 'border-box',
    },
    btn: (color='#00d4ff') => ({
      width: '100%', padding: '12px', background: `${color}22`,
      border: `1px solid ${color}`, borderRadius: 8, color,
      fontSize: 15, fontWeight: 600, cursor: 'pointer',
      fontFamily: 'sans-serif', marginTop: 4,
    }),
    error: {
      color: '#ff4d6d', fontSize: 13, marginBottom: 12,
      padding: '8px 12px', background: 'rgba(255,77,109,0.1)',
      borderRadius: 6,
    },
    success: {
      color: '#00ff9d', fontSize: 13, marginBottom: 16,
      padding: '10px 12px', background: 'rgba(0,255,157,0.08)',
      border: '1px solid rgba(0,255,157,0.2)', borderRadius: 6,
    },
    otpRow: { display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24 },
    otpBox: {
      width: 52, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 700,
      background: '#151d35', border: '1px solid #1e2d50', borderRadius: 8,
      color: '#00d4ff', outline: 'none', fontFamily: 'monospace',
    },
    link: {
      background: 'none', border: 'none', color: '#00d4ff',
      cursor: 'pointer', fontSize: 13, textDecoration: 'underline',
      fontFamily: 'sans-serif',
    },
    divider: { textAlign: 'center', color: '#64748b', fontSize: 12, margin: '16px 0' },
  };

  return (
    <div style={s.page}>
      <div style={s.card}>

        {/* Logo */}
        <div style={s.logo}>
          <div style={s.logoTop}>NEUROSHIELD</div>
          <div style={s.logoMain}>🛡️ FraudShield AI</div>
          <div style={s.logoSub}>Bank of India × IIT Hyderabad</div>
        </div>

        {/* Mode tabs — only signin/signup */}
        {step === 1 && mode !== 'forgot' && (
          <div style={s.tabs}>
            <button style={s.tab(mode==='signin')} onClick={()=>{setMode('signin');setError('');}}>Sign In</button>
            <button style={s.tab(mode==='signup')} onClick={()=>{setMode('signup');setError('');}}>Sign Up</button>
          </div>
        )}

        {/* Title */}
        <div style={{fontSize:18,fontWeight:600,color:'#fff',marginBottom:20}}>
          {mode==='signin' && step===1 && '👋 Welcome Back'}
          {mode==='signup' && step===1 && '🚀 Create Account'}
          {mode==='forgot' && step===1 && '🔑 Forgot Password'}
          {step===2 && '📱 Enter OTP'}
        </div>

        {/* Errors / Success */}
        {error   && <div style={s.error}>{error}</div>}
        {success && step===2 && <div style={s.success}>✅ {success}</div>}

        {/* STEP 1 — Form */}
        {step === 1 && (
          <>
            {mode === 'signup' && (
              <>
                <label style={s.label}>Full Name</label>
                <input style={s.input} placeholder="Divya Sepriya"
                  value={name} onChange={e=>setName(e.target.value)} />
              </>
            )}

            <label style={s.label}>Email ya Phone Number</label>
            <input style={s.input}
              placeholder={mode==='signup' ? 'email@example.com ya 9876543210' : 'email ya phone'}
              value={contact} onChange={e=>setContact(e.target.value)} />

            <button style={s.btn()} onClick={sendOtp}>
              {mode==='signin' ? '📲 Send OTP to Sign In' :
               mode==='signup' ? '📲 Send OTP to Verify' :
               '📲 Send Reset OTP'}
            </button>

            {mode === 'signin' && (
              <>
                <div style={s.divider}>— or —</div>
                <button style={s.link} onClick={()=>{setMode('forgot');setError('');}}>
                  🔑 Forgot Password?
                </button>
              </>
            )}

            {mode === 'forgot' && (
              <button style={{...s.link, marginTop:12, display:'block'}}
                onClick={()=>{setMode('signin');setError('');}}>
                ← Back to Sign In
              </button>
            )}
          </>
        )}

        {/* STEP 2 — OTP */}
        {step === 2 && (
          <>
            <div style={{fontSize:13,color:'#64748b',marginBottom:20,textAlign:'center'}}>
              6-digit OTP bheja gaya:<br/>
              <span style={{color:'#fff',fontWeight:600}}>
                {isEmail ? contact : '+91 ' + contact}
              </span>
            </div>

            <div style={s.otpRow}>
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  style={s.otpBox}
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(e.target.value, idx)}
                  onKeyDown={e => handleOtpKey(e, idx)}
                />
              ))}
            </div>

            {/* Demo hint */}
            <div style={{textAlign:'center',fontSize:12,color:'#ffb800',
              background:'rgba(255,184,0,0.08)',border:'1px solid rgba(255,184,0,0.2)',
              borderRadius:6,padding:'8px 12px',marginBottom:16}}>
              🔢 Demo OTP: <strong style={{fontFamily:'monospace',fontSize:16}}>{fakeOtp}</strong>
            </div>

            <button style={s.btn('#00ff9d')} onClick={verifyOtp}>
              ✅ Verify OTP & {mode==='signup'?'Create Account':mode==='forgot'?'Reset Password':'Sign In'}
            </button>

            <div style={{textAlign:'center',marginTop:12}}>
              <button style={s.link} onClick={()=>{setStep(1);setOtp(['','','','','','']);setSuccess('');}}>
                ← OTP dobara bhejein
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}