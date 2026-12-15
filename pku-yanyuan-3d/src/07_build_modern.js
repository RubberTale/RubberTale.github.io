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

// ---- 1. 北京大学图书馆（参照 1998 关肇邺院士设计实景照片 1:1 精雕：
//         东楼中央宏伟浅灰筒瓦歇山大屋顶 + 正脊内卷大吻兽 + 现代几何穿插梁架斗拱 + 邓小平黑底金字匾额 +
//         弧拱形东门雨棚 + 十级花岗岩大台阶 + 门口一对百年校庆青石石狮与修剪松柏球 +
//         南北两侧通过架空透空连廊衔接、四角攒尖顶相对独立的「北阁（北配楼）」与「南阁（南配楼）」+
//         西侧 1975 三翼“E”字形采光天井西楼旧馆）----
function buildLibrary() {
  const z0 = 306.8, y0 = terrainH(46, z0);
  const M = G.modern, A = G.arch, R = G.roof, S = G.stone, GL = G.glass, GW = G.glow;
  const cGranite = C('#d6d2c9');       // 东楼标志性浅灰白花岗岩立面
  const cGraniteLite = C('#e6e3dc');   // 立柱与线脚亮灰白石材
  const cDarkSpandrel = C('#555a60');  // 实景中央三开间深灰花岗岩窗间横梁
  const cRoofLib = C('#777e86');       // 实景浅银灰筒瓦屋面
  const cRoofDark = C('#545a62');      // 屋脊与大吻兽深灰瓦色
  const cGlass = C('#456f8a');         // 蓝灰阅览大窗
  const cLion = C('#9c9a92');          // 青石雄狮与须弥高座
  const cShrub = C('#2e5230');         // 门前两侧修剪浑圆松柏球

  for (const b of [M, A, R, S, GL, GW]) b.push().translate(0, y0, z0);

  // =========================================================================
  // A. 东楼中央主殿（x ∈ [22, 73.5], z_rel ∈ [-24, +24]，高耸五层歇山大屋顶主区）
  // =========================================================================
  S.box(47.5, 0.7, 0, 53.5, 2.6, 77.6, _stone); // 贯穿东楼基座台基（z_rel ∈ [-38.8, +38.8]）
  // 中央五开间高耸核心体（y = 2.0 .. 20.4m）
  M.box(47.5, 11.2, 0, 50.0, 18.4, 46.8, cGranite);
  // 东立面（x = 72.6）中央五开间巨型浅灰白花岗岩通天方柱（6 根主柱分隔 5 开间，间距 8.8m）
  const bayW = 8.8;
  for (let i = -2.5; i <= 2.5; i += 1) {
    const bz = i * bayW;
    M.box(72.75, 11.2, bz, 1.35, 18.4, 1.45, cGraniteLite);
    M.box(22.35, 11.2, bz, 1.15, 18.4, 1.35, cGraniteLite);
  }
  // 实景精髓：中央三开间深灰花岗岩窗间梁 + 细密方格蓝灰大窗 + 三层上方灰瓦小披檐！
  for (let bi = -2; bi <= 2; bi++) {
    const bz = bi * bayW;
    const isMid3 = Math.abs(bi) <= 1;
    for (let f = 0; f < 4; f++) {
      const fy = 4.6 + f * 3.8;
      // 窗间横梁（中三间深灰石材，外两间浅灰石材，与实景照片完全一致）
      M.box(72.55, fy - 1.75, bz, 0.75, 1.25, bayW - 1.3, isMid3 ? cDarkSpandrel : cGraniteLite);
      const lit = hash2(bi * 17 + 9, f * 23 + 5) < 0.76;
      (lit ? GW : GL).box(72.42, fy, bz, 0.22, 2.35, bayW - 1.55, lit ? _coolGlow : cGlass);
      // 传统中式十字白色细窗棂
      M.box(72.56, fy, bz, 0.14, 2.38, 0.16, cGraniteLite);
      M.box(72.56, fy, bz - 2.1, 0.14, 2.38, 0.14, cGraniteLite);
      M.box(72.56, fy, bz + 2.1, 0.14, 2.38, 0.14, cGraniteLite);
      M.box(72.56, fy + 0.45, bz, 0.14, 0.14, bayW - 1.5, cGraniteLite);
    }
    // 实景标志：中央三开间第 3 层窗顶一排精致灰瓦小披檐！
    if (isMid3) {
      R.box(73.25, 14.35, bz, 1.25, 0.34, bayW - 1.35, cRoofLib);
    }
  }
  // 实景标志：大屋顶檐下现代几何穿插梁架斗拱（人字形浅灰石材斜撑与挑梁，展现现代结构力度！）
  M.box(72.9, 19.85, 0, 1.4, 0.65, 47.4, cGraniteLite);
  for (let k = -5; k <= 5; k++) {
    const kz = k * 4.4;
    M.box(73.6, 20.3, kz, 2.2, 0.42, 0.42, cGraniteLite);
    // 左右对称三角形穿插斜撑
    M.push().translate(73.3, 19.6, kz);
    M.box(0, 0.35, -0.85, 1.3, 0.24, 1.7, cGranite);
    M.box(0, 0.35, 0.85, 1.3, 0.24, 1.7, cGranite);
    M.pop();
  }
  // 中央宏伟浅灰筒瓦歇山大屋顶（南北宽 48.5m，东西深 44m，飞檐高挑）
  R.push().translate(47.5, 0, 0).rotY(Math.PI / 2);
  roofGeo(R, { w: 48.6, d: 44.0, ov: 3.3, h: 8.2, y: 20.55, c: cRoofLib, type: 'x', up: 1.42 });
  // 实景照片标志：正脊两端严丝合缝锚定高耸内卷的大吻兽剪影（Rm = 13.62）！
  for (const s of [-1, 1]) {
    R.box(s * 13.55, 29.25, 0, 1.15, 1.75, 0.88, cRoofDark);
    R.box(s * 12.85, 30.15, 0, 1.35, 0.68, 0.80, cRoofDark); // 向内卷曲的吻尾
  }
  R.pop();
  // 中央主屋顶西侧阳光大厅玻璃采光金字塔顶
  GL.prism(33.5, 21.0, 0, 11.5, 4.2, 4, C(COL.glassLite), { rot: Math.PI / 4, r2: 0.25 });
  GW.box(33.5, 19.8, 0, 14.0, 1.2, 14.0, _warmGlow);

  // =========================================================================
  // B. 东楼主馆南北退台四层翼肩 + 转角多面阳台柱（对应实景照片主屋顶左右两侧退台体块！）
  // =========================================================================
  for (const s of [-1, 1]) {
    const wz = s * 30.8; // z_rel ∈ [±23.4 .. ±38.2]，宽 14.8m，高 4 层（y = 2.0 .. 16.2m）
    M.box(48.2, 9.1, wz, 50.6, 14.2, 14.8, cGranite);
    M.box(48.2, 16.35, wz, 51.2, 0.55, 15.3, cGraniteLite); // 平顶女儿墙压顶
    R.box(48.2, 16.12, wz, 49.8, 0.25, 14.2, C('#aca79c'));
    // 东立面竖向花岗岩网格柱与三开间大窗
    for (let j = -1; j <= 1; j++) {
      const jz = wz + j * 4.6;
      M.box(73.6, 9.1, jz - 2.25, 0.75, 14.2, 0.65, cGraniteLite);
      for (let f = 0; f < 3; f++) {
        const fy = 5.4 + f * 3.6;
        M.box(73.55, fy - 1.65, jz, 0.65, 0.85, 4.1, cGraniteLite);
        const lit = hash2(j * 13 + s * 5, f * 19 + 3) < 0.72;
        (lit ? GW : GL).box(73.45, fy, jz, 0.18, 2.25, 3.7, lit ? _coolGlow : cGlass);
      }
    }
    M.box(73.6, 9.1, wz + 6.9, 0.75, 14.2, 0.75, cGraniteLite);
    // 实景照片细节：主殿与退台两翼交界处的三层转角白色半露阳台（z_rel = ±23.2）
    const czBal = s * 23.0;
    for (let f = 0; f < 3; f++) {
      const by = 4.2 + f * 3.8;
      M.box(73.9, by, czBal, 1.9, 0.35, 3.2, cGraniteLite);
      M.box(74.75, by + 0.58, czBal, 0.16, 0.82, 3.1, cGraniteLite);
    }
    M.cyl(74.65, 2.0, czBal - s * 1.4, 0.22, 0.22, 14.2, 6, cGraniteLite);
    M.cyl(74.65, 2.0, czBal + s * 1.4, 0.22, 0.22, 14.2, 6, cGraniteLite);
  }

  // =========================================================================
  // C. 东门弧拱雨棚、十级宽阔花岗岩大台阶、门口一对百年校庆青石石狮与修剪松柏球
  // =========================================================================
  // 门前高台前坪（x = 73 .. 82.5，宽 42m）+ 10 级宽阔花岗岩礼仪大台阶（x = 82.5 .. 91.5）
  S.box(78.2, 0.95, 0, 9.8, 1.95, 42.0, cGraniteLite);
  for (let st = 0; st < 9; st++) {
    const sx = 83.4 + st * 0.88;
    const sh = 1.92 * (1 - (st + 0.5) / 9);
    S.box(sx, sh * 0.5, 0, 0.92, sh, 40.5, st % 2 === 0 ? cGraniteLite : cGranite);
  }
  // 东门标志性弧拱形现代中式雨棚（x = 75.8，灰瓦曲拱顶 + 洁白弧形挑檐 + 深色门厅立柱）
  M.cyl(76.8, 1.95, -5.2, 0.42, 0.42, 3.6, 8, cDarkSpandrel);
  M.cyl(76.8, 1.95, 5.2, 0.42, 0.42, 3.6, 8, cDarkSpandrel);
  GL.box(72.8, 3.8, 0, 0.35, 3.7, 11.5, cGlass);
  GW.box(72.55, 3.7, 0, 0.2, 3.3, 9.8, _warmGlow);
  // 弧拱雨棚曲面（中间拱起 y = 5.4 -> 6.8m，两侧平展挑翼）
  M.grid(6, 12, (u, v, out) => {
    const px = lerp(72.6, 78.4, u);
    const nz = (v - 0.5) * 2; // -1 .. 1
    const pz = nz * 7.6;
    const arch = Math.abs(nz) < 0.72 ? Math.cos((nz / 0.72) * (Math.PI / 2)) * 1.45 : 0;
    out[0] = px; out[1] = 5.35 + arch; out[2] = pz;
    out[3] = cGraniteLite[0]; out[4] = cGraniteLite[1]; out[5] = cGraniteLite[2];
    out[6] = u; out[7] = v;
  }, [0.15, 1, 0]);
  R.grid(6, 12, (u, v, out) => {
    const px = lerp(72.7, 78.2, u);
    const nz = (v - 0.5) * 2;
    const pz = nz * 7.3;
    const arch = Math.abs(nz) < 0.72 ? Math.cos((nz / 0.72) * (Math.PI / 2)) * 1.45 : 0;
    out[0] = px; out[1] = 5.58 + arch; out[2] = pz;
    out[3] = cRoofLib[0]; out[4] = cRoofLib[1]; out[5] = cRoofLib[2];
    out[6] = u * 2; out[7] = v * 4;
  }, [0.15, 1, 0]);
  // 雨棚两侧方形黑框宫灯石柱（实景照片门廊左右各一盏方形庭院灯）
  for (const s of [-1, 1]) {
    S.box(76.2, 3.2, s * 9.2, 0.95, 2.5, 0.95, cGranite);
    M.box(76.2, 4.85, s * 9.2, 0.72, 0.85, 0.72, C('#2c3034'));
    GW.box(76.2, 4.85, s * 9.2, 0.52, 0.62, 0.52, _warmGlow);
  }

  // ★ 门口一对百年校庆青石石狮子（对照实景照片：对称矗立于大台阶南北两侧高方座上，面向正东 +X！）
  for (const s of [-1, 1]) {
    const lx = 84.6, lz = s * 14.2;
    // 三层厚重青灰花岗岩须弥高基座（实景照片中底座高约 2.3m，四角被学子摩挲得温润厚重）
    S.box(lx, 0.42, lz, 2.75, 0.84, 2.45, cLion);
    S.box(lx, 1.32, lz, 2.25, 1.05, 2.02, C('#8c8a82'));
    S.box(lx, 2.02, lz, 2.52, 0.38, 2.26, cLion);
    // 威武蹲踞石狮（面向 +X 东方：昂首挺胸、卷鬣宽肩、前爪踏球/幼狮）
    S.sphere(lx - 0.18, 2.86, lz, 0.92, 0.88, 0.74, 10, 8, cLion);      // 雄健狮躯
    S.sphere(lx + 0.26, 3.68, lz, 0.64, 0.66, 0.62, 10, 8, cLion);      // 昂扬狮首
    S.sphere(lx + 0.05, 3.74, lz, 0.52, 0.72, 0.72, 8, 6, C('#8a8880'));// 满头螺髻卷鬣
    S.box(lx + 0.72, 3.56, lz, 0.36, 0.28, 0.46, cLion);                // 张口狮吻
    S.cyl(lx + 0.56, 2.20, lz - 0.36, 0.21, 0.18, 1.02, 7, cLion);      // 左前肢
    S.cyl(lx + 0.56, 2.20, lz + 0.36, 0.21, 0.18, 1.02, 7, cLion);      // 右前肢
    S.sphere(lx + 0.76, 2.42, lz + s * 0.32, 0.28, 0.28, 0.28, 8, 6, cLion); // 足下绣球/幼狮
    S.sphere(lx - 0.82, 2.75, lz, 0.34, 0.52, 0.28, 7, 5, cLion);       // 上卷狮尾

    // 石狮外侧实景同款：硕大浑圆修剪松柏球（高约 4.5m，紧贴台阶南北两端草坪角！）
    A.push().translate(88.2, 0, s * 20.2);
    S.box(0, 0.25, 0, 5.4, 0.5, 5.4, cGranite);
    A.sphere(0, 2.35, 0, 2.45, 2.25, 2.45, 12, 9, cShrub);
    A.sphere(0, 3.65, 0, 1.65, 1.45, 1.65, 10, 8, C('#38623a'));
    A.pop();

    // 东广场弧形草坪黑铁艺矮护栏（还原实景照片前景左右两侧铁艺围栏）
    for (let r = 0; r < 7; r++) {
      const rx = 93.5 + r * 2.8, rz = s * (16.5 + r * 1.15);
      M.box(rx, 0.38, rz, 0.09, 0.76, 0.09, C('#262c30'));
      if (r < 6) {
        const nrx = 93.5 + (r + 1) * 2.8, nrz = s * (16.5 + (r + 1) * 1.15);
        const ang = Math.atan2(nrz - rz, nrx - rx), seg = Math.hypot(nrx - rx, nrz - rz);
        M.push().translate((rx + nrx) * 0.5, 0.68, (rz + nrz) * 0.5).rotY(-ang);
        M.box(0, 0, 0, seg, 0.07, 0.07, C('#262c30'));
        M.box(0, -0.34, 0, seg, 0.05, 0.05, C('#262c30'));
        M.pop();
      }
    }
  }

  // =========================================================================
  // D. 相对独立的「北阁（北配楼）」与「南阁（南配楼）」+ 架空二层透空连廊！
  //    （实测坐标：北阁中心 (83, 253.0)，南阁中心 (83, 360.6)，与主区留出 5.4m 清晰独立间距，
  //      仅以二层玻璃飞廊相连，各自冠以独立四角攒尖灰瓦亭阁屋顶！）
  // =========================================================================
  for (const s of [-1, 1]) {
    const px = 83.2, pz = s * 54.4; // 北阁 z_rel = -54.4 (z=252.4)，南阁 z_rel = +54.4 (z=361.2)
    const pw = 22.4, pd = 22.4, ph = 10.6; // 独立三层方形亭阁体量，显著低于主楼以显层次
    // 独立花岗岩台基与朝向内广场/东侧的独立台阶入口
    S.box(px, 0.55, pz, pd + 2.2, 1.5, pw + 2.2, _stone);
    for (let st = 0; st < 4; st++) {
      S.box(px, 1.2 - st * 0.28, pz - s * (pw / 2 + 1.1 + st * 0.55), 7.6, 0.3, 0.58, cGraniteLite);
    }
    // 阁楼四面立柱与明快玻璃花格窗
    M.box(px, 1.3 + ph / 2, pz, pd, ph, pw, cGranite);
    for (let k = -2; k <= 2; k++) {
      const off = k * 4.8;
      M.box(px + pd / 2 + 0.15, 1.3 + ph / 2, pz + off, 0.65, ph, 0.72, cGraniteLite);
      M.box(px - pd / 2 - 0.15, 1.3 + ph / 2, pz + off, 0.65, ph, 0.72, cGraniteLite);
      M.box(px + off, 1.3 + ph / 2, pz + pw / 2 + 0.15, 0.72, ph, 0.65, cGraniteLite);
      M.box(px + off, 1.3 + ph / 2, pz - pw / 2 - 0.15, 0.72, ph, 0.65, cGraniteLite);
    }
    for (let f = 0; f < 3; f++) {
      const fy = 3.2 + f * 3.3;
      M.box(px, fy - 1.45, pz, pd + 0.4, 0.55, pw + 0.4, cGraniteLite);
      for (let k = -1.5; k <= 1.5; k += 1) {
        const ko = k * 4.8;
        const lit = hash2(k * 11 + s * 7, f * 17 + 1) < 0.74;
        const B = lit ? GW : GL, wc = lit ? _warmGlow : cGlass;
        B.box(px + pd / 2 + 0.06, fy, pz + ko, 0.14, 2.0, 3.6, wc);
        B.box(px - pd / 2 - 0.06, fy, pz + ko, 0.14, 2.0, 3.6, wc);
        B.box(px + ko, fy, pz + pw / 2 + 0.06, 3.6, 2.0, 0.14, wc);
        B.box(px + ko, fy, pz - pw / 2 - 0.06, 3.6, 2.0, 0.14, wc);
      }
    }
    // ★ 关肇邺原设计标志：南北配楼（南阁/北阁）独立四角攒尖灰瓦屋顶 + 攒尖宝顶！
    R.push().translate(px, 0, pz);
    roofGeo(R, { w: pd + 0.6, d: pw + 0.6, ov: 2.0, h: 5.4, y: 1.3 + ph, c: cRoofLib, type: 'w', up: 1.05 });
    R.cyl(0, 1.3 + ph + 5.25, 0, 0.65, 0.35, 0.65, 8, cRoofDark);
    R.cyl(0, 1.3 + ph + 5.9, 0, 0.28, 0.06, 0.95, 8, cRoofDark);
    R.pop();

    // ★ 架空透空连廊（连接主区 z_rel=±38.2 与南北阁内侧墙 z_rel=±43.2，跨度 5.2m，底层完全镂空可通行，二层通透玻璃连桥 + 灰瓦廊顶！）
    const bx = 73.2, bz = s * 40.7, bSpan = 5.6;
    // 连廊底层独立廊柱（底层架空通透，直观体现南北阁与主区的空间独立性！）
    for (const cxOff of [-2.4, 2.4]) {
      M.cyl(bx + cxOff, 0.5, bz - s * 1.8, 0.32, 0.32, 4.1, 8, cGraniteLite);
      M.cyl(bx + cxOff, 0.5, bz + s * 1.8, 0.32, 0.32, 4.1, 8, cGraniteLite);
    }
    // 二层架空连桥底板、两侧通透落地玻璃窗与小巧灰瓦双坡连廊顶
    M.box(bx, 4.6, bz, 5.8, 0.48, bSpan + 0.4, cGraniteLite);
    GL.box(bx, 6.2, bz, 5.4, 2.75, bSpan + 0.2, cGlass);
    GW.box(bx, 6.1, bz, 4.6, 2.2, bSpan, _warmGlow);
    M.box(bx, 7.72, bz, 6.0, 0.38, bSpan + 0.4, cGraniteLite);
    R.push().translate(bx, 0, bz).rotY(Math.PI / 2);
    roofGeo(R, { w: bSpan + 0.8, d: 5.8, ov: 0.75, h: 1.45, y: 7.9, c: cRoofLib, type: 'y', up: 0.35 });
    R.pop();
  }

  // =========================================================================
  // E. 西区（1975 西楼旧馆：真实 OSM 三翼“E”字形书库与两处静谧采光内院，x ∈ [-40, 22.5]）
  // =========================================================================
  const wH = 14.2;
  // 南北贯通脊楼（x ∈ [4, 22.5], z_rel ∈ [-43, +56]）
  M.box(13.2, 0.8 + wH / 2, 6.5, 18.6, wH, 98.0, C('#dcd6c8'));
  R.box(13.2, 0.9 + wH, 6.5, 19.4, 0.55, 98.8, cRoofLib);
  // 向西伸向静园的三道“E”字形书库翼楼（北翼 z_rel=-38，中翼 z_rel=7，南翼 z_rel=50）
  const fingers = [[-38.0, 13.8, false], [7.0, 23.6, true], [50.0, 15.6, false]];
  for (const [fz, fw, hasBigRoof] of fingers) {
    M.box(-17.5, 0.8 + wH / 2, fz, 44.0, wH, fw, C('#dcd6c8'));
    for (let f = 0; f < 4; f++) {
      const fy = 2.8 + f * 3.3;
      for (let ix = -35; ix <= 0; ix += 5.2) {
        const lit = hash2(ix * 7 + fz, f * 13 + 3) < 0.68;
        const B = lit ? GW : GL, wc = lit ? _warmGlow : cGlass;
        B.box(ix, fy, fz + fw / 2 + 0.06, 3.4, 1.9, 0.12, wc);
        B.box(ix, fy, fz - fw / 2 - 0.06, 3.4, 1.9, 0.12, wc);
      }
    }
    if (hasBigRoof) {
      // 西门中轴经典歇山灰瓦屋顶（面向静园草坪）
      R.push().translate(-17.5, 0, fz);
      roofGeo(R, { w: 44.4, d: fw + 0.4, ov: 1.4, h: 4.5, y: 0.85 + wH, c: cRoofLib, type: 'x', up: 0.72 });
      R.pop();
    } else {
      R.box(-17.5, 0.9 + wH, fz, 44.8, 0.55, fw + 0.8, cRoofLib);
    }
  }

  for (const b of [M, A, R, S, GL, GW]) b.pop();

  // =========================================================================
  // F. 高清牌匾：东门邓小平黑底金字巨匾 + 南阁/北阁独立匾额 + 西门匾额 + 碰撞体积
  // =========================================================================
  addPlaque('北京大学图书馆', 73.65, y0 + 18.85, z0, Math.PI / 2, 9.6, 2.25, { bg: '#181b1e', fg: '#eac25e', border: '#8e7438' });
  addPlaque('北配楼 · 北阁', 83.2, y0 + 10.6, z0 - 54.4 + 11.45, 0, 4.6, 1.2, { bg: '#222830', fg: '#f2d98b', border: '#a88c4a' });
  addPlaque('南配楼 · 南阁', 83.2, y0 + 10.6, z0 + 54.4 - 11.45, Math.PI, 4.6, 1.2, { bg: '#222830', fg: '#f2d98b', border: '#a88c4a' });
  addPlaque('北京大学图书馆（西门）', -39.8, y0 + 13.6, z0 + 7.0, -Math.PI / 2, 6.8, 1.5, { bg: '#242a30', fg: '#f2d98b', border: '#a88c4a' });

  WALK.walls.push({ cx: 48, cz: z0, hw: 26.5, hd: 39.2, rot: 0 });
  WALK.walls.push({ cx: 83.2, cz: z0 - 54.4, hw: 11.8, hd: 11.8, rot: 0 });
  WALK.walls.push({ cx: 83.2, cz: z0 + 54.4, hw: 11.8, hd: 11.8, rot: 0 });
  WALK.walls.push({ cx: -9, cz: z0 + 6, hw: 31.5, hd: 50.0, rot: 0 });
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
  buildLibrary();
  buildCentennialHall();
  buildMay4thStadium();
  buildYitiField();
  buildQiudebaGym();
  buildModernGates();
}
