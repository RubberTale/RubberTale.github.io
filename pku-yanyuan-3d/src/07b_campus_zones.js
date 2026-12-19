// ===== 07b_campus_zones.js =====
// ---------------------------------------------------------------------------
// 07b 全校 230 栋 OpenStreetMap 实测建筑装配 + 真实校墙 + 燕南园牌匾 +
//     校园路灯 + 环未名湖长椅 + 教学区单车停放点
// ---------------------------------------------------------------------------

function buildCampusDetails() {
  const A = G.arch, R = G.roof, M = G.modern, GW = G.glow, S = G.stone;
  const wallC = C('#8a857b'), capC = C(COL.greyRoof);

  // 1. 真实 OpenStreetMap 北大主校区围墙（精确线段-圆解析裁剪，按各校门真实门墩外缘紧贴收口，杜绝门侧大空隙！）
  function buildWallSeg(x1, z1, x2, z2) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    if (dist < 0.15) return;
    const steps = Math.max(1, Math.round(dist / 14));
    const ang = Math.atan2(z2 - z1, x2 - x1);
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps, t1 = (s + 1) / steps;
      const tm = (t0 + t1) * 0.5;
      const mx = lerp(x1, x2, tm), mz = lerp(z1, z2, tm);
      const segLen = (dist / steps) + 0.35;
      const wy = terrainH(mx, mz);
      A.push().translate(mx, wy, mz).rotY(-ang);
      A.box(0, 1.5, 0, segLen, 3.2, 0.55, wallC);
      R.push().translate(mx, wy, mz).rotY(-ang);
      R.box(0, 3.2, 0, segLen + 0.1, 0.32, 0.82, capC);
      A.pop(); R.pop();
    }
  }
  function clipSegByGaps(ax, az, bx, bz, gaps) {
    const dx = bx - ax, dz = bz - az;
    const A2 = dx * dx + dz * dz;
    if (A2 < 1e-4) return [];
    const cuts = [];
    for (const [gx, gz, r] of gaps) {
      const B2 = 2 * ((ax - gx) * dx + (az - gz) * dz);
      const C2 = (ax - gx) * (ax - gx) + (az - gz) * (az - gz) - r * r;
      const disc = B2 * B2 - 4 * A2 * C2;
      if (disc <= 0) continue;
      const sd = Math.sqrt(disc);
      const t0 = Math.max(0, (-B2 - sd) / (2 * A2));
      const t1 = Math.min(1, (-B2 + sd) / (2 * A2));
      if (t1 > t0 + 1e-4) cuts.push([t0, t1]);
    }
    if (!cuts.length) return [[0, 1]];
    cuts.sort((p, q) => p[0] - q[0]);
    const merged = [cuts[0]];
    for (let i = 1; i < cuts.length; i++) {
      const last = merged[merged.length - 1];
      if (cuts[i][0] <= last[1]) last[1] = Math.max(last[1], cuts[i][1]);
      else merged.push(cuts[i]);
    }
    const keep = [];
    let cur = 0;
    for (const [t0, t1] of merged) {
      if (t0 > cur + 1e-4) keep.push([cur, t0]);
      cur = Math.max(cur, t1);
    }
    if (cur < 1 - 1e-4) keep.push([cur, 1]);
    return keep;
  }

  // 半径精确校准至各校门门墩外缘内侧约 0.5~0.8m，令围墙直接咬合门墩砖石内部
  const gateGaps = [
    [-428, 6, 10.4],         // 西校门（门宽 ±11.2m）
    [-419.6, 184.5, 10.2],   // 西侧门（门墩外缘 ±10.9m）
    [-350.0, 768.0, 8.0],    // 西南门（门墩外缘 ±8.85m）
    [-169.5, 907.4, 6.4],    // 南一门（门墩外缘 ±6.9m）
    [159.0, 900.0, 11.1],    // 南校门（门墩外缘 ±11.75m）
    [498.0, 507.0, 10.5],    // 东南门（门墩外缘 ±11.2m）
    [487.5, 283.0, 12.6],    // 东校门东墙退界口（对齐 z=270.4..295.5）
    [293.0, -269.5, 4.5],    // 东北小门（仅留道路净宽）
  ];
  for (let i = 0; i < OSM_CAMPUS.length; i++) {
    const a = OSM_CAMPUS[i], b = OSM_CAMPUS[(i + 1) % OSM_CAMPUS.length];
    const spans = clipSegByGaps(a[0], a[1], b[0], b[1], gateGaps);
    for (const [u0, u1] of spans) {
      buildWallSeg(lerp(a[0], b[0], u0), lerp(a[1], b[1], u0), lerp(a[0], b[0], u1), lerp(a[1], b[1], u1));
    }
  }
  // 补齐退界/转角偏移校门的衔接翼墙：
  // (a) 东校门退界南北翼墙（把 x≈487 东墙无缝接到 x=512 东校门南北石门墩）
  buildWallSeg(486.7, 270.4, 512.0, 270.4);
  buildWallSeg(486.3, 295.5, 512.0, 295.5);
  // (b) 东南门短回墙（桥接 2m 东西偏移直插南北门墩）
  buildWallSeg(500.1, 496.7, 498.0, 497.2);
  buildWallSeg(501.3, 517.0, 498.0, 516.6);
  // (c) 西南门南角短接墙（衔接西墙转角与西南门南墩）
  buildWallSeg(-345.7, 774.7, -349.3, 775.4);
  // (d) 东北小门双侧简洁青石门墩收头
  for (const [px, pz] of [[288.6, -269.1], [297.4, -269.9]]) {
    const py = terrainH(px, pz);
    A.box(px, py + 1.85, pz, 1.15, 3.7, 1.15, wallC);
    S.box(px, py + 3.82, pz, 1.38, 0.28, 1.38, _stone);
  }

  // 2. 燕南园（50~66号历史建筑群、北京西郊虎皮石矮墙、乾隆花神庙碑与无大门自然坡道入口）已移至 buildYannanyuan() 实景精雕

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

  // 6. 百周年纪念讲堂西南侧（百讲南路南侧实测三角地花园内）「三角地」现代宣传长廊（仅今日燕园显示；90年代模式替换为老三角地告示栏群！）
  setBuildEra('modern');
  {
    const A2 = G.arch, R2 = G.roof, S2 = G.stone, GW2 = G.glow;
    const tx = 65, tz = 593, ty = terrainH(tx, tz);
    for (const b of [A2, R2, S2, GW2]) b.push().translate(tx, ty, tz);
    S2.box(0, 0.14, 0, 20.5, 0.32, 2.2, _stone);
    for (let i = -3; i <= 3; i++) {
      A2.cyl(i * 3.1, 0.3, 0, 0.14, 0.13, 2.85, 8, _red);
    }
    const posterCols = [C('#c83e2b'), C('#2b5c8f'), C('#d89c2e'), C('#387a56'), C('#8c2d24'), C('#3b6488')];
    for (let i = 0; i < 6; i++) {
      const px = -7.75 + i * 3.1;
      A2.box(px, 1.75, 0, 2.75, 1.55, 0.22, C('#4a2018'));
      A2.box(px, 1.75, 0.13, 2.45, 1.28, 0.05, posterCols[i]);
      A2.box(px, 1.75, -0.13, 2.45, 1.28, 0.05, posterCols[(i + 2) % 6]);
      GW2.box(px, 2.42, 0, 2.4, 0.10, 0.28, _warmGlow);
    }
    roofGeo(R2, { w: 19.8, d: 1.5, ov: 0.65, h: 1.15, y: 3.12, c: 'greyRoof', type: 'x', up: 0.36 });
    for (const b of [A2, R2, S2, GW2]) b.pop();
    addPlaque('三角地', tx, ty + 3.02, tz + 0.92, 0, 2.4, 0.76, { bg: '#6e1612', fg: '#f8df8c', border: '#e0bc62' });
  }
  setBuildEra('shared');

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
