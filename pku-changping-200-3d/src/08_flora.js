// ===== 08_flora.js =====
// ---------------------------------------------------------------------------
// 08 北大昌平 200 号林木生态：天寿山麓密松林、幸福河垂柳、校内银杏白杨与四季飘落粒子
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

function makeTreePrototypes() {
  const mkCrown = (blobs) => {
    const b = new MB(), white = [1, 1, 1];
    for (const [cx, cy, cz, rx, ry, rz] of blobs) b.sphere(cx, cy, cz, rx, ry, rz, 7, 5, white);
    return b.build();
  };
  const mkTrunk = (h, r0, r1) => {
    const b = new MB(), bark = C('#5b4332');
    b.cyl(0, -0.4, 0, r0, r1, h, 7, bark);
    return b.build();
  };
  return {
    ginkgo: {
      trunk: mkTrunk(5.2, 0.30, 0.15),
      crown: mkCrown([[0, 6.2, 0, 2.7, 2.2, 2.7], [0, 8.6, 0, 2.2, 2.0, 2.2], [0, 10.5, 0, 1.4, 1.6, 1.4]]),
    },
    willow: {
      trunk: mkTrunk(3.8, 0.34, 0.18),
      crown: mkCrown([[0, 6.2, 0, 3.4, 2.1, 3.4], [2.4, 4.1, 0, 1.3, 2.6, 1.3], [-2.4, 4.1, 0, 1.3, 2.6, 1.3], [0, 4.1, 2.4, 1.3, 2.6, 1.3], [0, 4.1, -2.4, 1.3, 2.6, 1.3]]),
    },
    pine: {
      trunk: mkTrunk(5.0, 0.32, 0.17),
      crown: mkCrown([[0, 5.2, 0, 3.1, 1.2, 3.1], [0, 7.0, 0, 2.6, 1.15, 2.6], [0, 8.6, 0, 2.0, 1.1, 2.0], [0, 9.9, 0, 1.2, 1.0, 1.2]]),
    },
    broad: {
      trunk: mkTrunk(4.4, 0.28, 0.15),
      crown: mkCrown([[0, 6.6, 0, 3.2, 2.4, 3.2], [1.8, 5.9, 1.0, 2.1, 1.8, 2.1], [-1.7, 6.1, -1.1, 2.1, 1.8, 2.1]]),
    },
  };
}

function canPlantTree(x, z, allowOutside) {
  if (!allowOutside && !pointInPoly(x, z, OSM_CAMPUS)) return false;
  const h = terrainH(x, z);
  if (h < 0.65) return false;
  if (waterSD(x, z) < 3.5) return false;
  if (roadSD(x, z) < 2.2) return false;
  // 避开南门/北门与主席台前视线
  if (Math.hypot(x - 245, z - 266) < 18 || Math.hypot(x - 5, z + 231) < 14 || Math.hypot(x + 144, z - 85) < 18) return false;
  for (let i = 0; i < _PBOX.length; i++) {
    const it = _PBOX[i], bb = it.bb;
    if (x >= bb[0] - 2 && x <= bb[2] + 2 && z >= bb[1] - 2 && z <= bb[3] + 2) {
      if (pointInPoly(x, z, it.p.p)) return false;
    }
  }
  for (let i = 0; i < OSM_BLDG_BOXES.length; i++) {
    const b = OSM_BLDG_BOXES[i], bb = b.bb;
    if (x < bb[0] - 2.8 || x > bb[2] + 2.8 || z < bb[1] - 2.8 || z > bb[3] + 2.8) continue;
    if (sdPoly(x, z, b.o) < 2.8) return false;
  }
  return true;
}

function makeFlora(dens) {
  const rand = mulberry32(19600200);
  const protos = makeTreePrototypes();
  const lists = { ginkgo: [], willow: [], pine: [], broad: [] };
  const pushTree = (kind, x, z, sc) => {
    lists[kind].push({ x, y: terrainH(x, z), z, s: sc, rot: rand() * TAU, v: 0.85 + rand() * 0.3 });
  };

  // 1. 天寿山麓苍翠松柏林（北墙外 z ∈ [-400, -235]，还原 200 号背倚青山林海！）
  for (let i = 0; i < Math.round(360 * dens); i++) {
    const x = lerp(-490, 440, rand()), z = lerp(-400, -236, rand());
    if (canPlantTree(x, z, true)) pushTree(rand() < 0.72 ? 'pine' : 'broad', x, z, 0.95 + rand() * 0.55);
  }
  // 2. 幸福河两岸垂柳
  for (let i = 0; i < Math.round(140 * dens); i++) {
    const x = lerp(-460, -280, rand()), z = lerp(-240, 280, rand());
    const wd = waterSD(x, z);
    if (wd > 2.2 && wd < 16 && canPlantTree(x, z, true)) pushTree('willow', x, z, 0.95 + rand() * 0.38);
  }
  // 3. 校内林带与林荫道（银杏、白杨、松柏）
  for (let i = 0; i < Math.round(780 * dens); i++) {
    const x = lerp(-390, 380, rand()), z = lerp(-230, 270, rand());
    if (canPlantTree(x, z, false)) {
      const k = rand() < 0.28 ? 'ginkgo' : (rand() < 0.42 ? 'pine' : 'broad');
      pushTree(k, x, z, 0.88 + rand() * 0.48);
    }
  }

  const group = new THREE.Group();
  const trunkMat = withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0 }), 0.25);
  const crownMats = {};
  const speciesSpec = [
    { key: 'ginkgo', proto: protos.ginkgo, amp: 0.45, col: '#e8b62c' },
    { key: 'willow', proto: protos.willow, amp: 0.82, col: '#a4a242' },
    { key: 'pine', proto: protos.pine, amp: 0.22, col: '#2f5a34' },
    { key: 'broad', proto: protos.broad, amp: 0.50, col: '#c45b28' },
  ];
  const dummy = new THREE.Object3D(), tmpCol = new THREE.Color();
  for (const sp of speciesSpec) {
    const arr = lists[sp.key];
    if (!arr.length) continue;
    const tMesh = new THREE.InstancedMesh(sp.proto.trunk, trunkMat, arr.length);
    const cMat = withWindSway(withClip(new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.86, metalness: 0 }), sp.key === 'pine' ? 0.92 : 0.72), sp.amp);
    crownMats[sp.key] = cMat;
    const cMesh = new THREE.InstancedMesh(sp.proto.crown, cMat, arr.length);
    cMesh.castShadow = true; cMesh.receiveShadow = true; tMesh.castShadow = true;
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
  }

  // 四季飘落粒子
  const P_CNT = Math.round(900 * dens);
  const pPos = new Float32Array(P_CNT * 3), pPhase = new Float32Array(P_CNT);
  for (let i = 0; i < P_CNT; i++) {
    pPos[i * 3] = lerp(-440, 400, rand());
    pPos[i * 3 + 1] = lerp(1, 52, rand());
    pPos[i * 3 + 2] = lerp(-340, 320, rand());
    pPhase[i] = rand() * TAU;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const dotTex = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.82)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  const pMat = new THREE.PointsMaterial({ color: '#f2c640', map: dotTex, size: 1.35, transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.05 });
  const particles = new THREE.Points(pGeo, pMat);
  particles.frustumCulled = false;
  group.add(particles);

  let fallRate = 1.6, partAlpha = 0.72;
  function applySeason(s) {
    if (crownMats.ginkgo) crownMats.ginkgo.color.set(s.ginkgo);
    if (crownMats.willow) crownMats.willow.color.set(s.willow);
    if (crownMats.pine) crownMats.pine.color.set(s.pine);
    if (crownMats.broad) crownMats.broad.color.set(s.broad);
    pMat.color.set(s.pCol);
    pMat.size = s.pSize;
    partAlpha = s.pAlpha;
    pMat.opacity = partAlpha;
    particles.visible = partAlpha > 0.02;
    fallRate = s.pSpeed;
  }
  function update(dt, simT, wind) {
    WIND_U.uTime.value = simT;
    WIND_U.uWind.value = wind;
    if (particles.visible) {
      const a = pGeo.attributes.position.array;
      for (let i = 0; i < P_CNT; i++) {
        const ph = pPhase[i];
        a[i * 3] += (wind * 2.4 + Math.sin(simT * 1.1 + ph) * 0.9) * dt;
        a[i * 3 + 1] -= fallRate * (0.75 + 0.4 * Math.sin(ph)) * dt;
        a[i * 3 + 2] += Math.cos(simT * 0.9 + ph) * 0.6 * dt;
        if (a[i * 3 + 1] < 0.4) a[i * 3 + 1] = 48 + (i % 10);
        if (a[i * 3] > 420) a[i * 3] -= 860;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
  }
  return { group, applySeason, update };
}
