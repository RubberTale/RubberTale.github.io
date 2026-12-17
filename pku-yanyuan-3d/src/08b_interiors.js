// ===== 08b_interiors.js =====
// ---------------------------------------------------------------------------
// 北京大学燕园实景内景模块（严格依据北大官网高清室内实景照 1:1 复刻，绝不凭空编造）
// 1. 北京大学图书馆东楼四层 · 大钊阅览室 / 典藏展厅（对照 lib.pku.edu.cn & news.pku.edu.cn 实景照）
//    - 实景坐标落位于图书馆东楼四层北翼 (x∈[35,67], z∈[247,266], y=14.0m)
//    - 透过北向/东向深棕黑方格平开高窗，窗外直望真实 3D 一教红顶、未名湖树冠与博雅塔，同步四季昼夜天光！
// ---------------------------------------------------------------------------

function makeLibraryInterior() {
  const group = new THREE.Group();
  group.name = 'libraryInterior';
  group.visible = false;

  // 房间实景世界锚点：北窗 z=247.0 面向一教与博雅塔，东窗 x=67.0 面向北阁灰瓦檐，四层高窗标高 y=16.6m（越过一教屋脊完整望见博雅塔！）
  const RX = 51.0, RY = 16.6, RZ = 256.5;
  const W = 32.0, D = 19.0, H = 3.85; // 局部 x ∈ [-16, +16], z ∈ [-9.5, +9.5], y ∈ [0, 3.85]
  const HW = W * 0.5, HD = D * 0.5;
  group.position.set(RX, RY, RZ);

  // ---- 1. 实景程序化纹理（全部对照实景照材质肌理）----
  // (a) 浅米白斜纹大理石地砖（对应 lib_real_3_01 / 3_04 / 3_05 高光米白灰纹大理石）
  const marbleFloorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#efeae0';
    g.fillRect(0, 0, w, h);
    // 柔和斜向灰褐云石脉纹
    for (let k = 0; k < 28; k++) {
      g.strokeStyle = k % 3 === 0 ? 'rgba(110,104,96,0.22)' : 'rgba(165,155,140,0.18)';
      g.lineWidth = 1.5 + (k % 5) * 2.2;
      g.beginPath();
      let x = (k * 43) % w - 60, y = 0;
      g.moveTo(x, y);
      for (let s = 1; s <= 8; s++) {
        x += 22 + Math.sin(k * 1.7 + s * 1.3) * 18;
        y = (s / 8) * h;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // 细密暖灰拼缝（800×800 大理石砖格）
    g.strokeStyle = 'rgba(130,122,110,0.22)';
    g.lineWidth = 1.5;
    for (let i = 0; i <= 4; i++) {
      const p = (i / 4) * w;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, true);
  marbleFloorTex.repeat.set(8, 5);

  // (b) 暖灰褐大理石包柱石材纹理（对应 lib_real_3_04 / 3_05 方柱光面石材与水平分缝）
  const colStoneTex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#9f9081';
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 18; k++) {
      g.fillStyle = k % 2 === 0 ? 'rgba(255,248,236,0.06)' : 'rgba(65,56,48,0.06)';
      g.fillRect(0, (k * 29) % h, w, 12 + (k % 4) * 8);
    }
    g.strokeStyle = 'rgba(62,54,46,0.34)';
    g.lineWidth = 2;
    for (let y = 85; y < h; y += 85) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
  }, true);

  // (c) 乳白圆孔冲压暖气罩纹理（对应 lib_real_3_05 窗下标志性双排圆孔暖气罩）
  const radCoverTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#ece6d8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d3ccb8';
    g.lineWidth = 2;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#47433c';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 14; c++) {
        const cx = 14 + c * 17.5;
        const cyTop = 18 + r * 11;
        const cyBot = 86 + r * 11;
        g.beginPath(); g.arc(cx, cyTop, 3.2, 0, TAU); g.fill();
        g.beginPath(); g.arc(cx, cyBot, 3.2, 0, TAU); g.fill();
      }
    }
  }, true);
  radCoverTex.repeat.set(10, 1);

  // (d) 书法楹联立轴纹理：「鐵肩擔道義」与「妙手著文章」（对照 lib_real_3_04 柱面真迹）
  function makeCoupletTex(chars, sig) {
    return canvasTex(192, 640, (g, w, h) => {
      // 暖米锦绫装裱外框
      g.fillStyle = '#d5b983';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#785026';
      g.lineWidth = 10;
      g.strokeRect(5, 5, w - 10, h - 10);
      // 宣纸画心
      g.fillStyle = '#f6eedc';
      g.fillRect(22, 34, w - 44, h - 68);
      g.strokeStyle = '#b99658';
      g.lineWidth = 2;
      g.strokeRect(22, 34, w - 44, h - 68);
      // 竖排行楷墨字
      g.fillStyle = '#1b1714';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 66px "STKaiti","KaiTi","Kaiti SC","楷体","Noto Serif CJK SC",serif';
      const step = (h - 140) / chars.length;
      for (let i = 0; i < chars.length; i++) {
        g.fillText(chars[i], w * 0.5, 92 + i * step);
      }
      if (sig) {
        g.font = '18px "STKaiti","KaiTi",serif';
        g.fillStyle = '#3b332c';
        for (let i = 0; i < sig.length; i++) {
          g.fillText(sig[i], 44, h - 145 + i * 20);
        }
        g.fillStyle = '#a22922';
        g.fillRect(36, h - 66, 16, 16);
      }
    }, false);
  }

  // (e) 展柱「北京大学图书馆 · 前言」红框展板纹理（对照 lib_real_3_01）
  function makeExhibitBoardTex(title) {
    return canvasTex(256, 360, (g, w, h) => {
      g.fillStyle = '#7c1f24';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#faf6ee';
      g.fillRect(14, 52, w - 28, h - 66);
      g.fillStyle = '#f6e7c4';
      g.textAlign = 'center';
      g.font = 'bold 18px "STKaiti","Noto Serif CJK SC",serif';
      g.fillText('北京大学图书馆', w * 0.5, 32);
      g.fillStyle = '#7c1f24';
      g.font = 'bold 20px "Noto Serif CJK SC",serif';
      g.fillText(title, w * 0.5, 86);
      g.fillStyle = '#5a534a';
      for (let r = 0; r < 11; r++) {
        const lw = r === 10 ? 90 : (w - 64);
        g.fillRect(32, 118 + r * 18, lw, 4);
      }
    }, false);
  }

  // (f) 红木古籍柜侧面北大图书馆圆形徽标压花纹理（对照 lib_real_3_03）
  const woodSideTex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#563425';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(255,220,185,0.04)' : 'rgba(20,10,6,0.06)';
      g.fillRect(x, 0, 3, h);
    }
    g.strokeStyle = '#3a2117';
    g.lineWidth = 4;
    g.strokeRect(18, 18, w - 36, h - 36);
    // 圆形馆徽浮雕轮廓
    g.strokeStyle = '#341e15';
    g.lineWidth = 3;
    g.beginPath(); g.arc(w * 0.5, h * 0.34, 42, 0, TAU); g.stroke();
    g.beginPath(); g.arc(w * 0.5, h * 0.34, 30, 0, TAU); g.stroke();
    g.fillStyle = '#3b2318';
    g.font = 'bold 16px serif';
    g.textAlign = 'center';
    g.fillText('1898', w * 0.5, h * 0.34 + 6);
  }, false);

  // ---- 2. 室内 PBR 材质库 ----
  const matFloor = new THREE.MeshStandardMaterial({ map: marbleFloorTex, roughness: 0.19, metalness: 0.05 });
  const matWall = new THREE.MeshStandardMaterial({ color: '#ece7dd', roughness: 0.86 });
  const matCol = new THREE.MeshStandardMaterial({ map: colStoneTex, roughness: 0.28, metalness: 0.06 });
  const matBaseboard = new THREE.MeshStandardMaterial({ color: '#382c24', roughness: 0.55 });
  const matCeilBack = new THREE.MeshStandardMaterial({ color: '#d2cfc7', roughness: 0.90 });
  const matLouver = new THREE.MeshStandardMaterial({ color: '#f3f1eb', roughness: 0.52, metalness: 0.08 });
  const matLed = new THREE.MeshBasicMaterial({ color: '#fff9ed' });
  const matRad = new THREE.MeshStandardMaterial({ map: radCoverTex, roughness: 0.62 });
  const matSill = new THREE.MeshStandardMaterial({ color: '#e6e1d6', roughness: 0.25, metalness: 0.04 });
  const matWinFrame = new THREE.MeshStandardMaterial({ color: '#2b2522', roughness: 0.38, metalness: 0.42 });
  const matGlass = new THREE.MeshStandardMaterial({ color: '#cfe0eb', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.18, depthWrite: false });
  const matWalnut = new THREE.MeshStandardMaterial({ color: '#5c3a23', roughness: 0.42, metalness: 0.06 });
  const matWalnutDark = new THREE.MeshStandardMaterial({ color: '#452a19', roughness: 0.48, metalness: 0.05 });
  const matMahogany = new THREE.MeshStandardMaterial({ color: '#5b3424', roughness: 0.40, metalness: 0.06 });
  const matMahoganySide = new THREE.MeshStandardMaterial({ map: woodSideTex, roughness: 0.42, metalness: 0.06 });
  const matBrass = new THREE.MeshStandardMaterial({ color: '#dcb856', roughness: 0.28, metalness: 0.78 });
  const matBlueShelf = new THREE.MeshStandardMaterial({ color: '#5688a8', roughness: 0.48, metalness: 0.12 });
  const matLinen = new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.88 });
  const matLeather = new THREE.MeshStandardMaterial({ color: '#3e332c', roughness: 0.58 });
  const matPot = new THREE.MeshStandardMaterial({ color: '#efede8', roughness: 0.55 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: '#2e6a36', roughness: 0.72 });
  const matLeafLt = new THREE.MeshStandardMaterial({ color: '#438446', roughness: 0.72 });
  const matExit = new THREE.MeshBasicMaterial({ color: '#4ee68c' });
  const matAncientBlue = new THREE.MeshStandardMaterial({ color: '#647684', roughness: 0.78 });
  const matAncientRed = new THREE.MeshStandardMaterial({ color: '#7a2520', roughness: 0.76 });
  const matTagYellow = new THREE.MeshStandardMaterial({ color: '#e2c442', roughness: 0.7 });

  const box = (w, h, d, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = true;
    (parent || group).add(m);
    return m;
  };

  // ---- 3. 地板、实墙、白色条形格栅吊顶与通长灯带 ----
  // 大理石地板
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  // 吊顶底板
  box(W + 0.4, 0.16, D + 0.4, matCeilBack, 0, H + 0.08, 0);

  // 标志性白色铝条格栅吊顶（沿 X 方向通长排列）+ 嵌入条形暖白 LED 灯带（对照 lib_real_3_01 / 3_04 / 3_05）
  const louverGeo = new THREE.BoxGeometry(W - 0.2, 0.12, 0.065);
  const louverZList = [];
  for (let z = -HD + 0.35; z <= HD - 0.35; z += 0.26) {
    // 为 4 道通长嵌入式条形灯带留出槽口
    if (Math.abs(z + 6.4) < 0.24 || Math.abs(z + 2.1) < 0.24 || Math.abs(z - 2.2) < 0.24 || Math.abs(z - 6.5) < 0.24) continue;
    louverZList.push(z);
  }
  const louverIM = new THREE.InstancedMesh(louverGeo, matLouver, louverZList.length);
  const tmpM = new THREE.Matrix4();
  for (let i = 0; i < louverZList.length; i++) {
    tmpM.makeTranslation(0, H - 0.08, louverZList[i]);
    louverIM.setMatrixAt(i, tmpM);
  }
  louverIM.instanceMatrix.needsUpdate = true;
  group.add(louverIM);

  for (const lz of [-6.4, -2.1, 2.2, 6.5]) {
    box(W - 0.6, 0.04, 0.34, matLed, 0, H - 0.03, lz);
  }

  // 南实墙 (z=+HD) 与 西实墙 (x=-HW) + 深木踢脚线
  box(W + 0.4, H, 0.32, matWall, 0, H * 0.5, HD + 0.16);
  box(0.32, H, D + 0.4, matWall, -HW - 0.16, H * 0.5, 0);
  box(W, 0.14, 0.04, matBaseboard, 0, 0.07, HD - 0.02);
  box(0.04, 0.14, D, matBaseboard, -HW + 0.02, 0.07, 0);

  // ---- 4. 北向 & 东向全幅深棕黑方格高窗（窗外直望真实 3D 一教红顶与博雅塔！）----
  // 构建一扇对照 lib_real_3_05 的经典高窗：下部圆孔暖气罩 + 大理石窗台 + 两侧 2×7 格栅小窗扇 + 中央通透观塔大窗（可微开！）
  function buildWindowBay(cx, cz, bayW, rotY, openPane) {
    const wg = new THREE.Group();
    wg.position.set(cx, 0, cz);
    wg.rotation.y = rotY;
    group.add(wg);

    // 下部暖气罩与踢脚 + 大理石窗台板
    box(bayW, 0.10, 0.28, matBaseboard, 0, 0.05, 0.06, wg);
    box(bayW, 0.78, 0.26, matRad, 0, 0.49, 0.06, wg);
    box(bayW + 0.04, 0.06, 0.34, matSill, 0, 0.91, 0.06, wg);

    // 窗外框上下横梁与左右竖梃（y: 0.94 .. H）
    const winBot = 0.94, winTop = H - 0.02, winH = winTop - winBot, winMidY = (winBot + winTop) * 0.5;
    const transomY = 3.05; // 上方气窗横梃
    box(bayW, 0.07, 0.12, matWinFrame, 0, winBot + 0.035, 0, wg);
    box(bayW, 0.08, 0.12, matWinFrame, 0, winTop - 0.04, 0, wg);
    box(bayW, 0.06, 0.11, matWinFrame, 0, transomY, 0, wg);
    box(0.08, winH, 0.12, matWinFrame, -bayW * 0.5 + 0.04, winMidY, 0, wg);
    box(0.08, winH, 0.12, matWinFrame, bayW * 0.5 - 0.04, winMidY, 0, wg);

    // 中间宽大通透观景窗 (留出博雅塔零遮挡视野！) + 左右两侧经典小方格竖窗扇
    const sideW = 1.05;
    const midLeft = -bayW * 0.5 + sideW, midRight = bayW * 0.5 - sideW;
    box(0.07, winH, 0.11, matWinFrame, midLeft, winMidY, 0, wg);
    box(0.07, winH, 0.11, matWinFrame, midRight, winMidY, 0, wg);

    // 左右小方格格栅（2 列 × 6 行，还原 lib_real_3_05 经典中式现代窗棂）
    const lowerH = transomY - winBot;
    for (const sx of [-1, 1]) {
      const x0 = sx < 0 ? (-bayW * 0.5 + 0.08) : midRight;
      const wSide = sideW - 0.08;
      // 竖中梃
      box(0.04, lowerH, 0.08, matWinFrame, x0 + wSide * 0.5, winBot + lowerH * 0.5, 0, wg);
      // 6 道横格栅
      for (let r = 1; r <= 5; r++) {
        box(wSide, 0.035, 0.07, matWinFrame, x0 + wSide * 0.5, winBot + (r / 6) * lowerH, 0, wg);
      }
      // 微弱通透玻璃
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(wSide, lowerH), matGlass);
      gl.position.set(x0 + wSide * 0.5, winBot + lowerH * 0.5, 0);
      wg.add(gl);
    }

    // 中央观景主窗玻璃（极低透明度，窗外博雅塔清澈无比）
    const mainW = midRight - midLeft;
    const glMain = new THREE.Mesh(new THREE.PlaneGeometry(mainW, winH), matGlass);
    glMain.position.set(0, winMidY, 0);
    wg.add(glMain);

    // 实景标志细节：一扇向室内微敞开 55° 的方格平开窗扇（对照 lib_real_3_05！）
    if (openPane) {
      const sash = new THREE.Group();
      sash.position.set(midRight - 0.02, winBot, 0.05);
      sash.rotation.y = 0.95; // 向室内敞开
      wg.add(sash);
      const sw = 0.72, sh = lowerH - 0.06;
      box(sw, 0.05, 0.05, matWinFrame, -sw * 0.5, 0.04, 0, sash);
      box(sw, 0.05, 0.05, matWinFrame, -sw * 0.5, sh, 0, sash);
      box(0.05, sh, 0.05, matWinFrame, -0.025, sh * 0.5, 0, sash);
      box(0.05, sh, 0.05, matWinFrame, -sw + 0.025, sh * 0.5, 0, sash);
      box(0.03, sh, 0.04, matWinFrame, -sw * 0.5, sh * 0.5, 0, sash);
      for (let r = 1; r <= 4; r++) {
        box(sw, 0.028, 0.04, matWinFrame, -sw * 0.5, (r / 5) * sh, 0, sash);
      }
    }
  }

  // 北窗（面向一教与博雅塔）：3 个超大采光开间 + 间墙石柱
  const northBays = [[-10.2, 9.2, false], [0.0, 9.2, true], [10.2, 9.2, true]];
  for (const [bx, bw, op] of northBays) buildWindowBay(bx, -HD, bw, 0, op);
  // 北墙间墙大理石方柱
  for (const px of [-15.4, -5.1, 5.1, 15.4]) {
    box(1.15, H, 0.72, matCol, px, H * 0.5, -HD + 0.16);
    box(1.18, 0.14, 0.76, matBaseboard, px, 0.07, -HD + 0.16);
  }
  // 东窗（面向北阁与东侧银杏树）：2 个采光开间
  for (const [bz, bw, op] of [[-4.4, 8.2, true], [4.6, 8.2, false]]) {
    buildWindowBay(HW, bz, bw, -Math.PI / 2, op);
  }
  for (const pz of [-9.0, 0.1, 9.0]) {
    box(0.72, H, 1.15, matCol, HW - 0.16, H * 0.5, pz);
    box(0.76, 0.14, 1.18, matBaseboard, HW - 0.16, 0.07, pz);
  }

  // ---- 5. 室内中心大理石柱网 + 书法楹联「鐵肩擔道義 / 妙手著文章」与展板 ----
  const innerCols = [
    { x: -5.1, z: 0.6, kind: 'exhibit', title: '馆藏特展' },
    { x: 5.1, z: 0.6, kind: 'couplet_l' },
    { x: 11.2, z: 0.6, kind: 'couplet_r' },
    { x: -5.1, z: 6.2, kind: 'exhibit', title: '前  言' },
    { x: 5.1, z: 6.2, kind: 'none' },
  ];
  const texCoupletL = makeCoupletTex(['妙', '手', '著', '文', '章'], '李大钊书');
  const texCoupletR = makeCoupletTex(['鐵', '肩', '擔', '道', '義'], '');
  for (const c of innerCols) {
    box(1.18, H, 1.18, matCol, c.x, H * 0.5, c.z);
    box(1.22, 0.15, 1.22, matBaseboard, c.x, 0.075, c.z);
    if (c.kind === 'couplet_l' || c.kind === 'couplet_r') {
      const tex = c.kind === 'couplet_l' ? texCoupletL : texCoupletR;
      const scrMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 });
      // 南面（朝向入厅方向）与北面各挂一幅方便双侧观赏
      box(0.54, 1.72, 0.04, scrMat, c.x, 2.02, c.z + 0.61);
      box(0.54, 1.72, 0.04, scrMat, c.x, 2.02, c.z - 0.61);
      // 楹联下方绿色安全出口小标牌（对照 lib_real_3_04）
      box(0.28, 0.12, 0.03, matExit, c.x, 0.72, c.z + 0.61);
    } else if (c.kind === 'exhibit') {
      const bMat = new THREE.MeshStandardMaterial({ map: makeExhibitBoardTex(c.title), roughness: 0.58 });
      box(0.82, 1.15, 0.04, bMat, c.x, 2.08, c.z + 0.61);
      box(0.82, 1.15, 0.04, bMat, c.x, 2.08, c.z - 0.61);
    }
  }

  // 楹联两柱之间五盆葱郁自然绿萝柱盆栽（纤细舒展叶片丛，避免生硬积木块，严格对照 lib_real_3_04！）
  function addPottedPlant(px, pz, scaleH) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    group.add(pg);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 12), matPot);
    pot.position.y = 0.17;
    pg.add(pot);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, scaleH, 7), matWalnutDark);
    stem.position.y = 0.34 + scaleH * 0.5;
    pg.add(stem);
    const leafGeo = new THREE.SphereGeometry(0.13, 7, 5);
    const cnt = Math.max(12, Math.round(scaleH * 22));
    for (let i = 0; i < cnt; i++) {
      const t = i / cnt;
      const ang = i * 2.39996; // 黄金角自然螺旋叶序
      const rad = lerp(0.18, 0.08, t);
      const lf = new THREE.Mesh(leafGeo, i % 3 === 0 ? matLeafLt : matLeaf);
      lf.scale.set(1.25, 0.28, 0.72);
      lf.position.set(Math.cos(ang) * rad, 0.38 + t * scaleH, Math.sin(ang) * rad);
      lf.rotation.set(0.32, -ang, 0.18);
      pg.add(lf);
    }
  }
  for (let i = 0; i < 5; i++) addPottedPlant(6.45 + i * 0.85, 0.6, 0.96 + (i % 2) * 0.10);
  addPottedPlant(-3.9, 0.6, 0.48);
  addPottedPlant(3.9, 0.6, 0.48);

  // ---- 6. 望塔阅览区：明式深胡桃木阅览长桌与高背格栅木椅（1:1 复刻 lib_real_3_05！）----
  function buildReadingTableSet(tx, tz, rotY, hasStudyBooks) {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    tg.rotation.y = rotY || 0;
    group.add(tg);

    // 桌面（2.75m × 1.12m × 0.065m，厚重深胡桃木，带优雅中线拼缝）
    box(2.76, 0.065, 1.12, matWalnut, 0, 0.745, 0, tg);
    box(2.58, 0.075, 0.94, matWalnutDark, 0, 0.68, 0, tg); // 桌下束腰围框
    // 标志性明式“工”字撇足花腿（左右各一，底部外撇托脚 + 中央横枨，对照 lib_real_3_05）
    for (const sx of [-1.04, 1.04]) {
      box(0.08, 0.64, 0.24, matWalnut, sx, 0.36, 0, tg);
      box(0.11, 0.08, 0.96, matWalnutDark, sx, 0.04, 0, tg);
      box(0.09, 0.12, 0.56, matWalnut, sx, 0.12, 0, tg);
    }
    box(2.08, 0.065, 0.075, matWalnutDark, 0, 0.26, 0, tg); // 底部通长横枨

    // 每张长桌配 6 把明式高背实木椅（南北各 3 把）
    for (const sz of [-1, 1]) {
      for (const cx of [-0.82, 0, 0.82]) {
        const ch = new THREE.Group();
        ch.position.set(cx, 0, sz * 0.66);
        ch.rotation.y = sz < 0 ? 0 : Math.PI;
        // 微微自然错位，打破机械呆板感
        ch.position.z += (hash2(tx + cx * 3, tz + sz * 7) - 0.5) * 0.07;
        tg.add(ch);
        // 座面与四腿
        box(0.46, 0.042, 0.44, matWalnut, 0, 0.45, 0, ch);
        for (const lx of [-0.19, 0.19]) for (const lz of [-0.18, 0.18]) {
          box(0.042, 0.45, 0.042, matWalnutDark, lx, 0.225, lz, ch);
        }
        // 脚踏横枨
        box(0.38, 0.032, 0.032, matWalnutDark, 0, 0.14, 0.18, ch);
        box(0.38, 0.032, 0.032, matWalnutDark, 0, 0.14, -0.18, ch);
        box(0.032, 0.032, 0.36, matWalnutDark, -0.19, 0.18, 0, ch);
        box(0.032, 0.032, 0.36, matWalnutDark, 0.19, 0.18, 0, ch);
        // 高直靠背（双竖框 + 经典镂空攒框靠背板 + 搭脑横梁）
        box(0.042, 0.56, 0.042, matWalnut, -0.19, 0.74, -0.19, ch);
        box(0.042, 0.56, 0.042, matWalnut, 0.19, 0.74, -0.19, ch);
        box(0.42, 0.055, 0.045, matWalnut, 0, 1.00, -0.19, ch);
        box(0.15, 0.46, 0.025, matWalnut, 0, 0.73, -0.19, ch);
      }
    }

    // 桌面自习书本与翻开笔记细节（呼应室外赶来上自习的北大同学）
    if (hasStudyBooks) {
      box(0.26, 0.028, 0.19, matAncientRed, -0.68, 0.792, -0.18, tg);
      box(0.24, 0.022, 0.18, matAncientBlue, -0.66, 0.818, -0.16, tg);
      box(0.34, 0.012, 0.23, matLinen, -0.18, 0.784, -0.22, tg); // 摊开的笔记本
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.17, 10), matPot);
      cup.position.set(0.14, 0.86, -0.26);
      tg.add(cup);
    }
  }

  // 北窗沿线 4 张望塔长桌（对应 lib_real_3_05 纵深排列！）
  buildReadingTableSet(11.0, -6.2, 0, true);
  buildReadingTableSet(6.2, -6.2, 0, false);
  buildReadingTableSet(1.2, -6.2, 0, true);
  buildReadingTableSet(-3.8, -6.2, 0, false);
  // 东窗沿线 2 张观景长桌
  buildReadingTableSet(12.2, -2.5, Math.PI * 0.5, false);
  buildReadingTableSet(12.2, 5.2, Math.PI * 0.5, true);

  // ---- 7. 中区斜顶实木玻璃文献展柜（1:1 复刻 lib_real_3_01！）----
  function buildExhibitCaseRow(sx, sz, count) {
    const cg = new THREE.Group();
    cg.position.set(sx, 0, sz);
    group.add(cg);
    for (let i = 0; i < count; i++) {
      const cx = i * 1.48;
      // 四条中式方腿 + 下部围框
      for (const lx of [-0.66, 0.66]) for (const lz of [-0.38, 0.38]) {
        box(0.065, 0.84, 0.065, matWalnutDark, cx + lx, 0.42, lz, cg);
      }
      box(1.42, 0.12, 0.84, matWalnut, cx, 0.84, 0, cg);
      box(1.34, 0.03, 0.76, matLinen, cx, 0.91, 0, cg); // 米白亚麻展台底
      // 摊开的泛黄古籍珍本
      box(0.32, 0.024, 0.22, matAncientBlue, cx - 0.34, 0.935, 0.02, cg);
      box(0.30, 0.018, 0.21, matLinen, cx - 0.34, 0.952, 0.02, cg);
      box(0.28, 0.022, 0.20, matAncientRed, cx + 0.28, 0.935, -0.02, cg);
      box(0.26, 0.016, 0.19, matLinen, cx + 0.28, 0.950, -0.02, cg);
      // 透明玻璃展罩与精致木框压条
      box(1.38, 0.26, 0.80, matGlass, cx, 1.04, 0, cg);
      box(1.42, 0.035, 0.035, matWalnut, cx, 1.18, 0.40, cg);
      box(1.42, 0.035, 0.035, matWalnut, cx, 1.18, -0.40, cg);
      box(0.035, 0.035, 0.82, matWalnut, cx - 0.70, 1.18, 0, cg);
      box(0.035, 0.035, 0.82, matWalnut, cx + 0.70, 1.18, 0, cg);
    }
  }
  buildExhibitCaseRow(-9.2, -0.8, 3);
  buildExhibitCaseRow(-9.2, 3.6, 3);

  // 中厅深咖真皮沙发休闲区（对应 lib_real_3_04 绿萝后方）
  for (const sx of [6.8, 9.6]) {
    box(1.85, 0.42, 0.78, matLeather, sx, 0.21, 3.6);
    box(1.85, 0.46, 0.18, matLeather, sx, 0.62, 3.92);
    box(0.18, 0.52, 0.78, matLeather, sx - 0.86, 0.38, 3.6);
    box(0.18, 0.52, 0.78, matLeather, sx + 0.86, 0.38, 3.6);
  }
  box(1.5, 0.06, 0.75, matWalnut, 8.2, 0.45, 2.3);
  for (const lx of [7.55, 8.85]) for (const lz of [1.98, 2.62]) box(0.05, 0.44, 0.05, matWalnutDark, lx, 0.22, lz);

  // ---- 8. 南墙与西北区中式红木玻璃典藏书柜（1:1 复刻 lib_real_3_03：黄铜合页锁片 + 蓝函黄签古籍！）----
  function buildClassicBookcase(cx, cz, units, rotY) {
    const bg = new THREE.Group();
    bg.position.set(cx, 0, cz);
    bg.rotation.y = rotY || 0;
    group.add(bg);
    const uW = 1.12, uH = 2.28, uD = 0.46;
    const totalW = units * uW;
    // 柜体背板、顶板、底板与带北大图书馆徽标的左右侧板
    box(totalW, uH, 0.04, matMahogany, 0, uH * 0.5, -uD * 0.5 + 0.02, bg);
    box(totalW + 0.06, 0.07, uD + 0.04, matMahogany, 0, uH - 0.035, 0, bg);
    box(totalW + 0.04, 0.10, uD + 0.02, matMahogany, 0, 0.05, 0, bg);
    box(0.05, uH, uD, matMahoganySide, -totalW * 0.5, uH * 0.5, 0, bg);
    box(0.05, uH, uD, matMahoganySide, totalW * 0.5, uH * 0.5, 0, bg);

    for (let u = 0; u < units; u++) {
      const ux = -totalW * 0.5 + (u + 0.5) * uW;
      if (u > 0) box(0.04, uH, uD, matMahogany, ux - uW * 0.5, uH * 0.5, 0, bg);
      // 4 层隔板 + 整齐码放的蓝灰函套古籍与红匣典籍 + 醒目黄色索书号标签条（对照 lib_real_3_03！）
      for (let sh = 0; sh < 3; sh++) {
        const sy = 0.88 + sh * 0.44;
        box(uW - 0.05, 0.03, uD - 0.06, matMahogany, ux, sy, -0.02, bg);
        // 一排古籍书脊
        for (let b = 0; b < 5; b++) {
          const bx = ux - 0.40 + b * 0.20;
          const isRed = (u + sh + b) % 5 === 0;
          const bh = 0.28 + ((u * 3 + b) % 3) * 0.03;
          box(0.16, bh, 0.24, isRed ? matAncientRed : matAncientBlue, bx, sy + 0.015 + bh * 0.5, -0.02, bg);
          box(0.155, 0.045, 0.012, matTagYellow, bx, sy + 0.05, 0.105, bg); // 黄色馆藏签条
        }
      }
      // 下半截中式竖棂门板
      box(uW - 0.06, 0.76, 0.04, matMahogany, ux, 0.48, uD * 0.5 - 0.02, bg);
      for (let k = -3; k <= 3; k++) {
        box(0.022, 0.64, 0.05, matWalnutDark, ux + k * 0.13, 0.48, uD * 0.5, bg);
      }
      // 上半截双开玻璃门框
      box(uW - 0.06, 1.32, 0.02, matGlass, ux, 1.56, uD * 0.5 - 0.02, bg);
      box(0.05, 1.34, 0.045, matMahogany, ux, 1.56, uD * 0.5, bg); // 中缝门梃
      box(uW - 0.04, 0.06, 0.045, matMahogany, ux, 2.21, uD * 0.5, bg);
      box(uW - 0.04, 0.06, 0.045, matMahogany, ux, 0.90, uD * 0.5, bg);
      // 标志性亮黄铜云头门锁与上下铜合页（对照 lib_real_3_03！）
      box(0.085, 0.14, 0.025, matBrass, ux, 1.48, uD * 0.5 + 0.025, bg);
      box(0.075, 0.09, 0.025, matBrass, ux, 0.64, uD * 0.5 + 0.025, bg);
      for (const sx of [-0.49, 0.49]) {
        box(0.045, 0.11, 0.02, matBrass, ux + sx, 2.02, uD * 0.5 + 0.02, bg);
        box(0.045, 0.11, 0.02, matBrass, ux + sx, 1.08, uD * 0.5 + 0.02, bg);
      }
    }
  }
  // 沿南墙整齐列阵的典藏古籍书柜
  buildClassicBookcase(-8.5, HD - 0.35, 5, Math.PI);
  buildClassicBookcase(2.2, HD - 0.35, 5, Math.PI);
  buildClassicBookcase(9.6, HD - 0.35, 4, Math.PI);

  // ---- 9. 西侧浅蓝灰弧形新书书架廊（对照 lib_real_2_05 东楼流线书架风貌）----
  const bookPalette = [
    new THREE.MeshStandardMaterial({ color: '#9a2c22', roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: '#2b5878', roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: '#d8c8a2', roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: '#3b6a4e', roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: '#454a54', roughness: 0.76 }),
  ];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const sz = lerp(-6.2, 6.2, t);
    const sx = -13.6 + Math.sin(t * Math.PI) * 1.15;
    const ang = Math.cos(t * Math.PI) * 0.18;
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.rotation.y = ang;
    group.add(sg);
    // 浅蓝灰钢制书架框体（双面开放）
    box(0.56, 2.05, 0.05, matBlueShelf, 0, 1.025, -0.96, sg);
    box(0.56, 2.05, 0.05, matBlueShelf, 0, 1.025, 0.96, sg);
    for (let lv = 0; lv < 5; lv++) {
      const ly = 0.12 + lv * 0.44;
      box(0.54, 0.035, 1.92, matBlueShelf, 0, ly, 0, sg);
      if (lv < 4) {
        for (let b = 0; b < 7; b++) {
          const bz = -0.78 + b * 0.26;
          const bh = 0.24 + ((i + lv + b) % 3) * 0.04;
          box(0.38, bh, 0.19, bookPalette[(i + lv * 2 + b) % bookPalette.length], 0, ly + 0.02 + bh * 0.5, bz, sg);
        }
      }
    }
  }

  // ---- 10. 窗边静读的北大自习女生（呼应室外赶来图书馆的同一位学生！）----
  {
    const stg = new THREE.Group();
    stg.position.set(10.35, 0, -5.52); // 坐在望塔长桌南侧朝北望窗自习
    stg.rotation.y = Math.PI;          // 面向 -Z 北窗与博雅塔
    group.add(stg);
    const mSkin = new THREE.MeshStandardMaterial({ color: '#f1ccb0', roughness: 0.72 });
    const mHair = new THREE.MeshStandardMaterial({ color: '#241c19', roughness: 0.48 });
    const mCoat = new THREE.MeshStandardMaterial({ color: '#c8a882', roughness: 0.84 });
    const mSkirt = new THREE.MeshStandardMaterial({ color: '#2c3b52', roughness: 0.86 });
    const mPack = new THREE.MeshStandardMaterial({ color: '#465d6e', roughness: 0.82 });
    const p = (geo, mat, x, y, z, rx, ry, rz) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      stg.add(m);
      return m;
    };
    p(new THREE.CylinderGeometry(0.14, 0.19, 0.34, 12), mSkirt, 0, 0.56, 0.06);
    p(new THREE.CylinderGeometry(0.14, 0.13, 0.42, 12), mCoat, 0, 0.86, 0.04, 0.22); // 微俯身专心读书
    p(new THREE.SphereGeometry(0.102, 12, 10), mSkin, 0, 1.18, 0.12);
    p(new THREE.SphereGeometry(0.11, 12, 9), mHair, 0, 1.20, 0.10);
    p(new THREE.ConeGeometry(0.036, 0.22, 9), mHair, 0, 1.07, -0.02, Math.PI + 0.35); // 马尾辫
    // 双臂伏案记笔记
    p(new THREE.CylinderGeometry(0.036, 0.030, 0.30, 8), mCoat, -0.17, 0.86, 0.20, -1.05, 0.2);
    p(new THREE.CylinderGeometry(0.036, 0.030, 0.30, 8), mCoat, 0.17, 0.86, 0.20, -1.05, -0.2);
    // 放在旁边椅上的同款蓝灰双肩书包
    p(new THREE.BoxGeometry(0.26, 0.33, 0.14), mPack, -0.78, 0.63, -0.04, -0.12, 0.15);
  }

  // ---- 11. 专属室内柔和补光（仅在进入内景时点亮，不干扰室外光照！）----
  const lights = [];
  const lightPositions = [
    [-8.5, 3.35, -3.5, 1.55],
    [1.5, 3.35, -4.5, 1.65],
    [10.5, 3.35, -4.2, 1.75],
    [-6.0, 3.35, 3.2, 1.50],
    [7.5, 3.35, 3.2, 1.55],
  ];
  for (const [lx, ly, lz, li] of lightPositions) {
    const pl = new THREE.PointLight('#fff4e2', li, 22, 1.4);
    pl.position.set(lx, ly, lz);
    group.add(pl);
    lights.push(pl);
  }

  // 预设室内机位（全部严格对照实景摄影构图，无立柱遮挡！）
  const spots = {
    boya: {
      name: '望塔阅览区',
      // 对照 lib_real_3_05：两排明式胡桃木长桌 + 窗边自习女生 + 窗外完整博雅塔与一教红顶！
      pos: [RX + 3.0, RY + 1.68, RZ - 2.0],
      yaw: -0.60,
      pitch: -0.02,
    },
    couplet: {
      name: '楹联中厅',
      // 对照 lib_real_3_04：在左右面板留白中完整框入「妙手著文章」与「鐵肩擔道義」双柱及五盆绿萝！
      pos: [RX + 8.3, RY + 1.68, RZ + 8.3],
      yaw: -0.18,
      pitch: 0.02,
    },
    exhibit: {
      name: '文献展柜与红木书库',
      // 位于南北柱列中轴通廊 (z=+3.2)，零立柱遮挡直望斜顶展柜、南墙红木黄铜古籍书柜与西侧蓝灰新书架！
      pos: [RX - 3.6, RY + 1.68, RZ + 2.8],
      yaw: 2.08,
      pitch: -0.04,
    },
  };

  function setActive(on) {
    group.visible = !!on;
  }

  // 室内漫步边界约束（保证绝不穿墙掉出窗外）
  function clampWalk(wx, wz) {
    return [
      clamp(wx, RX - HW + 0.9, RX + HW - 0.9),
      clamp(wz, RZ - HD + 1.0, RZ + HD - 1.0),
    ];
  }

  function updateLights(nightFactor) {
    const boost = lerp(1.0, 1.45, nightFactor);
    for (let i = 0; i < lights.length; i++) {
      lights[i].intensity = lightPositions[i][3] * boost;
    }
  }

  return { group, setActive, spots, floorY: RY, clampWalk, updateLights };
}

// ---------------------------------------------------------------------------
// 2. 北京大学家园食堂内景（严格对照 cyzx.pku.edu.cn 官方 10+ 张高清实景照 1:1 复刻：
//    - 三层黑色三角钢琴 + 发光弧角三角白色舞台 + 黑边暖杏云朵吊顶 + 青灰砖墙错落双出光横条壁灯（jiayuan_all_15）
//    - 四面黑框发光磨砂玻璃格栅通高天井 + 底层绿蓝玻璃方格地板与 8 张 45° 菱形白方桌（jiayuan_all_05）
//    - 东侧竖向窄高落地窗 + 灰蓝布艺卡座与黑框玻璃隔断 + 暖光球形吊灯（jiayuan_all_14）
//    - 南侧灰石材墙面杨辛题字「家 園」书法巨匾与原木格栅吊顶（jiayuan_all_21））
// ---------------------------------------------------------------------------
function makeJiayuanInterior() {
  const group = new THREE.Group();
  group.name = 'jiayuanInterior';
  group.visible = false;

  // 落位于家园食堂实测片区上方无遮挡高标高，保证落地长窗外透见真实蓝天与四季天光
  const RX = -155.0, RY = 26.0, RZ = 703.0;
  const W = 28.0, D = 22.0, H = 4.35; // 局部 x ∈ [-14, +14], z ∈ [-11, +11]
  const HW = W * 0.5, HD = D * 0.5;
  group.position.set(RX, RY, RZ);

  // ---- 1. 实景程序化纹理 ----
  // (a) 暖蜂蜜橡木长条拼花地板（对照 jiayuan_all_14 / 15）
  const oakFloorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c59966';
    g.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 128;
      for (let c = -1; c < 4; c++) {
        const x = c * 256 + off, y = r * rh;
        const v = ((r * 7 + c * 13) & 7) - 3;
        g.fillStyle = `rgb(${194 + v * 4},${149 + v * 3},${100 + v * 2})`;
        g.fillRect(x + 1, y + 1, 254, rh - 2);
        // 细腻木纹丝
        g.fillStyle = 'rgba(92,58,28,0.08)';
        for (let s = 0; s < 5; s++) g.fillRect(x + 2, y + 6 + s * 11, 250, 2);
      }
      g.fillStyle = 'rgba(80,52,26,0.28)';
      g.fillRect(0, r * rh, w, 1.5);
    }
  }, true);
  oakFloorTex.repeat.set(7, 6);

  // (b) 青灰仿古文化砖墙（对照 jiayuan_all_15 钢琴背后标志性砖墙）
  const greyBrickTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#5c6066';
    g.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, bw = 64;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c <= w / bw + 1; c++) {
        const v = ((r * 11 + c * 17) & 7) * 4;
        g.fillStyle = `rgb(${84 + v},${88 + v},${94 + v})`;
        g.fillRect(c * bw + off + 1.5, r * rh + 1.5, bw - 3, rh - 3);
      }
    }
  }, true);
  greyBrickTex.repeat.set(5, 2.5);

  // (c) 磨砂白发光玻璃格栅天井幕墙（对照 jiayuan_all_05 极具未来感与建筑感的格子天井！）
  const atriumGridTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#eef5fa');
    gr.addColorStop(0.5, '#f6f9fc');
    gr.addColorStop(1, '#dce7f0');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3c434a';
    g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      const p = (i / 4) * w;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, true);
  atriumGridTex.repeat.set(2, 1.5);

  // (d) 底层天井绿蓝玻璃方格地砖（对照 jiayuan_all_05 底部标志性绿蓝玻璃地板！）
  const glassFloorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7ea3a0';
    g.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? '#8eb4b0' : '#7ea5a2';
      g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      // 模拟底层灯光透过玻璃方格的亮线反射
      if ((x + y) % 3 === 0) {
        g.fillStyle = 'rgba(235,250,248,0.22)';
        g.fillRect(x * s + 6, y * s + s * 0.45, s - 12, 4);
      }
    }
    g.strokeStyle = '#364a4c';
    g.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke();
    }
  }, false);

  // (e) 杨辛先生题写「家 園」书法横匾（严格对照 jiayuan_all_21！）
  const jiayuanPlaqueTex = canvasTex(640, 320, (g, w, h) => {
    g.fillStyle = '#421d1a'; // 深紫檀木外框
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4efe2'; // 米白绫边
    g.fillRect(16, 16, w - 32, h - 32);
    g.strokeStyle = '#cfc5b2';
    g.lineWidth = 2;
    g.strokeRect(42, 34, w - 84, h - 68);
    g.fillStyle = '#f8f5ec'; // 宣纸画心
    g.fillRect(44, 36, w - 88, h - 72);
    // 豪放行草墨字「家 園」
    g.fillStyle = '#141312';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 148px "STKaiti","KaiTi","Kaiti SC","楷体","Noto Serif CJK SC",serif';
    g.fillText('家', w * 0.34, h * 0.54);
    g.fillText('園', w * 0.64, h * 0.53);
    // 左上引首印 + 右侧落款「杨辛题」与朱红方印
    g.fillStyle = '#a82820';
    g.fillRect(102, 82, 12, 24);
    g.fillStyle = '#24201c';
    g.font = '22px "STKaiti","KaiTi",serif';
    for (let i = 0; i < 3; i++) g.fillText('楊辛題'[i], w - 92, 118 + i * 28);
    g.fillStyle = '#a82820';
    g.fillRect(w - 102, 206, 20, 20);
  }, false);

  // ---- 2. 材质库 ----
  const matFloor = new THREE.MeshStandardMaterial({ map: oakFloorTex, roughness: 0.28, metalness: 0.04 });
  const matStoneFloor = new THREE.MeshStandardMaterial({ color: '#e6dfd3', roughness: 0.32 });
  const matGlassFloor = new THREE.MeshStandardMaterial({ map: glassFloorTex, roughness: 0.14, metalness: 0.15 });
  const matBrickWall = new THREE.MeshStandardMaterial({ map: greyBrickTex, roughness: 0.86 });
  const matStoneWall = new THREE.MeshStandardMaterial({ color: '#aba69c', roughness: 0.72 });
  const matPlaster = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.82 });
  const matCeilDark = new THREE.MeshStandardMaterial({ color: '#34373c', roughness: 0.88 });
  const matCloudCream = new THREE.MeshStandardMaterial({ color: '#f2d8b2', roughness: 0.45, emissive: '#5a3f1e', emissiveIntensity: 0.22 });
  const matBlackGloss = new THREE.MeshStandardMaterial({ color: '#16181c', roughness: 0.16, metalness: 0.32 });
  const matBlackMatte = new THREE.MeshStandardMaterial({ color: '#26292e', roughness: 0.58, metalness: 0.28 });
  const matOakLight = new THREE.MeshStandardMaterial({ color: '#dfc092', roughness: 0.40 });
  const matWainscot = new THREE.MeshStandardMaterial({ color: '#c8b08e', roughness: 0.65 });
  const matSofaBlue = new THREE.MeshStandardMaterial({ color: '#6b7c92', roughness: 0.86 });
  const matBoothNavy = new THREE.MeshStandardMaterial({ color: '#46546a', roughness: 0.84 });
  const matStageGlow = new THREE.MeshBasicMaterial({ color: '#fafcff' });
  const matWarmGlow = new THREE.MeshBasicMaterial({ color: '#fff1d2' });
  const matAtriumGlow = new THREE.MeshBasicMaterial({ map: atriumGridTex, side: THREE.DoubleSide });
  const matGlass = new THREE.MeshStandardMaterial({ color: '#cce0eb', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.20, depthWrite: false });
  const matCurtain = new THREE.MeshStandardMaterial({ color: '#b4afa4', roughness: 0.90, transparent: true, opacity: 0.72 });
  const matWhite = new THREE.MeshStandardMaterial({ color: '#f5f4f0', roughness: 0.52 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: '#387638', roughness: 0.74 });
  const matBrass = new THREE.MeshStandardMaterial({ color: '#d8b456', roughness: 0.28, metalness: 0.75 });
  const matColumn = new THREE.MeshStandardMaterial({ color: '#cac5bc', roughness: 0.48 });

  const box = (w, h, d, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    (parent || group).add(m);
    return m;
  };

  // ---- 3. 地板开洞布局（西北部开出 8.4m × 9.6m 通高玻璃天井直通下层餐厅！）----
  // 天井洞口范围：x ∈ [-12.2, -3.8], z ∈ [-9.2, +0.4]
  const AX0 = -12.2, AX1 = -3.8, AZ0 = -9.2, AZ1 = 0.4;
  // 东半主厅地板 (x ∈ [-3.8, +14], z ∈ [-11, +11])
  box(17.8, 0.24, D, matFloor, 5.1, -0.12, 0);
  // 南廊地板 (x ∈ [-14, -3.8], z ∈ [+0.4, +11])
  box(10.2, 0.24, 10.6, matFloor, -8.9, -0.12, 5.7);
  // 西廊地板 (x ∈ [-14, -12.2], z ∈ [-11, +0.4])
  box(1.8, 0.24, 11.4, matFloor, -13.1, -0.12, -5.3);
  // 北廊地板 (x ∈ [-12.2, -3.8], z ∈ [-11, -9.2])
  box(8.4, 0.24, 1.8, matFloor, -8.0, -0.12, -10.1);

  // 工业风深灰裸顶 + 暖色设备风管细节（避开天井洞口）
  box(18.0, 0.16, D + 0.4, matCeilDark, 5.2, H + 0.08, 0);
  box(10.4, 0.16, 10.8, matCeilDark, -8.8, H + 0.08, 5.8);
  box(2.0, 0.16, 11.6, matCeilDark, -13.0, H + 0.08, -5.2);
  box(8.6, 0.16, 2.0, matCeilDark, -8.0, H + 0.08, -10.1);

  // ---- 4. 通高发光玻璃格栅中庭天井 + 底层绿蓝玻璃方格就餐中庭（1:1 复刻 jiayuan_all_05！）----
  const atX = (AX0 + AX1) * 0.5, atZ = (AZ0 + AZ1) * 0.5;
  const atW = AX1 - AX0, atD = AZ1 - AZ0;
  const lowY = -4.2; // 下层中庭地板标高
  // 底层整片淡米色地砖 + 正中 6.6m × 6.8m 绿蓝玻璃方格发光地板！
  box(atW + 3.2, 0.2, atD + 3.2, matStoneFloor, atX, lowY - 0.1, atZ);
  const gFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.8), matGlassFloor);
  gFloor.rotation.x = -Math.PI / 2;
  gFloor.position.set(atX, lowY + 0.02, atZ + 0.5);
  group.add(gFloor);
  // 底层 8 张标志性 45° 旋转白色方桌与 32 把黑椅（对照 jiayuan_all_05 俯拍图！）
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const tx = atX - 2.35 + c * 1.56, tz = atZ - 1.15 + r * 2.85;
      const dtg = new THREE.Group();
      dtg.position.set(tx, lowY, tz);
      dtg.rotation.y = Math.PI * 0.25;
      group.add(dtg);
      box(0.86, 0.04, 0.86, matWhite, 0, 0.74, 0, dtg);
      box(0.08, 0.72, 0.08, matBlackMatte, 0, 0.36, 0, dtg);
      for (const [cx, cz] of [[0, -0.58], [0, 0.58], [-0.58, 0], [0.58, 0]]) {
        box(0.36, 0.04, 0.36, matBlackMatte, cx, 0.44, cz, dtg);
        box(0.36, 0.34, 0.04, matBlackMatte, cx * 1.24, 0.62, cz * 1.24, dtg);
      }
    }
  }
  // 底层北侧吧台与高脚凳（对照 jiayuan_all_05 中上方吧台！）
  box(atW - 1.2, 1.02, 0.55, matStoneWall, atX, lowY + 0.51, AZ0 + 0.45);
  for (let i = 0; i < 8; i++) {
    const sx = atX - 2.9 + i * 0.82;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10), matBlackMatte);
    st.position.set(sx, lowY + 0.72, AZ0 + 1.05);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.70, 6), matBrass);
    pole.position.set(sx, lowY + 0.36, AZ0 + 1.05);
    group.add(st, pole);
  }
  // 四面通高发光磨砂玻璃格栅天井井壁（下层与上层连续发光！）
  const shaftTop = H + 3.4;
  const wellPanel = (w, h, x, y, z, ry) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matAtriumGlow);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    group.add(p);
  };
  // 上层井壁（挑高出屋顶采光天窗）
  wellPanel(atW, 3.6, atX, H + 1.6, AZ0, 0);
  wellPanel(atW, 3.6, atX, H + 1.6, AZ1, Math.PI);
  wellPanel(atD, 3.6, AX0, H + 1.6, atZ, Math.PI * 0.5);
  wellPanel(atD, 3.6, AX1, H + 1.6, atZ, -Math.PI * 0.5);
  // 下层发光围壁
  wellPanel(atW, 2.2, atX, -1.1, AZ0, 0);
  wellPanel(atW, 2.2, atX, -1.1, AZ1, Math.PI);
  wellPanel(atD, 2.2, AX0, -1.1, atZ, Math.PI * 0.5);
  wellPanel(atD, 2.2, AX1, -1.1, atZ, -Math.PI * 0.5);
  // 天井顶部柔光天窗盖板
  const skyCap = new THREE.Mesh(new THREE.PlaneGeometry(atW + 0.2, atD + 0.2), matWarmGlow);
  skyCap.rotation.x = Math.PI / 2;
  skyCap.position.set(atX, shaftTop, atZ);
  group.add(skyCap);
  // 本层天井四周黑框通透玻璃栏杆（高 1.12m，可伏栏俯瞰底层玻璃方格餐厅！）
  const railH = 1.12;
  for (const [rw, rx, rz, isZ] of [
    [atW, atX, AZ0, false], [atW, atX, AZ1, false],
    [atD, AX0, atZ, true], [atD, AX1, atZ, true],
  ]) {
    box(isZ ? 0.05 : rw, 0.06, isZ ? rw : 0.05, matBlackMatte, rx, railH, rz);
    box(isZ ? 0.06 : rw, 0.10, isZ ? rw : 0.06, matBlackMatte, rx, 0.05, rz);
    box(isZ ? 0.02 : rw, railH - 0.12, isZ ? rw : 0.02, matGlass, rx, railH * 0.5, rz);
  }

  // ---- 5. 四周墙面：北青灰砖墙（18 盏错落双出光壁灯）、东竖向落地窗、南「家 園」书法石墙、西实墙 ----
  // 北墙（z = -HD，青灰砖墙 + 18 盏标志性错落横条双出光壁灯，严格对照 jiayuan_all_15！）
  box(W + 0.4, H, 0.30, matBrickWall, 0, H * 0.5, -HD - 0.15);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const lx = -2.2 + col * 2.55 + (row % 2) * 1.15;
      const ly = 1.65 + row * 0.72 + ((col + row) % 2) * 0.18;
      if (lx > HW - 1.2) continue;
      box(0.58, 0.075, 0.09, matBlackMatte, lx, ly, -HD + 0.05);
      box(0.54, 0.032, 0.05, matWarmGlow, lx, ly + 0.055, -HD + 0.04);
      box(0.54, 0.032, 0.05, matWarmGlow, lx, ly - 0.055, -HD + 0.04);
    }
  }
  // 西墙（x = -HW）
  box(0.30, H, D + 0.4, matStoneWall, -HW - 0.15, H * 0.5, 0);
  // 南墙（z = +HD，暖灰石墙 + 原木条形格栅局部吊顶 + 杨辛题字「家 園」巨幅书法匾，对照 jiayuan_all_21！）
  box(W + 0.4, H, 0.30, matStoneWall, 0, H * 0.5, HD + 0.15);
  const plaqueMat = new THREE.MeshStandardMaterial({ map: jiayuanPlaqueTex, roughness: 0.45 });
  box(3.8, 1.9, 0.07, plaqueMat, 4.2, 2.25, HD - 0.05);
  for (let x = -2.0; x <= 10.5; x += 0.32) {
    box(0.09, 0.18, 2.8, matWainscot, x, H - 0.16, HD - 1.45);
  }
  box(12.2, 0.04, 0.24, matWarmGlow, 4.2, H - 0.08, HD - 1.45);

  // 东墙（x = +HW，6 扇竖向窄高落地窗 + 洁白间墙柱 + 竖纹橡木护墙板 + 暖光球形吊灯，严格对照 jiayuan_all_14！）
  box(0.28, 0.92, D, matWainscot, HW - 0.06, 0.46, 0);
  box(0.34, 0.55, D, matPlaster, HW - 0.04, H - 0.28, 0);
  const winCount = 6, bayStep = (D - 2.4) / winCount;
  for (let i = 0; i <= winCount; i++) {
    const wz = -HD + 1.2 + i * bayStep;
    // 洁白间墙宽柱
    box(0.34, H, 1.05, matPlaster, HW - 0.04, H * 0.5, wz);
    box(0.36, 0.94, 1.08, matWainscot, HW - 0.05, 0.47, wz);
    if (i < winCount) {
      const midZ = wz + bayStep * 0.5;
      const wSpan = bayStep - 1.05;
      // 深炭黑落地窄窗框 + 中腰防撞栏杆 + 通透玻璃
      box(0.14, H - 1.45, 0.07, matBlackMatte, HW, 2.38, wz + 0.54);
      box(0.14, H - 1.45, 0.07, matBlackMatte, HW, 2.38, wz + bayStep - 0.54);
      box(0.14, 0.06, wSpan, matBlackMatte, HW, 1.38, midZ);
      box(0.03, H - 1.48, wSpan, matGlass, HW, 2.38, midZ);
      // 柔和半透灰纱窗帘
      if (i === 0 || i === winCount - 1) {
        box(0.08, H - 0.6, 0.55, matCurtain, HW - 0.24, 2.0, wz + 0.85);
      }
      // 东窗挑檐下方球形暖白吊灯（对照 jiayuan_all_14）
      const orbL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matWarmGlow);
      orbL.position.set(HW - 1.45, H - 0.55, midZ);
      group.add(orbL);
    }
  }
  // 东侧卡座上方平整暖米色吊顶带
  box(5.6, 0.16, D - 0.4, matPlaster, HW - 2.8, H - 0.30, 0);

  // ---- 6. 英雄主景：圆角三角发光白色舞台 + 黑色三角钢琴 + 黑边暖杏云朵吊顶（严格对照 jiayuan_all_15！）----
  // 辅助：生成圆角三角形 Shape（用于白色发光舞台与顶部云朵吊顶！）
  function makeRoundedTriShape(rScale) {
    const s = new THREE.Shape();
    const pts = [[-2.6 * rScale, -1.6 * rScale], [2.8 * rScale, -1.3 * rScale], [0.2 * rScale, 2.5 * rScale]];
    const rad = 0.65 * rScale;
    for (let i = 0; i < 3; i++) {
      const p0 = pts[(i + 2) % 3], p1 = pts[i], p2 = pts[(i + 1) % 3];
      const v1x = p0[0] - p1[0], v1y = p0[1] - p1[1], l1 = Math.hypot(v1x, v1y);
      const v2x = p2[0] - p1[0], v2y = p2[1] - p1[1], l2 = Math.hypot(v2x, v2y);
      const ax = p1[0] + (v1x / l1) * rad, ay = p1[1] + (v1y / l1) * rad;
      const bx = p1[0] + (v2x / l2) * rad, by = p1[1] + (v2y / l2) * rad;
      if (i === 0) s.moveTo(ax, ay);
      else s.lineTo(ax, ay);
      s.quadraticCurveTo(p1[0], p1[1], bx, by);
    }
    s.closePath();
    return s;
  }

  // 舞台落位于大厅中央偏东 (x = +3.2, z = -1.6)
  const stgX = 3.2, stgZ = -1.6;
  const stageShape = makeRoundedTriShape(1.12);
  const stageRim = new THREE.Mesh(new THREE.ExtrudeGeometry(stageShape, { depth: 0.16, bevelEnabled: false }), matBlackMatte);
  stageRim.rotation.x = -Math.PI / 2;
  stageRim.position.set(stgX, 0.0, stgZ);
  group.add(stageRim);
  const stageTop = new THREE.Mesh(new THREE.ShapeGeometry(makeRoundedTriShape(1.06)), matStageGlow);
  stageTop.rotation.x = -Math.PI / 2;
  stageTop.position.set(stgX, 0.166, stgZ);
  group.add(stageTop);
  // 舞台底圈暖金 LED 氛围灯带
  const stageUnder = new THREE.Mesh(new THREE.ShapeGeometry(makeRoundedTriShape(1.16)), matWarmGlow);
  stageUnder.rotation.x = -Math.PI / 2;
  stageUnder.position.set(stgX, 0.014, stgZ);
  group.add(stageUnder);

  // 舞台中央光泽黑色三角钢琴 + 琴凳（对照 jiayuan_all_15！）
  const piano = new THREE.Group();
  piano.position.set(stgX - 0.15, 0.17, stgZ - 0.15);
  piano.rotation.y = 0.55;
  group.add(piano);
  // 经典三角钢琴弧形琴身轮廓
  const pShape = new THREE.Shape();
  pShape.moveTo(-0.78, -0.55);
  pShape.lineTo(0.78, -0.55);
  pShape.lineTo(0.78, 0.25);
  pShape.bezierCurveTo(0.78, 0.95, 0.22, 1.38, -0.22, 1.35);
  pShape.bezierCurveTo(-0.62, 1.32, -0.78, 0.85, -0.78, 0.15);
  pShape.closePath();
  const pBody = new THREE.Mesh(new THREE.ExtrudeGeometry(pShape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), matBlackGloss);
  pBody.rotation.x = Math.PI / 2;
  pBody.position.y = 1.02;
  piano.add(pBody);
  // 微微支起的钢琴大顶盖 + 支撑杆
  const pLid = new THREE.Mesh(new THREE.ExtrudeGeometry(pShape, { depth: 0.03, bevelEnabled: false }), matBlackGloss);
  pLid.rotation.set(Math.PI / 2, 0.34, 0);
  pLid.position.set(-0.08, 1.08, 0);
  piano.add(pLid);
  box(0.025, 0.55, 0.025, matBrass, 0.42, 1.24, 0.12, piano);
  // 88 键象牙白键与黑键 + 谱架
  box(1.36, 0.07, 0.26, matBlackGloss, 0, 0.72, -0.66, piano);
  box(1.26, 0.025, 0.15, matWhite, 0, 0.76, -0.68, piano);
  for (let k = -14; k <= 14; k++) {
    if (k % 7 === 0 || k % 7 === 3) continue;
    box(0.022, 0.02, 0.09, matBlackMatte, k * 0.042, 0.78, -0.64, piano);
  }
  box(0.68, 0.24, 0.025, matBlackGloss, 0, 1.06, -0.45, piano);
  // 三条琴腿 + 踏板架与三枚铜踏板
  for (const [lx, lz] of [[-0.64, -0.42], [0.64, -0.42], [-0.15, 1.05]]) {
    box(0.075, 0.70, 0.075, matBlackGloss, lx, 0.35, lz, piano);
  }
  box(0.28, 0.56, 0.06, matBlackGloss, 0, 0.34, -0.22, piano);
  for (const px of [-0.07, 0, 0.07]) box(0.032, 0.02, 0.10, matBrass, px, 0.08, -0.26, piano);
  // 配套软包钢琴凳
  box(0.76, 0.09, 0.36, matBoothNavy, 0, 0.49, -1.18, piano);
  for (const sx of [-0.33, 0.33]) for (const sz of [-1.04, -1.32]) box(0.045, 0.46, 0.045, matBlackGloss, sx, 0.23, sz, piano);

  // 大厅中心粗大浅灰圆柱（对应 jiayuan_all_15 钢琴后方标志性圆柱！）
  const midCol = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, H, 20), matColumn);
  midCol.position.set(3.2, H * 0.5, -5.2);
  group.add(midCol);

  // 顶部标志性 4 朵「黑边暖杏色圆角三角云朵吊顶」（严格对照 jiayuan_all_15！）
  const clouds = [
    [3.2, -1.5, 1.15, 0.0],
    [-1.2, 3.8, 0.92, 1.8],
    [7.2, -6.2, 0.86, -0.8],
    [7.0, 4.4, 0.88, 2.4],
  ];
  for (const [cx, cz, sc, ry] of clouds) {
    const cg = new THREE.Group();
    cg.position.set(cx, H - 0.42, cz);
    cg.rotation.y = ry;
    group.add(cg);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(makeRoundedTriShape(sc), { depth: 0.24, bevelEnabled: false }), matBlackGloss);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.24;
    const face = new THREE.Mesh(new THREE.ShapeGeometry(makeRoundedTriShape(sc * 0.96)), matCloudCream);
    face.rotation.x = Math.PI / 2;
    face.position.y = -0.005;
    cg.add(rim, face);
  }

  // ---- 7. 餐桌椅、蓝灰弧形卡座、东窗灰蓝方扶手卡座与黑框玻璃隔断（对照 jiayuan_all_14 / 15！）----
  function buildDiningSet(tx, tz, chairs, rotY) {
    const dg = new THREE.Group();
    dg.position.set(tx, 0, tz);
    dg.rotation.y = rotY || 0;
    group.add(dg);
    const tw = chairs === 4 ? 1.25 : 0.88;
    box(tw, 0.045, 0.78, matOakLight, 0, 0.74, 0, dg);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.22, 0.72, 12), matBlackMatte);
    ped.position.y = 0.36;
    dg.add(ped);
    const offs = chairs === 4 ? [[-0.32, -0.52], [0.32, -0.52], [-0.32, 0.52], [0.32, 0.52]] : [[0, -0.52], [0, 0.52]];
    for (const [cx, cz] of offs) {
      box(0.42, 0.05, 0.40, matSofaBlue, cx, 0.44, cz, dg);
      box(0.42, 0.38, 0.05, matSofaBlue, cx, 0.64, cz + (cz > 0 ? 0.18 : -0.18), dg);
      for (const lx of [-0.16, 0.16]) for (const lz of [-0.15, 0.15]) {
        box(0.032, 0.43, 0.032, matOakLight, cx + lx, 0.215, cz + lz, dg);
      }
    }
  }
  // 钢琴大厅散座与左侧浅蓝长卡座（对应 jiayuan_all_15）
  box(0.75, 0.44, 5.2, matSofaBlue, -1.8, 0.22, 1.2);
  box(0.20, 0.58, 5.2, matSofaBlue, -2.1, 0.66, 1.2);
  buildDiningSet(-0.6, 0.0, 4, Math.PI * 0.5);
  buildDiningSet(-0.6, 2.6, 4, Math.PI * 0.5);
  buildDiningSet(0.2, -6.4, 4, 0);
  buildDiningSet(6.6, -6.2, 4, 0);
  buildDiningSet(7.0, 2.2, 2, 0);
  // 绿植矮隔断墙（对应 jiayuan_all_15 中后部绿植矮墙）
  for (const [gx, gz, gw] of [[0.2, -8.2, 4.6], [6.6, -8.2, 4.6], [3.5, 6.2, 5.8]]) {
    box(gw, 0.92, 0.34, matStoneWall, gx, 0.46, gz);
    for (let x = -gw * 0.44; x <= gw * 0.44; x += 0.46) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), matLeaf);
      bush.scale.set(1.15, 0.65, 0.95);
      bush.position.set(gx + x, 1.02, gz);
      group.add(bush);
    }
  }

  // 东侧靠窗灰蓝方扶手布艺卡座区 + 标志性黑框通透玻璃过道隔断（严格对照 jiayuan_all_14！）
  const partX = HW - 5.2;
  box(0.07, 0.08, D - 4.2, matBlackMatte, partX, 1.06, 0);
  box(0.07, 0.08, D - 4.2, matBlackMatte, partX, 0.04, 0);
  box(0.03, 0.98, D - 4.2, matGlass, partX, 0.55, 0);
  for (let pz = -HD + 2.1; pz <= HD - 2.1; pz += 2.2) {
    box(0.07, 1.06, 0.07, matBlackMatte, partX, 0.53, pz);
  }
  for (let bz = -7.6; bz <= 7.6; bz += 2.55) {
    const tx = HW - 2.4;
    box(1.38, 0.045, 0.82, matOakLight, tx, 0.74, bz);
    box(0.08, 0.72, 0.08, matBlackMatte, tx, 0.36, bz);
    // 两侧厚实灰蓝方扶手单人沙发座（对照 jiayuan_all_14）
    for (const sz of [-0.62, 0.62]) {
      for (const sx of [-0.36, 0.36]) {
        box(0.56, 0.08, 0.50, matBoothNavy, tx + sx, 0.42, bz + sz);
        box(0.56, 0.42, 0.08, matBoothNavy, tx + sx, 0.62, bz + sz + (sz > 0 ? 0.22 : -0.22));
        box(0.07, 0.36, 0.50, matBoothNavy, tx + sx - 0.25, 0.58, bz + sz);
        box(0.07, 0.36, 0.50, matBoothNavy, tx + sx + 0.25, 0.58, bz + sz);
        for (const lx of [-0.22, 0.22]) for (const lz of [-0.20, 0.20]) {
          box(0.032, 0.38, 0.032, matOakLight, tx + sx + lx, 0.19, bz + sz + lz);
        }
      }
    }
  }

  // ---- 8. 室内暖光系统（钢琴舞台高光 + 天井柔和天光 + 落地窗卡座暖灯）----
  const lights = [];
  const lightDefs = [
    [3.2, 3.6, -1.6, 2.3],    // 钢琴舞台暖白主光
    [atX, 3.5, atZ, 2.2],     // 中庭玻璃天井天光
    [atX, -1.6, atZ, 1.8],    // 底层玻璃方格餐厅补光
    [HW - 2.6, 3.3, -2.5, 1.6],
    [HW - 2.6, 3.3, 4.5, 1.6],
    [3.5, 3.3, 7.8, 1.5],     // 「家 園」书法墙洗墙光
  ];
  for (const [lx, ly, lz, li] of lightDefs) {
    const pl = new THREE.PointLight('#fff3e0', li, 24, 1.35);
    pl.position.set(lx, ly, lz);
    group.add(pl);
    lights.push(pl);
  }

  // 预设机位（全部 1:1 复刻实景照构图！）
  const spots = {
    piano: {
      name: '钢琴云朵大厅',
      // 对照 jiayuan_all_15：斜望发光三角钢琴舞台、云朵吊顶、青灰砖墙错落壁灯与弧形蓝沙发！
      pos: [RX + 2.8, RY + 1.68, RZ + 5.8],
      yaw: 0.08,
      pitch: -0.02,
    },
    atrium: {
      name: '通高光井中庭',
      // 对照 jiayuan_all_05：立于天井栏杆旁俯瞰发光磨砂玻璃格栅井壁与底层 45° 白方桌！
      pos: [RX - 8.0, RY + 1.75, RZ + 1.3],
      yaw: 0.0,
      pitch: -0.58,
    },
    window: {
      name: '落地窗卡座与「家園」壁',
      // 对照 jiayuan_all_14 + 21：高挑落地窗、灰蓝卡座玻璃隔断与南墙杨辛题「家 園」巨匾！
      pos: [RX + 8.6, RY + 1.68, RZ - 6.2],
      yaw: 2.82,
      pitch: -0.04,
    },
  };

  function setActive(on) { group.visible = !!on; }
  function clampWalk(wx, wz) {
    let cx = clamp(wx, RX - HW + 0.9, RX + HW - 0.9);
    let cz = clamp(wz, RZ - HD + 0.9, RZ + HD - 0.9);
    // 防止走进通高天井洞口掉下去
    const lx = cx - RX, lz = cz - RZ;
    if (lx > AX0 - 0.55 && lx < AX1 + 0.55 && lz > AZ0 - 0.55 && lz < AZ1 + 0.55) {
      const dE = Math.abs(lx - (AX1 + 0.55)), dS = Math.abs(lz - (AZ1 + 0.55));
      if (dE < dS) cx = RX + AX1 + 0.55;
      else cz = RZ + AZ1 + 0.55;
    }
    return [cx, cz];
  }
  function updateLights(nightFactor) {
    const boost = lerp(1.0, 1.38, nightFactor);
    for (let i = 0; i < lights.length; i++) lights[i].intensity = lightDefs[i][3] * boost;
  }

  return { group, setActive, spots, floorY: RY, clampWalk, updateLights };
}

// ---------------------------------------------------------------------------
// 3. 北京大学燕园四人间上床下桌宿舍内景（严格对照 news.pku.edu.cn 公寓焕新计划 dorm1_all_03 / 04 实景照 1:1 复刻：
//    - 哑光炭黑方钢架 + 暖原木色上床下桌（左右对称两套双联床位，共 4 床）
//    - 护栏暖原木板激光印刻「北京大学」与北大校徽 + 中央四步抽屉储物步梯（每级双条亮绿防滑条！）
//    - 原木大衣柜 + 透气百叶书桌柜 + 黑钢桌面书架格 + 黑色网面靠背椅
//    - 桌上标志性海军蓝数码迷彩北大迎新卧具包、笔记本电脑、台灯与小绿植 + 上铺柔软被褥枕头
//    - 北墙暖原木入户门与配电箱 + 南墙三扇宽窗、灰纱窗帘、白色暖气片与窗外实时燕园四季天光！）
// ---------------------------------------------------------------------------
function makeDormInterior() {
  const group = new THREE.Group();
  group.name = 'dormInterior';
  group.visible = false;

  // 落位于南区 43 号楼宿舍片区高楼层，南窗 (+Z) 敞开透见真实燕园天光与树影
  const RX = -125.0, RY = 22.0, RZ = 780.0;
  const W = 3.92, D = 6.24, H = 3.16; // 真实燕园四人间标准尺度 (3.92m × 6.24m × 3.16m)
  const HW = W * 0.5, HD = D * 0.5;
  group.position.set(RX, RY, RZ);

  // ---- 1. 实景程序化纹理 ----
  // (a) 暖白 600×600 亮面地砖（对照 dorm1_all_03 / 04）
  const tileFloorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f2efe8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(180,174,162,0.42)';
    g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      const p = (i / 4) * w;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, true);
  tileFloorTex.repeat.set(2, 3);

  // (b) 暖原木护栏板（激光刻白「北京大学」与圆形北大校徽，严格对照 dorm1_all_04！）
  const pkuRailTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#d39f66';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) {
      g.fillStyle = y % 10 === 0 ? 'rgba(255,236,205,0.08)' : 'rgba(110,68,28,0.07)';
      g.fillRect(0, y, w, 2);
    }
    // 圆形北大校徽白线雕刻轮廓 + 「北京大学」
    g.strokeStyle = 'rgba(255,250,240,0.82)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(146, h * 0.5, 24, 0, TAU); g.stroke();
    g.beginPath(); g.arc(146, h * 0.5, 16, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(255,250,240,0.88)';
    g.font = 'bold 42px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
    g.textBaseline = 'middle';
    g.fillText('北京大学', 190, h * 0.53);
  }, false);

  // (c) 暖原木衣柜/桌板木纹纹理
  const oakWoodTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#cf995e';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      g.fillStyle = x % 8 === 0 ? 'rgba(255,232,196,0.08)' : 'rgba(105,62,24,0.07)';
      g.fillRect(x, 0, 2, h);
    }
  }, true);

  // (d) 标志性海军蓝数码迷彩「北京大学」迎新卧具包纹理（对照 dorm1_all_03 / 04！）
  const camoBagTex = canvasTex(256, 160, (g, w, h) => {
    const cols = ['#1a2940', '#2b405c', '#4a6482', '#90a6be', '#121d2e'];
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = cols[((x * 3 + y * 7 + ((x ^ y) >> 2)) & 31) % cols.length];
        g.fillRect(x, y, 8, 8);
      }
    }
    // 白色圆形校徽与「北京大学」字样
    g.strokeStyle = '#f2f6fa'; g.lineWidth = 3;
    g.beginPath(); g.arc(w * 0.5, h * 0.40, 24, 0, TAU); g.stroke();
    g.fillStyle = '#f2f6fa';
    g.textAlign = 'center';
    g.font = 'bold 26px "STKaiti","KaiTi",serif';
    g.fillText('北京大学', w * 0.5, h * 0.78);
  }, false);

  // ---- 2. 材质库 ----
  const matTile = new THREE.MeshStandardMaterial({ map: tileFloorTex, roughness: 0.22, metalness: 0.04 });
  const matWall = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.88 });
  const matSteel = new THREE.MeshStandardMaterial({ color: '#272a2e', roughness: 0.44, metalness: 0.42 });
  const matOak = new THREE.MeshStandardMaterial({ map: oakWoodTex, roughness: 0.46, metalness: 0.04 });
  const matDoorOak = new THREE.MeshStandardMaterial({ color: '#b4804a', roughness: 0.50 });
  const matPkuRail = new THREE.MeshStandardMaterial({ map: pkuRailTex, roughness: 0.46 });
  const matGreenStrip = new THREE.MeshStandardMaterial({ color: '#38c864', roughness: 0.45, emissive: '#145828', emissiveIntensity: 0.35 });
  const matMeshChair = new THREE.MeshStandardMaterial({ color: '#1f2226', roughness: 0.66 });
  const matCamo = new THREE.MeshStandardMaterial({ map: camoBagTex, roughness: 0.82 });
  const matLed = new THREE.MeshBasicMaterial({ color: '#fffcf4' });
  const matWhite = new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.62 });
  const matCurtain = new THREE.MeshStandardMaterial({ color: '#7a7e84', roughness: 0.90 });
  const matGlass = new THREE.MeshStandardMaterial({ color: '#d0e2ee', roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.16, depthWrite: false });
  const matMetal = new THREE.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.32, metalness: 0.72 });
  const matLampGlow = new THREE.MeshBasicMaterial({ color: '#ffefc8' });
  const matScreen = new THREE.MeshBasicMaterial({ color: '#d8e8f6' });
  const matLeaf = new THREE.MeshStandardMaterial({ color: '#367438', roughness: 0.74 });
  const quiltMats = [
    new THREE.MeshStandardMaterial({ color: '#8ea8c2', roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: '#c8b89e', roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: '#8da896', roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: '#b8a8b2', roughness: 0.88 }),
  ];

  const box = (w, h, d, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    (parent || group).add(m);
    return m;
  };

  // ---- 3. 房间围护：地面、白墙、吊顶双条灯、北墙原木入户门与配电箱、南墙宽窗与暖气片 ----
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), matTile);
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  group.add(fl);
  box(W + 0.3, 0.16, D + 0.3, matWall, 0, H + 0.08, 0);
  box(0.18, H, D + 0.3, matWall, -HW - 0.09, H * 0.5, 0);
  box(0.18, H, D + 0.3, matWall, HW + 0.09, H * 0.5, 0);
  // 走廊中轴两盏条形吸顶白灯 + 中间圆形烟感器（对照 dorm1_all_03！）
  box(0.08, 0.04, 1.15, matLed, 0, H - 0.02, -1.45);
  box(0.08, 0.04, 1.15, matLed, 0, H - 0.02, 1.45);
  const smokeDet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), matWhite);
  smokeDet.position.set(0, H - 0.02, 0);
  group.add(smokeDet);

  // 北墙 (z = -HD)：暖原木入户门 + 黑色执手锁 + 左上角配电箱 + 门顶灯控盒（对照 dorm1_all_03！）
  box(W + 0.3, H, 0.18, matWall, 0, H * 0.5, -HD - 0.09);
  box(1.04, 2.20, 0.05, matDoorOak, 0, 1.10, -HD + 0.02); // 门框
  box(0.92, 2.12, 0.06, matOak, 0, 1.06, -HD + 0.03);     // 原木门扇
  box(0.05, 0.18, 0.04, matSteel, 0.36, 1.02, -HD + 0.07);
  box(0.13, 0.028, 0.04, matSteel, 0.31, 1.02, -HD + 0.09); // 黑色执手
  box(0.32, 0.34, 0.10, matWhite, -0.78, 2.18, -HD + 0.06); // 配电箱
  box(0.16, 0.12, 0.04, matWhite, 0.0, 2.34, -HD + 0.03);   // 门顶白盒
  box(0.10, 0.10, 0.02, matWhite, 0.72, 1.32, -HD + 0.02);  // 开关面板

  // 南墙 (z = +HD)：宽大三联宿舍窗（外透真实燕园天光）+ 两侧灰布窗帘 + 经典白色铸铁暖气片
  box(W, 0.96, 0.22, matWall, 0, 0.48, HD + 0.11);
  box(W, 0.52, 0.22, matWall, 0, H - 0.26, HD + 0.11);
  box(0.68, H, 0.22, matWall, -HW + 0.34, H * 0.5, HD + 0.11);
  box(0.68, H, 0.22, matWall, HW - 0.34, H * 0.5, HD + 0.11);
  const winW = W - 1.36, winH = H - 1.48;
  box(winW, 0.06, 0.10, matWhite, 0, 0.96, HD + 0.02);
  box(winW, 0.06, 0.10, matWhite, 0, H - 0.52, HD + 0.02);
  for (const wx of [-winW * 0.5, -winW * 0.17, winW * 0.17, winW * 0.5]) {
    box(0.055, winH, 0.09, matWhite, wx, 0.96 + winH * 0.5, HD + 0.02);
  }
  box(winW, winH, 0.02, matGlass, 0, 0.96 + winH * 0.5, HD + 0.02);
  // 窗帘杆与两侧深灰褶皱窗帘（对照 dorm1_all_04 左侧窗口）
  box(winW + 0.45, 0.025, 0.025, matMetal, 0, H - 0.42, HD - 0.08);
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 8), matCurtain);
      cy.position.set(sx * (winW * 0.5 + 0.04 - k * 0.075), 1.56, HD - 0.08);
      group.add(cy);
    }
  }
  // 窗下白色多片暖气片
  for (let rx = -0.68; rx <= 0.68; rx += 0.085) {
    box(0.045, 0.62, 0.11, matWhite, rx, 0.44, HD - 0.08);
  }
  box(1.48, 0.04, 0.06, matWhite, 0, 0.72, HD - 0.08);
  box(1.48, 0.04, 0.06, matWhite, 0, 0.16, HD - 0.08);

  // ---- 4. 左右对称两套「北大焕新计划」黑钢原木双联上床下桌（1:1 复刻 dorm1_all_03 / 04！）----
  // 单床宽 2.02m × 深 0.94m，中间夹 0.56m 储物踏步梯 → 单侧总长 4.60m (z ∈ [-2.30, +2.30])
  function buildTwinLoftUnit(sideSign, quiltStartIdx) {
    // sideSign = -1 (西墙，朝向 +X) 或 +1 (东墙，朝向 -X)
    const ug = new THREE.Group();
    ug.position.set(sideSign * (HW - 0.47), 0, -0.05);
    ug.rotation.y = sideSign < 0 ? 0 : Math.PI; // 局部 +X 为朝向走廊正面，-X 为靠墙面
    group.add(ug);

    const bedL = 2.02, stairW = 0.56, dep = 0.94, bedY = 1.74;
    const hDep = dep * 0.5;

    // (a) 中央四步抽屉储物步梯（z ∈ [-0.28, +0.28]，每级顶面带标志性双条亮绿防滑条！）
    box(dep, 1.72, 0.04, matSteel, 0, 0.86, -stairW * 0.5, ug);
    box(dep, 1.72, 0.04, matSteel, 0, 0.86, stairW * 0.5, ug);
    box(0.04, 1.72, stairW, matSteel, -hDep + 0.02, 0.86, 0, ug);
    for (let st = 0; st < 4; st++) {
      const sh = 0.36;
      const sy = st * sh;
      const stepD = dep - st * 0.18;
      const sx = -hDep + stepD * 0.5;
      // 黑钢梯箱 + 原木抽屉正面 + 黑色拉手槽
      box(stepD, sh - 0.015, stairW - 0.05, matSteel, sx, sy + sh * 0.5, 0, ug);
      box(0.025, sh - 0.06, stairW - 0.09, matOak, sx + stepD * 0.5 + 0.008, sy + sh * 0.5, 0, ug);
      box(0.03, 0.028, 0.16, matSteel, sx + stepD * 0.5 + 0.016, sy + 0.06, 0, ug);
      // 标志性每级踏面双条亮绿色荧光防滑条（对照 dorm1_all_03 / 04！）
      const treadX = sx + stepD * 0.5 - 0.09;
      box(0.028, 0.012, stairW - 0.12, matGreenStrip, treadX + 0.035, sy + sh + 0.006, 0, ug);
      box(0.028, 0.012, stairW - 0.12, matGreenStrip, treadX - 0.025, sy + sh + 0.006, 0, ug);
    }

    // (b) 南北两张上床下桌（dir = -1 靠门侧，dir = +1 靠窗侧）
    for (let bi = 0; bi < 2; bi++) {
      const dir = bi === 0 ? -1 : 1;
      const bCenterZ = dir * (stairW * 0.5 + bedL * 0.5);
      const bg = new THREE.Group();
      bg.position.set(0, 0, bCenterZ);
      ug.add(bg);

      const hL = bedL * 0.5;
      // 四根哑光炭黑钢立柱 (高 2.18m)
      for (const lx of [-hDep + 0.025, hDep - 0.025]) for (const lz of [-hL + 0.025, hL - 0.025]) {
        box(0.05, 2.18, 0.05, matSteel, lx, 1.09, lz, bg);
      }
      // 双道加强钢床梁 + 床板底托
      box(0.055, 0.12, bedL, matSteel, hDep - 0.025, bedY, 0, bg);
      box(0.055, 0.12, bedL, matSteel, -hDep + 0.025, bedY, 0, bg);
      box(dep, 0.12, 0.055, matSteel, 0, bedY, -hL + 0.025, bg);
      box(dep, 0.12, 0.055, matSteel, 0, bedY, hL - 0.025, bg);
      box(dep - 0.08, 0.04, bedL - 0.08, matSteel, 0, bedY - 0.03, 0, bg);

      // 上铺安全护栏（正面留靠梯口登床缺口 + 中段暖原木激光刻「北京大学」护栏板！）
      const railTopY = bedY + 0.36;
      const railStartZ = -dir * (hL - 0.52); // 靠梯一侧留 0.52m 上下口
      const railEndZ = dir * hL;
      const railMidZ = (railStartZ + railEndZ) * 0.5;
      const railLen = Math.abs(railEndZ - railStartZ);
      box(0.03, 0.03, railLen, matSteel, hDep - 0.025, railTopY, railMidZ, bg);
      box(0.03, 0.03, railLen, matSteel, hDep - 0.025, bedY + 0.19, railMidZ, bg);
      box(0.03, 0.34, 0.03, matSteel, hDep - 0.025, bedY + 0.19, railStartZ, bg);
      // 标志性暖原木「北京大学」校徽铭牌护栏板（对照 dorm1_all_04！）
      box(0.036, 0.24, 1.18, matPkuRail, hDep - 0.02, bedY + 0.19, dir * 0.18, bg);
      // 两侧端头护栏
      for (const ez of [-hL + 0.025, hL - 0.025]) {
        box(dep, 0.03, 0.03, matSteel, 0, railTopY, ez, bg);
        box(dep - 0.12, 0.22, 0.03, matOak, 0, bedY + 0.18, ez, bg);
      }

      // 上铺床垫、折叠被褥与枕头（温馨真实学院生活感）
      const qMat = quiltMats[(quiltStartIdx + bi) % quiltMats.length];
      box(dep - 0.12, 0.11, bedL - 0.12, matWhite, 0, bedY + 0.055, 0, bg); // 床垫
      box(dep - 0.16, 0.12, 1.28, qMat, 0, bedY + 0.14, -dir * 0.18, bg);   // 被子
      box(0.56, 0.12, 0.36, matWhite, 0, bedY + 0.15, dir * 0.68, bg);      // 枕头

      // 下铺核心结构：靠梯侧原木通顶大衣柜 (宽 0.62m) + 外侧原木书桌与黑钢 3×2 书架格 (宽 1.32m)
      const wardZ = -dir * (hL - 0.34);
      box(dep - 0.10, 1.66, 0.62, matSteel, -0.02, 0.83, wardZ, bg);
      box(0.03, 1.60, 0.58, matOak, hDep - 0.06, 0.83, wardZ, bg);          // 原木大衣柜门
      box(0.035, 0.28, 0.024, matSteel, hDep - 0.04, 0.92, wardZ - dir * 0.21, bg); // 竖条黑拉手
      box(0.035, 0.035, 0.055, matWhite, hDep - 0.04, 1.54, wardZ - dir * 0.20, bg); // 床位号白牌

      // 书桌台面 (宽 1.30m × 深 0.72m，高 0.76m) + 外侧双开门透气储物桌柜
      const deskZ = dir * (hL - 0.69);
      box(0.74, 0.04, 1.32, matOak, -0.08, 0.76, deskZ, bg);
      const cabZ = dir * (hL - 0.31);
      box(0.68, 0.72, 0.56, matSteel, -0.10, 0.36, cabZ, bg);
      box(0.03, 0.66, 0.26, matOak, 0.25, 0.36, cabZ - 0.14, bg);
      box(0.03, 0.66, 0.26, matOak, 0.25, 0.36, cabZ + 0.14, bg);
      // 桌上方深炭黑 3×2 开放书架格（对照 dorm1_all_04！）
      const shZ = deskZ;
      box(0.32, 0.88, 1.30, matSteel, -hDep + 0.18, 1.24, shZ, bg);
      // 隔板挖空视觉感（前侧浅分隔横板与竖板）
      box(0.34, 0.03, 1.30, matSteel, -hDep + 0.18, 1.22, shZ, bg);
      box(0.34, 0.86, 0.03, matSteel, -hDep + 0.18, 1.24, shZ - 0.20, bg);
      box(0.34, 0.86, 0.03, matSteel, -hDep + 0.18, 1.24, shZ + 0.24, bg);

      // 黑色网面靠背学习椅（对照 dorm1_all_03 / 04！）
      const chZ = deskZ - dir * 0.24;
      const ch = new THREE.Group();
      ch.position.set(0.36, 0, chZ);
      ch.rotation.y = (bi === 0 ? 0.18 : -0.15);
      bg.add(ch);
      box(0.42, 0.045, 0.42, matMeshChair, 0, 0.44, 0, ch);
      box(0.04, 0.42, 0.40, matMeshChair, 0.20, 0.66, 0, ch);
      for (const lx of [-0.18, 0.18]) for (const lz of [-0.18, 0.18]) {
        box(0.028, 0.44, 0.028, matSteel, lx, 0.22, lz, ch);
      }

      // 桌面实景细节：靠窗两张桌放标志性「海军蓝数码迷彩北大卧具包」（dorm1_all_03），靠门两张桌放笔记本电脑/台灯/书本！
      if (bi === 1) {
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.68), matCamo);
        bag.position.set(-0.04, 0.97, deskZ + dir * 0.12);
        bag.rotation.y = dir * 0.10;
        bg.add(bag);
        // 桌上角落小绿植（对照 dorm1_all_04）
        const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 8), matWhite);
        pt.position.set(-0.18, 0.83, deskZ - dir * 0.48);
        const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), matLeaf);
        lf.position.set(-0.18, 0.92, deskZ - dir * 0.48);
        bg.add(pt, lf);
      } else {
        // 打开的银色笔记本电脑 + 暖光小台灯 + 教材书摞
        box(0.24, 0.014, 0.34, matMetal, -0.02, 0.788, deskZ - dir * 0.18, bg);
        const scr = box(0.012, 0.22, 0.34, matMetal, -0.14, 0.89, deskZ - dir * 0.18, bg);
        scr.rotation.z = 0.18;
        const scrF = box(0.008, 0.19, 0.31, matScreen, -0.132, 0.89, deskZ - dir * 0.18, bg);
        scrF.rotation.z = 0.18;
        // 桌面台灯
        box(0.11, 0.02, 0.11, matWhite, -0.22, 0.79, deskZ + dir * 0.38, bg);
        box(0.02, 0.34, 0.02, matWhite, -0.24, 0.96, deskZ + dir * 0.38, bg);
        box(0.16, 0.03, 0.08, matLampGlow, -0.17, 1.12, deskZ + dir * 0.38, bg);
        // 教材叠放
        box(0.20, 0.03, 0.27, quiltMats[0], -0.16, 0.80, deskZ + dir * 0.12, bg);
        box(0.19, 0.028, 0.25, quiltMats[2], -0.15, 0.83, deskZ + dir * 0.11, bg);
      }
    }
  }

  buildTwinLoftUnit(-1, 0); // 西侧 1/2 号床
  buildTwinLoftUnit(1, 2);  // 东侧 3/4 号床

  // ---- 5. 室内柔和暖白照明 ----
  const lights = [];
  const lightDefs = [
    [0, 2.85, -1.4, 1.85],
    [0, 2.85, 1.4, 1.95],
  ];
  for (const [lx, ly, lz, li] of lightDefs) {
    const pl = new THREE.PointLight('#fff6e8', li, 12, 1.35);
    pl.position.set(lx, ly, lz);
    group.add(pl);
    lights.push(pl);
  }

  // 预设机位（1:1 复刻 dorm1_all_03 寝室全景 & dorm1_all_04 上床下桌正视！）
  const spots = {
    corridor: {
      name: '寝室全景（靠窗望门）',
      pos: [RX + 0.0, RY + 1.48, RZ + 2.86],
      yaw: 0.0,
      pitch: -0.02,
    },
    bunk: {
      name: '上床下桌与储物步梯',
      pos: [RX + 1.15, RY + 1.42, RZ - 0.05],
      yaw: Math.PI * 0.5,
      pitch: -0.02,
    },
  };

  function setActive(on) { group.visible = !!on; }
  function clampWalk(wx, wz) {
    return [
      clamp(wx, RX - 0.82, RX + 0.82),
      clamp(wz, RZ - HD + 0.55, RZ + HD - 0.55),
    ];
  }
  function updateLights(nightFactor) {
    const boost = lerp(1.0, 1.35, nightFactor);
    for (let i = 0; i < lights.length; i++) lights[i].intensity = lightDefs[i][3] * boost;
  }

  return { group, setActive, spots, floorY: RY, clampWalk, updateLights };
}
