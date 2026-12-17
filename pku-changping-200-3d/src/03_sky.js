// ===== 03_sky.js =====
// ---------------------------------------------------------------------------
// 03 天空、十二时辰昼夜与燕园四季系统（春/夏/秋/冬）
// ---------------------------------------------------------------------------
const SEASONS = [
  {
    id: 0, name: '春', label: '燕园春色 · 柳绿玉兰',
    gA: '#5f8b3e', gB: '#85a84f', gC: '#c9d488',
    snow: 0, ice: 0, fogMul: 1.05, skyTint: '#e8f4ff', cloudCover: 0.48,
    leafDecid: '#6fa848', leafGinkgo: '#7bb54c', leafWillow: '#8bc456', leafBlossom: '#f4c8d4',
    particle: 'petal',
  },
  {
    id: 1, name: '夏', label: '未名盛夏 · 荷风浓荫',
    gA: '#3e6e2e', gB: '#588a3c', gC: '#7b9c46',
    snow: 0, ice: 0, fogMul: 0.95, skyTint: '#dcf0ff', cloudCover: 0.44,
    leafDecid: '#3c7a30', leafGinkgo: '#4c8838', leafWillow: '#52943c', leafBlossom: '#4f8c3a',
    particle: 'none',
  },
  {
    id: 2, name: '秋', label: '燕园金秋 · 银杏霜叶',
    gA: '#5d7438', gB: '#8a8e42', gC: '#c89a40',
    snow: 0, ice: 0, fogMul: 0.88, skyTint: '#f2f6ff', cloudCover: 0.50,
    leafDecid: '#c45b28', leafGinkgo: '#e8b62c', leafWillow: '#a4a242', leafBlossom: '#d47434',
    particle: 'leaf',
  },
  {
    id: 3, name: '冬', label: '未名冬雪 · 冰场飞檐',
    gA: '#7d8072', gB: '#989a8e', gC: '#c4c7c2',
    snow: 1, ice: 1, fogMul: 1.12, skyTint: '#dce8f6', cloudCover: 0.42,
    leafDecid: '#a8b0bc', leafGinkgo: '#b4bac6', leafWillow: '#adb6c2', leafBlossom: '#c8d2de',
    particle: 'snow',
  },
];

const DAY_KEYS = [
  { h: 0.0, zen: '#050916', hor: '#121b38', glow: '#000000', sun: '#000000', sunI: 0.0, moonI: 1.0, amb: '#41558c', ambI: 0.82, gnd: '#1c2436', fog: '#0e152c', fogD: 0.00018, deep: '#040a1a', shallow: '#0c1c34', tint: '#7f97d0', star: 1.0, cLit: '#2c3a5c', cDark: '#0a0e1c', exp: 1.12 },
  { h: 4.8, zen: '#0a1230', hor: '#2a2f58', glow: '#3a2a55', sun: '#000000', sunI: 0.0, moonI: 0.55, amb: '#4a5a90', ambI: 0.74, gnd: '#22283a', fog: '#1c2140', fogD: 0.00030, deep: '#081226', shallow: '#1a2444', tint: '#8f9cd0', star: 0.75, cLit: '#4a4a70', cDark: '#141828', exp: 1.18 },
  { h: 5.6, zen: '#27407c', hor: '#e08a5a', glow: '#ff6a30', sun: '#ff7038', sunI: 0.0, moonI: 0.12, amb: '#6a78a8', ambI: 0.78, gnd: '#3e3642', fog: '#b98a78', fogD: 0.00042, deep: '#1c2c4c', shallow: '#9a7668', tint: '#f0b8a0', star: 0.2, cLit: '#e08c74', cDark: '#4a3a58', exp: 1.08 },
  { h: 6.2, zen: '#3565ae', hor: '#f6b27a', glow: '#ff8a3c', sun: '#ff9a50', sunI: 1.6, moonI: 0.0, amb: '#8f9cc4', ambI: 0.88, gnd: '#544644', fog: '#e0b090', fogD: 0.00038, deep: '#22405e', shallow: '#b08874', tint: '#ffd0a8', star: 0.02, cLit: '#ffc090', cDark: '#6a5a70', exp: 1.05 },
  { h: 7.5, zen: '#3b7ac8', hor: '#cfe2f4', glow: '#ffd8a0', sun: '#ffd8ae', sunI: 2.7, moonI: 0.0, amb: '#a4c4ea', ambI: 1.02, gnd: '#6e6a54', fog: '#c8d8e6', fogD: 0.00022, deep: '#185474', shallow: '#5caab4', tint: '#fff0dc', star: 0.0, cLit: '#ffffff', cDark: '#a0b0c8', exp: 1.0 },
  { h: 10.0, zen: '#2a6ecc', hor: '#bcdaf6', glow: '#ffffff', sun: '#fff5e4', sunI: 3.35, moonI: 0.0, amb: '#b4d2f6', ambI: 1.15, gnd: '#7e7858', fog: '#c0d8ee', fogD: 0.00016, deep: '#144e76', shallow: '#50b0be', tint: '#ffffff', star: 0.0, cLit: '#ffffff', cDark: '#a8b8cc', exp: 1.0 },
  { h: 13.0, zen: '#276acc', hor: '#b6d6f6', glow: '#ffffff', sun: '#fff6e8', sunI: 3.55, moonI: 0.0, amb: '#b8d4f8', ambI: 1.2, gnd: '#847c5e', fog: '#bcd6ee', fogD: 0.00015, deep: '#124a76', shallow: '#4cb2c0', tint: '#ffffff', star: 0.0, cLit: '#ffffff', cDark: '#a8b8cc', exp: 0.98 },
  { h: 16.0, zen: '#3272c8', hor: '#c8dcf0', glow: '#fff0d0', sun: '#ffeccc', sunI: 3.15, moonI: 0.0, amb: '#b0ccee', ambI: 1.1, gnd: '#7e7858', fog: '#c4d8e8', fogD: 0.00018, deep: '#165278', shallow: '#5ab4bc', tint: '#fffaf0', star: 0.0, cLit: '#fffaf0', cDark: '#a8b4c8', exp: 1.0 },
  { h: 17.5, zen: '#3a66b2', hor: '#eec298', glow: '#f09644', sun: '#f0b688', sunI: 2.35, moonI: 0.0, amb: '#a8b0d4', ambI: 0.96, gnd: '#6e5a48', fog: '#d3bda6', fogD: 0.00025, deep: '#28506e', shallow: '#b98f74', tint: '#ffe2b4', star: 0.0, cLit: '#ffd2a0', cDark: '#7a6a84', exp: 1.02 },
  { h: 18.4, zen: '#33477f', hor: '#e08a58', glow: '#f0622c', sun: '#d8825c', sunI: 1.15, moonI: 0.0, amb: '#8a86ad', ambI: 0.82, gnd: '#54403e', fog: '#9c7d74', fogD: 0.00028, deep: '#2e3c60', shallow: '#9a7566', tint: '#f0b498', star: 0.08, cLit: '#ff8c5c', cDark: '#4c3a5c', exp: 1.08 },
  { h: 19.0, zen: '#16224e', hor: '#6a3e68', glow: '#8a4452', sun: '#ff5030', sunI: 0.0, moonI: 0.25, amb: '#48508a', ambI: 0.65, gnd: '#2c263c', fog: '#3c3252', fogD: 0.00026, deep: '#0c1838', shallow: '#3c2a52', tint: '#a494cc', star: 0.52, cLit: '#54405e', cDark: '#1c1c32', exp: 1.10 },
  { h: 19.8, zen: '#0a1030', hor: '#2a2450', glow: '#40284a', sun: '#000000', sunI: 0.0, moonI: 0.72, amb: '#45558c', ambI: 0.80, gnd: '#1c2036', fog: '#1a1c3a', fogD: 0.00020, deep: '#060c20', shallow: '#141c3c', tint: '#8690cc', star: 0.9, cLit: '#343a5c', cDark: '#0e1222', exp: 1.10 },
  { h: 21.0, zen: '#050916', hor: '#121b38', glow: '#000000', sun: '#000000', sunI: 0.0, moonI: 1.0, amb: '#41558c', ambI: 0.82, gnd: '#1c2436', fog: '#0e152c', fogD: 0.00018, deep: '#040a1a', shallow: '#0c1c34', tint: '#7f97d0', star: 1.0, cLit: '#2c3a5c', cDark: '#0a0e1c', exp: 1.12 },
  { h: 24.0, zen: '#050916', hor: '#121b38', glow: '#000000', sun: '#000000', sunI: 0.0, moonI: 1.0, amb: '#41558c', ambI: 0.82, gnd: '#1c2436', fog: '#0e152c', fogD: 0.00018, deep: '#040a1a', shallow: '#0c1c34', tint: '#7f97d0', star: 1.0, cLit: '#2c3a5c', cDark: '#0a0e1c', exp: 1.12 },
];
const _CK = ['zen', 'hor', 'glow', 'sun', 'amb', 'gnd', 'fog', 'deep', 'shallow', 'tint', 'cLit', 'cDark'];
const _CN = ['sunI', 'moonI', 'ambI', 'fogD', 'star', 'exp'];
DAY_KEYS.forEach((k) => _CK.forEach((n) => { k[n] = new THREE.Color(k[n]); }));

const SUNRISE = 5.67, SUNSET = 18.58, DAYLEN = SUNSET - SUNRISE;

function sunDirOf(h, out) {
  const a = ((h - SUNRISE) / DAYLEN) * Math.PI;
  // 东升西落（x 从正东向负西移动，南偏照耀建筑南立面）
  out.set(Math.cos(a), Math.sin(a) * 0.90, 0.44 * Math.sin(a) + 0.12).normalize();
  return out;
}
function moonDirOf(h, out) {
  const a = ((h - SUNRISE) / DAYLEN) * Math.PI + Math.PI + 0.3;
  out.set(Math.cos(a), Math.sin(a) * 0.28 + 0.05, -0.58 * Math.sin(a) - 0.06).normalize();
  return out;
}

function dayState(h, S) {
  h = ((h % 24) + 24) % 24;
  let i = 0;
  while (i < DAY_KEYS.length - 2 && DAY_KEYS[i + 1].h <= h) i++;
  const a = DAY_KEYS[i], b = DAY_KEYS[i + 1];
  let t = (h - a.h) / (b.h - a.h); t = t * t * (3 - 2 * t);
  for (const n of _CK) S[n].copy(a[n]).lerp(b[n], t);
  for (const n of _CN) S[n] = lerp(a[n], b[n], t);
  sunDirOf(h, S.sunDir); moonDirOf(h, S.moonDir);
  const sy = S.sunDir.y, my = S.moonDir.y;
  S.glowAmt = Math.exp(-Math.pow(sy / 0.24, 2));
  S.sunAmt = smooth(-0.07, 0.0, sy);
  S.moonAmt = smooth(-0.06, 0.05, my) * (1 - 0.9 * smooth(-0.14, 0.04, sy));
  S.sunVis = smooth(-0.03, 0.07, sy);
  S.moonVis = smooth(-0.02, 0.12, my);
  S.night = 1 - smooth(-0.14, 0.06, sy);
  if (sy > -0.03) { S.lightDir.copy(S.sunDir); S.lightCol.copy(S.sun); S.lightI = S.sunI * S.sunVis; }
  else { S.lightDir.copy(S.moonDir); S.lightCol.set('#b6caff'); S.lightI = S.moonI * 0.85 * S.moonVis; }
  S.lightDir.y = Math.max(S.lightDir.y, 0.08); S.lightDir.normalize();
  return S;
}
function makeDayState() {
  const S = { sunDir: new THREE.Vector3(), moonDir: new THREE.Vector3(), lightDir: new THREE.Vector3(), lightCol: new THREE.Color() };
  _CK.forEach((n) => { S[n] = new THREE.Color(); });
  return dayState(15.6, S);
}

const SKY_VS = `
uniform vec3 uCamRight, uCamUp, uCamFwd; uniform vec2 uTan;
varying vec3 vDir;
void main(){
  vec2 p = position.xy;
  vDir = uCamFwd + uCamRight * (p.x * uTan.x) + uCamUp * (p.y * uTan.y);
  gl_Position = vec4(p, 1.0, 1.0);
}`;
const SKY_FS = `
precision highp float;
uniform vec3 uZen, uHor, uGlow, uSunCol, uMoonCol, uCLit, uCDark;
uniform vec3 uSunDir, uMoonDir;
uniform float uGlowAmt, uSunAmt, uMoonAmt, uStar, uTime, uCover;
varying vec3 vDir;
float hash13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<5;i++){ s += a*vnoise(p); p = p*2.03 + vec2(17.3, 9.1); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  float sunDot = dot(d, uSunDir);
  float t = pow(clamp(h, 0.0, 1.0), 0.48);
  vec3 col = mix(uHor, uZen, t);
  vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSunDir.xz + vec2(1e-5));
  float az = pow(clamp(dot(dh, sh) * 0.5 + 0.5, 0.0, 1.0), 2.6);
  col = mix(col, uGlow, az * (1.0 - t) * (1.0 - t) * uGlowAmt * 0.9);
  col += uGlow * pow(max(sunDot, 0.0), 7.0) * 0.30 * uGlowAmt;
  col += uSunCol * pow(max(sunDot, 0.0), 180.0) * 0.45 * uSunAmt;
  float disk = smoothstep(0.99950, 0.99972, sunDot);
  col += uSunCol * disk * 11.0 * uSunAmt;
  float md = dot(d, uMoonDir);
  float mdisk = smoothstep(0.99930, 0.99958, md);
  float crater = 0.82 + 0.18 * vnoise(d.xy * 260.0 + 3.0);
  col += uMoonCol * mdisk * crater * 3.4 * uMoonAmt;
  col += uMoonCol * pow(max(md, 0.0), 420.0) * 0.16 * uMoonAmt;
  col += uMoonCol * pow(max(md, 0.0), 30.0) * 0.03 * uMoonAmt;
  if (uStar > 0.01 && h > -0.02) {
    vec3 sd = d * 190.0; vec3 cell = floor(sd); vec3 f = fract(sd) - 0.5;
    float rnd = hash13(cell);
    float star = step(0.9962, rnd) * smoothstep(0.34, 0.02, length(f));
    float tw = 0.72 + 0.28 * sin(uTime * (1.2 + rnd * 2.6) + rnd * 60.0);
    col += vec3(0.86, 0.91, 1.0) * star * tw * uStar * smoothstep(-0.02, 0.16, h) * 1.5;
  }
  if (h > 0.0) {
    vec2 uv = d.xz / (h + 0.14) * 0.85 + uTime * vec2(0.0045, 0.0016);
    float n = fbm(uv * 1.25);
    float n2 = fbm(uv * 3.3 + 7.0);
    float cov = smoothstep(uCover, uCover + 0.26, n * 0.76 + n2 * 0.24);
    cov *= mix(0.18, 1.0, smoothstep(0.972, 0.9985, md));
    float lit = 0.5 + 0.5 * pow(max(sunDot * 0.5 + 0.5, 0.0), 2.0);
    vec3 cc = mix(uCDark, uCLit, clamp(lit * (0.55 + 0.6 * n2), 0.0, 1.0));
    cc += uGlow * pow(max(sunDot, 0.0), 5.0) * 0.55 * uGlowAmt;
    cc += uMoonCol * pow(max(md, 0.0), 12.0) * 0.12 * uMoonAmt;
    float fade = smoothstep(0.0, 0.2, h);
    col = mix(col, cc, cov * fade * 0.86);
  }
  if (h < 0.0) col = mix(col, uHor * 0.6, smoothstep(0.0, -0.22, h));
  gl_FragColor = vec4(col, 1.0);
}`;

function makeSky() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VS, fragmentShader: SKY_FS, depthTest: false, depthWrite: false,
    uniforms: {
      uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
      uSunCol: { value: new THREE.Color() }, uMoonCol: { value: new THREE.Color('#dfe8ff') },
      uCLit: { value: new THREE.Color() }, uCDark: { value: new THREE.Color() },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uMoonDir: { value: new THREE.Vector3(0, -1, 0) },
      uGlowAmt: { value: 0 }, uSunAmt: { value: 1 }, uMoonAmt: { value: 0 }, uStar: { value: 0 }, uTime: { value: 0 }, uCover: { value: 0.48 },
      uCamRight: { value: new THREE.Vector3(1, 0, 0) }, uCamUp: { value: new THREE.Vector3(0, 1, 0) }, uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
      uTan: { value: new THREE.Vector2(1, 1) },
    },
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.renderOrder = -1000; mesh.name = 'sky';
  return mesh;
}
function skySetCamera(sky, cam) {
  const u = sky.material.uniforms, e = cam.matrixWorld.elements;
  u.uCamRight.value.set(e[0], e[1], e[2]);
  u.uCamUp.value.set(e[4], e[5], e[6]);
  u.uCamFwd.value.set(-e[8], -e[9], -e[10]);
  const th = Math.tan((cam.fov * DEG) / 2);
  u.uTan.value.set(th * cam.aspect, th);
}
function skyApply(sky, S, time, cover) {
  const u = sky.material.uniforms;
  u.uZen.value.copy(S.zen); u.uHor.value.copy(S.hor); u.uGlow.value.copy(S.glow);
  u.uSunCol.value.copy(S.sun); u.uCLit.value.copy(S.cLit); u.uCDark.value.copy(S.cDark);
  u.uSunDir.value.copy(S.sunDir); u.uMoonDir.value.copy(S.moonDir);
  u.uGlowAmt.value = S.glowAmt; u.uSunAmt.value = S.sunAmt; u.uMoonAmt.value = S.moonAmt; u.uStar.value = S.star;
  u.uTime.value = time;
  if (cover !== undefined) u.uCover.value = cover;
}
