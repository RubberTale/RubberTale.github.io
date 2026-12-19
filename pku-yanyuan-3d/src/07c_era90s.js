// ===== 07c_era90s.js =====
// ---------------------------------------------------------------------------
// 07c 1990 年代老燕园怀旧复原层（一键年代切换时呈现，严格参照校史馆与百讲官网老照片）：
//     1. 大饭厅 / 老大讲堂（1952—1998，原址位于今日百讲，配通长气楼人字大屋顶、青灰砖红格大窗、影讯海报墙与柿子林）
//     2. 老三角地（1980s—2007，经典双排木框海报栏群、电影售票/书报亭与成排老式单车）
//     3. 博实商店（博实超市，29 楼北侧燕南路旁）+ 早点“包子大叔”摊位
//     4. 老学二食堂 & 学三食堂 · 康博斯餐厅（2016 年拆建家园食堂前的经典红砖双食堂）
//     5. 老南墙 · 小南门与 90 年代商业街（风入松、飞宇网吧、旧书店、小南门小吃）
//     6. 1975 图书馆老馆东侧门廊补全（1998 东楼落成前）
// ---------------------------------------------------------------------------

function _makePosterBoardTex(variant) {
  return canvasTex(512, 256, (g, w, h) => {
    // 木框黑绿底板
    g.fillStyle = '#2c3c32';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a3a22';
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);

    // 90 年代风格手写彩色海报拼贴（红/黄/粉/白/蓝多张叠贴）
    const posters = variant === 0 ? [
      [18, 18, 148, 218, '#f5ebd6', '#b8241c', '周末电影', '大讲堂 19:00', '霸王别姬 · 票价3元'],
      [176, 16, 156, 118, '#d43628', '#fff4cc', '第三届大学生', '电影节展映', '欢迎全校同学'],
      [176, 142, 156, 94, '#f8e6a0', '#2b241c', '哲学系学术讲座', '周五晚 二教101', ''],
      [342, 18, 152, 218, '#e6eef5', '#1d4575', '社团百团招新', '山鹰社 · 吉他协会', '文学社 · 电影协会'],
    ] : [
      [18, 18, 118, 108, '#f7d8d2', '#8c1e18', '寻物启事', '遗失饭卡一张', '重谢请联系31楼'],
      [18, 134, 118, 104, '#e9f2dc', '#24522e', '旧车转让', '八成新凤凰26', '博实门口看车'],
      [146, 18, 188, 220, '#f4ecdc', '#222222', '未名湖畔诗会', '周六晚 静园草坪', '五四文学社主办'],
      [344, 18, 150, 112, '#2a5a8c', '#f8e8a8', '英语角通知', '周日晚 三角地', '不见不散'],
      [344, 138, 150, 100, '#f8e0a8', '#7c2418', '旧书交流会', '大饭厅前广场', '低价转让教材'],
    ];

    for (const [x, y, pw, ph, bg, fg, t1, t2, t3] of posters) {
      g.fillStyle = bg;
      g.fillRect(x, y, pw, ph);
      g.strokeStyle = 'rgba(0,0,0,0.22)';
      g.lineWidth = 2;
      g.strokeRect(x, y, pw, ph);
      g.fillStyle = fg;
      g.textAlign = 'center';
      g.font = 'bold 21px "STKaiti","KaiTi","SimHei",sans-serif';
      g.fillText(t1, x + pw / 2, y + 36, pw - 10);
      g.font = '15px "SimHei","Microsoft YaHei",sans-serif';
      if (t2) g.fillText(t2, x + pw / 2, y + 66, pw - 10);
      if (t3) g.fillText(t3, x + pw / 2, y + 94, pw - 10);
      // 模拟手写正文线条
      g.fillStyle = 'rgba(40,36,32,0.38)';
      for (let ly = y + 114; ly < y + ph - 16; ly += 14) {
        g.fillRect(x + 12, ly, pw - 24 - ((ly * 7) % 28), 4);
      }
    }
  }, false);
}

function _makeHallBannerTex() {
  return canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = '#b4221c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2cc6c';
    g.lineWidth = 5;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff2c2';
    g.textAlign = 'center';
    g.font = 'bold 48px "STKaiti","KaiTi","SimHei",serif';
    g.fillText('第三届大学生电影节', w / 2, 74);
    g.font = 'bold 24px "SimHei","Microsoft YaHei",sans-serif';
    g.fillStyle = '#ffe596';
    g.fillText('北京大学大讲堂（原大饭厅） · 每晚 19:00 放映', w / 2, 126);
  }, false);
}

function buildEra90sLandmarks() {
  setBuildEra('era90s');
  const A = G.arch, R = G.roof, M = G.modern, S = G.stone, GL = G.glass, GW = G.glow;
  const posterTexA = _makePosterBoardTex(0);
  const posterTexB = _makePosterBoardTex(1);
  const hallBannerTex = _makeHallBannerTex();

  // =========================================================================
  // 1. 大饭厅 / 老大讲堂（1952—1998，原址位于今日百讲 (76, 526)，1:1 参照官方档案照 hall_hist_16/21 复刻！）
  //    宽阔人字大坡顶 + 通长高侧窗采光气楼 + 青灰砖墙 + 浅米灰竖向壁柱 + 深棕红木格大窗 + 影讯海报墙 + 柿子林
  // =========================================================================
  {
    const hx = 76.0, hz = 524.0, hy = terrainH(hx, hz);
    const W = 40.0, L = 54.0, eaveH = 8.4, ridgeH = 15.2;
    const cBrick = C('#7d7c74');     // 50 年代青灰砖墙
    const cPlaster = C('#d6d0c4');   // 山墙面浅米灰竖向壁柱与檐线
    const cRoof = C('#5d636b');      // 灰瓦/灰石棉板人字大坡顶
    const cTimber = C('#5c2e20');    // 深棕红木格窗框、大门与挑檐椽
    const cGlass = C('#3a5668');
    const cPersimmon = C('#e85a1c'); // 标志性大饭厅金秋红柿子

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(hx, hy, hz);

    // 砖石大台基与南向入口宽踏步（面向三角地）
    S.box(0, 0.25, 0, W + 2.4, 1.8, L + 2.4, _stone);
    S.box(0, 0.52, L / 2 + 2.2, 22.0, 0.95, 3.2, _stone);
    S.box(0, 0.26, L / 2 + 3.8, 24.0, 0.52, 1.8, _stone);

    // 主体长方大礼堂砖墙体量
    A.box(0, 1.15 + eaveH * 0.5, 0, W, eaveH, L, cBrick);

    // 标志性人字大坡顶（东西双坡，南北走向脊线，严格对照 hall_hist_16.jpg！）
    const halfW = W * 0.5 + 1.4;
    const slopeLen = Math.hypot(halfW, ridgeH - eaveH);
    const slopeAng = Math.atan2(ridgeH - eaveH, halfW);
    for (const sx of [-1, 1]) {
      R.push().translate(sx * halfW * 0.5, 1.15 + (eaveH + ridgeH) * 0.5, 0).rotZ(-sx * slopeAng);
      R.box(0, 0, 0, slopeLen + 0.5, 0.42, L + 2.6, cRoof);
      R.pop();
    }
    // 南北两端三角形山墙封闭墙（精准贴合人字坡顶）
    const stepsG = 14;
    for (let i = 0; i < stepsG; i++) {
      const f = (i + 0.5) / stepsG;
      const gy = 1.15 + eaveH + f * (ridgeH - eaveH);
      const gw = W * (1 - f);
      const gh = (ridgeH - eaveH) / stepsG + 0.14;
      M.box(0, gy, L / 2 - 0.18, gw, gh, 0.45, cPlaster);
      M.box(0, gy, -L / 2 + 0.18, gw, gh, 0.45, cPlaster);
    }

    // ★ 老照片灵魂细节：屋脊通长高侧窗采光气楼（Clerestory Monitor Ridge，见 hall_hist_16.jpg！）
    const monW = 7.4, monH = 2.25, monL = L - 8.0;
    M.box(0, 1.15 + ridgeH + monH * 0.45, 0, monW, monH, monL, cPlaster);
    for (const sx of [-1, 1]) {
      GL.box(sx * (monW * 0.5 + 0.05), 1.15 + ridgeH + monH * 0.52, 0, 0.12, 1.15, monL - 2.4, cGlass);
      GW.box(sx * (monW * 0.5 - 0.12), 1.15 + ridgeH + monH * 0.52, 0, 0.10, 0.92, monL - 3.2, _warmGlow);
    }
    R.box(0, 1.15 + ridgeH + monH + 0.18, 0, monW + 1.4, 0.36, monL + 1.4, cRoof);

    // ★ 南立面（正面迎三角地）竖向浅米灰大壁柱阵列 + 门廊雨棚 + 五道红木对开大礼堂门（见 hall_hist_16.jpg！）
    for (let i = -3; i <= 3; i++) {
      const px = i * 5.6;
      const pilH = eaveH + (ridgeH - eaveH) * Math.max(0, 1 - Math.abs(px) / (W * 0.5)) - 0.35;
      M.box(px, 1.15 + pilH * 0.5, L / 2 + 0.22, 0.86, pilH, 0.65, cPlaster);
    }
    // 南立面上排高窗
    for (let i = -2.5; i <= 2.5; i += 1) {
      const wx = i * 5.6;
      const isLit = Math.abs(i) < 2;
      (isLit ? GW : GL).box(wx, 1.15 + 6.4, L / 2 + 0.06, 3.8, 2.8, 0.14, isLit ? _warmGlow : cGlass);
      A.box(wx, 1.15 + 6.4, L / 2 + 0.14, 3.9, 0.12, 0.12, cTimber);
      A.box(wx, 1.15 + 6.4, L / 2 + 0.14, 0.12, 2.9, 0.12, cTimber);
    }
    // 入口平挑檐大门廊雨棚 + 5 扇双开暗红木大礼堂门
    M.box(0, 1.15 + 4.35, L / 2 + 2.2, 22.8, 0.42, 4.2, cPlaster);
    for (let i = -2; i <= 2; i++) {
      M.box(i * 5.2, 1.15 + 2.15, L / 2 + 3.85, 0.55, 4.3, 0.55, cPlaster);
      A.box(i * 4.0, 1.15 + 1.9, L / 2 + 0.08, 2.75, 3.5, 0.16, cTimber);
      GW.box(i * 4.0, 1.15 + 2.75, L / 2 + 0.14, 2.2, 1.15, 0.08, _warmGlow);
    }

    // ★ 东西两侧青灰砖墙深凹多格棕红木大窗 + 深棕木质挑檐（严格还原 hall_hist_21.png！）
    for (const sx of [-1, 1]) {
      A.box(sx * (W * 0.5 + 0.55), 1.15 + eaveH - 0.18, 0, 1.15, 0.36, L + 1.4, cTimber);
      for (let kz = -21; kz <= 21; kz += 6.0) {
        M.box(sx * (W * 0.5 + 0.18), 1.15 + eaveH * 0.5, kz + 3.0, 0.42, eaveH, 0.68, cBrick);
        const lit = hash2(kz * 7 + sx * 13, 19) < 0.72;
        (lit ? GW : GL).box(sx * (W * 0.5 + 0.05), 1.15 + 4.9, kz, 0.12, 4.2, 3.6, lit ? _warmGlow : cGlass);
        // 红木十字多格窗棂
        A.box(sx * (W * 0.5 + 0.14), 1.15 + 4.9, kz, 0.12, 4.25, 0.14, cTimber);
        A.box(sx * (W * 0.5 + 0.14), 1.15 + 3.9, kz, 0.12, 0.12, 3.65, cTimber);
        A.box(sx * (W * 0.5 + 0.14), 1.15 + 5.9, kz, 0.12, 0.12, 3.65, cTimber);
        S.box(sx * (W * 0.5 + 0.22), 1.15 + 2.72, kz, 0.38, 0.22, 3.9, _stone);
      }
    }

    // ★ 大饭厅周边经典「柿子林」（老北大人记忆里秋冬季节挂满红柿子的温情风景！）
    const persimmonPos = [
      [-26, -16], [-27, -4], [-26, 8], [-25, 20], [-18, 32],
      [26, -14], [27, 0], [26, 14], [25, 26], [19, 32],
    ];
    for (let i = 0; i < persimmonPos.length; i++) {
      const [tx, tz] = persimmonPos[i];
      A.cyl(tx, 0, tz, 0.24, 0.14, 3.6, 6, C('#5c4330'));
      A.sphere(tx, 4.9, tz, 2.35, 1.75, 2.35, 8, 6, C('#5e7c38'));
      // 树冠点缀一簇簇亮橙红柿子
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + i * 0.7;
        A.sphere(tx + Math.cos(a) * 1.65, 4.4 + (k % 3) * 0.45, tz + Math.sin(a) * 1.65, 0.20, 0.18, 0.20, 5, 4, cPersimmon);
      }
    }

    for (const b of [A, R, M, S, GL, GW]) b.pop();

    // 门楣大匾 + 标志性红底黄字电影节横幅 + 倚靠墙根的手绘海报展板（还原 hall_hist_21.png 经典画面！）
    addPlaque('北京大学大讲堂', hx, hy + 1.15 + 4.88, hz + L / 2 + 4.35, 0, 8.8, 1.55, { bg: '#8a1f18', fg: '#fae49c', border: '#e0bc62' });
    addDecorPanel(hallBannerTex, hx + W / 2 + 0.35, hy + 1.15 + 5.4, hz + 10.0, Math.PI / 2, 13.5, 3.2, 0.12);
    addDecorPanel(posterTexA, hx + W / 2 + 0.95, hy + 1.15 + 1.65, hz + 6.0, Math.PI / 2, 5.2, 2.4, 0.14);
    addDecorPanel(posterTexB, hx + W / 2 + 0.95, hy + 1.15 + 1.65, hz + 13.2, Math.PI / 2, 5.2, 2.4, 0.14);
  }

  // =========================================================================
  // 2. 老三角地（1980s—2007，大饭厅正南侧 (62, 588) 标志性双排海报告示栏群 + 电影售票/书报亭 + 90s 单车群）
  // =========================================================================
  {
    const sx0 = 62.0, sz0 = 588.0, sy0 = terrainH(sx0, sz0);
    const cFrame = C('#2e4a38');   // 经典墨绿木/铁框宣传栏
    const cWood = C('#5e3b24');
    const cRoofT = C('#4c545c');

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(sx0, sy0, sz0);
    // 三角地水泥地坪
    S.box(0, 0.05, 0, 34.0, 0.14, 18.0, C('#a9a499'));

    // 双排共 8 座经典双面海报告示栏（北排 4 座 + 南排 4 座，配铁皮防雨小挑檐与夜灯）
    for (const rz of [-4.6, 3.8]) {
      for (let i = 0; i < 4; i++) {
        const bx = -11.4 + i * 7.6;
        // 立柱与栏框
        M.cyl(bx - 3.1, 0.1, rz, 0.09, 0.09, 2.75, 6, cFrame);
        M.cyl(bx + 3.1, 0.1, rz, 0.09, 0.09, 2.75, 6, cFrame);
        A.box(bx, 1.72, rz, 6.4, 1.95, 0.24, cFrame);
        // 防雨小铁皮坡檐 + 夜间顶灯
        R.box(bx, 2.86, rz, 6.8, 0.14, 1.15, cRoofT);
        GW.box(bx, 2.68, rz, 5.4, 0.09, 0.34, _warmGlow);
      }
    }

    // 东侧经典「三角地书报亭 · 电影售票亭」
    const kx = 18.5, kz = -0.5;
    A.box(kx, 1.45, kz, 4.4, 2.9, 3.6, C('#8c4234'));
    GL.box(kx - 2.24, 1.68, kz, 0.12, 1.25, 2.4, C('#3c586a'));
    GW.box(kx - 2.12, 1.68, kz, 0.10, 1.05, 2.1, _warmGlow);
    M.box(kx - 2.55, 1.05, kz, 0.72, 0.12, 2.6, cWood); // 售票台面
    R.box(kx, 3.05, kz, 5.2, 0.32, 4.4, cRoofT);
    // 书报亭门前小招牌架
    A.box(kx - 3.0, 0.9, kz + 2.0, 0.16, 1.7, 1.2, C('#b82820'));

    // 90 年代经典「二八大杠 / 永久凤凰」通勤单车两排
    const oldBikes = [C('#1e3d2f'), C('#22262b'), C('#24476b'), C('#5e2320')];
    for (let k = 0; k < 12; k++) {
      const bx = -13.0 + k * 1.45;
      M.box(bx, 0.56, 7.6, 0.14, 0.68, 1.55, oldBikes[k % oldBikes.length]);
      M.box(bx, 0.94, 8.12, 0.54, 0.07, 0.10, C('#bfc6cc'));
    }
    for (const b of [A, R, M, S, GL, GW]) b.pop();

    // 为 8 座告示栏正反双面贴上高清手绘海报拼贴图！
    for (const rz of [-4.6, 3.8]) {
      for (let i = 0; i < 4; i++) {
        const bx = sx0 - 11.4 + i * 7.6;
        const tex = (i + (rz > 0 ? 1 : 0)) % 2 === 0 ? posterTexA : posterTexB;
        addDecorPanel(tex, bx, sy0 + 1.72, sz0 + rz + 0.14, 0, 6.0, 1.78, 0.04);
        addDecorPanel(tex, bx, sy0 + 1.72, sz0 + rz - 0.14, Math.PI, 6.0, 1.78, 0.04);
      }
    }
    addPlaque('三角地信息栏', sx0, sy0 + 3.70, sz0 + 3.8, 0, 5.2, 0.92, { bg: '#6e1612', fg: '#f8df8c', border: '#e0bc62' });
    addPlaque('影讯售票亭', sx0 + 18.5 - 2.32, sy0 + 2.68, sz0 - 0.5, -Math.PI / 2, 3.2, 0.68, { bg: '#8a1e18', fg: '#ffe596', border: '#e0bc62' });
  }

  // =========================================================================
  // 3. 博实商店（博实超市）+ 早点“包子大叔”摊位（实测 29 楼北侧燕南路旁 (-32, 641)）
  // =========================================================================
  {
    const bx = -32.0, bz = 641.5, by = terrainH(bx, bz);
    const cWall = C('#cfc9bc');
    const cBrick = C('#8a867c');
    const cBlueSign = C('#1b589c');
    const cRedAwning = C('#bf3226');
    const cSteam = C('#d8be92'); // 竹蒸笼原木色

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(bx, by, bz);
    // 门前砖铺小广场（面向北侧燕南路）
    S.box(0, 0.08, -2.5, 30.0, 0.22, 16.0, C('#b4afa4'));

    // 博实商店主建筑（24m × 9.6m 单层高挑 90s 校园商场）
    M.box(0, 2.35, 0.5, 24.0, 4.5, 9.6, cWall);
    A.box(0, 0.85, 0.5, 24.2, 1.5, 9.8, cBrick); // 下部青灰墙裙
    R.box(0, 4.78, 0.5, 25.0, 0.42, 10.6, C('#545b63'));
    // 北立面宽敞橱窗 + 蓝白门楣灯箱 + 双开玻璃门
    for (const wx of [-7.8, -3.2, 3.2, 7.8]) {
      GL.box(wx, 2.45, -4.34, 3.8, 2.25, 0.14, C('#4a728a'));
      GW.box(wx, 2.45, -4.22, 3.4, 1.95, 0.10, _warmGlow);
    }
    GL.box(0, 1.75, -4.34, 2.8, 3.1, 0.14, C('#3a5c72'));
    M.box(0, 3.98, -4.55, 23.6, 1.15, 0.45, cBlueSign);
    // 门口遮阳红白小雨棚
    A.box(0, 3.35, -5.25, 4.2, 0.18, 1.65, cRedAwning);

    // ★ 东侧灵魂细节：博实门口早点摊（「包子大叔」摊位：红白条遮阳棚 + 木柜台 + 叠高竹蒸笼 + 豆浆保温桶！）
    const tx = 14.8, tz = -2.2;
    for (const px of [-2.4, 2.4]) for (const pz of [-1.5, 1.5]) {
      M.cyl(tx + px, 0.15, tz + pz, 0.06, 0.06, 2.65, 6, C('#c8cdd2'));
    }
    A.box(tx, 2.85, tz, 5.4, 0.16, 3.5, cRedAwning);
    A.box(tx, 2.94, tz, 5.4, 0.08, 1.2, C('#f4f2ec')); // 红白条纹遮阳棚顶
    A.box(tx, 0.62, tz - 0.55, 4.4, 1.02, 0.95, C('#7e5232')); // 早点木柜台
    // 三摞高高叠起的竹蒸笼 + 不锈钢豆浆桶
    for (const sx of [-1.35, -0.55, 0.25]) {
      for (let st = 0; st < 4; st++) {
        A.cyl(tx + sx, 1.16 + st * 0.22, tz - 0.55, 0.30, 0.30, 0.20, 10, cSteam);
      }
      A.cyl(tx + sx, 2.04, tz - 0.55, 0.31, 0.18, 0.12, 10, C('#c4a472')); // 蒸笼盖
    }
    M.cyl(tx + 1.35, 1.15, tz - 0.55, 0.26, 0.26, 0.62, 10, C('#d6dce2')); // 豆浆保温桶
    GW.sphere(tx, 2.58, tz - 0.4, 0.18, 0.18, 0.18, 6, 4, _warmGlow);     // 清晨挂灯泡

    for (const b of [A, R, M, S, GL, GW]) b.pop();

    addPlaque('博实商店', bx, by + 3.98, bz - 4.82, Math.PI, 7.6, 1.12, { bg: '#18508c', fg: '#ffffff', border: '#e83c2e' });
    addPlaque('博实早点·包子', bx + 14.8, by + 2.48, bz - 2.2 - 1.78, Math.PI, 4.4, 0.68, { bg: '#b8241c', fg: '#fff2b0', border: '#f4d272' });
  }

  // =========================================================================
  // 4. 老学二食堂 & 学三食堂 · 康博斯餐厅（2016 年拆建家园食堂前的原址经典双红砖食堂 (-158, 698)）
  // =========================================================================
  {
    const cx0 = -158.0, cz0 = 698.0, cy0 = terrainH(cx0, cz0);
    const cRedBrick = C(COL.redBrick);
    const cTrim = C('#d6cec0');
    const cRoof = C('#535a62');
    const cGlass = C('#3c5e74');

    const buildOldCanteen = (ox, oz, w, d, title, plaqueSide) => {
      for (const b of [A, R, M, S, GL, GW]) b.push().translate(cx0 + ox, cy0, cz0 + oz);
      S.box(0, 0.2, 0, w + 1.6, 1.6, d + 1.6, _stone);
      A.box(0, 4.4, 0, w, 7.2, d, cRedBrick);
      M.box(0, 4.45, 0, w + 0.35, 0.28, d + 0.35, cTrim); // 二层腰线
      M.box(0, 8.05, 0, w + 0.4, 0.32, d + 0.4, cTrim);
      // 两层成排热气腾腾的食堂大窗
      const cols = Math.round(w / 4.8);
      for (let f = 0; f < 2; f++) {
        const wy = 2.6 + f * 3.5;
        for (let i = 0; i < cols; i++) {
          const wx = -w * 0.5 + ((i + 0.5) / cols) * w;
          const lit = (i + f) % 3 !== 0;
          (lit ? GW : GL).box(wx, wy, d * 0.5 + 0.06, 2.7, 1.9, 0.12, lit ? _warmGlow : cGlass);
          (lit ? GW : GL).box(wx, wy, -d * 0.5 - 0.06, 2.7, 1.9, 0.12, lit ? _warmGlow : cGlass);
        }
      }
      // 经典 50–90 年代青灰双坡大屋顶 + 东侧大门雨棚
      roofGeo(R, { w: w + 0.8, d: d + 0.8, ov: 1.0, h: 3.4, y: 8.2, c: cRoof, type: 'x', up: 0.20 });
      M.box(w * 0.5 + 1.6, 3.6, 0, 3.2, 0.36, 7.2, cTrim);
      for (const sz of [-2.8, 2.8]) M.box(w * 0.5 + 2.8, 1.8, sz, 0.42, 3.6, 0.42, cTrim);
      for (const b of [A, R, M, S, GL, GW]) b.pop();

      if (plaqueSide === 'E') {
        addPlaque(title, cx0 + ox + w * 0.5 + 3.25, cy0 + 3.85, cz0 + oz, Math.PI / 2, 6.2, 1.15, { bg: '#7c2018', fg: '#fae49c', border: '#e0bc62' });
      }
      addPlaque(title, cx0 + ox, cy0 + 6.9, cz0 + oz + d * 0.5 + 0.28, 0, 6.8, 1.25, { bg: '#7c2018', fg: '#fae49c', border: '#e0bc62' });
    };

    buildOldCanteen(0, -19.0, 46.0, 21.0, '学二食堂', 'E');
    buildOldCanteen(0, 21.0, 48.0, 23.0, '康博斯餐厅', 'E');
    // 中间老红砖地坪庭院
    S.box(cx0, cy0 + 0.04, cz0 + 1.0, 52.0, 0.12, 18.0, C('#9e988d'));
  }

  // =========================================================================
  // 5. 老南墙 · 小南门 & 90 年代南墙商业街（2001 年整治前 (-169.5, 907.4)，替代现代南一门！）
  // =========================================================================
  {
    const sx = -169.5, sz = 907.4, sy = terrainH(sx, sz), rot = 0.022;
    const cOldBrick = C('#7d7b74');
    const cShopBrick = C('#925040');

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(sx, sy, sz).rotY(rot);
    S.box(0, 0.05, 1.5, 36.0, 0.12, 18.0, C('#9c968c'));

    // 简朴老式青灰砖「小南门」门柱与红白拱形铁艺门头
    for (const px of [-4.4, 4.4]) {
      A.box(px, 1.85, 0, 1.15, 3.7, 1.15, cOldBrick);
      S.box(px, 3.82, 0, 1.35, 0.24, 1.35, _stone);
    }
    // 两侧青砖压顶短翼墙（衔接共享南墙 ±6.4m 开口，零空隙）
    for (const sgn of [-1, 1]) {
      A.box(sgn * 5.85, 1.5, 0, 2.1, 3.2, 0.55, C('#8a857b'));
      R.box(sgn * 5.85, 3.2, 0, 2.2, 0.32, 0.82, C(COL.greyRoof));
    }
    A.box(0, 4.18, 0, 10.2, 0.72, 0.48, C('#a8241c'));
    // 门侧小青砖值班房
    A.box(6.4, 1.35, -1.2, 2.8, 2.7, 2.4, cOldBrick);
    R.box(6.4, 2.82, -1.2, 3.2, 0.22, 2.8, C('#50565e'));

    // 老南墙外标志性 90 年代商业街门面（东西两排平房商铺：风入松书店、飞宇网吧、旧书店、小南门小吃）
    const shops = [
      [-15.5, 4.2, 8.4, '风入松书店', '#224a38', '#f6e4a0'],
      [-24.6, 4.2, 8.0, '旧书摊 · 复印社', '#3a4a62', '#ffffff'],
      [14.2, 4.2, 8.6, '飞宇网吧 · 24小时', '#1c3e7a', '#6ef0ff'],
      [23.5, 4.2, 8.0, '小南门烤串 · 拉面', '#9c2218', '#ffe484'],
    ];
    for (const [ox, oz, sw] of shops) {
      A.box(ox, 1.85, oz, sw, 3.6, 5.2, cShopBrick);
      R.box(ox, 3.78, oz, sw + 0.5, 0.28, 5.8, C('#50555d'));
      GL.box(ox, 1.45, oz + 2.64, sw - 1.6, 2.1, 0.12, C('#446880'));
      GW.box(ox, 1.45, oz + 2.52, sw - 2.0, 1.85, 0.10, _warmGlow);
    }
    for (const b of [A, R, M, S, GL, GW]) b.pop();

    addPlaque('北大 · 小南门', sx, sy + 4.18, sz + 0.34, rot, 4.8, 0.80, { bg: '#9c2018', fg: '#ffffff', border: '#f4d67a' });
    const shopsP = [
      [-15.5, 6.95, '风入松书店', '#224a38', '#f6e4a0'],
      [-24.6, 6.95, '旧书摊 · 复印社', '#3a4a62', '#ffffff'],
      [14.2, 6.95, '飞宇网吧', '#1c3e7a', '#88f4ff'],
      [23.5, 6.95, '小南门小吃', '#9c2218', '#ffe484'],
    ];
    for (const [ox, oz, txt, bg, fg] of shopsP) {
      addPlaque(txt, sx + ox, sy + 3.15, sz + oz, rot, 5.2, 0.76, { bg, fg, border: '#e0bc62' });
    }
  }

  // =========================================================================
  // 6. 1975 老图书馆东侧正门（90 年代东楼尚未落成前，1975 西楼脊楼东壁直面广场！）
  // =========================================================================
  {
    const lx = 22.6, lz = 306.8 + 6.5, ly = terrainH(lx, lz);
    S.box(lx + 2.2, ly + 0.45, lz, 4.4, 1.1, 14.0, _stone);
    M.box(lx + 1.8, ly + 4.6, lz, 3.6, 0.45, 11.2, C('#d6d0c4'));
    GL.box(lx + 0.12, ly + 2.5, lz, 0.16, 3.8, 8.8, C('#42667e'));
    GW.box(lx - 0.05, ly + 2.5, lz, 0.12, 3.2, 8.0, _warmGlow);
    addPlaque('北京大学图书馆（1975 馆）', lx + 0.35, ly + 13.4, lz, Math.PI / 2, 7.6, 1.55, { bg: '#222830', fg: '#f2d98b', border: '#a88c4a' });
  }

  // =========================================================================
  // 7. 90 年代老校医院（位于学五食堂东北角 (-168, 593)，三层老式砖混门诊楼 + 急诊雨棚 + 红十字院门）
  // =========================================================================
  {
    const hx = -168.0, hz = 593.0, hy = terrainH(hx, hz);
    const cWall = C('#d4cfc2');      // 90 年代经典淡米灰抹灰外墙
    const cPlinth = C('#7c463a');    // 红砖勒脚
    const cTrim = C('#ece7dc');      // 水磨石窗台与腰线
    const cRoof = C('#555c64');      // 青灰双坡瓦顶
    const cGlass = C('#3a5d73');
    const cRedCross = C('#cc2424');

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(hx, hy, hz);
    // 门诊小院地坪与台阶
    S.box(0, 0.05, 3.0, 38.0, 0.12, 24.0, C('#a9a397'));
    S.box(0, 0.32, 0, 33.2, 0.72, 16.8, _stone);
    // 红砖勒脚 + 三层主体门诊病房楼
    A.box(0, 1.25, 0, 32.0, 1.25, 15.6, cPlinth);
    A.box(0, 6.2, 0, 32.0, 8.8, 15.6, cWall);
    M.box(0, 4.15, 0, 32.4, 0.24, 16.0, cTrim);
    M.box(0, 7.35, 0, 32.4, 0.24, 16.0, cTrim);
    M.box(0, 10.62, 0, 32.6, 0.32, 16.2, cTrim);
    // 三层规整医院木格大窗（部分诊室夜间亮起暖灯）
    for (let f = 0; f < 3; f++) {
      const wy = 2.65 + f * 3.15;
      for (let i = 0; i < 8; i++) {
        const wx = -13.2 + i * 3.77;
        if (f === 0 && (i === 3 || i === 4)) continue;
        const lit = (i + f) % 2 === 0;
        (lit ? GW : GL).box(wx, wy, 7.86, 2.1, 1.75, 0.12, lit ? _warmGlow : cGlass);
        (lit ? GW : GL).box(wx, wy, -7.86, 2.1, 1.75, 0.12, lit ? _warmGlow : cGlass);
      }
    }
    // 经典青灰瓦双坡大屋顶
    roofGeo(R, { w: 32.8, d: 16.4, ov: 0.95, h: 3.3, y: 10.75, c: cRoof, type: 'x', up: 0.18 });
    // 南侧面向学五方向：急诊门诊挑檐雨棚 + 白柱 + 屋顶大红十字立体标志
    M.box(0, 3.85, 9.6, 9.4, 0.42, 3.8, cTrim);
    for (const px of [-3.8, 3.8]) M.box(px, 1.9, 11.1, 0.44, 3.8, 0.44, cTrim);
    GL.box(0, 1.95, 7.88, 5.2, 3.2, 0.14, cGlass);
    GW.box(0, 1.95, 7.75, 4.6, 2.8, 0.10, _warmGlow);
    // 门厅雨棚正中立体红十字
    M.box(0, 4.85, 11.35, 0.42, 1.35, 0.18, cRedCross);
    M.box(0, 4.85, 11.35, 1.35, 0.42, 0.18, cRedCross);
    // 院前低矮砖墙与东侧车棚
    for (const sx of [-12.5, 12.5]) {
      A.box(sx, 0.72, 14.5, 12.0, 1.44, 0.36, cPlinth);
      S.box(sx, 1.48, 14.5, 12.2, 0.14, 0.46, _stone);
    }
    M.box(14.5, 2.45, 11.5, 5.6, 0.14, 3.4, C('#5e6b73'));
    for (const cx of [12.1, 16.9]) for (const cz of [10.1, 12.9]) M.cyl(cx, 0, cz, 0.08, 0.08, 2.45, 6, C('#4a5056'));
    for (const b of [A, R, M, S, GL, GW]) b.pop();

    addPlaque('✚ 北京大学校医院', hx, hy + 8.95, hz + 8.02, 0, 7.2, 1.35, { bg: '#f6f8fa', fg: '#c82222', border: '#c82222' });
    addPlaque('门诊 · 急诊', hx, hy + 3.88, hz + 11.56, 0, 4.2, 0.66, { bg: '#c82222', fg: '#ffffff', border: '#f4e8e8' });
  }

  // =========================================================================
  // 8. 90 年代大澡堂 · 燕园老浴室（正对学五食堂东门 (-182, 636)，红砖主浴厅 + 气楼排汽天窗 + 锅炉房大烟囱 + 水房）
  // =========================================================================
  {
    const bx = -182.0, bz = 636.0, by = terrainH(bx, bz);
    const cRedBrick = C(COL.redBrick);
    const cDarkBrick = C('#7c3b30');
    const cTrim = C('#d8d2c6');
    const cRoof = C('#4c525a');
    const cSteam = C('#eef3f7');
    const cGlass = C('#7d99ab'); // 蒙着水雾的磨砂澡堂高窗

    for (const b of [A, R, M, S, GL, GW]) b.push().translate(bx, by, bz);
    // 门前水泥地坪（直面西侧学五食堂）
    S.box(-1.5, 0.05, 0, 34.0, 0.12, 24.0, C('#9f9a90'));
    S.box(0, 0.28, 0, 28.8, 0.65, 19.2, _stone);
    // 红砖主浴池大厅（东西长 27m × 南北宽 18m × 檐高 6.0m）
    A.box(0, 3.4, 0, 27.0, 5.8, 18.0, cRedBrick);
    M.box(0, 6.38, 0, 27.4, 0.28, 18.4, cTrim);
    // 经典双坡大屋顶 + 顶部通长排汽天窗（气楼）
    roofGeo(R, { w: 27.6, d: 18.6, ov: 0.85, h: 2.8, y: 6.45, c: cRoof, type: 'x', up: 0.12 });
    A.box(0, 9.25, 0, 17.5, 1.55, 4.4, cDarkBrick);
    GL.box(0, 9.35, 2.26, 15.8, 0.85, 0.10, cSteam);
    GL.box(0, 9.35, -2.26, 15.8, 0.85, 0.10, cSteam);
    R.box(0, 10.18, 0, 18.6, 0.28, 5.2, cRoof);
    // 气楼口飘散的温热水汽白雾
    for (const [sx, sy, sz, rx, ry] of [[-5, 11.2, 0.4, 2.4, 1.1], [0.5, 11.9, -0.3, 3.0, 1.4], [5.8, 11.4, 0.2, 2.2, 1.0]]) {
      M.sphere(sx, sy, sz, rx, ry, rx * 0.7, 7, 5, cSteam);
    }
    // 南北外墙成排高侧磨砂防窥雾窗
    for (let i = 0; i < 6; i++) {
      const wx = -10.5 + i * 4.2;
      GL.box(wx, 4.55, 9.06, 2.2, 1.25, 0.10, cGlass);
      GL.box(wx, 4.55, -9.06, 2.2, 1.25, 0.10, cGlass);
      GW.box(wx, 4.55, 8.95, 1.9, 1.0, 0.08, _warmGlow);
    }
    // 西侧正对学五食堂：男女分口雨棚大门（北侧男浴 / 南侧女浴 + 中间买澡票/刷卡小窗口）
    M.box(-14.9, 3.45, 0, 2.9, 0.34, 13.6, cTrim);
    for (const pz of [-6.0, -1.6, 1.6, 6.0]) M.box(-16.0, 1.72, pz, 0.34, 3.45, 0.34, cTrim);
    // 男女分口木框大门与中央售票亭小窗
    A.box(-13.56, 1.65, -4.0, 0.16, 2.8, 2.2, C('#2b4a68'));
    A.box(-13.56, 1.65, 4.0, 0.16, 2.8, 2.2, C('#8c3238'));
    GW.box(-13.58, 1.95, 0, 0.16, 1.15, 1.65, _warmGlow);
    // 西侧墙外一排 90 年代学生打开水龙头水台（水房）
    S.box(-14.2, 0.52, -7.8, 1.1, 1.04, 2.8, _stone);
    M.box(-13.9, 1.18, -7.8, 0.22, 0.18, 2.2, C('#687078'));

    // 东侧紧邻的红砖锅炉房 + 高耸 20 米老式圆形红砖大烟囱 + 袅袅白烟
    A.box(16.6, 2.35, -2.5, 6.4, 4.7, 9.2, cDarkBrick);
    R.box(16.6, 4.82, -2.5, 6.8, 0.28, 9.6, cRoof);
    A.cyl(17.8, 0, 4.6, 1.25, 0.72, 20.5, 10, cDarkBrick);
    for (const ry of [6.5, 12.5, 18.2, 20.1]) M.cyl(17.8, ry, 4.6, 1.08 - ry * 0.018, 1.08 - ry * 0.018, 0.28, 10, cTrim);
    for (const [cx, cy, cz, r] of [[18.1, 21.4, 4.6, 1.15], [19.0, 22.8, 4.1, 1.55], [20.4, 24.3, 3.5, 1.85]]) {
      M.sphere(cx, cy, cz, r, r * 0.75, r, 7, 5, cSteam);
    }
    for (const b of [A, R, M, S, GL, GW]) b.pop();

    // 正对学五食堂（西向 -X）醒目标识牌匾
    addPlaque('燕园大浴室 · 澡堂', bx - 16.42, by + 3.52, bz, -Math.PI / 2, 6.6, 1.05, { bg: '#1e4a7a', fg: '#ffffff', border: '#e8d488' });
    addPlaque('男浴', bx - 13.72, by + 3.05, bz - 4.0, -Math.PI / 2, 1.85, 0.56, { bg: '#205088', fg: '#ffffff', border: '#c8d8ec' });
    addPlaque('女浴', bx - 13.72, by + 3.05, bz + 4.0, -Math.PI / 2, 1.85, 0.56, { bg: '#9c2c38', fg: '#ffffff', border: '#f4ccd0' });
    addPlaque('燕园大浴室', bx, by + 5.65, bz + 9.18, 0, 5.8, 1.05, { bg: '#1e4a7a', fg: '#ffffff', border: '#e8d488' });
  }

  setBuildEra('shared');
}
