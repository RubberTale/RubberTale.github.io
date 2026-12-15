// ===== 00_util.js =====
// ---------------------------------------------------------------------------
// 00 基础工具、噪声、颜色、距离场与着色器扩展（裁剪、世界UV、四季积雪、阴影视锥羽化）
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y, oct) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < (oct || 4); i++) { s += a * vnoise(x * f, y * f); n += a; f *= 2.03; a *= 0.5; }
  return s / n;
}

// sRGB hex -> 线性 [r,g,b]
const _cc = new Map();
function C(hex) {
  let c = _cc.get(hex);
  if (!c) { const k = new THREE.Color(hex); c = [k.r, k.g, k.b]; _cc.set(hex, c); }
  return c;
}
function mixC(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function mulC(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }

// 线段与形状距离场
function sdSeg(ax, az, bx, bz, px, pz) {
  const vx = bx - ax, vz = bz - az, wx = px - ax, wz = pz - az;
  const t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz + 1e-9), 0, 1);
  return Math.hypot(wx - vx * t, wz - vz * t);
}
function sdEllipse(L, x, z) {
  const px = x - L.x, pz = z - L.z;
  const k = Math.hypot(px / L.rx, pz / L.rz);
  if (k < 1e-4) return -Math.min(L.rx, L.rz);
  const g = Math.hypot(px / (L.rx * L.rx), pz / (L.rz * L.rz));
  return ((k - 1) * k) / g;
}
function sdBoxRot(px, pz, cx, cz, hw, hd, rot) {
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
  const dx = px - cx, dz = pz - cz;
  const lx = dx * c + dz * s, lz = -dx * s + dz * c;
  const qx = Math.abs(lx) - hw, qz = Math.abs(lz) - hd;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0);
}
function pointInPoly(px, pz, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if (((zi > pz) !== (zj > pz)) && (px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi)) inside = !inside;
  }
  return inside;
}
function polyBBox(pts) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0], z = pts[i][1];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return [x0, z0, x1, z1];
}
function sdPoly(px, pz, poly) {
  let minD = 1e9;
  const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const d = sdSeg(poly[j][0], poly[j][1], poly[i][0], poly[i][1], px, pz);
    if (d < minD) minD = d;
  }
  return pointInPoly(px, pz, poly) ? -minD : minD;
}

// ---------------------------------------------------------------------------
// 全局共享 Uniform：镜像反射裁剪 + 四季积雪/草色 + 夜间灯火
// ---------------------------------------------------------------------------
const CLIP = { uClipOn: { value: 0 } };
const SEASON_U = {
  uSnow: { value: 0 },      // 0..1 冬季积雪
  uIce: { value: 0 },       // 0..1 冬季未名湖冰面
  uSeason: { value: 2 },    // 0春 1夏 2秋 3冬（默认最美燕园秋色）
  uNight: { value: 0 },     // 0..1 夜间灯火系数
  uGColA: { value: new THREE.Color('#6a7e42') },
  uGColB: { value: new THREE.Color('#8e9248') },
  uGColC: { value: new THREE.Color('#c89c46') },
};

// 反射通道裁剪 + 可选屋顶/建筑顶部冬季积雪（sf=0 时不引用 objectNormal，完美兼容 MeshBasicMaterial 夜间灯火）
function withClip(m, snowFactor) {
  const prev = m.onBeforeCompile;
  const sf = snowFactor === undefined ? 0 : snowFactor;
  m.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.uniforms.uClipOn = CLIP.uClipOn;
    if (sf > 0.001) {
      shader.uniforms.uClipSnow = SEASON_U.uSnow;
      shader.uniforms.uClipSnowMul = { value: sf };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vClipY;\nvarying vec3 vClipWPos;\nvarying vec3 vClipWNor;')
        .replace('#include <project_vertex>',
          '#include <project_vertex>\n' +
          '#ifdef USE_INSTANCING\n' +
          '  vec4 _cwp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);\n' +
          '  vClipWNor = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);\n' +
          '#else\n' +
          '  vec4 _cwp = modelMatrix * vec4(transformed, 1.0);\n' +
          '  vClipWNor = normalize(mat3(modelMatrix) * objectNormal);\n' +
          '#endif\n' +
          'vClipY = _cwp.y;\nvClipWPos = _cwp.xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>',
          '#include <common>\nvarying float vClipY;\nvarying vec3 vClipWPos;\nvarying vec3 vClipWNor;\nuniform float uClipOn, uClipSnow, uClipSnowMul;\n' +
          'float sn_h(vec2 p){ vec3 p3=fract(vec3(p.xyx)*0.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }\n' +
          'float sn_n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(sn_h(i),sn_h(i+vec2(1,0)),f.x),mix(sn_h(i+vec2(0,1)),sn_h(i+vec2(1,1)),f.x),f.y); }')
        .replace('#include <clipping_planes_fragment>', 'if (uClipOn > 0.5 && vClipY < 0.0) discard;\n#include <clipping_planes_fragment>')
        .replace('#include <color_fragment>',
          '#include <color_fragment>\n' +
          'if (uClipSnow > 0.01 && uClipSnowMul > 0.01) {\n' +
          '  float up = smoothstep(0.42, 0.84, vClipWNor.y);\n' +
          '  float sn = sn_n(vClipWPos.xz * 0.14) * 0.55 + sn_n(vClipWPos.xz * 0.55) * 0.45;\n' +
          '  float cov = clamp(up * uClipSnow * uClipSnowMul * (0.68 + 0.52 * sn), 0.0, 0.94);\n' +
          '  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.96), cov);\n' +
          '}');
    } else {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vClipY;')
        .replace('#include <project_vertex>',
          '#include <project_vertex>\n' +
          '#ifdef USE_INSTANCING\n' +
          '  vClipY = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;\n' +
          '#else\n' +
          '  vClipY = (modelMatrix * vec4(transformed, 1.0)).y;\n' +
          '#endif');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vClipY;\nuniform float uClipOn;')
        .replace('#include <clipping_planes_fragment>', 'if (uClipOn > 0.5 && vClipY < 0.0) discard;\n#include <clipping_planes_fragment>');
    }
  };
  return m;
}

// 地面双尺度草地贴图 + 四季草色与冬季积雪
function withGrassGround(m, s1, s2, rot, comp) {
  const prev = m.onBeforeCompile;
  const ca = Math.cos(rot), sa = Math.sin(rot);
  m.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.uniforms.uWS1 = { value: s1 };
    shader.uniforms.uWS2 = { value: s2 };
    shader.uniforms.uWRot = { value: new THREE.Vector2(ca, sa) };
    shader.uniforms.uGComp = { value: comp === undefined ? 1.32 : comp };
    shader.uniforms.uGColA = SEASON_U.uGColA;
    shader.uniforms.uGColB = SEASON_U.uGColB;
    shader.uniforms.uGColC = SEASON_U.uGColC;
    shader.uniforms.uGndSnow = SEASON_U.uSnow;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGndWPos;\nvarying vec3 vGndWNor;')
      .replace('#include <project_vertex>',
        '#include <project_vertex>\n' +
        'vGndWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n' +
        'vGndWNor = normalize(mat3(modelMatrix) * objectNormal);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>',
        '#include <common>\nvarying vec3 vGndWPos;\nvarying vec3 vGndWNor;\nuniform float uWS1, uWS2, uGComp, uGndSnow;\nuniform vec2 uWRot;\nuniform vec3 uGColA, uGColB, uGColC;\n' +
        'float gt_hash(vec2 p){ vec3 p3=fract(vec3(p.xyx)*0.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }\n' +
        'float gt_noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gt_hash(i),gt_hash(i+vec2(1,0)),f.x),mix(gt_hash(i+vec2(0,1)),gt_hash(i+vec2(1,1)),f.x),f.y); }')
      .replace('#include <map_fragment>',
        '#ifdef USE_MAP\n' +
        '  vec2 wuv = vec2(vGndWPos.x * uWRot.x - vGndWPos.z * uWRot.y, vGndWPos.x * uWRot.y + vGndWPos.z * uWRot.x);\n' +
        '  vec3 t1 = texture2D(map, wuv * uWS1).rgb;\n' +
        '  vec3 t2 = texture2D(map, wuv * uWS2).rgb;\n' +
        '  diffuseColor.rgb *= t1 * t2 * uGComp;\n' +
        '#endif')
      .replace('#include <color_fragment>',
        '#include <color_fragment>\n' +
        '{\n' +
        '  float g1 = gt_noise(vGndWPos.xz * 0.028);\n' +
        '  float g2 = gt_noise(vGndWPos.xz * 0.11);\n' +
        '  float g3 = gt_noise(vGndWPos.xz * 0.58);\n' +
        '  float gv = g1 * 0.48 + g2 * 0.34 + g3 * 0.18;\n' +
        '  float isGrass = smoothstep(0.015, 0.08, diffuseColor.g - max(diffuseColor.r, diffuseColor.b) * 0.88);\n' +
        '  vec3 sCol = mix(uGColA, uGColB, smoothstep(0.20, 0.80, gv));\n' +
        '  float dm = smoothstep(0.55, 0.86, gt_noise(vGndWPos.xz * 0.042 + 61.3));\n' +
        '  sCol = mix(sCol, uGColC, dm * 0.40);\n' +
        '  diffuseColor.rgb = mix(diffuseColor.rgb, sCol * (0.86 + 0.26 * g3), isGrass * 0.82);\n' +
        '  float wet = 1.0 - smoothstep(0.10, 1.35, vGndWPos.y);\n' +
        '  diffuseColor.rgb *= mix(1.0, 0.72, wet);\n' +
        '  if (uGndSnow > 0.01) {\n' +
        '    float sn = gt_noise(vGndWPos.xz * 0.05) * 0.55 + gt_noise(vGndWPos.xz * 0.26) * 0.45;\n' +
        '    float cov = clamp(smoothstep(0.35, 0.85, vGndWNor.y) * uGndSnow * mix(0.45, 0.92, isGrass) * (0.65 + 0.55 * sn) * smoothstep(-0.1, 0.35, vGndWPos.y), 0.0, 0.94);\n' +
        '    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.87, 0.91, 0.97), cov);\n' +
        '  }\n' +
        '}');
  };
  m.customProgramCacheKey = () => 'pku-ground-season';
  return m;
}

// 阴影视锥边缘羽化
function withShadowFade(m, feather) {
  const prev = m.onBeforeCompile;
  const F = feather === undefined ? 0.12 : feather;
  m.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',
        '#include <shadowmap_pars_fragment>\nfloat pkuShadowFade(vec4 sc){ vec2 e=min(sc.xy,vec2(1.0)-sc.xy); return smoothstep(0.0,' + F.toFixed(4) + ',min(e.x,e.y)); }')
      .replace(
        'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
        'directLight.color *= ( directLight.visible && receiveShadow ) ? mix( 1.0, getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ), pkuShadowFade( vDirectionalShadowCoord[ i ] ) ) : 1.0;');
  };
  return m;
}

// Canvas 纹理生成工具
function canvasTex(w, h, fn, repeat) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat !== false) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
