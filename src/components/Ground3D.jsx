import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Html } from '@react-three/drei';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Crosshair, Lock, RotateCcw, ScanEye } from 'lucide-react';
import { GROUND_H, GROUND_W, MARKER_H, MARKER_W, TENT_H, TENT_W } from '../store/seed';
import { useLang } from '../i18n/LangContext';
import { MARKERS, PAAL_LABEL, PKG_COLORS } from './GroundMap';

/*
 * 3D view of one day's ground (three.js through react-three-fiber).
 * Same data and callbacks as the 2D GroundMap: 1 logical map unit = 0.1 world unit,
 * the ground's centre is the world origin, x → +X and y → +Z.
 */
const U = 0.1;
const GW = GROUND_W * U;
const GH = GROUND_H * U;
const SNAP = 5;
const toWorld = (x, y) => [x * U - GW / 2, y * U - GH / 2];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const MINE = '#b3431a';
const SELECT = '#2563eb';
const FREE = '#f5f3ef';
const DIM = '#e7e2d9';

/* ---------- shared geometry (made once) ----------
 * Every tent shares the same few geometries and is drawn with InstancedMesh, so 60 tents
 * cost a handful of draw calls instead of hundreds.
 */
function tentGeometries() {
  // ridge tent, ridge along Z, door faces +Z
  const w = 3.3, h = 2.4, d = 3.1, over = 0.35;
  const L = Math.hypot(w / 2, h);
  const roofSide = (sign) => {
    // plane: x → along the ridge, y → up the slope (eave v=0 → ridge v=1), z → outward
    const g = new THREE.PlaneGeometry(d + over, L + 0.08);
    const up = new THREE.Vector3((-sign * w) / 2 / L, h / L, 0);
    const along = new THREE.Vector3(0, 0, sign);
    const out = new THREE.Vector3().crossVectors(along, up);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(along, up, out).setPosition((sign * w) / 4, h / 2, 0));
    return g;
  };
  const tri = (bw, bh) => {
    const sh = new THREE.Shape();
    sh.moveTo(-bw / 2, 0); sh.lineTo(bw / 2, 0); sh.lineTo(0, bh); sh.closePath();
    return new THREE.ShapeGeometry(sh);
  };
  const gableF = tri(w * 0.96, h * 0.96); gableF.translate(0, 0, d / 2 - 0.05);
  const gableB = tri(w * 0.96, h * 0.96); gableB.rotateY(Math.PI); gableB.translate(0, 0, -d / 2 + 0.05);
  const door = tri(1.3, 1.6); door.translate(0, 0, d / 2 - 0.03);
  const ze = (d + over) / 2;
  const ridge = new THREE.CylinderGeometry(0.05, 0.05, d + over + 0.2, 6);
  ridge.rotateX(Math.PI / 2); ridge.translate(0, h + 0.03, 0);
  const poles = [ze, -ze].map((pz) => new THREE.CylinderGeometry(0.045, 0.045, h + 0.5, 6).translate(0, (h + 0.5) / 2, pz));
  const finials = [ze, -ze].map((pz) => new THREE.ConeGeometry(0.13, 0.32, 8).translate(0, h + 0.62, pz));
  const pad = new THREE.PlaneGeometry(w + 1.1, d + 1.1);
  pad.rotateX(-Math.PI / 2);
  pad.translate(0, 0.02, 0);
  const ring = new THREE.RingGeometry(2.6, 3.0, 40);
  ring.rotateX(-Math.PI / 2);
  // guy ropes (local), copied per tent into one line geometry
  const ropes = [
    0, h + 0.2, ze, 0.9, 0, ze + 1.5, 0, h + 0.2, ze, -0.9, 0, ze + 1.5,
    0, h + 0.2, -ze, 0.9, 0, -ze - 1.5, 0, h + 0.2, -ze, -0.9, 0, -ze - 1.5,
  ];
  return {
    roof: mergeGeometries([roofSide(-1), roofSide(1)]),
    gables: mergeGeometries([gableF, gableB]),
    door,
    frame: mergeGeometries([ridge, ...poles]),
    finials: mergeGeometries(finials),
    pad, ring, ropes, w, h, d, ze,
  };
}

/* striped canvas fabric with a scalloped valance at the eave. Drawn in greys and
 * multiplied by each tent's colour, so one texture serves every tent. */
const fabricTex = {};
function fabric(plain) {
  if (fabricTex[plain]) return fabricTex[plain];
  // plain: soft stripes for free and greyed-out paal; otherwise bold stripes
  const [a, b, bandC] = plain ? ['#ffffff', '#efefef', '#d4d4d4'] : ['#ffffff', '#d6d6d6', '#a3a3a3'];
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    x.fillStyle = i % 2 ? a : b;
    x.fillRect((i * c.width) / stripes, 0, c.width / stripes + 1, c.height);
  }
  const band = 20;
  x.fillStyle = bandC;
  x.fillRect(0, c.height - band, c.width, band);
  x.fillStyle = '#ffffff';
  for (let i = 0; i < 16; i++) {
    x.beginPath();
    x.arc((i + 0.5) * (c.width / 16), c.height - band, c.width / 32 - 1, 0, Math.PI);
    x.fill();
  }
  x.fillStyle = 'rgba(0,0,0,.15)';
  x.fillRect(0, 0, c.width, 3); // seam under the ridge
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  fabricTex[plain] = tex;
  return tex;
}

/* tent number labels: GPU sprites with a canvas texture (no DOM work per frame) */
const labelCache = new Map();
function labelMaterial(no, persons, kind) {
  const key = `${no}|${persons ?? ''}|${kind}`;
  if (labelCache.has(key)) return labelCache.get(key);
  const S = 2; // draw at 2x for crisp text
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const font = `600 ${11 * S}px Inter, system-ui, sans-serif`;
  const small = `500 ${9.5 * S}px Inter, system-ui, sans-serif`;
  x.font = font;
  const wNo = x.measureText(String(no)).width;
  x.font = small;
  const wP = persons ? x.measureText(String(persons)).width + 10 * S : 0;
  const padX = 5 * S, H = 18 * S;
  c.width = Math.ceil(wNo + wP + padX * 2 + (persons ? 3 * S : 0));
  c.height = H;
  const bg = { sel: '#2563eb', free: 'rgba(255,255,255,.78)', dim: 'rgba(255,255,255,.6)' }[kind] || 'rgba(255,255,255,.94)';
  const fg = { sel: '#ffffff', free: '#78716c', dim: '#a8a29e' }[kind] || '#1c1917';
  const sub = kind === 'sel' ? '#dbeafe' : '#78716c';
  x.fillStyle = bg;
  x.strokeStyle = kind === 'sel' ? '#1d4ed8' : 'rgba(120,113,108,.35)';
  x.lineWidth = S;
  x.beginPath();
  x.roundRect(S / 2, S / 2, c.width - S, c.height - S, 5 * S);
  x.fill(); x.stroke();
  x.textBaseline = 'middle';
  x.font = font; x.fillStyle = fg;
  x.fillText(String(no), padX, H / 2 + S / 2);
  if (persons) {
    const px = padX + wNo + 4 * S;
    x.fillStyle = sub; x.strokeStyle = sub; x.lineWidth = 1.2 * S;
    x.beginPath(); x.arc(px + 3.5 * S, H / 2 - 2.2 * S, 1.8 * S, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(px + 3.5 * S, H / 2 + 4.6 * S, 3.4 * S, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
    x.font = small;
    x.fillText(String(persons), px + 8.5 * S, H / 2 + S / 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, sizeAttenuation: false });
  mat.userData.aspect = c.width / c.height;
  labelCache.set(key, mat);
  return mat;
}

const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const CREAM = new THREE.Color('#fffaf0');
const BLUE = new THREE.Color(SELECT);

/** All tents of a day as a few InstancedMeshes. `list` items carry position and state. */
function TentField({ list, geo, onDown, onHoverId }) {
  const invalidate = useThree((st) => st.invalidate);
  const refs = { roof: useRef(), roofPlain: useRef(), gables: useRef(), door: useRef(), frame: useRef(), finials: useRef(), pad: useRef() };
  const n = list.length;

  useLayoutEffect(() => {
    list.forEach((it, i) => {
      dummy.position.set(it.wx, it.lift, it.wz);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.setScalar(it.scale);
      dummy.updateMatrix();
      ['gables', 'door', 'frame', 'finials'].forEach((k) => refs[k].current.setMatrixAt(i, dummy.matrix));
      // each tent's roof lives in either the striped or the plain mesh; the other copy is hidden (scale 0)
      refs[it.plain ? 'roofPlain' : 'roof'].current.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      refs[it.plain ? 'roof' : 'roofPlain'].current.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 0;
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      refs.pad.current.setMatrixAt(i, dummy.matrix);

      const base = tmpColor.set(it.fill);
      if (it.selected) base.lerp(BLUE, 0.45);
      else if (it.hover) base.lerp(CREAM, 0.25);
      refs.roof.current.setColorAt(i, base);
      refs.roofPlain.current.setColorAt(i, base);
      refs.gables.current.setColorAt(i, tmpColor.set(it.fill).lerp(CREAM, 0.3));
      refs.door.current.setColorAt(i, tmpColor.set(it.fill).multiplyScalar(it.plain ? 0.72 : 0.55));
      refs.frame.current.setColorAt(i, tmpColor.set(it.dim ? '#b8b2a8' : '#6b5a45'));
      refs.finials.current.setColorAt(i, tmpColor.set(it.dim ? '#d6d0c4' : '#d4a017'));
      refs.pad.current.setColorAt(i, tmpColor.set(it.selected ? '#bfdbfe' : it.plain ? '#e9e4d8' : '#e2dccd'));
    });
    Object.values(refs).forEach((r) => {
      const m = r.current;
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
    invalidate();
  });

  const ropes = useMemo(() => {
    const out = new Float32Array(list.length * geo.ropes.length);
    const v = new THREE.Vector3();
    list.forEach((it, i) => {
      for (let k = 0; k < geo.ropes.length; k += 3) {
        v.set(geo.ropes[k], geo.ropes[k + 1], geo.ropes[k + 2]).multiplyScalar(it.scale).applyAxisAngle(THREE.Object3D.DEFAULT_UP, it.ry);
        out.set([v.x + it.wx, v.y + it.lift, v.z + it.wz], i * geo.ropes.length + k);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(out, 3));
    return g;
  }, [list, geo]);
  useEffect(() => () => ropes.dispose(), [ropes]);

  const tex = fabric(false);
  const texPlain = fabric(true);
  const hit = (e) => list[e.instanceId];
  const events = {
    onPointerDown: (e) => { const it = hit(e); if (it) onDown(e, it); },
    onPointerMove: (e) => { const it = hit(e); if (it) { e.stopPropagation(); onHoverId(it.id); } },
    onPointerOut: () => onHoverId(null),
  };
  // capacity: a little room so adding a tent does not remount the meshes
  const cap = Math.max(8, Math.ceil((n + 4) / 16) * 16);
  return (
    <group key={cap}>
      <instancedMesh ref={refs.roof} args={[geo.roof, undefined, cap]} castShadow receiveShadow {...events}>
        <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={refs.roofPlain} args={[geo.roof, undefined, cap]} castShadow receiveShadow {...events}>
        <meshStandardMaterial map={texPlain} roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={refs.gables} args={[geo.gables, undefined, cap]} receiveShadow {...events}>
        <meshStandardMaterial roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={refs.door} args={[geo.door, undefined, cap]}>
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <instancedMesh ref={refs.frame} args={[geo.frame, undefined, cap]} castShadow>
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={refs.finials} args={[geo.finials, undefined, cap]}>
        <meshStandardMaterial metalness={0.5} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={refs.pad} args={[geo.pad, undefined, cap]} receiveShadow>
        <meshStandardMaterial roughness={1} transparent opacity={0.8} />
      </instancedMesh>
      <lineSegments geometry={ropes}>
        <lineBasicMaterial color="#8b7b62" transparent opacity={0.8} />
      </lineSegments>
    </group>
  );
}

/** Flag, pulsing label and ring for the yatri's own paal (one tent only). */
function MineExtras({ it, geo, label }) {
  return (
    <group position={[it.wx, it.lift, it.wz]} rotation={[0, it.ry, 0]}>
      <group position={[0, geo.h + 0.75, geo.ze]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.9, 6]} />
          <meshStandardMaterial color="#44403c" />
        </mesh>
        <mesh position={[0.32, 0.6, 0]}>
          <boxGeometry args={[0.6, 0.36, 0.03]} />
          <meshStandardMaterial color="#f59e0b" emissive="#b45309" emissiveIntensity={0.45} />
        </mesh>
      </group>
      <mesh geometry={geo.ring} position={[0, 0.04, 0]}>
        <meshBasicMaterial color={MINE} transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <Html position={[0, geo.h + 2.2, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <div className="t3-label mine">
          <span className="t3-mine-tag">{label}</span>
          <b>{it.no}</b>
        </div>
      </Html>
    </group>
  );
}

/* ---------- landmark markers ---------- */
function MarkerModel({ type }) {
  const wall = <meshStandardMaterial color="#efe9df" roughness={0.9} />;
  const roof = <meshStandardMaterial color="#8a2c0d" roughness={0.7} />;
  switch (type) {
    case 'gate':
      return (
        <group>
          {[-2.2, 2.2].map((px) => (
            <mesh key={px} position={[px, 1.9, 0]} castShadow><boxGeometry args={[0.7, 3.8, 0.7]} />{wall}</mesh>
          ))}
          <mesh position={[0, 4, 0]} castShadow><boxGeometry args={[5.4, 0.6, 0.9]} />{roof}</mesh>
          <mesh position={[0, 4.6, 0]} castShadow><coneGeometry args={[0.5, 0.8, 4]} /><meshStandardMaterial color="#d97706" /></mesh>
        </group>
      );
    case 'stage':
      return (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow><boxGeometry args={[5.4, 0.6, 4]} />{wall}</mesh>
          {[[-2.3, -1.6], [2.3, -1.6], [-2.3, 1.6], [2.3, 1.6]].map(([px, pz]) => (
            <mesh key={`${px}${pz}`} position={[px, 2, pz]} castShadow><cylinderGeometry args={[0.15, 0.15, 3.2, 8]} /><meshStandardMaterial color="#b45309" /></mesh>
          ))}
          <mesh position={[0, 4.1, 0]} castShadow><coneGeometry args={[3.9, 1.6, 4]} />{roof}</mesh>
          <mesh position={[0, 5.2, 0]}><sphereGeometry args={[0.28, 12, 12]} /><meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} /></mesh>
        </group>
      );
    case 'maharaj': // Maharaj Shree's paal: a royal saffron shamiana on a plinth, with a dhaja
    case 'vahuji': { // Vahuji's paal: the same shamiana in rose
      const c = type === 'vahuji' ? { roof: '#c2185b', trim: '#9d174d', flag: '#be185d', wall: '#fff1f5' } : { roof: '#e8731a', trim: '#9f1d1d', flag: '#c2410c', wall: '#fff7e6' };
      return (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow><boxGeometry args={[5.6, 0.5, 4.6]} /><meshStandardMaterial color="#f3e3c2" roughness={0.9} /></mesh>
          <mesh position={[0, 0.52, 0]} receiveShadow><boxGeometry args={[4.9, 0.06, 3.9]} /><meshStandardMaterial color={c.trim} roughness={0.8} /></mesh>
          <mesh position={[0, 1.75, 0]} castShadow receiveShadow><boxGeometry args={[4.4, 2.4, 3.4]} /><meshStandardMaterial color={c.wall} roughness={0.85} /></mesh>
          <mesh position={[0, 1.45, 1.72]}><boxGeometry args={[1.3, 1.8, 0.06]} /><meshStandardMaterial color={c.trim} roughness={0.8} /></mesh>
          {[[-2.3, -1.8], [2.3, -1.8], [-2.3, 1.8], [2.3, 1.8]].map(([px, pz]) => (
            <mesh key={`${px}${pz}`} position={[px, 1.75, pz]} castShadow><cylinderGeometry args={[0.13, 0.13, 2.5, 8]} /><meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.35} /></mesh>
          ))}
          <mesh position={[0, 3.05, 0]} castShadow><boxGeometry args={[5.2, 0.28, 4.2]} /><meshStandardMaterial color="#d4a017" metalness={0.5} roughness={0.4} /></mesh>
          <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.5, 2.1, 4]} /><meshStandardMaterial color={c.roof} roughness={0.6} /></mesh>
          <mesh position={[0, 5.5, 0]}><sphereGeometry args={[0.32, 14, 14]} /><meshStandardMaterial color="#f5c542" metalness={0.7} roughness={0.25} /></mesh>
          <mesh position={[0, 6.5, 0]}><cylinderGeometry args={[0.05, 0.05, 1.8, 6]} /><meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.35} /></mesh>
          <mesh position={[0.55, 7, 0]}><boxGeometry args={[1.1, 0.6, 0.04]} /><meshStandardMaterial color={c.flag} roughness={0.7} /></mesh>
        </group>
      );
    }
    case 'kitchen':
      return (
        <group>
          <mesh position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[4.6, 2.4, 3.6]} />{wall}</mesh>
          <mesh position={[0, 2.75, 0]} castShadow><boxGeometry args={[5, 0.3, 4]} />{roof}</mesh>
          <mesh position={[1.4, 3.5, 0.8]} castShadow><cylinderGeometry args={[0.3, 0.3, 1.4, 10]} /><meshStandardMaterial color="#78716c" /></mesh>
        </group>
      );
    case 'toilet':
      return (
        <group>
          {[-1.2, 1.2].map((px) => (
            <mesh key={px} position={[px, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[2, 2.4, 2.2]} /><meshStandardMaterial color="#dbeafe" /></mesh>
          ))}
          <mesh position={[0, 2.55, 0]} castShadow><boxGeometry args={[4.8, 0.25, 2.6]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
        </group>
      );
    case 'water':
      return (
        <group>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([px, pz]) => (
            <mesh key={`${px}${pz}`} position={[px, 1, pz]} castShadow><cylinderGeometry args={[0.1, 0.1, 2, 6]} /><meshStandardMaterial color="#57534e" /></mesh>
          ))}
          <mesh position={[0, 2.8, 0]} castShadow><cylinderGeometry args={[1.6, 1.6, 1.8, 24]} /><meshStandardMaterial color="#0ea5e9" roughness={0.4} /></mesh>
        </group>
      );
    default: // office
      return (
        <group>
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow><boxGeometry args={[4.6, 2.6, 3.4]} />{wall}</mesh>
          <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.6, 1.4, 4]} />{roof}</mesh>
        </group>
      );
  }
}

function Marker({ m, selected, dragging, onDown, label }) {
  const [x, z] = toWorld(m.x + MARKER_W / 2, m.y + MARKER_H / 2);
  const Icon = MARKERS[m.type];
  return (
    <group position={[x, dragging ? 0.6 : 0, z]}>
      <group onPointerDown={onDown}>
        <MarkerModel type={m.type} />
      </group>
      {selected && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.6, 4, 40]} />
          <meshBasicMaterial color={SELECT} transparent opacity={0.6} />
        </mesh>
      )}
      <Html position={[0, PAAL_LABEL[m.type] ? 8.4 : 6.2, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`t3-mark t3-mark-${m.type} ${selected ? 'sel' : ''}`}>{Icon && <Icon />}{label}</div>
      </Html>
    </group>
  );
}

/* ---------- scenery ---------- */
function Scenery() {
  const trees = useMemo(() => {
    const out = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const side = i % 4;
      const t = rnd();
      const off = 6 + rnd() * 14;
      const x = side < 2 ? -GW / 2 - 6 + t * (GW + 12) : side === 2 ? -GW / 2 - off : GW / 2 + off;
      const z = side < 2 ? (side === 0 ? -GH / 2 - off : GH / 2 + off) : -GH / 2 - 6 + t * (GH + 12);
      out.push({ x, z, s: 0.8 + rnd() * 0.7 });
    }
    return out;
  }, []);

  const grid = useMemo(() => {
    const pts = [];
    for (let gx = 0; gx <= GROUND_W; gx += 100) pts.push(gx * U - GW / 2, 0.015, -GH / 2, gx * U - GW / 2, 0.015, GH / 2);
    for (let gy = 0; gy <= GROUND_H; gy += 100) pts.push(-GW / 2, 0.015, gy * U - GH / 2, GW / 2, 0.015, gy * U - GH / 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  return (
    <group>
      {/* grass around the camp */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[GW * 4, GH * 4]} />
        <meshStandardMaterial color="#b9c49a" roughness={1} />
      </mesh>
      {/* the camp ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow name="ground">
        <planeGeometry args={[GW, GH]} />
        <meshStandardMaterial color="#efe6d2" roughness={1} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color="#a8a29e" transparent opacity={0.35} />
      </lineSegments>
      {/* low boundary wall */}
      {[
        [0, -GH / 2, GW + 0.6, 0.6], [0, GH / 2, GW + 0.6, 0.6],
        [-GW / 2, 0, 0.6, GH + 0.6], [GW / 2, 0, 0.6, GH + 0.6],
      ].map(([px, pz, sx, sz], i) => (
        <mesh key={i} position={[px, 0.35, pz]} castShadow receiveShadow>
          <boxGeometry args={[sx, 0.7, sz]} />
          <meshStandardMaterial color="#d6c7a8" roughness={0.9} />
        </mesh>
      ))}
      <Trees trees={trees} />
    </group>
  );
}

function Trees({ trees }) {
  const trunks = useRef();
  const crowns = useRef();
  useLayoutEffect(() => {
    trees.forEach((tr, i) => {
      dummy.rotation.set(0, i, 0);
      dummy.scale.setScalar(tr.s);
      dummy.position.set(tr.x, tr.s * 1, tr.z);
      dummy.updateMatrix();
      trunks.current.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tr.x, tr.s * 3, tr.z);
      dummy.updateMatrix();
      crowns.current.setMatrixAt(i, dummy.matrix);
      crowns.current.setColorAt(i, tmpColor.set(i % 3 ? '#5f8a4e' : '#6f9a55'));
    });
    trunks.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceColor.needsUpdate = true;
  }, [trees]);
  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[0.25, 0.35, 2, 6]} />
        <meshStandardMaterial color="#7c5a3a" />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, trees.length]} castShadow>
        <icosahedronGeometry args={[1.7, 0]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
    </>
  );
}

/* ---------- dragging tents/markers on the ground plane ---------- */
function useGroundDrag({ enabled, items, selected, onSelect, onMove, onTentClick, multi, controlsRef }) {
  const { camera, gl } = useThree();
  const dragRef = useRef(null);
  const [drag, setDrag] = useState(null); // { ids, dx, dy } in logical units
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);

  const groundPoint = (cx, cy) => {
    const r = gl.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const p = new THREE.Vector3();
    return ray.ray.intersectPlane(plane, p) ? p : null;
  };

  const onItemDown = (e, item) => {
    if (e.button > 0) return;
    e.stopPropagation();
    const ne = e.nativeEvent;
    if (!enabled) {
      dragRef.current = { click: item, sx: ne.clientX, sy: ne.clientY, ids: [] };
      return;
    }
    const additive = multi || ne.ctrlKey || ne.metaKey || ne.shiftKey;
    let sel = selected;
    if (additive) {
      sel = selected.includes(item.id) ? selected.filter((x) => x !== item.id) : [...selected, item.id];
      onSelect(sel);
    } else if (!selected.includes(item.id)) {
      sel = [item.id];
      onSelect(sel);
    }
    const p = groundPoint(ne.clientX, ne.clientY);
    dragRef.current = { click: item, sx: ne.clientX, sy: ne.clientY, start: p, ids: sel.includes(item.id) ? sel : [], moved: false, additive };
    if (controlsRef.current) controlsRef.current.enabled = false;
  };

  useEffect(() => {
    const move = (e) => {
      const d = dragRef.current;
      if (!d) return;
      if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 4) d.moved = true;
      if (!d.ids.length || !d.moved || !d.start) return;
      const p = groundPoint(e.clientX, e.clientY);
      if (p) setDrag({ ids: d.ids, dx: (p.x - d.start.x) / U, dy: (p.z - d.start.z) / U });
    };
    const up = (e) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (controlsRef.current) controlsRef.current.enabled = true;
      if (!d) return;
      if (!d.moved) {
        setDrag(null);
        if (d.click.kind === 'tent' && !d.additive) onTentClick(d.click);
        return;
      }
      const p = d.start && groundPoint(e.clientX, e.clientY);
      if (d.ids.length && p) {
        const dx = (p.x - d.start.x) / U, dy = (p.z - d.start.z) / U;
        const moves = {};
        d.ids.forEach((id) => {
          const it = items[id];
          if (!it) return;
          const [w, h] = it.kind === 'marker' ? [MARKER_W, MARKER_H] : [TENT_W, TENT_H];
          moves[id] = {
            x: Math.round(clamp(it.x + dx, 0, GROUND_W - w) / SNAP) * SNAP,
            y: Math.round(clamp(it.y + dy, 0, GROUND_H - h) / SNAP) * SNAP,
          };
        });
        onMove(moves);
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  });

  const pos = (it) => {
    if (drag && drag.ids.includes(it.id)) {
      const [w, h] = it.kind === 'marker' ? [MARKER_W, MARKER_H] : [TENT_W, TENT_H];
      return { ...it, x: clamp(it.x + drag.dx, 0, GROUND_W - w), y: clamp(it.y + drag.dy, 0, GROUND_H - h) };
    }
    return it;
  };
  return { onItemDown, pos, drag, groundPoint };
}

/* ---------- camera presets ---------- */
const TILT = (48 * Math.PI) / 180; // angle from straight down
function homeView(camera, tilt = TILT) {
  const vf = (camera.fov * Math.PI) / 360;
  const hf = Math.atan(Math.tan(vf) * camera.aspect);
  // distance so the ground (plus a margin) fits both ways
  const dw = (GW * 0.56) / Math.tan(hf) + (GH / 2) * Math.sin(tilt);
  const dh = ((GH * 0.56) * Math.cos(tilt) + 2) / Math.tan(vf) + (GH / 2) * Math.sin(tilt);
  const dist = Math.min(150, Math.max(dw, dh));
  return [0, dist * Math.cos(tilt), dist * Math.sin(tilt), 0, 0, 0];
}

function Scene({ day, bookings, packages, editable, multi, selected, onSelect, onMove, onTentClick, myBookingId, hoverTentId,
  pickRef, focusId, controlsRef, viewCmd, setRubber }) {
  const { t } = useLang();
  const geo = useMemo(tentGeometries, []);
  const editing = editable && !day.locked;
  const bookingById = useMemo(() => Object.fromEntries(bookings.map((b) => [b.id, b])), [bookings]);
  const pkgIndex = useMemo(() => Object.fromEntries(packages.map((p, i) => [p.id, i])), [packages]);
  const items = useMemo(() => Object.fromEntries([
    ...day.markers.map((m) => [m.id, { ...m, kind: 'marker' }]),
    ...day.tents.map((x) => [x.id, { ...x, kind: 'tent' }]),
  ]), [day]);
  const [hover, setHover] = useState(null);

  const { onItemDown, pos, drag, groundPoint } = useGroundDrag({ enabled: editing, items, selected, onSelect, onMove, onTentClick, multi, controlsRef });

  // lets the page find the tent under a screen point (dropping a family from the list)
  useEffect(() => {
    if (!pickRef) return;
    pickRef.current = (cx, cy) => {
      const p = groundPoint(cx, cy);
      if (!p) return null;
      const lx = (p.x + GW / 2) / U, ly = (p.z + GH / 2) / U;
      const hit = day.tents.find((x) => lx >= x.x - 4 && lx <= x.x + TENT_W + 4 && ly >= x.y - 4 && ly <= x.y + TENT_H + 4);
      return hit ? hit.id : null;
    };
    return () => { pickRef.current = null; };
  });

  // empty ground: with "Select many" or Shift a drag draws a selection box, otherwise it turns the camera
  const { camera, gl, size } = useThree();
  const boxRef = useRef(null);
  const onEmptyDown = (e) => {
    if (!editing || e.button > 0) return;
    const ne = e.nativeEvent;
    const box = multi || ne.shiftKey;
    boxRef.current = { sx: ne.clientX, sy: ne.clientY, box, additive: multi || ne.shiftKey || ne.ctrlKey || ne.metaKey, moved: false };
    if (box && controlsRef.current) controlsRef.current.enabled = false;
  };
  useEffect(() => {
    const rectOf = (b, cx, cy) => ({ x1: Math.min(b.sx, cx), y1: Math.min(b.sy, cy), x2: Math.max(b.sx, cx), y2: Math.max(b.sy, cy) });
    const move = (e) => {
      const b = boxRef.current;
      if (!b) return;
      if (Math.abs(e.clientX - b.sx) + Math.abs(e.clientY - b.sy) > 4) b.moved = true;
      if (b.box && b.moved) {
        const r = gl.domElement.getBoundingClientRect();
        const q = rectOf(b, e.clientX, e.clientY);
        setRubber({ left: q.x1 - r.left, top: q.y1 - r.top, width: q.x2 - q.x1, height: q.y2 - q.y1 });
      }
    };
    const up = (e) => {
      const b = boxRef.current;
      boxRef.current = null;
      if (!b) return;
      if (controlsRef.current) controlsRef.current.enabled = true;
      setRubber(null);
      if (!b.moved) { if (!b.additive) onSelect([]); return; }
      if (!b.box) return; // it was a camera turn
      const r = gl.domElement.getBoundingClientRect();
      const q = rectOf(b, e.clientX, e.clientY);
      const v = new THREE.Vector3();
      const hit = Object.values(items).filter((it) => {
        const [w, h] = it.kind === 'marker' ? [MARKER_W, MARKER_H] : [TENT_W, TENT_H];
        const [wx, wz] = toWorld(it.x + w / 2, it.y + h / 2);
        v.set(wx, 1, wz).project(camera);
        const px = r.left + ((v.x + 1) / 2) * r.width, py = r.top + ((1 - v.y) / 2) * r.height;
        return px >= q.x1 && px <= q.x2 && py >= q.y1 && py <= q.y2;
      }).map((it) => it.id);
      onSelect(b.additive ? [...new Set([...selected, ...hit])] : hit);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  });

  // camera: start at the overview, or fly to the focused tent
  const focusTent = focusId && day.tents.find((x) => x.id === focusId);
  useEffect(() => {
    const c = controlsRef.current;
    if (!c) return;
    if (viewCmd.kind === 'top') return void c.setLookAt(...homeView(camera, 0.001), true);
    if (viewCmd.kind === 'focus' || (viewCmd.kind === 'init' && focusTent)) {
      if (!focusTent) return;
      const [fx, fz] = toWorld(focusTent.x + TENT_W / 2, focusTent.y + TENT_H / 2);
      if (viewCmd.kind === 'init') c.setLookAt(...homeView(camera), false);
      c.setLookAt(fx + 10, 24, fz + 26, fx, 0, fz, true);
      return;
    }
    userMoved.current = false;
    c.setLookAt(...homeView(camera), viewCmd.kind !== 'init');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewCmd, day.id]);

  const userMoved = useRef(false);
  useEffect(() => {
    const c = controlsRef.current;
    if (!c) return;
    const mark = () => { userMoved.current = true; };
    c.addEventListener('controlstart', mark);
    return () => c.removeEventListener('controlstart', mark);
  }, [controlsRef]);
  useEffect(() => {
    const c = controlsRef.current;
    if (!c || userMoved.current || focusTent) return;
    c.setLookAt(...homeView(camera), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // debug hook (only with localStorage.mh_debug = 1): screen position of a tent, render benchmark
  const scene = useThree((st) => st.scene);
  useEffect(() => {
    if (!localStorage.getItem('mh_debug')) return;
    window.__mhGround3D = {
      screenOf(no) {
        const tn = day.tents.find((x) => x.no === no);
        const [wx, wz] = toWorld(tn.x + TENT_W / 2, tn.y + TENT_H / 2);
        const v = new THREE.Vector3(wx, 1.2, wz).project(camera);
        const r = gl.domElement.getBoundingClientRect();
        return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
      },
      bench(n = 30) {
        gl.info.autoReset = false; gl.info.reset();
        const t0 = performance.now();
        for (let i = 0; i < n; i++) gl.render(scene, camera);
        const ms = (performance.now() - t0) / n;
        const calls = gl.info.render.calls / n;
        gl.info.autoReset = true;
        return { msPerFrame: +ms.toFixed(2), drawCalls: Math.round(calls), domLabels: document.querySelectorAll('.g3d .t3-label, .g3d .t3-mark').length };
      },
    };
  });

  // tent numbers only when tents are far enough apart on screen not to overlap
  // (runs only on frames that are actually drawn: the canvas renders on demand)
  const [labels, setLabels] = useState(true);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera: cam, size: sz }) => {
    const dist = cam.position.distanceTo(controlsRef.current?.getTarget?.(tgt) || tgt);
    const pxPerUnit = sz.height / (2 * dist * Math.tan((cam.fov * Math.PI) / 360));
    const show = pxPerUnit * TENT_W * U >= 24; // on-screen distance between neighbouring tents
    if (show !== labels) setLabels(show);
  });
  // labels keep a fixed on-screen height (sizeAttenuation off): world scale for 18 px
  const labelH = (2 * 18 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, size.height);

  const onHoverId = (id) => {
    if (id !== hover) setHover(id);
    document.body.style.cursor = id ? (editing ? 'grab' : 'pointer') : '';
  };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  // one plain object per tent with everything the instanced meshes need
  const tentList = day.tents.map((tent) => {
    const p = pos({ ...tent, kind: 'tent' });
    const b = tent.bookingId ? bookingById[tent.bookingId] : null;
    const mine = !!myBookingId && tent.bookingId === myBookingId;
    const dim = !!myBookingId && !mine;
    const isHover = hoverTentId === tent.id || hover === tent.id;
    const dragging = !!drag?.ids.includes(tent.id);
    const [wx, wz] = toWorld(p.x + TENT_W / 2, p.y + TENT_H / 2);
    return {
      id: tent.id, no: tent.no, kind: 'tent', x: tent.x, y: tent.y, booking: b,
      wx, wz, lift: dragging ? 0.6 : 0, ry: (-(tent.rot || 0) * Math.PI) / 180,
      scale: isHover ? 1.15 : dragging ? 1.08 : 1,
      fill: mine ? MINE : dim ? DIM : b ? PKG_COLORS[(pkgIndex[b.packageId] ?? 5) % PKG_COLORS.length] : FREE,
      plain: !b || dim, dim, mine, hover: isHover, selected: selected.includes(tent.id),
    };
  });
  const mineIt = tentList.find((x) => x.mine);

  return (
    <>
      <color attach="background" args={['#dfe9ef']} />
      <fog attach="fog" args={['#dfe9ef', 120, 260]} />
      <hemisphereLight args={['#fff7ed', '#8b8f6a', 0.85]} />
      <directionalLight
        position={[-40, 70, 45]}
        intensity={1.6}
        castShadow
        shadow-mapSize={size.width < 700 ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0004}
      />
      <Scenery />
      {/* catches pointer-downs on empty ground (tents and markers stop them first) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} onPointerDown={onEmptyDown} visible={false}>
        <planeGeometry args={[GW * 4, GH * 4]} />
      </mesh>

      {day.markers.map((m) => {
        const it = pos({ ...m, kind: 'marker' });
        return (
          <Marker
            key={m.id}
            m={it}
            label={t(PAAL_LABEL[m.type] || m.type)}
            selected={selected.includes(m.id)}
            dragging={drag?.ids.includes(m.id)}
            onDown={(e) => onItemDown(e, { ...m, kind: 'marker' })}
          />
        );
      })}

      <TentField
        list={tentList}
        geo={geo}
        onDown={(e, it) => onItemDown(e, items[it.id])}
        onHoverId={onHoverId}
      />
      {tentList.filter((it) => it.selected).map((it) => (
        <mesh key={`r${it.id}`} geometry={geo.ring} position={[it.wx, 0.04, it.wz]}>
          <meshBasicMaterial color={SELECT} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      {tentList.map((it) => {
        if (it.mine || !(labels || it.selected || it.hover)) return null;
        const mat = labelMaterial(it.no, it.booking?.tentPersons, it.selected ? 'sel' : it.dim ? 'dim' : it.booking ? 'booked' : 'free');
        return (
          <sprite
            key={`l${it.id}`}
            material={mat}
            position={[it.wx, it.lift + geo.h * it.scale + 1.1, it.wz]}
            scale={[labelH * mat.userData.aspect, labelH, 1]}
            renderOrder={10}
          />
        );
      })}
      {mineIt && <MineExtras it={mineIt} geo={geo} label={t('myTentLegend')} />}

      <CameraControls
        ref={controlsRef}
        makeDefault
        minDistance={8}
        maxDistance={140}
        maxPolarAngle={Math.PI / 2.25}
        dollySpeed={0.6}
        truckSpeed={1.4}
      />
    </>
  );
}

export default function Ground3D(input) {
  // same defaults as the 2D GroundMap
  const props = {
    editable: false, multi: false, selected: [], onSelect: () => {}, onMove: () => {}, onTentClick: () => {},
    myBookingId: null, hoverTentId: null, focusId: null, ...input,
  };
  const { t } = useLang();
  const controlsRef = useRef(null);
  const [viewCmd, setViewCmd] = useState({ kind: 'init', n: 0 });
  const cmd = (kind) => setViewCmd((v) => ({ kind, n: v.n + 1 }));
  const narrow = typeof window !== 'undefined' && window.innerWidth < 700;
  const [rubber, setRubber] = useState(null);

  return (
    <div className="map-root g3d">
      <Canvas
        shadows
        frameloop="demand"
        dpr={[1, narrow ? 1.5 : 1.75]}
        camera={{ fov: narrow ? 50 : 38, near: 0.5, far: 600, position: [0, 70, 60] }}
        onPointerMissed={() => props.editable && !props.day.locked && props.onSelect?.([])}
      >
        <Suspense fallback={null}>
          <Scene {...props} controlsRef={controlsRef} viewCmd={viewCmd} setRubber={setRubber} />
        </Suspense>
      </Canvas>

      {rubber && <div className="rubber g3d-rubber" style={rubber} />}
      {props.editable && props.day.locked && (
        <div className="map-locked"><Lock />{t('lockedNote')}</div>
      )}
      <div className="g3d-hint">{props.editable && !props.day.locked ? t('hint3dEdit') : t('hint3d')}</div>
      <div className="map-zoom">
        <button onClick={() => cmd('home')} title={t('resetView')} aria-label={t('resetView')}><RotateCcw /></button>
        <button onClick={() => cmd('top')} title={t('topView')} aria-label={t('topView')}><ScanEye /></button>
        {props.focusId && (
          <button onClick={() => cmd('focus')} title={t('findMyTent')} aria-label={t('findMyTent')}><Crosshair /></button>
        )}
      </div>
    </div>
  );
}
