// ===== 06b_landmarks.js =====
// ---------------------------------------------------------------------------
// 06b 燕园专属 S 级精雕地标（与 OpenStreetMap 230 栋实测建筑无缝互补，零重叠）：
//     西校门(-428,6，含石狮/匾额)、华表一对(-353,-6/17)、办公楼贝公楼(-273,1)、
//     蔡元培铜像(-178,-2)、十三层博雅塔(186,79)、石舫(20,-19)、翻尾石鱼(-106,17)、
//     湖心亭、乾隆诗碑、钟亭(-12,-118)、慈济寺山门花神庙(59,65)、斯诺墓(58,81)、
//     静园草坪紫藤花架与匾额、校友桥及湖心岛桥梁
// ---------------------------------------------------------------------------

// ---- 1. 北京大学西校门（参照实景高清照片 1:1 精雕：五开间灰筒瓦歇山顶、苏式青绿蓝金彩画、
//         深蓝底雕金框微倾「北京大学」匾额、青绿龙头吊挂宫灯、朱漆铜钉大门、菱格槛窗、青石须弥座石狮）----
function buildWestGate() {
  const x = -428, z = 6, y0 = terrainH(x, z);
  const A = G.arch, R = G.roof, S = G.stone, GL = G.glow;
  const cGateRed = C('#9c281e');
  const cGateRedDark = C('#721b14');
  const cGreyBrick = C('#7c7d78');
  const cStoneLion = C('#9a978c');
  const cRoofGrey = C('#5c636c');
  const cDragon = C('#277266');

  // 生成三张实景高还原程序化纹理：朱漆九路金门钉大门、红漆菱格槛窗、苏式青绿蓝金彩画横枋
  const doorTex = canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#8b2118'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d4a644'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#5c140e'; g.fillRect(w / 2 - 3, 0, 6, h); // 双扇中缝
    // 纵横金色门钉（左右各 5×7 颗）
    for (const side of [0, 1]) {
      const bx0 = side ? w / 2 + 16 : 16;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
        const px = bx0 + c * 23, py = 36 + r * 44;
        const gr = g.createRadialGradient(px - 2, py - 2, 1, px, py, 7);
        gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.55, '#d8a234'); gr.addColorStop(1, '#7a5212');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, 6.2, 0, TAU); g.fill();
      }
      // 鎏金铺首衔环
      const rx = side ? w / 2 + 24 : w / 2 - 24, ry = h * 0.56;
      g.strokeStyle = '#e8bd54'; g.lineWidth = 4; g.beginPath(); g.arc(rx, ry, 14, 0, TAU); g.stroke();
      g.fillStyle = '#d6a036'; g.beginPath(); g.arc(rx, ry - 10, 8, 0, TAU); g.fill();
    }
  }, false);

  const latticeTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#381512'; g.fillRect(0, 0, w, h);
    // 红色斜向菱格细窗棂
    g.strokeStyle = '#9c2c20'; g.lineWidth = 5;
    for (let i = -h; i < w + h; i += 18) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
      g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();
    }
    // 三联窗框立梃与裙板
    g.strokeStyle = '#8b2118'; g.lineWidth = 14; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#8b2118';
    g.fillRect(w / 3 - 5, 0, 10, h);
    g.fillRect((w * 2) / 3 - 5, 0, 10, h);
    g.fillRect(0, h * 0.78, w, h * 0.22);
    g.strokeStyle = '#c4543e'; g.lineWidth = 3; g.strokeRect(12, h * 0.82, w - 24, h * 0.14);
  }, false);

  const beamTex = canvasTex(1024, 128, (g, w, h) => {
    g.fillStyle = '#183d60'; g.fillRect(0, 0, w, h); // 苏式彩画青蓝主底
    // 金边上下线脚 + 红绿相间彩画格
    g.fillStyle = '#d6a43e'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 10, w, 10);
    g.fillStyle = '#1f6c58'; g.fillRect(0, 12, w, 34);
    g.fillStyle = '#244e86'; g.fillRect(0, 50, w, 36);
    g.fillStyle = '#195e4c'; g.fillRect(0, 90, w, 26);
    // 包袱心山水花鸟椭圆锦纹（西校门彩画最经典视觉符号）
    for (let cx = 64; cx < w; cx += 128) {
      g.fillStyle = '#d8aa44'; g.beginPath(); g.ellipse(cx, h * 0.52, 42, 28, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8e4d0'; g.beginPath(); g.ellipse(cx, h * 0.52, 36, 22, 0, 0, TAU); g.fill();
      g.fillStyle = '#387654'; g.beginPath(); g.ellipse(cx - 8, h * 0.56, 16, 10, 0, 0, TAU); g.fill();
      g.fillStyle = '#34648c'; g.beginPath(); g.ellipse(cx + 10, h * 0.48, 12, 8, 0, 0, TAU); g.fill();
      // 两侧箍头金纹
      g.fillStyle = '#e0b248'; g.fillRect(cx - 60, 16, 8, h - 32); g.fillRect(cx + 52, 16, 8, h - 32);
    }
  }, false);

  for (const b of [A, R, S, GL]) b.push().translate(x, y0, z).rotY(-Math.PI / 2);

  // 1. 宽阔石板缓坡台基（中三间略抬起平缓过渡至路面）
  S.box(0, 0.14, 0, 24.5, 0.32, 9.2, _stone);
  S.box(0, 0.08, 4.6, 15.2, 0.2, 3.2, C('#b9b4a8')); // 门前缓坡石道

  // 2. 五开间结构柱网：x = [-10.4, -6.2, -2.5, 2.5, 6.2, 10.4]（外两间槛窗 + 次两间朱门 + 中间宽门洞）
  const pxs = [-10.4, -6.2, -2.5, 2.5, 6.2, 10.4];
  for (const px of pxs) {
    for (const pz of [-2.4, 2.4]) {
      A.cyl(px, 0.3, pz, 0.28, 0.25, 5.2, 10, cGateRed);
      S.cyl(px, 0.3, pz, 0.42, 0.34, 0.36, 10, _stone);
    }
  }
  // 门洞两侧厚重朱红山墙墩（带圆拱顶石饰，如实景照片左右端头）
  for (const s of [-1, 1]) {
    A.box(s * 11.15, 2.5, 0.4, 1.5, 4.7, 5.4, cGateRed);
    S.sphere(s * 11.15, 4.9, 2.4, 0.62, 0.45, 0.62, 8, 6, _stone);
    // 两侧延伸的燕园灰砖红墙翼墙
    A.box(s * 17.5, 2.1, -0.5, 11.5, 4.0, 0.85, cGreyBrick);
    R.box(s * 17.5, 4.3, -0.5, 12.0, 0.5, 1.4, cRoofGrey);
  }

  // 3. 外两间（左 1、右 5）：青灰砖下碱墙基（高 1.45m）+ 上方三联红漆菱格槛窗
  for (const s of [-1, 1]) {
    const bx = s * 8.3;
    A.box(bx, 1.0, 0.6, 4.1, 1.45, 2.8, cGreyBrick);
    A.box(bx, 3.2, 0.6, 4.0, 2.95, 2.4, cGateRedDark);
  }
  // 次两间（左 2、右 4）：左门扇半掩展现满门九路金门钉，右门扇敞开迎客；中门洞宽敞通透
  // 右次间向内敞开的两扇朱门
  A.box(2.75, 2.35, -1.2, 0.18, 4.1, 1.8, cGateRedDark);
  A.box(5.95, 2.35, -1.2, 0.18, 4.1, 1.8, cGateRedDark);
  // 中门向内敞开的厚重门扇
  A.box(-2.25, 2.35, -1.1, 0.2, 4.1, 2.1, cGateRedDark);
  A.box(2.25, 2.35, -1.1, 0.2, 4.1, 2.1, cGateRedDark);

  // 4. 斗拱层 + 红金万字纹椽头带 + 彩画额枋与雀替
  A.box(0, 5.42, 2.5, 22.8, 0.36, 0.55, cGateRed);
  A.box(0, 5.42, -2.5, 22.8, 0.36, 0.55, cGateRed);
  // 精细斗拱齿列（32 攒）
  for (let i = -11; i <= 11; i++) {
    A.box(i * 0.96, 5.72, 2.68, 0.38, 0.36, 0.56, _fascia);
    A.box(i * 0.96, 5.72, -2.68, 0.38, 0.36, 0.56, _fascia);
    A.box(i * 0.96, 5.95, 2.82, 0.24, 0.22, 0.42, _beamGold);
    A.box(i * 0.96, 5.95, -2.82, 0.24, 0.22, 0.42, _beamGold);
  }
  // 门洞上方青绿镂空雀替
  for (const cx of [-4.35, 0, 4.35]) {
    const hw = cx === 0 ? 2.2 : 1.55;
    A.box(cx - hw + 0.35, 4.45, 2.4, 0.7, 0.45, 0.24, _fascia);
    A.box(cx + hw - 0.35, 4.45, 2.4, 0.7, 0.45, 0.24, _fascia);
  }

  // 5. 实景标志：中门双柱前伸的青绿龙头挑梁 + 六角青铜框玻璃宫灯（对照特写照片！）
  for (const s of [-1, 1]) {
    const lx = s * 2.55;
    A.box(lx, 4.88, 3.15, 0.26, 0.28, 1.55, cGateRed);       // 挑出木梁
    A.sphere(lx, 5.05, 3.85, 0.28, 0.28, 0.42, 7, 5, cDragon); // 雕彩青绿龙头
    A.cyl(lx, 4.28, 3.62, 0.04, 0.04, 0.65, 6, C('#4a3c28'));  // 吊杆
    // 六角玻璃宫灯（青铜框 + 温暖灯芯）
    A.prism(lx, 3.52, 3.62, 0.34, 0.1, 6, C('#4a3c28'));
    A.prism(lx, 4.22, 3.62, 0.36, 0.1, 6, C('#4a3c28'));
    GL.prism(lx, 3.62, 3.62, 0.26, 0.6, 6, _warmGlow);
  }

  // 6. 实景同款：传统青灰筒瓦歇山大屋顶（非绿瓦！飞檐翘角 + 正脊两端龙形吻兽 + 垂脊走兽）
  roofGeo(R, { w: 22.4, d: 6.2, ov: 1.75, h: 4.35, y: 5.95, c: 'greyRoof', type: 'x', up: 0.92 });
  // 正脊两端威严吻兽
  for (const s of [-1, 1]) {
    R.box(s * 7.6, 10.95, 0, 0.68, 1.15, 0.56, cRoofGrey);
    R.box(s * 7.3, 11.45, 0, 0.52, 0.42, 0.48, cRoofGrey);
  }
  // 四角垂脊走兽剪影
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const t = 0.08 + k * 0.09;
      R.box(sx * lerp(12.2, 8.2, t), 6.3 + t * 2.2, sz * lerp(4.6, 2.2, t), 0.22, 0.38, 0.22, cRoofGrey);
    }
  }

  // 7. 门前一对威严青石石狮（精准坐落于左右外开间红墩正前方 x = ±10.2，多层雕花青灰须弥座）
  for (const s of [-1, 1]) {
    const lx = s * 10.2, lz = 5.4;
    S.box(lx, 0.3, lz, 2.55, 0.6, 2.85, cStoneLion);
    S.box(lx, 0.95, lz, 2.15, 0.72, 2.45, cStoneLion);
    S.box(lx, 1.48, lz, 2.38, 0.34, 2.68, cStoneLion);
    // 蹲踞石狮造型（厚实胸膛、卷鬣狮首、前爪按绣球/幼狮）
    S.sphere(lx, 2.32, lz - 0.15, 0.72, 0.85, 0.95, 9, 7, cStoneLion);
    S.sphere(lx, 3.25, lz + 0.28, 0.58, 0.60, 0.62, 9, 7, cStoneLion);
    S.cyl(lx - 0.34, 1.66, lz + 0.55, 0.20, 0.18, 0.95, 7, cStoneLion);
    S.cyl(lx + 0.34, 1.66, lz + 0.55, 0.20, 0.18, 0.95, 7, cStoneLion);
    S.sphere(lx, 1.92, lz + 0.78, 0.28, 0.28, 0.28, 7, 5, cStoneLion); // 足下绣球
  }

  for (const b of [A, R, S, GL]) b.pop();

  // 8. 挂载独立高清纹理面板（世界坐标系，正西面朝向 -X，rotY = -PI/2）
  // (a) 苏式青绿蓝金彩画横枋（东西两面）
  addDecorPanel(beamTex, x - 2.52, y0 + 4.92, z, -Math.PI / 2, 22.0, 0.82, 0.12);
  addDecorPanel(beamTex, x + 2.52, y0 + 4.92, z, Math.PI / 2, 22.0, 0.82, 0.12);
  // (b) 外两间红漆菱格槛窗（南侧 z + 8.3 与北侧 z - 8.3）
  addDecorPanel(latticeTex, x - 1.85, y0 + 3.2, z - 8.3, -Math.PI / 2, 3.9, 2.85, 0.12);
  addDecorPanel(latticeTex, x - 1.85, y0 + 3.2, z + 8.3, -Math.PI / 2, 3.9, 2.85, 0.12);
  addDecorPanel(latticeTex, x + 1.85, y0 + 3.2, z - 8.3, Math.PI / 2, 3.9, 2.85, 0.12);
  addDecorPanel(latticeTex, x + 1.85, y0 + 3.2, z + 8.3, Math.PI / 2, 3.9, 2.85, 0.12);
  // (c) 左次间闭拢的朱漆九路金门钉双扇大门（实景照片左侧朱门）
  addDecorPanel(doorTex, x - 0.8, y0 + 2.38, z - 4.35, -Math.PI / 2, 3.55, 4.15, 0.16);
  // (d) 实景标志：深靛蓝底、雕金回纹宽框、向前微倾 18° 的毛体「北京大学」匾额！
  const pStyle = { bg: '#1b2d52', fg: '#e5b74a', border: '#c29238', ornateFrame: true, tiltX: 0.30 };
  addPlaque('北京大学', x - 2.95, y0 + 5.18, z, -Math.PI / 2, 4.7, 1.72, pStyle);
  addPlaque('北京大学', x + 2.95, y0 + 5.18, z, Math.PI / 2, 4.7, 1.72, pStyle);
}

// ---- 2. 办公楼前汉白玉华表一对（参照实景照片：八角汉白玉围栏 + 雕龙柱身 + 云板 + 望天吼）----
function buildHuabiaoPair() {
  const S = G.stone, GL = G.glow;
  const cMarble = C('#f4f1e8');
  for (const cz of [-5.7, 17.0]) {
    const x = -353, y0 = terrainH(x, cz);
    S.push().translate(x, y0, cz);
    // 实景同款：八角汉白玉须弥围栏 + 八角望柱
    S.prism(0, 0.0, 0, 3.4, 0.45, 8, cMarble);
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * TAU, a1 = ((i + 1) / 8) * TAU;
      const p0x = Math.cos(a0) * 3.1, p0z = Math.sin(a0) * 3.1;
      const p1x = Math.cos(a1) * 3.1, p1z = Math.sin(a1) * 3.1;
      S.box(p0x, 0.95, p0z, 0.28, 1.25, 0.28, cMarble);
      S.sphere(p0x, 1.68, p0z, 0.16, 0.2, 0.16, 6, 4, cMarble);
      const mx = (p0x + p1x) * 0.5, mz = (p0z + p1z) * 0.5;
      const ang = Math.atan2(p1z - p0z, p1x - p0x);
      const len = Math.hypot(p1x - p0x, p1z - p0z);
      S.push().translate(mx, 0.92, mz).rotY(-ang);
      S.box(0, 0.22, 0, len, 0.18, 0.18, cMarble);
      S.box(0, -0.18, 0, len, 0.42, 0.14, cMarble);
      S.pop();
    }
    S.prism(0, 0.45, 0, 1.95, 0.95, 8, cMarble);
    S.prism(0, 1.4, 0, 1.25, 0.55, 8, cMarble);
    S.cyl(0, 1.95, 0, 0.68, 0.54, 9.4, 12, cMarble);
    S.box(0, 9.8, 0, 3.9, 0.82, 0.28, cMarble);
    S.box(0, 9.8, 0, 0.28, 0.82, 1.65, cMarble);
    S.cyl(0, 11.35, 0, 1.18, 1.28, 0.36, 12, cMarble);
    S.sphere(0, 12.35, 0, 0.55, 0.72, 0.62, 8, 6, cMarble);
    S.pop();
    GL.sphere(x - 1.6, y0 + 0.9, cz, 0.22, 0.22, 0.22, 6, 4, _warmGlow);
  }
}

// ---- 3. 办公楼（贝公楼，参照实景照片 1:1 古典精雕：高举折青灰筒瓦歇山大屋顶 + 南北歇山配翼 +
//         朱红大柱与格扇花窗 + 青绿蓝金苏式彩画与密排斗拱 + 汉白玉抱厦台阶栏杆 + 圆形五彩大花坛）+ 蔡元培像 ----
function buildOfficeBuilding() {
  const x = -273, z = 1.5, y0 = terrainH(x, z);
  const A = G.arch, R = G.roof, S = G.stone, GL = G.glow;
  const cWall = C('#ebe6da');
  const cBaseBrick = C('#7f7d76');
  const cRed = C('#9c281e');
  const cRedDark = C('#6f1b14');
  const cRoofGrey = C('#5d646d');
  const cMarble = C('#f1ede3');
  const cCypress = C('#2d4d2c');
  const cCypressHi = C('#3b6236');

  // (a) 高清古典中式朱红格扇花窗纹理（白粉墙垛 + 朱红棂条步步锦花窗 + 古铜暖棕窗心，彻底杜绝现代写字楼感！）
  const winTex = canvasTex(512, 512, (g, w, h) => {
    // 顶部与底部的洁白粉墙垛与青灰墙裙
    g.fillStyle = '#ebe6da'; g.fillRect(0, 0, w, h);
    // 左右对称宽白墙垛，中间开大面积古典朱红三联格扇窗
    const padX = 34, padY = 18;
    const wx = padX, wy = padY, ww = w - padX * 2, wh = h - padY * 2;
    // 深红木窗套与暗暖木质内室底色
    g.fillStyle = '#3b1e16'; g.fillRect(wx, wy, ww, wh);
    // 微微透出室内典雅暖木窗纸/茶色玻璃层次
    const gr = g.createLinearGradient(0, wy, 0, wy + wh);
    gr.addColorStop(0, '#5a3a26'); gr.addColorStop(0.55, '#3b2419'); gr.addColorStop(1, '#26140e');
    g.fillStyle = gr; g.fillRect(wx + 12, wy + 12, ww - 24, wh - 24);
    // 朱红三联直棂与横格（实景办公楼标志性细密朱红方格木窗）
    g.strokeStyle = '#a32c20'; g.lineWidth = 10;
    for (let i = 1; i <= 5; i++) {
      const gx = wx + (ww * i) / 6;
      g.beginPath(); g.moveTo(gx, wy); g.lineTo(gx, wy + wh); g.stroke();
    }
    for (let j = 1; j <= 6; j++) {
      const gy = wy + (wh * j) / 7;
      g.beginPath(); g.moveTo(wx, gy); g.lineTo(wx + ww, gy); g.stroke();
    }
    // 粗立梃分隔三扇高窗 + 上部横披窗花 + 下部朱红雕花裙板
    g.fillStyle = '#92231a';
    g.fillRect(wx, wy, ww, 18);
    g.fillRect(wx, wy + wh * 0.24, ww, 16);
    g.fillRect(wx, wy + wh * 0.78, ww, wh * 0.22);
    g.fillRect(wx + ww / 3 - 9, wy, 18, wh);
    g.fillRect(wx + (ww * 2) / 3 - 9, wy, 18, wh);
    g.strokeStyle = '#b93b2c'; g.lineWidth = 4;
    g.strokeRect(wx + 14, wy + wh * 0.82, ww / 3 - 34, wh * 0.14);
    g.strokeRect(wx + ww / 3 + 16, wy + wh * 0.82, ww / 3 - 32, wh * 0.14);
    g.strokeRect(wx + (ww * 2) / 3 + 16, wy + wh * 0.82, ww / 3 - 30, wh * 0.14);
    g.strokeStyle = '#7c1c14'; g.lineWidth = 14; g.strokeRect(wx, wy, ww, wh);
  }, false);

  // (b) 实景办公楼同款：青绿蓝金和玺/苏式彩画长额枋（对照实景照片檐下醒目蓝绿金彩画带！）
  const eaveBeamTex = canvasTex(1024, 128, (g, w, h) => {
    g.fillStyle = '#183f66'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d8aa42'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    g.fillStyle = '#1f6e59'; g.fillRect(0, 12, w, 34);
    g.fillStyle = '#204e8e'; g.fillRect(0, 48, w, 38);
    g.fillStyle = '#9e2b20'; g.fillRect(0, 88, w, 28);
    for (let cx = 48; cx < w; cx += 96) {
      g.fillStyle = '#e2b64c'; g.beginPath(); g.ellipse(cx, h * 0.44, 34, 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#1f5e52'; g.beginPath(); g.ellipse(cx, h * 0.44, 26, 17, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8dec4'; g.beginPath(); g.ellipse(cx, h * 0.44, 14, 9, 0, 0, TAU); g.fill();
      g.fillStyle = '#d8a83e'; g.fillRect(cx - 45, 14, 7, h - 28); g.fillRect(cx + 38, 14, 7, h - 28);
    }
  }, false);

  // (c) 正门三开间朱红雕花隔扇宫门纹理
  const palaceDoorTex = canvasTex(384, 384, (g, w, h) => {
    g.fillStyle = '#8b2118'; g.fillRect(0, 0, w, h);
    const cols = 4, cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const dx = c * cw;
      g.fillStyle = '#471a12'; g.fillRect(dx + 10, 16, cw - 20, h * 0.60);
      g.strokeStyle = '#a83024'; g.lineWidth = 6;
      for (let i = 1; i <= 3; i++) {
        g.beginPath(); g.moveTo(dx + 10 + ((cw - 20) * i) / 4, 16); g.lineTo(dx + 10 + ((cw - 20) * i) / 4, 16 + h * 0.60); g.stroke();
      }
      for (let j = 1; j <= 5; j++) {
        g.beginPath(); g.moveTo(dx + 10, 16 + (h * 0.60 * j) / 6); g.lineTo(dx + cw - 10, 16 + (h * 0.60 * j) / 6); g.stroke();
      }
      // 下部朱漆雕花裙板与金边
      g.fillStyle = '#96251b'; g.fillRect(dx + 8, h * 0.64, cw - 16, h * 0.34);
      g.strokeStyle = '#d8a948'; g.lineWidth = 4; g.strokeRect(dx + 14, h * 0.67, cw - 28, h * 0.26);
      g.strokeStyle = '#681610'; g.lineWidth = 6; g.strokeRect(dx + 3, 4, cw - 6, h - 8);
    }
  }, false);

  // 本地坐标：以办公楼中心 (x, y0, z) 为原点，rotY = -PI/2 使本地 +Z 朝正西（面向华表与西校门），本地 X 为南北走向
  for (const b of [A, R, S, GL]) b.push().translate(x, y0, z).rotY(-Math.PI / 2);

  // === 1. 主殿（正殿，实测 38m 南北 × 26m 东西，高台基 + 两层古典红柱白墙 + 巍峨灰筒瓦歇山大屋顶）===
  const mw = 38.0, md = 25.6, baseH = 1.9, wallH = 8.9, eaveY = baseH + wallH;
  // 石砌高须弥台基（下伸嵌地）+ 环殿石阶线脚
  S.box(0, baseH / 2 - 0.9, 0, mw + 2.6, baseH + 1.8, md + 2.6, _stone);
  S.box(0, baseH + 0.08, 0, mw + 3.0, 0.24, md + 3.0, cMarble);
  // 主殿白色粉墙与青灰砖墙裙核心
  A.box(0, baseH + 0.55, 0, mw - 1.2, 1.1, md - 1.4, cBaseBrick);
  A.box(0, baseH + 1.1 + (wallH - 1.1) / 2, 0, mw - 1.2, wallH - 1.1, md - 1.4, cWall);
  // 东西两面层间经典白石/红木腰线
  A.box(0, baseH + 4.35, md / 2 - 0.55, mw - 0.4, 0.38, 0.36, cMarble);
  A.box(0, baseH + 4.35, -md / 2 + 0.55, mw - 0.4, 0.38, 0.36, cMarble);

  // 环绕主殿的朱红通天大圆木柱（西面与东面各 10 根，南北山面各 5 根）+ 汉白玉鼓形柱础
  const mBays = 9;
  for (let i = 0; i <= mBays; i++) {
    const px = -mw / 2 + (i / mBays) * mw;
    for (const sz of [1, -1]) {
      A.cyl(px, baseH, sz * (md / 2 - 0.18), 0.32, 0.28, wallH, 10, cRed);
      S.cyl(px, baseH, sz * (md / 2 - 0.18), 0.46, 0.38, 0.34, 10, cMarble);
    }
  }
  for (let j = 1; j <= 4; j++) {
    const pz = -md / 2 + (j / 5) * md;
    for (const sx of [-1, 1]) {
      A.cyl(sx * (mw / 2 - 0.18), baseH, pz, 0.28, 0.25, wallH, 8, cRed);
      S.cyl(sx * (mw / 2 - 0.18), baseH, pz, 0.42, 0.34, 0.32, 8, cMarble);
    }
  }
  // 檐下红木大额枋 + 密排 3D 青绿金边斗拱齿列（38 攒，尽显大殿威仪）
  for (const sz of [1, -1]) {
    A.box(0, eaveY - 0.35, sz * (md / 2 - 0.12), mw + 0.6, 0.48, 0.62, cRed);
    A.box(0, eaveY - 1.15, sz * (md / 2 - 0.18), mw + 0.4, 0.92, 0.42, _fascia);
    for (let k = -17; k <= 17; k++) {
      A.box(k * 1.08, eaveY - 0.08, sz * (md / 2 + 0.24), 0.42, 0.44, 0.68, _fascia);
      A.box(k * 1.08, eaveY + 0.18, sz * (md / 2 + 0.42), 0.28, 0.26, 0.52, _beamGold);
    }
  }
  for (const sx of [-1, 1]) {
    A.box(sx * (mw / 2 - 0.12), eaveY - 0.35, 0, 0.62, 0.48, md + 0.4, cRed);
    A.box(sx * (mw / 2 - 0.18), eaveY - 1.15, 0, 0.42, 0.92, md + 0.2, _fascia);
  }

  // 主入口抱厦门廊 + 二层汉白玉望柱栏杆露天阳台 + 三出陛白石大台阶（完全对应实景照片中央门廊！）
  const pw = 12.6, pd = 3.8;
  S.box(0, baseH / 2 - 0.4, md / 2 + pd / 2 + 0.3, pw + 2.2, baseH + 0.8, pd + 1.8, cMarble);
  // 宽阔汉白玉台阶（6 级平缓步级 + 两侧汉白玉斜栏垂带）
  for (let s = 0; s < 6; s++) {
    S.box(0, baseH * (1 - (s + 0.5) / 6), md / 2 + pd + 1.1 + s * 0.62, 9.6, baseH * 0.20, 0.66, cMarble);
  }
  for (const sx of [-1, 1]) {
    S.box(sx * 5.2, baseH * 0.55, md / 2 + pd + 2.6, 0.55, baseH * 1.05, 4.2, cMarble);
  }
  // 门廊四根朱红迎宾大柱 + 门廊顶板 + 二层汉白玉精雕望柱栏杆（实景照片中非常亮眼的白色阳台栏杆！）
  for (const px of [-5.4, -2.1, 2.1, 5.4]) {
    A.cyl(px, baseH, md / 2 + pd - 0.2, 0.30, 0.27, 4.35, 10, cRed);
    S.cyl(px, baseH, md / 2 + pd - 0.2, 0.44, 0.36, 0.32, 10, cMarble);
  }
  A.box(0, baseH + 4.35, md / 2 + pd / 2, pw + 0.8, 0.52, pd + 0.8, _fascia);
  S.box(0, baseH + 4.68, md / 2 + pd / 2, pw + 1.1, 0.24, pd + 1.1, cMarble);
  // 二层白石望柱与雕花栏板
  const balY = baseH + 5.25;
  for (let i = -5; i <= 5; i++) {
    S.box(i * 1.24, balY, md / 2 + pd + 0.35, 0.22, 1.05, 0.22, cMarble);
    S.sphere(i * 1.24, balY + 0.62, md / 2 + pd + 0.35, 0.14, 0.16, 0.14, 6, 4, cMarble);
  }
  S.box(0, balY + 0.35, md / 2 + pd + 0.35, pw + 0.8, 0.14, 0.16, cMarble);
  S.box(0, balY - 0.12, md / 2 + pd + 0.35, pw + 0.8, 0.46, 0.12, cMarble);
  for (const sx of [-1, 1]) {
    S.box(sx * (pw / 2 + 0.35), balY + 0.35, md / 2 + pd / 2, 0.16, 0.14, pd + 0.6, cMarble);
    S.box(sx * (pw / 2 + 0.35), balY - 0.12, md / 2 + pd / 2, 0.12, 0.46, pd + 0.6, cMarble);
  }
  // 门廊与檐下古朴红宫灯 + 夜间典雅宫檐暖光洗墙（白天低调隐蔽，入夜尽显古典大殿金碧辉映）
  for (const lx of [-15.2, -9.5, -5.4, -2.1, 2.1, 5.4, 9.5, 15.2]) {
    const isPorch = Math.abs(lx) < 6;
    const lz = isPorch ? md / 2 + pd - 0.1 : md / 2 + 0.55;
    const ly = isPorch ? baseH + 3.55 : eaveY - 1.38;
    A.cyl(lx, ly + 0.48, lz, 0.05, 0.05, 0.52, 6, C('#4a3c28'));
    A.prism(lx, ly + 0.40, lz, 0.38, 0.10, 6, cRedDark);
    A.prism(lx, ly - 0.30, lz, 0.36, 0.10, 6, cRedDark);
    GL.prism(lx, ly - 0.24, lz, 0.30, 0.62, 6, _warmGlow);
  }
  // 门廊主入口上方与檐下细长暖光洗檐条（夜间点亮彩画与红柱轮廓）
  GL.box(0, baseH + 4.02, md / 2 + pd - 0.35, pw - 0.8, 0.16, 0.18, _warmGlow);
  GL.box(0, eaveY - 0.62, md / 2 + 0.05, mw - 2.0, 0.16, 0.16, _warmGlow);
  GL.box(0, eaveY - 0.62, -md / 2 - 0.05, mw - 2.0, 0.16, 0.16, _warmGlow);

  // 主殿巍峨高举折青灰筒瓦歇山大屋顶（对照实景照片：屋面宏伟高耸、举折优美、飞檐微翘、龙形吻兽凌空！）
  const mainRoofH = 9.8;
  roofGeo(R, { w: mw + 0.6, d: md + 0.6, ov: 2.35, h: mainRoofH, y: eaveY + 0.18, c: 'greyRoof', type: 'x', up: 1.35 });
  // 正脊两端雄伟龙形大吻兽 + 四角垂脊走兽
  const mRm = Math.max((mw + 5.3) / 2 - (md + 5.3) / 2 * 0.45, (mw + 5.3) / 2 * 0.30) * 0.84;
  for (const s of [-1, 1]) {
    R.box(s * (mRm - 0.1), eaveY + 0.18 + mainRoofH + 0.95, 0, 1.05, 1.75, 0.78, cRoofGrey);
    R.box(s * (mRm - 0.55), eaveY + 0.18 + mainRoofH + 1.65, 0, 0.78, 0.62, 0.68, cRoofGrey);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const t = 0.06 + k * 0.08;
      R.box(sx * lerp(mw / 2 + 2.4, mRm + 1.2, t), eaveY + 1.0 + t * 4.2, sz * lerp(md / 2 + 2.4, md / 2 * 0.55, t), 0.26, 0.48, 0.26, cRoofGrey);
    }
  }

  // === 2. 南北对称古典歇山配翼（实测 OSM 南北总长 71m，对照实景照片右侧低一层歇山耳房！）===
  const ww = 16.8, wd = 19.2, wBase = 1.6, wWallH = 6.2, wEaveY = wBase + wWallH;
  for (const side of [-1, 1]) {
    const wx = side * (mw / 2 + ww / 2 - 0.8); // 本地 X = ±26.6 -> 世界 Z = -25.1 / +28.1
    S.box(wx, wBase / 2 - 0.9, 0, ww + 1.6, wBase + 1.8, wd + 1.8, _stone);
    A.box(wx, wBase + 0.45, 0, ww - 0.6, 0.9, wd - 1.2, cBaseBrick);
    A.box(wx, wBase + 0.9 + (wWallH - 0.9) / 2, 0, ww - 0.6, wWallH - 0.9, wd - 1.2, cWall);
    // 配翼朱红檐柱 + 彩画额枋 + 斗拱
    for (let i = 0; i <= 4; i++) {
      const px = wx - ww / 2 + (i / 4) * ww;
      for (const sz of [1, -1]) {
        A.cyl(px, wBase, sz * (wd / 2 - 0.16), 0.25, 0.22, wWallH, 8, cRed);
        S.cyl(px, wBase, sz * (wd / 2 - 0.16), 0.36, 0.30, 0.26, 8, cMarble);
      }
    }
    for (const sz of [1, -1]) {
      A.box(wx, wEaveY - 0.32, sz * (wd / 2 - 0.12), ww + 0.4, 0.42, 0.48, cRed);
      A.box(wx, wEaveY - 0.95, sz * (wd / 2 - 0.16), ww + 0.2, 0.72, 0.36, _fascia);
    }
    // 配翼青灰筒瓦歇山屋顶（与主殿主屋顶形成经典高低错落的宫殿轮廓！）
    R.push().translate(wx, 0, 0);
    roofGeo(R, { w: ww + 1.2, d: wd + 0.4, ov: 1.75, h: 5.5, y: wEaveY + 0.12, c: 'greyRoof', type: 'x', up: 0.95 });
    R.box(side * 3.8, wEaveY + 5.95, 0, 0.72, 1.15, 0.56, cRoofGrey);
    R.pop();
  }

  for (const b of [A, R, S, GL]) b.pop();

  // === 3. 挂载独立高清纹理面板（世界坐标系，正西面朝向 -X，rotY = -PI/2；正东面朝向 +X，rotY = +PI/2）===
  // (a) 主殿东西立面：上/下层朱红格扇花窗 + 檐下蓝绿金彩画横枋 + 中央朱漆雕花宫门
  const mFrontX = x - md / 2 + 0.58, mBackX = x + md / 2 - 0.58;
  addDecorPanel(eaveBeamTex, x - md / 2 - 0.08, y0 + eaveY - 1.15, z, -Math.PI / 2, mw, 0.96, 0.14);
  addDecorPanel(eaveBeamTex, x + md / 2 + 0.08, y0 + eaveY - 1.15, z, Math.PI / 2, mw, 0.96, 0.14);
  for (let i = 0; i < mBays; i++) {
    const bz = z + (-mw / 2 + ((i + 0.5) / mBays) * mw);
    const bayW = (mw / mBays) - 0.55;
    // 二层全开间朱红方格木窗
    addDecorPanel(winTex, mFrontX, y0 + baseH + 6.45, bz, -Math.PI / 2, bayW, 3.25, 0.12);
    addDecorPanel(winTex, mBackX, y0 + baseH + 6.45, bz, Math.PI / 2, bayW, 3.25, 0.12);
    // 一层：中三间设朱红雕花隔扇宫门，两侧设朱红格扇高窗
    if (i >= 3 && i <= 5) {
      addDecorPanel(palaceDoorTex, mFrontX, y0 + baseH + 2.15, bz, -Math.PI / 2, bayW, 3.95, 0.14);
    } else {
      addDecorPanel(winTex, mFrontX, y0 + baseH + 2.35, bz, -Math.PI / 2, bayW, 3.15, 0.12);
    }
    addDecorPanel(winTex, mBackX, y0 + baseH + 2.35, bz, Math.PI / 2, bayW, 3.15, 0.12);
  }
  // (b) 南北配翼东西立面：朱红格扇花窗 + 檐下青绿彩画带
  const wFrontX = x - wd / 2 + 0.48, wBackX = x + wd / 2 - 0.48;
  for (const side of [-1, 1]) {
    const wz0 = z + side * (mw / 2 + ww / 2 - 0.8);
    addDecorPanel(eaveBeamTex, x - wd / 2 - 0.04, y0 + wEaveY - 0.95, wz0, -Math.PI / 2, ww, 0.72, 0.12);
    addDecorPanel(eaveBeamTex, x + wd / 2 + 0.04, y0 + wEaveY - 0.95, wz0, Math.PI / 2, ww, 0.72, 0.12);
    for (let i = 0; i < 4; i++) {
      const bz = wz0 - ww / 2 + ((i + 0.5) / 4) * ww;
      const bw = ww / 4 - 0.48;
      addDecorPanel(winTex, wFrontX, y0 + wBase + 4.2, bz, -Math.PI / 2, bw, 2.25, 0.12);
      addDecorPanel(winTex, wFrontX, y0 + wBase + 1.85, bz, -Math.PI / 2, bw, 2.05, 0.12);
      addDecorPanel(winTex, wBackX, y0 + wBase + 4.2, bz, Math.PI / 2, bw, 2.25, 0.12);
      addDecorPanel(winTex, wBackX, y0 + wBase + 1.85, bz, Math.PI / 2, bw, 2.05, 0.12);
    }
  }
  // 门廊正中典雅红木金字「办公楼」匾额（低挂于门廊抱厦额枋正中，气度沉稳）
  addPlaque('办公楼', x - md / 2 - pd - 0.22, y0 + baseH + 4.32, z, -Math.PI / 2, 3.6, 1.25, { bg: '#6a1812', fg: '#f4d984', border: '#cfa348' });

  // === 4. 实景照片标志性前景：圆形五彩大花坛 (-318, 4.5) + 低矮深绿草坪栏杆 + 门前双桧柏 ===
  const fx = -318, fz = 4.5, fy = terrainH(fx, fz);
  S.push().translate(fx, fy, fz);
  S.cyl(0, -0.2, 0, 6.4, 6.2, 0.58, 24, _stone);
  S.cyl(0, 0.32, 0, 5.8, 5.6, 0.16, 24, C('#3a6834'));
  S.cyl(0, 0.42, 0, 4.6, 4.3, 0.22, 20, C('#c8444e')); // 绯红四季花卉外环
  S.cyl(0, 0.56, 0, 3.1, 2.8, 0.24, 18, C('#e2b23e')); // 金黄花卉中环
  S.cyl(0, 0.72, 0, 1.6, 1.2, 0.30, 14, C('#d65c7a')); // 中心锦簇花球
  S.pop();
  // 门前一对对称常青塔形桧柏（呼应实景照片办公楼门前双柏，巧妙留出中央视角不遮屋檐与门廊）
  for (const cz of [z - 9.2, z + 9.2]) {
    const cx = x - md / 2 - 7.8, cy0 = terrainH(cx, cz);
    A.push().translate(cx, cy0, cz);
    A.cyl(0, 0, 0, 0.34, 0.24, 1.8, 7, C('#523c28'));
    A.cyl(0, 1.4, 0, 2.15, 1.35, 3.6, 10, cCypress);
    A.cyl(0, 4.4, 0, 1.55, 0.72, 3.4, 10, cCypressHi);
    A.cyl(0, 7.2, 0, 0.88, 0.12, 2.6, 9, cCypress);
    A.pop();
  }
  // 华表至花坛通道两侧精致深灰低矮草坪栏杆
  for (const rz of [-1.2, 10.6]) {
    for (let rx = -346; rx <= -326; rx += 2.5) {
      const ry = terrainH(rx, rz);
      A.box(rx, ry + 0.36, rz, 0.08, 0.72, 0.08, C('#2f3538'));
    }
    const ryM = terrainH(-336, rz);
    A.box(-336, ryM + 0.68, rz, 20.5, 0.07, 0.08, C('#2f3538'));
    A.box(-336, ryM + 0.34, rz, 20.5, 0.05, 0.06, C('#2f3538'));
  }

  WALK.walls.push({ cx: x, cz: z, hw: md / 2 + 1.6, hd: mw / 2 + ww - 0.5, rot: 0 });

  // 办公楼正东蔡元培先生铜像（实测 -178, -2，1982年曾竹韶创作：汉白玉阶座 + 深灰花岗岩碑座 + 许德珩题「蔡元培先生」 + 青铜儒雅半身胸像 + 瞻仰鲜花）
  const cy = terrainH(-178, -2);
  const cBronze = C('#483b2f'), cBronzeHi = C('#5a4b3c');
  S.push().translate(-178, cy, -2);
  S.box(0, 0.22, 0, 5.2, 0.44, 5.2, cMarble);
  S.box(0, 0.56, 0, 3.8, 0.32, 3.8, _stone);
  S.box(0, 1.92, 0, 1.56, 2.42, 1.56, C('#5c5852'));
  S.box(0, 3.22, 0, 1.82, 0.22, 1.82, cMarble);
  S.pop();
  A.push().translate(-178, cy, -2);
  // 儒雅宽肩长袍半身胸像（底座过渡 + 双肩宽袍 + 颈领 + 温润慈祥头首）
  A.box(0, 3.52, 0, 1.04, 0.44, 0.54, cBronze);
  A.sphere(0, 3.88, 0, 0.62, 0.44, 0.38, 10, 8, cBronze);
  A.cyl(0, 4.18, 0.02, 0.16, 0.18, 0.28, 8, cBronzeHi);
  A.sphere(0, 4.62, 0.04, 0.31, 0.38, 0.33, 12, 10, cBronzeHi);
  // 像前瞻仰黄白菊花花束
  A.sphere(-0.32, 0.82, 1.25, 0.38, 0.22, 0.28, 7, 5, C('#e8bf3a'));
  A.sphere(0.32, 0.82, 1.25, 0.36, 0.20, 0.26, 7, 5, C('#f4f0e4'));
  A.pop();
  addPlaque('蔡元培先生', -178, cy + 2.05, -1.18, 0, 1.38, 0.52, { bg: '#4e4a44', fg: '#f2d98e', border: '#bfa054' });

  // 校史馆南侧、西侧门内荷花池东南畔草坪：西班牙马德里市赠「塞万提斯全身青铜立像」（OSM 实测 -316, 207，1986.10 落成，铜像高约 2.35m）
  const cvx = -316, cvz = 207, cvy = terrainH(cvx, cvz);
  const cCervBronze = C('#3d352c'), cCervHi = C('#52473a'), cGranPed = C('#9c968b');
  S.push().translate(cvx, cvy, cvz);
  // 两级浅灰花岗岩方台座 + 修长欧式花岗岩纪念碑基座（总高 ~2.05m）
  S.box(0, 0.16, 0, 4.4, 0.32, 4.4, cMarble);
  S.box(0, 0.44, 0, 3.1, 0.24, 3.1, _stone);
  S.box(0, 1.32, 0, 1.38, 1.56, 1.38, cGranPed);
  S.box(0, 2.16, 0, 1.56, 0.18, 1.56, _stone);
  S.pop();
  // 全身青铜立像（高 ~2.35m，y: 2.25 .. 4.60，身披西班牙文艺复兴披风、拉夫褶领、右手持书、腰挎长剑！）
  A.push().translate(cvx, cvy + 2.25, cvz);
  // 青铜脚底基盘 + 略微迈步站姿双腿长靴
  A.cyl(0, 0.04, 0, 0.54, 0.58, 0.08, 12, cCervBronze);
  A.cyl(-0.14, 0.08, 0.04, 0.095, 0.08, 0.96, 8, cCervBronze);   // 右腿
  A.cyl(0.15, 0.08, -0.06, 0.095, 0.08, 0.96, 8, cCervBronze);   // 左腿微后撤
  // 束腰紧身文艺复兴上衣 + 垂坠至膝下的宽大西班牙披风（右肩斜披垂向左后侧）
  A.cyl(0, 0.96, 0, 0.25, 0.29, 0.72, 10, cCervBronze);
  A.cyl(0.06, 0.52, -0.14, 0.40, 0.26, 1.18, 10, cCervHi);       // 飘逸披风下摆
  A.sphere(0, 1.66, -0.02, 0.36, 0.18, 0.24, 10, 7, cCervBronze);// 宽肩披风折褶
  // 标志性西班牙文艺复兴拉夫褶领（Ruff collar）+ 坚毅络腮胡头首
  A.cyl(0, 1.82, 0.02, 0.19, 0.19, 0.07, 12, cCervHi);
  A.sphere(0, 2.04, 0.03, 0.16, 0.20, 0.17, 10, 8, cCervHi);
  A.sphere(0, 1.92, 0.13, 0.08, 0.09, 0.06, 7, 5, cCervBronze);  // 尖胡须轮廓
  // 右臂屈肘持书（右手捧《堂吉诃德》典籍）
  A.cyl(-0.31, 1.24, 0.08, 0.075, 0.065, 0.46, 7, cCervBronze);
  A.box(-0.22, 1.32, 0.24, 0.24, 0.32, 0.08, cCervHi);           // 手中所持厚书
  // 左臂自然垂按剑柄 + 左腰斜挎文艺复兴细长佩剑（宝刀）
  A.cyl(0.32, 1.18, 0.02, 0.075, 0.065, 0.50, 7, cCervBronze);
  A.push().translate(0.34, 0.98, 0.04).rotX(0.72).rotZ(-0.18);
  A.cyl(0, -0.52, 0, 0.024, 0.014, 1.15, 6, cCervHi);            // 长剑鞘身
  A.box(0, 0.08, 0, 0.22, 0.035, 0.04, cCervHi);                 // 十字护手剑格
  A.cyl(0, 0.16, 0, 0.022, 0.028, 0.18, 6, cCervBronze);         // 剑柄
  A.pop();
  A.pop();
  addPlaque('塞万提斯像', cvx, cvy + 1.48, cvz + 0.72, 0, 1.26, 0.44, { bg: '#686258', fg: '#f4e0a4', border: '#c4a862' });
  addPlaque('马德里市政府赠 · 1986.10', cvx, cvy + 1.12, cvz - 0.72, Math.PI, 1.28, 0.34, { bg: '#686258', fg: '#e8dcc0', border: '#a89258' });

  // 未名湖西岸「未名湖」钱穆定名朱文题字卧石碑（自动贴合西岸草坡水际线！）
  let stoneX = -172, stoneZ = 22;
  for (let tx = -160; tx >= -222; tx -= 2) {
    if (terrainH(tx, stoneZ) > 0.52) { stoneX = tx - 2.5; break; }
  }
  const sy0 = Math.max(0.45, terrainH(stoneX, stoneZ));
  S.push().translate(stoneX, sy0, stoneZ).rotY(0.42);
  S.sphere(0, 0.55, 0, 2.35, 0.65, 1.35, 10, 7, C('#9c9689'));
  S.sphere(-0.25, 1.18, 0.05, 1.95, 1.15, 0.92, 10, 8, C('#b6b0a2'));
  S.sphere(0.85, 0.85, -0.15, 1.15, 0.82, 0.85, 8, 6, C('#a8a294'));
  S.pop();
  addPlaque('未名湖', stoneX + 0.35, sy0 + 1.28, stoneZ + 0.78, 0.42, 1.92, 0.82, { bg: '#cfc8b8', fg: '#b81d13', border: '#b8b0a0' });
}

// ---- 4. 博雅塔（十三层八角密檐辽代砖塔，高 37m，实测 186, 79）----
function buildBoyaPagoda() {
  const x = 186, z = 79, y0 = terrainH(x, z);
  const A = G.arch, R = G.roof, S = G.stone, GL = G.glow;
  const cBrick = C('#7f8079'), cEave = C('#4a5058'), cDark = C('#3a3e44'), cRed = C('#842b22');

  for (const b of [A, R, S, GL]) b.push().translate(x, y0, z);
  S.prism(0, -2.6, 0, 7.6, 3.6, 8, _stone);
  S.prism(0, 1.0, 0, 6.2, 1.6, 8, _stone);
  S.prism(0, 2.6, 0, 5.4, 0.85, 8, cBrick);

  A.prism(0, 3.45, 0, 4.85, 7.2, 8, cBrick, { r2: 4.65 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    const fx = Math.cos(a) * 4.55, fz = Math.sin(a) * 4.55;
    A.push().translate(fx, 5.9, fz).rotY(-a + Math.PI / 2);
    A.box(0, 0, 0, 1.75, 3.6, 0.32, i % 2 === 0 ? cRed : cDark);
    if (i % 2 === 0) GL.box(0, 0.4, 0.14, 0.85, 1.6, 0.08, _warmGlow);
    A.pop();
  }

  let curY = 10.65;
  for (let tier = 0; tier < 13; tier++) {
    const t = tier / 12;
    const wallR = lerp(4.45, 2.15, Math.pow(t, 0.92));
    const eaveR = wallR + lerp(1.38, 0.78, t);
    const tierH = lerp(1.92, 1.28, t);
    A.prism(0, curY, 0, wallR + 0.16, 0.34, 8, cDark);
    R.prism(0, curY + 0.28, 0, eaveR, 0.56, 8, cEave, { r2: wallR + 0.12 });
    A.prism(0, curY + 0.82, 0, wallR, tierH - 0.82, 8, cBrick, { r2: wallR * 0.96 });
    if (tier % 3 === 0) {
      for (let k = 0; k < 4; k++) {
        const ka = (k / 4) * TAU;
        GL.sphere(Math.cos(ka) * (wallR + 0.25), curY + 0.45, Math.sin(ka) * (wallR + 0.25), 0.2, 0.2, 0.2, 6, 4, _warmGlow);
      }
    }
    curY += tierH;
  }

  octRoof(R, curY, 2.85, 2.4, 'greyRoof');
  S.cyl(0, curY + 2.35, 0, 0.72, 0.48, 0.65, 8, _stone);
  A.cyl(0, curY + 3.0, 0, 0.36, 0.18, 1.4, 8, _gold);
  A.cyl(0, curY + 4.4, 0, 0.08, 0.03, 2.2, 8, _gold);
  GL.sphere(0, curY + 5.8, 0, 0.32, 0.32, 0.32, 8, 6, _gold);

  for (const b of [A, R, S, GL]) b.pop();
  WALK.walls.push({ cx: x, cz: z, hw: 7.4, hd: 7.4, rot: 0 });
}

// ---- 5. 未名湖奇观与雕塑（石舫、翻尾石鱼、湖心亭、钟亭、慈济寺山门、斯诺墓、静园紫藤架）----
function buildWeimingFeatures() {
  const A = G.arch, R = G.roof, S = G.stone;

  // (a) 未名湖石舫（不系舟，清乾隆淑春园遗存：实测泊于湖心岛东岸水中 (19.8, 2.0)，南北纵向，全长 22m × 宽 6m，
  //     平头微翘中式画舫船艏朝南、平齐船尾朝北；1860 年上部木构舱楼焚毁，现仅存多层青白石须弥座船身基座、
  //     露天大块青石铺装甲板、遗存十座汉白玉鼓镜柱顶石与低矮船帮压边石，西侧以短石板跳板小桥接湖心岛东岸驳岸！）
  {
    const bx = 19.8, bz = 2.0, brot = 0.025;
    const HALF_L = 11.0; // 总长 22.0m (z: -11 船尾北 .. +11 船头南)
    const cWet = C('#6a6e6a');       // 水线湿渍青灰基石
    const cLowerA = C('#9c988d');    // 下枋青白石（冷灰）
    const cLowerB = C('#a8a397');    // 下枋青白石（暖灰）
    const cWaist = C('#878278');     // 须弥座束腰阴影面
    const cPilaster = C('#b3ada0');  // 束腰间柱与雕刻线脚
    const cCopingA = C('#c5bfb2');   // 船舷上枋压顶青白石
    const cCopingB = C('#bbb5a7');   // 压顶石交替色块
    const cDeckA = C('#c8c2b4');     // 甲板大青石板
    const cDeckB = C('#bab4a6');     // 甲板风化色差石板
    const cMarble = C('#dcd7ca');    // 遗存汉白玉鼓镜柱础石
    const cMortise = C('#5d5b56');   // 柱础榫眼 / 栏杆残卯

    // 真实中式平头画舫船型参数函数（u ∈ [-1, 1]，u=+1 为朝南船头，u=-1 为朝北船尾）
    const halfW = (u) => {
      if (u > 0.42) {
        const t = (u - 0.42) / 0.58;
        return 3.00 - 1.12 * t * t; // 平头中式画舫船艏收窄至宽 3.76m（非欧式尖角）
      }
      if (u < -0.56) {
        const t = (-0.56 - u) / 0.44;
        return 3.00 - 0.62 * t * t; // 船尾微收至宽 4.76m
      }
      return 3.00;
    };
    const botY = (u) => {
      if (u > 0.46) {
        const t = (u - 0.46) / 0.54;
        return lerp(-1.25, 0.52, Math.pow(t, 1.35)); // 船头斜挑离水，留出凌波阴影
      }
      if (u < -0.60) {
        const t = (-0.60 - u) / 0.40;
        return lerp(-1.25, 0.28, Math.pow(t, 1.4));  // 船尾微收离水
      }
      return -1.25;
    };
    const sheerY = (u) => {
      if (u > 0.50) {
        const t = (u - 0.50) / 0.50;
        return 1.22 + 0.22 * t * t; // 船头微翘起弧 (+22cm)
      }
      if (u < -0.58) {
        const t = (-0.58 - u) / 0.42;
        return 1.22 + 0.10 * t * t; // 船尾略翘 (+10cm)
      }
      return 1.22;
    };

    S.push().translate(bx, 0, bz).rotY(brot);

    // 1. 多层青白石须弥座船身放样（水下基座 → 下枋 → 凹进须弥束腰 → 出挑冰盘檐压顶石）
    const N = 26;
    const us = [];
    for (let i = 0; i <= N; i++) us.push(-1 + (2 * i) / N);

    // 纵向分层剖面：[yBotFn, yTopFn, offBot, offTop, colA, colB]
    const tiers = [
      [(u) => botY(u), (u) => Math.max(botY(u), 0.24), 0.08, 0.04, cWet, cWet],
      [(u) => Math.max(botY(u), 0.24), (u) => Math.max(botY(u), 0.64), 0.03, 0.0, cLowerA, cLowerB],
      [(u) => Math.max(botY(u), 0.64), (u) => Math.max(botY(u), 0.94), -0.09, -0.09, cWaist, cWaist],
      [(u) => Math.max(botY(u), 0.94), (u) => sheerY(u), 0.05, 0.12, cCopingA, cCopingB],
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const [y0f, y1f, ob, ot, cA, cB] = tiers[ti];
      for (let i = 0; i < N; i++) {
        const u0 = us[i], u1 = us[i + 1];
        const z0 = u0 * HALF_L, z1 = u1 * HALF_L;
        const yb0 = y0f(u0), yt0 = y1f(u0), yb1 = y0f(u1), yt1 = y1f(u1);
        if (yt0 - yb0 < 0.01 && yt1 - yb1 < 0.01) continue;
        const col = (i + ti) % 2 === 0 ? cA : cB;
        const wb0 = halfW(u0) + ob, wt0 = halfW(u0) + ot;
        const wb1 = halfW(u1) + ob, wt1 = halfW(u1) + ot;
        const segLen = Math.hypot(z1 - z0, wt1 - wt0);
        // 东舷 (+X) 与 西舷 (-X)
        S.face([wb0, yb0, z0], [wb1, yb1, z1], [wt1, yt1, z1], [wt0, yt0, z0], [1, 0, 0], col, segLen * 0.5, (yt0 - yb0) * 0.5);
        S.face([-wb1, yb1, z1], [-wb0, yb0, z0], [-wt0, yt0, z0], [-wt1, yt1, z1], [-1, 0, 0], col, segLen * 0.5, (yt0 - yb0) * 0.5);
        // 上枋冰盘檐底面封口（让出挑檐口有清晰立体阴影）
        if (ti === 3) {
          const prevW0 = halfW(u0) - 0.09, prevW1 = halfW(u1) - 0.09;
          S.face([prevW0, yb0, z0], [prevW1, yb1, z1], [wb1, yb1, z1], [wb0, yb0, z0], [0, -1, 0], cWaist, segLen * 0.5, 0.2);
          S.face([-wb0, yb0, z0], [-wb1, yb1, z1], [-prevW1, yb1, z1], [-prevW0, yb0, z0], [0, -1, 0], cWaist, segLen * 0.5, 0.2);
        }
        // 下枋顶部收口台面
        if (ti === 1) {
          const inW0 = halfW(u0) - 0.09, inW1 = halfW(u1) - 0.09;
          S.face([wt0, yt0, z0], [wt1, yt1, z1], [inW1, yt1, z1], [inW0, yt0, z0], [0, 1, 0], cLowerA, segLen * 0.5, 0.15);
          S.face([-inW0, yt0, z0], [-inW1, yt1, z1], [-wt1, yt1, z1], [-wt0, yt0, z0], [0, 1, 0], cLowerA, segLen * 0.5, 0.15);
        }
      }
      // 船头平直艏板 (+Z, u=+1) 与 船尾平齐艉板 (-Z, u=-1)
      for (const [endU, nz] of [[1, 1], [-1, -1]]) {
        const ez = endU * HALF_L;
        const yb = y0f(endU), yt = y1f(endU);
        if (yt - yb < 0.01) continue;
        const wb = halfW(endU) + ob, wt = halfW(endU) + ot;
        if (nz > 0) S.face([-wb, yb, ez], [wb, yb, ez], [wt, yt, ez], [-wt, yt, ez], [0, 0, 1], cA, wb, yt - yb);
        else S.face([wb, yb, ez], [-wb, yb, ez], [-wt, yt, ez], [wt, yt, ez], [0, 0, -1], cA, wb, yt - yb);
      }
    }

    // 船底斜挑封底板（防止从低视角仰望船头挑出水面底部看到空心！）
    for (let i = 0; i < N; i++) {
      const u0 = us[i], u1 = us[i + 1];
      const z0 = u0 * HALF_L, z1 = u1 * HALF_L;
      const yb0 = botY(u0), yb1 = botY(u1);
      const wb0 = halfW(u0) + 0.08, wb1 = halfW(u1) + 0.08;
      S.face([-wb0, yb0, z0], [-wb1, yb1, z1], [wb1, yb1, z1], [wb0, yb0, z0], [0, -1, 0], cWet, 1, 1);
    }

    // 2. 须弥座束腰雕饰间柱（每 1.8m 一道竖向圭角石棱）+ 船舷青白石排水口（浅雕吐水石槽）
    for (let z = -9.0; z <= 9.2; z += 1.8) {
      const u = z / HALF_L;
      const yb = Math.max(botY(u), 0.64), yt = Math.max(botY(u), 0.94);
      if (yt - yb < 0.12) continue;
      const wx = halfW(u) - 0.04;
      for (const sx of [-1, 1]) {
        S.box(sx * wx, (yb + yt) * 0.5, z, 0.10, yt - yb, 0.24, cPilaster);
      }
    }
    // 船头正中浮雕海棠池石额与双道束腰横枋
    S.box(0, 0.92, HALF_L + 0.04, 2.8, 0.22, 0.14, cPilaster);
    S.box(0, 1.38, HALF_L + 0.11, 3.92, 0.16, 0.16, cCopingA);
    // 东舷（面向未名湖与博雅塔）四处青白石排水石槽（小巧古朴）
    for (const sz of [-6.4, -2.0, 2.4, 6.2]) {
      const u = sz / HALF_L;
      const wx = halfW(u) + 0.16;
      S.box(wx, 1.04, sz, 0.34, 0.12, 0.22, cPilaster);
      S.box(wx + 0.06, 1.07, sz, 0.24, 0.05, 0.12, cWet);
    }

    // 3. 露天青白石巨幅条石甲板（无假围栏！忠实还原 1860 年木楼焚毁后的开阔沧桑石台）
    for (let i = 0; i < N; i++) {
      const u0 = us[i], u1 = us[i + 1];
      const z0 = u0 * HALF_L, z1 = u1 * HALF_L;
      const yt0 = sheerY(u0), yt1 = sheerY(u1);
      const wt0 = halfW(u0) + 0.12, wt1 = halfW(u1) + 0.12;
      // 沿横向分成 4 块大青石板，呈真实错缝色差
      for (let k = 0; k < 4; k++) {
        const f0 = -1 + k * 0.5, f1 = f0 + 0.5;
        const col = ((i + k) % 2 === 0) ? cDeckA : cDeckB;
        S.face(
          [f0 * wt0, yt0, z0], [f1 * wt0, yt0, z0],
          [f1 * wt1, yt1, z1], [f0 * wt1, yt1, z1],
          [0, 1, 0], col, 0.6, 0.6
        );
      }
    }

    // 4. 船帮低矮连续压边石牙（顺应船艏收窄与起翘曲线平滑放样，零锯齿！高仅 14cm，西侧登船口留敞口）
    const curbH = 0.145, curbW = 0.34;
    for (let i = 0; i < N; i++) {
      const u0 = us[i], u1 = us[i + 1];
      const z0 = u0 * HALF_L, z1 = u1 * HALF_L, zm = (z0 + z1) * 0.5;
      const y0 = sheerY(u0), y1 = sheerY(u1);
      const wo0 = halfW(u0) + 0.11, wo1 = halfW(u1) + 0.11;
      const wi0 = wo0 - curbW, wi1 = wo1 - curbW;
      const col = i % 2 === 0 ? cCopingA : cCopingB;
      const colSide = i % 2 === 0 ? cCopingB : cLowerB;
      // 东侧完整连续压边石牙
      S.face([wo0, y0, z0], [wo1, y1, z1], [wo1, y1 + curbH, z1], [wo0, y0 + curbH, z0], [1, 0, 0], colSide, 0.5, 0.2);
      S.face([wi1, y1, z1], [wi0, y0, z0], [wi0, y0 + curbH, z0], [wi1, y1 + curbH, z1], [-1, 0, 0], colSide, 0.5, 0.2);
      S.face([wi0, y0 + curbH, z0], [wo0, y0 + curbH, z0], [wo1, y1 + curbH, z1], [wi1, y1 + curbH, z1], [0, 1, 0], col, 0.5, 0.3);
      // 西侧在登船跳板口 (z ∈ [-2.3, +0.5]) 留出平坦缺口供步入
      if (zm < -2.3 || zm > 0.5) {
        S.face([-wo1, y1, z1], [-wo0, y0, z0], [-wo0, y0 + curbH, z0], [-wo1, y1 + curbH, z1], [-1, 0, 0], colSide, 0.5, 0.2);
        S.face([-wi0, y0, z0], [-wi1, y1, z1], [-wi1, y1 + curbH, z1], [-wi0, y0 + curbH, z0], [1, 0, 0], colSide, 0.5, 0.2);
        S.face([-wo0, y0 + curbH, z0], [-wi0, y0 + curbH, z0], [-wi1, y1 + curbH, z1], [-wo1, y1 + curbH, z1], [0, 1, 0], col, 0.5, 0.3);
      }
      if (i % 3 === 1 && Math.abs(zm) < 8.5) {
        const ym = (y0 + y1) * 0.5;
        const wm = (wo0 + wo1 + wi0 + wi1) * 0.25;
        S.box(wm, ym + curbH + 0.008, zm, 0.11, 0.016, 0.11, cMortise);
        if (zm < -2.3 || zm > 0.5) S.box(-wm, ym + curbH + 0.008, zm, 0.11, 0.016, 0.11, cMortise);
      }
    }
    // 船头平直压边石与船尾压边石
    S.box(0, sheerY(1) + curbH * 0.5, HALF_L - 0.14, (halfW(1) + 0.11) * 2, curbH, 0.36, cCopingA);
    S.box(0, sheerY(-1) + curbH * 0.5, -HALF_L + 0.14, (halfW(-1) + 0.11) * 2, curbH, 0.36, cCopingB);

    // 5. 后舱微抬一级石台（还原当年尾舱飞楼高出中舱约 16cm 的石作台基，带单级青石踏步）
    S.box(0, 1.22 + 0.085, -7.8, 5.15, 0.17, 4.4, cDeckA);
    S.box(0, 1.22 + 0.055, -5.45, 2.2, 0.11, 0.42, cCopingA);

    // 6. 遗存清代汉白玉鼓镜柱础石（10 座对称排布于中舱与后舱，无声见证 1860 年焚毁的飞楼木构！）
    const plinthCoords = [
      [2.28, 4.4], [-2.28, 4.4],
      [2.28, 1.8], [-2.28, 1.8],
      [2.28, -0.8], // 西侧 z=-0.8 为登船口留白
      [2.28, -3.4], [-2.28, -3.4],
      [2.16, -6.2], [-2.16, -6.2],
      [2.04, -9.2], [-2.04, -9.2],
    ];
    for (const [px, pz] of plinthCoords) {
      const py = pz < -5.6 ? 1.39 : 1.22;
      S.box(px, py + 0.045, pz, 0.48, 0.09, 0.48, cCopingB);                 // 方形青石素平底磉
      S.cyl(px, py + 0.09, pz, 0.21, 0.18, 0.09, 12, cMarble);               // 汉白玉鼓镜柱顶石
      S.cyl(px, py + 0.18, pz, 0.065, 0.065, 0.014, 8, cMortise);            // 中心古柱榫眼
    }

    // 7. 西侧登船青石板跳板小桥（长 4.6m × 宽 2.5m，双块厚青石板跨水直连湖心岛东岸自然青石小码头！）
    const gz = -0.9;
    // 水中两道青石桥墩
    for (const dpx of [-3.65, -5.45]) {
      S.box(dpx, 0.12, gz, 0.65, 2.2, 2.35, cWet);
      S.box(dpx, 1.08, gz, 0.78, 0.22, 2.55, cLowerA);
    }
    // 桥面两块厚重青白石板 + 极低石边牙
    S.box(-4.95, 1.22, gz - 0.56, 4.55, 0.20, 1.08, cDeckA);
    S.box(-4.95, 1.22, gz + 0.56, 4.55, 0.20, 1.08, cDeckB);
    S.box(-4.95, 1.34, gz - 1.15, 4.45, 0.12, 0.22, cCopingA);
    S.box(-4.95, 1.34, gz + 1.15, 4.45, 0.12, 0.22, cCopingA);
    // 岛岸登桥青石小码头与自然衔接地坡踏步（紧扣跳板口，不生硬拉长挡岸景）
    S.box(-6.95, 0.48, gz, 1.65, 1.65, 5.2, cLowerB);
    S.box(-6.95, 1.32, gz, 1.75, 0.16, 5.4, cCopingB);
    S.box(-7.55, 1.44, gz, 1.20, 0.16, 3.0, cDeckA);

    S.pop();

    // 注册步入模式可通行甲板（支持从湖心岛经青石跳板直接步上石舫船头遥望博雅塔！）
    WALK.decks.push({ cx: bx, cz: bz, hw: 2.85, hd: 10.6, rot: brot, h: 1.26 });
    WALK.decks.push({ cx: bx - 4.9, cz: bz - 0.9, hw: 2.5, hd: 1.25, rot: brot, h: 1.32 });
  }

  // (b) 翻尾石鱼（实测 -106, 17，未名湖西半部水中）
  S.push().translate(-106, 0.0, 17).rotY(0.55);
  S.cyl(0, -1.2, 0, 2.3, 1.7, 1.7, 10, C('#6c716e'));
  S.sphere(0, 1.15, 0, 1.15, 0.88, 2.0, 10, 8, _stone);
  S.sphere(0, 1.05, 1.8, 0.84, 0.74, 0.9, 8, 6, _stone);
  const tailPts = [[0, 1.2, -1.4], [0, 2.1, -2.1], [0, 3.3, -1.75], [0, 3.75, -1.1]];
  S.tube(tailPts, (t) => lerp(0.7, 0.28, t), 8, _stone);
  S.box(0, 3.9, -1.0, 1.6, 0.88, 0.28, _stone);
  S.pop();

  // (c) 湖心岛东坡乾隆御笔诗碑（实测置干地岛岸；鲁斯亭/岛厅由 OSM 实测坐标 (-9.4, -3.2) 精准营造）
  S.push().translate(6.5, Math.max(1.2, terrainH(6.5, -13.5)), -13.5).rotY(0.35);
  S.box(0, 0.45, 0, 1.6, 0.9, 1.1, _stone);
  S.box(0, 2.1, 0, 1.1, 2.6, 0.36, _stone);
  S.pop();

  // (d) 钟亭（未名湖北山之巅 -12, -118）
  octPavilion({ x: -12, z: -118, r: 5.0, h: 4.5, roof: 'greyRoof', roofH: 4.5, bell: true });

  // (e) 慈济寺山门（花神庙，实测 58.7, 65.2）：仅存一座小巧单薄的赭红墙灰瓦单券门脸（“就一个门脸子”，无殿宇，万绿丛中一点红）
  const hx = 58.7, hz = 65.2, hy = Math.max(1.05, terrainH(hx, hz));
  const cOchreRed = C('#8d3b32'), cArchStone = C('#8e887c');
  for (const b of [A, R, S]) b.push().translate(hx, hy, hz).rotY(-0.17);
  // 极薄的贴地青石门槛条（无高大台基！）
  S.box(0, 0.05, 0, 4.35, 0.18, 0.92, cArchStone);
  // 单薄门脸墙体：总宽仅 4.2m，厚仅 0.78m，中间留出 1.24m × 2.05m 完全镂空通透的小石拱券门洞
  A.box(-1.38, 1.42, 0, 1.44, 2.66, 0.78, cOchreRed); // 左门垛
  A.box(1.38, 1.42, 0, 1.44, 2.66, 0.78, cOchreRed);  // 右门垛
  A.box(0, 2.44, 0, 1.34, 0.62, 0.78, cOchreRed);     // 拱券上方门额红墙
  A.box(-0.50, 1.98, 0, 0.34, 0.34, 0.78, cOchreRed); // 左券肩红墙补角
  A.box(0.50, 1.98, 0, 0.34, 0.34, 0.78, cOchreRed);  // 右券肩红墙补角
  // 纤细古朴青石券门框（紧贴门洞内壁，正面完全通透可见后方松林与斯诺墓！）
  S.box(-0.63, 0.80, 0, 0.08, 1.42, 0.82, cArchStone);
  S.box(0.63, 0.80, 0, 0.08, 1.42, 0.82, cArchStone);
  const archPts = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    archPts.push([Math.cos(a) * 0.63, 1.48 + Math.sin(a) * 0.60, 0]);
  }
  S.tube(archPts, 0.07, 6, cArchStone);
  // 顶部小巧古朴的青灰筒瓦门楼短檐（非绿瓦！总高约 3.7m）
  A.box(0, 2.78, 0, 4.26, 0.12, 0.84, C('#524c46'));
  roofGeo(R, { w: 4.18, d: 0.82, ov: 0.42, h: 0.92, y: 2.84, c: 'greyRoof', type: 'x', up: 0.30 });
  // 山门东西两侧伴生遗迹：小巧低矮的燕大 1934 级铁箍石旗杆夹座
  for (const s of [-1, 1]) {
    S.box(s * 2.75, 0.28, -0.30, 0.32, 0.62, 0.38, cArchStone);
    A.box(s * 2.75, 0.46, -0.30, 0.36, 0.05, 0.42, C('#3a3530'));
  }
  for (const b of [A, R, S]) b.pop();

  // 穿过花神庙小拱门后方松林坡上的埃德加·斯诺之墓（实测 57.5, 80.5）
  const sy = Math.max(1.2, terrainH(57.5, 80.5));
  S.push().translate(57.5, sy, 80.5).rotY(-0.15);
  S.box(0, 0.10, 0, 3.4, 0.28, 2.4, _stone);
  S.box(0, 0.34, 0, 2.1, 0.24, 1.25, C('#eae6dc'));
  S.pop();
  addPlaque('埃德加·斯诺墓', 57.5, sy + 0.64, 81.15, -0.15, 1.55, 0.42, { bg: '#ebe7dd', fg: '#443e36', border: '#bfb8a8' });

  // (f) 静园草坪紫藤花架与「静园」匾额（静园六院实体建筑由 OSM 精准挤出）
  const jyY = terrainH(-140, 302);
  S.box(-140, jyY + 0.12, 224, 62, 0.35, 1.4, _stone);
  S.box(-140, jyY + 0.12, 380, 62, 0.35, 1.4, _stone);
  for (const sx of [-169, -111]) {
    for (let k = -3; k <= 3; k++) A.cyl(sx, jyY, 302 + k * 20, 0.16, 0.16, 3.2, 6, C(COL.wood));
    A.box(sx, jyY + 3.25, 302, 1.8, 0.22, 126, C(COL.wood));
  }
  addPlaque('静园', -140, jyY + 3.8, 224, 0, 2.8, 1.05);

  // (g) 一体攀岩壁（实测 144, -133）
  const cyY = terrainH(144, -133);
  G.modern.push().translate(144, cyY, -133);
  G.modern.box(0, 7.5, 0, 14, 15, 4.2, C('#b9b4a8'));
  G.modern.box(0, 12.5, 2.5, 14, 5.5, 2.2, C('#4a7694'));
  G.modern.pop();
  WALK.walls.push({ cx: 144, cz: -133, hw: 8, hd: 4, rot: 0 });
}

// ---- 6. 燕园古典桥梁 ----
function buildBridges() {
  const S = G.stone, A = G.arch;
  for (const B of BRIDGES) {
    const isMarble = B.style === 'marble';
    const isArch = B.style === 'arch' || isMarble;
    const isWood = B.style === 'wood';
    const cPureMarble = C('#f1ede3');
    const deckC = isWood ? C(COL.wood) : (isMarble ? cPureMarble : _stone);
    const railC = isWood ? _red : (isMarble ? cPureMarble : _stone);
    for (const m of [S, A]) m.push().translate(B.x, 0, B.z).rotY(B.rot);
    const segs = 12;
    const archH = isArch ? (isMarble ? 1.55 : 2.2) : 0.75;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs, tm = (t0 + t1) / 2;
      const x0 = lerp(-B.len / 2, B.len / 2, t0), x1 = lerp(-B.len / 2, B.len / 2, t1);
      const xm = (x0 + x1) / 2;
      const ym = 0.85 + archH * Math.sin(tm * Math.PI);
      const zig = B.style === 'zigzag' ? Math.sin(tm * Math.PI * 2) * 1.4 : 0;
      const dx = x1 - x0;
      const M = isWood ? A : S;
      M.box(xm, ym, zig, dx + 0.25, 0.55, B.w, deckC);
      for (const sz of [-1, 1]) {
        const rz = zig + sz * (B.w / 2 - 0.16);
        M.box(xm, ym + 0.68, rz, dx + 0.1, 0.16, 0.22, railC);
        M.box(xm, ym + 0.36, rz, dx + 0.06, 0.42, 0.14, railC);
        if (i % 2 === 0) {
          M.box(x0, ym + 0.72, rz, 0.30, 1.18, 0.30, railC);
          if (isMarble) M.sphere(x0, ym + 1.42, rz, 0.20, 0.26, 0.20, 7, 5, cPureMarble); // 校友桥汉白玉荷叶望柱头
        }
      }
      if (i === 2 || i === segs - 2) S.box(xm, ym / 2 - 1.2, zig, 0.9, ym + 2.4, B.w * 0.9, C('#8c887d'));
    }
    for (const m of [S, A]) m.pop();
    WALK.decks.push({ cx: B.x, cz: B.z, hw: B.len / 2 + 2, hd: B.w / 2 + 1, rot: B.rot, h: 1.4 + archH * 0.6 });
  }
}

function buildAllClassical() {
  buildWestGate();
  buildHuabiaoPair();
  buildOfficeBuilding();
  buildBoyaPagoda();
  buildWeimingFeatures();
  buildBridges();
}
