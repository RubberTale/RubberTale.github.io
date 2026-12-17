// ===== 05_terrain.js =====
// ---------------------------------------------------------------------------
// 05 北大昌平 200 号地形：实测园区台地、幸福河河道、室外游泳池、田径场/十片篮球场、
//    以及近景北倚天寿山麓苍翠山坡与远景燕山群峰
// ---------------------------------------------------------------------------
const _WBOX = OSM_WATERS.map((w) => ({ w, bb: polyBBox(w.o), hbb: (w.h || []).map((hr) => polyBBox(hr)) }));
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
    const dw = sdPoly(x, z, item.w.o);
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
  // 200 号园区主体为山前微倾台地，北侧（z < -235）紧贴天寿山麓自然抬升！
  let h = 1.2 + (fbm(x * 0.008 + 7, z * 0.008 + 19, 3) - 0.5) * 0.42;

  // 天寿山麓近景山坡（校园北墙外 z < -235 与西北侧虎峪沟山岭，呈现“背靠青山”的真实昌平地貌！）
  if (z < -225) {
    const tN = clamp((-225 - z) / 185, 0, 1);
    const westBoost = 1.0 + 0.55 * clamp((-x + 120) / 520, 0, 1);
    const ridge = 26 * Math.pow(tN, 1.55) * westBoost * (0.72 + 0.45 * fbm(x * 0.012 + 3, z * 0.012 + 5, 3));
    h += ridge;
  }

  // 校内主体区域压平确保楼宇与操场水平贴地
  if (pointInPoly(x, z, OSM_CAMPUS)) {
    h = lerp(h, 1.2, 0.85);
  }

  // 幸福河与 50m 室外游泳池水系精准下挖
  const wd = waterSD(x, z);
  if (wd < 4.5) {
    const t = smooth(-3.5, 4.5, wd);
    const bed = -1.9 - 0.3 * fbm(x * 0.05, z * 0.05, 2);
    h = lerp(bed, h, t);
  }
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
  const step = 3.0;
  const W = WORLD.x1 - WORLD.x0, D = WORLD.z1 - WORLD.z0;
  const nx = Math.round(W / step), nz = Math.round(D / step);
  const g = new THREE.PlaneGeometry(W, D, nx, nz);
  g.rotateX(-Math.PI / 2);
  g.translate(W_CX, 0, W_CZ);

  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cGrass = C('#4c7838'), cMtn = C('#3e6234'), cRoad = C('#8c887e'), cSand = C('#8b8064'), cBed = C('#273634');
  const cTrack = C(COL.track), cTurf = C(COL.turf), cCourt = C('#2e6c5c'), cBball = C('#2a7868'), cLawn = C('#438439');
  const cPoolBed = C('#2c8ec4');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = terrainH(x, z);
    pos.setY(i, y);

    let c = y > 3.5 ? mixC(cGrass, cMtn, clamp((y - 3.5) / 14, 0, 1)) : cGrass;
    if (y < -0.2) {
      const inPool = (x > 34 && x < 72 && z > -222 && z < -158);
      c = inPool ? cPoolBed : mixC(cBed, cSand, smooth(-1.5, -0.2, y));
    } else if (y < 0.45) {
      c = mixC(cSand, cGrass, smooth(0.05, 0.45, y));
    }

    // OSM 运动场、田径跑道、足球场、10 片篮球场与绿地着色
    if (y > 0.3) {
      for (let pi = 0; pi < _PBOX.length; pi++) {
        const it = _PBOX[pi], bb = it.bb;
        if (x < bb[0] || x > bb[2] || z < bb[1] || z > bb[3]) continue;
        if (!pointInPoly(x, z, it.p.p)) continue;
        const k = it.p.k;
        if (k === 'track') c = cTrack;
        else if (k === 'soccer') c = cTurf;
        else if (k === 'basketball') c = cBball;
        else if (k === 'lawn') c = cLawn;
        else c = cCourt;
      }
      // 道路着色
      const rd = roadSD(x, z);
      if (rd < 1.5) {
        c = mixC(c, cRoad, (1 - smooth(-0.6, 1.5, rd)) * 0.92);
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

// 昌平北倚天寿山 / 燕山余脉雄浑远景群山 + 十三陵盆地大地
function makeOuterAndHills() {
  const group = new THREE.Group();
  const og = new THREE.RingGeometry(430, 11000, 64, 4);
  og.rotateX(-Math.PI / 2);
  og.translate(W_CX, -0.35, W_CZ);
  const omat = withClip(new THREE.MeshStandardMaterial({ color: '#5b6852', roughness: 0.96, metalness: 0 }), 0.65);
  group.add(new THREE.Mesh(og, omat));

  // 天寿山近山屏风 + 燕山远山环幕（北/西北/东北方向巍峨连绵，还原 200 号背靠青山的壮阔观感！）
  const rings = [
    { r0: 950, r1: 2200, hBase: 160, hVar: 190, cA: '#435846', cB: '#5c7260' },
    { r0: 2600, r1: 5200, hBase: 320, hVar: 340, cA: '#4c5d6a', cB: '#708496' },
  ];
  for (const R of rings) {
    const mg = new THREE.BufferGeometry();
    const pos = [], nor = [], col = [], idx = [];
    const segs = 120;
    const cBase = C(R.cA), cPeak = C(R.cB);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU;
      // z < 0 is North (a ≈ -PI/2 = 1.5*PI): Tianshou Mountains wrap West -> North -> Northeast!
      const northMask = Math.pow(Math.max(0, Math.cos(a - Math.PI * 1.48)), 1.35);
      const westMask = Math.pow(Math.max(0, Math.cos(a - Math.PI * 1.15)), 1.6) * 0.85;
      const mask = Math.max(northMask, westMask);
      const h = mask * (R.hBase + R.hVar * fbm(Math.cos(a) * 3.8 + 2, Math.sin(a) * 3.8 + 9, 4) + 75 * Math.abs(Math.sin(a * 7)));
      pos.push(W_CX + Math.cos(a) * R.r0, -12, W_CZ + Math.sin(a) * R.r0, W_CX + Math.cos(a) * R.r1, h, W_CZ + Math.sin(a) * R.r1);
      nor.push(-Math.cos(a), 0.35, -Math.sin(a), -Math.cos(a), 0.65, -Math.sin(a));
      col.push(cBase[0], cBase[1], cBase[2], cPeak[0], cPeak[1], cPeak[2]);
    }
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    mg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    mg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    mg.setIndex(idx);
    const mmesh = new THREE.Mesh(mg, withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, side: THREE.DoubleSide }), 0.72));
    mmesh.frustumCulled = false;
    group.add(mmesh);
  }
  return group;
}
