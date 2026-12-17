// ===== 04_water.js =====
// ---------------------------------------------------------------------------
// 04 未名湖水面与冬日冰场：实时镜像倒影 + 风浪涟漪 + 冬季一键封冻冰面（冰刀划痕/岸雪）
// ---------------------------------------------------------------------------
const WATER_VS = `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform mat4 uTexMatrix;
varying vec4 vRefl; varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vRefl = uTexMatrix * wp;
  gl_Position = projectionMatrix * viewMatrix * wp;
  #include <logdepthbuf_vertex>
}`;

const WATER_FS = `
precision highp float;
#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D tRefl, tDepth;
uniform float uTime, uFogDen, uSunVis, uMoonVis, uNight, uIce;
uniform vec3 uSunDir, uSunCol, uMoonDir, uMoonCol, uDeep, uShallow, uFogCol, uFoamCol;
uniform vec2 uWorldMin, uWorldSize;
varying vec4 vRefl; varying vec3 vWorld;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
void main(){
  vec2 p = vWorld.xz;
  float terr = texture2D(tDepth, (p - uWorldMin) / uWorldSize).r;
  float depth = max(-terr, 0.0);
  if (depth <= 0.002) discard;
  float dist = length(cameraPosition - vWorld);
  vec3 V = normalize(cameraPosition - vWorld);

  // ---- 波纹法线（结冰时逐渐平息）----
  float t = uTime * (1.0 - uIce * 0.96);
  vec2 n = vec2(0.0);
  vec2 d1 = vec2(0.80, 0.60), d2 = vec2(-0.55, 0.83), d3 = vec2(0.28, -0.96), d4 = vec2(-0.93, -0.37);
  n += d1 * 0.018 * cos(dot(p, d1) * 0.28 + t * 0.72);
  n += d2 * 0.016 * cos(dot(p, d2) * 0.45 + t * 0.95);
  n += d3 * 0.013 * cos(dot(p, d3) * 0.86 + t * 1.32);
  n += d4 * 0.011 * cos(dot(p, d4) * 1.42 + t * 1.72);
  n *= mix(0.42, 1.0, clamp(120.0 / dist, 0.0, 1.0));
  float rip = clamp(65.0 / dist, 0.0, 1.0);
  if (rip > 0.01 && uIce < 0.98) {
    vec2 q = p * 1.4 + vec2(t * 0.52, t * 0.30);
    float a = vnoise(q);
    n += vec2(vnoise(q + vec2(0.3, 0.0)) - a, vnoise(q + vec2(0.0, 0.3)) - a) * 0.09 * rip;
  }
  n *= mix(0.3, 1.0, smoothstep(0.0, 1.2, depth)) * (1.0 - uIce * 0.88);
  vec3 N = normalize(vec3(-n.x, 1.0, -n.y));

  // ---- 实时平面倒影 ----
  float ndv = max(dot(N, V), 0.0);
  float fres = 0.09 + 0.91 * pow(1.0 - ndv, 4.1);
  vec2 uv = vRefl.xy / vRefl.w;
  float dk = clamp(34.0 / dist, 0.06, 1.0);
  uv += vec2(n.x * 0.55, n.y * 1.45 + abs(n.x) * 0.55) * dk * 0.82;
  vec3 refl = texture2D(tRefl, clamp(uv, 0.002, 0.998), 1.1).rgb;
  refl = mix(refl, mix(refl, uDeep, 0.5), smoothstep(0.85, 0.0, depth));

  // ---- 碧波水体 ----
  vec3 body = mix(uShallow, uDeep, smoothstep(0.0, 0.55, depth));
  body *= 0.58 + 0.42 * smoothstep(0.0, 0.5, depth);
  vec3 waterCol = mix(body, refl, clamp(fres, 0.0, 1.0));

  // ---- 冬日未名湖冰面（清透冰蓝 + 冰刀圆弧划痕 + 岸边积雪）----
  vec3 col = waterCol;
  if (uIce > 0.005) {
    float iceN = vnoise(p * 0.09) * 0.5 + vnoise(p * 0.34) * 0.3 + vnoise(p * 1.4) * 0.2;
    // 冰刀划痕（高频各向异性细纹）
    float sc1 = abs(sin(p.x * 0.65 + p.y * 0.32 + vnoise(p * 0.12) * 5.0));
    float sc2 = abs(sin(p.x * 0.38 - p.y * 0.72 + vnoise(p * 0.16 + 11.0) * 4.5));
    float scratches = (smoothstep(0.965, 1.0, sc1) + smoothstep(0.97, 1.0, sc2)) * 0.24;
    vec3 iceBase = mix(vec3(0.56, 0.69, 0.80), vec3(0.76, 0.84, 0.92), iceN);
    iceBase = mix(iceBase, vec3(0.92, 0.95, 0.99), scratches);
    // 冰面保留柔化的博雅塔与天空倒影
    vec3 iceRefl = mix(iceBase, refl * 0.92 + vec3(0.08, 0.11, 0.15), clamp(0.24 + fres * 0.42, 0.0, 0.68));
    // 岸边薄雪带
    float shoreSnow = smoothstep(1.2, 0.05, depth) * (0.55 + 0.45 * vnoise(p * 0.25));
    iceRefl = mix(iceRefl, vec3(0.88, 0.92, 0.98), shoreSnow * 0.78);
    // 夜间冰面受月光冷调影响
    iceRefl *= mix(1.0, 0.32, uNight);
    col = mix(waterCol, iceRefl, uIce);
  }

  // ---- 日/月水面与冰面高光 ----
  vec3 L = uSunVis > 0.001 ? uSunDir : uMoonDir;
  vec3 Lc = uSunVis > 0.001 ? uSunCol : uMoonCol;
  float vis = max(uSunVis, uMoonVis);
  vec3 H = normalize(V + L);
  float nh = max(dot(N, H), 0.0);
  float spec = mix(pow(nh, 360.0) * 6.0 + pow(nh, 90.0) * 0.38, pow(nh, 48.0) * 0.55, uIce);
  col += Lc * spec * vis * (uSunVis > 0.001 ? 1.0 : 0.28);

  // ---- 岸线水花 ----
  float foam = smoothstep(0.11, 0.014, depth) * (0.3 + 0.7 * vnoise(p * 1.9 + vec2(t * 0.4, -t * 0.3))) * (1.0 - uIce);
  col = mix(col, uFoamCol, foam * 0.18);

  // ---- 远雾 ----
  float ff = 1.0 - exp(-uFogDen * uFogDen * dist * dist);
  col = mix(col, uFogCol, ff);
  float alpha = mix(mix(0.45, 0.97, smoothstep(0.0, 0.45, depth)), 0.98, uIce);
  alpha = max(alpha, fres * 0.92);
  alpha = mix(alpha, 1.0, ff);
  gl_FragColor = vec4(col, alpha);
  #include <logdepthbuf_fragment>
}`;

function makeWater(terrainFn) {
  const res = 2.2;
  const nx = Math.ceil((WORLD.x1 - WORLD.x0) / res) + 1;
  const nz = Math.ceil((WORLD.z1 - WORLD.z0) / res) + 1;
  const data = new Uint16Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    data[j * nx + i] = THREE.DataUtils.toHalfFloat(terrainFn(WORLD.x0 + i * res, WORLD.z0 + j * res));
  }
  const tDepth = new THREE.DataTexture(data, nx, nz, THREE.RedFormat, THREE.HalfFloatType);
  tDepth.minFilter = tDepth.magFilter = THREE.LinearFilter;
  tDepth.wrapS = tDepth.wrapT = THREE.ClampToEdgeWrapping;
  tDepth.needsUpdate = true;

  const W = WORLD.x1 - WORLD.x0, D = WORLD.z1 - WORLD.z0;
  const g = new THREE.PlaneGeometry(W, D, 1, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(W_CX, 0, W_CZ);
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VS, fragmentShader: WATER_FS, transparent: true, depthWrite: false,
    uniforms: {
      tRefl: { value: null }, tDepth: { value: tDepth }, uTexMatrix: { value: new THREE.Matrix4() },
      uTime: { value: 0 }, uFogDen: { value: 0.0002 }, uSunVis: { value: 1 }, uMoonVis: { value: 0 }, uNight: { value: 0 },
      uIce: SEASON_U.uIce,
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
      uMoonDir: { value: new THREE.Vector3(0, -1, 0) }, uMoonCol: { value: new THREE.Color('#b9ccff') },
      uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uFogCol: { value: new THREE.Color() },
      uFoamCol: { value: new THREE.Color() },
      uWorldMin: { value: new THREE.Vector2(WORLD.x0 - res / 2, WORLD.z0 - res / 2) },
      uWorldSize: { value: new THREE.Vector2(nx * res, nz * res) },
    },
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 1; mesh.name = 'water'; mesh.frustumCulled = false;
  return mesh;
}

const _rc = {
  cam: new THREE.PerspectiveCamera(), pos: new THREE.Vector3(), rot: new THREE.Matrix4(),
  look: new THREE.Vector3(), target: new THREE.Vector3(), cp: new THREE.Vector3(),
};
function updateMirrorCamera(camera, texMatrix) {
  const c = _rc;
  c.cp.setFromMatrixPosition(camera.matrixWorld);
  c.pos.set(c.cp.x, -c.cp.y, c.cp.z);
  c.rot.extractRotation(camera.matrixWorld);
  c.look.set(0, 0, -1).applyMatrix4(c.rot).add(c.cp);
  c.target.set(c.look.x, -c.look.y, c.look.z);
  c.cam.position.copy(c.pos);
  c.cam.up.set(0, 1, 0).applyMatrix4(c.rot); c.cam.up.y = -c.cam.up.y;
  c.cam.lookAt(c.target);
  c.cam.near = camera.near; c.cam.far = camera.far;
  c.cam.updateMatrixWorld();
  c.cam.projectionMatrix.copy(camera.projectionMatrix);
  c.cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  texMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  texMatrix.multiply(c.cam.projectionMatrix);
  texMatrix.multiply(c.cam.matrixWorldInverse);
  return c.cam;
}
