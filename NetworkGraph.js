import React, { useEffect, useRef, useState } from 'react';

const NODE_COLORS = {
  source:      '#00d4ff',
  beneficiary: '#ffb800',
  mule_hub:    '#ff4d6d',
  relay:       '#ff8c42',
  destination: '#a855f7',
};
const NODE_LABELS = {
  source:      'SOURCE',
  beneficiary: 'BENEFICIARY',
  mule_hub:    'MULE HUB',
  relay:       'RELAY',
  destination: 'DESTINATION',
};

export default function NetworkGraph({ lastResult }) {
  const canvasRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [positions, setPositions] = useState({});
  const graphData = lastResult?.graph;

  // Layout positions
  useEffect(() => {
    if (!graphData) return;
    const nodes = graphData.nodes;
    const cx = 500, cy = 280;
    const r  = 200;
    const pos = {};
    nodes.forEach((n, i) => {
      if (n.type === 'source') { pos[n.id] = { x: 100, y: cy }; return; }
      if (n.type === 'mule_hub') { pos[n.id] = { x: cx, y: cy }; return; }
      if (n.type === 'destination') { pos[n.id] = { x: 900, y: cy }; return; }
      const angle = (i / nodes.length) * Math.PI - Math.PI / 2;
      pos[n.id] = { x: cx + Math.cos(angle + 0.5) * r * 0.7, y: cy + Math.sin(angle + 0.5) * r };
    });
    setPositions(pos);
  }, [graphData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !graphData || Object.keys(positions).length === 0) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background grid
    ctx.strokeStyle = 'rgba(30,45,80,0.5)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    // Edges with animated glow
    graphData.edges.forEach(edge => {
      const from = positions[edge.from];
      const to   = positions[edge.to];
      if (!from || !to) return;

      // Glow effect
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur  = 8;
      ctx.strokeStyle = 'rgba(255,77,109,0.5)';
      ctx.lineWidth   = 2;
      ctx.setLineDash([8, 4]);

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);

      // Curved edge
      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2 - 30;
      ctx.quadraticCurveTo(mx, my, to.x, to.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // Amount label
      ctx.fillStyle = 'rgba(255,184,0,0.8)';
      ctx.font = '11px Space Mono, monospace';
      ctx.fillText(`₹${Math.round(edge.amount).toLocaleString()}`, mx - 20, my - 6);
    });

    // Arrow heads
    graphData.edges.forEach(edge => {
      const from = positions[edge.from];
      const to   = positions[edge.to];
      if (!from || !to) return;
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const ax = to.x - Math.cos(angle) * 22;
      const ay = to.y - Math.sin(angle) * 22;
      ctx.fillStyle = 'rgba(255,77,109,0.8)';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - 10 * Math.cos(angle - 0.4), ay - 10 * Math.sin(angle - 0.4));
      ctx.lineTo(ax - 10 * Math.cos(angle + 0.4), ay - 10 * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();
    });

    // Nodes
    graphData.nodes.forEach(node => {
      const pos = positions[node.id];
      if (!pos) return;
      const color  = NODE_COLORS[node.type] || '#64748b';
      const isHov  = hovered === node.id;
      const radius = node.type === 'mule_hub' ? 28 : 20;

      // Glow ring
      ctx.shadowColor = color;
      ctx.shadowBlur  = isHov ? 30 : 15;

      // Circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isHov ? color : `${color}44`;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth   = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Risk indicator ring
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius + 6, 0, Math.PI * 2 * node.risk);
      ctx.strokeStyle = `${color}88`;
      ctx.lineWidth   = 3;
      ctx.stroke();

      // Node label
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.id.length > 10 ? node.id.slice(0,10) : node.id, pos.x, pos.y + radius + 18);
      ctx.fillStyle = color;
      ctx.font = '9px Space Mono, monospace';
      ctx.fillText(NODE_LABELS[node.type] || node.type, pos.x, pos.y + radius + 30);
      ctx.textAlign = 'left';
    });
  }, [graphData, positions, hovered]);

  const handleMouseMove = (e) => {
    if (!graphData || Object.keys(positions).length === 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let found = null;
    graphData.nodes.forEach(node => {
      const p = positions[node.id];
      if (!p) return;
      const dist = Math.sqrt((mx-p.x)**2 + (my-p.y)**2);
      if (dist < 28) found = node.id;
    });
    setHovered(found);
  };

  const s = {
    heading: { fontSize:28, fontWeight:700, color:'#fff', marginBottom:4 },
    sub: { fontSize:14, color:'var(--muted)', marginBottom:32 },
    wrapper: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden' },
    header: { padding:'16px 24px', borderBottom:'1px solid var(--border)',
              display:'flex', justifyContent:'space-between', alignItems:'center' },
    title: { fontSize:13, color:'var(--muted)', letterSpacing:1, textTransform:'uppercase' },
    legend: { display:'flex', gap:20, flexWrap:'wrap' },
    legendItem: (color) => ({ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'var(--text)' }),
    dot: (color) => ({ width:10, height:10, borderRadius:'50%', background:color }),
    canvas: { display:'block', cursor: hovered ? 'pointer' : 'crosshair' },
    emptyState: { textAlign:'center', padding:80, color:'var(--muted)' },
    info: { padding:'16px 24px', borderTop:'1px solid var(--border)', fontSize:12, color:'var(--muted)',
            display:'flex', gap:24 },
  };

  return (
    <div>
      <div style={s.heading}>Network Graph</div>
      <div style={s.sub}>Money flow visualization · DiGraph of mule account network</div>

      <div style={s.wrapper}>
        <div style={s.header}>
          <div style={s.title}>🕸️ Fraud Money Flow DiGraph</div>
          <div style={s.legend}>
            {Object.entries(NODE_LABELS).map(([type, label]) => (
              <div key={type} style={s.legendItem(NODE_COLORS[type])}>
                <div style={s.dot(NODE_COLORS[type])}></div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {!graphData ? (
          <div style={s.emptyState}>
            <div style={{fontSize:48,marginBottom:16}}>🕸️</div>
            <div style={{fontSize:16,fontWeight:600,color:'#fff',marginBottom:8}}>No Graph Data Yet</div>
            <div>Run a transaction analysis first to visualize the money flow network.</div>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={1000}
            height={560}
            style={{...s.canvas, width:'100%', height:'auto'}}
            onMouseMove={handleMouseMove}
            onMouseLeave={()=>setHovered(null)}
          />
        )}

        {graphData && (
          <div style={s.info}>
            <span>Nodes: {graphData.nodes.length}</span>
            <span>Edges: {graphData.edges.length}</span>
            <span>Algorithm: NetworkX Centrality + Rule Engine</span>
            <span style={{color:'var(--accent)'}}>
              Hub: {graphData.nodes.find(n=>n.type==='mule_hub')?.id || 'N/A'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}