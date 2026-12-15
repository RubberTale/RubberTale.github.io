// ===== 08_flora.js =====
// ---------------------------------------------------------------------------
// 08 燕园四季林木、飘落粒子（春花/秋叶/冬雪）、未名湖游鸭/冬日滑冰者与环境音效
// ---------------------------------------------------------------------------
const WIND_U = { uTime: { value: 0 }, uWind: { value: 0.45 } };

function withWindSway(mat, amp) {
  const prev = mat.onBeforeCompile;
  const A = amp || 0.28;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.uniforms.uWindTime = WIND_U.uTime;
    shader.uniforms.uWindAmp = WIND_U.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWindTime, uWindAmp;')
      .replace('#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        'float _wh = max(0.0, transformed.y - 1.5);\n' +
        'vec3 _wp = vec3(0.0);\n' +
        '#ifdef USE_INSTANCING\n  _wp = instanceMatrix[3].xyz;\n#endif\n' +
        'float _ph = uWindTime * 1.65 + _wp.x * 0.09 + _wp.z * 0.07 + transformed.y * 0.35;\n' +
        'transformed.x += sin(_ph) * _wh * 0.048 * uWindAmp * ' + A.toFixed(2) + ';\n' +
        'transformed.z += cos(_ph * 0.82) * _wh * 0.036 * uWindAmp * ' + A.toFixed(2) + ';');
  };
  return mat;
}

// 构造 4 种优雅的树冠/树干原型几何（合并为 InstancedMesh，千棵树只需 8 次 Draw Call）
function makeTreePrototypes() {
  const mkCrown = (blobs) => {
    const b = new MB();
    const white = [1, 1, 1];
    for (const [cx, cy, cz, rx, ry, rz] of blobs) {
      b.sphere(cx, cy, cz, rx, ry, rz, 7, 5, white);
    }
    return b.build();
  };
  const mkTrunk = (h, r0, r1, branches) => {
    const b = new MB();
    const bark = C('#5b4332');
    b.cyl(0, -0.4, 0, r0, r1, h, 7, bark);
    if (branches) {
      for (const [ang, y0, len, tilt] of branches) {
        b.push().translate(0, y0, 0).rotY(ang).rotZ(tilt);
        b.cyl(0, 0, 0, r1 * 0.72, r1 * 0.28, len, 5, bark);
        b.pop();
      }
    }
    return b.build();
  };

  // 1. 银杏（修长宝塔/扇形金冠）
  const ginkgoTrunk = mkTrunk(5.2, 0.32, 0.16, [[0.4, 3.0, 2.4, 0.55], [2.5, 3.4, 2.2, 0.52], [4.6, 3.2, 2.3, 0.54]]);
  const ginkgoCrown = mkCrown([
    [0, 6.2, 0, 2.8, 2.2, 2.8], [0, 8.6, 0, 2.3, 2.1, 2.3], [0, 10.6, 0, 1.5, 1.7, 1.5],
    [1.6, 6.5, 0.9, 1.8, 1.6, 1.8], [-1.5, 6.8, -1.0, 1.8, 1.6, 1.8], [-0.8, 7.2, 1.5, 1.7, 1.5, 1.7],
  ]);

  // 2. 垂柳（未名湖标志飘逸垂枝）
  const willowTrunk = mkTrunk(3.8, 0.36, 0.20, [[0.2, 2.5, 2.6, 0.78], [2.2, 2.6, 2.8, 0.82], [4.4, 2.4, 2.5, 0.75]]);
  const willowBlobs = [[0, 6.4, 0, 3.6, 2.2, 3.6]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    willowBlobs.push([Math.cos(a) * 2.8, 4.1, Math.sin(a) * 2.8, 1.25, 2.7, 1.25]);
  }
  const willowCrown = mkCrown(willowBlobs);

  // 3. 常青古松（钟亭/花神庙/斯诺墓/博雅塔）
  const pineTrunk = mkTrunk(5.0, 0.34, 0.18, [[0.8, 3.2, 2.2, 0.65], [3.6, 3.6, 2.0, 0.6]]);
  const pineCrown = mkCrown([
    [0, 5.2, 0, 3.2, 1.2, 3.2], [0, 7.0, 0, 2.7, 1.15, 2.7], [0, 8.6, 0, 2.1, 1.1, 2.1], [0, 9.9, 0, 1.3, 1.0, 1.3],
    [1.8, 5.8, -1.0, 1.7, 0.9, 1.7], [-1.7, 6.3, 1.1, 1.7, 0.9, 1.7],
  ]);

  // 4. 阔叶乔木 / 玉兰海棠（丰满圆冠）
  const broadTrunk = mkTrunk(4.2, 0.30, 0.16, [[0.3, 2.8, 2.2, 0.65], [2.4, 3.0, 2.1, 0.6], [4.5, 2.7, 2.3, 0.68]]);
  const broadCrown = mkCrown([
    [0, 6.6, 0, 3.3, 2.5, 3.3], [1.9, 5.9, 1.1, 2.2, 1.9, 2.2], [-1.8, 6.1, -1.2, 2.2, 1.9, 2.2],
    [-1.4, 6.4, 1.6, 2.0, 1.8, 2.0], [1.4, 6.8, -1.5, 2.0, 1.8, 2.0],
  ]);

  return {
    ginkgo: { trunk: ginkgoTrunk, crown: ginkgoCrown },
    willow: { trunk: willowTrunk, crown: willowCrown },
    pine: { trunk: pineTrunk, crown: pineCrown },
    broad: { trunk: broadTrunk, crown: broadCrown },
  };
}

// 检查某坐标是否避开全部 230 栋 OSM 实测建筑、11 片运动场/静园草坪、455 条真实道路与水面
function canPlantTree(x, z, allowShore) {
  if (!pointInPoly(x, z, OSM_CAMPUS)) return false;
  const h = terrainH(x, z);
  if (h < (allowShore ? 0.38 : 0.72)) return false;
  if (roadSD(x, z) < 1.8) return false;
  // 避开所有真实运动场、球场与静园中心草坪
  for (let i = 0; i < _PBOX.length; i++) {
    const it = _PBOX[i], bb = it.bb;
    if (x >= bb[0] - 2 && x <= bb[2] + 2 && z >= bb[1] - 2 && z <= bb[3] + 2) {
      if (pointInPoly(x, z, it.p.p)) return false;
    }
  }
  // 避开核心礼仪广场（含办公楼前华表草坪、百讲建筑本体与东南喷泉前广场、图书馆西门与东门石狮礼仪大广场及观景主轴！）
  if (x >= 32 && x <= 122 && z >= 469 && z <= 576) return false;
  if (x >= 64 && x <= 140 && z >= 515 && z <= 587) return false;
  if (sdBoxRot(x, z, -28, 306, 22, 38, 0) < 0) return false;
  if (sdBoxRot(x, z, 118, 305, 48, 38, 0) < 0) return false;
  if (sdBoxRot(x, z, -342, 6, 56, 30, 0) < 0) return false;
  // 花神庙小门脸湖畔观景视线与通往斯诺墓的小径留白，其余周边密植松林以还原“万绿丛中一点红”
  if (Math.hypot(x - 56.5, z - 56.5) < 10.5 || Math.hypot(x - 58.5, z - 66) < 6.2 || Math.hypot(x - 57.5, z - 80.5) < 5.0) return false;
  // 避开全部 230 栋 OSM 真实建筑多边形（带 2.6m 缓冲，且允许中庭留白）
  for (let i = 0; i < OSM_BLDG_BOXES.length; i++) {
    const b = OSM_BLDG_BOXES[i], bb = b.bb;
    if (x < bb[0] - 2.8 || x > bb[2] + 2.8 || z < bb[1] - 2.8 || z > bb[3] + 2.8) continue;
    if (sdPoly(x, z, b.o) < 2.6) {
      // 若落在大中庭孔洞内且远离内墙则允许留树
      let inHole = false;
      for (let hi = 0; hi < b.h.length; hi++) if (sdPoly(x, z, b.h[hi]) < -3.5) { inHole = true; break; }
      if (!inHole) return false;
    }
  }
  // 避开 S 级精雕地标碰撞盒
  for (const w of WALK.walls) {
    if (w.poly) continue;
    if (sdBoxRot(x, z, w.cx, w.cz, w.hw + 3.0, w.hd + 3.0, w.rot) < 0) return false;
  }
  return true;
}

function makeFlora(dens) {
  const rand = mulberry32(18980504);
  const protos = makeTreePrototypes();
  const lists = { ginkgo: [], willow: [], pine: [], broad: [], blossom: [] };

  const pushTree = (kind, x, z, sc) => {
    const y = terrainH(x, z);
    lists[kind].push({ x, y, z, s: sc, rot: rand() * TAU, v: 0.85 + rand() * 0.3 });
  };

  // 1. 西校门外侧银杏大道（止于校友桥以西，不遮挡办公楼前华表草坪！）+ 图书馆前与理教大道银杏群
  for (let x = -414; x <= -376; x += 11) {
    if (Math.abs(x + 393) < 12) continue;
    pushTree('ginkgo', x, -7, 0.95 + rand() * 0.25);
    pushTree('ginkgo', x, 19, 0.95 + rand() * 0.25);
  }
  for (let z = 240; z <= 370; z += 15) {
    if (canPlantTree(-48, z)) pushTree('ginkgo', -48, z, 0.95 + rand() * 0.28);
    if (canPlantTree(106, z)) pushTree('ginkgo', 106, z, 0.9 + rand() * 0.26);
  }
  for (let z = 290; z <= 640; z += 22) {
    if (canPlantTree(230, z)) pushTree('ginkgo', 230, z, 0.88 + rand() * 0.26);
    if (canPlantTree(255, z)) pushTree('ginkgo', 255, z, 0.88 + rand() * 0.26);
  }

  // 2. 环未名湖、镜春园、朗润园、鸣鹤园岸边垂柳
  const shoreStep = Math.round(520 * dens);
  for (let i = 0; i < shoreStep; i++) {
    const x = lerp(-430, 260, rand());
    const z = lerp(-340, 260, rand());
    const wd = waterSD(x, z);
    if (wd > 1.2 && wd < 11.5 && canPlantTree(x, z, true)) {
      pushTree('willow', x, z, 0.95 + rand() * 0.42);
    }
  }
  // 未名湖湖心岛翠柳与古松（实测中心 58, -18）
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    const ix = 58 + Math.cos(a) * (15 + rand() * 12), iz = -18 + Math.sin(a) * (9 + rand() * 8);
    if (Math.hypot(ix - 58, iz + 18) > 6.5 && terrainH(ix, iz) > 0.5) {
      pushTree(i % 3 === 0 ? 'pine' : 'willow', ix, iz, 0.85 + rand() * 0.36);
    }
  }

  // 3. 静园草坪两侧（实测 -140, 302）玉兰/海棠/桃花
  for (let z = 230; z <= 374; z += 12) {
    pushTree('blossom', -176, z, 0.86 + rand() * 0.26);
    pushTree('blossom', -104, z, 0.86 + rand() * 0.26);
  }
  for (let i = 0; i < Math.round(90 * dens); i++) {
    const x = lerp(-340, 280, rand()), z = lerp(-120, 620, rand());
    if (canPlantTree(x, z)) pushTree('blossom', x, z, 0.82 + rand() * 0.34);
  }

  // 4. 古松翠柏（钟亭北山、花神庙与斯诺墓密林山坡、博雅塔土丘、燕南园、鸣鹤/镜春/朗润）
  const pineZones = [
    [-12, -118, 44, 36], [59, 86, 36, 46], [96, 94, 28, 28], [186, 79, 38, 28],
    [-103, 558, 86, 48], [-350, -140, 82, 34], [93, -213, 82, 34], [-108, -240, 82, 34],
  ];
  for (const [cx, cz, rad, cnt] of pineZones) {
    const n = Math.round(cnt * dens);
    for (let i = 0; i < n; i++) {
      const a = rand() * TAU, r = Math.sqrt(rand()) * rad;
      const px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r;
      if (canPlantTree(px, pz)) pushTree('pine', px, pz, 0.92 + rand() * 0.48);
    }
  }

  // 5. 全校其余林荫区阔叶乔木（梧桐/国槐/红枫）
  const totalBroad = Math.round(980 * dens);
  for (let i = 0; i < totalBroad * 3 && lists.broad.length < totalBroad; i++) {
    const x = lerp(WORLD.x0 + 35, WORLD.x1 - 35, rand());
    const z = lerp(WORLD.z0 + 35, WORLD.z1 - 35, rand());
    if (canPlantTree(x, z)) {
      const k = rand() < 0.26 ? 'ginkgo' : rand() < 0.38 ? 'pine' : 'broad';
      pushTree(k, x, z, 0.88 + rand() * 0.52);
    }
  }

  // 构建 InstancedMesh 群组
  const group = new THREE.Group();
  const trunkMat = withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0 }), 0.25);
  const crownMats = {};
  const speciesSpec = [
    { key: 'ginkgo', proto: protos.ginkgo, amp: 0.45, col: '#e8b62c' },
    { key: 'willow', proto: protos.willow, amp: 0.85, col: '#a4a242' },
    { key: 'pine', proto: protos.pine, amp: 0.22, col: '#2f5a34' },
    { key: 'broad', proto: protos.broad, amp: 0.52, col: '#c45b28' },
    { key: 'blossom', proto: protos.broad, amp: 0.58, col: '#d47434' },
  ];

  const dummy = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  const crownMeshes = {};

  for (const sp of speciesSpec) {
    const arr = lists[sp.key];
    if (!arr.length) continue;
    const tMesh = new THREE.InstancedMesh(sp.proto.trunk, trunkMat, arr.length);
    const cMat = withWindSway(withClip(new THREE.MeshStandardMaterial({
      color: sp.col, roughness: 0.86, metalness: 0,
    }), sp.key === 'pine' ? 0.92 : 0.72), sp.amp);
    crownMats[sp.key] = cMat;
    const cMesh = new THREE.InstancedMesh(sp.proto.crown, cMat, arr.length);
    cMesh.castShadow = true; cMesh.receiveShadow = true;
    tMesh.castShadow = true;

    for (let i = 0; i < arr.length; i++) {
      const t = arr[i];
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.s, t.s * (0.92 + (t.v - 0.85) * 0.6), t.s);
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);
      cMesh.setMatrixAt(i, dummy.matrix);
      tmpCol.setRGB(t.v, t.v * (0.94 + (i % 5) * 0.025), t.v * 0.92);
      cMesh.setColorAt(i, tmpCol);
    }
    tMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
    if (cMesh.instanceColor) cMesh.instanceColor.needsUpdate = true;
    group.add(tMesh, cMesh);
    crownMeshes[sp.key] = cMesh;
  }

  // ---- 镜春园 & 朗润园夏日荷塘 ----
  const lotusGroup = new THREE.Group();
  const padGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.05, 8);
  const padMat = withClip(new THREE.MeshStandardMaterial({ color: '#3b7d3b', roughness: 0.8 }), 0);
  const flGeo = new THREE.SphereGeometry(0.28, 6, 5);
  const flMat = withClip(new THREE.MeshStandardMaterial({ color: '#f4a4be', roughness: 0.6 }), 0);
  const lotusPts = [];
  const jingPond = LAKES.find((l) => l.id === 'jingchun') || LAKES[0];
  const langPond = LAKES.find((l) => l.id === 'langrun') || LAKES[0];
  for (let i = 0; i < 90; i++) {
    const pond = i < 50 ? jingPond : langPond;
    const a = rand() * TAU, r = 0.25 + rand() * 0.62;
    const lx = pond.x + Math.cos(a) * pond.rx * r, lz = pond.z + Math.sin(a) * pond.rz * r;
    if (terrainH(lx, lz) < -0.35) lotusPts.push([lx, lz, 0.7 + rand() * 0.65]);
  }
  if (lotusPts.length) {
    const pads = new THREE.InstancedMesh(padGeo, padMat, lotusPts.length);
    const fls = new THREE.InstancedMesh(flGeo, flMat, Math.ceil(lotusPts.length / 3));
    let fi = 0;
    for (let i = 0; i < lotusPts.length; i++) {
      const [lx, lz, sc] = lotusPts[i];
      dummy.position.set(lx, 0.05, lz); dummy.rotation.set(0, rand() * TAU, 0); dummy.scale.set(sc, 1, sc);
      dummy.updateMatrix(); pads.setMatrixAt(i, dummy.matrix);
      if (i % 3 === 0 && fi < fls.count) {
        dummy.position.set(lx, 0.32, lz); dummy.scale.set(sc * 0.8, sc * 1.1, sc * 0.8);
        dummy.updateMatrix(); fls.setMatrixAt(fi++, dummy.matrix);
      }
    }
    pads.instanceMatrix.needsUpdate = true; fls.instanceMatrix.needsUpdate = true;
    lotusGroup.add(pads, fls);
  }
  group.add(lotusGroup);

  // ---- 四季飘落粒子（柔和圆形精灵：春花瓣 / 秋银杏叶 / 冬飞雪）----
  const P_CNT = Math.round(1400 * dens);
  const pPos = new Float32Array(P_CNT * 3);
  const pPhase = new Float32Array(P_CNT);
  for (let i = 0; i < P_CNT; i++) {
    pPos[i * 3] = lerp(-460, 500, rand());
    pPos[i * 3 + 1] = lerp(1, 58, rand());
    pPos[i * 3 + 2] = lerp(-420, 880, rand());
    pPhase[i] = rand() * TAU;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const dotTex = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.82)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  const pMat = new THREE.PointsMaterial({ color: '#f2c640', map: dotTex, size: 1.45, transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.05 });
  const particles = new THREE.Points(pGeo, pMat);
  particles.frustumCulled = false;
  group.add(particles);

  // ---- 未名湖鲜活生态：春夏秋游弋野鸭 / 冬季冰场滑冰者 ----
  const duckGroup = new THREE.Group();
  const ducks = [];
  const duckBodyGeo = new THREE.SphereGeometry(0.45, 7, 5);
  const duckHeadGeo = new THREE.SphereGeometry(0.24, 6, 5);
  const duckMat = new THREE.MeshStandardMaterial({ color: '#7a5c44', roughness: 0.8 });
  const duckHeadMat = new THREE.MeshStandardMaterial({ color: '#22664a', roughness: 0.7 });
  for (let i = 0; i < 10; i++) {
    const dg = new THREE.Group();
    const b = new THREE.Mesh(duckBodyGeo, duckMat); b.scale.set(0.8, 0.55, 1.3);
    const h = new THREE.Mesh(duckHeadGeo, duckHeadMat); h.position.set(0, 0.34, 0.42);
    dg.add(b, h);
    duckGroup.add(dg);
    ducks.push({ mesh: dg, cx: -65 + (i % 3) * 35, cz: 15 + Math.floor(i / 3) * 20, rx: 14 + (i % 4) * 5, rz: 9 + (i % 3) * 4, spd: 0.14 + (i % 5) * 0.03, ph: i * 1.1 });
  }
  group.add(duckGroup);

  // 冬日未名湖冰场滑冰者（彩衣剪影，在冰面上优雅画 8 字滑行！）
  const skaterGroup = new THREE.Group();
  const skaters = [];
  const coatCols = ['#d9382c', '#2b6cb0', '#e6a828', '#2f855a', '#b83280', '#dd6b20', '#4c51bf', '#319795'];
  const skBodyGeo = new THREE.CylinderGeometry(0.22, 0.32, 1.15, 7);
  const skHeadGeo = new THREE.SphereGeometry(0.22, 6, 5);
  for (let i = 0; i < 16; i++) {
    const sg = new THREE.Group();
    const bm = new THREE.Mesh(skBodyGeo, new THREE.MeshStandardMaterial({ color: coatCols[i % coatCols.length], roughness: 0.7 }));
    bm.position.y = 0.72;
    const hm = new THREE.Mesh(skHeadGeo, new THREE.MeshStandardMaterial({ color: '#f2d0b4', roughness: 0.7 }));
    hm.position.y = 1.48;
    sg.add(bm, hm);
    skaterGroup.add(sg);
    skaters.push({
      mesh: sg, cx: -85 + (i % 4) * 22, cz: 8 + Math.floor(i / 4) * 14 - 16,
      rx: 18 + (i % 3) * 8, rz: 12 + (i % 4) * 5, spd: 0.32 + (i % 5) * 0.07, ph: i * 0.9,
    });
  }
  skaterGroup.visible = false;
  group.add(skaterGroup);

  let curSeasonId = 2;
  function applySeason(seasonObj) {
    curSeasonId = seasonObj.id;
    crownMats.ginkgo.color.set(seasonObj.leafGinkgo);
    crownMats.willow.color.set(seasonObj.leafWillow);
    crownMats.broad.color.set(seasonObj.leafDecid);
    crownMats.blossom.color.set(seasonObj.leafBlossom);
    crownMats.pine.color.set(seasonObj.id === 3 ? '#3a6246' : '#2f5a34');

    // 荷塘春夏盛放，秋冬收歇
    lotusGroup.visible = (seasonObj.id === 0 || seasonObj.id === 1);
    // 冬季切换为冰场滑冰者，其余季节为未名湖游鸭
    duckGroup.visible = (seasonObj.id !== 3);
    skaterGroup.visible = (seasonObj.id === 3);

    // 粒子风格切换
    if (seasonObj.particle === 'none') {
      particles.visible = false;
    } else {
      particles.visible = true;
      if (seasonObj.particle === 'petal') { pMat.color.set('#f8c4d4'); pMat.size = 1.0; pMat.opacity = 0.85; }
      else if (seasonObj.particle === 'leaf') { pMat.color.set('#f0bd30'); pMat.size = 1.2; pMat.opacity = 0.92; }
      else { pMat.color.set('#f4f8ff'); pMat.size = 1.35; pMat.opacity = 0.9; }
    }
  }

  function update(dt, time, wind) {
    WIND_U.uTime.value = time;
    WIND_U.uWind.value = wind;

    // 粒子随风飘落
    if (particles.visible) {
      const pos = pGeo.attributes.position.array;
      const fallSpd = curSeasonId === 3 ? 4.2 : 2.1;
      const drift = (0.8 + wind * 3.8) * (curSeasonId === 3 ? 0.8 : 1.3);
      for (let i = 0; i < P_CNT; i++) {
        const ph = pPhase[i];
        pos[i * 3] += (Math.sin(time * 0.9 + ph) * 1.4 + drift) * dt;
        pos[i * 3 + 1] -= (fallSpd + Math.sin(ph * 3) * 0.5) * dt;
        pos[i * 3 + 2] += Math.cos(time * 0.7 + ph) * 1.1 * dt;
        if (pos[i * 3 + 1] < 0.6) {
          pos[i * 3 + 1] = 48 + (i % 12);
          pos[i * 3] = lerp(-460, 480, hash2(i, Math.floor(time)));
        }
        if (pos[i * 3] > 500) pos[i * 3] = -460;
      }
      pGeo.attributes.position.needsUpdate = true;
    }

    // 未名湖游鸭动画
    if (duckGroup.visible) {
      for (const d of ducks) {
        const a = time * d.spd + d.ph;
        const nx = d.cx + Math.cos(a) * d.rx;
        const nz = d.cz + Math.sin(a) * d.rz;
        const dx = -Math.sin(a) * d.rx, dz = Math.cos(a) * d.rz;
        d.mesh.position.set(nx, 0.08 + Math.sin(time * 3 + d.ph) * 0.03, nz);
        d.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }

    // 冬日冰场滑冰者优雅 8 字轨迹
    if (skaterGroup.visible) {
      for (const s of skaters) {
        const a = time * s.spd + s.ph;
        const nx = s.cx + Math.cos(a) * s.rx;
        const nz = s.cz + Math.sin(a * 2) * s.rz * 0.55;
        const dx = -Math.sin(a) * s.rx, dz = Math.cos(a * 2) * s.rz * 1.1;
        s.mesh.position.set(nx, 0.06, nz);
        s.mesh.rotation.y = Math.atan2(dx, dz);
        s.mesh.rotation.z = Math.sin(a * 2) * 0.14; // 压弯倾斜姿态
      }
    }
  }

  return { group, applySeason, update };
}

// ---- 纯 Web Audio API 零依赖燕园环境音（轻风拂柳 + 湖波 + 远钟声）----
function makeAmbientAudio() {
  let ctx = null, gain = null, filter = null, on = false, bellTimer = 0;
  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.950 * b2 + w * 0.048;
      ch[i] = (b0 + b1 + b2) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = 340; filter.Q.value = 0.8;
    gain = ctx.createGain(); gain.gain.value = 0;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start();
    return true;
  }
  function chime() {
    if (!ctx || !on) return;
    const now = ctx.currentTime;
    for (const [freq, amp, dec] of [[220, 0.045, 5.2], [440.5, 0.022, 3.6], [659.2, 0.012, 2.4]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(amp, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dec);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + dec + 0.1);
    }
  }
  return {
    toggle() {
      if (!ctx && !init()) return false;
      if (ctx.state === 'suspended') ctx.resume();
      on = !on;
      gain.gain.setTargetAtTime(on ? 0.16 : 0.0, ctx.currentTime, 0.4);
      if (on) chime();
      return on;
    },
    update(dt, wind, isWinter) {
      if (!on || !ctx) return;
      filter.frequency.setTargetAtTime(isWinter ? 460 + wind * 320 : 260 + wind * 240, ctx.currentTime, 0.25);
      gain.gain.setTargetAtTime(0.08 + wind * 0.16, ctx.currentTime, 0.25);
      bellTimer += dt;
      if (bellTimer > 28) { bellTimer = 0; chime(); }
    },
  };
}
