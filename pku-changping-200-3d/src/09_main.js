// ===== 09_main.js =====
// ---------------------------------------------------------------------------
// 09 北大昌平 200 号 3D 主程序：四季、昼夜、平面倒影、Bloom、鸟瞰/步入/巡礼、搜索与 URL 视角
// ---------------------------------------------------------------------------
const QUALITY = {
  high: { shadow: 4096, msaa: 4, refl: 0.5, bloom: true, dpr: 2, dens: 1.0, label: '高' },
  mid: { shadow: 2048, msaa: 2, refl: 0.45, bloom: true, dpr: 1.5, dens: 0.78, label: '中' },
  low: { shadow: 1024, msaa: 0, refl: 0.32, bloom: false, dpr: 1, dens: 0.52, label: '低' },
};
const SHICHEN = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
function shichenOf(h) { return SHICHEN[Math.floor(((h + 1) % 24) / 2)]; }
function phaseOf(h) {
  if (h < 5.2) return '夜阑'; if (h < 6.6) return '日出'; if (h < 9) return '晨光';
  if (h < 11.5) return '上午'; if (h < 13.5) return '正午'; if (h < 16.5) return '午后';
  if (h < 18.0) return '夕照'; if (h < 19.2) return '落日'; return '月夜';
}

const FS_VS = `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DOWN_FS = `precision highp float; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv+uTexel*vec2(-1,-1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(1,-1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(-1,1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(1,1)).rgb; c*=0.25;
if(uThresh>0.0){ float l=max(c.r,max(c.g,c.b)); c*=max(0.0,l-uThresh)/max(l,1e-4); c=min(c,vec3(8.0)); } gl_FragColor=vec4(c,1.0); }`;
const UP_FS = `precision highp float; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGain; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv+uTexel*vec2(-1,-1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(1,-1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(-1,1)).rgb + texture2D(tSrc, vUv+uTexel*vec2(1,1)).rgb; gl_FragColor=vec4(c*0.25*uGain,1.0); }`;
const COMP_FS = `precision highp float; uniform sampler2D tScene, tBloom; uniform float uExposure, uBloom, uVig; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
void main(){ vec3 c = texture2D(tScene,vUv).rgb + texture2D(tBloom,vUv).rgb*uBloom; vec2 q=vUv-0.5; c*=1.0-uVig*dot(q,q)*1.4; c=pow(aces(c*uExposure),vec3(1.0/2.2)); gl_FragColor=vec4(c,1.0); }`;

async function main() {
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);
  let qKey = QUALITY[P.get('q')] ? P.get('q') : 'high';
  let Q = QUALITY[qKey];
  const stepEl = $('step'), barEl = $('barFill');
  const tick = async (msg, p) => { stepEl.textContent = msg; barEl.style.width = Math.round(p * 100) + '%'; await new Promise((r) => setTimeout(r, 16)); };
  if (P.get('ui') === '0') document.body.classList.add('noui');

  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance', logarithmicDepthBuffer: true });
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xffffff, 0.00020);
  const camera = new THREE.PerspectiveCamera(42, 1, 1.2, 22000);

  await tick('铺设昌平 200 号天寿山麓地形与幸福河…', 0.20);
  const sky = makeSky();
  scene.add(sky);
  scene.add(makeTerrain(detailTexture()));
  scene.add(makeOuterAndHills());

  await tick('构建 200 号主楼、老宿舍 1-4 号楼、图书馆与大操场…', 0.55);
  buildAllOsmBuildings();
  buildAllLandmarks200();

  const archMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({ vertexColors: true, map: brickTexture(), roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide }), 0.48), 0.14);
  const roofMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({ vertexColors: true, map: tileTexture(), roughness: 0.58, metalness: 0.06, side: THREE.DoubleSide }), 0.96), 0.14);
  const stoneMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, flatShading: true, side: THREE.DoubleSide }), 0.65), 0.14);
  const modernMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({ vertexColors: true, map: modernTexture(), roughness: 0.82, metalness: 0.04, side: THREE.DoubleSide }), 0.72), 0.14);
  const glassMat = withClip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.55, transparent: true, opacity: 0.86, side: THREE.DoubleSide }), 0.25);
  const glowMat = withClip(new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color('#6f8ca0'), side: THREE.DoubleSide }), 0);

  for (const [buf, mat, name, cs, rs] of [
    [G.arch, archMat, 'arch', true, true], [G.roof, roofMat, 'roof', true, true],
    [G.stone, stoneMat, 'stone', true, true], [G.modern, modernMat, 'modern', true, true],
    [G.glass, glassMat, 'glass', false, true], [G.glow, glowMat, 'glow', false, false],
  ]) {
    if (!buf.n) continue;
    const m = new THREE.Mesh(buf.build(), mat);
    m.castShadow = cs; m.receiveShadow = rs; m.frustumCulled = false; m.name = name;
    scene.add(m);
  }
  for (const pl of PLAQUES) scene.add(pl);

  await tick('注入幸福河、室外泳池碧波与天寿山松林…', 0.82);
  const water = makeWater(terrainH);
  scene.add(water);
  const flora = makeFlora(Q.dens);
  scene.add(flora.group);

  const hemi = new THREE.HemisphereLight('#b0cef0', '#6a654f', 1.1);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight('#fff2dd', 3.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
  sunLight.shadow.camera.near = 60; sunLight.shadow.camera.far = 2000;
  const scR = 620;
  sunLight.shadow.camera.left = -scR; sunLight.shadow.camera.right = scR;
  sunLight.shadow.camera.top = scR; sunLight.shadow.camera.bottom = -scR;
  sunLight.shadow.bias = -0.0005; sunLight.shadow.normalBias = 0.25;
  scene.add(sunLight); scene.add(sunLight.target);
  sunLight.target.position.set(-20, 0, 10);

  let rtScene, rtRefl, rtB1, rtB2, rtB3;
  const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fsGeo = new THREE.BufferGeometry();
  fsGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const downMat = new THREE.ShaderMaterial({ vertexShader: FS_VS, fragmentShader: DOWN_FS, depthTest: false, depthWrite: false, uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThresh: { value: 0.9 } } });
  const upMat = new THREE.ShaderMaterial({ vertexShader: FS_VS, fragmentShader: UP_FS, depthTest: false, depthWrite: false, uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uGain: { value: 1.0 } } });
  const compMat = new THREE.ShaderMaterial({ vertexShader: FS_VS, fragmentShader: COMP_FS, depthTest: false, depthWrite: false, uniforms: { tScene: { value: null }, tBloom: { value: null }, uExposure: { value: 1.0 }, uBloom: { value: 0.35 }, uVig: { value: 0.16 } } });
  const fsQuad = new THREE.Mesh(fsGeo, compMat);
  postScene.add(fsQuad);

  let viewW = 1, viewH = 1;
  function rebuildTargets() {
    if (rtScene) { rtScene.dispose(); rtRefl.dispose(); rtB1.dispose(); rtB2.dispose(); rtB3.dispose(); }
    const dpr = Math.min(window.devicePixelRatio || 1, Q.dpr);
    viewW = Math.max(2, Math.floor(window.innerWidth * dpr));
    viewH = Math.max(2, Math.floor(window.innerHeight * dpr));
    renderer.setSize(viewW, viewH, false);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    rtScene = new THREE.WebGLRenderTarget(viewW, viewH, { type: THREE.HalfFloatType, samples: Q.msaa });
    rtRefl = new THREE.WebGLRenderTarget(Math.max(64, Math.floor(viewW * Q.refl)), Math.max(64, Math.floor(viewH * Q.refl)), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    water.material.uniforms.tRefl.value = rtRefl.texture;
    rtB1 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 2), Math.max(4, viewH >> 2), { type: THREE.HalfFloatType });
    rtB2 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 3), Math.max(4, viewH >> 3), { type: THREE.HalfFloatType });
    rtB3 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 2), Math.max(4, viewH >> 2), { type: THREE.HalfFloatType });
  }
  rebuildTargets();
  window.addEventListener('resize', rebuildTargets);

  let seasonIdx = P.has('season') ? clamp(parseInt(P.get('season'), 10) || 0, 0, 3) : 2;
  let targetSnow = SEASONS[seasonIdx].snow, curSnow = targetSnow, targetIce = SEASONS[seasonIdx].ice, curIce = targetIce;
  const curGA = new THREE.Color(SEASONS[seasonIdx].gA), curGB = new THREE.Color(SEASONS[seasonIdx].gB), curGC = new THREE.Color(SEASONS[seasonIdx].gC);
  function setSeason(idx, instant) {
    seasonIdx = clamp(idx, 0, 3);
    const s = SEASONS[seasonIdx];
    targetSnow = s.snow; targetIce = s.ice;
    SEASON_U.uSeason.value = seasonIdx;
    flora.applySeason(s);
    if (instant) {
      curSnow = targetSnow; curIce = targetIce;
      curGA.set(s.gA); curGB.set(s.gB); curGC.set(s.gC);
      SEASON_U.uSnow.value = curSnow; SEASON_U.uIce.value = curIce;
      SEASON_U.uGColA.value.copy(curGA); SEASON_U.uGColB.value.copy(curGB); SEASON_U.uGColC.value.copy(curGC);
    }
    document.querySelectorAll('[data-season]').forEach((b) => b.classList.toggle('on', Number(b.dataset.season) === seasonIdx));
    if ($('seasonDesc')) $('seasonDesc').textContent = s.label.replace('燕园', '天寿山下 · 200号');
  }
  setSeason(seasonIdx, true);

  let hour = P.has('t') ? clamp(parseFloat(P.get('t')) || 15.8, 0, 24) : 15.8;
  let playing = !P.has('t');
  let speed = 0.08, wind = 0.42, showLabels = true;
  const S = makeDayState();

  // 默认经典全园鸟瞰：从东南望向 200 号全园与北侧雄浑天寿山群峰
  let mode = 'orbit';
  const orb = { tx: -10, ty: 8, tz: 20, dist: 520, yaw: 0.34, pitch: 0.42 };
  const walk = { x: 245, y: 3.0, z: 292, yaw: Math.PI, pitch: 0.03 };
  let fly = null, tourIdx = 0, tourT = 0, activeLM = null;

  function orbitCamPos(o, out) {
    const cp = Math.cos(o.pitch), sp = Math.sin(o.pitch);
    out.set(o.tx + Math.sin(o.yaw) * cp * o.dist, o.ty + sp * o.dist, o.tz + Math.cos(o.yaw) * cp * o.dist);
    return out;
  }
  function syncOrbitFromCamera(lookTarget) {
    const off = camera.position.clone().sub(lookTarget);
    orb.tx = lookTarget.x; orb.ty = lookTarget.y; orb.tz = lookTarget.z;
    orb.dist = clamp(off.length(), 28, 1200);
    orb.yaw = Math.atan2(off.x, off.z);
    orb.pitch = clamp(Math.asin(clamp(off.y / orb.dist, -0.95, 0.95)), 0.05, 1.38);
  }
  function startFly(camPos, lookPos, dur) {
    const fromP = camera.position.clone();
    const fromL = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(60).add(camera.position);
    fly = { fromP, fromL, toP: new THREE.Vector3(...camPos), toL: new THREE.Vector3(...lookPos), t: 0, dur: dur || 1.3 };
  }
  function setMode(m) {
    mode = m; fly = null;
    $('btnOrbit').classList.toggle('on', m === 'orbit');
    $('btnWalk').classList.toggle('on', m === 'walk');
    $('btnTour').classList.toggle('on', m === 'tour');
    $('hint').innerHTML = m === 'walk'
      ? '<b>W A S D</b> 漫步 200 号园区 · <b>拖动</b>环顾四周 · <b>Shift</b> 疾行'
      : (m === 'tour' ? '正在自动巡礼 200 号园区 · <b>任意拖动</b>退出' : '<b>左键拖动</b>旋转 · <b>右键/Shift</b> 平移 · <b>滚轮</b>缩放 · <b>双击地面</b>飞临');
  }

  const labelsEl = $('labels'), cardEl = $('card'), labelNodes = [];
  for (const l of LM) {
    const el = document.createElement('div');
    el.className = 'lbl' + (l.major ? ' major' : '') + (l.water ? ' water' : '');
    el.innerHTML = `<div class="plaque">${l.name}</div><div class="stem"></div><div class="pin"></div>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); focusLandmark(l, false); });
    labelsEl.appendChild(el);
    labelNodes.push({ l, el, pos: new THREE.Vector3(l.x, terrainH(l.x, l.z) + l.y, l.z) });
  }
  function showCard(l) {
    activeLM = l;
    $('cardName').textContent = l.name;
    $('cardDesc').textContent = l.desc;
    cardEl.classList.add('show');
    for (const n of labelNodes) n.el.classList.toggle('active', n.l === l);
  }
  function focusLandmark(l, instant) {
    showCard(l);
    setMode('orbit');
    if (instant) {
      camera.position.set(l.cam[0], l.cam[1], l.cam[2]);
      camera.lookAt(l.look[0], l.look[1], l.look[2]);
      syncOrbitFromCamera(new THREE.Vector3(l.look[0], l.look[1], l.look[2]));
    } else startFly(l.cam, l.look, 1.25);
  }
  function walkToSpot(x, z, yaw) {
    setMode('walk');
    walk.x = x; walk.z = z; walk.y = Math.max(0.2, terrainH(x, z)) + 1.75;
    if (yaw !== undefined) walk.yaw = yaw;
    walk.pitch = 0.03;
  }

  // 快捷导览与搜索
  const viewGrid = $('viewGrid');
  for (const id of QUICK_VIEWS) {
    const l = LM.find((k) => k.id === id);
    if (!l) continue;
    const btn = document.createElement('button');
    btn.textContent = l.name.replace(' · 主席台', '').replace(' · 球类区', '').replace(' · 健身房', '').replace(' · 热力中心', '').replace(' · 天寿山麓', '').replace('（虎峪沟）', '');
    btn.addEventListener('click', () => focusLandmark(l, false));
    viewGrid.appendChild(btn);
  }
  const searchIn = $('lmSearch'), searchRes = $('searchRes');
  searchIn.addEventListener('input', () => {
    const kw = searchIn.value.trim().toLowerCase();
    searchRes.innerHTML = '';
    if (!kw) { searchRes.classList.remove('on'); return; }
    const hits = LM.filter((l) => l.name.toLowerCase().includes(kw) || l.desc.toLowerCase().includes(kw) || l.id.includes(kw));
    for (const l of hits) {
      const row = document.createElement('div');
      row.innerHTML = `<span>${l.name}</span><i>200号地标</i>`;
      row.addEventListener('click', () => { focusLandmark(l, false); searchRes.classList.remove('on'); });
      searchRes.appendChild(row);
    }
    searchRes.classList.add('on');
  });

  const miniMap = makeMiniMap((tx, tz, lm) => {
    if (lm) focusLandmark(lm, false);
    else if (mode === 'walk') walkToSpot(tx, tz);
    else startFly([tx - 55, Math.max(1, terrainH(tx, tz)) + 34, tz + 55], [tx, terrainH(tx, tz) + 4, tz], 1.1);
  });
  miniMap.show(true);

  // 键鼠交互
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === searchIn) return;
    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); playing = !playing; $('btnPlay').classList.toggle('on', playing); }
    if (e.code === 'KeyH') document.body.classList.toggle('pure');
    if (e.code === 'KeyF') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  let drag = 0, lx = 0, ly = 0;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    drag = (e.button === 2 || e.shiftKey) ? 2 : 1;
    lx = e.clientX; ly = e.clientY;
    fly = null;
    if (mode === 'tour') setMode('orbit');
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    if (mode === 'walk') {
      walk.yaw -= dx * 0.004; walk.pitch = clamp(walk.pitch - dy * 0.0032, -0.75, 0.88);
    } else if (drag === 1) {
      orb.yaw -= dx * 0.0046; orb.pitch = clamp(orb.pitch + dy * 0.0042, 0.06, 1.38);
    } else {
      const k = orb.dist * 0.0011;
      const rx = Math.cos(orb.yaw), rz = -Math.sin(orb.yaw), fx = -Math.sin(orb.yaw), fz = -Math.cos(orb.yaw);
      orb.tx = clamp(orb.tx - (rx * dx - fx * dy) * k, -420, 420);
      orb.tz = clamp(orb.tz - (rz * dx - fz * dy) * k, -340, 320);
    }
  });
  canvas.addEventListener('pointerup', () => { drag = 0; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); fly = null;
    if (mode === 'walk') { walk.x -= Math.sin(walk.yaw) * e.deltaY * 0.02; walk.z -= Math.cos(walk.yaw) * e.deltaY * 0.02; }
    else orb.dist = clamp(orb.dist * Math.exp(e.deltaY * 0.0008), 26, 1150);
  }, { passive: false });

  // 面板绑定
  document.querySelectorAll('[data-season]').forEach((b) => b.addEventListener('click', () => setSeason(Number(b.dataset.season), false)));
  const slider = $('timeSlider'); slider.value = hour;
  slider.addEventListener('input', () => { hour = parseFloat(slider.value); playing = false; $('btnPlay').classList.remove('on'); });
  $('btnPlay').addEventListener('click', () => { playing = !playing; $('btnPlay').classList.toggle('on', playing); });
  $('btnPlay').classList.toggle('on', playing);
  document.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { hour = parseFloat(b.dataset.t); slider.value = hour; playing = false; $('btnPlay').classList.remove('on'); }));
  $('btnOrbit').addEventListener('click', () => setMode('orbit'));
  $('btnWalk').addEventListener('click', () => { const l = activeLM || LM[0]; walkToSpot(l.walk[0], l.walk[1], l.walk[2]); });
  $('btnTour').addEventListener('click', () => { tourIdx = 0; setMode('tour'); const l = LM.find((k) => k.id === TOUR_IDS[0]); if (l) { showCard(l); startFly(l.cam, l.look, 1.4); } });
  $('btnHome').addEventListener('click', () => { activeLM = null; cardEl.classList.remove('show'); setMode('orbit'); startFly([170, 215, 455], [-10, 8, 10], 1.3); });
  $('btnLabels').addEventListener('click', () => { showLabels = !showLabels; $('btnLabels').classList.toggle('on', showLabels); labelsEl.style.display = showLabels ? '' : 'none'; });
  $('btnPure').addEventListener('click', () => document.body.classList.add('pure'));
  $('pureExit').addEventListener('click', () => document.body.classList.remove('pure'));
  $('btnFull').addEventListener('click', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); });
  $('cardClose').addEventListener('click', () => { cardEl.classList.remove('show'); activeLM = null; });
  $('cardFly').addEventListener('click', () => { if (activeLM) focusLandmark(activeLM, false); });
  $('cardEnter').addEventListener('click', () => { if (activeLM) walkToSpot(activeLM.walk[0], activeLM.walk[1], activeLM.walk[2]); });
  $('panelCollapse').addEventListener('click', () => $('panel').classList.add('collapsed'));
  $('panelToggle').addEventListener('click', () => $('panel').classList.remove('collapsed'));

  // URL 视角直达
  const reqView = P.get('view'), reqCam = P.get('cam'), reqLook = P.get('look');
  if (reqCam && reqLook) {
    const cp = reqCam.split(',').map(Number), lp = reqLook.split(',').map(Number);
    camera.position.set(cp[0], cp[1], cp[2]); camera.lookAt(lp[0], lp[1], lp[2]);
    syncOrbitFromCamera(new THREE.Vector3(lp[0], lp[1], lp[2]));
    setMode('orbit');
  } else if (reqView) {
    const lm = LM.find((k) => k.id === reqView);
    if (lm) focusLandmark(lm, true);
    else { orbitCamPos(orb, camera.position); camera.lookAt(orb.tx, orb.ty, orb.tz); setMode('orbit'); }
  } else {
    orbitCamPos(orb, camera.position); camera.lookAt(orb.tx, orb.ty, orb.tz); setMode('orbit');
  }

  await tick('昌平 200 号 3D 全景已就绪', 1.0);
  if (reqView || reqCam) $('loading').style.display = 'none';
  else $('loading').classList.add('done');

  const projV = new THREE.Vector3(), tmpGA = new THREE.Color(), tmpGB = new THREE.Color(), tmpGC = new THREE.Color();
  const glowDayCol = new THREE.Color('#4c6b82'), glowNightCol = new THREE.Color('#ffda86');
  let lastT = performance.now(), simT = 0, fpsAcc = 0, fpsCnt = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now; simT += dt; fpsAcc += dt; fpsCnt++;
    if (fpsAcc > 0.6) {
      $('perf').textContent = Math.round(fpsCnt / fpsAcc) + ' FPS · ' + SEASONS[seasonIdx].name + ' · 昌平 200 号';
      fpsAcc = 0; fpsCnt = 0;
    }

    if (playing) { hour = (hour + dt * speed) % 24; slider.value = hour.toFixed(2); }
    dayState(hour, S);
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    $('shichen').textContent = shichenOf(hour);
    $('phase').textContent = phaseOf(hour);
    $('hhmm').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');

    const sObj = SEASONS[seasonIdx], kLerp = 1 - Math.exp(-dt * 2.8);
    curSnow = lerp(curSnow, targetSnow, kLerp); curIce = lerp(curIce, targetIce, kLerp);
    tmpGA.set(sObj.gA); tmpGB.set(sObj.gB); tmpGC.set(sObj.gC);
    curGA.lerp(tmpGA, kLerp); curGB.lerp(tmpGB, kLerp); curGC.lerp(tmpGC, kLerp);
    SEASON_U.uSnow.value = curSnow; SEASON_U.uIce.value = curIce;
    SEASON_U.uGColA.value.copy(curGA); SEASON_U.uGColB.value.copy(curGB); SEASON_U.uGColC.value.copy(curGC);
    water.material.uniforms.uIce.value = curIce;

    const glowFactor = clamp(smooth(0.18, 0.85, S.night), 0, 1);
    glowMat.color.copy(glowDayCol).lerp(glowNightCol, glowFactor);

    if (mode === 'tour') {
      tourT += dt;
      if (tourT > 5.8 && !fly) {
        tourT = 0; tourIdx = (tourIdx + 1) % TOUR_IDS.length;
        const l = LM.find((k) => k.id === TOUR_IDS[tourIdx]);
        if (l) { showCard(l); startFly(l.cam, l.look, 1.5); }
      }
    }
    if (fly) {
      fly.t += dt / fly.dur;
      const e = fly.t >= 1 ? 1 : (1 - Math.pow(1 - fly.t, 3));
      camera.position.lerpVectors(fly.fromP, fly.toP, e);
      const look = new THREE.Vector3().lerpVectors(fly.fromL, fly.toL, e);
      camera.lookAt(look);
      if (fly.t >= 1) { syncOrbitFromCamera(fly.toL); fly = null; }
    } else if (mode === 'walk') {
      const spd = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 24 : 11;
      const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const str = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      if (fwd || str) {
        const len = Math.hypot(fwd, str);
        walk.x = clamp(walk.x + (-Math.sin(walk.yaw) * fwd + Math.cos(walk.yaw) * str) / len * spd * dt, -480, 440);
        walk.z = clamp(walk.z + (-Math.cos(walk.yaw) * fwd - Math.sin(walk.yaw) * str) / len * spd * dt, -360, 350);
      }
      walk.y = lerp(walk.y, Math.max(0.2, terrainH(walk.x, walk.z)) + 1.75, 1 - Math.exp(-dt * 12));
      camera.position.set(walk.x, walk.y, walk.z);
      const cp = Math.cos(walk.pitch), sp = Math.sin(walk.pitch);
      camera.lookAt(walk.x - Math.sin(walk.yaw) * cp * 10, walk.y + sp * 10, walk.z - Math.cos(walk.yaw) * cp * 10);
    } else {
      orbitCamPos(orb, camera.position); camera.lookAt(orb.tx, orb.ty, orb.tz);
    }
    camera.updateMatrixWorld();

    hemi.color.copy(S.amb); hemi.groundColor.copy(S.gnd); hemi.intensity = S.ambI;
    sunLight.color.copy(S.lightCol); sunLight.intensity = S.lightI;
    sunLight.position.copy(S.lightDir).multiplyScalar(680).add(sunLight.target.position);
    scene.fog.color.copy(S.fog); scene.fog.density = S.fogD * sObj.fogMul;
    skyApply(sky, S, simT, sObj.cloudCover);
    flora.update(dt, simT, wind);

    const wu = water.material.uniforms;
    wu.uTime.value = simT * (0.45 + wind * 1.15);
    wu.uFogDen.value = scene.fog.density; wu.uFogCol.value.copy(S.fog);
    wu.uSunDir.value.copy(S.sunDir); wu.uSunCol.value.copy(S.sun); wu.uSunVis.value = S.sunVis;
    wu.uMoonDir.value.copy(S.moonDir); wu.uMoonVis.value = S.moonVis; wu.uNight.value = S.night;
    wu.uDeep.value.copy(S.deep); wu.uShallow.value.copy(S.shallow); wu.uFoamCol.value.copy(S.cLit);

    const mirrorCam = updateMirrorCamera(camera, wu.uTexMatrix.value);
    water.visible = false; CLIP.uClipOn.value = 1; skySetCamera(sky, mirrorCam);
    renderer.setRenderTarget(rtRefl); renderer.render(scene, mirrorCam);
    CLIP.uClipOn.value = 0; water.visible = true;

    skySetCamera(sky, camera);
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);

    if (Q.bloom) {
      fsQuad.material = downMat; downMat.uniforms.tSrc.value = rtScene.texture; downMat.uniforms.uTexel.value.set(1 / viewW, 1 / viewH); downMat.uniforms.uThresh.value = lerp(1.05, 0.72, glowFactor);
      renderer.setRenderTarget(rtB1); renderer.render(postScene, postCam);
      downMat.uniforms.tSrc.value = rtB1.texture; downMat.uniforms.uTexel.value.set(1 / rtB1.width, 1 / rtB1.height); downMat.uniforms.uThresh.value = 0;
      renderer.setRenderTarget(rtB2); renderer.render(postScene, postCam);
      fsQuad.material = upMat; upMat.uniforms.tSrc.value = rtB2.texture; upMat.uniforms.uTexel.value.set(1 / rtB2.width, 1 / rtB2.height); upMat.uniforms.uGain.value = 1.15;
      renderer.setRenderTarget(rtB3); renderer.render(postScene, postCam);
    }
    fsQuad.material = compMat; compMat.uniforms.tScene.value = rtScene.texture; compMat.uniforms.tBloom.value = Q.bloom ? rtB3.texture : rtB2.texture;
    compMat.uniforms.uExposure.value = S.exp; compMat.uniforms.uBloom.value = Q.bloom ? lerp(0.26, 0.52, glowFactor) : 0;
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);

    if (showLabels) {
      const vw = window.innerWidth, vh = window.innerHeight, placedBoxes = [];
      const cands = [];
      for (const n of labelNodes) {
        projV.copy(n.pos).project(camera);
        const dist = camera.position.distanceTo(n.pos);
        const isAct = n.l === activeLM;
        const maxD = isAct ? 1500 : (n.l.major ? 1100 : 620);
        if (projV.z >= 1 || Math.abs(projV.x) > 0.96 || Math.abs(projV.y) > 0.94 || dist > maxD) {
          n.el.style.opacity = '0'; n.el.style.pointerEvents = 'none'; continue;
        }
        cands.push({ n, sx: (projV.x * 0.5 + 0.5) * vw, sy: (-projV.y * 0.5 + 0.5) * vh, dist, isAct, maxD, prio: (isAct ? -10000 : 0) + dist + (n.l.major ? -120 : 0) });
      }
      cands.sort((a, b) => a.prio - b.prio);
      for (const c of cands) {
        const sc = c.isAct ? 1.04 : clamp(lerp(1.0, 0.80, (c.dist - 120) / 680), 0.80, 1.0);
        const estW = (c.n.l.name.length * 14 + 26) * sc, estH = 28 * sc;
        const bx0 = c.sx - estW * 0.5, by0 = c.sy - estH - 16 * sc, bx1 = c.sx + estW * 0.5, by1 = c.sy + 4;
        if (!c.isAct && placedBoxes.some((b) => bx0 < b[2] && bx1 > b[0] && by0 < b[3] && by1 > b[1])) {
          c.n.el.style.opacity = '0'; c.n.el.style.pointerEvents = 'none'; continue;
        }
        placedBoxes.push([bx0 - 6, by0 - 4, bx1 + 6, by1 + 4]);
        c.n.el.style.transform = `translate(${c.sx.toFixed(1)}px,${c.sy.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        c.n.el.style.opacity = '0.95'; c.n.el.style.pointerEvents = 'auto';
      }
    }
    miniMap.update(mode === 'walk' ? { x: walk.x, z: walk.z, active: activeLM } : { x: orb.tx, z: orb.tz, active: activeLM });
  }
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  main().catch((err) => {
    const el = document.getElementById('err');
    if (el) { el.style.display = 'block'; el.textContent = String(err && err.stack ? err.stack : err); }
    console.error(err);
  });
});
