# Environments-as-Code Reference Templates (Three.js / WebGL2 + Cross-Engine)

Drop-in, IP-neutral templates for `game-feel-and-levels` and `/gamestudio`. Open **only** when building shared world buses, `Kit` mergers, toroidal GPU grass, `tube`/`blob`/`card` foliage, plane-sliced rocks, dual-camera `Scatter`, or `animstrip` audits.

> **Asset Allocation Rule:** Author 80–90% of worlds in deterministic seeded code bound to one world bus; reserve external rigged `.glb`/`.fbx` meshes strictly for organic hero characters, creatures, mounts, and rare focal sculptures.

## 1. Shared World Uniform & Data-Texture Bus (`U` + `patch()`)

```js
import * as THREE from 'three';

export const U = {
  uTime:    { value: 0 },
  uWind:    { value: new THREE.Vector2(0.85, 0.35) }, // xy dir * strength
  uWet:     { value: 0 },
  uNight:   { value: 0 },
  uMapHalf: { value: 256 },
  uSunDir:  { value: new THREE.Vector3(0.55, 0.65, 0.52).normalize() },
  uSunCol:  { value: new THREE.Color(0xfff1d6) },
  uAmbCol:  { value: new THREE.Color(0x7d95b5) },
  uHeight:  { value: null }, // HalfFloatType DataTexture (R = world Y)
  uSplat:   { value: null }, // RGBA8: R=path, G=clearing, B=grass, A=moisture
  uBiome:   { value: null }, // RGBA8: biome weights/IDs
  uTLight:  { value: null }, // RGBA8: R=horizonAO, G=curv, B=sunShadow, A=canopyAO
  uPush:    { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 0)) },
};

export function patch(mat, key, { uniforms, vert, frag } = {}) {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ''}|${key}`;
  mat.onBeforeCompile = (shader, renderer) => {
    prev?.(shader, renderer);
    Object.assign(shader.uniforms, U, uniforms);
    for (const [stage, edits] of [['vertexShader', vert], ['fragmentShader', frag]]) {
      for (const [anchor, code] of edits || []) {
        if (!shader[stage].includes(anchor)) throw new Error(`patch(${key}): missing ${stage} "${anchor}"`);
        shader[stage] = shader[stage].replace(anchor, code);
      }
    }
  };
  mat.needsUpdate = true;
  return mat;
}
```

*Cross-engine:* Godot `global uniform` + `ImageTexture` (`FORMAT_RF`/`RGBA8`); Unity `Shader.SetGlobal*` + `RGHalf`/`RGBA32`; Unreal `UMaterialParameterCollection` + runtime Virtual Textures.

## 2. `Kit` Hierarchical Material-Bucketed Architecture Merger

Matrix-stack (`at(x,y,z,ry,fn)`), world-scale box/cylinder UVs (`u / 3`, `v / 3`), non-indexed attribute normalization + vertex-color baking, 16m spatial-hash `addCollider`/`collide`, analytic walkable decks (`groundAt(x, z)`), and 1 static `Mesh` per material bucket (`matrixAutoUpdate = false`; unlit `glow`/`win`/`flame` buckets skip shadow cast/receive).

```js
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CELL = 16, UNLIT = new Set(['glow', 'win', 'flame']);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

export class Kit {
  constructor() { this.stack = [new THREE.Matrix4()]; this.buckets = new Map(); this.cells = new Map(); this.decks = []; }

  at(x, y, z, ry, fn, sx = 1, sy = 1, sz = 1) {
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry || 0, 0)), _s.set(sx, sy, sz));
    this.stack.push(this.stack.at(-1).clone().multiply(_m));
    try { fn(this); } finally { this.stack.pop(); }
  }

  add(matKey, raw, tint = 0xffffff, { cylUv = false } = {}) {
    const g = (raw.index ? raw.toNonIndexed() : raw.clone()).applyMatrix4(this.stack.at(-1));
    g.computeVertexNormals();
    _c.setHex(tint);
    const pos = g.attributes.position, nrm = g.attributes.normal, n = pos.count;
    const uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pos, i); _n.fromBufferAttribute(nrm, i);
      const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z), top = ay >= ax && ay >= az;
      uv[i * 2]     = cylUv ? (Math.atan2(_n.x, _n.z) / 6.2832 + 0.5) * 1.0472 : (top || az > ax ? _v.x : _v.z) / 3;
      uv[i * 2 + 1] = (!cylUv && top ? _v.z : _v.y) / 3;
      col.set([_c.r, _c.g, _c.b], i * 3);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv|color)$/.test(k)) g.deleteAttribute(k);
    (this.buckets.get(matKey) ?? this.buckets.set(matKey, []).get(matKey)).push(g);
  }

  _box(hx, hz) {
    const t = this.stack.at(-1).elements, ry = Math.atan2(t[8], t[10]);
    return { cx: t[12], cy: t[13], cz: t[14], hx, hz, cos: Math.cos(-ry), sin: Math.sin(-ry) };
  }
  _cells(x, z, r, fn) {
    for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++)
      for (let gz = Math.floor((z - r) / CELL); gz <= Math.floor((z + r) / CELL); gz++) fn(`${gx},${gz}`);
  }
  addCollider(hx, hz, minY, maxY) {
    const b = this._box(hx, hz); b.minY = b.cy + minY; b.maxY = b.cy + maxY;
    this._cells(b.cx, b.cz, Math.hypot(hx, hz), k => (this.cells.get(k) ?? this.cells.set(k, []).get(k)).push(b));
  }
  collide(pos, rad, actorH = 1.7) {
    const seen = new Set();
    this._cells(pos.x, pos.z, rad, k => {
      for (const b of this.cells.get(k) || []) {
        if (seen.has(b) || pos.y + actorH < b.minY || pos.y > b.maxY - 0.15) continue;
        seen.add(b);
        const lx = (pos.x - b.cx) * b.cos - (pos.z - b.cz) * b.sin;
        const lz = (pos.x - b.cx) * b.sin + (pos.z - b.cz) * b.cos;
        const ox = lx - Math.max(-b.hx, Math.min(b.hx, lx));
        const oz = lz - Math.max(-b.hz, Math.min(b.hz, lz));
        const d2 = ox * ox + oz * oz;
        if (d2 >= rad * rad || d2 < 1e-8) continue;
        const d = Math.sqrt(d2), px = (ox / d) * (rad - d), pz = (oz / d) * (rad - d);
        pos.x += px * b.cos + pz * b.sin;
        pos.z += -px * b.sin + pz * b.cos;
      }
    });
  }
  addDeck(hx, hz, topY = 0, slopeZ = 0) { const d = this._box(hx, hz); this.decks.push({ ...d, y: d.cy + topY, slopeZ }); }
  groundAt(x, z, terrainY, actorY = terrainY, stepUp = 0.75) {
    let best = terrainY;
    for (const d of this.decks) {
      const lx = (x - d.cx) * d.cos - (z - d.cz) * d.sin;
      const lz = (x - d.cx) * d.sin + (z - d.cz) * d.cos;
      if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz) {
        const dy = d.y + lz * d.slopeZ;
        if (dy <= actorY + stepUp && dy > best) best = dy;
      }
    }
    return best;
  }
  build(mats, parent) {
    const out = [];
    for (const [k, geos] of this.buckets) {
      if (!geos.length || !mats[k]) continue;
      const mesh = new THREE.Mesh(mergeGeometries(geos, false), mats[k]);
      geos.forEach(g => g.dispose());
      mesh.castShadow = mesh.receiveShadow = !UNLIT.has(k);
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      parent.add(mesh);
      out.push(mesh);
    }
    this.buckets.clear();
    return out;
  }
}
```

*Cross-engine:* Godot `SurfaceTool`/`ArrayMesh`; Unity `Mesh.MeshDataArray`; Unreal `FDynamicMesh3`.

## 3. Toroidal GPU-Wrapped Grass (`InstancedBufferGeometry`)

Three rings (`18m`, `40m`, `100m`) wrap toroidally in the vertex shader (`zero` CPU rebuilds), fading via `uSplat`, widening distant blades, foreshortening `Y` under wind + `uPush[8]` trampling, forcing upward view-space normals, adding sun translucency, and sharing `grassColor()` identically with the terrain shader.

```js
export const GRASS_COLOR_GLSL = `vec3 grassColor(vec2 wp, vec4 b, float wet) {
  float m = sin(wp.x * 0.031 + wp.y * 0.023) * 0.5 + 0.5;
  return mix(mix(vec3(0.24, 0.44, 0.16), vec3(0.38, 0.55, 0.19), m), vec3(0.28, 0.39, 0.22), b.g) * mix(1.0, 0.72, wet);
}`;
export const GRASS_RINGS = [
  { tile: 18,  count: 26000, w: 0.055, h: 0.42, widen: 0.015 },
  { tile: 40,  count: 24000, w: 0.085, h: 0.48, widen: 0.022 },
  { tile: 100, count: 20000, w: 0.145, h: 0.54, widen: 0.030 },
];

export function buildGrassRing(spec, rng) {
  const base = new THREE.PlaneGeometry(1, 1, 1, 3).translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry().copy(base); base.dispose();
  const inst = new Float32Array(spec.count * 4);
  for (let i = 0; i < spec.count; i++) inst.set([(rng() - 0.5) * spec.tile, (rng() - 0.5) * spec.tile, rng() * 6.2832, 0.72 + rng() * 0.58], i * 4);
  geo.setAttribute('aInst', new THREE.InstancedBufferAttribute(inst, 4));
  geo.instanceCount = spec.count;

  const uCenter = { value: new THREE.Vector2() };
  const mat = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), `grass_${spec.tile}`, {
    uniforms: { uCenter, uTile: { value: spec.tile }, uBlade: { value: new THREE.Vector3(spec.w, spec.h, spec.widen) } },
    vert: [
      ['#include <common>', `#include <common>\nattribute vec4 aInst; uniform vec2 uCenter, uWind; uniform float uTime, uTile, uMapHalf;\nuniform vec3 uBlade; uniform vec4 uPush[8]; uniform sampler2D uHeight, uSplat, uBiome;\nvarying vec2 vWPos; varying float vTip; varying vec4 vBiome;`],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);'],
      ['#include <begin_vertex>', `
        vec2 cell = uCenter + mod(aInst.xy - uCenter + uTile * 0.5, uTile) - uTile * 0.5;
        vec2 uvM = cell / (uMapHalf * 2.0) + 0.5;
        float h = texture2D(uHeight, uvM).r; vec4 sp = texture2D(uSplat, uvM); vBiome = texture2D(uBiome, uvM);
        float edge = smoothstep(uTile * 0.5, uTile * 0.36, max(abs(cell.x - uCenter.x), abs(cell.y - uCenter.y)));
        float mask = clamp(sp.b * (1.0 - max(sp.r, sp.g)) * step(0.15, h) * edge, 0.0, 1.0);
        float t = uv.y, w = uBlade.x * (1.0 - t * t * 0.9) * (1.0 + length(cell - cameraPosition.xz) * uBlade.z);
        float bh = uBlade.y * aInst.w * mask; vTip = t;
        vec2 bend = uWind * (0.22 + 0.14 * sin(uTime * 2.1 + dot(cell, vec2(0.27, 0.19))));
        for (int i = 0; i < 8; i++) {
          vec2 d = cell - uPush[i].xz; float r = uPush[i].w, l = length(d);
          if (r > 0.01 && l < r) bend += normalize(d + 1e-4) * ((1.0 - l / r) * 0.65);
        }
        float c = cos(aInst.z), s = sin(aInst.z);
        vec3 wp = vec3(cell.x + position.x * w * c + bend.x * t * t,
                       h + position.y * bh * max(0.35, 1.0 - 0.3 * length(bend) * t),
                       cell.y + position.x * w * s + bend.y * t * t);
        vWPos = wp.xz; vec3 transformed = wp;`],
    ],
    frag: [
      ['#include <common>', `#include <common>\nuniform float uWet; uniform vec3 uSunDir, uSunCol; varying vec2 vWPos; varying float vTip; varying vec4 vBiome;\n${GRASS_COLOR_GLSL}`],
      ['#include <color_fragment>', `#include <color_fragment>\nvec3 V = normalize(vViewPosition), L = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);\ndiffuseColor.rgb = grassColor(vWPos, vBiome, uWet) * mix(0.48, 1.12, vTip) + uSunCol * pow(max(dot(-V, L), 0.0), 4.0) * vTip * 0.35;`],
    ],
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.uCenter = uCenter;
  return mesh;
}
```

*Cross-engine:* Godot `MultiMeshInstance3D` + vertex `mod()`; Unity `Graphics.RenderMeshInstanced`; Unreal `PCG` / Landscape Grass.

## 4. Procedural Foliage (`GB` + `tube` + `blob` + Crown-Spherized `card`) & Leaf Shader

```js
export const mulberry32 = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export class GB {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(a, b, c, na, nb, nc, ua, ub, uc, ca, cb, cc) {
    this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc);
    this.u.push(...ua, ...ub, ...uc); this.c.push(...ca, ...cb, ...cc);
  }
  toGeo() {
    const g = new THREE.BufferGeometry();
    for (const [k, d, sz] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]])
      g.setAttribute(k, new THREE.Float32BufferAttribute(d, sz));
    return g;
  }
}

// Frenet CatmullRomCurve3 trunk/branch with LITE LOD coarsening + sinusoidal root flare
export function tube(gb, pts, r0, r1, segs, sides, col, { lite = false, flare = 0.25 } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts);
  const st = lite ? Math.max(3, Math.ceil(segs * 0.5)) : segs;
  const rd = lite ? Math.max(4, Math.ceil(sides * 0.6)) : sides;
  const fr = cv.computeFrenetFrames(st, false);
  const ring = i => Array.from({ length: rd + 1 }, (_, j) => {
    const t = i / st, p = cv.getPointAt(t), a = (j / rd) * 6.2832;
    const r = THREE.MathUtils.lerp(r0, r1, t) * (t < 0.25 ? 1 + flare * (1 - t / 0.25) * Math.max(0, Math.sin(a * 5)) : 1);
    const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
    return { p: p.addScaledVector(n, r).toArray(), n: n.toArray(), u: [j / rd, t * 4] };
  });
  for (let i = 1, prev = ring(0); i <= st; i++) {
    const cur = ring(i);
    for (let j = 0; j < rd; j++) {
      const [a, b, c, d] = [prev[j], prev[j + 1], cur[j + 1], cur[j]];
      gb.tri(a.p, b.p, c.p, a.n, b.n, c.n, a.u, b.u, c.u, col, col, col);
      gb.tri(a.p, c.p, d.p, a.n, c.n, d.n, a.u, c.u, d.u, col, col, col);
    }
    prev = cur;
  }
}

// Core interior canopy volume (noise-displaced icosahedron) blocking see-through gaps
export function blob(gb, ctr, rx, ry, rz, detail, col) {
  const ico = new THREE.IcosahedronGeometry(1, detail).toNonIndexed(), pos = ico.attributes.position;
  for (let i = 0; i < pos.count; i += 3) {
    const vs = [], ns = [];
    for (let k = 0; k < 3; k++) {
      const x = pos.getX(i + k), y = pos.getY(i + k), z = pos.getZ(i + k);
      const j = 0.88 + 0.2 * Math.sin(x * 7.1 + y * 5.3 + z * 6.7);
      vs.push([ctr.x + x * rx * j, ctr.y + y * ry * j, ctr.z + z * rz * j]);
      ns.push(new THREE.Vector3(x, y + 0.25, z).normalize().toArray());
    }
    gb.tri(vs[0], vs[1], vs[2], ns[0], ns[1], ns[2], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5], col, col, col);
  }
  ico.dispose();
}

// Outward-blended card normal: normalize(crownDir*0.65 + clumpDir*0.45 + (0,0.25,0)); consumes identical RNG draws in HI & LITE
export function card(gb, pos, clumpCtr, crownCtr, size, rng, { lite = false, keep = 0.38 } = {}) {
  const yaw = rng() * 6.2832, pitch = (rng() - 0.5) * 1.1, roll = rng() * 6.2832, pick = rng();
  if (lite && pick > keep) return;
  const s = size * (lite ? 1.48 : 1.0);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll));
  const n = pos.clone().sub(crownCtr).normalize().multiplyScalar(0.65)
    .add(pos.clone().sub(clumpCtr).normalize().multiplyScalar(0.45))
    .add(new THREE.Vector3(0, 0.25, 0)).normalize();
  const ao = THREE.MathUtils.clamp(0.55 + n.y * 0.35 + pos.distanceTo(crownCtr) * 0.08, 0.45, 1.1);
  const c = [ao, ao * 1.02, ao * 0.94], nv = n.toArray();
  const pts = [[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z).applyQuaternion(q).add(pos).toArray());
  gb.tri(pts[0], pts[1], pts[2], nv, nv, nv, [0, 0], [1, 0], [1, 1], c, c, c);
  gb.tri(pts[0], pts[2], pts[3], nv, nv, nv, [0, 0], [1, 1], [0, 1], c, c, c);
}

const LEAF_WIND = `#include <begin_vertex>\nvec4 wo = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);\n#ifdef USE_INSTANCING\n  wo = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);\n#endif\ntransformed.xz += uWind * (sin(uTime * 1.45 + wo.x * 0.13 + wo.z * 0.17) * max(0.0, transformed.y - 1.2) * 0.045 + sin(uTime * 3.8 + dot(transformed, vec3(3.1, 2.7, 4.3))) * 0.055);`;

export function makeLeafMaterials(alphaTex, texSize = 512) {
  const mat = patch(new THREE.MeshLambertMaterial({ map: alphaTex, alphaTest: 0.48, vertexColors: true, side: THREE.DoubleSide }), 'leaf_canopy', {
    vert: [
      ['#include <common>', '#include <common>\nuniform float uTime; uniform vec2 uWind; varying float vCamD;'],
      ['#include <begin_vertex>', LEAF_WIND],
      ['#include <project_vertex>', '#include <project_vertex>\nvCamD = length(mvPosition.xyz);'],
    ],
    frag: [
      ['#include <common>', '#include <common>\nvarying float vCamD;'],
      ['#include <alphatest_fragment>', `
        vec2 uvPx = vMapUv * ${texSize.toFixed(1)};
        float mip = max(0.0, 0.5 * log2(max(max(dot(dFdx(uvPx), dFdx(uvPx)), dot(dFdy(uvPx), dFdy(uvPx))), 1.0)));
        diffuseColor.a *= 1.0 + mip * 0.28; // derivative mip-alpha coverage boost
        if (vCamD < 4.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > smoothstep(0.6, 4.0, vCamD)) discard;
        #include <alphatest_fragment>`],
    ],
  });
  const depthMat = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: alphaTex, alphaTest: 0.48 }), 'leaf_depth', {
    vert: [['#include <common>', '#include <common>\nuniform float uTime; uniform vec2 uWind;'], ['#include <begin_vertex>', LEAF_WIND]],
  });
  return { mat, depthMat };
}
```

## 5. Plane-Sliced Triplanar Rocks & Dual-Camera Movement-Gated `Scatter`

```js
export function rockGeo(seed, detail = 2) {
  const rng = mulberry32(seed), g = new THREE.IcosahedronGeometry(1, detail), v = new THREE.Vector3(), pos = g.attributes.position;
  const planes = Array.from({ length: 9 }, () => ({ n: new THREE.Vector3(rng() * 2 - 1, rng() * 1.8 - 0.7, rng() * 2 - 1).normalize(), d: 0.56 + rng() * 0.34 }));
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    for (const pl of planes) { const o = v.dot(pl.n) - pl.d; if (o > 0) v.addScaledVector(pl.n, -o * 0.92); }
    v.multiplyScalar(1 + Math.sin(v.x * 5.3 + seed) * Math.cos(v.y * 6.1) * 0.045 + Math.sin(v.z * 11.7 - v.x * 9.3) * 0.022);
    if (v.y < -0.52) v.y = -0.52 + (v.y + 0.52) * 0.25;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere();
export class Scatter {
  constructor(hiGeo, loGeo, mat, depthMat, items, { hiDist = 48, maxDist = 180, boundR = 4.5 } = {}) {
    this.items = items; this.hi2 = hiDist * hiDist; this.max2 = maxDist * maxDist; this.r = boundR; this._last = [];
    this.hi = new THREE.InstancedMesh(hiGeo, mat, items.length);
    this.lo = new THREE.InstancedMesh(loGeo, mat, items.length);
    for (const m of [this.hi, this.lo]) {
      m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
      if (depthMat) m.customDepthMaterial = depthMat;
    }
  }
  update(cams, force = false) {
    let moved = force || cams.length !== this._last.length;
    for (let i = 0; !moved && i < cams.length; i++) {
      if (cams[i].position.distanceToSquared(this._last[i].p) > 0.25 || Math.abs(cams[i].quaternion.dot(this._last[i].q)) < 0.9996) moved = true;
    }
    if (!moved) return;
    this._last = cams.map(c => ({ p: c.position.clone(), q: c.quaternion.clone() }));
    const frs = cams.map(c => _fr.clone().setFromProjectionMatrix(_pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)));
    const hiA = this.hi.instanceMatrix.array, loA = this.lo.instanceMatrix.array;
    let hiN = 0, loN = 0;
    for (const it of this.items) {
      let d2 = Infinity;
      for (const c of cams) d2 = Math.min(d2, (it.x - c.position.x) ** 2 + (it.y - c.position.y) ** 2 + (it.z - c.position.z) ** 2);
      if (d2 > this.max2) continue;
      _sp.set(_sp.center.set(it.x, it.y, it.z), this.r);
      if (!frs.some(f => f.intersectsSphere(_sp))) continue; // union frustum culling
      if (d2 <= this.hi2) { hiA.set(it.matrix, hiN * 16); hiN++; } else { loA.set(it.matrix, loN * 16); loN++; }
    }
    this.hi.count = hiN; this.lo.count = loN;
    for (const [m, n] of [[this.hi, hiN], [this.lo, loN]]) if (n) {
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true;
    }
  }
}
```

*Triplanar cue:* Weight X/Y/Z procedural stone projections by `pow(abs(vWorldNormal), vec3(4.0))`; blend upward moss (`smoothstep(0.55, 0.85, vWorldNormal.y)`), altitude snow, and `uWet` darkening/gloss.

## 6. 120-Sample Joint-Velocity Release-Frame & Root-Drift Analyzer (`animstrip`)

Run inside a headless Playwright + Three.js page (`GLTFLoader` + `MeshoptDecoder`) and screenshot `<canvas id="s" width="1280" height="520">` outside Git to lock `peakFwd@t` release frames and flag horizontal `Hips` drift (`> 0.05`):

```js
export async function analyzeClip(gltf, clipName, socketRe = /RightHand|Hand_R|Weapon|Socket/i) {
  const W = 256, H = 260, N = 120, F = 10;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a2030);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.3), new THREE.DirectionalLight(0xfff4e0, 1.6), gltf.scene);
  const clip = gltf.animations.find(c => c.name === clipName) || gltf.animations[0];
  const mix = new THREE.AnimationMixer(gltf.scene); mix.clipAction(clip).play();
  let sock = null, hips = null;
  gltf.scene.traverse(o => { if (!sock && socketRe.test(o.name)) sock = o; if (!hips && /hips|pelvis|root/i.test(o.name)) hips = o; });
  const dur = Math.max(clip.duration, 1e-3), endT = dur * 0.999, dt = endT / (N - 1);
  const p = new THREE.Vector3(), prev = new THREE.Vector3(), h0 = new THREE.Vector3(), h1 = new THREE.Vector3();
  let peakFwd = -Infinity, peakFwdT = 0, peakSpd = 0, peakSpdT = 0;
  for (let i = 0; i < N; i++) {
    mix.setTime(i * dt); gltf.scene.updateMatrixWorld(true);
    if (hips && i === 0) hips.getWorldPosition(h0);
    if (hips && i === N - 1) hips.getWorldPosition(h1);
    if (sock) {
      sock.getWorldPosition(p);
      if (i > 0) {
        const v = p.clone().sub(prev).divideScalar(dt), spd = v.length();
        if (v.z > peakFwd) { peakFwd = v.z; peakFwdT = i * dt; }
        if (spd > peakSpd) { peakSpd = spd; peakSpdT = i * dt; }
      }
      prev.copy(p);
    }
  }
  mix.setTime(0.01); gltf.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gltf.scene), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 50);
  cam.position.set(ctr.x + sz.y * 1.4, ctr.y + sz.y * 0.2, ctr.z + sz.y * 1.6); cam.lookAt(ctr);
  const ctx = document.getElementById('s').getContext('2d'); ctx.font = '12px monospace';
  for (let f = 0; f < F; f++) {
    const t = (f / (F - 1)) * endT, cx = (f % 5) * W, cy = Math.floor(f / 5) * H, pk = Math.abs(t - peakFwdT) <= endT / (F * 1.8);
    mix.setTime(t); gltf.scene.updateMatrixWorld(true); r.render(sc, cam); ctx.drawImage(r.domElement, cx, cy);
    ctx.strokeStyle = pk ? '#ffaa22' : '#334455'; ctx.lineWidth = pk ? 4 : 1; ctx.strokeRect(cx + 2, cy + 2, W - 4, H - 4);
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(cx, cy, W, 20);
    ctx.fillStyle = pk ? '#ffcc55' : '#e8eef8'; ctx.fillText(`f${f} ${t.toFixed(3)}s${pk ? ' PEAK' : ''}`, cx + 6, cy + 14);
  }
  r.dispose();
  return {
    clip: clip.name, dur: +dur.toFixed(4),
    peakFwd: `${peakFwd.toFixed(2)}@${peakFwdT.toFixed(3)}s`,
    peakSpd: `${peakSpd.toFixed(2)}@${peakSpdT.toFixed(3)}s`,
    hipsDriftXZ: +Math.hypot(h1.x - h0.x, h1.z - h0.z).toFixed(4),
    hipsDeltaY: +(h1.y - h0.y).toFixed(4),
  };
}
```
