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

// ---- 2. 百周年纪念讲堂（参照关肇邺院士原设计、OpenStreetMap 实测多边形与多角度实景照片 1:1 精雕：
//         两翼沿正交轴线前伸抱合 + 主立面 45° 切角迎向东南开阔广场与圆形下沉旱喷泉池 +
//         九开间双层通高双拼镂槽花岗岩方柱廊 + 二层梯形斜切深凹高窗 + 中央如意卷草云纹浮雕石匾「百周年纪念讲堂 1898—1998」 +
//         左右两翼八角花窗门廊、底层挑空穿廊门洞与三层青灰筒瓦四坡庑殿顶角楼 + 东侧四季庭院与跨街步桥 +
//         中央高耸阶梯退台耳楼与主舞台塔楼（正中标志性井字八角窗 + 左右六道竖向深凹槽窗 + 青灰筒瓦四坡塔顶））----
function makeHallReliefTex() {
  return canvasTex(512, 272, (g, w, h) => {
    // 1. 浅暖灰白花岗岩石材基底与细微颗粒肌理
    g.fillStyle = '#cfc9be';
    g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = (hash2(x * 3 + 11, y * 5 + 17) - 0.5) * 20 + (fbm(x * 0.04, y * 0.04, 3) - 0.5) * 18;
        const i = (y * w + x) * 4;
        img.data[i] = clamp(206 + n, 0, 255);
        img.data[i + 1] = clamp(200 + n, 0, 255);
        img.data[i + 2] = clamp(189 + n, 0, 255);
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // 2. 双层石雕凹槽外框与内框（左上受光高光、右下石雕深影）
    const bevelRect = (rx, ry, rw, rh, lw, hi, lo) => {
      g.lineWidth = lw;
      g.strokeStyle = lo;
      g.beginPath(); g.moveTo(rx, ry + rh); g.lineTo(rx, ry); g.lineTo(rx + rw, ry); g.stroke();
      g.strokeStyle = hi;
      g.beginPath(); g.moveTo(rx + rw, ry); g.lineTo(rx + rw, ry + rh); g.lineTo(rx, ry + rh); g.stroke();
    };
    bevelRect(8, 8, w - 16, h - 16, 4, '#ece7dc', '#7d786f');
    bevelRect(48, 44, w - 96, h - 88, 3.5, '#7d786f', '#ece7dc');

    // 3. 四周如意卷草祥云纹石雕浮雕宽边带（还原实景照片标志性卷云纹浮雕石框）
    const drawCloudScroll = (cx, cy, sx, sy, horiz) => {
      g.save();
      g.translate(cx, cy);
      g.scale(sx, sy);
      if (!horiz) g.rotate(Math.PI / 2);
      for (const [ox, oy, col, lw] of [[-1.6, -1.6, '#eae4d8', 4.2], [1.5, 1.5, '#78736a', 3.8], [0, 0, '#bdb6aa', 2.8]]) {
        g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-24 + ox, 4 + oy);
        g.bezierCurveTo(-18 + ox, -12 + oy, -4 + ox, -12 + oy, 0 + ox, 0 + oy);
        g.bezierCurveTo(4 + ox, 12 + oy, 18 + ox, 12 + oy, 24 + ox, -4 + oy);
        g.stroke();
        g.beginPath();
        g.arc(-11 + ox, -2 + oy, 5.2, 0.3, Math.PI * 1.65);
        g.stroke();
        g.beginPath();
        g.arc(11 + ox, 2 + oy, 5.2, Math.PI * 1.3, Math.PI * 2.65);
        g.stroke();
      }
      g.restore();
    };
    for (let x = 80; x <= w - 80; x += 58) {
      drawCloudScroll(x, 26, 1, 0.88, true);
      drawCloudScroll(x, h - 26, 1, -0.88, true);
    }
    for (let y = 78; y <= h - 78; y += 58) {
      drawCloudScroll(28, y, 0.88, 1, false);
      drawCloudScroll(w - 28, y, -0.88, 1, false);
    }

    // 4. 匾心石雕阳刻书法：「百周年纪念讲堂」与「1898 — 1998」
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 54px "STKaiti","KaiTi","Kaiti SC","Noto Serif CJK SC","SimSun",serif';
    g.fillStyle = '#ece6db';
    g.fillText('百周年纪念讲堂', w / 2 - 1.8, h / 2 - 17.8);
    g.fillStyle = '#5a554e';
    g.fillText('百周年纪念讲堂', w / 2 + 2.0, h / 2 - 14.0);
    g.fillStyle = '#9b9489';
    g.fillText('百周年纪念讲堂', w / 2, h / 2 - 16);

    g.font = 'bold 26px "Georgia","Times New Roman","Noto Serif CJK SC",serif';
    g.fillStyle = '#eae4d9';
    g.fillText('1898 — 1998', w / 2 - 1.2, h / 2 + 34.8);
    g.fillStyle = '#5e5952';
    g.fillText('1898 — 1998', w / 2 + 1.4, h / 2 + 37.4);
    g.fillStyle = '#8b857b';
    g.fillText('1898 — 1998', w / 2, h / 2 + 36);
  }, false);
}

// 现代花岗岩公共建筑专用青灰筒瓦四坡庑殿/攒尖顶（规避古典宫殿绿额枋色，采用利落浅灰石材檐口与深灰瓦脊）
function modernHipRoof(R, M, o) {
  const w = o.w, d = o.d, ov = o.ov === undefined ? 0.85 : o.ov;
  const h = o.h, y = o.y, up = o.up === undefined ? 0.02 : o.up;
  const A = w / 2 + ov, B = d / 2 + ov;
  const Rm = Math.max(0.45, Math.abs(A - B) + Math.min(A, B) * 0.24);
  const alongX = A >= B;
  const col = o.tileCol, ridgeC = o.ridgeCol, soffitC = o.soffitCol;
  // 关肇邺现代学院派灰瓦坡顶：采用挺括舒缓的现代直线坡面（摒弃清式宫殿深凹举折与夸张翘角）
  const prof = (t) => h * (0.88 * t + 0.12 * t * t);
  const lift = (u, t) => up * Math.pow(Math.abs(u), 3) * Math.pow(1 - t, 2.2);
  const ts = 1 / 2.6;
  const put = (out, px, py, pz, c, sh, tu, tv) => {
    out[0] = px; out[1] = py; out[2] = pz;
    out[3] = c[0] * sh; out[4] = c[1] * sh; out[5] = c[2] * sh;
    out[6] = tu; out[7] = tv;
  };

  // 石材挑檐托板与干净现代浅灰石材檐底
  M.box(0, y - 0.18, 0, A * 2 - 0.12, 0.36, B * 2 - 0.12, soffitC);

  if (alongX) {
    const xExt = (t) => lerp(A, Rm, t);
    for (const s of [1, -1]) {
      R.grid(8, 4, (u01, t, out) => {
        const u = u01 * 2 - 1;
        put(out, u * xExt(t), y + prof(t) + lift(u, t), s * B * (1 - t), col, 0.84 + 0.16 * t, u * A * ts, t * 3);
      }, [0, 1, s * 0.45]);
      R.grid(8, 4, (u01, t, out) => {
        const u = u01 * 2 - 1;
        put(out, s * xExt(t), y + prof(t) + lift(u, t), u * B * (1 - t), col, 0.82 + 0.18 * t, u * B * ts, t * 3);
      }, [s * 0.45, 1, 0]);
    }
    // 正脊与四条垂脊/戗脊
    R.box(0, y + h + 0.16, 0, Rm * 2 + 0.36, 0.34, 0.42, ridgeC);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        pts.push([sx * lerp(A, Rm, t), y + prof(t) + lift(1, t) + 0.10, sz * B * (1 - t)]);
      }
      R.tube(pts, 0.14, 5, ridgeC);
    }
  } else {
    const zExt = (t) => lerp(B, Rm, t);
    for (const s of [1, -1]) {
      R.grid(8, 4, (u01, t, out) => {
        const u = u01 * 2 - 1;
        put(out, s * A * (1 - t), y + prof(t) + lift(u, t), u * zExt(t), col, 0.84 + 0.16 * t, u * B * ts, t * 3);
      }, [s * 0.45, 1, 0]);
      R.grid(8, 4, (u01, t, out) => {
        const u = u01 * 2 - 1;
        put(out, u * A * (1 - t), y + prof(t) + lift(u, t), s * zExt(t), col, 0.82 + 0.18 * t, u * A * ts, t * 3);
      }, [0, 1, s * 0.45]);
    }
    R.box(0, y + h + 0.16, 0, 0.42, 0.34, Rm * 2 + 0.36, ridgeC);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        pts.push([sx * A * (1 - t), y + prof(t) + lift(1, t) + 0.10, sz * lerp(B, Rm, t)]);
      }
      R.tube(pts, 0.14, 5, ridgeC);
    }
  }
}

function buildCentennialHall() {
  // 实测建筑西北基准角 (34.70, 475.64)，整体顺应北大校园路网正交偏角 alpha = 0.0501 rad (2.87°)
  const ox = 34.70, oz = 475.64, alpha = 0.0501;
  const y0 = terrainH(82, 526);
  const M = G.modern, R = G.roof, S = G.stone, GL = G.glass, GW = G.glow, A = G.arch;

  // 实景照片提取色彩体系：暖米灰白花岗岩外墙、亮米白双拼石柱与线脚、深炭灰柱础与广场分格条、深青灰筒瓦坡顶
  const cGranite = C('#dcd4c6');      // 主墙暖米灰花岗岩
  const cGraniteLite = C('#eae3d7');  // 立柱、挑檐与斜切窗套亮花岗岩
  const cGraniteMid = C('#c7beb0');   // 退台阴影面与凹槽石材
  const cBaseDark = C('#52565c');     // 柱础深炭灰花岗岩
  const cPlazaLite = C('#ccc6b9');    // 讲堂前广场浅灰花岗岩铺装
  const cPlazaBand = C('#8f8b82');    // 广场实景自然中深灰花岗岩分格条（柔和真实、不抢戏）
  const cRoofHall = C('#4d545e');     // 实景深青灰筒瓦四坡顶
  const cRoofRidge = C('#353b44');    // 深灰屋脊线
  const cFoyerGlass = C('#294352');   // 纪念大厅深青灰反射玻璃幕墙
  const cClerestory = C('#48728a');   // 角楼檐下高窗蓝灰玻璃
  const cMullion = C('#9ea5ac');      // 银灰金属幕墙龙骨与门框

  // 局部平面坐标 -> 世界坐标转换（用于独立牌匾与精确多边形碰撞盒）
  const cosA = Math.cos(alpha), sinA = Math.sin(alpha);
  const toWorld = (gx, gz) => [ox + gx * cosA + gz * sinA, oz - gx * sinA + gz * cosA];

  // 辅助构件：平顶多边形体块挤出（带 45° 斜切后台边，彻底杜绝矩形直角穿透 45° 主柱廊！）
  const extrudeFlatPoly = (Buf, pts, yBot, yTop, wallC, capC) => {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < 0.05) continue;
      const nor = [dz / len, 0, -dx / len];
      Buf.face([b[0], yBot, b[1]], [a[0], yBot, a[1]], [a[0], yTop, a[1]], [b[0], yTop, b[1]], nor, wallC, len * 0.25, (yTop - yBot) * 0.25);
    }
    addCapPoly(Buf, pts, [], yTop, capC || wallC, false);
  };

  // 辅助构件：实景标志性八角石雕井字格栅花窗（用于中央主塔楼正中 & 左右两翼一层柱廊内墙）
  const addOctWindow = (cx, cy, cz, rotY, rad, isLit) => {
    for (const b of [M, GL, GW]) b.push().translate(cx, cy, cz).rotY(rotY);
    // 外圈亮灰石材八角线脚 + 内圈深凹阴影八角窗套
    const segOuter = rad * 0.86, segInner = rad * 0.78;
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * (Math.PI / 4);
      M.push().translate(Math.cos(a) * (rad + 0.12), Math.sin(a) * (rad + 0.12), 0.12).rotZ(a + Math.PI / 2);
      M.box(0, 0, 0, segOuter + 0.14, 0.22, 0.36, cGraniteLite);
      M.pop();
      M.push().translate(Math.cos(a) * (rad - 0.06), Math.sin(a) * (rad - 0.06), 0.10).rotZ(a + Math.PI / 2);
      M.box(0, 0, 0, segInner, 0.24, 0.32, cGraniteMid);
      M.pop();
    }
    // 八角深青灰反射玻璃底面（夜间柔和透光，白昼保持实景深邃蓝灰玻璃质感）
    GL.push().translate(0, 0, 0.02).rotX(Math.PI / 2);
    GL.prism(0, 0, 0, rad * 0.94, 0.08, 8, cFoyerGlass, { rot: Math.PI / 8 });
    GL.pop();
    if (isLit) {
      GW.push().translate(0, 0, -0.08).rotX(Math.PI / 2);
      GW.prism(0, 0, 0, rad * 0.78, 0.06, 8, _coolGlow, { rot: Math.PI / 8 });
      GW.pop();
    }
    // 实景标志性白色井字格栅窗棂（两竖两横穿插 + 内方框）
    const barOff = rad * 0.34, barLen = rad * 1.72;
    M.box(-barOff, 0, 0.12, 0.13, barLen, 0.14, cGraniteLite);
    M.box(barOff, 0, 0.12, 0.13, barLen, 0.14, cGraniteLite);
    M.box(0, -barOff, 0.12, barLen, 0.13, 0.14, cGraniteLite);
    M.box(0, barOff, 0.12, barLen, 0.13, 0.14, cGraniteLite);
    for (const b of [M, GL, GW]) b.pop();
  };

  for (const b of [M, R, S, GL, GW, A]) b.push().translate(ox, y0, oz).rotY(alpha);

  // =========================================================================
  // A. 东南礼仪前广场、45°中轴深灰花岗岩分格铺装带与圆形下沉旱喷泉池（还原 hall_0 / hall_1 前景）
  // =========================================================================
  // 广场多边形范围：紧贴 45° 主柱廊与左右两翼及两侧穿廊门洞，向东南延展至五四路与百讲南路，铺装完整衔接无死角
  const plazaPoly = [
    [16.2, 97.3], [30.3, 97.3], [30.3, 83.4], [67.5, 46.3], [81.0, 46.4],
    [85.2, 34.2], [98.5, 34.2], [100.5, 102.0], [89.0, 109.5], [16.2, 109.5],
  ];
  addCapPoly(S, plazaPoly, [], 0.07, cPlazaLite, false);

  // 切入 45° 主立面中轴局部坐标系：原点 = 九开间柱廊正中心 (48.93, 64.92)，+Z 朝向东南广场与圆形喷泉！
  const midGX = 48.93, midGZ = 64.92;
  for (const b of [M, R, S, GL, GW, A]) b.push().translate(midGX, 0, midGZ).rotY(Math.PI / 4);

  // 广场自然中深灰花岗岩纵横轴线分格嵌条（还原 hall_0 / hall_1 广场中轴导引石带，避开圆形喷泉池内部！）
  for (const lx of [-26.2, -15.0, -9.4, -3.8, 3.8, 9.4, 15.0, 26.2]) {
    if (Math.abs(lx) < 6.5) {
      S.box(lx, 0.082, 14.3, 0.34, 0.02, 22.0, cPlazaBand);   // 喷泉池前方中轴双线
      S.box(lx, 0.082, 41.8, 0.34, 0.02, 7.2, cPlazaBand);    // 喷泉池后方延续线
    } else {
      const maxLz = 45.0 - Math.abs(lx) * 0.25;
      S.box(lx, 0.082, (3.2 + maxLz) * 0.5, 0.34, 0.02, maxLz - 3.2, cPlazaBand);
    }
  }
  for (const lz of [7.8, 16.5, 25.2, 38.8, 45.0]) {
    const spanW = lz < 26 ? 53.0 : 44.0;
    S.box(0, 0.082, lz, spanW, 0.02, 0.36, cPlazaBand);
  }
  // 中轴纪念微亮花岗岩礼仪导引砖带（连接喷泉池与主入口台阶）
  S.box(0, 0.078, 14.3, 7.25, 0.018, 21.6, C('#d5cec1'));

  // ★ 实景前景标志：百讲广场圆形下沉旱喷泉池（OSM way 1157945333，直径 11.2m，环形深灰压顶石 + 下沉圆盘 + 中心喷头盖）
  const fz = 32.0, fRad = 5.5;
  S.cyl(0, 0.04, fz, fRad + 0.44, fRad + 0.44, 0.16, 36, cPlazaBand);         // 外圈中深灰花岗岩环梁
  S.cyl(0, 0.045, fz, fRad, fRad, 0.165, 36, C('#9b958a'));                    // 内圈下沉立壁阴影
  S.cyl(0, 0.05, fz, fRad - 0.24, fRad - 0.24, 0.17, 36, C('#c4bdb0'));       // 下沉浅灰石材池底
  S.cyl(0, 0.055, fz, 0.46, 0.46, 0.185, 16, C('#85827b'));                    // 中心金属喷泉圆盘盖

  // =========================================================================
  // B. 45° 主立面：九开间双层通高双拼镂槽方柱廊、梯形斜切二层高窗与纪念大厅幕墙（总宽 52.52m）
  // =========================================================================
  // 贯穿全柱廊的四级低矮花岗岩台阶 + 正门突出礼仪平台 + 不锈钢扶手栏杆（对应 hall_2 / hall_7）
  for (let st = 0; st < 4; st++) {
    const sd = 1.15 + (3 - st) * 0.56;
    S.box(0, 0.11 + st * 0.19, 0.4 + sd * 0.5, 52.8, 0.20, sd, st % 2 === 0 ? cGraniteLite : cGranite);
  }
  S.box(0, 0.48, 1.85, 8.4, 0.78, 2.7, cGranite); // 正门前微凸花岗岩平台
  for (const sx of [-3.4, 3.4]) {
    M.box(sx, 1.18, 2.15, 0.07, 0.68, 1.65, cMullion);
    M.box(sx, 0.92, 1.52, 0.07, 0.52, 0.07, cMullion);
    M.box(sx, 0.68, 2.82, 0.07, 0.52, 0.07, cMullion);
  }
  // 柱廊室内外高台地面（lz ∈ [-10, +0.9]）
  S.box(0, 0.44, -4.6, 53.0, 0.88, 11.2, cGraniteLite);

  // 10 道柱墩分隔 9 开间：中央正门开间宽 7.60m，左右各 4 开间宽约 5.61m
  const piers = [-26.26, -20.64, -15.02, -9.40, -3.80, 3.80, 9.40, 15.02, 20.64, 26.26];
  for (let i = 0; i < piers.length; i++) {
    const px = piers[i];
    const isEnd = (i === 0 || i === piers.length - 1);
    if (isEnd) {
      // 两端与前伸两翼交接的厚重转角石墩
      S.box(px, 1.16, 0, 1.45, 0.56, 1.32, cBaseDark);
      M.box(px, 5.35, 0, 1.32, 7.90, 1.18, cGraniteLite);
    } else {
      // ★ 实景标志：每一道柱墩均为「双拼镂槽方石柱」（两根修长方石柱中留深暗竖槽 + 底部深灰倒角柱础）
      for (const side of [-0.43, 0.43]) {
        S.box(px + side, 1.14, 0.02, 0.68, 0.52, 1.20, cBaseDark);
        S.box(px + side, 1.48, 0.02, 0.62, 0.18, 1.10, C('#686b70'));
        M.box(px + side, 5.42, 0.0, 0.56, 7.72, 1.02, cGraniteLite);
      }
      // 双柱之间深凹暗影芯柱（营造阳光下锐利的竖向双柱镂缝）
      M.box(px, 5.25, -0.18, 0.32, 8.05, 0.52, C('#5e5b55'));
    }
    // 女儿墙檐口对应每道柱墩轴线的竖向石槽与菱形浮雕饰块（还原 hall_2 / hall_5 细节！）
    M.box(px, 10.65, 0.54, 0.14, 1.55, 0.12, cGraniteMid);
    M.push().translate(px, 9.92, 0.58).rotZ(Math.PI / 4);
    M.box(0, 0, 0, 0.34, 0.34, 0.14, cGraniteLite);
    M.pop();
  }

  // 一二层分界水平贯通花岗岩大过梁（y = 5.95 .. 6.95m）与顶部三层挑檐女儿墙（y = 9.25 .. 11.45m）
  M.box(0, 6.45, 0.02, 53.0, 1.02, 1.06, cGraniteLite);
  M.box(0, 9.55, 0.04, 53.1, 0.62, 1.12, cGraniteLite);
  M.box(0, 10.42, 0.06, 53.2, 1.16, 1.16, cGranite);
  M.box(0, 11.24, 0.12, 53.5, 0.48, 1.32, cGraniteLite);

  // 九开间逐间精雕：底层通高深色玻璃幕墙 + 二层梯形斜切深凹高窗（正中间镶嵌浮雕石匾！）
  for (let b = 0; b < 9; b++) {
    const xL = piers[b], xR = piers[b + 1];
    const cx = (xL + xR) * 0.5, bw = xR - xL - 1.36;
    const isCenter = (b === 4);

    // 一层纪念大厅玻璃幕墙（lz = -0.92）与竖向银灰金属幕墙龙骨
    GL.box(cx, 3.45, -0.92, bw + 0.35, 5.15, 0.16, cFoyerGlass);
    const lit = isCenter || hash2(b * 17 + 3, 29) < 0.85;
    if (lit) GW.box(cx, 3.40, -1.16, bw - 0.1, 4.75, 0.14, _warmGlow);

    const subCols = isCenter ? 6 : 3;
    for (let sc = 1; sc < subCols; sc++) {
      const mx = lerp(xL + 0.65, xR - 0.65, sc / subCols);
      M.box(mx, 3.45, -0.82, 0.10, 5.10, 0.14, cMullion);
    }
    M.box(cx, 4.35, -0.82, bw + 0.2, 0.10, 0.14, cMullion);

    if (isCenter) {
      // 正门中央六扇银灰框玻璃大门（对应 hall_2 / hall_6 正门门套）
      M.box(cx, 3.22, -0.74, 5.85, 0.16, 0.22, cMullion);
      for (let d = -3; d <= 3; d++) {
        M.box(cx + d * 0.94, 2.05, -0.74, 0.11, 2.35, 0.20, cMullion);
      }
      M.box(cx, 2.12, -0.72, 5.65, 0.09, 0.22, cMullion);
      // 二层正中：厚实花岗岩匾额托座（外贴高清云纹浮雕石匾「百周年纪念讲堂 1898—1998」）
      M.box(cx, 8.10, 0.08, bw + 0.36, 2.34, 1.08, cGranite);
    } else {
      // ★ 实景标志：二层左右八开间「梯形内斜切深凹高窗」（两侧斜切石帮 + 斜切上额 + 内凹深色高窗）
      M.push().translate(xL + 0.92, 8.10, -0.36).rotY(0.34);
      M.box(0, 0, 0, 0.42, 2.28, 1.05, cGraniteMid);
      M.pop();
      M.push().translate(xR - 0.92, 8.10, -0.36).rotY(-0.34);
      M.box(0, 0, 0, 0.42, 2.28, 1.05, cGraniteMid);
      M.pop();
      // 斜切上斜面
      M.push().translate(cx, 9.02, -0.36).rotX(0.38);
      M.box(0, 0, 0, bw - 0.2, 0.36, 1.08, cGraniteMid);
      M.pop();
      // 深凹二层走廊窗
      GL.box(cx, 7.95, -0.92, bw - 0.4, 1.95, 0.16, cFoyerGlass);
      if (hash2(b * 23 + 7, 11) < 0.72) GW.box(cx, 7.90, -1.14, bw - 0.8, 1.65, 0.12, _warmGlow);
      M.box(cx - bw * 0.18, 7.95, -0.83, 0.09, 1.90, 0.12, cMullion);
      M.box(cx + bw * 0.18, 7.95, -0.83, 0.09, 1.90, 0.12, cMullion);
    }
  }

  // 柱廊后方纪念大厅内排米白大理石八角立柱与顶部采光玻璃天棚带（还原 hall_3 / hall_4 室内外透视细节！）
  for (let k = -3; k <= 3; k++) {
    M.cyl(k * 6.2, 0.9, -2.9, 0.46, 0.44, 9.4, 8, C('#efeae0'));
  }
  M.box(0, 5.6, -6.2, 52.4, 9.6, 7.2, cGranite);               // 纪念大厅进深实体过渡段
  GL.box(0, 10.65, -2.05, 51.2, 0.22, 2.25, C(COL.glassLite)); // 幕墙与主厅之间斜向采光玻璃顶带
  GW.box(0, 10.35, -2.05, 49.6, 0.16, 1.85, _warmGlow);

  // =========================================================================
  // C. 中央高耸阶梯式大讲堂观众厅与舞台主塔楼（WAY 1573219402，同轴朝东南 45°！）
  //    （实景标志：左右对称无窗花岗岩退台耳楼 + 正中八角井字大窗 + 左右各三道竖向深凹槽窗 + 青灰筒瓦四坡塔顶）
  // =========================================================================
  const tz = -22.6; // 主塔中心位于 45° 柱廊正后方 22.6m，从广场中轴仰视与浮雕石匾严格居中对齐！

  // 1. 左右对称两级退台花岗岩耳楼（还原 hall_1 / hall_6 主塔两侧厚重几何体块！）
  for (const s of [-1, 1]) {
    // 外侧前伸方形耳楼（y = 10.5 .. 19.4m）
    M.box(s * 14.8, 14.95, tz + 3.4, 8.2, 8.9, 13.6, cGranite);
    M.box(s * 14.8, 19.52, tz + 3.4, 8.55, 0.36, 13.95, cGraniteLite);
    // 内侧次级抬升肩台（y = 10.5 .. 20.9m，精准还原实景照片主塔与外耳楼之间的二级阶梯退台！）
    M.box(s * 11.9, 15.7, tz + 1.2, 3.6, 10.4, 17.8, cGraniteMid);
    M.box(s * 11.9, 21.02, tz + 1.2, 3.85, 0.34, 18.05, cGraniteLite);
  }

  // 2. 中央舞台/观众厅高塔主体（22.4m × 22.4m，檐口高 24.2m，塔顶总高 28.8m）
  M.box(0, 16.6, tz, 22.4, 11.6, 22.4, cGranite);
  // 塔楼上部两道花岗岩分格横腰线与微收分高颈（y = 22.4 .. 23.8m，还原 hall_2 近景顶檐层次）
  M.box(0, 20.25, tz, 22.68, 0.28, 22.68, cGraniteLite);
  M.box(0, 22.25, tz, 22.76, 0.36, 22.76, cGraniteLite);
  M.box(0, 23.05, tz, 21.9, 1.35, 21.9, cGraniteMid);          // 檐下微内收暗影颈部
  M.box(0, 23.92, tz, 23.4, 0.48, 23.4, cGraniteLite);         // 塔顶宽挑石材檐板

  // 3. 塔楼东南正立面（与西北背立面呼应）：正中标志性八角井字格栅大窗 + 左右各三道竖向深凹长槽窗！
  addOctWindow(0, 17.35, tz + 11.22, 0, 1.66, true);
  addOctWindow(0, 17.35, tz - 11.22, Math.PI, 1.56, false);

  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const sx = s * (4.15 + k * 2.35);
      // 深凹窗套暗影框与窄条高窗（y = 12.1 .. 19.6m）
      M.box(sx, 15.85, tz + 11.16, 0.96, 7.45, 0.28, C('#7e776c'));
      M.box(sx - 0.38, 15.85, tz + 11.22, 0.20, 7.45, 0.24, cGraniteMid);
      M.box(sx, 19.50, tz + 11.22, 0.96, 0.22, 0.26, cGraniteMid);
      const sLit = hash2(k * 13 + s * 5, 41) < 0.65;
      (sLit ? GW : GL).box(sx + 0.05, 15.78, tz + 11.06, 0.56, 7.10, 0.12, sLit ? _warmGlow : cFoyerGlass);
      // 侧面同样布置简洁竖向凹槽肌理，确保鸟瞰 360° 立体考究
      M.box(s * 11.18, 15.85, tz + (k - 1) * 4.4, 0.24, 7.2, 0.88, C('#857e73'));
    }
    // 塔楼上部菱形石雕饰块（对应 hall_2 塔身檐下细节）
    for (const dx of [3.8, 8.6]) {
      M.push().translate(s * dx, 21.15, tz + 11.26).rotZ(Math.PI / 4);
      M.box(0, 0, 0, 0.32, 0.32, 0.14, cGraniteLite);
      M.pop();
    }
  }

  // 4. 塔顶深青灰筒瓦四坡庑殿塔顶（y = 24.16 .. 27.3m，挺括舒缓的现代四坡灰筒瓦顶！）
  R.push().translate(0, 0, tz);
  M.push().translate(0, 0, tz);
  modernHipRoof(R, M, {
    w: 22.6, d: 22.6, ov: 0.85, h: 3.10, y: 24.16, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop();
  R.pop();

  for (const b of [M, R, S, GL, GW, A]) b.pop(); // 退出 45° 中轴局部坐标系，回到正交校园网格 (gx, gz)

  // =========================================================================
  // D. 两翼前伸对称抱合体量：南翼角楼(左翼 1573219401) & 东翼角楼(右翼 1573219403)
  //    （实景标志：与柱廊衔接的玻璃过渡间 + 两开间通高门廊与一层八角花窗 + 底层挑空方形穿廊门洞 +
  //      三层檐下水平长条蓝灰高窗 + 深青灰筒瓦四坡庑殿顶！）
  // =========================================================================

  // ---- D1. 左翼（西南前伸南翼：gx ∈ [16.95, 30.36], gz ∈ [83.40, 97.37]）----
  // 1) 面向东南广场的东向二层柱廊折翼（gx = 30.36, gz ∈ [83.40, 97.37]，长 13.97m，高 11.35m 与主柱廊齐平）
  S.box(29.8, 0.44, 90.4, 3.6, 0.88, 14.4, cGraniteLite);
  for (let st = 0; st < 3; st++) {
    S.box(30.9 + st * 0.48, 0.14 + (2 - st) * 0.22, 91.6, 0.52, 0.24, 12.2, cGranite);
  }
  // 内侧第1间（gz ∈ [83.4, 88.2]）：通透玻璃过渡厅 + 二层深窗（紧邻 45° 柱廊左端）
  M.box(28.4, 5.65, 85.8, 3.8, 10.5, 4.8, cGranite);
  GL.box(30.35, 3.45, 85.8, 0.18, 5.1, 3.9, cFoyerGlass);
  GW.box(30.15, 3.40, 85.8, 0.12, 4.6, 3.4, _warmGlow);
  GL.box(30.32, 8.05, 85.8, 0.18, 1.9, 3.8, cFoyerGlass);
  M.box(30.38, 6.45, 90.4, 0.85, 1.02, 14.0, cGraniteLite);   // 延续主柱廊腰梁
  M.box(30.42, 10.35, 90.4, 0.95, 2.15, 14.1, cGranite);      // 延续主柱廊女儿墙
  M.box(30.48, 11.24, 90.4, 1.08, 0.46, 14.2, cGraniteLite);
  // 外侧宽开间通高门廊石框（gz ∈ [88.2, 97.35]）：内侧窄竖槽 + 单大开间通敞二层露台与一层无遮挡八角花窗（精准还原 hall_0 / hall_1 左翼！）
  M.box(27.9, 5.65, 92.8, 3.2, 10.5, 9.1, cGraniteMid);
  for (const pgz of [88.25, 89.85, 97.05]) {
    S.box(30.38, 1.12, pgz, 0.98, 0.50, 0.78, cBaseDark);
    M.box(30.38, 5.40, pgz, 0.86, 7.75, 0.68, cGraniteLite);
  }
  GL.box(29.35, 8.05, 93.45, 0.18, 1.75, 5.8, cFoyerGlass);
  addOctWindow(29.56, 3.42, 93.45, Math.PI / 2, 1.08, true);  // 左翼一层无遮挡标志性八角石雕花窗！

  // 2) 左翼三层青灰瓦四坡顶主角楼（WAY 1573219401：gx ∈ [16.95, 29.0], gz ∈ [83.6, 97.37]，檐口高 15.2m）
  // 底层西端挑空方形穿廊门洞（gx ∈ [17.0, 22.2], y = 0.8 .. 4.8m，还原 hall_0 左下角行人穿廊方门洞！）
  M.box(17.75, 3.0, 90.5, 1.6, 5.2, 13.7, cGranite);          // 穿廊西外立柱墙
  M.box(25.55, 3.0, 90.5, 6.8, 5.2, 13.7, cGranite);          // 穿廊东侧实体段
  M.box(20.1, 3.0, 84.5, 3.2, 5.2, 1.8, cGraniteMid);         // 穿廊北后衬柱
  // 二、三层完整角楼石材塔身（y = 5.2 .. 15.2m）
  M.box(22.98, 10.2, 90.5, 12.1, 10.0, 13.75, cGranite);
  M.box(22.98, 12.15, 90.5, 12.35, 0.34, 14.0, cGraniteLite); // 三层高窗托梁
  M.box(22.98, 14.88, 90.5, 12.45, 0.64, 14.1, cGraniteLite); // 檐口石材挑梁
  // 三层檐下四面水平双段蓝灰高窗带（还原 hall_0 左翼屋檐下两段长条蓝绿玻璃高窗！）
  for (const oxW of [-2.85, 2.85]) {
    GL.box(22.98 + oxW, 13.52, 97.40, 4.6, 1.85, 0.16, cClerestory);
    GW.box(22.98 + oxW, 13.50, 97.25, 4.3, 1.55, 0.10, _coolGlow);
    M.box(22.98 + oxW, 13.52, 97.45, 0.10, 1.85, 0.14, cMullion);
  }
  for (const ozW of [-3.0, 3.0]) {
    GL.box(29.06, 13.52, 90.5 + ozW, 0.16, 1.85, 4.8, cClerestory);
    GL.box(16.90, 13.52, 90.5 + ozW, 0.16, 1.85, 4.8, cClerestory);
  }
  // 左翼三层角楼深青灰筒瓦四坡庑殿顶（y = 15.20 .. 17.95m）
  R.push().translate(22.98, 0, 90.5);
  M.push().translate(22.98, 0, 90.5);
  modernHipRoof(R, M, {
    w: 12.5, d: 14.1, ov: 0.82, h: 2.72, y: 15.20, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop(); R.pop();

  // ---- D2. 右翼（东南前伸东翼：gx ∈ [67.50, 81.05], gz ∈ [33.50, 46.48]）----
  // 1) 面向东南广场的南向二层柱廊折翼（gz = 46.45, gx ∈ [67.50, 80.95]，长 13.45m，高 11.35m）
  S.box(74.2, 0.44, 45.8, 13.8, 0.88, 3.6, cGraniteLite);
  // 右翼门前无障碍坡道与栏杆 + 台阶（精准还原 hall_0 / hall_1 右翼八角窗前的斜坡护栏细节！）
  S.box(76.4, 0.36, 47.45, 7.6, 0.56, 1.45, cGranite);
  M.box(76.4, 0.96, 48.10, 7.4, 0.62, 0.06, cMullion);
  // 内侧第1间（gx ∈ [67.5, 72.1]）：通透玻璃过渡厅（紧邻 45° 柱廊右端）
  M.box(69.8, 5.65, 44.5, 4.6, 10.5, 3.8, cGranite);
  GL.box(69.8, 3.45, 46.44, 3.8, 5.1, 0.18, cFoyerGlass);
  GW.box(69.8, 3.40, 46.22, 3.3, 4.6, 0.12, _warmGlow);
  GL.box(69.8, 8.05, 46.40, 3.7, 1.9, 0.18, cFoyerGlass);
  M.box(74.2, 6.45, 46.46, 13.6, 1.02, 0.85, cGraniteLite);
  M.box(74.2, 10.35, 46.50, 13.7, 2.15, 0.95, cGranite);
  M.box(74.2, 11.24, 46.56, 13.8, 0.46, 1.08, cGraniteLite);
  // 外侧宽开间通高门廊石框（gx ∈ [72.1, 80.8]）：内侧窄竖槽 + 单大开间通敞二层露台与一层无遮挡八角花窗（精准还原 hall_0 / hall_1 右翼！）
  M.box(76.45, 5.65, 44.0, 8.7, 10.5, 3.2, cGraniteMid);
  for (const pgx of [72.15, 73.75, 80.65]) {
    S.box(pgx, 1.12, 46.46, 0.78, 0.50, 0.98, cBaseDark);
    M.box(pgx, 5.40, 46.46, 0.68, 7.75, 0.86, cGraniteLite);
  }
  GL.box(77.2, 8.05, 45.42, 5.6, 1.75, 0.18, cFoyerGlass);
  addOctWindow(77.2, 3.42, 45.66, 0, 1.08, true);             // 右翼一层无遮挡标志性八角石雕花窗！

  // 2) 右翼三层青灰瓦四坡顶主角楼（WAY 1573219403：gx ∈ [67.8, 81.05], gz ∈ [33.50, 44.8]，檐口高 15.2m）
  M.box(74.42, 7.9, 39.15, 13.25, 14.6, 11.35, cGranite);
  M.box(74.42, 12.15, 39.15, 13.5, 0.34, 11.6, cGraniteLite);
  M.box(74.42, 14.88, 39.15, 13.6, 0.64, 11.7, cGraniteLite);
  // 右翼外侧（沿五四路最右端 hall_0 右下角）附设二层挑空穿廊门厅（gx ∈ [81.0, 84.4], gz ∈ [35.0, 44.5]）
  S.box(82.7, 0.22, 39.8, 3.8, 0.44, 9.6, cGraniteLite);
  M.box(82.7, 8.2, 39.8, 3.4, 5.6, 9.2, cGranite);
  M.box(82.7, 11.12, 39.8, 3.6, 0.36, 9.4, cGraniteLite);
  M.box(83.85, 3.0, 43.85, 1.1, 5.2, 1.1, cGraniteLite);
  M.box(83.85, 3.0, 35.75, 1.1, 5.2, 1.1, cGraniteLite);
  GL.box(80.98, 2.8, 40.2, 0.18, 4.2, 5.6, cFoyerGlass);
  GW.box(80.80, 2.8, 40.2, 0.12, 3.8, 5.0, _warmGlow);
  // 三层檐下水平双段蓝灰高窗带（南面朝广场 + 东面朝五四路，精准还原 hall_0 / hall_1 右翼高窗！）
  for (const oxW of [-3.0, 3.0]) {
    GL.box(74.42 + oxW, 13.52, 44.86, 4.8, 1.85, 0.16, cClerestory);
    GW.box(74.42 + oxW, 13.50, 44.72, 4.4, 1.55, 0.10, _coolGlow);
    M.box(74.42 + oxW, 13.52, 44.90, 0.10, 1.85, 0.14, cMullion);
  }
  for (const ozW of [-2.6, 2.6]) {
    GL.box(81.08, 13.52, 39.15 + ozW, 0.16, 1.85, 4.2, cClerestory);
    GW.box(80.94, 13.50, 39.15 + ozW, 0.10, 1.55, 3.9, _coolGlow);
  }
  // 右翼三层角楼深青灰筒瓦四坡庑殿顶（y = 15.20 .. 17.95m）
  R.push().translate(74.42, 0, 39.15);
  M.push().translate(74.42, 0, 39.15);
  modernHipRoof(R, M, {
    w: 13.6, d: 11.7, ov: 0.82, h: 2.72, y: 15.20, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop(); R.pop();

  // =========================================================================
  // E. 东北角楼(1573371725)、东侧「四季庭院」与跨街步桥、后台裙房及灰瓦坡顶连接侧翼
  // =========================================================================
  // 1. 东北角三层青灰瓦四坡顶角楼（WAY 1573371725：gx ∈ [67.35, 81.05], gz ∈ [0.0, 13.5]，沿五四路对称呼应）
  M.box(74.2, 7.9, 6.75, 13.7, 14.6, 13.5, cGranite);
  M.box(74.2, 12.15, 6.75, 13.95, 0.34, 13.75, cGraniteLite);
  M.box(74.2, 14.88, 6.75, 14.05, 0.64, 13.85, cGraniteLite);
  for (const off of [-3.1, 3.1]) {
    GL.box(81.08, 13.52, 6.75 + off, 0.16, 1.85, 4.8, cClerestory);
    GL.box(74.2 + off, 13.52, -0.03, 4.8, 1.85, 0.16, cClerestory);
  }
  R.push().translate(74.2, 0, 6.75);
  M.push().translate(74.2, 0, 6.75);
  modernHipRoof(R, M, {
    w: 14.0, d: 13.8, ov: 0.82, h: 2.72, y: 15.20, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop(); R.pop();

  // 2. 东立面「四季庭院」内院（gx ∈ [68.0, 80.8], gz ∈ [13.5, 33.5]）与五四路二层室外礼仪步桥台阶（OSM 1159153750-52）
  S.box(74.5, 0.35, 23.5, 13.2, 0.7, 20.0, cPlazaLite);
  // 东沿透空花岗岩柱廊屏风（引阳光与绿意入四季庭院）
  M.box(80.6, 6.8, 23.5, 0.85, 0.85, 20.0, cGraniteLite);
  for (let cz = 15.5; cz <= 31.5; cz += 4.0) {
    M.box(80.6, 3.5, cz, 0.78, 6.2, 0.78, cGraniteLite);
  }
  // 四季庭院内翠竹松柏景观球
  for (const tcz of [17.8, 29.2]) {
    S.box(74.8, 0.85, tcz, 3.6, 0.45, 3.6, cGraniteMid);
    A.sphere(74.8, 2.4, tcz, 1.65, 1.95, 1.65, 9, 7, C('#356638'));
  }
  // 五四路侧二层连桥平台与南北双分花岗岩引桥台阶（gx ∈ [81.0, 86.2], gz ≈ 21.8）
  S.box(83.6, 3.4, 21.8, 5.2, 0.45, 5.4, cGraniteLite);
  for (let st = 0; st < 6; st++) {
    const sh = 3.2 * (1 - st / 6);
    S.box(84.4, sh * 0.5, 17.6 - st * 1.1, 3.2, sh, 1.15, cGranite);
    S.box(84.4, sh * 0.5, 26.0 + st * 1.1, 3.2, sh, 1.15, cGranite);
  }

  // 3. ★ 实景关键轮廓：主塔楼与右翼角楼之间的「灰瓦四坡顶连接侧翼」（还原 hall_0 / hall_1 / hall_6 右上方带一排檐下小方窗的坡顶翼楼！）
  M.box(58.5, 12.6, 33.8, 18.5, 9.2, 13.4, cGranite);
  M.box(58.5, 16.95, 33.8, 18.9, 0.48, 13.8, cGraniteLite);
  // 檐下成对小高窗与水平粗石横缝带（对应 hall_2 / hall_6 右侧连接楼细节）
  for (let wi = -2; wi <= 2; wi++) {
    const wx = 58.5 + wi * 3.2;
    GL.box(wx - 0.52, 15.85, 40.54, 0.82, 1.05, 0.14, cClerestory);
    GL.box(wx + 0.52, 15.85, 40.54, 0.82, 1.05, 0.14, cClerestory);
  }
  R.push().translate(58.5, 0, 33.8);
  M.push().translate(58.5, 0, 33.8);
  modernHipRoof(R, M, {
    w: 18.8, d: 13.6, ov: 0.78, h: 2.35, y: 17.20, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop(); R.pop();

  // 左后侧对称呼应的观众厅南西坡顶连接翼（对应 hall_1 / hall_6 主塔左后侧微露的灰瓦坡顶翼肩）
  M.box(21.5, 12.2, 58.5, 13.2, 8.4, 17.6, cGranite);
  M.box(21.5, 16.25, 58.5, 13.6, 0.45, 18.0, cGraniteLite);
  R.push().translate(21.5, 0, 58.5);
  M.push().translate(21.5, 0, 58.5);
  modernHipRoof(R, M, {
    w: 13.4, d: 17.8, ov: 0.78, h: 2.25, y: 16.48, up: 0.02,
    tileCol: cRoofHall, ridgeCol: cRoofRidge, soffitCol: cGraniteLite,
  });
  M.pop(); R.pop();

  // 4. 西侧（燕南园沿线 gx = 0..67.5）、北侧（燕南食堂沿线 gz = 0..78）与西南角（北大纪念品店/售票处）后台裙房与内层排练厅体块
  // ★ 采用 45° 斜切多边形挤出（gx + gz <= 105.0），严丝合缝收于 45° 主柱廊后方 6m 处，绝不越过柱廊玻璃面！
  const baseBackPoly = [
    [0.0, 0.0], [67.5, 0.0], [67.5, 37.5], [27.0, 78.0],
    [17.0, 78.0], [17.0, 92.06], [0.0, 92.06],
  ];
  extrudeFlatPoly(S, baseBackPoly, -0.4, 0.85, _stone, _stone);
  extrudeFlatPoly(M, baseBackPoly, 0.85, 10.75, cGranite, cGranite);
  extrudeFlatPoly(M, baseBackPoly, 10.75, 11.15, cGraniteLite, cGraniteLite);

  // 西南端纪念品店与售票处门脸玻璃橱窗（对应 hall_7 最左端！）
  GL.box(9.2, 2.55, 92.14, 7.8, 3.3, 0.16, cFoyerGlass);
  GW.box(9.2, 2.50, 91.98, 7.2, 2.9, 0.12, _warmGlow);

  // 内圈三层后台排练厅/化妆间平台体块（45° 斜切 gx + gz <= 76.0，完全收于中央高塔与退台耳楼后方！）
  const drumBackPoly = [
    [10.5, 2.2], [65.5, 2.2], [65.5, 13.5], [13.5, 65.5], [10.5, 65.5],
  ];
  extrudeFlatPoly(M, drumBackPoly, 11.15, 14.80, cGraniteMid, cGraniteMid);
  extrudeFlatPoly(M, drumBackPoly, 14.80, 15.12, cGraniteLite, cGraniteLite);

  // 西立面（面向燕南园 gx = 0）与北立面（面向燕南食堂 gz = 0）规整花岗岩壁柱与排练厅采光窗
  for (let f = 0; f < 2; f++) {
    const wy = 3.2 + f * 4.1;
    for (let kz = 6; kz <= 86; kz += 6.4) {
      if (f === 0) M.box(-0.12, 5.7, kz - 3.2, 0.36, 10.0, 0.65, cGraniteLite);
      const litW = hash2(kz * 7 + 3, f * 19 + 5) < 0.62;
      (litW ? GW : GL).box(-0.06, wy, kz, 0.14, 2.1, 3.6, litW ? _warmGlow : cClerestory);
    }
    for (let kx = 6; kx <= 62; kx += 6.4) {
      if (f === 0) M.box(kx - 3.2, 5.7, -0.12, 0.65, 10.0, 0.36, cGraniteLite);
      const litN = hash2(kx * 11 + 9, f * 17 + 1) < 0.58;
      (litN ? GW : GL).box(kx, wy, -0.06, 3.6, 2.1, 0.14, litN ? _warmGlow : cClerestory);
    }
  }

  for (const b of [M, R, S, GL, GW, A]) b.pop();

  // =========================================================================
  // F. 高清浮雕石匾「百周年纪念讲堂 1898—1998」与真实多边形漫步碰撞体积
  // =========================================================================
  const plaqueW = toWorld(midGX + 0.56 * Math.SQRT1_2, midGZ + 0.56 * Math.SQRT1_2);
  addDecorPanel(makeHallReliefTex(), plaqueW[0], y0 + 8.10, plaqueW[1], alpha + Math.PI / 4, 6.25, 2.85, 0.18);

  const shopW = toWorld(9.2, 92.26);
  addPlaque('讲堂售票处 · 纪念品店', shopW[0], y0 + 4.75, shopW[1], alpha, 5.2, 1.05, { bg: '#f4efe6', fg: '#7c1e18', border: '#b89b62' });

  const eastW = toWorld(81.18, 21.8);
  addPlaque('百周年纪念讲堂 · 四季庭院', eastW[0], y0 + 8.15, eastW[1], alpha + Math.PI / 2, 5.6, 1.15, { bg: '#30363d', fg: '#f2dfb0', border: '#b8a06a' });

  // 采用真实 OSM 建筑轮廓多边形碰撞，使东南大广场完全敞开可自由漫步至 45° 柱廊台阶前！
  const hallPoly = [
    [0.0, 0.0], [81.2, 0.0], [81.2, 46.5], [67.5, 46.4],
    [30.35, 83.45], [30.35, 97.4], [16.95, 97.4], [16.95, 92.1], [0.0, 92.1],
  ].map(([gx, gz]) => toWorld(gx, gz));
  WALK.walls.push({ cx: 77, cz: 522, hw: 46, hd: 53, rot: 0, poly: hallPoly });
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
