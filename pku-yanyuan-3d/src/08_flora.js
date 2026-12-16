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

// ---- 校园人物原型：百周年纪念讲堂外背书包赶往图书馆自习的女学生 ----
function makeCampusStudent() {
  const group = new THREE.Group();
  group.name = 'campusStudent';

  // 1. 实测真实路线：百周年纪念讲堂东南前广场（45°柱廊与旱喷泉之间）→ 讲堂东侧主干道（OSM #4）→ 图书馆东门石狮广场 → 拾级而上入馆自习
  const rawPts = [
    [82.5, 566.5],
    [95.5, 557.5],
    [108.5, 545.5],
    [122.0, 532.0],
    [136.0, 524.5],
    [134.0, 484.0],
    [131.0, 415.0],
    [129.0, 350.0],
    [126.0, 307.0],
    [112.0, 307.0],
    [92.0, 307.0],
    [82.5, 307.0],
    [76.2, 307.0],
  ];

  // 对折线拐角进行 Catmull-Rom 细化采样并按弧长建表，保证匀速前行、转弯自然不僵硬
  const curve = new THREE.CatmullRomCurve3(
    rawPts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'centripetal',
    0.45
  );
  const SAMPLES = 420;
  const pathPts = [];
  const cumLen = [0];
  let totalLen = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const p = curve.getPoint(i / SAMPLES);
    pathPts.push(p);
    if (i > 0) {
      totalLen += Math.hypot(p.x - pathPts[i - 1].x, p.z - pathPts[i - 1].z);
      cumLen.push(totalLen);
    }
  }

  function samplePath(s) {
    const sc = clamp(s, 0, totalLen);
    let lo = 0, hi = SAMPLES;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumLen[mid] <= sc) lo = mid;
      else hi = mid;
    }
    const segL = Math.max(1e-5, cumLen[hi] - cumLen[lo]);
    const t = (sc - cumLen[lo]) / segL;
    const a = pathPts[lo], b = pathPts[hi];
    const x = lerp(a.x, b.x, t);
    const z = lerp(a.z, b.z, t);
    const a0 = pathPts[Math.max(0, lo - 2)];
    const b0 = pathPts[Math.min(SAMPLES, hi + 2)];
    const yaw = Math.atan2(b0.x - a0.x, b0.z - a0.z);
    return { x, z, yaw };
  }

  // 路线地面高程：精确贴合百讲广场花岗岩铺装 (+0.075) 与图书馆东门十级花岗岩台阶 (0 -> +1.92)
  function studentGroundY(x, z) {
    let y = terrainH(x, z);
    if (x >= 56 && x <= 141 && z >= 505 && z <= 585) {
      y = Math.max(y, terrainH(82, 526) + 0.075);
    }
    if (z >= 286 && z <= 328 && x >= 74 && x <= 93) {
      const libY0 = terrainH(52, 307);
      const stairT = clamp((91.5 - x) / (91.5 - 82.8), 0, 1);
      y = Math.max(y, libY0 + stairT * 1.92);
    }
    return y;
  }

  // 2. 材质（支持四季低饱和学院风换装与平滑淡入淡出）
  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: '#f1ccb0', roughness: 0.72, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: '#241c19', roughness: 0.46, metalness: 0.08 }),
    tie: new THREE.MeshStandardMaterial({ color: '#a8362e', roughness: 0.75 }),
    coat: new THREE.MeshStandardMaterial({ color: '#c8a882', roughness: 0.84, metalness: 0.02 }),
    shirt: new THREE.MeshStandardMaterial({ color: '#f5f1e8', roughness: 0.86 }),
    skirt: new THREE.MeshStandardMaterial({ color: '#2c3b52', roughness: 0.86 }),
    leg: new THREE.MeshStandardMaterial({ color: '#2b2e38', roughness: 0.84 }),
    sock: new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.85 }),
    shoe: new THREE.MeshStandardMaterial({ color: '#efece4', roughness: 0.72 }),
    sole: new THREE.MeshStandardMaterial({ color: '#c4beb2', roughness: 0.88 }),
    pack: new THREE.MeshStandardMaterial({ color: '#465d6e', roughness: 0.82 }),
    packTrim: new THREE.MeshStandardMaterial({ color: '#2f3f4c', roughness: 0.78 }),
    zipper: new THREE.MeshStandardMaterial({ color: '#d4bd8a', roughness: 0.35, metalness: 0.65 }),
    bottle: new THREE.MeshStandardMaterial({ color: '#d9e3e8', roughness: 0.32, metalness: 0.45 }),
    bookA: new THREE.MeshStandardMaterial({ color: '#8f2c24', roughness: 0.74 }),
    bookB: new THREE.MeshStandardMaterial({ color: '#395a78', roughness: 0.76 }),
    bookC: new THREE.MeshStandardMaterial({ color: '#e6d8b5', roughness: 0.82 }),
    pages: new THREE.MeshStandardMaterial({ color: '#f6f2e7', roughness: 0.90 }),
    scarf: new THREE.MeshStandardMaterial({ color: '#eee5d5', roughness: 0.90 }),
  };
  const allBodyMats = Object.values(mats);

  function mk(geo, mat, cast) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast !== false;
    m.receiveShadow = true;
    return m;
  }

  // 根容器（+Z 为前进方向，+X 为人物左侧，-X 为人物右侧，-Z 为背部）
  const root = new THREE.Group();
  group.add(root);

  // 脚底柔和接触阴影贴片（确保近景 4m 审视时牢牢贴地、绝不悬空）
  const shTex = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(12,16,24,0.44)');
    gr.addColorStop(0.55, 'rgba(12,16,24,0.18)');
    gr.addColorStop(1, 'rgba(12,16,24,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shTex, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  });
  const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  root.add(shadowDisc);

  // 骨盆与全身主枢轴（总身高约 1.64m）
  const body = new THREE.Group();
  body.position.y = 0.86;
  root.add(body);

  // ---- 下装：A字百褶及膝裙 ----
  const skirt = mk(new THREE.CylinderGeometry(0.136, 0.242, 0.44, 16), mats.skirt);
  skirt.scale.set(1.06, 1.0, 0.88);
  skirt.position.set(0, -0.17, 0);
  body.add(skirt);

  // ---- 关节化双腿（髋关节 + 膝关节弯曲 + 脚踝短袜 + 白色帆布运动鞋）----
  function buildLeg(sideX) {
    const hip = new THREE.Group();
    hip.position.set(sideX, -0.02, 0);
    const thigh = mk(new THREE.CylinderGeometry(0.060, 0.048, 0.40, 10), mats.leg);
    thigh.position.y = -0.20;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.40;
    hip.add(knee);

    const kneeJoint = mk(new THREE.SphereGeometry(0.046, 8, 6), mats.leg);
    knee.add(kneeJoint);

    const calf = mk(new THREE.CylinderGeometry(0.046, 0.034, 0.37, 10), mats.leg);
    calf.position.y = -0.185;
    knee.add(calf);

    const sock = mk(new THREE.CylinderGeometry(0.038, 0.036, 0.075, 10), mats.sock);
    sock.position.y = -0.355;
    knee.add(sock);

    const foot = new THREE.Group();
    foot.position.set(0, -0.405, 0.035);
    const shoeUpper = mk(new THREE.BoxGeometry(0.080, 0.055, 0.212), mats.shoe);
    shoeUpper.position.y = 0.015;
    const shoeToe = mk(new THREE.SphereGeometry(0.040, 8, 6), mats.shoe);
    shoeToe.scale.set(1.0, 0.68, 1.15);
    shoeToe.position.set(0, 0.008, 0.094);
    const shoeSole = mk(new THREE.BoxGeometry(0.084, 0.022, 0.222), mats.sole);
    shoeSole.position.y = -0.018;
    foot.add(shoeUpper, shoeToe, shoeSole);
    knee.add(foot);

    return { hip, knee };
  }
  const legL = buildLeg(0.084);
  const legR = buildLeg(-0.084);
  body.add(legL.hip, legR.hip);

  // ---- 上身躯干（略微前倾，呈现赶着去图书馆占座的轻快急促感）----
  const torso = new THREE.Group();
  torso.position.y = 0.02;
  torso.rotation.x = 0.075;
  body.add(torso);

  const waist = mk(new THREE.CylinderGeometry(0.144, 0.130, 0.42, 14), mats.coat);
  waist.scale.set(1.12, 1.0, 0.78);
  waist.position.y = 0.21;
  torso.add(waist);

  // 圆润肩线（自然包覆肩头，无拼接断层）
  const shoulders = mk(new THREE.SphereGeometry(0.156, 14, 10), mats.coat);
  shoulders.scale.set(1.18, 0.54, 0.76);
  shoulders.position.set(0, 0.395, 0);
  torso.add(shoulders);

  // 胸前米白内搭衬衫与翻领细节
  const innerShirt = mk(new THREE.BoxGeometry(0.086, 0.35, 0.032), mats.shirt);
  innerShirt.position.set(0, 0.23, 0.096);
  torso.add(innerShirt);
  for (const s of [-1, 1]) {
    const collar = mk(new THREE.BoxGeometry(0.052, 0.042, 0.028), mats.shirt);
    collar.position.set(s * 0.040, 0.422, 0.078);
    collar.rotation.z = -s * 0.42;
    torso.add(collar);
  }

  // 冬日针织围巾（仅冬季显示）
  const scarfGroup = new THREE.Group();
  const scarfRing = mk(new THREE.TorusGeometry(0.078, 0.032, 8, 16), mats.scarf);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 0.445, 0.01);
  const scarfTail = mk(new THREE.BoxGeometry(0.068, 0.22, 0.03), mats.scarf);
  scarfTail.position.set(-0.045, 0.33, 0.115);
  scarfTail.rotation.z = 0.12;
  scarfGroup.add(scarfRing, scarfTail);
  scarfGroup.visible = false;
  torso.add(scarfGroup);

  // ---- 学院风双肩书包（紧贴后背 + 贴身肩带 + 前副袋拉链 + 侧袋保温杯）----
  const backpack = new THREE.Group();
  backpack.position.set(0, 0.22, -0.148);
  backpack.rotation.x = -0.04;
  torso.add(backpack);

  const packMain = mk(new THREE.BoxGeometry(0.268, 0.345, 0.132), mats.pack);
  backpack.add(packMain);
  const packTop = mk(new THREE.CylinderGeometry(0.066, 0.066, 0.268, 10), mats.pack);
  packTop.rotation.z = Math.PI / 2;
  packTop.position.set(0, 0.170, 0);
  backpack.add(packTop);
  const packPocket = mk(new THREE.BoxGeometry(0.218, 0.160, 0.042), mats.packTrim);
  packPocket.position.set(0, -0.066, -0.076);
  backpack.add(packPocket);
  const packZip = mk(new THREE.BoxGeometry(0.180, 0.012, 0.012), mats.zipper);
  packZip.position.set(0, 0.014, -0.098);
  backpack.add(packZip);
  const packHandle = mk(new THREE.TorusGeometry(0.030, 0.008, 6, 10, Math.PI), mats.packTrim);
  packHandle.position.set(0, 0.232, 0);
  backpack.add(packHandle);
  // 侧袋保温杯
  const bottleBody = mk(new THREE.CylinderGeometry(0.025, 0.023, 0.152, 10), mats.bottle);
  bottleBody.position.set(-0.148, -0.035, -0.01);
  const bottleCap = mk(new THREE.CylinderGeometry(0.022, 0.024, 0.025, 10), mats.packTrim);
  bottleCap.position.set(-0.148, 0.050, -0.01);
  backpack.add(bottleBody, bottleCap);
  // 贴身双肩背带（顺着肩头与前胸贴合，不悬空）
  for (const s of [-1, 1]) {
    const strapTop = mk(new THREE.BoxGeometry(0.026, 0.022, 0.185), mats.packTrim);
    strapTop.position.set(s * 0.104, 0.205, 0.125);
    const strapFront = mk(new THREE.BoxGeometry(0.026, 0.275, 0.020), mats.packTrim);
    strapFront.position.set(s * 0.104, 0.070, 0.228);
    strapFront.rotation.x = 0.12;
    backpack.add(strapTop, strapFront);
  }

  // ---- 颈部、头部、刘海与两段式顺滑高马尾 ----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.455, 0.01);
  torso.add(headGroup);

  const neck = mk(new THREE.CylinderGeometry(0.040, 0.044, 0.085, 10), mats.skin);
  neck.position.y = 0.025;
  headGroup.add(neck);

  const head = mk(new THREE.SphereGeometry(0.104, 14, 12), mats.skin);
  head.scale.set(0.93, 1.07, 0.97);
  head.position.set(0, 0.142, 0.006);
  headGroup.add(head);

  // 秀发发冠 + 修饰刘海
  const hairCap = mk(new THREE.SphereGeometry(0.112, 14, 10), mats.hair);
  hairCap.scale.set(0.98, 1.05, 1.04);
  hairCap.position.set(0, 0.156, -0.016);
  headGroup.add(hairCap);
  const bangs = mk(new THREE.SphereGeometry(0.095, 10, 8), mats.hair);
  bangs.scale.set(1.02, 0.48, 0.56);
  bangs.position.set(0, 0.206, 0.056);
  headGroup.add(bangs);
  for (const s of [-1, 1]) {
    const sideLock = mk(new THREE.CylinderGeometry(0.023, 0.014, 0.145, 8), mats.hair);
    sideLock.position.set(s * 0.087, 0.125, 0.032);
    sideLock.rotation.z = s * 0.14;
    headGroup.add(sideLock);
  }
  // 发圈 + 顺滑衔接高马尾辫
  const hairTie = mk(new THREE.TorusGeometry(0.026, 0.011, 7, 12), mats.tie);
  hairTie.position.set(0, 0.178, -0.118);
  headGroup.add(hairTie);

  const ponytail = new THREE.Group();
  ponytail.position.set(0, 0.178, -0.122);
  headGroup.add(ponytail);
  const ponyUpper = mk(new THREE.CylinderGeometry(0.025, 0.039, 0.145, 10), mats.hair);
  ponyUpper.position.set(0, -0.068, -0.045);
  ponyUpper.rotation.x = 0.52;
  ponytail.add(ponyUpper);
  const ponyTip = new THREE.Group();
  ponyTip.position.set(0, -0.125, -0.082);
  ponytail.add(ponyTip);
  const ponyJoint = mk(new THREE.SphereGeometry(0.038, 9, 7), mats.hair);
  ponyTip.add(ponyJoint);
  const ponyLower = mk(new THREE.ConeGeometry(0.037, 0.178, 10), mats.hair);
  ponyLower.rotation.x = Math.PI + 0.18;
  ponyLower.position.set(0, -0.084, -0.018);
  ponyTip.add(ponyLower);

  // ---- 右臂（圆润肩头 + 肘部球节无缝衔接，自然前后大步摆动）----
  const armR = new THREE.Group();
  armR.position.set(-0.168, 0.382, 0);
  torso.add(armR);
  const shoulderCapR = mk(new THREE.SphereGeometry(0.045, 10, 8), mats.coat);
  const upperArmR = mk(new THREE.CylinderGeometry(0.041, 0.035, 0.270, 10), mats.coat);
  upperArmR.position.y = -0.135;
  armR.add(shoulderCapR, upperArmR);
  const elbowR = new THREE.Group();
  elbowR.position.y = -0.270;
  armR.add(elbowR);
  const elbowCapR = mk(new THREE.SphereGeometry(0.035, 9, 7), mats.coat);
  const foreArmR = mk(new THREE.CylinderGeometry(0.034, 0.026, 0.240, 10), mats.coat);
  foreArmR.position.y = -0.12;
  const handR = mk(new THREE.SphereGeometry(0.030, 8, 6), mats.skin);
  handR.scale.set(0.85, 1.15, 0.95);
  handR.position.y = -0.252;
  elbowR.add(elbowCapR, foreArmR, handR);

  // ---- 左臂（怀抱两本教材 + 笔记本紧贴胸侧，赶去图书馆自习！）----
  const armL = new THREE.Group();
  armL.position.set(0.168, 0.382, 0);
  armL.rotation.set(-0.20, 0, -0.10);
  torso.add(armL);
  const shoulderCapL = mk(new THREE.SphereGeometry(0.045, 10, 8), mats.coat);
  const upperArmL = mk(new THREE.CylinderGeometry(0.041, 0.035, 0.260, 10), mats.coat);
  upperArmL.position.y = -0.13;
  armL.add(shoulderCapL, upperArmL);
  const elbowL = new THREE.Group();
  elbowL.position.y = -0.260;
  elbowL.rotation.set(-1.38, 0.22, 0.22);
  armL.add(elbowL);
  const elbowCapL = mk(new THREE.SphereGeometry(0.035, 9, 7), mats.coat);
  const foreArmL = mk(new THREE.CylinderGeometry(0.034, 0.026, 0.232, 10), mats.coat);
  foreArmL.position.y = -0.115;
  const handL = mk(new THREE.SphereGeometry(0.030, 8, 6), mats.skin);
  handL.scale.set(0.95, 1.1, 0.85);
  handL.position.y = -0.242;
  elbowL.add(elbowCapL, foreArmL, handL);

  // 怀中教材与自习笔记本（紧贴左胸前臂，北大红教材 + 蓝灰讲义 + 淡黄笔记本）
  const books = new THREE.Group();
  books.position.set(-0.028, -0.145, -0.022);
  books.rotation.set(0.32, -0.22, 0.22);
  elbowL.add(books);
  const b1Cover = mk(new THREE.BoxGeometry(0.192, 0.030, 0.260), mats.bookA);
  const b1Pages = mk(new THREE.BoxGeometry(0.185, 0.022, 0.253), mats.pages);
  b1Pages.position.x = 0.005;
  const b2Cover = mk(new THREE.BoxGeometry(0.180, 0.025, 0.244), mats.bookB);
  b2Cover.position.set(-0.004, 0.029, 0.004);
  b2Cover.rotation.y = 0.08;
  const b3Note = mk(new THREE.BoxGeometry(0.152, 0.014, 0.212), mats.bookC);
  b3Note.position.set(0.006, 0.051, -0.005);
  b3Note.rotation.y = -0.12;
  books.add(b1Cover, b1Pages, b2Cover, b3Note);

  // 3. 四季穿搭联动
  function applySeason(seasonObj) {
    const id = seasonObj.id;
    scarfGroup.visible = (id === 3);
    if (id === 0) {
      mats.coat.color.set('#7a96a6');
      mats.skirt.color.set('#b8a48a');
      mats.leg.color.set('#e8c6aa');
      mats.pack.color.set('#d8cfc0');
      mats.packTrim.color.set('#9e9484');
      mats.tie.color.set('#d89588');
    } else if (id === 1) {
      mats.coat.color.set('#eef3f7');
      mats.skirt.color.set('#4c6b8a');
      mats.leg.color.set('#ecc7aa');
      mats.pack.color.set('#c8beaa');
      mats.packTrim.color.set('#8f8574');
      mats.tie.color.set('#4c78a8');
    } else if (id === 2) {
      mats.coat.color.set('#c8a882');
      mats.skirt.color.set('#2c3b52');
      mats.leg.color.set('#2b2e38');
      mats.pack.color.set('#465d6e');
      mats.packTrim.color.set('#2f3f4c');
      mats.tie.color.set('#a8362e');
    } else {
      mats.coat.color.set('#8f332e');
      mats.skirt.color.set('#2e333c');
      mats.leg.color.set('#20232a');
      mats.pack.color.set('#384654');
      mats.packTrim.color.set('#232c36');
      mats.tie.color.set('#e8dec8');
    }
  }

  // 4. 实时行走状态（开场即位于百周年纪念讲堂正前广场，快步赶往图书馆）
  const WALK_SPEED = 1.78;
  const START_DIST = 11.5;
  const PAUSE_END = 1.3;
  const RESPAWN_GAP = 1.0;
  let sDist = START_DIST;
  let phase = 'walk';
  let phaseT = 0;
  let stridePhase = 0;
  let curYaw = samplePath(START_DIST).yaw;
  const curPos = new THREE.Vector3();

  function setOpacity(alpha) {
    const a = clamp(alpha, 0, 1);
    const trans = a < 0.995;
    for (const m of allBodyMats) {
      if (m.transparent !== trans) { m.transparent = trans; m.needsUpdate = true; }
      m.opacity = a;
    }
    shadowMat.opacity = 0.85 * a;
    root.visible = a > 0.02;
  }

  function resetToHall() {
    sDist = START_DIST;
    phase = 'walk';
    phaseT = 0;
    const p = samplePath(sDist);
    curYaw = p.yaw;
    curPos.set(p.x, studentGroundY(p.x, p.z), p.z);
    root.position.copy(curPos);
    root.rotation.y = curYaw;
    setOpacity(1);
  }
  resetToHall();

  function update(dt, time, wind) {
    let moveFactor = 1.0;
    let alpha = 1.0;

    if (phase === 'walk') {
      const onStairs = (curPos.z < 325 && curPos.x < 92.5);
      const spd = onStairs ? WALK_SPEED * 0.72 : WALK_SPEED;
      sDist += spd * dt;
      if (sDist < 4.0) alpha = smooth(0.0, 4.0, sDist);
      if (sDist >= totalLen) {
        sDist = totalLen;
        phase = 'arrive';
        phaseT = 0;
      }
      stridePhase += dt * (onStairs ? 5.6 : 6.7);
    } else if (phase === 'arrive') {
      phaseT += dt;
      moveFactor = Math.max(0, 1 - phaseT * 2.2);
      alpha = 1 - smooth(0.45, PAUSE_END, phaseT);
      if (phaseT >= PAUSE_END) {
        phase = 'respawn';
        phaseT = 0;
      }
    } else {
      phaseT += dt;
      moveFactor = 0;
      alpha = 0;
      if (phaseT >= RESPAWN_GAP) {
        sDist = 0;
        phase = 'walk';
        phaseT = 0;
        curYaw = samplePath(0).yaw;
      }
    }

    const pt = samplePath(sDist);
    let dyaw = pt.yaw - curYaw;
    while (dyaw > Math.PI) dyaw -= TAU;
    while (dyaw < -Math.PI) dyaw += TAU;
    curYaw += dyaw * (1 - Math.exp(-dt * 8.5));

    const gy = studentGroundY(pt.x, pt.z);
    curPos.set(pt.x, gy, pt.z);
    root.position.copy(curPos);
    root.rotation.y = curYaw;
    setOpacity(alpha);

    const ph = stridePhase;
    const swL = Math.sin(ph) * moveFactor;
    const swR = Math.sin(ph + Math.PI) * moveFactor;

    body.position.y = 0.86 + Math.abs(Math.sin(ph)) * 0.042 * moveFactor;
    body.rotation.z = Math.sin(ph) * 0.032 * moveFactor;
    skirt.rotation.z = -Math.sin(ph) * 0.045 * moveFactor;

    legL.hip.rotation.x = -swL * 0.56;
    legR.hip.rotation.x = -swR * 0.56;
    legL.knee.rotation.x = (Math.max(0, -Math.cos(ph)) * 0.72 + Math.max(0, swL) * 0.12) * moveFactor;
    legR.knee.rotation.x = (Math.max(0, -Math.cos(ph + Math.PI)) * 0.72 + Math.max(0, swR) * 0.12) * moveFactor;

    torso.rotation.y = Math.sin(ph) * 0.085 * moveFactor;
    torso.rotation.x = 0.03 + 0.065 * moveFactor;

    armR.rotation.x = swR * 0.62;
    elbowR.rotation.x = -(0.22 + Math.max(0, -swR) * 0.42) * moveFactor - 0.08;

    armL.rotation.x = -0.20 + Math.sin(ph * 2) * 0.025 * moveFactor;
    elbowL.rotation.x = -1.38 + Math.cos(ph * 2) * 0.035 * moveFactor;

    headGroup.rotation.y = Math.sin(time * 0.55) * 0.08 - torso.rotation.y * 0.5;
    headGroup.rotation.x = -0.025 + Math.sin(ph * 2) * 0.018 * moveFactor;

    const windWob = Math.sin(time * 3.1) * (0.04 + wind * 0.14);
    ponytail.rotation.z = Math.sin(ph - 0.55) * 0.24 * moveFactor + windWob;
    ponytail.rotation.x = 0.06 + Math.abs(Math.sin(ph - 0.35)) * 0.18 * moveFactor + wind * 0.12;
    ponyTip.rotation.z = Math.sin(ph - 1.15) * 0.22 * moveFactor + windWob * 0.7;
  }

  function getState() {
    return {
      x: curPos.x, y: curPos.y, z: curPos.z, yaw: curYaw,
      progress: clamp(sDist / totalLen, 0, 1),
      phase,
    };
  }

  return { group, applySeason, update, getState, resetToHall };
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
