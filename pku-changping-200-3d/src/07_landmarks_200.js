// ===== 07_landmarks_200.js =====
// ---------------------------------------------------------------------------
// 07 北大昌平 200 号精雕地标与全园细节：
//    1. 200号南校门（面向南涧路，实测 244.8, 265.6）与北门（背靠天寿山，4.9, -230.8）
//    2. 田径大操场西侧主席台（实测 -144.5, 84.9）、五星红旗升旗台与足球球门
//    3. 50 米室外露天游泳池池岸、跳台与泳道线（实测 53.3, -189.8）
//    4. 十片室外篮球场篮架、全园围墙、复古路灯、宿舍区单车停放点与「60-200# 纪念碑」
// ---------------------------------------------------------------------------

function buildAllLandmarks200() {
  const A = G.arch, R = G.roof, M = G.modern, S = G.stone, GL = G.glass, GW = G.glow;
  const cBrick = C('#7c7a72'), cRed = C('#8a261e'), cRoof = C('#4c525a'), cDark = C('#2a3036');
  const cMarble = C('#ece7dc');

  // 1. 200 号南校门（实测 244.8, 265.6，朝南面向南涧路）
  {
    const gx = 244.8, gz = 265.6, gy = terrainH(gx, gz), rot = 0.08;
    for (const b of [A, R, M, S, GL, GW]) b.push().translate(gx, gy, gz).rotY(rot);
    S.box(0, 0.06, 0, 32.0, 0.16, 18.0, C('#a8a399'));
    // 左右厚重青砖花岗岩校门主墩 + 副墩
    for (const sx of [-11.5, 11.5]) {
      S.box(sx, 0.35, 0, 3.2, 0.72, 2.6, _stone);
      A.box(sx, 2.8, 0, 2.7, 4.3, 2.2, cBrick);
      S.box(sx, 5.1, 0, 3.1, 0.36, 2.5, _stone);
    }
    // 门楼朱红横额与宽厚深灰挑檐
    M.box(0, 5.65, 0, 26.8, 1.05, 2.5, cRed);
    GW.box(0, 5.08, 0, 22.0, 0.14, 0.3, _warmGlow);
    R.box(0, 6.45, 0, 28.4, 0.65, 3.6, cRoof);
    // 居中值班岗亭 + 左右双向道闸
    A.box(0, 1.55, 0, 3.6, 3.1, 3.2, cBrick);
    GL.box(0, 1.75, 1.65, 2.6, 1.25, 0.12, C('#3a586b'));
    GW.box(0, 1.75, 1.55, 2.2, 1.0, 0.10, _warmGlow);
    R.box(0, 3.22, 0, 4.2, 0.28, 3.8, cRoof);
    for (const side of [-1, 1]) {
      M.box(side * 2.5, 0.65, 0.6, 0.42, 1.3, 0.42, cDark);
      A.box(side * 5.8, 1.05, 0.6, 6.2, 0.12, 0.10, C('#d6382b'));
      M.box(side * 5.8, 0.08, 0.6, 6.8, 0.09, 0.46, C('#e0b636'));
    }
    for (const b of [A, R, M, S, GL, GW]) b.pop();
    addPlaque('北京大学昌平校区', gx + Math.sin(rot) * 1.45, gy + 5.65, gz + Math.cos(rot) * 1.45, rot, 9.2, 1.45, { bg: '#742018', fg: '#f8df8c', border: '#e0bc62' });
    addPlaque('200号园区', gx - 11.5 * Math.cos(rot) + Math.sin(rot) * 1.25, gy + 3.0, gz + 11.5 * Math.sin(rot) + Math.cos(rot) * 1.25, rot, 2.4, 0.72, { bg: '#4e4b45', fg: '#f2dfa4', border: '#c4a85e' });
  }

  // 2. 200 号北门（实测 4.9, -230.8，背倚天寿山林）
  {
    const nx = 4.9, nz = -230.8, ny = terrainH(nx, nz), rot = Math.PI + 0.06;
    for (const b of [A, R, M, S, GL, GW]) b.push().translate(nx, ny, nz).rotY(rot);
    for (const sx of [-6.8, 6.8]) {
      S.box(sx, 0.3, 0, 2.2, 0.6, 1.9, _stone);
      A.box(sx, 2.15, 0, 1.85, 3.1, 1.6, cBrick);
      S.box(sx, 3.8, 0, 2.1, 0.28, 1.8, _stone);
    }
    M.box(0, 4.2, 0, 16.2, 0.78, 1.9, cRed);
    R.box(0, 4.78, 0, 17.4, 0.45, 2.7, cRoof);
    A.box(3.8, 1.3, -0.4, 2.8, 2.6, 2.2, cBrick);
    R.box(3.8, 2.7, -0.4, 3.2, 0.22, 2.6, cRoof);
    for (const b of [A, R, M, S, GL, GW]) b.pop();
    addPlaque('200号 · 北门', nx + Math.sin(rot) * 1.15, ny + 4.2, nz + Math.cos(rot) * 1.15, rot, 4.8, 0.85, { bg: '#742018', fg: '#f8df8c', border: '#e0bc62' });
  }

  // 3. 田径大操场主席台（实测 -144.5, 84.9）、五星红旗升旗台与足球球门
  {
    const px = -144.5, pz = 84.9, py = terrainH(px, pz), rot = -0.10;
    for (const b of [A, R, M, S, GW]) b.push().translate(px, py, pz).rotY(rot);
    // 阶梯混凝土大看台（长 42m × 深 11m）
    for (let st = 0; st < 7; st++) {
      S.box(-4.2 + st * 1.35, 0.35 + (6 - st) * 0.42, 0, 1.45, 0.7 + (6 - st) * 0.84, 42.0, st % 2 === 0 ? C('#cbc5b8') : C('#bab4a7'));
    }
    // 主席台遮雨挑檐棚 + 柱廊 + 标语牌
    M.box(-1.5, 6.2, 0, 8.8, 0.42, 18.0, C('#e2ddd2'));
    for (const cz of [-7.5, -2.5, 2.5, 7.5]) M.cyl(2.2, 2.2, cz, 0.22, 0.22, 4.0, 8, C('#d8d3c8'));
    M.box(-5.2, 3.2, 0, 0.65, 6.2, 42.0, C('#b9b3a6'));
    for (const b of [A, R, M, S, GW]) b.pop();
    addPlaque('发展体育运动 · 增强人民体质', px + 3.05, py + 6.2, pz, Math.PI / 2 + rot, 10.5, 0.95, { bg: '#8a1e18', fg: '#fae49c', border: '#e0bc62' });

    // 操场足球球门（南北两端）+ 东侧升旗台
    const fx = -99.4, fz = 86.7, fy = terrainH(fx, fz);
    for (const sz of [-51, 51]) {
      M.cyl(fx - 3.66, fy, fz + sz, 0.08, 0.08, 2.44, 6, C('#f4f6f8'));
      M.cyl(fx + 3.66, fy, fz + sz, 0.08, 0.08, 2.44, 6, C('#f4f6f8'));
      M.box(fx, fy + 2.44, fz + sz, 7.45, 0.14, 0.14, C('#f4f6f8'));
    }
    // 升旗台与迎风五星红旗
    const flx = -132.0, flz = 112.0, fly = terrainH(flx, flz);
    S.prism(flx, fly, flz, 2.4, 0.45, 8, cMarble);
    M.cyl(flx, fly + 0.45, flz, 0.11, 0.05, 14.5, 8, C('#e2e6eb'));
    A.sphere(flx, fly + 15.0, flz, 0.16, 0.16, 0.16, 6, 5, _gold);
    A.box(flx + 1.65, fly + 13.7, flz, 3.2, 2.05, 0.08, C('#cf221c'));
  }

  // 4. 50 米室外游泳池池岸、出发台与泳道浮标（实测 53.3, -189.8）
  {
    const sx = 53.3, sz = -189.8, sy = 1.25;
    S.box(sx, sy - 0.18, sz - 28.5, 32.0, 0.42, 3.2, C('#dfd9cc'));
    S.box(sx, sy - 0.18, sz + 28.5, 32.0, 0.42, 3.2, C('#dfd9cc'));
    S.box(sx - 15.8, sy - 0.18, sz, 3.2, 0.42, 58.0, C('#dfd9cc'));
    S.box(sx + 15.8, sy - 0.18, sz, 3.2, 0.42, 58.0, C('#dfd9cc'));
    // 8 泳道出发台与水上分道浮线
    for (let i = 0; i < 8; i++) {
      const lx = sx - 10.5 + i * 3.0;
      M.box(lx, sy + 0.36, sz + 27.6, 0.65, 0.56, 0.65, C('#f0f4f8'));
      if (i < 7) M.box(lx + 1.5, 0.06, sz, 0.12, 0.08, 52.0, i % 2 === 0 ? C('#e04436') : C('#f0c83c'));
    }
  }

  // 5. 十片室外篮球场篮架
  for (const P of OSM_PITCHES) {
    if (P.k !== 'basketball') continue;
    const bb = polyBBox(P.p);
    const cx = (bb[0] + bb[2]) * 0.5, cz = (bb[1] + bb[3]) * 0.5, cy = terrainH(cx, cz);
    for (const sz of [-12.5, 12.5]) {
      M.cyl(cx, cy, cz + sz, 0.09, 0.09, 3.4, 6, cDark);
      M.box(cx, cy + 3.25, cz + sz - Math.sign(sz) * 0.65, 1.85, 1.05, 0.08, C('#f0f4f8'));
    }
  }

  // 6. 200 号全园围墙（自动留出南门/北门缺口）
  const gateGaps = [[244.8, 265.6, 22], [4.9, -230.8, 16]];
  const wallC = C('#8a857b');
  for (let i = 0; i < OSM_CAMPUS.length; i++) {
    const a = OSM_CAMPUS[i], b = OSM_CAMPUS[(i + 1) % OSM_CAMPUS.length];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(2, Math.round(dist / 16));
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let s = 0; s < steps; s++) {
      const tm = (s + 0.5) / steps;
      const mx = lerp(a[0], b[0], tm), mz = lerp(a[1], b[1], tm);
      if (gateGaps.some(([gx, gz, gr]) => Math.hypot(mx - gx, mz - gz) < gr)) continue;
      const segLen = dist / steps + 0.35;
      const wy = terrainH(mx, mz);
      A.push().translate(mx, wy, mz).rotY(-ang);
      A.box(0, 1.45, 0, segLen, 3.0, 0.52, wallC);
      R.push().translate(mx, wy, mz).rotY(-ang);
      R.box(0, 3.05, 0, segLen + 0.1, 0.28, 0.78, cRoof);
      A.pop(); R.pop();
    }
  }

  // 7. 复古路灯（沿校内主路，入夜自动亮起暖黄光晕）
  const placed = [];
  for (const Rd of OSM_ROADS) {
    if (Rd.w < 5.0) continue;
    for (let i = 0; i < Rd.p.length - 1; i++) {
      const a = Rd.p[i], b = Rd.p[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 16) continue;
      const lx = (a[0] + b[0]) * 0.5 - ((b[1] - a[1]) / len) * (Rd.w * 0.5 + 1.0);
      const lz = (a[1] + b[1]) * 0.5 + ((b[0] - a[0]) / len) * (Rd.w * 0.5 + 1.0);
      if (!pointInPoly(lx, lz, OSM_CAMPUS)) continue;
      if (placed.some(([px, pz]) => Math.hypot(lx - px, lz - pz) < 32)) continue;
      const ly = terrainH(lx, lz);
      if (ly < 0.5) continue;
      placed.push([lx, lz]);
      M.cyl(lx, ly, lz, 0.08, 0.06, 4.4, 6, cDark);
      M.box(lx, ly + 4.45, lz, 0.45, 0.12, 0.45, cDark);
      GW.sphere(lx, ly + 4.25, lz, 0.26, 0.30, 0.26, 6, 4, _warmGlow);
    }
  }

  // 8. 宿舍区与主楼前校园单车停放区 + 「60-200# 纪念石」
  const bikeSpots = [[-138, -62], [-172, -18], [-222, 68], [156, 132], [116, -120]];
  const bCols = [C('#2b6cb0'), C('#e0a82e'), C('#c53030'), C('#2e6b4f'), C('#3d4854')];
  for (const [bx0, bz0] of bikeSpots) {
    const by0 = terrainH(bx0, bz0);
    for (let k = 0; k < 8; k++) {
      M.box(bx0 + k * 0.95, by0 + 0.52, bz0, 0.15, 0.65, 1.42, bCols[k % bCols.length]);
    }
  }
  const mx = 226.0, mz = 226.0, my = terrainH(mx, mz);
  S.sphere(mx, my + 1.05, mz, 2.2, 1.35, 1.1, 9, 7, C('#9e988c'));
  addPlaque('北大200号 · 1960', mx, my + 1.25, mz + 1.08, 0, 3.2, 0.85, { bg: '#6e6a62', fg: '#f4d986', border: '#9c968a' });
}
