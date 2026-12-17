// ===== 06_build_cn.js =====
// ---------------------------------------------------------------------------
// 06 燕园中式与燕京复古建筑引擎：台基、红柱、青砖墙、彩画额枋、举折飞檐屋面、高清匾额
// ---------------------------------------------------------------------------
function _makeEraBucket() {
  return {
    arch: new MB(),    // 传统砖木墙体、柱廊、彩画
    roof: new MB(),    // 琉璃瓦 / 青灰筒瓦举折屋面
    stone: new MB(),   // 汉白玉台基、石狮、华表、石舫、石鱼、桥栏
    modern: new MB(),  // 现代石材/砖墙/混凝土建筑
    glass: new MB(),   // 玻璃幕墙与采光天窗
    glow: new MB(),    // 夜间自习灯火、灯笼、博雅塔泛光
    plaques: [],       // 独立高清 Canvas 牌匾网格
  };
}
const ERA_DATA = {
  shared: _makeEraBucket(), // 跨年代常驻历史与老建筑（未名湖、西门、办公楼、一教、1975 图书馆西楼、燕南园、老宿舍、老食堂等）
  modern: _makeEraBucket(), // 1998 年后落成的今日燕园建筑（图书馆东楼、百讲、校史馆、家园、邱德拔、理教、二教、新院楼、南一门等）
  era90s: _makeEraBucket(), // 1990 年代老燕园怀旧建筑（大饭厅/老大讲堂、老三角地、博实商店、老学二/康博斯、老小南门等）
};
let G = ERA_DATA.shared;
let PLAQUES = ERA_DATA.shared.plaques;
function setBuildEra(key) {
  const b = ERA_DATA[key] || ERA_DATA.shared;
  G = b;
  PLAQUES = b.plaques;
}
const WALK = { walls: [], decks: [] };

function tileTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const band = (x % 24) / 24;
      let b = 0.56 + 0.44 * Math.pow(Math.sin(Math.PI * band), 0.72);
      const row = (y % 28) / 28;
      if (row < 0.09) b *= 0.68;
      b *= 0.92 + 0.08 * hash2(x * 3 + 1, y * 5 + 7);
      const v = Math.round(255 * sat(b)), i = (y * w + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}

function brickTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const row = Math.floor(y / 16);
      const ry = (y % 16) / 16;
      const rx = ((x + (row % 2) * 20) % 40) / 40;
      let b = 0.90 + 0.10 * hash2(Math.floor((x + (row % 2) * 20) / 40), row);
      if (ry < 0.12 || rx < 0.06) b *= 0.76; // 砖缝
      b *= 0.94 + 0.06 * fbm(x * 0.06, y * 0.06, 3);
      const v = Math.round(255 * sat(b)), i = (y * w + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}

function modernTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = (x % 32) / 32, sy = (y % 32) / 32;
      let b = 0.92 + 0.08 * fbm(x * 0.05, y * 0.05, 3);
      if (sx < 0.04 || sy < 0.04) b *= 0.84;
      const v = Math.round(255 * sat(b)), i = (y * w + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}

// 高清中文匾额（支持雕金回纹宽框、深蓝底金字、以及西校门标志性向前微倾角）
function addPlaque(text, x, y, z, rotY, w, h, style) {
  const tex = canvasTex(512, 192, (g, cw, ch) => {
    const bg = (style && style.bg) || '#6e1612';
    const border = (style && style.border) || '#e2be62';
    const fg = (style && style.fg) || '#f8df8c';
    g.fillStyle = bg;
    g.fillRect(0, 0, cw, ch);
    if (style && style.ornateFrame) {
      // 西校门标志性宽雕金编织回纹木框
      g.strokeStyle = '#9c6e22'; g.lineWidth = 28; g.strokeRect(14, 14, cw - 28, ch - 28);
      g.strokeStyle = '#dfb04a'; g.lineWidth = 5; g.strokeRect(4, 4, cw - 8, ch - 8);
      g.strokeStyle = '#dfb04a'; g.lineWidth = 4; g.strokeRect(27, 27, cw - 54, ch - 54);
      g.strokeStyle = '#f2cc6c'; g.lineWidth = 2;
      for (let i = 16; i < cw - 16; i += 14) {
        g.beginPath(); g.moveTo(i, 6); g.lineTo(i + 10, 24); g.stroke();
        g.beginPath(); g.moveTo(i, ch - 24); g.lineTo(i + 10, ch - 6); g.stroke();
      }
      for (let j = 16; j < ch - 16; j += 14) {
        g.beginPath(); g.moveTo(6, j); g.lineTo(24, j + 10); g.stroke();
        g.beginPath(); g.moveTo(cw - 24, j); g.lineTo(cw - 6, j + 10); g.stroke();
      }
    } else {
      g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(10, 10, cw - 20, ch - 20);
      g.lineWidth = 3; g.strokeRect(22, 22, cw - 44, ch - 44);
    }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const fs = text.length <= 3 ? 96 : text.length <= 5 ? 86 : 60;
    g.font = `italic bold ${fs}px "STKaiti","KaiTi","Kaiti SC","Noto Serif CJK SC","SimSun",serif`;
    g.shadowColor = 'rgba(0,0,0,0.65)';
    g.shadowBlur = 7;
    g.fillText(text, cw / 2, ch / 2 + 4);
  }, false);
  const mat = withClip(new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.42, metalness: 0.24,
  }), 0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.order = 'YXZ';
  mesh.rotation.y = rotY;
  if (style && style.tiltX) mesh.rotation.x = style.tiltX;
  mesh.castShadow = true;
  PLAQUES.push(mesh);
}

// 独立高清纹理装饰面板（用于西校门苏式彩画横梁、朱漆铜钉大门、红漆菱格槛窗）
function addDecorPanel(tex, x, y, z, rotY, w, h, d) {
  const mat = withClip(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.08 }), 0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d || 0.14), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true; mesh.receiveShadow = true;
  PLAQUES.push(mesh);
}

const _under = C('#4c2618');
const _fascia = C('#1c5848');
const _beamGold = C('#d4aa4c');
const _red = C(COL.red);
const _redDark = C(COL.redDark);
const _stone = C(COL.stone);
const _gold = C(COL.gold);
const _warmGlow = C('#ffcf78');
const _coolGlow = C('#ffe5ad');

// 举折飞檐屋面：type 'x'歇山 / 'w'庑殿 / 'y'悬山 / 'z'四角攒尖
function roofGeo(R, o) {
  const A = o.w / 2 + (o.ov || 1.1), B = o.d / 2 + (o.ov || 1.1);
  const h = o.h, y = o.y, up = o.up === undefined ? 0.72 : o.up;
  const tMax = o.tMax || 1, type = o.type || 'x';
  const col = typeof o.c === 'string' ? C(COL[o.c] || o.c) : o.c;
  const ridgeC = mulC(col, 0.56);
  let Rm = 0, tG = 1, Rg = 0;
  if (type === 'w') Rm = Math.max(A - B * 0.88, A * 0.22);
  else if (type === 'x') { tG = 0.52; Rg = Math.max(A - B * 0.45, A * 0.30); Rm = Rg * 0.84; }
  else if (type === 'y') Rm = A;
  const prof = (t) => h * (0.28 * t + 0.72 * t * t);
  const xExt = (t) => (t <= tG ? lerp(A, tG < 1 ? Rg : Rm, t / tG) : lerp(Rg, Rm, (t - tG) / (1 - tG)));
  const lift = (u, t) => up * Math.pow(Math.abs(u), 3) * Math.pow(1 - t, 2.2);
  const NU = 10, NV = 5, ts = 1 / 2.8;
  const put = (out, x, yy, z, c, sh, tu, tv) => {
    out[0] = x; out[1] = yy; out[2] = z; out[3] = c[0] * sh; out[4] = c[1] * sh; out[5] = c[2] * sh; out[6] = tu; out[7] = tv;
  };
  for (const s of [1, -1]) {
    R.grid(NU, NV, (u01, t01, out) => {
      const u = u01 * 2 - 1, t = t01 * tMax;
      put(out, u * xExt(t), y + prof(t) + lift(u, t), s * B * (1 - t), col, 0.82 + 0.18 * t01, u * A * ts, t * 3);
    }, [0, 1, s * 0.4]);
    R.grid(NU, 1, (u01, t01, out) => {
      const u = u01 * 2 - 1;
      put(out, u * A, y + lift(u, 0) - t01 * 0.28, s * B, _fascia, 1, 0, 0);
    }, [0, 0, s]);
    R.grid(NU, 2, (u01, t01, out) => {
      const u = u01 * 2 - 1, t = t01 * 0.35 * tMax;
      put(out, u * xExt(t), y + prof(t) + lift(u, t) - 0.28, s * B * (1 - t), _under, 1, 0, 0);
    }, [0, -1, -s * 0.4]);
  }
  if (type !== 'y') {
    const tt = Math.min(tMax, tG);
    for (const s of [1, -1]) {
      R.grid(NU, NV, (u01, t01, out) => {
        const u = u01 * 2 - 1, t = t01 * tt;
        put(out, s * xExt(t), y + prof(t) + lift(u, t), u * B * (1 - t), col, 0.82 + 0.18 * t01, u * B * ts, t * 3);
      }, [s * 0.4, 1, 0]);
      R.grid(NU, 1, (u01, t01, out) => {
        const u = u01 * 2 - 1;
        put(out, s * A, y + lift(u, 0) - t01 * 0.28, u * B, _fascia, 1, 0, 0);
      }, [s, 0, 0]);
      R.grid(NU, 2, (u01, t01, out) => {
        const u = u01 * 2 - 1, t = t01 * 0.35 * tt;
        put(out, s * xExt(t), y + prof(t) + lift(u, t) - 0.28, u * B * (1 - t), _under, 1, 0, 0);
      }, [-s * 0.4, -1, 0]);
      for (const sz of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 6; i++) { const t = (i / 6) * tt; pts.push([s * xExt(t), y + prof(t) + lift(1, t) + 0.08, sz * B * (1 - t)]); }
        R.tube(pts, 0.15, 5, ridgeC);
      }
    }
  } else {
    const gcol = C(COL.brick);
    for (const s of [1, -1]) {
      R.grid(1, 4, (u01, t01, out) => {
        const u = u01 * 2 - 1, t = t01;
        put(out, s * (A - (o.ov || 1.1) * 0.45), y + prof(t) - 0.02, u * B * (1 - t), gcol, 1, 0, 0);
      }, [s, 0, 0]);
    }
  }
  if (type === 'x' && tMax > tG) {
    const sh = C('#842c20');
    for (const s of [1, -1]) {
      R.grid(1, 3, (u01, t01, out) => {
        const u = u01 * 2 - 1, t = lerp(tG, 1, t01);
        put(out, s * xExt(t), y + prof(t) + lift(1, t), u * B * (1 - t), sh, 1, 0, 0);
      }, [s, 0, 0]);
      R.box(s * (Rg + 0.04), y + prof(tG) + lift(1, tG) + 0.1, 0, 0.3, 0.32, B * (1 - tG) * 2 + 0.16, ridgeC);
    }
  }
  if (tMax >= 1) {
    if (Rm > 0.3) {
      R.box(0, y + h + 0.14, 0, Rm * 2 + 0.4, 0.44, 0.36, ridgeC);
      for (const s of [1, -1]) {
        R.box(s * (Rm + 0.04), y + h + 0.46, 0, 0.44, 0.78, 0.38, ridgeC);
      }
    } else {
      R.cyl(0, y + h - 0.15, 0, 0.48, 0.32, 0.52, 8, ridgeC);
      R.cyl(0, y + h + 0.37, 0, 0.28, 0.04, 0.85, 8, _gold);
    }
  }
}

// 八角攒尖亭屋面（用于钟亭、湖心亭、园林亭）
function octRoof(R, y, rad, h, col) {
  const c = typeof col === 'string' ? C(COL[col] || col) : col;
  const ridge = mulC(c, 0.56);
  const segs = 8;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const am = (a0 + a1) / 2;
    R.grid(2, 5, (u, t, out) => {
      const r = rad * (1 - t);
      const ang = lerp(a0, a1, u);
      const lift = 0.55 * Math.pow(Math.abs(u * 2 - 1), 2.4) * Math.pow(1 - t, 2.2);
      const yy = y + h * (0.26 * t + 0.74 * t * t) + lift;
      const sh = 0.82 + 0.18 * t;
      out[0] = Math.cos(ang) * r; out[1] = yy; out[2] = Math.sin(ang) * r;
      out[3] = c[0] * sh; out[4] = c[1] * sh; out[5] = c[2] * sh;
      out[6] = u * 2; out[7] = t * 3;
    }, [Math.cos(am) * 0.5, 1, Math.sin(am) * 0.5]);
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5, r = rad * (1 - t);
      pts.push([Math.cos(a0) * r, y + h * (0.26 * t + 0.74 * t * t) + 0.55 * Math.pow(1 - t, 2.2) + 0.08, Math.sin(a0) * r]);
    }
    R.tube(pts, 0.12, 5, ridge);
  }
  R.cyl(0, y + h - 0.1, 0, 0.42, 0.25, 0.45, 8, ridge);
  R.cyl(0, y + h + 0.35, 0, 0.22, 0.04, 0.9, 8, _gold);
}

// 通用燕园中式殿宇/斋舍（办公楼配殿、临湖轩、静园六院、德才均备斋、南北阁、镜春/朗润古院）
function cnHall(o) {
  const x = o.x, z = o.z, rot = o.rot || 0;
  const w = o.w || 22, d = o.d || 11, h = o.h || 5.2;
  const baseH = o.baseH === undefined ? 0.9 : o.baseH;
  const y0 = o.y !== undefined ? o.y : terrainH(x, z);
  const roofCol = o.roof || 'greyRoof';
  const wallCol = C(COL[o.wall || 'brick'] || o.wall || COL.brick);
  const colCol = C(COL[o.pillar || 'red'] || COL.red);
  const floors = o.floors || 1;
  const doubleEave = !!o.doubleEave;

  const A = G.arch, R = G.roof, S = G.stone, GL = G.glow;
  for (const b of [A, R, S, GL]) b.push().translate(x, y0, z).rotY(rot);

  // 台基（下伸 1.8m 嵌入地形防浮空）
  S.box(0, baseH / 2 - 0.9, 0, w + 2.4, baseH + 1.8, d + 2.4, _stone);
  // 前阶梯
  if (o.stairs !== false) {
    const sw = Math.min(w * 0.32, 6.2);
    for (let s = 0; s < 3; s++) {
      S.box(0, baseH * (1 - (s + 0.5) / 3), d / 2 + 1.2 + s * 0.48, sw, baseH * 0.36, 0.52, _stone);
    }
  }

  const totalH = h * floors;
  const iy = baseH;
  // 墙体核心（略收进柱廊内侧）
  A.box(0, iy + totalH / 2, 0, w - 1.1, totalH, d - 1.3, wallCol);

  // 檐柱（前后两排红柱）
  const nx = Math.max(3, Math.round(w / 4.2));
  for (let i = 0; i <= nx; i++) {
    const px = -w / 2 + (i / nx) * w;
    A.cyl(px, iy, d / 2 - 0.15, 0.24, 0.22, totalH, 8, colCol);
    A.cyl(px, iy, -d / 2 + 0.15, 0.24, 0.22, totalH, 8, colCol);
    S.cyl(px, iy, d / 2 - 0.15, 0.36, 0.30, 0.28, 8, _stone);
    S.cyl(px, iy, -d / 2 + 0.15, 0.36, 0.30, 0.28, 8, _stone);
  }
  // 额枋与青绿彩画带
  A.box(0, iy + totalH - 0.36, d / 2 - 0.1, w + 0.2, 0.62, 0.34, _fascia);
  A.box(0, iy + totalH - 0.36, -d / 2 + 0.1, w + 0.2, 0.62, 0.34, _fascia);
  A.box(0, iy + totalH - 0.72, d / 2 - 0.1, w + 0.1, 0.16, 0.36, _beamGold);
  A.box(0, iy + totalH - 0.72, -d / 2 + 0.1, w + 0.1, 0.16, 0.36, _beamGold);

  // 格扇门窗与夜间暖光
  for (let f = 0; f < floors; f++) {
    const fy = iy + f * h;
    for (let i = 0; i < nx; i++) {
      const cx = -w / 2 + ((i + 0.5) / nx) * w;
      const winW = (w / nx) * 0.56;
      const isCenterDoor = (f === 0 && Math.abs(i - (nx - 1) / 2) < 0.6);
      const winH = isCenterDoor ? h * 0.68 : h * 0.44;
      const wy = isCenterDoor ? fy + winH / 2 + 0.05 : fy + h * 0.52;
      A.box(cx, wy, d / 2 - 0.62, winW + 0.18, winH + 0.18, 0.12, _redDark);
      A.box(cx, wy, -d / 2 + 0.62, winW + 0.18, winH + 0.18, 0.12, _redDark);
      if (o.lit !== false) {
        GL.box(cx, wy, d / 2 - 0.58, winW, winH, 0.08, _warmGlow);
        GL.box(cx, wy, -d / 2 + 0.58, winW, winH, 0.08, _warmGlow);
      }
    }
  }

  // 屋顶（单檐或重檐）
  const rh = o.roofH || Math.min(d * 0.44, 5.4);
  if (doubleEave) {
    roofGeo(R, { w: w + 0.4, d: d + 0.4, ov: 1.5, h: rh * 0.65, y: iy + h * 0.96, c: roofCol, type: o.roofType || 'x', tMax: 0.46, up: 0.85 });
    roofGeo(R, { w: w * 0.84, d: d * 0.82, ov: 1.4, h: rh, y: iy + totalH - 0.1, c: roofCol, type: o.roofType || 'x', up: 0.95 });
  } else {
    roofGeo(R, { w, d, ov: o.ov || 1.25, h: rh, y: iy + totalH - 0.05, c: roofCol, type: o.roofType || 'x', up: o.up === undefined ? 0.72 : o.up });
  }

  for (const b of [A, R, S, GL]) b.pop();
  if (o.collide !== false) {
    WALK.walls.push({ cx: x, cz: z, hw: w / 2 + 0.8, hd: d / 2 + 0.8, rot });
  }
}

// 传统八角凉亭（用于钟亭、湖心亭、朗润园亭）
function octPavilion(o) {
  const x = o.x, z = o.z, r = o.r || 4.8, h = o.h || 4.2, baseH = o.baseH || 0.9;
  const y0 = o.y !== undefined ? o.y : terrainH(x, z);
  const A = G.arch, R = G.roof, S = G.stone, GL = G.glow;
  for (const b of [A, R, S, GL]) b.push().translate(x, y0, z);

  S.prism(0, -1.6, 0, r + 1.4, baseH + 1.6, 8, _stone);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const px = Math.cos(a) * r, pz = Math.sin(a) * r;
    A.cyl(px, baseH, pz, 0.22, 0.20, h, 8, _red);
    S.cyl(px, baseH, pz, 0.34, 0.28, 0.25, 8, _stone);
  }
  // 顶部额枋圈
  A.prism(0, baseH + h - 0.55, 0, r + 0.12, 0.55, 8, _fascia, { noTop: true });
  octRoof(R, baseH + h - 0.05, r + 1.7, o.roofH || 4.2, o.roof || 'greyRoof');
  if (o.bell) {
    // 钟亭古铜大钟
    A.cyl(0, baseH + 1.2, 0, 1.05, 0.72, 1.75, 12, C('#3a483f'));
    A.cyl(0, baseH + 2.95, 0, 0.22, 0.22, 0.9, 8, C('#2b332e'));
  }
  // 亭中暖灯
  GL.sphere(0, baseH + h - 0.9, 0, 0.28, 0.36, 0.28, 8, 6, _warmGlow);

  for (const b of [A, R, S, GL]) b.pop();
}
