// ===== 10_map.js =====
// ---------------------------------------------------------------------------
// 10 燕园实测微缩全图：直接渲染真实 OpenStreetMap 校界、13片水系、
//    11片运动场/草坪、455条路网与全部 230 栋建筑真实平面轮廓！
// ---------------------------------------------------------------------------
const MAP_BOUNDS = { x0: -475, x1: 545, z0: -515, z1: 930 };

function makeMiniMap(onMove) {
  const wrap = document.getElementById('map');
  const cv = document.getElementById('mapCanvas');
  const ctx = cv.getContext('2d');
  const posEl = document.getElementById('mapPos');
  const base = document.createElement('canvas');
  const W_SMALL = 242, W_BIG = 436;
  let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
  let expanded = false, userHidden = false, shown = false, mapTab = 'scenic', mapEra = 'modern';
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
    document.body.style.setProperty('--mh', Math.round(wrap.offsetHeight) + 'px');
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
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#131922'); grd.addColorStop(1, '#0b1017');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);

    // 1. 真实北大校界绿地
    g.beginPath(); traceRing(g, OSM_CAMPUS);
    g.fillStyle = '#1b2b20'; g.fill();

    // 2. 真实运动场、球场与静园草坪
    for (const P of OSM_PITCHES) {
      g.beginPath(); traceRing(g, P.p);
      g.fillStyle = P.k === 'lawn' ? '#264b2c' : (P.k === 'track' ? '#7b3026' : (P.k === 'soccer' ? '#255c32' : (P.k === 'tennis' ? '#235147' : '#6e3b2f')));
      g.fill();
    }

    // 3. 真实 13 片水系（未名湖含湖心岛曲线、荷花池、红湖、勺海、镜春、朗润、鸣鹤）
    g.fillStyle = '#1a4c6e';
    for (const Wtr of OSM_WATERS) {
      g.beginPath(); traceRing(g, Wtr.o);
      for (const h of Wtr.h) traceRing(g, h);
      g.fill('evenodd');
    }

    // 4. 真实 455 条校园道路与小径
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const R of OSM_ROADS) {
      g.strokeStyle = R.w >= 6 ? 'rgba(232,220,194,.32)' : 'rgba(232,220,194,.16)';
      g.lineWidth = Math.max(0.6, R.w * sc * 0.35);
      g.beginPath();
      for (let i = 0; i < R.p.length; i++) {
        if (i === 0) g.moveTo(mx(R.p[i][0]), my(R.p[i][1]));
        else g.lineTo(mx(R.p[i][0]), my(R.p[i][1]));
      }
      g.stroke();
    }

    // 5. 全部实测建筑真实轮廓（按年代过滤现代新建楼宇；燕南园区分红机瓦洋楼与青砖灰瓦中式名居）+ S 级手工精雕标志建筑金色轮廓补齐
    const ynRedSet = new Set(['52号楼', '54号楼', '60号楼', '65号楼', '66号楼']);
    const modernNameRe = /家园食堂|新太阳|理科教学楼|第二教学楼|英杰|光华管理学院2号楼|光华管理学院$|凯原楼|陈明楼|政府管理学院|经济学院|人文学苑|历史学系|中国语言文学系|哲学系|生命科学学院|吕志和|微纳电子|环境科学|王克桢|方李邦琴|新闻与传播|教育学院|外国语学院|五四体育中心|科维理|廖凯原|农园|北京大学校医院/;
    for (const B of OSM_BUILDINGS) {
      if (mapEra === '90s') {
        let sx = 0, sz = 0;
        for (const p of B.o) { sx += p[0]; sz += p[1]; }
        const cx = sx / B.o.length, cz = sz / B.o.length;
        const isModOnly = modernNameRe.test(B.n || '') || (cx > 265 && cz < 65 && cz > -390 && B.s === 'mod');
        if (isModOnly) continue;
      }
      g.beginPath(); traceRing(g, B.o);
      for (const h of B.h) traceRing(g, h);
      if (B.s === 'yn') {
        g.fillStyle = ynRedSet.has(B.n) ? 'rgba(202,108,84,.84)' : 'rgba(154,166,174,.78)';
      } else {
        g.fillStyle = B.s === 'cn' ? 'rgba(182,118,92,.64)' : (B.s === 'lib' ? 'rgba(232,208,148,.82)' : 'rgba(196,204,214,.46)');
      }
      g.fill('evenodd');
    }
    const heroRects = [
      [-431, -6, 6, 24, 'rgba(218,154,96,.88)'],     // 西校门
      [-286, -33, 28, 70, 'rgba(232,184,112,.86)'],  // 办公楼（贝公楼）及南北配翼
      [4, 263, 18, 98, 'rgba(222,198,138,.78)'],     // 图书馆西楼脊楼
      [-40, 262, 44, 14, 'rgba(222,198,138,.78)'],   // 图书馆西楼北翼
      [-40, 302, 44, 23, 'rgba(222,198,138,.78)'],   // 图书馆西楼中翼
      [-40, 348, 44, 16, 'rgba(222,198,138,.78)'],   // 图书馆西楼南翼
      [17, -9, 6, 22, 'rgba(232,214,168,.88)'],      // 未名湖石舫（湖心岛东岸南北向）
    ];
    if (mapEra === 'modern') {
      heroRects.push(
        [22, 269, 52, 76, 'rgba(236,210,146,.88)'],    // 图书馆东楼中央主区
        [72, 241, 22, 22, 'rgba(244,220,158,.92)'],    // 图书馆独立北阁（北配楼）
        [72, 350, 22, 22, 'rgba(244,220,158,.92)'],    // 图书馆独立南阁（南配楼）
        [70, 263, 6, 6, 'rgba(236,210,146,.55)'],      // 北阁架空连廊
        [70, 344, 6, 6, 'rgba(236,210,146,.55)'],      // 南阁架空连廊
        [421, 623, 72, 92, 'rgba(164,214,238,.78)'],   // 邱德拔体育馆
        [407, 681, 24, 38, 'rgba(92,196,238,.88)'],    // 北京大学游泳馆
      );
    } else {
      heroRects.push([54, 498, 44, 52, 'rgba(196,128,92,.86)']); // 90年代大饭厅 · 老大讲堂
    }
    for (const [rx, rz, rw, rd, rc] of heroRects) {
      g.fillStyle = rc;
      g.fillRect(mx(rx), my(rz), Math.max(2, rw * sc), Math.max(2, rd * sc));
    }
    if (mapEra === 'modern') {
      // 百周年纪念讲堂真实两翼前伸 + 东南 45° 切角主柱廊轮廓、舞台高塔与前广场圆形喷泉
      g.beginPath();
      traceRing(g, [[34.7, 475.6], [115.6, 471.6], [117.9, 518.0], [104.5, 518.6], [69.2, 557.4], [69.9, 571.4], [56.5, 572.0], [56.3, 566.7], [39.3, 567.6]]);
      g.fillStyle = 'rgba(236,204,132,.84)'; g.fill();
      g.beginPath();
      traceRing(g, [[65.8, 504.7], [85.4, 521.5], [69.0, 540.4], [49.5, 523.6]]);
      g.fillStyle = 'rgba(248,224,164,.95)'; g.fill();
      g.beginPath(); g.arc(mx(109.2), my(559.2), Math.max(1.8, 5.4 * sc), 0, TAU);
      g.strokeStyle = 'rgba(236,214,162,.62)'; g.lineWidth = 1; g.stroke();
    }
    g.beginPath(); g.arc(mx(186), my(79), Math.max(2.6, 6.5 * sc), 0, TAU);
    g.fillStyle = 'rgba(240,198,116,.92)'; g.fill(); // 博雅塔八角塔基

    // 6. 真实校园围墙（北大红描边）
    g.beginPath(); traceRing(g, OSM_CAMPUS);
    g.strokeStyle = '#9a362a'; g.lineWidth = Math.max(1.3, 2.2 * sc); g.stroke();

    // 7. 核心地标点与智能避让文字
    hitList = [];
    const boxes = [];
    const fs = expanded ? 11.5 : 9.8;
    const fits = (x, y, w2, h2) => {
      for (const b of boxes) if (x < b[0] + b[2] && x + w2 > b[0] && y < b[1] + b[3] && y + h2 > b[1]) return false;
      boxes.push([x, y, w2, h2]); return true;
    };
    const eraLM = LM.filter((l) => !l.era || l.era === mapEra);
    for (const l of eraLM) {
      const x = mx(l.x), y = my(l.z);
      hitList.push({ l, x, y });
      const emph = mapTab === 'college' ? !!l.college : !!l.major;
      g.beginPath(); g.arc(x, y, emph ? 3.0 : 1.8, 0, TAU);
      g.fillStyle = l.college ? '#8ec8ff' : (l.major ? '#f2d288' : 'rgba(243,234,216,.65)'); g.fill();
      if (emph) { g.beginPath(); g.arc(x, y, 5.2, 0, TAU); g.strokeStyle = l.college ? 'rgba(142,200,255,.45)' : 'rgba(242,210,136,.42)'; g.lineWidth = 1; g.stroke(); }
    }
    g.font = fs + 'px "STKaiti","KaiTi","Noto Serif CJK SC","Microsoft YaHei",serif';
    g.textBaseline = 'middle';
    const putTxt = (l, col) => {
      const baseName = (mapEra === '90s' && l.id === 'sanjiaodi') ? '老三角地' : l.name;
      const label = baseName.replace(/（.*?）/, '').replace(' · 学生生活区', '').replace(' · 石舫', '').replace(' · 国家发展研究院', '').replace('北京大学', '');
      const x = mx(l.x), y = my(l.z) - 8;
      const tw = g.measureText(label).width;
      if (!fits(x - tw / 2 - 2, y - fs / 2 - 1, tw + 4, fs + 2)) return;
      g.textAlign = 'center';
      g.lineWidth = 3; g.strokeStyle = 'rgba(8,11,17,.94)'; g.strokeText(label, x, y);
      g.fillStyle = col; g.fillText(label, x, y);
    };
    if (mapTab === 'college') {
      for (const l of eraLM) if (l.college) putTxt(l, '#cbe6ff');
      if (expanded) for (const l of eraLM) if (!l.college && l.major) putTxt(l, '#f7e4b6');
    } else {
      for (const l of eraLM) if (l.major) putTxt(l, l.water ? '#bfe8f2' : (l.college ? '#cbe6ff' : '#f7e4b6'));
      if (expanded) for (const l of eraLM) if (!l.major) putTxt(l, l.college ? 'rgba(203,230,255,.85)' : 'rgba(243,234,216,.76)');
    }

    // 指北针
    g.save();
    g.translate(W - 18, 18);
    g.strokeStyle = 'rgba(233,207,143,.65)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -8); g.stroke();
    g.beginPath(); g.moveTo(0, -10); g.lineTo(-3, -4); g.lineTo(3, -4); g.closePath();
    g.fillStyle = '#e9cf8f'; g.fill();
    g.font = '10px "STKaiti","KaiTi",serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(233,207,143,.85)';
    g.fillText('北', 0, -12);
    g.restore();
  }

  function drawOverlay(pt, mode) {
    if (!shown) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    const x = mx(pt.x), y = my(pt.z);

    // 鸟瞰模式下绘制相机视线扇形锥，清晰指示当前镜头朝向
    if (mode !== 'walk' && pt.camX !== undefined) {
      const cx = mx(pt.camX), cy = my(pt.camZ);
      const ang = Math.atan2(y - cy, x - cx);
      const dist = Math.min(48, Math.max(18, Math.hypot(x - cx, y - cy)));
      const fan = ctx.createRadialGradient(cx, cy, 1, cx, cy, dist);
      fan.addColorStop(0, 'rgba(246,215,142,.38)');
      fan.addColorStop(1, 'rgba(246,215,142,0)');
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, dist, ang - 0.36, ang + 0.36);
      ctx.closePath();
      ctx.fillStyle = fan; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, TAU);
      ctx.fillStyle = 'rgba(246,215,142,.85)'; ctx.fill();
    }

    // 选中或悬停地标高亮光环
    const hl = hoverLM || pt.active;
    if (hl) {
      const hx = mx(hl.x), hy = my(hl.z);
      ctx.beginPath(); ctx.arc(hx, hy, 7.5, 0, TAU);
      ctx.strokeStyle = '#ffe294'; ctx.lineWidth = 1.6; ctx.stroke();
      if (hoverLM) {
        const tag = hoverLM.name.replace(/（.*?）/, '');
        ctx.font = '11px "STKaiti","KaiTi","Microsoft YaHei",serif';
        const tw = ctx.measureText(tag).width + 10;
        const tx = clamp(hx, tw / 2 + 4, W - tw / 2 - 4), ty = Math.max(14, hy - 13);
        ctx.fillStyle = 'rgba(12,16,24,.92)';
        ctx.fillRect(tx - tw / 2, ty - 8, tw, 16);
        ctx.strokeStyle = 'rgba(235,210,150,.68)'; ctx.lineWidth = 1;
        ctx.strokeRect(tx - tw / 2, ty - 8, tw, 16);
        ctx.fillStyle = '#fff4d4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tag, tx, ty);
      }
    }

    const gr = ctx.createRadialGradient(x, y, 0, x, y, 13);
    gr.addColorStop(0, 'rgba(255,216,138,.52)'); gr.addColorStop(1, 'rgba(255,216,138,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
    if (mode === 'walk') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-pt.yaw);
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(5.5, 4.5); ctx.lineTo(0, 1.8); ctx.lineTo(-5.5, 4.5); ctx.closePath();
      ctx.fillStyle = '#e5543e'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(x, y, 3.0, 0, TAU);
    ctx.fillStyle = '#fff3d6'; ctx.fill();
    ctx.strokeStyle = '#9a2c22'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function nearestName(x, z) {
    let best = null, bd = 1e9;
    for (const l of LM) {
      if (l.era && l.era !== mapEra) continue;
      const d = (l.x - x) * (l.x - x) + (l.z - z) * (l.z - z);
      if (d < bd) { bd = d; best = l; }
    }
    if (!best) return '';
    return ((mapEra === '90s' && best.id === 'sanjiaodi') ? '老三角地' : best.name).replace(/（.*?）/, '');
  }

  function localPoint(e) { const r = cv.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; }
  function validSpot(X, Z) {
    if (terrainH(X, Z) > 0.1 || SEASON_U.uIce.value > 0.5) return [X, Z];
    for (const r of [6, 14, 24, 38, 55]) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, nx = X + Math.cos(a) * r, nz = Z + Math.sin(a) * r;
        if (terrainH(nx, nz) > 0.2) return [nx, nz];
      }
    }
    return [X, Z];
  }

  cv.addEventListener('mousemove', (e) => {
    const p = localPoint(e);
    let best = null, bd = 11 * 11;
    for (const h of hitList) { const d = (h.x - p.px) * (h.x - p.px) + (h.y - p.py) * (h.y - p.py); if (d < bd) { bd = d; best = h.l; } }
    hoverLM = best;
    cv.style.cursor = best ? 'pointer' : 'crosshair';
  });
  cv.addEventListener('mouseleave', () => { hoverLM = null; });
  cv.addEventListener('dblclick', (e) => {
    e.preventDefault();
    if (clickTimer) { clearTimeout(clickTimer); clickTimer = 0; }
    const p = localPoint(e);
    const spot = validSpot(clamp(wx(p.px), MAP_BOUNDS.x0, MAP_BOUNDS.x1), clamp(wz(p.py), MAP_BOUNDS.z0, MAP_BOUNDS.z1));
    onMove(spot[0], spot[1]);
  });
  cv.addEventListener('click', (e) => {
    const p = localPoint(e);
    let best = null, bd = 12 * 12;
    for (const h of hitList) { const d = (h.x - p.px) * (h.x - p.px) + (h.y - p.py) * (h.y - p.py); if (d < bd) { bd = d; best = h; } }
    if (!best) return;
    if (clickTimer) clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      clickTimer = 0;
      const spot = validSpot(best.l.x, best.l.z);
      onMove(spot[0], spot[1]);
    }, 240);
  });

  document.getElementById('mapSize').addEventListener('click', () => {
    expanded = !expanded;
    document.body.classList.toggle('mapbig', expanded);
    document.getElementById('mapSize').textContent = expanded ? '⤡' : '⤢';
    layout();
  });
  document.getElementById('mapHide').addEventListener('click', () => { userHidden = true; show(false); });
  document.getElementById('mapShow').addEventListener('click', () => { userHidden = false; show(true); });

  function show(v) {
    shown = v && !userHidden;
    wrap.classList.toggle('hidden', !shown);
    document.getElementById('mapShow').classList.toggle('on', !shown);
    document.body.classList.toggle('mapon', shown);
    if (shown) layout();
  }
  window.addEventListener('resize', () => { if (shown) layout(); });

  return {
    show,
    setTab(t) { mapTab = t; if (shown) drawBase(); },
    setEra(e) { mapEra = e === '90s' ? '90s' : 'modern'; if (shown) drawBase(); },
    update(pt, mode) {
      if (!shown) return;
      drawOverlay(pt, mode);
      if (posEl) posEl.textContent = (mode === 'walk' ? '近 ' : '') + nearestName(pt.x, pt.z);
    },
  };
}
