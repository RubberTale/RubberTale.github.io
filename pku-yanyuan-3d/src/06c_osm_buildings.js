// ===== 06c_osm_buildings.js =====
// ---------------------------------------------------------------------------
// 06c OpenStreetMap 真实建筑多边形 3D 挤出引擎：
//     将 230 栋实测建筑（含复杂 L 形、U 形、带中庭孔洞多边形）按真实方位与轮廓生成
//     古典飞檐燕园建筑 / 燕南园青砖大师小楼 / 经典红砖楼 / 图书馆 / 现代石材玻璃大楼
// ---------------------------------------------------------------------------
const OSM_BLDG_BOXES = []; // 供林木避让与漫步碰撞使用

function _polyCenter(pts) {
  let sx = 0, sz = 0;
  for (let i = 0; i < pts.length; i++) { sx += pts[i][0]; sz += pts[i][1]; }
  return [sx / pts.length, sz / pts.length];
}

// 用 Three.js 内置 Earcut 三角剖分把任意多边形（含中庭孔洞）铺成水平顶面/屋面
function addCapPoly(M, outer, holes, y, col, flip) {
  const contour = outer.map((p) => new THREE.Vector2(p[0], p[1]));
  const hVecs = (holes || []).map((h) => h.map((p) => new THREE.Vector2(p[0], p[1])));
  let tris;
  try {
    tris = THREE.ShapeUtils.triangulateShape(contour, hVecs);
  } catch (e) {
    return;
  }
  const allPts = [];
  for (const p of outer) allPts.push(p);
  for (const h of (holes || [])) for (const p of h) allPts.push(p);

  const ny = flip ? -1 : 1;
  const base = M.n;
  for (let i = 0; i < allPts.length; i++) {
    const p = allPts[i];
    M.v(p[0], y, p[1], 0, ny, 0, col, p[0] * 0.08, p[1] * 0.08);
  }
  for (let i = 0; i < tris.length; i++) {
    const t = tris[i];
    if (flip) M.tri(base + t[0], base + t[1], base + t[2]);
    else M.tri(base + t[0], base + t[2], base + t[1]);
  }
}

// 计算外扩/内缩简易多边形顶点（用于古典飞檐挑出与坡顶收分）
function offsetRing(pts, dist, sign) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const pPrev = pts[(i - 1 + n) % n], pCur = pts[i], pNext = pts[(i + 1) % n];
    let dx1 = pCur[0] - pPrev[0], dz1 = pCur[1] - pPrev[1];
    let l1 = Math.hypot(dx1, dz1) || 1; dx1 /= l1; dz1 /= l1;
    let dx2 = pNext[0] - pCur[0], dz2 = pNext[1] - pCur[1];
    let l2 = Math.hypot(dx2, dz2) || 1; dx2 /= l2; dz2 /= l2;
    // 在 (x东, z南) 坐标系下，正面积环为屏幕顺时针，其外法线为 (-dz, +dx)；sign = -orient
    const nx1 = dz1 * sign, nz1 = -dx1 * sign;
    const nx2 = dz2 * sign, nz2 = -dx2 * sign;
    let bx = nx1 + nx2, bz = nz1 + nz2;
    const bl = Math.hypot(bx, bz);
    if (bl < 1e-3) { out.push([pCur[0] + nx1 * dist, pCur[1] + nz1 * dist]); }
    else {
      bx /= bl; bz /= bl;
      const denom = Math.max(0.45, bx * nx1 + bz * nz1);
      const scale = Math.min(dist / denom, Math.abs(dist) * 1.9) * Math.sign(dist);
      out.push([pCur[0] + bx * Math.abs(scale) * Math.sign(dist), pCur[1] + bz * Math.abs(scale) * Math.sign(dist)]);
    }
  }
  return out;
}

// 计算外环方向（确保挤出外法线始终朝外）
function ringOrientation(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s >= 0 ? 1 : -1;
}

// 为任意多边形环（外墙或中庭内墙）生成立面、分层线脚、窗户与夜间灯火
function extrudeRingWalls(ring, isHole, y0, H, floors, style, wallCol, seed) {
  const M = (style === 'cn' || style === 'yn') ? G.arch : G.modern;
  const S = G.stone, GL = G.glass, GW = G.glow, R = G.roof;
  const trimC = style === 'yn' ? C('#e0dace') : C('#aca494');
  const glassC = C(COL.glass);
  const fh = H / Math.max(1, floors);
  const orient = ringOrientation(ring);
  // 对 (0,0)->(1,0)->(1,1)->(0,1) 正面积环(orient=+1)，边(0,0)->(1,0) 外法线为 (0,-1) = (uz, -ux) * orient
  const nSign = isHole ? -orient : orient;
  const litRate = style === 'lib' ? 0.84 : (style === 'cn' || style === 'yn' ? 0.58 : 0.70);
  const n = ring.length;

  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.4) continue;
    const ux = dx / len, uz = dz / len;
    // 严格朝外法线
    const nx = uz * nSign, nz = -ux * nSign;
    const nor = [nx, 0, nz];
    // (b-a) x (0,1,0) = (-dz, 0, +dx) = -len*(nx,0,nz) when nSign>0，故 nSign<0 时用正序、nSign>0 时用反序使正面法线与 nor 一致！
    const flipFace = nSign < 0;

    // 基础石台（嵌入地形 -1.8m 防浮空）
    const p0 = [a[0], y0 - 1.8, a[1]], p1 = [b[0], y0 - 1.8, b[1]];
    const p2 = [b[0], y0 + 0.65, b[1]], p3 = [a[0], y0 + 0.65, a[1]];
    if (flipFace) S.face(p0, p1, p2, p3, nor, _stone, len * 0.2, 0.6);
    else S.face(p1, p0, p3, p2, nor, _stone, len * 0.2, 0.6);

    // 主立面墙体
    const w0 = [a[0], y0 + 0.65, a[1]], w1 = [b[0], y0 + 0.65, b[1]];
    const w2 = [b[0], y0 + 0.65 + H, b[1]], w3 = [a[0], y0 + 0.65 + H, a[1]];
    if (flipFace) M.face(w0, w1, w2, w3, nor, wallCol, len * 0.22, H * 0.22);
    else M.face(w1, w0, w3, w2, nor, wallCol, len * 0.22, H * 0.22);

    // 古典建筑：红漆檐柱 + 青绿金边彩画额枋
    if (style === 'cn' && len >= 5.0) {
      const cols = Math.max(2, Math.round(len / 4.6));
      for (let k = 0; k <= cols; k++) {
        const t = k / cols;
        const px = lerp(a[0], b[0], t) + nx * 0.16, pz = lerp(a[1], b[1], t) + nz * 0.16;
        G.arch.cyl(px, y0 + 0.65, pz, 0.20, 0.18, H, 6, _red);
      }
      const fy0 = y0 + 0.65 + H - 0.62, fy1 = y0 + 0.65 + H;
      const off = 0.14;
      const fa = [a[0] + nx * off, fy0, a[1] + nz * off], fb = [b[0] + nx * off, fy0, b[1] + nz * off];
      const fc = [b[0] + nx * off, fy1, b[1] + nz * off], fd = [a[0] + nx * off, fy1, a[1] + nz * off];
      if (flipFace) G.arch.face(fa, fb, fc, fd, nor, _fascia, 1, 1);
      else G.arch.face(fb, fa, fd, fc, nor, _fascia, 1, 1);
    }

    // 窗户与夜间自习/宿舍/书房暖光（长度 >= 3.2m 的立面开窗）
    if (len >= 3.2) {
      const bay = style === 'cn' ? 4.4 : (style === 'yn' ? 3.8 : 4.2);
      const cnt = Math.max(1, Math.floor((len - 1.0) / bay));
      const winW = Math.min(bay * 0.56, (len - 0.8) / cnt * 0.64);
      const winH = Math.min(fh * 0.54, style === 'cn' ? 2.1 : 2.0);
      const outOff = 0.12;
      for (let f = 0; f < floors; f++) {
        const wy0 = y0 + 0.65 + f * fh + (fh - winH) * 0.52;
        const wy1 = wy0 + winH;
        for (let k = 0; k < cnt; k++) {
          const tc = (k + 0.5) / cnt;
          const cx = lerp(a[0], b[0], tc) + nx * outOff;
          const cz = lerp(a[1], b[1], tc) + nz * outOff;
          const hx = ux * winW * 0.5, hz = uz * winW * 0.5;
          const q0 = [cx - hx, wy0, cz - hz], q1 = [cx + hx, wy0, cz + hz];
          const q2 = [cx + hx, wy1, cz + hz], q3 = [cx - hx, wy1, cz - hz];
          const isLit = hash2(seed + i * 31 + k * 7, f * 19 + (isHole ? 3 : 1)) < litRate;
          const targetB = isLit ? GW : GL;
          const wc = isLit ? ((f + k) % 2 === 0 ? _warmGlow : _coolGlow) : glassC;
          if (flipFace) targetB.face(q0, q1, q2, q3, nor, wc, 1, 1);
          else targetB.face(q1, q0, q3, q2, nor, wc, 1, 1);
        }
      }
    }

    // 现代楼顶女儿墙压顶带
    if (style === 'mod' || style === 'lib') {
      const py0 = y0 + 0.65 + H, py1 = py0 + 0.72;
      const off = 0.1;
      const r0 = [a[0] + nx * off, py0, a[1] + nz * off], r1 = [b[0] + nx * off, py0, b[1] + nz * off];
      const r2 = [b[0] + nx * off, py1, b[1] + nz * off], r3 = [a[0] + nx * off, py1, a[1] + nz * off];
      if (flipFace) G.modern.face(r0, r1, r2, r3, nor, trimC, 1, 1);
      else G.modern.face(r1, r0, r3, r2, nor, trimC, 1, 1);
    }
  }
}

// 为古典/燕南园/红砖多边形建筑构建真实轮廓挑檐坡屋顶（支持任意多边形与 L/U 形）
function buildPolyPitchedRoof(outer, holes, yTop, roofH, ov, roofCol) {
  const R = G.roof;
  const orient = ringOrientation(outer);
  const outSign = orient;
  const eave = offsetRing(outer, ov, outSign);
  const darkC = mulC(roofCol, 0.82);

  const n = outer.length;
  const bb = polyBBox(outer);
  const spanMin = Math.min(bb[2] - bb[0], bb[3] - bb[1]);
  const inset = Math.min(spanMin * 0.34, 6.2);
  const inner = (holes && holes.length) ? outer : offsetRing(outer, -inset, outSign);

  let validInset = (inner.length === n && !(holes && holes.length));
  if (validInset) {
    const oA = Math.abs(ringArea(outer)), iA = ringArea(inner) * orient;
    if (iA < oA * 0.04 || iA > oA * 0.96) validInset = false;
  }

  if (validInset) {
    for (let i = 0; i < n; i++) {
      const a0 = eave[i], a1 = eave[(i + 1) % n];
      const b0 = inner[i], b1 = inner[(i + 1) % n];
      const dx = a1[0] - a0[0], dz = a1[1] - a0[1], len = Math.hypot(dx, dz) || 1;
      const nx = (dz / len) * outSign * 0.55, nz = (-dx / len) * outSign * 0.55;
      const p0 = [a0[0], yTop - 0.15, a0[1]], p1 = [a1[0], yTop - 0.15, a1[1]];
      const p2 = [b1[0], yTop + roofH, b1[1]], p3 = [b0[0], yTop + roofH, b0[1]];
      if (outSign < 0) R.face(p0, p1, p2, p3, [nx, 0.84, nz], roofCol, len * 0.35, 2.2);
      else R.face(p1, p0, p3, p2, [nx, 0.84, nz], roofCol, len * 0.35, 2.2);
    }
    addCapPoly(R, inner, [], yTop + roofH, darkC, false);
  } else {
    for (let i = 0; i < n; i++) {
      const a0 = eave[i], a1 = eave[(i + 1) % n];
      const b0 = outer[i], b1 = outer[(i + 1) % n];
      const dx = a1[0] - a0[0], dz = a1[1] - a0[1], len = Math.hypot(dx, dz) || 1;
      const nx = (dz / len) * outSign * 0.6, nz = (-dx / len) * outSign * 0.6;
      const p0 = [a0[0], yTop - 0.2, a0[1]], p1 = [a1[0], yTop - 0.2, a1[1]];
      const p2 = [b1[0], yTop + roofH * 0.65, b1[1]], p3 = [b0[0], yTop + roofH * 0.65, b0[1]];
      if (outSign < 0) R.face(p0, p1, p2, p3, [nx, 0.8, nz], roofCol, len * 0.35, 1.5);
      else R.face(p1, p0, p3, p2, [nx, 0.8, nz], roofCol, len * 0.35, 1.5);
    }
    addCapPoly(R, outer, holes, yTop + roofH * 0.65, roofCol, false);
  }
}

function ringArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return 0.5 * s;
}

function buildAllOsmBuildings() {
  const cRoofGrey = C(COL.greyRoof);
  const cRoofFlat = C('#b8b2a4');

  for (let idx = 0; idx < OSM_BUILDINGS.length; idx++) {
    const B = OSM_BUILDINGS[idx];
    const outer = B.o, holes = B.h || [];
    const bb = polyBBox(outer);
    const [cx, cz] = _polyCenter(outer);

    // 取多边形顶点最低地形高度，避免坡地建筑一角悬空
    let y0 = terrainH(cx, cz);
    for (let i = 0; i < outer.length; i++) {
      const yh = terrainH(outer[i][0], outer[i][1]);
      if (yh < y0) y0 = yh;
    }
    y0 = Math.max(0.6, y0);

    const style = B.s;
    // 燕南园 50~66 号、校史馆、第一/第二体育馆、外文楼、未名湖北岸古建群与静园六院交由专属实景函数 1:1 精雕，此处仅注册精确轮廓供林木避让与漫步碰撞
    const BESPOKE_CN_NAMES = new Set([
      '校史馆', '第一体育馆', '第二体育馆', '外文楼',
      '民主楼', '德斋', '才斋', '审计室', '均斋', '备斋', '人事部', '体斋', '健斋',
    ]);
    if (style === 'yn' || BESPOKE_CN_NAMES.has(B.n || '') || /^[一二三四五六]院$/.test(B.n || '')) {
      OSM_BLDG_BOXES.push({ o: outer, h: holes, bb });
      WALK.walls.push({ cx: (bb[0] + bb[2]) * 0.5, cz: (bb[1] + bb[3]) * 0.5, hw: (bb[2] - bb[0]) * 0.5 + 0.35, hd: (bb[3] - bb[1]) * 0.5 + 0.35, rot: 0, poly: outer, holes });
      continue;
    }
    // 1998 年后兴建的现代楼宇自动归入 modern 年代层，切换至「90年代燕园」时一键退回历史天际线
    const isModernOnly = (
      /家园食堂|新太阳|理科教学楼|第二教学楼|英杰|光华管理学院2号楼|光华管理学院$|凯原楼|陈明楼|政府管理学院|经济学院|人文学苑|历史学系|中国语言文学系|哲学系|生命科学学院|吕志和|微纳电子|环境科学|王克桢|方李邦琴|新闻与传播|教育学院|外国语学院|五四体育中心|科维理|廖凯原|农园|北京大学校医院/.test(B.n || '')
      || (cx > 265 && cz < 65 && cz > -390 && style === 'mod')
    );
    setBuildEra(isModernOnly ? 'modern' : 'shared');
    const floors = B.f || 3;
    const fh = style === 'cn' ? 4.2 : (style === 'yn' ? 3.3 : (style === 'lib' ? 3.9 : 3.55));
    const H = floors * fh;
    const wallCol = C(COL[B.w] || B.w || COL.cream);
    const seed = idx * 97 + Math.round(cx * 3 + cz * 7);

    // 挤出外墙与中庭内墙
    extrudeRingWalls(outer, false, y0, H, floors, style, wallCol, seed);
    for (let h = 0; h < holes.length; h++) {
      extrudeRingWalls(holes[h], true, y0, H, floors, style, wallCol, seed + (h + 1) * 41);
    }

    const yTop = y0 + 0.65 + H;
    if (style === 'cn') {
      buildPolyPitchedRoof(outer, holes, yTop, Math.min(4.8, 2.8 + floors * 0.6), 1.25, cRoofGrey);
      // 顺带为其余古典建筑（如全斋、南阁、北阁、俄文楼、临湖轩、一教、古籍馆等）补一条深灰正脊带增强古韵轮廓
      const bw = bb[2] - bb[0], bd = bb[3] - bb[1];
      const rh = Math.min(4.8, 2.8 + floors * 0.6);
      const ridgeC = mulC(cRoofGrey, 0.62);
      if (bw >= bd && bw > 10 && !(holes && holes.length)) {
        G.roof.box(cx, yTop + rh + 0.22, cz, Math.max(2, bw - bd * 0.7), 0.36, 0.34, ridgeC);
      } else if (bd > bw && bd > 10 && !(holes && holes.length)) {
        G.roof.box(cx, yTop + rh + 0.22, cz, 0.34, 0.36, Math.max(2, bd - bw * 0.7), ridgeC);
      }
    } else if (style === 'yn') {
      // 燕南园大师小楼：青瓦斜顶 + 民国红砖壁炉烟囱
      buildPolyPitchedRoof(outer, holes, yTop, 2.8, 0.85, cRoofGrey);
      G.arch.box(cx + 2.2, yTop + 2.6, cz - 1.2, 1.0, 2.4, 1.0, C(COL.redBrick));
    } else if (style === 'red') {
      buildPolyPitchedRoof(outer, holes, yTop, 2.6, 0.75, cRoofGrey);
    } else if (style === 'lib') {
      // 北京大学图书馆：灰瓦经典檐口 + 东馆标志性玻璃采光金字塔中庭
      buildPolyPitchedRoof(outer, holes, yTop, 2.4, 1.4, cRoofGrey);
      G.glass.prism(cx + 22, yTop + 1.5, cz, 15, 5.2, 4, C(COL.glassLite), { rot: Math.PI / 4, r2: 0.25 });
      addPlaque('北京大学图书馆', bb[0] - 0.35, yTop - 3.2, cz, -Math.PI / 2, 7.6, 1.8, { bg: '#2c3a44', fg: '#f6e09e', border: '#c8a858' });
    } else {
      // 现代建筑平顶（略低于女儿墙）
      addCapPoly(G.modern, outer, holes, yTop + 0.15, cRoofFlat, false);
    }

    // 智能贴墙挂牌器：自动寻找目标朝向最醒目、最平整的真实外墙段，100% 严丝合缝贴合任意凹凸多边形与斜向院楼外立面！
    const orient = ringOrientation(outer);
    const mountWallPlaque = (dir, text, y, w, h, st) => {
      const dMap = { W: [-1, 0], E: [1, 0], S: [0, 1], N: [0, -1] };
      const [dx, dz] = dMap[dir];
      let best = null, bestScore = -1e9;
      for (let i = 0; i < outer.length; i++) {
        const a = outer[i], b = outer[(i + 1) % outer.length];
        const ex = b[0] - a[0], ez = b[1] - a[1];
        const len = Math.hypot(ex, ez);
        if (len < 4.5) continue;
        const nx = (ez / len) * orient, nz = (-ex / len) * orient;
        const dot = nx * dx + nz * dz;
        if (dot < 0.52) continue;
        const mx = (a[0] + b[0]) * 0.5, mz = (a[1] + b[1]) * 0.5;
        const score = Math.min(len, 26) * 1.6 * dot + ((mx - cx) * dx + (mz - cz) * dz) * 0.55;
        if (score > bestScore) {
          bestScore = score;
          best = { mx, mz, nx, nz, len };
        }
      }
      if (best) {
        const pw = Math.min(w, Math.max(3.4, best.len - 0.9));
        addPlaque(text, best.mx + best.nx * 0.22, y, best.mz + best.nz * 0.22, Math.atan2(best.nx, best.nz), pw, h, st);
      } else {
        const fx = dir === 'W' ? bb[0] - 0.25 : (dir === 'E' ? bb[2] + 0.25 : cx);
        const fz = dir === 'N' ? bb[1] - 0.25 : (dir === 'S' ? bb[3] + 0.25 : cz);
        addPlaque(text, fx, y, fz, Math.atan2(dx, dz), w, h, st);
      }
    };

    // 重要教学楼、全校院系大楼、食堂、场馆与校医院悬挂高清 3D 立面牌匾
    const colStyle = { bg: '#1d324d', fg: '#f6e29c', border: '#c9a652' };
    const cnColStyle = { bg: '#6e1d17', fg: '#f8df8c', border: '#e0bc62' };
    const foodStyle = { bg: '#7c241b', fg: '#fae4a2', border: '#e0bc62' };
    if (B.n === '第一教学楼') mountWallPlaque('S', '第一教学楼', yTop - 0.9, 5.6, 1.45, cnColStyle);
    else if (B.n === '第二教学楼（李兆基楼）') mountWallPlaque('W', '第二教学楼', yTop - 2.0, 6.2, 1.55, colStyle);
    else if (B.n === '第四教学楼') mountWallPlaque('W', '第四教学楼', yTop - 1.6, 5.2, 1.35, colStyle);
    else if (B.n === '第一体育馆') mountWallPlaque('E', '第一体育馆', yTop - 2.2, 5.4, 1.45, cnColStyle);
    else if (B.n === '临湖轩') mountWallPlaque('N', '临湖轩', yTop - 0.7, 3.2, 1.05, cnColStyle);
    // ---- 经管法政社科与人文院系楼群 ----
    else if (B.n.indexOf('经济学院') >= 0) {
      mountWallPlaque('W', '北京大学经济学院', yTop - 2.1, 7.4, 1.65, colStyle);
      mountWallPlaque('S', '经济学院', yTop - 2.1, 6.2, 1.55, colStyle);
    }
    else if (B.n === '光华管理学院1号楼') addPlaque('光华管理学院', cx + 12, yTop - 2.2, cz, -Math.PI / 2, 6.6, 1.6, cnColStyle);
    else if (B.n === '光华管理学院') mountWallPlaque('W', '光华管理学院', yTop - 2.0, 6.8, 1.6, colStyle);
    else if (B.n === '光华管理学院2号楼') mountWallPlaque('S', '光华管理学院2号楼', yTop - 1.8, 7.4, 1.55, colStyle);
    else if (B.n === '法学院（凯原楼）') {
      mountWallPlaque('W', '法学院 · 凯原楼', yTop - 2.0, 7.0, 1.6, colStyle);
      mountWallPlaque('S', '法学院', yTop - 2.0, 5.2, 1.45, colStyle);
    }
    else if (B.n === '法学院（陈明楼）') mountWallPlaque('W', '法学院 · 陈明楼', yTop - 2.2, 7.0, 1.6, colStyle);
    else if (B.n === '综合科研1号楼（逸夫楼）') {
      // 西侧综合科研1号楼仅保留现代蓝牌（老法学楼逸夫一楼实为东侧理科五号楼）
      setBuildEra('modern');
      addPlaque('综合科研1号楼（逸夫楼）', -225.2, y0 + 16.0, 470.4, Math.PI, 8.6, 1.65, colStyle);
      setBuildEra(isModernOnly ? 'modern' : 'shared');
    }
    else if (B.n === '理科五号楼') {
      // 东侧理科五号楼 = 原 1993 逸夫一楼（老法学楼），按年代挂双牌匾
      setBuildEra('modern');
      mountWallPlaque('W', '理科五号楼（原逸夫一楼）', yTop - 2.0, 8.6, 1.65, colStyle);
      mountWallPlaque('N', '理科五号楼（原逸夫一楼）', yTop - 2.0, 8.6, 1.65, colStyle);
      setBuildEra('era90s');
      mountWallPlaque('W', '法学楼 · 逸夫一楼', yTop - 2.0, 7.6, 1.65, cnColStyle);
      mountWallPlaque('N', '法学楼 · 逸夫一楼', yTop - 2.0, 7.6, 1.65, cnColStyle);
      setBuildEra(isModernOnly ? 'modern' : 'shared');
    }
    else if (B.n.indexOf('政府管理学院') >= 0) {
      mountWallPlaque('W', '政府管理学院', yTop - 2.2, 7.2, 1.65, colStyle);
      mountWallPlaque('S', '廖凯原楼', yTop - 2.2, 5.6, 1.5, colStyle);
    }
    else if (B.n.indexOf('国际关系学院') >= 0) mountWallPlaque('E', '国际关系学院', yTop - 1.4, 6.8, 1.55, cnColStyle);
    else if (B.n === '外国语学院') mountWallPlaque('W', '外国语学院', yTop - 1.8, 6.4, 1.55, colStyle);
    else if (B.n === '外文楼') mountWallPlaque('S', '外文楼', yTop - 1.0, 4.2, 1.2, cnColStyle);
    else if (B.n === '俄文楼') mountWallPlaque('E', '俄文楼 · 元培学院', yTop - 1.2, 6.4, 1.4, cnColStyle);
    else if (B.n === '历史学系') mountWallPlaque('W', '历史学系', yTop - 1.0, 4.6, 1.25, cnColStyle);
    else if (B.n === '中国语言文学系') mountWallPlaque('S', '中国语言文学系', yTop - 1.0, 5.8, 1.25, cnColStyle);
    else if (B.n.indexOf('哲学系') >= 0) mountWallPlaque('W', '哲学系', yTop - 1.1, 4.2, 1.2, cnColStyle);
    else if (B.n === '李兆基人文学苑' && (bb[2] - bb[0]) > 50) mountWallPlaque('S', '李兆基人文学苑', yTop - 1.0, 6.2, 1.35, cnColStyle);
    else if (B.n === '哲学楼') mountWallPlaque('S', '哲学楼', yTop - 1.1, 4.4, 1.25, cnColStyle);
    else if (B.n === '文史楼') mountWallPlaque('S', '文史楼', yTop - 1.2, 4.4, 1.25, cnColStyle);
    else if (B.n === '地学楼') mountWallPlaque('S', '地学楼', yTop - 1.2, 4.4, 1.25, cnColStyle);
    else if (B.n === '老化学楼') mountWallPlaque('S', '老化学楼', yTop - 1.2, 4.6, 1.25, cnColStyle);
    else if (B.n === '老生物楼') mountWallPlaque('S', '老生物楼', yTop - 1.2, 4.6, 1.25, cnColStyle);
    else if (B.n === '生物标本馆') mountWallPlaque('S', '生物标本馆', yTop - 1.2, 5.2, 1.3, colStyle);
    else if (B.n === '遥感楼') mountWallPlaque('S', '遥感楼', yTop - 1.2, 4.2, 1.25, colStyle);
    else if (B.n.indexOf('古籍图书馆') >= 0) mountWallPlaque('S', '古籍图书馆', yTop - 1.1, 5.0, 1.3, cnColStyle);
    else if (B.n.indexOf('新闻与传播学院') >= 0) mountWallPlaque('W', '新闻与传播学院', yTop - 1.8, 6.8, 1.55, colStyle);
    else if (B.n.indexOf('方李邦琴楼') >= 0) mountWallPlaque('W', '信管系 · 对外汉语学院', yTop - 1.8, 7.6, 1.55, colStyle);
    else if (B.n === '教育学院') mountWallPlaque('W', '教育学院', yTop - 1.8, 5.6, 1.5, colStyle);
    else if (B.n === '考古文博学院') mountWallPlaque('E', '考古文博学院', yTop - 1.1, 5.6, 1.35, cnColStyle);
    else if (B.n.indexOf('赛克勒') >= 0) mountWallPlaque('S', '赛克勒考古与艺术博物馆', yTop - 1.1, 8.2, 1.45, cnColStyle);
    else if (B.n === '校史馆') mountWallPlaque('E', '校史馆', yTop - 1.0, 4.2, 1.2, cnColStyle);
    // ---- 理工医与前沿交叉院系楼群 ----
    else if (B.n === '理科一号楼') mountWallPlaque('W', '理科一号楼（数学·信科）', yTop - 2.4, 8.4, 1.7, colStyle);
    else if (B.n.indexOf('理科二号楼') >= 0) mountWallPlaque('W', '理科二号楼（物理学院）', yTop - 2.4, 8.2, 1.7, colStyle);
    else if (B.n.indexOf('理科三号楼') >= 0) mountWallPlaque('N', '理科三号楼', yTop - 2.4, 6.2, 1.55, colStyle);
    else if (B.n === '生命科学学院大楼') {
      mountWallPlaque('S', '生命科学学院', yTop - 1.8, 6.6, 1.55, colStyle);
      mountWallPlaque('W', '金光生命科学大楼', yTop - 1.8, 7.4, 1.55, colStyle);
    }
    else if (B.n === '吕志和楼') mountWallPlaque('S', '吕志和楼（生命科学）', yTop - 1.8, 7.2, 1.55, colStyle);
    else if (B.n.indexOf('环境科学与工程学院') >= 0) mountWallPlaque('W', '环境科学与工程学院', yTop - 2.0, 7.8, 1.6, colStyle);
    else if (B.n === '微纳电子大厦') mountWallPlaque('W', '微纳电子大厦（集成电路）', yTop - 2.0, 8.2, 1.6, colStyle);
    else if (B.n === '英杰交流中心') mountWallPlaque('W', '英杰交流中心', yTop - 1.8, 6.4, 1.5, colStyle);
    else if (B.n.indexOf('电化教学楼') >= 0) mountWallPlaque('W', '智华楼（电教）', yTop - 1.8, 6.0, 1.5, colStyle);
    else if (B.n === '王克桢楼') mountWallPlaque('W', '王克桢楼（心理·工学院）', yTop - 1.8, 8.0, 1.55, colStyle);
    else if (B.n.indexOf('科维理') >= 0) mountWallPlaque('S', '科维理天文研究所', yTop - 1.6, 7.0, 1.5, colStyle);
    // ---- 食堂、场馆与校医院 ----
    else if (B.n === '农园餐厅') mountWallPlaque('W', '农园食堂', yTop - 1.4, 5.2, 1.35, foodStyle);
    else if (B.n === '燕南食堂') mountWallPlaque('W', '燕南美食', yTop - 1.0, 4.4, 1.25, foodStyle);
    else if (B.n.indexOf('家园食堂') >= 0) {
      mountWallPlaque('E', '家园食堂', yTop - 1.6, 5.6, 1.45, foodStyle);
      mountWallPlaque('S', '家园食堂', yTop - 1.6, 5.6, 1.45, foodStyle);
    }
    else if (B.n === '艺园餐厅') {
      mountWallPlaque('S', '艺园餐厅', yTop - 1.2, 5.0, 1.35, foodStyle);
      mountWallPlaque('E', '艺园餐厅', yTop - 1.2, 5.0, 1.35, foodStyle);
    }
    else if (B.n === '学五食堂') mountWallPlaque('S', '学五食堂', yTop - 1.0, 4.6, 1.25, foodStyle);
    else if (B.n === '学一食堂') mountWallPlaque('S', '学一食堂', yTop - 0.9, 4.8, 1.25, foodStyle);
    else if (B.n === '松林餐厅') mountWallPlaque('S', '松林餐厅', yTop - 0.8, 4.2, 1.15, foodStyle);
    else if (B.n === '勺园食堂') mountWallPlaque('E', '勺园食堂', yTop - 1.2, 4.6, 1.25, foodStyle);
    else if (B.n.indexOf('佟园') >= 0) mountWallPlaque('S', '佟园清真餐厅', yTop - 0.8, 4.8, 1.15, { bg: '#1e5c48', fg: '#f4f0dc', border: '#c6b478' });
    else if (B.n.indexOf('理科教学楼') >= 0) mountWallPlaque('W', '理科教学楼', yTop - 2.2, 6.2, 1.55, colStyle);
    else if (B.n.indexOf('第三教学楼') >= 0) mountWallPlaque('S', '第三教学楼', yTop - 1.8, 5.8, 1.45, colStyle);
    else if (B.n.indexOf('新太阳') >= 0) mountWallPlaque('N', '新太阳学生中心', yTop - 1.6, 6.8, 1.5, cnColStyle);
    else if (B.n === '五四体育中心') mountWallPlaque('E', '五四体育中心', yTop - 1.8, 6.4, 1.5, colStyle);
    else if (B.n === '北京大学校医院') mountWallPlaque('W', '✚ 北京大学校医院', yTop - 1.8, 7.2, 1.6, { bg: '#f4f6f8', fg: '#c82424', border: '#c82424' });

    // 注册精确碰撞盒与树木避让多边形
    OSM_BLDG_BOXES.push({ o: outer, h: holes, bb });
    WALK.walls.push({ cx: (bb[0] + bb[2]) * 0.5, cz: (bb[1] + bb[3]) * 0.5, hw: (bb[2] - bb[0]) * 0.5 + 0.4, hd: (bb[3] - bb[1]) * 0.5 + 0.4, rot: 0, poly: outer, holes });
  }
  setBuildEra('shared');
}
