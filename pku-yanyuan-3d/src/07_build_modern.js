// ===== 07_build_modern.js =====
// ---------------------------------------------------------------------------
// 07 今日燕园现代标志性建筑（100% 依照 OpenStreetMap 实测米级坐标）：
//    北京大学图书馆(26,306)、百周年纪念讲堂(82,526)、第二教学楼李兆基楼(317,564)、
//    五四体育场(298,769)、邱德拔体育馆(457,669)、东门(512,283)/东南门(498,507)/南门(159,900)
// ---------------------------------------------------------------------------

function modernBlock(o) {
  const x = o.x, z = o.z, rot = o.rot || 0;
  const w = o.w || 36, d = o.d || 16, floors = o.floors || 4, fh = o.fh || 3.6;
  const H = floors * fh;
  const y0 = o.y !== undefined ? o.y : terrainH(x, z);
  const wallC = C(COL[o.wall || 'cream'] || o.wall || COL.cream);
  const trimC = C(o.trim || '#a69e8e');
  const glassC = C(COL.glass);
  const litRate = o.litRate === undefined ? 0.62 : o.litRate;
  const M = G.modern, GL = G.glass, GW = G.glow, R = G.roof;

  for (const b of [M, GL, GW, R]) b.push().translate(x, y0, z).rotY(rot);

  M.box(0, -0.45, 0, w + 1.2, 1.9, d + 1.2, trimC);
  M.box(0, H / 2 + 0.5, 0, w, H, d, wallC);
  M.box(0, H + 0.85, 0, w + 0.5, 0.7, d + 0.5, trimC);

  const cols = Math.max(3, Math.round(w / 4.2));
  const seed = Math.round(x * 13 + z * 29);
  for (let f = 0; f < floors; f++) {
    const wy = 0.5 + f * fh + fh * 0.54;
    const wh = fh * 0.54;
    for (let i = 0; i < cols; i++) {
      const cx = -w / 2 + ((i + 0.5) / cols) * w;
      const cw = (w / cols) * 0.68;
      for (const sz of [1, -1]) {
        const isLit = hash2(seed + i * 7 + sz * 3, f * 17 + 5) < litRate;
        if (isLit) GW.box(cx, wy, sz * (d / 2 + 0.04), cw, wh, 0.08, (f + i) % 2 === 0 ? _warmGlow : _coolGlow);
        else GL.box(cx, wy, sz * (d / 2 + 0.04), cw, wh, 0.08, glassC);
      }
    }
    const scols = Math.max(2, Math.round(d / 4.8));
    for (let j = 0; j < scols; j++) {
      const cz = -d / 2 + ((j + 0.5) / scols) * d;
      const cd = (d / scols) * 0.58;
      for (const sx of [1, -1]) {
        const isLit = hash2(seed + j * 11, f * 19 + sx) < litRate * 0.7;
        (isLit ? GW : GL).box(sx * (w / 2 + 0.04), wy, cz, 0.08, wh, cd, isLit ? _warmGlow : glassC);
      }
    }
    M.box(0, 0.5 + f * fh + 0.08, 0, w + 0.24, 0.16, d + 0.24, trimC);
  }

  M.box(0, 4.2, d / 2 + 1.4, Math.min(w * 0.28, 9), 0.35, 2.8, trimC);
  GL.box(0, 2.1, d / 2 + 0.15, Math.min(w * 0.22, 7), 3.6, 0.15, glassC);

  if (o.pitchedRoof) {
    roofGeo(R, { w: w + 0.6, d: d + 0.6, ov: 0.9, h: Math.min(d * 0.26, 3.6), y: H + 0.95, c: o.pitchedRoof, type: 'x', up: 0.22 });
  } else if (o.penthouse !== false) {
    M.box(0, H + 2.1, 0, w * 0.36, 2.2, d * 0.38, trimC);
  }

  for (const b of [M, GL, GW, R]) b.pop();
  if (o.collide !== false) WALK.walls.push({ cx: x, cz: z, hw: w / 2 + 0.8, hd: d / 2 + 0.8, rot });
}

// ---- 1. 北京大学图书馆（实测中心 26, 306；西馆古典大屋顶 + 东馆现代玻璃中庭）----
function buildLibrary() {
  const x = 26, z = 306, y0 = terrainH(x, z);
  const M = G.modern, R = G.roof, S = G.stone, GL = G.glass, GW = G.glow;
  const cCream = C('#dfd7c4'), cTrim = C('#b7ae9a'), cGlass = C('#4c7b96');

  for (const b of [M, R, S, GL, GW]) b.push().translate(x, y0, z);
  S.box(0, 0.3, 0, 102, 2.2, 72, _stone);
  for (let s = 0; s < 4; s++) S.box(-51 - s * 0.8, 1.15 - s * 0.28, 0, 0.85, 0.32, 28, _stone);

  // 西馆（1975 经典大屋顶）
  M.box(-26, 9.2, 0, 36, 16, 60, cCream);
  for (let i = -5; i <= 5; i++) M.box(-44.2, 9.2, i * 5.2, 0.9, 15.8, 0.9, cTrim);
  for (let f = 0; f < 4; f++) {
    const wy = 3.2 + f * 3.6;
    for (let i = -5; i <= 4; i++) {
      const wz = (i + 0.5) * 5.2;
      const lit = hash2(i * 13 + 7, f * 19 + 3) < 0.78;
      (lit ? GW : GL).box(-44.05, wy, wz, 0.14, 2.1, 3.8, lit ? _coolGlow : cGlass);
    }
  }
  roofGeo(R, { w: 37, d: 61, ov: 2.0, h: 6.4, y: 17.2, c: 'greyRoof', type: 'x', up: 0.75 });

  // 东馆（1998 现代玻璃中庭）
  M.box(22, 10.6, 0, 46, 19, 64, cCream);
  GL.box(45.2, 10.4, 0, 0.4, 16.5, 38, cGlass);
  GW.box(44.9, 10.4, 0, 0.2, 15.2, 36, _warmGlow);
  for (let f = 0; f < 5; f++) {
    const wy = 3.1 + f * 3.5;
    for (let i = -4; i <= 4; i++) {
      const wx = 22 + i * 4.8;
      for (const sz of [-1, 1]) {
        const lit = hash2(i * 11 + sz, f * 23) < 0.82;
        (lit ? GW : GL).box(wx, wy, sz * 32.1, 3.5, 2.0, 0.14, lit ? _coolGlow : cGlass);
      }
    }
  }
  GL.prism(20, 20.1, 0, 14.5, 4.4, 4, C(COL.glassLite), { rot: Math.PI / 4, r2: 0.2 });
  R.box(22, 20.3, 0, 48, 0.8, 66, C(COL.greyRoof));
  GL.box(-3, 9.2, 0, 12, 14, 26, cGlass);
  GW.box(-3, 9.2, 0, 11.4, 12.5, 24, _warmGlow);

  for (const b of [M, R, S, GL, GW]) b.pop();
  addPlaque('北京大学图书馆', x - 44.6, y0 + 15.2, z, -Math.PI / 2, 7.2, 1.7, { bg: '#2c3a44', fg: '#f6e09e', border: '#c8a858' });
  WALK.walls.push({ cx: x, cz: z, hw: 49, hd: 34, rot: 0 });
}

// ---- 2. 百周年纪念讲堂（实测 82, 526，图书馆正南、三角地正北）----
function buildCentennialHall() {
  const x = 82, z = 526, y0 = terrainH(x, z);
  const M = G.modern, S = G.stone, GL = G.glass, GW = G.glow;
  const cLimestone = C('#dcd4c2'), cDarkStone = C('#6a665e'), cDome = C('#6ea6c6');

  for (const b of [M, S, GL, GW]) b.push().translate(x, y0, z);
  S.box(0, 0.55, 0, 72, 2.2, 62, _stone);
  for (let s = 0; s < 5; s++) S.box(0, 1.45 - s * 0.28, 31 + s * 1.15, 52, 0.32, 1.2, _stone);

  M.box(0, 10.2, -4, 66, 17.5, 48, cLimestone);
  for (let i = -5; i <= 5; i++) M.cyl(i * 5.0, 1.6, 26.2, 0.58, 0.54, 15.2, 10, cLimestone);
  M.box(0, 17.6, 26.2, 58, 2.2, 4.4, cLimestone);
  GL.box(0, 9.2, 21.2, 50, 14.5, 0.4, C(COL.glass));
  GW.box(0, 8.8, 20.8, 47, 13.0, 0.2, _warmGlow);

  GL.grid(14, 8, (u, v, out) => {
    const a = lerp(-Math.PI * 0.38, Math.PI * 0.38, u);
    const px = Math.sin(a) * 26.5;
    const py = 18.8 + (Math.cos(a) - Math.cos(Math.PI * 0.38)) * 8.4;
    const pz = lerp(-20, 24, v);
    out[0] = px; out[1] = py; out[2] = pz;
    out[3] = cDome[0]; out[4] = cDome[1]; out[5] = cDome[2];
    out[6] = u * 6; out[7] = v * 6;
  }, [0, 1, 0]);
  for (let k = 0; k <= 6; k++) {
    const pz = lerp(-20, 24, k / 6);
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = lerp(-Math.PI * 0.38, Math.PI * 0.38, i / 10);
      pts.push([Math.sin(a) * 26.6, 18.95 + (Math.cos(a) - Math.cos(Math.PI * 0.38)) * 8.4, pz]);
    }
    M.tube(pts, 0.24, 6, cDarkStone);
  }
  GW.box(0, 16.5, 28.4, 46, 0.42, 0.16, _warmGlow);

  for (const b of [M, S, GL, GW]) b.pop();
  addPlaque('百周年纪念讲堂', x, y0 + 17.6, z + 28.6, 0, 8.8, 1.85, { bg: '#741c16', fg: '#fae29c', border: '#e0bc62' });
  WALK.walls.push({ cx: x, cz: z, hw: 35, hd: 28, rot: 0 });
}

// ---- 3. 五四体育场（实测 298, 769，标准 400m 跑道 + 西侧五四体育中心大看台 + 夜场灯塔）----
function buildMay4thStadium() {
  const x = 298, z = 769, y0 = terrainH(x, z);
  const M = G.modern, S = G.stone, GW = G.glow;
  const cWhite = C('#f0f2f4');

  for (const b of [M, S, GW]) b.push().translate(x, y0, z);
  const ly = 0.08;
  M.box(0, ly, -44, 60, 0.04, 0.32, cWhite);
  M.box(0, ly, 44, 60, 0.04, 0.32, cWhite);
  M.box(-30, ly, 0, 0.32, 0.04, 88, cWhite);
  M.box(30, ly, 0, 0.32, 0.04, 88, cWhite);
  M.box(0, ly, 0, 60, 0.04, 0.32, cWhite);
  const circ = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * TAU; circ.push([Math.cos(a) * 8.8, ly + 0.02, Math.sin(a) * 8.8]); }
  M.tube(circ, 0.14, 4, cWhite);
  for (const sz of [-44, 44]) {
    M.cyl(-3.6, 0, sz, 0.08, 0.08, 2.5, 6, cWhite);
    M.cyl(3.6, 0, sz, 0.08, 0.08, 2.5, 6, cWhite);
    M.box(0, 2.5, sz, 7.3, 0.16, 0.16, cWhite);
  }

  // 西侧宏伟五四体育中心与看台（实测 x≈223, z≈792）
  const sx = -58;
  for (let r = 0; r < 8; r++) {
    S.box(sx - r * 1.35, 0.8 + r * 0.72, 0, 1.4, 1.5 + r * 1.44, 96, r % 2 === 0 ? C('#c6bfb2') : C('#a83a2c'));
  }
  M.box(sx - 6, 11.4, 0, 20, 0.65, 100, C('#eef1f4'));
  for (let k = -3; k <= 3; k++) M.cyl(sx - 12.5, 0, k * 15, 0.46, 0.38, 11.4, 8, C('#b6bcc4'));

  for (const [tx, tz] of [[-56, -80], [56, -80], [-56, 80], [56, 80]]) {
    M.cyl(tx, 0, tz, 0.48, 0.24, 24, 8, C('#8c929a'));
    M.box(tx, 24.4, tz, 5.2, 2.0, 1.0, C('#555b62'));
    GW.box(tx, 24.4, tz + (tz < 0 ? 0.55 : -0.55), 4.6, 1.5, 0.22, _coolGlow);
  }

  for (const b of [M, S, GW]) b.pop();
  WALK.walls.push({ cx: x - 64, cz: z, hw: 10, hd: 50, rot: 0 });
}

// ---- 4. 邱德拔体育馆 · 北京大学游泳馆（实测 457, 669，“中国脊”白色双曲面奥运乒乓球馆 + 西南侧 B2 恒温游泳馆下沉采光入口厅）----
function buildQiudebaGym() {
  const x = 457, z = 669, y0 = terrainH(x, z);
  const M = G.modern, S = G.stone, GL = G.glass, GW = G.glow;
  const cWhite = C('#edf0f3'), cRib = C('#cdd4dc'), cGlass = C('#4b7994');
  const cPoolBlue = C('#38a8d4'), cPoolGlow = C('#7ce6ff');

  for (const b of [M, S, GL, GW]) b.push().translate(x, y0, z).rotY(Math.PI / 2);
  // 宽阔花岗岩基座与环馆石阶
  S.box(0, 0.4, 0, 96, 1.6, 76, _stone);
  // 主馆通透玻璃幕墙 + 外围斜柱钢骨结构
  M.box(0, 5.2, 0, 88, 9.6, 68, C('#c6c3bb'));
  GL.box(0, 5.4, 0, 88.6, 7.2, 68.6, cGlass);
  GW.box(0, 5.4, 0, 87.2, 4.8, 67.2, _coolGlow);
  for (let i = -5; i <= 5; i++) {
    const px = i * 8.2;
    M.cyl(px, 0.8, 34.8, 0.42, 0.34, 9.8, 8, cWhite);
    M.cyl(px, 0.8, -34.8, 0.42, 0.34, 9.8, 8, cWhite);
  }
  for (let j = -3; j <= 3; j++) {
    const pz = j * 10.2;
    M.cyl(44.8, 0.8, pz, 0.42, 0.34, 9.8, 8, cWhite);
    M.cyl(-44.8, 0.8, pz, 0.42, 0.34, 9.8, 8, cWhite);
  }

  // “中国脊”白色双曲面马鞍形大屋盖（含纵向钢骨肋条与顶部贯通玻璃脊）
  M.grid(18, 14, (u, v, out) => {
    const px = lerp(-49, 49, u), pz = lerp(-38, 38, v);
    const nx = (u - 0.5) * 2, nz = (v - 0.5) * 2;
    const py = 10.2 + (1 - nz * nz * 0.78) * 11.4 + nx * nx * 2.6;
    out[0] = px; out[1] = py; out[2] = pz;
    out[3] = cWhite[0]; out[4] = cWhite[1]; out[5] = cWhite[2];
    out[6] = u * 8; out[7] = v * 8;
  }, [0, 1, 0]);
  for (let k = -4; k <= 4; k++) {
    const u = (k + 4) / 8, px = lerp(-48, 48, u), nx = (u - 0.5) * 2;
    const pts = [];
    for (let j = 0; j <= 10; j++) {
      const v = j / 10, pz = lerp(-37, 37, v), nz = (v - 0.5) * 2;
      pts.push([px, 10.42 + (1 - nz * nz * 0.78) * 11.4 + nx * nx * 2.6, pz]);
    }
    M.tube(pts, 0.24, 6, cRib);
  }
  GL.box(0, 21.8, 0, 92, 1.5, 3.8, C(COL.glassLite));
  GW.box(0, 21.4, 0, 88, 0.6, 2.4, _coolGlow);
  for (const b of [M, S, GL, GW]) b.pop();

  // 西南侧：北京大学游泳馆（B2 层室内恒温标准 50m 泳池）下沉入口采光厅（对应 OSM WAY 1092504034：418, 700）
  const sx = 419, sz = 700, sy0 = terrainH(sx, sz);
  for (const b of [M, S, GL, GW]) b.push().translate(sx, sy0, sz);
  S.box(0, 0.35, 0, 24, 1.2, 38, _stone);
  // 下沉入口石阶与浅水蓝玻璃采光中庭（一眼辨识 B2 层恒温游泳馆所在！）
  M.box(0, 3.2, 0, 21, 5.4, 34, cWhite);
  GL.box(0, 3.4, 0, 21.4, 4.4, 34.4, cPoolBlue);
  GW.box(0, 2.8, 0, 19.6, 2.2, 31.6, cPoolGlow);
  // 弧形水波金属骨架采光屋顶
  GL.grid(10, 10, (u, v, out) => {
    const px = lerp(-11.2, 11.2, u), pz = lerp(-18, 18, v);
    const nx = (u - 0.5) * 2;
    const py = 5.9 + (1 - nx * nx) * 2.2;
    out[0] = px; out[1] = py; out[2] = pz;
    out[3] = cPoolBlue[0]; out[4] = cPoolBlue[1]; out[5] = cPoolBlue[2];
    out[6] = u * 4; out[7] = v * 6;
  }, [0, 1, 0]);
  for (let k = -3; k <= 3; k++) {
    const pz = k * 5.4, pts = [];
    for (let i = 0; i <= 8; i++) {
      const nx = (i / 8) * 2 - 1;
      pts.push([nx * 11.2, 6.02 + (1 - nx * nx) * 2.2, pz]);
    }
    M.tube(pts, 0.16, 6, cWhite);
  }
  // 西侧下沉台阶引道
  for (let s = 0; s < 4; s++) S.box(-12.2 - s * 0.75, 0.72 - s * 0.18, 0, 0.78, 0.24, 14, _stone);
  for (const b of [M, S, GL, GW]) b.pop();

  // 清晰挂牌：主馆「邱德拔体育馆」+ 西南侧游泳馆入口「北京大学游泳馆」
  addPlaque('邱德拔体育馆', x - 35.2, y0 + 9.2, z - 6, -Math.PI / 2, 7.6, 1.65, { bg: '#20364c', fg: '#f6e29c', border: '#c9a652' });
  addPlaque('北京大学游泳馆', sx - 11.0, sy0 + 5.6, sz, -Math.PI / 2, 6.8, 1.55, { bg: '#154d74', fg: '#d8f4ff', border: '#66c8ee' });
  WALK.walls.push({ cx: x, cz: z, hw: 36, hd: 47, rot: 0 });
  WALK.walls.push({ cx: sx, cz: sz, hw: 12, hd: 19, rot: 0 });
}

// ---- 5. 东校门(512,283)、东南门(498,507)、南校门(159,900)、西南门(-349,769) ----
function buildModernGates() {
  const M = G.modern, S = G.stone, GW = G.glow;

  // 东校门（实测 512, 283）
  const ey = terrainH(512, 283);
  for (const b of [M, S, GW]) b.push().translate(512, ey, 283).rotY(Math.PI / 2);
  S.box(-10, 2.8, 0, 6.5, 5.6, 2.4, _stone);
  S.box(10, 2.8, 0, 6.5, 5.6, 2.4, _stone);
  M.box(0, 6.4, 0, 28, 1.8, 3.2, C('#6d241c'));
  GW.box(0, 5.5, 0, 24, 0.25, 0.4, _warmGlow);
  for (const b of [M, S, GW]) b.pop();
  addPlaque('北京大学', 513.7, ey + 6.4, 283, Math.PI / 2, 5.4, 1.55, { bg: '#6d241c', fg: '#f8df8c', border: '#e0bc62' });

  // 东南门（实测 498, 507）
  const sey = terrainH(498, 507);
  S.box(498, sey + 2.4, 498, 2.4, 4.8, 4.4, _stone);
  S.box(498, sey + 2.4, 516, 2.4, 4.8, 4.4, _stone);
  M.box(498, sey + 5.2, 507, 2.8, 1.2, 22, C('#6d241c'));

  // 南校门（实测 159, 900）
  const ny = terrainH(159, 900);
  for (const b of [M, S, GW]) b.push().translate(159, ny, 900);
  S.box(-9, 2.6, 0, 5.5, 5.2, 2.2, _stone);
  S.box(9, 2.6, 0, 5.5, 5.2, 2.2, _stone);
  M.box(0, 5.8, 0, 24, 1.5, 2.8, C('#7b261e'));
  for (const b of [M, S, GW]) b.pop();
  addPlaque('北京大学', 159, ny + 5.8, 901.5, 0, 5.0, 1.45, { bg: '#7b261e', fg: '#f8df8c', border: '#e0bc62' });
}

// ---- 3b. 一体体育场（东操场，实测 218, -67，紧邻第一体育馆东侧）+ 二体/五四室外球场 ----
function buildYitiField() {
  const x = 218, z = -67, y0 = terrainH(x, z);
  const M = G.modern, S = G.stone, GW = G.glow;
  const cWhite = C('#f0f2f4');

  for (const b of [M, S, GW]) b.push().translate(x, y0, z);
  const ly = 0.08;
  // 足球场白线与中圈
  M.box(0, ly, -38, 52, 0.04, 0.3, cWhite);
  M.box(0, ly, 38, 52, 0.04, 0.3, cWhite);
  M.box(-26, ly, 0, 0.3, 0.04, 76, cWhite);
  M.box(26, ly, 0, 0.3, 0.04, 76, cWhite);
  M.box(0, ly, 0, 52, 0.04, 0.3, cWhite);
  const circ = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * TAU; circ.push([Math.cos(a) * 7.5, ly + 0.02, Math.sin(a) * 7.5]); }
  M.tube(circ, 0.13, 4, cWhite);
  // 南北球门
  for (const sz of [-38, 38]) {
    M.cyl(-3.5, 0, sz, 0.08, 0.08, 2.4, 6, cWhite);
    M.cyl(3.5, 0, sz, 0.08, 0.08, 2.4, 6, cWhite);
    M.box(0, 2.4, sz, 7.1, 0.15, 0.15, cWhite);
  }
  // 西侧靠第一体育馆一侧的阶梯看台
  for (let r = 0; r < 5; r++) {
    S.box(-45.5 - r * 1.15, 0.45 + r * 0.55, 0, 1.15, 0.9 + r * 1.1, 64, r % 2 === 0 ? C('#c8c1b4') : C('#a83a2c'));
  }
  // 四角夜场照明灯杆
  for (const [tx, tz] of [[-44, -64], [44, -64], [-44, 64], [44, 64]]) {
    M.cyl(tx, 0, tz, 0.34, 0.18, 19, 7, C('#8c929a'));
    M.box(tx, 19.3, tz, 3.8, 1.4, 0.8, C('#555b62'));
    GW.box(tx, 19.3, tz + (tz < 0 ? 0.45 : -0.45), 3.2, 1.1, 0.2, _coolGlow);
  }
  for (const b of [M, S, GW]) b.pop();

  // 五四篮球场(315,666) & 二体篮球场(-61,432) 篮球架
  for (const [cx, cz, cnt] of [[315, 666, 4], [-61, 432, 2]]) {
    const cy = terrainH(cx, cz);
    for (let i = 0; i < cnt; i++) {
      const bx = cx + (i - (cnt - 1) / 2) * 26;
      for (const sz of [-13, 13]) {
        M.cyl(bx, cy, cz + sz, 0.1, 0.08, 3.2, 6, C('#444b52'));
        M.box(bx, cy + 3.25, cz + sz - Math.sign(sz) * 0.7, 1.8, 1.1, 0.12, cWhite);
      }
    }
  }
}

function buildModernLandmarks() {
  // 图书馆已由 06c_osm_buildings.js 按真实 140m×130m OSM 轮廓精准构建
  buildCentennialHall();
  buildMay4thStadium();
  buildYitiField();
  buildQiudebaGym();
  buildModernGates();
}
