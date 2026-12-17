// ===== 10_map.js =====
// ---------------------------------------------------------------------------
// 10 北大昌平 200 号实测微缩全图
// ---------------------------------------------------------------------------
const MAP_BOUNDS = { x0: -460, x1: 420, z0: -320, z1: 320 };

function makeMiniMap(onMove) {
  const wrap = document.getElementById('map');
  const cv = document.getElementById('mapCanvas');
  const ctx = cv.getContext('2d');
  const posEl = document.getElementById('mapPos');
  const base = document.createElement('canvas');
  const W_SMALL = 248, W_BIG = 440;
  let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
  let expanded = false, userHidden = false, shown = false;
  let clickTimer = 0, hitList = [], hoverLM = null;

  const aspect = (MAP_BOUNDS.z1 - MAP_BOUNDS.z0) / (MAP_BOUNDS.x1 - MAP_BOUNDS.x0);
  const mx = (x) => ox + (x - MAP_BOUNDS.x0) * sc;
  const my = (z) => oy + (z - MAP_BOUNDS.z0) * sc;
  const wx = (px) => MAP_BOUNDS.x0 + (px - ox) / sc;
  const wz = (py) => MAP_BOUNDS.z0 + (py - oy) / sc;

  function layout() {
    wrap.style.width = (expanded ? W_BIG : W_SMALL) + 'px';
    cv.style.height = '0px';
    const cw = Math.max(120, cv.clientWidth || W_SMALL - 12);
    const ch = Math.max(90, Math.round(cw * aspect));
    cv.style.height = ch + 'px';
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cw; H = ch;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sc = Math.min(W / (MAP_BOUNDS.x1 - MAP_BOUNDS.x0), H / (MAP_BOUNDS.z1 - MAP_BOUNDS.z0));
    ox = (W - (MAP_BOUNDS.x1 - MAP_BOUNDS.x0) * sc) / 2;
    oy = (H - (MAP_BOUNDS.z1 - MAP_BOUNDS.z0) * sc) / 2;
    base.width = cv.width; base.height = cv.height;
    drawBase();
  }

  function traceRing(g, pts) {
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(mx(pts[i][0]), my(pts[i][1]));
      else g.lineTo(mx(pts[i][0]), my(pts[i][1]));
    }
    g.closePath();
  }

  function drawBase() {
    const g = base.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#101720'; g.fillRect(0, 0, W, H);

    g.beginPath(); traceRing(g, OSM_CAMPUS);
    g.fillStyle = '#1b2b20'; g.fill();
    g.strokeStyle = 'rgba(218,186,120,.45)'; g.lineWidth = 1; g.stroke();

    for (const P of OSM_PITCHES) {
      g.beginPath(); traceRing(g, P.p);
      g.fillStyle = P.k === 'track' ? '#7b3026' : (P.k === 'soccer' ? '#255c32' : (P.k === 'basketball' ? '#24665a' : '#264b2c'));
      g.fill();
    }

    g.fillStyle = '#1b5a82';
    for (const Wtr of OSM_WATERS) { g.beginPath(); traceRing(g, Wtr.o); g.fill(); }

    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const R of OSM_ROADS) {
      g.strokeStyle = R.w >= 6 ? 'rgba(232,220,194,.34)' : 'rgba(232,220,194,.18)';
      g.lineWidth = Math.max(0.6, R.w * sc * 0.35);
      g.beginPath();
      for (let i = 0; i < R.p.length; i++) {
        if (i === 0) g.moveTo(mx(R.p[i][0]), my(R.p[i][1]));
        else g.lineTo(mx(R.p[i][0]), my(R.p[i][1]));
      }
      g.stroke();
    }

    for (const B of OSM_BUILDINGS) {
      g.beginPath(); traceRing(g, B.o);
      g.fillStyle = B.s === 'red' ? 'rgba(196,104,84,.78)' : (B.s === 'lib' ? 'rgba(238,214,150,.85)' : 'rgba(196,204,214,.55)');
      g.fill();
    }

    hitList = [];
    for (const l of LM) {
      const lx = mx(l.x), ly = my(l.z);
      hitList.push({ l, x: lx, y: ly });
      g.beginPath(); g.arc(lx, ly, l.major ? 3.2 : 2.3, 0, TAU);
      g.fillStyle = l.major ? '#f2cc6c' : '#9cc8e6'; g.fill();
    }
  }

  function update(st) {
    if (!shown) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    const px = mx(st.x), py = my(st.z);
    ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU);
    ctx.fillStyle = 'rgba(246,216,136,.32)'; ctx.fill();
    ctx.beginPath(); ctx.arc(px, py, 2.6, 0, TAU);
    ctx.fillStyle = '#fff3c4'; ctx.fill();
    if (st.active) posEl.textContent = st.active.name.slice(0, 9);
    else posEl.textContent = hoverLM ? hoverLM.name.slice(0, 9) : '200号全园';
  }

  function show(v) {
    shown = !!v && !userHidden;
    wrap.classList.toggle('hidden', !shown);
    document.getElementById('mapShow').classList.toggle('on', !shown);
    if (shown) layout();
  }

  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 14;
    for (const h of hitList) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d < bd) { bd = d; best = h.l; }
    }
    if (best) {
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => onMove(best.x, best.z, best), 120);
    }
  });
  cv.addEventListener('dblclick', (e) => {
    clearTimeout(clickTimer);
    const r = cv.getBoundingClientRect();
    onMove(wx(e.clientX - r.left), wz(e.clientY - r.top), null);
  });
  cv.addEventListener('mousemove', (e) => {
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    hoverLM = null;
    for (const h of hitList) if (Math.hypot(h.x - x, h.y - y) < 12) { hoverLM = h.l; break; }
  });
  document.getElementById('mapSize').addEventListener('click', () => { expanded = !expanded; layout(); });
  document.getElementById('mapHide').addEventListener('click', () => { userHidden = true; show(false); });
  document.getElementById('mapShow').addEventListener('click', () => { userHidden = false; show(true); });
  window.addEventListener('resize', () => { if (shown) layout(); });
  return { show, update };
}
