// ===== 05_terrain.js =====
// ---------------------------------------------------------------------------
// 05 燕园真实地形：基于 OpenStreetMap 实测水系岸线、455条校园道路、
//    东操场/五四/二体球场/静园草坪与远景西山（香山/玉泉山轮廓）
// ---------------------------------------------------------------------------

// 预计算空间加速包围盒与网格索引（保证 13 个水体多边形 + 455 条真实路网秒级构建地形）
const _WBOX = OSM_WATERS.map((w) => ({ w, bb: polyBBox(w.o), hbb: w.h.map((hr) => polyBBox(hr)) }));
const _PBOX = OSM_PITCHES.map((p) => ({ p, bb: polyBBox(p.p) }));
const _RCELL = 40;
const _RGRID = new Map();
for (let ri = 0; ri < OSM_ROADS.length; ri++) {
  const rd = OSM_ROADS[ri];
  const bb = polyBBox(rd.p);
  const pad = rd.w * 0.5 + 8;
  const gx0 = Math.floor((bb[0] - pad) / _RCELL), gx1 = Math.floor((bb[2] + pad) / _RCELL);
  const gz0 = Math.floor((bb[1] - pad) / _RCELL), gz1 = Math.floor((bb[3] + pad) / _RCELL);
  for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
    const k = gx + ',' + gz;
    let arr = _RGRID.get(k);
    if (!arr) { arr = []; _RGRID.set(k, arr); }
    arr.push(rd);
  }
}

function waterSD(x, z) {
  let d = 1e6;
  for (let i = 0; i < _WBOX.length; i++) {
    const item = _WBOX[i], bb = item.bb;
    if (x < bb[0] - 14 || x > bb[2] + 14 || z < bb[1] - 14 || z > bb[3] + 14) continue;
    let dw = sdPoly(x, z, item.w.o);
    // 扣除湖中岛屿孔洞（使湖心岛高出水面）
    for (let h = 0; h < item.w.h.length; h++) {
      const hbb = item.hbb[h];
      if (x >= hbb[0] - 10 && x <= hbb[2] + 10 && z >= hbb[1] - 10 && z <= hbb[3] + 10) {
        const dh = sdPoly(x, z, item.w.h[h]);
        dw = Math.max(dw, -dh);
      }
    }
    if (dw < d) d = dw;
  }
  return d;
}

function roadSD(x, z) {
  const arr = _RGRID.get(Math.floor(x / _RCELL) + ',' + Math.floor(z / _RCELL));
  if (!arr) return 1e6;
  let best = 1e6;
  for (let i = 0; i < arr.length; i++) {
    const R = arr[i], hw = R.w * 0.5, pts = R.p;
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      const d = sdSeg(a[0], a[1], b[0], b[1], x, z) - hw;
      if (d < best) best = d;
    }
  }
  return best;
}

function terrainH(x, z) {
  let h = 1.15 + (fbm(x * 0.008 + 13, z * 0.008 + 7, 3) - 0.5) * 0.55;

  // 校园自然山丘（钟亭北山、博雅塔土坡、花神庙微坡、燕南园坡）
  for (const H of HILLS) {
    const d2 = (x - H.x) * (x - H.x) + (z - H.z) * (z - H.z);
    if (d2 < H.r * H.r * 5) h += H.h * Math.exp(-d2 / (H.r * H.r * 0.85));
  }

  // 平坦区强制压平（操场、静园、广场与主要楼群基底）
  for (const F of FLATS) {
    const d = sdBoxRot(x, z, F.x, F.z, F.hw, F.hd, 0);
    if (d < 20) h = lerp(h, F.h, 1 - smooth(-4, 20, d));
  }

  // 真实水系精确下挖（忠实再现未名湖、荷花池、红湖、勺海、鸣鹤园、镜春园、朗润园岸线）
  const wd = waterSD(x, z);
  if (wd < 6) {
    const t = smooth(-5.5, 5.5, wd);
    const bed = -2.1 - 0.45 * fbm(x * 0.045, z * 0.045, 2);
    h = lerp(bed, h, t);
  }

  // 未名湖湖心岛微隆起（湖心岛在 OSM 中作为半岛伸入未名湖，略抬升使其郁郁葱葱）
  const di = Math.hypot((x - 16) / 36, (z + 8) / 22);
  if (di < 1.1 && wd > -1.5) h += 1.45 * (1 - smooth(0.25, 1.1, di));

  return h;
}

function detailTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n1 = fbm(x * 0.06, y * 0.06, 4);
      const n2 = hash2(x * 3 + 1, y * 5 + 7);
      const v = Math.round(255 * clamp(0.76 + 0.24 * (n1 * 0.7 + n2 * 0.3), 0, 1));
      const i = (y * w + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}

function makeTerrain(detailTex) {
  const step = 3.2;
  const W = WORLD.x1 - WORLD.x0, D = WORLD.z1 - WORLD.z0;
  const nx = Math.round(W / step), nz = Math.round(D / step);
  const g = new THREE.PlaneGeometry(W, D, nx, nz);
  g.rotateX(-Math.PI / 2);
  g.translate(W_CX, 0, W_CZ);

  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cGrass = C('#4c7838'), cRoad = C('#8c887e'), cPlaza = C('#c2bba9');
  const cSand = C('#8b8064'), cBed = C('#273634'), cTrack = C(COL.track), cTurf = C(COL.turf);
  const cJingyuan = C('#408636'), cTennis = C('#2e6c5c'), cCourt = C('#a84d3a');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = terrainH(x, z);
    pos.setY(i, y);

    let c = cGrass;
    if (y < -0.25) c = mixC(cBed, cSand, smooth(-1.6, -0.2, y));
    else if (y < 0.45) c = mixC(cSand, cGrass, smooth(0.05, 0.45, y));

    // 校园核心礼仪广场铺装（图书馆西/东广场、百讲南广场、西门华表广场）
    if (y > 0.35) {
      const dLib = sdBoxRot(x, z, -28, 306, 26, 48, 0);
      const dBj = sdBoxRot(x, z, 98, 554, 38, 32, 0);
      const dBg = sdBoxRot(x, z, -342, 6, 54, 20, 0);
      const dPl = Math.min(dLib, dBj, dBg);
      if (dPl < 3) c = mixC(c, cPlaza, (1 - smooth(-1, 3, dPl)) * 0.9);
    }

    // 真实 OpenStreetMap 运动场、球场与静园大草坪多边形着色
    if (y > 0.3) {
      for (let pi = 0; pi < _PBOX.length; pi++) {
        const it = _PBOX[pi], bb = it.bb;
        if (x < bb[0] || x > bb[2] || z < bb[1] || z > bb[3]) continue;
        if (!pointInPoly(x, z, it.p.p)) continue;
        const k = it.p.k;
        if (k === 'lawn') c = cJingyuan;
        else if (k === 'track') {
          // 东操场与五四体育场：外圈红跑道 + 内部绿茵足球场
          const cx = (bb[0] + bb[2]) * 0.5, cz = (bb[1] + bb[3]) * 0.5;
          const rx = (bb[2] - bb[0]) * 0.5, rz = (bb[3] - bb[1]) * 0.5;
          const inner = Math.hypot((x - cx) / Math.max(1, rx - 13), (z - cz) / Math.max(1, rz - 18));
          c = inner < 0.96 ? cTurf : cTrack;
        } else if (k === 'soccer') c = cTurf;
        else if (k === 'tennis') c = cTennis;
        else if (k === 'basketball' || k === 'volleyball' || k === 'athletics') c = cCourt;
      }
    }

    // 455+ 条真实校园道路与环湖步径着色（燕南园内还原古法修缮的暖灰旧质感洋灰路与青砖庭院步径）
    if (y > 0.25) {
      const inYannan = (x >= -166 && x <= 28 && z >= 462 && z <= 629);
      const rd = roadSD(x, z);
      if (rd < 1.6) {
        const cPath = inYannan ? C('#9b9589') : cRoad;
        c = mixC(c, cPath, (1 - smooth(-0.6, 1.6, rd)) * 0.92);
      } else if (inYannan) {
        // 燕南园古树林荫下温润的深苔草地与青砖小院微肌理
        const moss = fbm(x * 0.09 + 5, z * 0.09 + 11, 2);
        c = mixC(c, C('#3f6832'), 0.28 + 0.18 * moss);
      }
    }

    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();

  const mat = withShadowFade(withClip(withGrassGround(new THREE.MeshStandardMaterial({
    vertexColors: true, map: detailTex, roughness: 0.94, metalness: 0,
  }), 0.14, 0.025, 0.42, 1.35), 0), 0.14);

  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'terrain';
  return mesh;
}

// 燕园外围海淀区背景大地 + 远景北京西山（香山/玉泉山）
function makeOuterAndHills() {
  const group = new THREE.Group();
  const og = new THREE.RingGeometry(490, 12000, 64, 4);
  og.rotateX(-Math.PI / 2);
  og.translate(W_CX, -0.35, W_CZ);
  const omat = withClip(new THREE.MeshStandardMaterial({ color: '#5d6a54', roughness: 0.96, metalness: 0 }), 0.65);
  group.add(new THREE.Mesh(og, omat));

  const mg = new THREE.BufferGeometry();
  const pos = [], nor = [], col = [], idx = [];
  const segs = 120;
  const cBase = C('#4c5d6a'), cPeak = C('#6c7f92');
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU;
    const westMask = Math.pow(Math.max(0, Math.cos(a - Math.PI * 1.18)), 1.6);
    const northMask = Math.pow(Math.max(0, Math.cos(a - Math.PI * 1.52)), 2.2) * 0.72;
    const mask = Math.max(westMask, northMask);
    const r0 = 3600, r1 = 5800;
    const h = mask * (240 + 260 * fbm(Math.cos(a) * 4 + 3, Math.sin(a) * 4 + 7, 4) + 120 * Math.abs(Math.sin(a * 9)));
    pos.push(W_CX + Math.cos(a) * r0, -10, W_CZ + Math.sin(a) * r0, W_CX + Math.cos(a) * r1, h, W_CZ + Math.sin(a) * r1);
    nor.push(-Math.cos(a), 0.35, -Math.sin(a), -Math.cos(a), 0.65, -Math.sin(a));
    col.push(cBase[0], cBase[1], cBase[2], cPeak[0], cPeak[1], cPeak[2]);
  }
  for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  mg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  mg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  mg.setIndex(idx);
  const mmesh = new THREE.Mesh(mg, withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, side: THREE.DoubleSide }), 0.75));
  mmesh.frustumCulled = false;
  group.add(mmesh);
  return group;
}
