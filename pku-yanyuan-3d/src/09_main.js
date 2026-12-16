// ===== 09_main.js =====
// ---------------------------------------------------------------------------
// 09 主程序：场景装配、四季平滑切换、昼夜循环、平面倒影、Bloom 后处理、
//    鸟瞰/漫步/自动游览相机、交互卡片与 URL 直达视角
// ---------------------------------------------------------------------------
const QUALITY = {
  high: { shadow: 4096, msaa: 4, refl: 0.5, bloom: true, dpr: 2, dens: 1.0, label: '高' },
  mid: { shadow: 2048, msaa: 2, refl: 0.45, bloom: true, dpr: 1.5, dens: 0.78, label: '中' },
  low: { shadow: 1024, msaa: 0, refl: 0.32, bloom: false, dpr: 1, dens: 0.52, label: '低' },
};
const SHICHEN = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
function shichenOf(h) { return SHICHEN[Math.floor(((h + 1) % 24) / 2)]; }
function phaseOf(h) {
  if (h < 4.8) return '夜阑'; if (h < 5.6) return '破晓'; if (h < 6.6) return '日出'; if (h < 9) return '晨光';
  if (h < 11.5) return '上午'; if (h < 13.5) return '正午'; if (h < 16.5) return '午后'; if (h < 17.8) return '夕照';
  if (h < 18.7) return '落日'; if (h < 19.6) return '薄暮'; if (h < 21) return '初夜'; return '月夜';
}

const FS_VS = `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DOWN_FS = `
precision highp float;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  if (uThresh > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= max(0.0, l - uThresh) / max(l, 1e-4); c = min(c, vec3(8.0)); }
  gl_FragColor = vec4(c, 1.0);
}`;
const UP_FS = `
precision highp float;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGain;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c * 0.25 * uGain, 1.0);
}`;
const COMP_FS = `
precision highp float;
uniform sampler2D tScene, tBloom;
uniform float uExposure, uBloom, uVig;
varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  c += texture2D(tBloom, vUv).rgb * uBloom;
  vec2 q = vUv - 0.5;
  c *= 1.0 - uVig * dot(q, q) * 1.4;
  c = aces(c * uExposure);
  c = pow(c, vec3(1.0 / 2.2));
  gl_FragColor = vec4(c, 1.0);
}`;

async function main() {
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);
  let qKey = P.get('q') || 'high';
  if (!QUALITY[qKey]) qKey = 'high';
  let Q = QUALITY[qKey];
  const stepEl = $('step'), barEl = $('barFill');
  const tick = async (msg, p) => { stepEl.textContent = msg; barEl.style.width = Math.round(p * 100) + '%'; await new Promise((r) => setTimeout(r, 16)); };
  if (P.get('ui') === '0') document.body.classList.add('noui');

  // ---- WebGL 渲染器 ----
  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance', logarithmicDepthBuffer: true });
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xffffff, 0.00022);
  const camera = new THREE.PerspectiveCamera(42, 1, 1.2, 22000);

  // ---- 天空、地形与远景西山 ----
  await tick('铺设燕园水系与地形…', 0.12);
  const sky = makeSky();
  scene.add(sky);
  const detail = detailTexture();
  const terrainMesh = makeTerrain(detail);
  scene.add(terrainMesh);
  scene.add(makeOuterAndHills());

  // ---- 营造古典燕园地标 ----
  await tick('营造西校门、博雅塔与古典建筑群…', 0.34);
  buildAllClassical();

  // ---- 营造今日现代燕园与全校建筑 ----
  await tick('构建图书馆、百讲、五四操场与全校楼群…', 0.56);
  buildModernLandmarks();
  buildAllCampusZones();

  const tileTex = tileTexture();
  const brickTex = brickTexture();
  const modTex = modernTexture();

  const archMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({
    vertexColors: true, map: brickTex, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide,
  }), 0.48), 0.14);
  const roofMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({
    vertexColors: true, map: tileTex, roughness: 0.58, metalness: 0.06, side: THREE.DoubleSide,
  }), 0.96), 0.14);
  const stoneMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.86, metalness: 0, flatShading: true, side: THREE.DoubleSide,
  }), 0.65), 0.14);
  const modernMat = withShadowFade(withClip(new THREE.MeshStandardMaterial({
    vertexColors: true, map: modTex, roughness: 0.82, metalness: 0.04, side: THREE.DoubleSide,
  }), 0.72), 0.14);
  const glassMat = withClip(new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.16, metalness: 0.55, transparent: true, opacity: 0.86, side: THREE.DoubleSide,
  }), 0.25);
  const glowMat = withClip(new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color('#6f8ca0'), side: THREE.DoubleSide }), 0);

  const buckets = [
    [G.arch, archMat, 'arch', true, true],
    [G.roof, roofMat, 'roof', true, true],
    [G.stone, stoneMat, 'stone', true, true],
    [G.modern, modernMat, 'modern', true, true],
    [G.glass, glassMat, 'glass', false, true],
    [G.glow, glowMat, 'glow', false, false],
  ];
  for (const [buf, mat, name, cs, rs] of buckets) {
    if (!buf.n) continue;
    const m = new THREE.Mesh(buf.build(), mat);
    m.castShadow = cs; m.receiveShadow = rs; m.frustumCulled = false; m.name = name;
    scene.add(m);
  }
  for (const pl of PLAQUES) scene.add(pl);

  // ---- 水面（带实时倒影与冬日冰面）----
  await tick('注入未名湖碧波与倒影…', 0.72);
  const water = makeWater(terrainH);
  scene.add(water);

  // ---- 四季林木、粒子与鲜活生态 ----
  await tick('栽植银杏垂柳与四季林木…', 0.86);
  const flora = makeFlora(Q.dens);
  scene.add(flora.group);
  const campusStudent = makeCampusStudent();
  scene.add(campusStudent.group);
  const campusCyclist = makeCampusCyclist();
  scene.add(campusCyclist.group);
  const ambientAudio = makeAmbientAudio();

  // ---- 灯光系统 ----
  const hemi = new THREE.HemisphereLight('#b0cef0', '#6a654f', 1.1);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight('#fff2dd', 3.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
  sunLight.shadow.camera.near = 60;
  sunLight.shadow.camera.far = 2200;
  const scR = 780;
  sunLight.shadow.camera.left = -scR; sunLight.shadow.camera.right = scR;
  sunLight.shadow.camera.top = scR; sunLight.shadow.camera.bottom = -scR;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.25;
  scene.add(sunLight);
  scene.add(sunLight.target);
  sunLight.target.position.set(20, 0, 220);

  // ---- 离屏目标：主场景、反射纹理、Bloom 两级管线 ----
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
    const rw = Math.max(64, Math.floor(viewW * Q.refl)), rh = Math.max(64, Math.floor(viewH * Q.refl));
    rtRefl = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    water.material.uniforms.tRefl.value = rtRefl.texture;
    rtB1 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 2), Math.max(4, viewH >> 2), { type: THREE.HalfFloatType });
    rtB2 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 3), Math.max(4, viewH >> 3), { type: THREE.HalfFloatType });
    rtB3 = new THREE.WebGLRenderTarget(Math.max(4, viewW >> 2), Math.max(4, viewH >> 2), { type: THREE.HalfFloatType });
  }
  rebuildTargets();
  window.addEventListener('resize', rebuildTargets);

  // ---- 状态与四季 / 时辰控制 ----
  let seasonIdx = P.has('season') ? clamp(parseInt(P.get('season'), 10) || 0, 0, 3) : 2; // 默认最美燕园金秋
  let targetSnow = SEASONS[seasonIdx].snow, curSnow = targetSnow;
  let targetIce = SEASONS[seasonIdx].ice, curIce = targetIce;
  const curGA = new THREE.Color(SEASONS[seasonIdx].gA);
  const curGB = new THREE.Color(SEASONS[seasonIdx].gB);
  const curGC = new THREE.Color(SEASONS[seasonIdx].gC);
  SEASON_U.uSnow.value = curSnow; SEASON_U.uIce.value = curIce;
  SEASON_U.uGColA.value.copy(curGA); SEASON_U.uGColB.value.copy(curGB); SEASON_U.uGColC.value.copy(curGC);
  flora.applySeason(SEASONS[seasonIdx]);
  campusStudent.applySeason(SEASONS[seasonIdx]);
  campusCyclist.applySeason(SEASONS[seasonIdx]);

  function setSeason(idx, instant) {
    seasonIdx = clamp(idx, 0, 3);
    const s = SEASONS[seasonIdx];
    targetSnow = s.snow; targetIce = s.ice;
    SEASON_U.uSeason.value = seasonIdx;
    flora.applySeason(s);
    campusStudent.applySeason(s);
    campusCyclist.applySeason(s);
    if (instant) {
      curSnow = targetSnow; curIce = targetIce;
      curGA.set(s.gA); curGB.set(s.gB); curGC.set(s.gC);
      SEASON_U.uSnow.value = curSnow; SEASON_U.uIce.value = curIce;
      SEASON_U.uGColA.value.copy(curGA); SEASON_U.uGColB.value.copy(curGB); SEASON_U.uGColC.value.copy(curGC);
    }
    document.querySelectorAll('[data-season]').forEach((b) => b.classList.toggle('on', Number(b.dataset.season) === seasonIdx));
    const sub = $('seasonDesc');
    if (sub) sub.textContent = s.label;
  }
  setSeason(seasonIdx, true);

  let hour = P.has('h') ? parseFloat(P.get('h')) : 16.4; // 默认午后金色夕照前
  if (!Number.isFinite(hour)) hour = 16.4;
  let playing = P.has('h') ? false : true;
  let speed = 0.08;
  let wind = 0.42;
  let showLabels = true;
  const S = makeDayState();

  // ---- 相机系统：鸟瞰环视 / 步入燕园 / 自动游览 / 平滑飞临 ----
  let mode = 'orbit';
  // 默认经典“一塔湖图”全景鸟瞰视角：从西南望向未名湖、博雅塔、一教、图书馆、静园、百讲与远方西山
  const orb = { tx: 12, ty: 10, tz: 195, dist: 515, yaw: -0.40, pitch: 0.43 };
  const walk = { x: -456, y: 3.0, z: 6, yaw: -Math.PI / 2, pitch: 0.04 };
  let fly = null;
  let tourIdx = 0, tourT = 0;

  function orbitCamPos(o, out) {
    const cp = Math.cos(o.pitch), sp = Math.sin(o.pitch);
    out.set(o.tx + Math.sin(o.yaw) * cp * o.dist, o.ty + sp * o.dist, o.tz + Math.cos(o.yaw) * cp * o.dist);
    return out;
  }

  function startFly(camPos, lookPos, dur) {
    const fromP = camera.position.clone();
    const fromL = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(60).add(camera.position);
    fly = {
      t: 0, dur: dur || 1.35,
      p0: fromP, p1: new THREE.Vector3(camPos[0], camPos[1], camPos[2]),
      l0: fromL, l1: new THREE.Vector3(lookPos[0], lookPos[1], lookPos[2]),
    };
  }

  function syncOrbitFromCamera(lookPt) {
    const dx = camera.position.x - lookPt.x, dy = camera.position.y - lookPt.y, dz = camera.position.z - lookPt.z;
    const dist = Math.max(mode === 'follow' ? 3.0 : 5.5, Math.hypot(dx, dy, dz));
    orb.tx = lookPt.x; orb.ty = lookPt.y; orb.tz = lookPt.z;
    orb.dist = dist;
    orb.pitch = clamp(Math.asin(clamp(dy / dist, -0.95, 0.95)), 0.04, 1.42);
    orb.yaw = Math.atan2(dx, dz);
  }

  let followTarget = null; // 'student' | 'cyclist' | null
  function activeActor() {
    return followTarget === 'cyclist' ? campusCyclist : campusStudent;
  }

  function setMode(m) {
    mode = m; fly = null;
    if (m !== 'follow') followTarget = null;
    $('btnOrbit').classList.toggle('on', m === 'orbit');
    $('btnWalk').classList.toggle('on', m === 'walk');
    $('btnTour').classList.toggle('on', m === 'tour');
    if ($('btnStudent')) $('btnStudent').classList.toggle('on', m === 'follow' && followTarget === 'student');
    if ($('btnCyclist')) $('btnCyclist').classList.toggle('on', m === 'follow' && followTarget === 'cyclist');
    if (m === 'walk') {
      miniMap.show(true);
      $('hint').innerHTML = '<b>W A S D</b> 漫步燕园 · <b>拖动</b>环顾 · <b>Shift</b> 疾行 · <b>冬季可踏冰未名湖</b>';
    } else if (m === 'tour') {
      tourT = 0;
      $('hint').innerHTML = '正在自动巡礼燕园胜景 · <b>任意拖动</b>退出巡游';
    } else if (m === 'follow') {
      const who = followTarget === 'cyclist' ? '骑车男生（百讲—图书馆—理教—二教环线）' : '自习女生（百讲 → 图书馆）';
      $('hint').innerHTML = `正在跟拍<b>${who}</b> · <b>拖动</b> 360° 环视 · <b>滚轮</b>拉近查看细节`;
    } else {
      $('hint').innerHTML = '<b>左键拖动</b>旋转 · <b>右键/Shift</b> 平移 · <b>滚轮</b>缩放 · <b>双击地面</b>飞临';
    }
  }

  // ---- 名称标识与景点卡片 ----
  const labelsEl = $('labels');
  const cardEl = $('card');
  let activeLM = null;
  const labelNodes = [];
  for (const l of LM) {
    const el = document.createElement('div');
    el.className = 'lbl' + (l.major ? ' major' : '') + (l.college ? ' college' : '') + (l.water ? ' water' : '');
    el.innerHTML = `<div class="plaque">${l.name}</div><div class="stem"></div><div class="pin"></div>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); focusLandmark(l, false); });
    labelsEl.appendChild(el);
    labelNodes.push({ l, el, pos: new THREE.Vector3(l.x, terrainH(l.x, l.z) + l.y, l.z) });
  }

  let actorCardKind = null; // 'student' | 'cyclist' | null
  function showCard(l) {
    actorCardKind = null;
    activeLM = l;
    $('cardName').textContent = l.name;
    $('cardDesc').textContent = l.desc;
    $('cardFly').textContent = '飞临俯瞰';
    $('cardEnter').textContent = '步入此景';
    cardEl.classList.add('show');
    for (const n of labelNodes) n.el.classList.toggle('active', n.l === l);
  }
  function focusActor(kind, instant, resetStart) {
    const actor = kind === 'cyclist' ? campusCyclist : campusStudent;
    if (resetStart) actor.resetToHall();
    const st = actor.getState();
    actorCardKind = kind;
    activeLM = null;
    for (const n of labelNodes) n.el.classList.remove('active');
    if (kind === 'cyclist') {
      $('cardName').textContent = '骑行燕园的北大男生';
      $('cardDesc').textContent = '背着双肩包骑着校园通勤单车，沿百讲东侧—图书馆东门—文史楼—理教—二教林荫主路穿行赶课。可拖动 360° 环视或滚轮拉近细看车轮转动、踩踏联动与弯道压弯。';
      $('cardFly').textContent = '从百讲旁重新出发';
      $('cardEnter').textContent = '步入路旁观车';
    } else {
      $('cardName').textContent = '赶去自习的北大女生';
      $('cardDesc').textContent = '背着双肩包、怀抱教材与笔记本，正从百周年纪念讲堂外广场快步赶往北京大学图书馆东门上自习。可拖动 360° 环视或滚轮拉近细看造型与步态。';
      $('cardFly').textContent = '从百讲重新出发';
      $('cardEnter').textContent = '步入身旁同行';
    }
    cardEl.classList.add('show');

    followTarget = kind;
    setMode('follow');
    const camYaw = kind === 'cyclist' ? (st.yaw - 1.12) : (st.yaw - 1.38);
    const dist = kind === 'cyclist' ? 6.0 : 5.6;
    const pitch = kind === 'cyclist' ? 0.21 : 0.20;
    const lookH = kind === 'cyclist' ? 1.12 : 1.02;
    const lookPos = [st.x, st.y + lookH, st.z];
    const camPos = [
      st.x + Math.sin(camYaw) * Math.cos(pitch) * dist,
      st.y + lookH + Math.sin(pitch) * dist,
      st.z + Math.cos(camYaw) * Math.cos(pitch) * dist,
    ];
    if (instant) {
      orb.tx = lookPos[0]; orb.ty = lookPos[1]; orb.tz = lookPos[2];
      orb.dist = dist; orb.yaw = camYaw; orb.pitch = pitch;
      orbitCamPos(orb, camera.position);
      camera.lookAt(orb.tx, orb.ty, orb.tz);
    } else {
      startFly(camPos, lookPos, 1.15);
    }
  }
  function focusLandmark(l, instant) {
    showCard(l);
    setMode('orbit');
    if (instant) {
      camera.position.set(l.cam[0], l.cam[1], l.cam[2]);
      camera.lookAt(l.look[0], l.look[1], l.look[2]);
      syncOrbitFromCamera(new THREE.Vector3(l.look[0], l.look[1], l.look[2]));
    } else {
      startFly(l.cam, l.look, 1.35);
    }
  }
  function walkToSpot(x, z, yaw) {
    setMode('walk');
    const h = surfaceH(x, z);
    walk.x = x; walk.z = z; walk.y = h + 1.75;
    if (yaw !== undefined) walk.yaw = yaw;
    walk.pitch = 0.03;
  }

  // 快捷导览双栏切换（名胜与生活 / 院系大楼）+ 全校地标实时模糊搜索
  const viewGrid = $('viewGrid');
  let activeTab = P.get('tab') === 'college' ? 'college' : 'scenic';
  function shortBtnLabel(l) {
    const map = {
      guanghua1: '光华1号楼', guanghua: '光华2号楼', faxue: '法学院', zhengguan: '政府管理学院',
      renwen: '李兆基人文学苑', yuanpei: '元培·俄文楼', langrun: '国发院·朗润园',
      xinchuan: '新闻与传播', xinguan: '信管·对外汉语', kaogu: '考古·赛克勒',
      shuxue: '数学·理科一号', wuli: '物理·理科二号', shengke: '生命科学学院', huanjing: '环境·微纳大厦',
    };
    if (map[l.id]) return map[l.id];
    return l.name
      .replace(/（.*?）/, '')
      .replace(' · 石舫', '')
      .replace(' · 国家发展研究院', '')
      .replace('邱德拔体育馆 · 游泳馆', '邱德拔·游泳馆')
      .replace('三角地 · 新太阳', '三角地·新太阳')
      .replace('北京大学', '');
  }
  function renderQuickTab(tab) {
    activeTab = tab;
    $('tabScenic').classList.toggle('on', tab === 'scenic');
    $('tabCollege').classList.toggle('on', tab === 'college');
    viewGrid.innerHTML = '';
    const ids = tab === 'college' ? COLLEGE_VIEWS : QUICK_VIEWS;
    for (const id of ids) {
      const l = LM.find((k) => k.id === id);
      if (!l) continue;
      const btn = document.createElement('button');
      btn.textContent = shortBtnLabel(l);
      btn.addEventListener('click', () => focusLandmark(l, false));
      viewGrid.appendChild(btn);
    }
    if (typeof miniMap !== 'undefined' && miniMap.setTab) miniMap.setTab(tab);
  }
  $('tabScenic').addEventListener('click', () => renderQuickTab('scenic'));
  $('tabCollege').addEventListener('click', () => renderQuickTab('college'));
  const searchIn = $('lmSearch'), searchClear = $('lmClear'), searchRes = $('searchRes');
  function renderSearch(q) {
    const kw = (q || '').trim().toLowerCase();
    searchClear.classList.toggle('on', kw.length > 0);
    if (!kw) { searchRes.classList.remove('on'); searchRes.innerHTML = ''; return; }
    const hits = LM.filter((l) => l.name.toLowerCase().includes(kw) || l.desc.toLowerCase().includes(kw) || l.id.includes(kw));
    searchRes.innerHTML = '';
    if (!hits.length) {
      const empty = document.createElement('div');
      empty.textContent = '未找到匹配地标或院系';
      searchRes.appendChild(empty);
    } else {
      for (const l of hits) {
        const row = document.createElement('div');
        row.innerHTML = `<span>${l.name}</span><i>${l.college ? '院系学术' : (l.major ? '核心胜景' : '燕园地标')}</i>`;
        row.addEventListener('click', () => {
          focusLandmark(l, false);
          searchRes.classList.remove('on');
        });
        searchRes.appendChild(row);
      }
    }
    searchRes.classList.add('on');
  }
  searchIn.addEventListener('input', () => renderSearch(searchIn.value));
  searchIn.addEventListener('focus', () => { if (searchIn.value.trim()) renderSearch(searchIn.value); });
  searchIn.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      const kw = searchIn.value.trim().toLowerCase();
      const first = LM.find((l) => l.name.toLowerCase().includes(kw) || l.desc.toLowerCase().includes(kw) || l.id.includes(kw));
      if (first) { focusLandmark(first, false); searchRes.classList.remove('on'); searchIn.blur(); }
    } else if (e.key === 'Escape') {
      searchIn.value = ''; renderSearch(''); searchIn.blur();
    }
  });
  searchClear.addEventListener('click', () => { searchIn.value = ''; renderSearch(''); searchIn.focus(); });

  // 微缩地图
  const miniMap = makeMiniMap((tx, tz) => {
    if (mode === 'walk') {
      walkToSpot(tx, tz);
    } else {
      const ty = Math.max(0.5, terrainH(tx, tz));
      startFly([tx - 65, ty + 38, tz + 65], [tx, ty + 4, tz], 1.15);
    }
  });
  miniMap.show(true); // 默认开启可随时收起的燕园微缩地图
  renderQuickTab(activeTab);

  // ---- 地面高度与可步入桥面/冬日冰面判断 ----
  function surfaceH(x, z) {
    let h = terrainH(x, z);
    for (const d of WALK.decks) {
      if (sdBoxRot(x, z, d.cx, d.cz, d.hw, d.hd, d.rot) < 0) h = Math.max(h, d.h);
    }
    // 冬季未名湖封冻：允许在冰面上自由滑行漫步！
    if (curIce > 0.55 && h < 0.05) h = 0.08;
    return h;
  }
  function canWalkTo(x, z) {
    if (x < WORLD.x0 + 10 || x > WORLD.x1 - 10 || z < WORLD.z0 + 10 || z > WORLD.z1 - 10) return false;
    const h = surfaceH(x, z);
    if (curIce <= 0.55 && h < 0.15) return false;
    for (const w of WALK.walls) {
      if (sdBoxRot(x, z, w.cx, w.cz, w.hw, w.hd, w.rot) < 0) {
        if (w.poly) {
          if (pointInPoly(x, z, w.poly)) {
            let inHole = false;
            if (w.holes) for (const hr of w.holes) if (pointInPoly(x, z, hr)) { inHole = true; break; }
            if (!inHole) return false;
          }
        } else {
          return false;
        }
      }
    }
    return true;
  }

  // ---- 鼠标 / 键盘交互 ----
  let drag = 0, lx = 0, ly = 0;
  const keys = {};
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e.button === 2 || e.shiftKey ? 2 : 1;
    lx = e.clientX; ly = e.clientY;
    if (mode === 'tour') setMode('orbit');
    fly = null;
  });
  canvas.addEventListener('pointerup', () => { drag = 0; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    if (mode === 'walk') {
      walk.yaw -= dx * 0.0038;
      walk.pitch = clamp(walk.pitch - dy * 0.0032, -0.75, 0.85);
    } else {
      if (drag === 1) {
        orb.yaw -= dx * 0.0052;
        orb.pitch = clamp(orb.pitch + dy * 0.0046, mode === 'follow' ? 0.04 : 0.06, 1.44);
      } else if (mode !== 'follow') {
        const pan = orb.dist * 0.0014;
        const cy = Math.cos(orb.yaw), sy = Math.sin(orb.yaw);
        orb.tx = clamp(orb.tx + (-cy * dx - sy * dy) * pan, WORLD.x0, WORLD.x1);
        orb.tz = clamp(orb.tz + (sy * dx - cy * dy) * pan, WORLD.z0, WORLD.z1);
      }
    }
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (mode === 'orbit' || mode === 'follow') {
      const minD = mode === 'follow' ? 2.8 : 5.5;
      const maxD = mode === 'follow' ? 180 : 1180;
      orb.dist = clamp(orb.dist * Math.exp(e.deltaY * 0.0011), minD, maxD);
    }
  }, { passive: false });

  // 双击地面飞临
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener('dblclick', (e) => {
    if (mode !== 'orbit') return;
    ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObject(terrainMesh, false);
    if (hits.length) {
      const p = hits[0].point;
      startFly([p.x + Math.sin(orb.yaw) * 85, p.y + 42, p.z + Math.cos(orb.yaw) * 85], [p.x, p.y + 4, p.z], 1.1);
    }
  });

  function togglePureMode(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('noui');
    document.body.classList.toggle('noui', next);
  }
  function toggleFullScreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  }

  window.addEventListener('keydown', (e) => {
    if (document.activeElement === searchIn) return;
    keys[e.code] = true;
    if (e.code === 'KeyH') togglePureMode();
    else if (e.code === 'KeyF') toggleFullScreen();
    else if (e.code === 'Space' && mode !== 'walk') {
      e.preventDefault();
      playing = !playing;
      $('btnPlay').classList.toggle('on', playing);
    } else if (e.code === 'Escape' && document.body.classList.contains('noui')) {
      togglePureMode(false);
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // ---- UI 事件绑定 ----
  const slider = $('timeSlider');
  slider.value = hour;
  slider.addEventListener('input', () => { hour = parseFloat(slider.value); playing = false; $('btnPlay').classList.remove('on'); });
  $('btnPlay').addEventListener('click', () => { playing = !playing; $('btnPlay').classList.toggle('on', playing); });
  $('btnSlow').addEventListener('click', () => { speed = 0.04; playing = true; $('btnPlay').classList.add('on'); });
  $('btnFast').addEventListener('click', () => { speed = 0.45; playing = true; $('btnPlay').classList.add('on'); });
  document.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
    hour = parseFloat(b.dataset.t); slider.value = hour; playing = false; $('btnPlay').classList.remove('on');
  }));
  document.querySelectorAll('[data-season]').forEach((b) => b.addEventListener('click', () => setSeason(Number(b.dataset.season), false)));
  $('btnOrbit').addEventListener('click', () => setMode('orbit'));
  $('btnWalk').addEventListener('click', () => {
    if (activeLM && activeLM.walk) walkToSpot(activeLM.walk[0], activeLM.walk[1], activeLM.walk[2]);
    else walkToSpot(-456, 6, -Math.PI / 2);
  });
  $('btnTour').addEventListener('click', () => setMode('tour'));
  $('btnStudent').addEventListener('click', () => focusActor('student', false, false));
  $('btnCyclist').addEventListener('click', () => focusActor('cyclist', false, false));
  $('btnHome').addEventListener('click', () => {
    setMode('orbit');
    cardEl.classList.remove('show');
    startFly([-220, 290, 740], [20, 8, 220], 1.4);
  });
  $('btnLabels').addEventListener('click', () => {
    showLabels = !showLabels;
    $('btnLabels').classList.toggle('on', showLabels);
    labelsEl.style.display = showLabels ? '' : 'none';
  });
  $('btnAudio').addEventListener('click', () => {
    const on = ambientAudio.toggle();
    $('btnAudio').classList.toggle('on', on);
    $('btnAudio').textContent = on ? '燕园声景：开' : '燕园声景：关';
  });
  $('btnQuality').addEventListener('click', () => {
    const order = ['high', 'mid', 'low'];
    qKey = order[(order.indexOf(qKey) + 1) % 3];
    Q = QUALITY[qKey];
    $('btnQuality').textContent = '画质：' + Q.label;
    sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    rebuildTargets();
  });
  $('windSlider').addEventListener('input', (e) => { wind = parseFloat(e.target.value); });
  $('btnPure').addEventListener('click', () => togglePureMode(true));
  $('pureExit').addEventListener('click', () => togglePureMode(false));
  $('btnFull').addEventListener('click', () => toggleFullScreen());
  $('cardClose').addEventListener('click', () => {
    cardEl.classList.remove('show');
    activeLM = null;
    actorCardKind = null;
    for (const n of labelNodes) n.el.classList.remove('active');
  });
  $('cardFly').addEventListener('click', () => {
    if (actorCardKind) focusActor(actorCardKind, false, true);
    else if (activeLM) focusLandmark(activeLM, false);
  });
  $('cardEnter').addEventListener('click', () => {
    if (actorCardKind) {
      const st = (actorCardKind === 'cyclist' ? campusCyclist : campusStudent).getState();
      const ahead = actorCardKind === 'cyclist' ? 4.2 : -2.4;
      const side = actorCardKind === 'cyclist' ? -3.0 : 2.0;
      const sx = st.x + Math.sin(st.yaw) * ahead + Math.cos(st.yaw) * side;
      const sz = st.z + Math.cos(st.yaw) * ahead - Math.sin(st.yaw) * side;
      const lookYaw = Math.atan2(sx - st.x, sz - st.z);
      walkToSpot(sx, sz, lookYaw);
    } else if (activeLM && activeLM.walk) {
      walkToSpot(activeLM.walk[0], activeLM.walk[1], activeLM.walk[2]);
    }
  });
  $('panelCollapse').addEventListener('click', () => $('panel').classList.add('collapsed'));
  $('panelToggle').addEventListener('click', () => $('panel').classList.remove('collapsed'));

  // URL 预设视角直达（便于分享指定风景或自动视觉验收截图：支持 ?view=id 或 ?cam=x,y,z&look=tx,ty,tz&season=0..3&t=hour）
  if (P.has('season')) setSeason(clamp(parseInt(P.get('season'), 10) || 0, 0, 3), true);
  if (P.has('t')) { hour = clamp(parseFloat(P.get('t')) || 16.2, 0, 24); slider.value = hour; playing = false; }
  const reqView = P.get('view');
  const reqCam = P.get('cam'), reqLook = P.get('look');
  if (reqCam && reqLook) {
    const cp = reqCam.split(',').map(Number), lp = reqLook.split(',').map(Number);
    if (cp.length === 3 && lp.length === 3) {
      camera.position.set(cp[0], cp[1], cp[2]);
      camera.lookAt(lp[0], lp[1], lp[2]);
      syncOrbitFromCamera(new THREE.Vector3(lp[0], lp[1], lp[2]));
    }
    setMode('orbit');
  } else if (reqView === 'overview') {
    camera.position.set(-220, 290, 740); camera.lookAt(20, 8, 220);
    syncOrbitFromCamera(new THREE.Vector3(20, 8, 220));
    setMode('orbit');
  } else if (reqView === 'student') {
    focusActor('student', true, true);
  } else if (reqView === 'cyclist') {
    focusActor('cyclist', true, true);
  } else if (reqView) {
    const lm = LM.find((k) => k.id === reqView);
    if (lm) focusLandmark(lm, true);
    else setMode('orbit');
  } else {
    orbitCamPos(orb, camera.position);
    camera.lookAt(orb.tx, orb.ty, orb.tz);
    setMode('orbit');
  }

  await tick('燕园盛景已就绪', 1.0);
  if (P.has('view') || P.has('cam')) {
    $('loading').style.display = 'none';
  } else {
    $('loading').classList.add('done');
  }

  // ---- 主渲染循环 ----
  const projV = new THREE.Vector3();
  const tmpGA = new THREE.Color(), tmpGB = new THREE.Color(), tmpGC = new THREE.Color();
  const glowDayCol = new THREE.Color('#4c6b82'), glowNightCol = new THREE.Color('#ffda86');
  let lastT = performance.now(), simT = 0, fpsAcc = 0, fpsCnt = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    simT += dt;
    fpsAcc += dt; fpsCnt++;
    if (fpsAcc > 0.6) {
      $('perf').textContent = Math.round(fpsCnt / fpsAcc) + ' FPS · ' + SEASONS[seasonIdx].name + ' · 全校燕园';
      fpsAcc = 0; fpsCnt = 0;
    }

    // 1. 昼夜推进
    if (playing) {
      hour = (hour + dt * speed) % 24;
      slider.value = hour.toFixed(2);
    }
    dayState(hour, S);
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    $('shichen').textContent = shichenOf(hour);
    $('phase').textContent = phaseOf(hour);
    $('hhmm').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');

    // 2. 四季参数平滑过渡（积雪、冰面、草色）
    const sObj = SEASONS[seasonIdx];
    const kLerp = 1 - Math.exp(-dt * 2.8);
    curSnow = lerp(curSnow, targetSnow, kLerp);
    curIce = lerp(curIce, targetIce, kLerp);
    tmpGA.set(sObj.gA); tmpGB.set(sObj.gB); tmpGC.set(sObj.gC);
    curGA.lerp(tmpGA, kLerp); curGB.lerp(tmpGB, kLerp); curGC.lerp(tmpGC, kLerp);
    SEASON_U.uSnow.value = curSnow;
    SEASON_U.uIce.value = curIce;
    SEASON_U.uNight.value = S.night;
    SEASON_U.uGColA.value.copy(curGA);
    SEASON_U.uGColB.value.copy(curGB);
    SEASON_U.uGColC.value.copy(curGC);

    // 3. 夜间窗灯与灯笼自发光强度（白天呈现蓝灰窗玻璃，黄昏入夜瞬间璀璨温暖！）
    const glowFactor = smooth(0.12, 0.72, S.night);
    glowMat.color.copy(glowDayCol).lerp(glowNightCol, glowFactor);
    glowMat.color.multiplyScalar(lerp(0.65, 2.35, glowFactor));

    // 3.5 先推进校园人物，确保跟拍机位零抖动对齐
    campusStudent.update(dt, simT, wind);
    campusCyclist.update(dt, simT);

    // 4. 相机更新
    if (fly) {
      fly.t += dt / fly.dur;
      const e = ease(sat(fly.t));
      if (mode === 'follow') {
        const isCyc = followTarget === 'cyclist';
        const st = activeActor().getState();
        const camYaw = isCyc ? (st.yaw - 1.12) : (st.yaw - 1.38);
        const dist = isCyc ? 6.0 : 5.6;
        const pitch = isCyc ? 0.21 : 0.20;
        const lookH = isCyc ? 1.12 : 1.02;
        fly.l1.set(st.x, st.y + lookH, st.z);
        fly.p1.set(
          st.x + Math.sin(camYaw) * Math.cos(pitch) * dist,
          st.y + lookH + Math.sin(pitch) * dist,
          st.z + Math.cos(camYaw) * Math.cos(pitch) * dist
        );
      }
      camera.position.lerpVectors(fly.p0, fly.p1, e);
      const lk = new THREE.Vector3().lerpVectors(fly.l0, fly.l1, e);
      camera.lookAt(lk);
      if (fly.t >= 1) { syncOrbitFromCamera(fly.l1); fly = null; }
    } else if (mode === 'follow') {
      const st = activeActor().getState();
      const lookH = followTarget === 'cyclist' ? 1.12 : 1.02;
      const kF = 1 - Math.exp(-dt * 14);
      orb.tx = lerp(orb.tx, st.x, kF);
      orb.ty = lerp(orb.ty, st.y + lookH, kF);
      orb.tz = lerp(orb.tz, st.z, kF);
      orbitCamPos(orb, camera.position);
      camera.lookAt(orb.tx, orb.ty, orb.tz);
    } else if (mode === 'walk') {
      const spd = (keys.ShiftLeft || keys.ShiftRight ? 26 : 12.5) * dt;
      let mx = 0, mz = 0;
      if (keys.KeyW || keys.ArrowUp) mz -= 1;
      if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;
      if (mx || mz) {
        const l = Math.hypot(mx, mz); mx /= l; mz /= l;
        const cy = Math.cos(walk.yaw), sy = Math.sin(walk.yaw);
        const nx = walk.x + (mx * cy + mz * sy) * spd;
        const nz = walk.z + (-mx * sy + mz * cy) * spd;
        if (canWalkTo(nx, nz)) { walk.x = nx; walk.z = nz; }
        else if (canWalkTo(nx, walk.z)) walk.x = nx;
        else if (canWalkTo(walk.x, nz)) walk.z = nz;
      }
      walk.y = lerp(walk.y, surfaceH(walk.x, walk.z) + 1.8, 1 - Math.exp(-dt * 12));
      camera.position.set(walk.x, walk.y, walk.z);
      const cp = Math.cos(walk.pitch), sp = Math.sin(walk.pitch);
      camera.lookAt(walk.x - Math.sin(walk.yaw) * cp * 10, walk.y + sp * 10, walk.z - Math.cos(walk.yaw) * cp * 10);
    } else if (mode === 'tour') {
      tourT += dt;
      const lm = LM.find((k) => k.id === TOUR_IDS[tourIdx % TOUR_IDS.length]);
      if (tourT < 0.06) {
        showCard(lm);
        startFly(lm.cam, lm.look, 2.2);
      } else if (tourT > 7.2) {
        tourIdx = (tourIdx + 1) % TOUR_IDS.length;
        tourT = 0;
      } else {
        // 抵达后柔和环绕
        orb.yaw += dt * 0.085;
        orbitCamPos(orb, camera.position);
        camera.lookAt(orb.tx, orb.ty, orb.tz);
      }
    } else {
      orbitCamPos(orb, camera.position);
      camera.lookAt(orb.tx, orb.ty, orb.tz);
    }
    camera.updateMatrixWorld();

    // 5. 灯光、雾、天空、水面与生态动画更新
    hemi.color.copy(S.amb); hemi.groundColor.copy(S.gnd); hemi.intensity = S.ambI;
    sunLight.color.copy(S.lightCol); sunLight.intensity = S.lightI;
    sunLight.position.copy(S.lightDir).multiplyScalar(780).add(sunLight.target.position);
    scene.fog.color.copy(S.fog);
    scene.fog.density = S.fogD * sObj.fogMul;

    skyApply(sky, S, simT, sObj.cloudCover);
    flora.update(dt, simT, wind);
    ambientAudio.update(dt, wind, seasonIdx === 3);

    const wu = water.material.uniforms;
    wu.uTime.value = simT * (0.45 + wind * 1.15);
    wu.uFogDen.value = scene.fog.density;
    wu.uFogCol.value.copy(S.fog);
    wu.uSunDir.value.copy(S.sunDir); wu.uSunCol.value.copy(S.sun); wu.uSunVis.value = S.sunVis;
    wu.uMoonDir.value.copy(S.moonDir); wu.uMoonVis.value = S.moonVis; wu.uNight.value = S.night;
    wu.uDeep.value.copy(S.deep); wu.uShallow.value.copy(S.shallow);
    wu.uFoamCol.value.copy(S.cLit);

    // 6. 平面镜面反射通道
    const mirrorCam = updateMirrorCamera(camera, wu.uTexMatrix.value);
    water.visible = false;
    CLIP.uClipOn.value = 1;
    skySetCamera(sky, mirrorCam);
    renderer.setRenderTarget(rtRefl);
    renderer.render(scene, mirrorCam);
    CLIP.uClipOn.value = 0;
    water.visible = true;

    // 7. 主场景通道
    skySetCamera(sky, camera);
    renderer.setRenderTarget(rtScene);
    renderer.render(scene, camera);

    // 8. Bloom + ACES 电影级色调映射合成输出
    if (Q.bloom) {
      fsQuad.material = downMat;
      downMat.uniforms.tSrc.value = rtScene.texture;
      downMat.uniforms.uTexel.value.set(1 / viewW, 1 / viewH);
      downMat.uniforms.uThresh.value = lerp(1.05, 0.72, glowFactor);
      renderer.setRenderTarget(rtB1); renderer.render(postScene, postCam);

      downMat.uniforms.tSrc.value = rtB1.texture;
      downMat.uniforms.uTexel.value.set(1 / rtB1.width, 1 / rtB1.height);
      downMat.uniforms.uThresh.value = 0.0;
      renderer.setRenderTarget(rtB2); renderer.render(postScene, postCam);

      fsQuad.material = upMat;
      upMat.uniforms.tSrc.value = rtB2.texture;
      upMat.uniforms.uTexel.value.set(1 / rtB2.width, 1 / rtB2.height);
      upMat.uniforms.uGain.value = 1.15;
      renderer.setRenderTarget(rtB3); renderer.render(postScene, postCam);
    }

    fsQuad.material = compMat;
    compMat.uniforms.tScene.value = rtScene.texture;
    compMat.uniforms.tBloom.value = Q.bloom ? rtB3.texture : rtB2.texture;
    compMat.uniforms.uExposure.value = S.exp;
    compMat.uniforms.uBloom.value = Q.bloom ? lerp(0.26, 0.52, glowFactor) : 0.0;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);

    // 9. 更新浮动名称标识投影（按焦点/院系模式/距离优先级排序 + 屏幕空间智能避让防堆叠 + 远近透视缩放）
    if (showLabels) {
      const vw = window.innerWidth, vh = window.innerHeight;
      const lowCam = camera.position.y < 68;
      const colMode = activeTab === 'college';
      const maxMajorDist = lowCam ? 620 : 1320;
      const maxColDist = colMode ? 1550 : (lowCam ? 520 : 1120);
      const maxMinorDist = lowCam ? 340 : 580;
      const cands = [];
      for (const n of labelNodes) {
        projV.copy(n.pos).project(camera);
        const dist = camera.position.distanceTo(n.pos);
        const isAct = n.l === activeLM;
        const maxD = isAct ? 1800 : (n.l.college ? maxColDist : (n.l.major ? maxMajorDist : maxMinorDist));
        const inView = projV.z < 1 && projV.x > -0.98 && projV.x < 0.98 && projV.y > -0.96 && projV.y < 0.96 && dist < maxD;
        if (!inView) {
          n.el.style.opacity = '0';
          n.el.style.pointerEvents = 'none';
          continue;
        }
        const sx = (projV.x * 0.5 + 0.5) * vw, sy = (-projV.y * 0.5 + 0.5) * vh;
        const modeBoost = colMode ? (n.l.college ? -360 : 80) : (n.l.major ? -140 : (n.l.college ? -75 : 0));
        const prio = (isAct ? -10000 : 0) + dist + modeBoost;
        cands.push({ n, sx, sy, dist, isAct, maxD, prio });
      }
      cands.sort((a, b) => a.prio - b.prio);
      const actCand = activeLM ? cands.find((k) => k.isAct) : null;
      const placedBoxes = [];
      for (const c of cands) {
        // 平视聚焦某栋核心建筑时，屏蔽其正后方穿墙透出、遮挡立面牌匾的远景标签
        if (actCand && !c.isAct && lowCam && c.dist > actCand.dist + 60 && Math.abs(c.sx - actCand.sx) < 250) {
          c.n.el.style.opacity = '0';
          c.n.el.style.pointerEvents = 'none';
          continue;
        }
        const sc = c.isAct ? 1.04 : clamp(lerp(1.0, 0.78, (c.dist - 120) / 720), 0.78, 1.0);
        const estW = (c.n.l.name.length * (c.n.l.major ? 16 : 13.5) + 26) * sc;
        const estH = (c.n.l.major ? 30 : 26) * sc;
        const bx0 = c.sx - estW * 0.5, by0 = c.sy - estH - 18 * sc, bx1 = c.sx + estW * 0.5, by1 = c.sy + 4;
        let hit = false;
        if (!c.isAct) {
          for (let i = 0; i < placedBoxes.length; i++) {
            const b = placedBoxes[i];
            if (bx0 < b[2] && bx1 > b[0] && by0 < b[3] && by1 > b[1]) { hit = true; break; }
          }
        }
        if (hit) {
          c.n.el.style.opacity = '0';
          c.n.el.style.pointerEvents = 'none';
          continue;
        }
        placedBoxes.push([bx0 - 6, by0 - 4, bx1 + 6, by1 + 4]);
        const fade = c.isAct ? 1.0 : clamp(1 - (c.dist - c.maxD * 0.66) / (c.maxD * 0.34), 0, c.n.l.major ? 0.96 : 0.90);
        c.n.el.style.transform = `translate(${c.sx.toFixed(1)}px,${c.sy.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        c.n.el.style.opacity = fade.toFixed(2);
        c.n.el.style.pointerEvents = fade > 0.15 ? 'auto' : 'none';
      }
    }

    // 10. 更新燕园微缩地图位置与焦点指示
    const mapState = mode === 'walk'
      ? { x: walk.x, z: walk.z, yaw: walk.yaw, active: activeLM }
      : { x: orb.tx, z: orb.tz, yaw: orb.yaw, camX: camera.position.x, camZ: camera.position.z, active: activeLM };
    miniMap.update(mapState, mode);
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
