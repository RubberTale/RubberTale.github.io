// ===== 07b_campus_zones.js =====
// ---------------------------------------------------------------------------
// 07b 全校 230 栋 OpenStreetMap 实测建筑装配 + 真实校墙 + 燕南园牌匾 +
//     校园路灯 + 环未名湖长椅 + 教学区单车停放点
// ---------------------------------------------------------------------------

function buildCampusDetails() {
  const A = G.arch, R = G.roof, M = G.modern, GW = G.glow, S = G.stone;
  const wallC = C('#8a857b'), capC = C(COL.greyRoof);

  // 1. 真实 OpenStreetMap 北大主校区围墙（在校门开口处自动留空）
  const gateGaps = [[-428, 6, 28], [512, 283, 26], [498, 507, 24], [159, 900, 24], [-349, 769, 20], [291, -274, 18]];
  for (let i = 0; i < OSM_CAMPUS.length; i++) {
    const a = OSM_CAMPUS[i], b = OSM_CAMPUS[(i + 1) % OSM_CAMPUS.length];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(2, Math.round(dist / 16));
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let s = 0; s < steps; s++) {
      const tm = (s + 0.5) / steps;
      const mx = lerp(a[0], b[0], tm), mz = lerp(a[1], b[1], tm);
      let skip = false;
      for (const [gx, gz, gr] of gateGaps) { if (Math.hypot(mx - gx, mz - gz) < gr) { skip = true; break; } }
      if (skip) continue;
      const segLen = dist / steps + 0.35;
      const wy = terrainH(mx, mz);
      A.push().translate(mx, wy, mz).rotY(-ang);
      A.box(0, 1.5, 0, segLen, 3.2, 0.55, wallC);
      R.push().translate(mx, wy, mz).rotY(-ang);
      R.box(0, 3.2, 0, segLen + 0.1, 0.32, 0.82, capC);
      A.pop(); R.pop();
    }
  }

  // 2. 燕南园东入口青砖园门与「燕南园」碑匾（面向百周年纪念讲堂西侧主路）
  const ex = 10, ez = 532, ey = terrainH(ex, ez);
  S.push().translate(ex, ey, ez).rotY(Math.PI / 2);
  S.box(0, 0.35, 0, 7.2, 0.7, 2.2, _stone);
  S.box(-2.8, 2.1, 0, 0.9, 3.6, 0.9, _stone);
  S.box(2.8, 2.1, 0, 0.9, 3.6, 0.9, _stone);
  S.pop();
  R.push().translate(ex, ey, ez).rotY(Math.PI / 2);
  roofGeo(R, { w: 6.4, d: 1.8, ov: 0.65, h: 1.8, y: 3.9, c: 'greyRoof', type: 'x', up: 0.45 });
  R.pop();
  addPlaque('燕南园', ex + 0.55, ey + 3.45, ez, Math.PI / 2, 3.2, 1.1, { bg: '#5a1a15', fg: '#f6de94', border: '#d8b45c' });

  // 3. 沿真实 OSM 校园主干道布设复古路灯（入夜亮起暖光）
  const lampC = C('#2a3136');
  const placedLamps = [];
  for (let ri = 0; ri < OSM_ROADS.length; ri++) {
    const Rd = OSM_ROADS[ri];
    if (Rd.w < 5.2) continue;
    for (let i = 0; i < Rd.p.length - 1; i++) {
      const a = Rd.p[i], b = Rd.p[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 16) continue;
      const nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len;
      const lx = (a[0] + b[0]) * 0.5 + nx * (Rd.w * 0.5 + 1.0);
      const lz = (a[1] + b[1]) * 0.5 + nz * (Rd.w * 0.5 + 1.0);
      let tooClose = false;
      for (let k = 0; k < placedLamps.length; k++) {
        if (Math.hypot(lx - placedLamps[k][0], lz - placedLamps[k][1]) < 34) { tooClose = true; break; }
      }
      if (tooClose) continue;
      const ly = terrainH(lx, lz);
      if (ly < 0.45) continue;
      placedLamps.push([lx, lz]);
      M.cyl(lx, ly, lz, 0.09, 0.06, 4.4, 6, lampC);
      M.box(lx, ly + 4.45, lz, 0.5, 0.12, 0.5, lampC);
      GW.sphere(lx, ly + 4.25, lz, 0.28, 0.32, 0.28, 6, 4, _warmGlow);
    }
  }

  // 4. 环未名湖观景木长椅（沿未名湖实测岸线外围布设）
  const weiming = OSM_WATERS.find((w) => w.name === '未名湖');
  if (weiming) {
    const pts = weiming.o;
    for (let i = 0; i < pts.length; i += Math.max(1, Math.floor(pts.length / 18))) {
      const p = pts[i];
      const ang = Math.atan2(12 - p[1], -30 - p[0]);
      const bx = p[0] - Math.cos(ang) * 4.5, bz = p[1] - Math.sin(ang) * 4.5;
      const by = terrainH(bx, bz);
      if (by < 0.45) continue;
      A.push().translate(bx, by, bz).rotY(-ang + Math.PI / 2);
      A.box(0, 0.48, 0, 2.2, 0.12, 0.62, C(COL.wood));
      A.box(0, 0.85, -0.26, 2.2, 0.48, 0.1, C(COL.wood));
      S.push().translate(bx, by, bz).rotY(-ang + Math.PI / 2);
      S.box(-0.9, 0.24, 0, 0.14, 0.48, 0.56, lampC);
      S.box(0.9, 0.24, 0, 0.14, 0.48, 0.56, lampC);
      A.pop(); S.pop();
    }
  }

  // 5. 校园标志单车停放区（一教、图书馆、二教、百讲、农园、学五）
  const bikeSpots = [[30, 224], [-46, 338], [258, 540], [45, 588], [185, 655], [-195, 655]];
  const bikeCols = [C('#2b6cb0'), C('#e0a82e'), C('#c53030'), C('#38a169'), C('#4a5568')];
  for (const [sx, sz] of bikeSpots) {
    const sy = terrainH(sx, sz);
    for (let k = 0; k < 10; k++) {
      const bx = sx + k * 0.95, bc = bikeCols[k % bikeCols.length];
      M.box(bx, sy + 0.52, sz, 0.16, 0.65, 1.45, bc);
      M.box(bx, sy + 0.86, sz + 0.52, 0.52, 0.08, 0.12, lampC);
    }
  }

  // 6. 百周年纪念讲堂西南侧（百讲南路南侧实测三角地花园内）「三角地」文化宣传长廊（朱红廊柱 + 灰瓦挑檐 + 暖光海报橱窗）
  const tx = 65, tz = 593, ty = terrainH(tx, tz);
  for (const b of [A, R, S, GW]) b.push().translate(tx, ty, tz);
  S.box(0, 0.14, 0, 20.5, 0.32, 2.2, _stone);
  for (let i = -3; i <= 3; i++) {
    A.cyl(i * 3.1, 0.3, 0, 0.14, 0.13, 2.85, 8, _red);
  }
  const posterCols = [C('#c83e2b'), C('#2b5c8f'), C('#d89c2e'), C('#387a56'), C('#8c2d24'), C('#3b6488')];
  for (let i = 0; i < 6; i++) {
    const px = -7.75 + i * 3.1;
    A.box(px, 1.75, 0, 2.75, 1.55, 0.22, C('#4a2018'));
    A.box(px, 1.75, 0.13, 2.45, 1.28, 0.05, posterCols[i]);
    A.box(px, 1.75, -0.13, 2.45, 1.28, 0.05, posterCols[(i + 2) % 6]);
    GW.box(px, 2.42, 0, 2.4, 0.10, 0.28, _warmGlow);
  }
  roofGeo(R, { w: 19.8, d: 1.5, ov: 0.65, h: 1.15, y: 3.12, c: 'greyRoof', type: 'x', up: 0.36 });
  for (const b of [A, R, S, GW]) b.pop();
  addPlaque('三角地', tx, ty + 3.02, tz + 0.92, 0, 2.4, 0.76, { bg: '#6e1612', fg: '#f8df8c', border: '#e0bc62' });

  // 7. 五四体育场北侧礼仪广场汉白玉旗台与迎风五星红旗（腾出图书馆东门正对石狮的实景广场中轴！）
  const fx = 266, fz = 682, fy = terrainH(fx, fz);
  const cMarble = C('#f1ede3'), cFlagRed = C('#cf221c');
  S.push().translate(fx, fy, fz);
  S.prism(0, 0.0, 0, 3.2, 0.42, 8, cMarble);
  S.prism(0, 0.42, 0, 2.1, 0.48, 8, cMarble);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    S.box(Math.cos(a) * 2.85, 0.85, Math.sin(a) * 2.85, 0.22, 0.92, 0.22, cMarble);
  }
  S.pop();
  M.cyl(fx, fy + 0.88, fz, 0.14, 0.06, 17.5, 10, C('#dfe3e8'));
  A.sphere(fx, fy + 18.48, fz, 0.18, 0.18, 0.18, 8, 6, _gold);
  // 舒展微扬的五星红旗（分段微曲面 + 左上金星）
  A.grid(8, 3, (u, v, out) => {
    const wave = Math.sin(u * 4.2) * 0.28 * u;
    out[0] = fx + 0.08 + u * 3.8;
    out[1] = fy + 18.2 - (1 - v) * 2.45 - u * 0.12;
    out[2] = fz + wave;
    const isStar = (u > 0.08 && u < 0.26 && v > 0.56 && v < 0.86);
    const c = isStar ? _gold : cFlagRed;
    out[3] = c[0]; out[4] = c[1]; out[5] = c[2];
    out[6] = u; out[7] = v;
  }, [0, 0.15, 1]);
}

function buildAllCampusZones() {
  buildAllOsmBuildings();
  buildCampusDetails();
}
