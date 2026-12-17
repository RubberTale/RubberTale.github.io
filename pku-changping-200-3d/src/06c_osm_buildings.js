// ===== 06c_osm_buildings.js =====
// ---------------------------------------------------------------------------
// 06c 北大昌平 200 号实测 25 栋建筑 3D 挤出引擎 + 专属红砖宿舍坡顶 / 图书馆采光中庭 / 建筑立面牌匾
// ---------------------------------------------------------------------------
const OSM_BLDG_BOXES = [];

function _polyCenter(pts) {
  let sx = 0, sz = 0;
  for (let i = 0; i < pts.length; i++) { sx += pts[i][0]; sz += pts[i][1]; }
  return [sx / pts.length, sz / pts.length];
}

function addCapPoly(M, outer, holes, y, col, flip) {
  const contour = outer.map((p) => new THREE.Vector2(p[0], p[1]));
  const hVecs = (holes || []).map((h) => h.map((p) => new THREE.Vector2(p[0], p[1])));
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(contour, hVecs); } catch (e) { return; }
  const allPts = [...outer];
  for (const h of (holes || [])) for (const p of h) allPts.push(p);
  const ny = flip ? -1 : 1, base = M.n;
  for (const p of allPts) M.v(p[0], y, p[1], 0, ny, 0, col, p[0] * 0.08, p[1] * 0.08);
  for (const t of tris) {
    if (flip) M.tri(base + t[0], base + t[1], base + t[2]);
    else M.tri(base + t[0], base + t[2], base + t[1]);
  }
}

function offsetRing(pts, dist, sign) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const pPrev = pts[(i - 1 + n) % n], pCur = pts[i], pNext = pts[(i + 1) % n];
    let dx1 = pCur[0] - pPrev[0], dz1 = pCur[1] - pPrev[1];
    let l1 = Math.hypot(dx1, dz1) || 1; dx1 /= l1; dz1 /= l1;
    let dx2 = pNext[0] - pCur[0], dz2 = pNext[1] - pCur[1];
    let l2 = Math.hypot(dx2, dz2) || 1; dx2 /= l2; dz2 /= l2;
    const nx1 = dz1 * sign, nz1 = -dx1 * sign;
    const nx2 = dz2 * sign, nz2 = -dx2 * sign;
    let bx = nx1 + nx2, bz = nz1 + nz2;
    const bl = Math.hypot(bx, bz);
    if (bl < 1e-3) out.push([pCur[0] + nx1 * dist, pCur[1] + nz1 * dist]);
    else {
      bx /= bl; bz /= bl;
      const denom = Math.max(0.45, bx * nx1 + bz * nz1);
      const scale = Math.min(dist / denom, Math.abs(dist) * 1.9);
      out.push([pCur[0] + bx * scale, pCur[1] + bz * scale]);
    }
  }
  return out;
}

function ringOrientation(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s >= 0 ? 1 : -1;
}

function buildPolyPitchedRoof(outer, yBase, roofH, ov, roofCol) {
  const R = G.roof;
  const orient = ringOrientation(outer);
  const eave = offsetRing(outer, ov, orient);
  const ridge = offsetRing(outer, -Math.min(4.0, ov * 4.5), orient);
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const a0 = eave[i], b0 = eave[(i + 1) % n];
    const a1 = ridge[i], b1 = ridge[(i + 1) % n];
    const p0 = [a0[0], yBase, a0[1]], p1 = [b0[0], yBase, b0[1]];
    const p2 = [b1[0], yBase + roofH, b1[1]], p3 = [a1[0], yBase + roofH, a1[1]];
    const ux = p1[0] - p0[0], uz = p1[2] - p0[2];
    const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
    let nx = -uz * vy, ny = ux * vz - uz * vx, nz = ux * vy;
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const nl = Math.hypot(nx, ny, nz) || 1;
    const nor = [nx / nl, ny / nl, nz / nl];
    const len = Math.hypot(ux, uz);
    if (orient > 0) R.face(p1, p0, p3, p2, nor, roofCol, len * 0.28, roofH * 0.35);
    else R.face(p0, p1, p2, p3, nor, roofCol, len * 0.28, roofH * 0.35);
  }
  addCapPoly(R, ridge, [], yBase + roofH - 0.02, roofCol, false);
}

function extrudeRingWalls(ring, y0, H, floors, style, wallCol, seed) {
  const M = style === 'red' ? G.arch : G.modern;
  const S = G.stone, GL = G.glass, GW = G.glow;
  const trimC = C('#b8b0a0');
  const glassC = C(COL.glass);
  const fh = H / Math.max(1, floors);
  const orient = ringOrientation(ring);
  const nSign = orient;
  const flipFace = nSign < 0;
  const litRate = style === 'lib' ? 0.80 : 0.68;

  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.4) continue;
    const ux = dx / len, uz = dz / len;
    const nx = uz * nSign, nz = -ux * nSign;
    const nor = [nx, 0, nz];

    const p0 = [a[0], y0 - 1.8, a[1]], p1 = [b[0], y0 - 1.8, b[1]];
    const p2 = [b[0], y0 + 0.65, b[1]], p3 = [a[0], y0 + 0.65, a[1]];
    if (flipFace) S.face(p0, p1, p2, p3, nor, _stone, len * 0.2, 0.6);
    else S.face(p1, p0, p3, p2, nor, _stone, len * 0.2, 0.6);

    const w0 = [a[0], y0 + 0.65, a[1]], w1 = [b[0], y0 + 0.65, b[1]];
    const w2 = [b[0], y0 + 0.65 + H, b[1]], w3 = [a[0], y0 + 0.65 + H, a[1]];
    if (flipFace) M.face(w0, w1, w2, w3, nor, wallCol, len * 0.22, H * 0.22);
    else M.face(w1, w0, w3, w2, nor, wallCol, len * 0.22, H * 0.22);

    // 窗户阵列与楼层水平线脚
    if (len >= 4.2) {
      const cols = Math.max(1, Math.floor((len - 1.4) / 3.8));
      const pad = (len - cols * 3.8) * 0.5;
      for (let f = 0; f < floors; f++) {
        const wy0 = y0 + 0.65 + f * fh + fh * 0.24;
        const wy1 = wy0 + fh * 0.52;
        for (let c = 0; c < cols; c++) {
          const s0 = pad + c * 3.8 + 0.72, s1 = s0 + 2.32;
          const ax = a[0] + ux * s0 + nx * 0.08, az = a[1] + uz * s0 + nz * 0.08;
          const bx = a[0] + ux * s1 + nx * 0.08, bz = a[1] + uz * s1 + nz * 0.08;
          const isLit = hash2(seed + i * 31 + c * 11, f * 17 + 3) < litRate;
          const B = isLit ? GW : GL;
          const wc = isLit ? ((f + c) % 3 === 0 ? _coolGlow : _warmGlow) : glassC;
          const g0 = [ax, wy0, az], g1 = [bx, wy0, bz], g2 = [bx, wy1, bz], g3 = [ax, wy1, az];
          if (flipFace) B.face(g0, g1, g2, g3, nor, wc, 1, 1);
          else B.face(g1, g0, g3, g2, nor, wc, 1, 1);
        }
        // 层间暖白水泥腰线
        const ly0 = y0 + 0.65 + (f + 1) * fh - 0.14;
        const l0 = [a[0] + nx * 0.10, ly0, a[1] + nz * 0.10];
        const l1 = [b[0] + nx * 0.10, ly0, b[1] + nz * 0.10];
        const l2 = [b[0] + nx * 0.10, ly0 + 0.22, b[1] + nz * 0.10];
        const l3 = [a[0] + nx * 0.10, ly0 + 0.22, a[1] + nz * 0.10];
        if (flipFace) M.face(l0, l1, l2, l3, nor, trimC, len * 0.1, 0.1);
        else M.face(l1, l0, l3, l2, nor, trimC, len * 0.1, 0.1);
      }
    }
  }
}

function buildAllOsmBuildings() {
  const cRoofGrey = C(COL.greyRoof);
  const cRoofFlat = C('#7d8186');

  for (let idx = 0; idx < OSM_BUILDINGS.length; idx++) {
    const B = OSM_BUILDINGS[idx];
    const outer = B.o;
    const bb = polyBBox(outer);
    const [cx, cz] = _polyCenter(outer);
    const y0 = Math.max(0.8, terrainH(cx, cz));
    const style = B.s;
    const floors = B.f || 3;
    const fh = style === 'lib' ? 4.0 : (style === 'red' ? 3.35 : 3.65);
    const H = floors * fh;
    const wallCol = C(B.w || COL.cream);
    const seed = idx * 89 + Math.round(cx * 3 + cz * 7);

    extrudeRingWalls(outer, y0, H, floors, style, wallCol, seed);
    const yTop = y0 + 0.65 + H;

    if (style === 'red') {
      buildPolyPitchedRoof(outer, yTop, Math.min(3.2, 2.0 + floors * 0.3), 0.78, cRoofGrey);
    } else if (style === 'lib') {
      addCapPoly(G.modern, outer, [], yTop + 0.18, cRoofFlat, false);
      // 200 号图书馆标志中央采光玻璃天窗中庭与暖光屋顶灯带
      G.glass.box(cx, yTop + 1.6, cz, 26, 2.8, 22, C(COL.glassLite));
      G.modern.box(cx, yTop + 3.15, cz, 27.2, 0.35, 23.2, C('#c8c2b6'));
    } else {
      addCapPoly(G.modern, outer, [], yTop + 0.15, cRoofFlat, false);
    }

    // 贴墙挂高清中文牌匾
    const orient = ringOrientation(outer);
    const mountPlaque = (dir, text, y, w, h, st) => {
      const dMap = { W: [-1, 0], E: [1, 0], S: [0, 1], N: [0, -1] };
      const [dx, dz] = dMap[dir];
      let best = null, bestScore = -1e9;
      for (let i = 0; i < outer.length; i++) {
        const a = outer[i], b = outer[(i + 1) % outer.length];
        const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez);
        if (len < 4.5) continue;
        const nx = (ez / len) * orient, nz = (-ex / len) * orient;
        const dot = nx * dx + nz * dz;
        if (dot < 0.45) continue;
        const mx = (a[0] + b[0]) * 0.5, mz = (a[1] + b[1]) * 0.5;
        const score = Math.min(len, 30) * 1.5 * dot + ((mx - cx) * dx + (mz - cz) * dz) * 0.5;
        if (score > bestScore) { bestScore = score; best = { mx, mz, nx, nz, len }; }
      }
      if (best) {
        const pw = Math.min(w, Math.max(3.6, best.len - 1.0));
        addPlaque(text, best.mx + best.nx * 0.25, y, best.mz + best.nz * 0.25, Math.atan2(best.nx, best.nz), pw, h, st);
      }
    };

    const stBlue = { bg: '#1d324d', fg: '#f6e29c', border: '#c9a652' };
    const stRed = { bg: '#742018', fg: '#fae49c', border: '#e0bc62' };
    const n = B.n || '';
    if (n === '图书馆') { mountPlaque('S', '200号图书馆', yTop - 1.8, 6.8, 1.55, stBlue); mountPlaque('W', '图书馆', yTop - 1.8, 4.8, 1.4, stBlue); }
    else if (n === '主楼A座') mountPlaque('W', '主楼 A 座', yTop - 2.0, 6.2, 1.55, stBlue);
    else if (n === '主楼B座') mountPlaque('S', '主楼 B 座', yTop - 2.0, 6.2, 1.55, stBlue);
    else if (n === '主楼C座') mountPlaque('W', '主楼 C 座', yTop - 1.8, 5.6, 1.45, stBlue);
    else if (n === '公共教学区') mountPlaque('S', '公共教学区', yTop - 1.6, 6.4, 1.5, stBlue);
    else if (n === '食堂') { mountPlaque('E', '200号食堂', yTop - 1.2, 5.6, 1.35, stRed); mountPlaque('S', '食堂', yTop - 1.2, 4.2, 1.25, stRed); }
    else if (n === '学生宿舍（1号楼）') mountPlaque('S', '1号学生宿舍', yTop - 1.4, 5.8, 1.35, stRed);
    else if (n === '学生宿舍（2号楼）') mountPlaque('S', '2号学生宿舍', yTop - 1.4, 5.8, 1.35, stRed);
    else if (n === '学生宿舍（3号楼）') mountPlaque('S', '3号学生宿舍', yTop - 1.4, 5.8, 1.35, stRed);
    else if (n === '学生宿舍（4号楼）') mountPlaque('S', '4号学生宿舍', yTop - 1.4, 5.8, 1.35, stRed);
    else if (n === '公共浴室') mountPlaque('E', '公共浴室', yTop - 0.9, 4.4, 1.15, stRed);
    else if (n === '多功能厅') mountPlaque('W', '多功能厅', yTop - 1.1, 4.8, 1.25, stBlue);
    else if (n === '健身房') mountPlaque('S', '健身房', yTop - 1.0, 4.2, 1.15, stBlue);
    else if (n === '昌平校区行政办公区') mountPlaque('W', '行政办公区', yTop - 1.2, 5.4, 1.3, stBlue);
    else if (n === '公寓') mountPlaque('S', '专家公寓', yTop - 1.6, 5.0, 1.35, stBlue);

    OSM_BLDG_BOXES.push({ o: outer, h: [], bb });
    WALK.walls.push({ cx: (bb[0] + bb[2]) * 0.5, cz: (bb[1] + bb[3]) * 0.5, hw: (bb[2] - bb[0]) * 0.5 + 0.4, hd: (bb[3] - bb[1]) * 0.5 + 0.4, rot: 0, poly: outer, holes: [] });
  }
}
