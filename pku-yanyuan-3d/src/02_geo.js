// ===== 02_geo.js =====
// ---------------------------------------------------------------------------
// 02 几何构建器 MB：将数万个建筑构件合并成极少 Draw Call 的高性能大网格
// ---------------------------------------------------------------------------
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4();

class MB {
  constructor(ext) {
    this.pos = []; this.nor = []; this.col = []; this.uv = []; this.idx = []; this.n = 0;
    this.m = new THREE.Matrix4(); this.stack = [];
    this.ext = !!ext;
    if (ext) { this.sw = []; this.tn = []; }
    this.sway = 0; this.tint = 0;
  }
  push() { this.stack.push(this.m.clone()); return this; }
  pop() { this.m.copy(this.stack.pop()); return this; }
  reset() { this.m.identity(); return this; }
  translate(x, y, z) { this.m.multiply(_m.makeTranslation(x, y, z)); return this; }
  rotY(a) { this.m.multiply(_m.makeRotationY(a)); return this; }
  rotX(a) { this.m.multiply(_m.makeRotationX(a)); return this; }
  rotZ(a) { this.m.multiply(_m.makeRotationZ(a)); return this; }
  scale(x, y, z) { this.m.multiply(_m.makeScale(x, y, z)); return this; }

  v(x, y, z, nx, ny, nz, c, u, w) {
    _v.set(x, y, z).applyMatrix4(this.m);
    _n.set(nx, ny, nz).transformDirection(this.m);
    this.pos.push(_v.x, _v.y, _v.z);
    this.nor.push(_n.x, _n.y, _n.z);
    this.col.push(c[0], c[1], c[2]);
    this.uv.push(u || 0, w || 0);
    if (this.ext) { this.sw.push(this.sway); this.tn.push(this.tint); }
    return this.n++;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }

  face(p0, p1, p2, p3, n, c, u1, v1) {
    const uu = u1 === undefined ? 1 : u1, vv = v1 === undefined ? 1 : v1;
    const a = this.v(p0[0], p0[1], p0[2], n[0], n[1], n[2], c, 0, 0);
    const b = this.v(p1[0], p1[1], p1[2], n[0], n[1], n[2], c, uu, 0);
    const cc = this.v(p2[0], p2[1], p2[2], n[0], n[1], n[2], c, uu, vv);
    const d = this.v(p3[0], p3[1], p3[2], n[0], n[1], n[2], c, 0, vv);
    this.quad(a, b, cc, d);
    return this;
  }

  box(cx, cy, cz, sx, sy, sz, c, o) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const ct = (o && o.top) || c;
    const uScale = (o && o.uvScale) || 0.25;
    const ux = sx * uScale, uy = sy * uScale, uz = sz * uScale;
    this.face([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], c, uz, uy);
    this.face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], c, uz, uy);
    this.face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], c, ux, uy);
    this.face([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], c, ux, uy);
    this.face([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], ct, ux, uz);
    if (!(o && o.noBottom)) this.face([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], c, ux, uz);
    return this;
  }

  cyl(cx, y0, cz, r0, r1, h, seg, c, o) {
    const base = this.n;
    const sl = (r0 - r1) / (h || 1), nl = Math.hypot(1, sl);
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU, cs = Math.cos(a), sn = Math.sin(a);
      this.v(cx + cs * r0, y0, cz + sn * r0, cs / nl, sl / nl, sn / nl, c, i / seg, 0);
      this.v(cx + cs * r1, y0 + h, cz + sn * r1, cs / nl, sl / nl, sn / nl, c, i / seg, 1);
    }
    for (let i = 0; i < seg; i++) { const a = base + i * 2; this.idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    const cap = !o || o.cap !== false;
    if (cap && r1 > 0.001) {
      const ct = (o && o.top) || c, ctr = this.v(cx, y0 + h, cz, 0, 1, 0, ct, 0.5, 0.5), b2 = this.n;
      for (let i = 0; i <= seg; i++) { const a = (i / seg) * TAU; this.v(cx + Math.cos(a) * r1, y0 + h, cz + Math.sin(a) * r1, 0, 1, 0, ct, 0, 0); }
      for (let i = 0; i < seg; i++) this.idx.push(ctr, b2 + i + 1, b2 + i);
    }
    if (o && o.bottom) {
      const ctr = this.v(cx, y0, cz, 0, -1, 0, c, 0.5, 0.5), b2 = this.n;
      for (let i = 0; i <= seg; i++) { const a = (i / seg) * TAU; this.v(cx + Math.cos(a) * r0, y0, cz + Math.sin(a) * r0, 0, -1, 0, c, 0, 0); }
      for (let i = 0; i < seg; i++) this.idx.push(ctr, b2 + i, b2 + i + 1);
    }
    return this;
  }

  prism(cx, y0, cz, r, h, n, c, o) {
    const rot = (o && o.rot) || 0, r1 = (o && o.r2) !== undefined ? o.r2 : r, ct = (o && o.top) || c;
    for (let i = 0; i < n; i++) {
      const a0 = rot + (i / n) * TAU, a1 = rot + ((i + 1) / n) * TAU, am = (a0 + a1) / 2;
      const p0 = [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r], p1 = [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r];
      const q0 = [cx + Math.cos(a0) * r1, y0 + h, cz + Math.sin(a0) * r1], q1 = [cx + Math.cos(a1) * r1, y0 + h, cz + Math.sin(a1) * r1];
      this.face(p0, q0, q1, p1, [Math.cos(am), 0, Math.sin(am)], c);
    }
    if (!(o && o.noTop) && r1 > 0.001) {
      const ctr = this.v(cx, y0 + h, cz, 0, 1, 0, ct, 0.5, 0.5), base = this.n;
      for (let i = 0; i <= n; i++) { const a = rot + (i / n) * TAU; this.v(cx + Math.cos(a) * r1, y0 + h, cz + Math.sin(a) * r1, 0, 1, 0, ct, 0, 0); }
      for (let i = 0; i < n; i++) this.idx.push(ctr, base + i + 1, base + i);
    }
    return this;
  }

  sphere(cx, cy, cz, rx, ry, rz, segU, segV, c) {
    const base = this.n;
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV) * Math.PI, sv = Math.sin(v), cv = Math.cos(v);
      for (let i = 0; i <= segU; i++) {
        const u = (i / segU) * TAU, su = Math.sin(u), cu = Math.cos(u);
        const nx = cu * sv, ny = cv, nz = su * sv;
        this.v(cx + nx * rx, cy + ny * ry, cz + nz * rz, nx, ny, nz, c, i / segU, j / segV);
      }
    }
    for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) {
      const a = base + j * (segU + 1) + i;
      this.quad(a, a + segU + 1, a + segU + 2, a + 1);
    }
    return this;
  }

  tube(pts, rad, seg, c) {
    if (pts.length < 2) return this;
    const rings = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      const pPrev = pts[Math.max(0, k - 1)], pNext = pts[Math.min(pts.length - 1, k + 1)];
      let tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1], tz = pNext[2] - pPrev[2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let ux = Math.abs(ty) < 0.9 ? 0 : 1, uy = Math.abs(ty) < 0.9 ? 1 : 0, uz = 0;
      let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux;
      const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
      ux = by * tz - bz * ty; uy = bz * tx - bx * tz; uz = bx * ty - by * tx;
      const r = typeof rad === 'function' ? rad(k / (pts.length - 1)) : rad;
      const ring = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * TAU, ca = Math.cos(a), sa = Math.sin(a);
        const nx = bx * ca + ux * sa, ny = by * ca + uy * sa, nz = bz * ca + uz * sa;
        ring.push(this.v(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, c, i / seg, k / (pts.length - 1)));
      }
      rings.push(ring);
    }
    for (let k = 0; k < rings.length - 1; k++) {
      for (let i = 0; i < seg; i++) {
        this.quad(rings[k][i], rings[k + 1][i], rings[k + 1][i + 1], rings[k][i + 1]);
      }
    }
    return this;
  }

  grid(nu, nv, fn, hint) {
    const cnt = (nu + 1) * (nv + 1), P = new Float32Array(cnt * 3), N = new Float32Array(cnt * 3);
    const cols = new Array(cnt), uvs = new Float32Array(cnt * 2), tmp = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      fn(i / nu, j / nv, tmp);
      const k = j * (nu + 1) + i;
      P[k * 3] = tmp[0]; P[k * 3 + 1] = tmp[1]; P[k * 3 + 2] = tmp[2];
      cols[k] = [tmp[3], tmp[4], tmp[5]]; uvs[k * 2] = tmp[6]; uvs[k * 2 + 1] = tmp[7];
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * (nu + 1) + i;
      const i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, nu), j0 = Math.max(j - 1, 0), j1 = Math.min(j + 1, nv);
      const a = (j * (nu + 1) + i1) * 3, b = (j * (nu + 1) + i0) * 3, c = (j1 * (nu + 1) + i) * 3, d = (j0 * (nu + 1) + i) * 3;
      const ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2];
      const vx = P[c] - P[d], vy = P[c + 1] - P[d + 1], vz = P[c + 2] - P[d + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-9) { nx = hint ? hint[0] : 0; ny = hint ? hint[1] : 1; nz = hint ? hint[2] : 0; }
      else { nx /= l; ny /= l; nz /= l; }
      N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz;
    }
    let flip = false;
    if (hint) {
      let dot = 0;
      for (let k = 0; k < cnt; k++) dot += N[k * 3] * hint[0] + N[k * 3 + 1] * hint[1] + N[k * 3 + 2] * hint[2];
      if (dot < 0) flip = true;
    }
    const base = this.n;
    for (let k = 0; k < cnt; k++) {
      const s = flip ? -1 : 1;
      this.v(P[k * 3], P[k * 3 + 1], P[k * 3 + 2], N[k * 3] * s, N[k * 3 + 1] * s, N[k * 3 + 2] * s, cols[k], uvs[k * 2], uvs[k * 2 + 1]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 2, d = a + nu + 1;
      if (flip) this.quad(a, d, c, b); else this.quad(a, b, c, d);
    }
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.ext) {
      g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.sw, 1));
      g.setAttribute('aTint', new THREE.Float32BufferAttribute(this.tn, 1));
    }
    g.setIndex(this.idx);
    return g;
  }
}
