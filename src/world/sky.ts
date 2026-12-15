import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../util/noise';

export const SUN_DIR = new THREE.Vector3(0.62, 0.62, 0.48).normalize();

export interface Sky {
  update(dt: number, camPos: THREE.Vector3): void;
  setPalette(p: Palette): void;
}

/** Licht-Stimmung eines Laufs: Himmel, Nebel, Licht und Tönung der Berge. */
export interface Palette {
  name: string;
  top: number; mid: number; horizon: number;
  fog: number; fogNear: number; fogFar: number;
  hemiSky: number; hemiGround: number; hemiI: number;
  sun: number; sunI: number;
  near: number; far: number; cloud: number;
  /** Tönung des Schnees auf der Strecke (multipliziert) */
  snowTint: number;
  /** Bäume: drei Kegel von unten nach oben, Schnee-Kappen, Stamm */
  cones: [number, number, number]; cap: number; trunk: number;
  /** Berge: Fels hell/dunkel, Schnee hell/schattig, Schneegrenze verschieben (+ = mehr Fels) */
  rock: number; rockD: number; snow: number; snowB: number; snowShift: number;
  /** fallender Schnee um die Kamera */
  snowfall?: boolean;
}

const PINE = { cones: [0x1f7a52, 0x248a5c, 0x2a9a66] as [number, number, number], cap: 0xf4f8fc, trunk: 0x6b4a2f };
const ALPS = { rock: 0x7f93b3, rockD: 0x6a7fa2, snow: 0xf5f8fc, snowB: 0xdde7f3, snowShift: 0 };

/** Jeder Lauf bekommt die nächste Welt: gleiche Strecke, anderes Wetter, Licht, Berge und Wald. */
export const PALETTES: Palette[] = [
  { name: 'Bluebird Alps', top: 0x2f86e8, mid: 0x8ccbff, horizon: 0xe3f3ff, fog: 0xd8ecff, fogNear: 120, fogFar: 330, hemiSky: 0xdfeeff, hemiGround: 0x8aa0c8, hemiI: 1.25, sun: 0xfff3e2, sunI: 2.7, near: 0xffffff, far: 0xe6eef9, cloud: 0x8fa9c9, snowTint: 0xffffff, ...PINE, ...ALPS },
  { name: 'Golden Larches', top: 0x3a6cc8, mid: 0xa9c4e6, horizon: 0xffd6a6, fog: 0xf2e0cc, fogNear: 115, fogFar: 320, hemiSky: 0xeef0ff, hemiGround: 0x8f93c0, hemiI: 1.25, sun: 0xffe4c2, sunI: 2.7, near: 0xfff4e8, far: 0xf6e2d0, cloud: 0xd99a6a, snowTint: 0xfffaf4,
    cones: [0xc2681f, 0xd98a2b, 0xe9a93c], cap: 0xfff3e2, trunk: 0x4e2f1d, rock: 0xa07a62, rockD: 0x86624f, snow: 0xfff2e2, snowB: 0xf1d9c2, snowShift: 0.16 },
  { name: 'Glacier', top: 0x1d78b4, mid: 0x7fd6e8, horizon: 0xdaf7f8, fog: 0xd0eef3, fogNear: 115, fogFar: 320, hemiSky: 0xdcf6ff, hemiGround: 0x78aac6, hemiI: 1.35, sun: 0xf0fbff, sunI: 2.5, near: 0xffffff, far: 0xe2f4fa, cloud: 0x8cc3d6, snowTint: 0xe9f7ff,
    cones: [0x2b6a80, 0x3a8399, 0x56a3b6], cap: 0xf0fbff, trunk: 0x4b4e5c, rock: 0x5a7c9e, rockD: 0x48698b, snow: 0xf2fbff, snowB: 0xbfe6f4, snowShift: -0.14 },
  { name: 'Alpenglow', top: 0x4a56b0, mid: 0xc1a7dc, horizon: 0xffcfc0, fog: 0xecdbe6, fogNear: 110, fogFar: 310, hemiSky: 0xece6fa, hemiGround: 0x8584c0, hemiI: 1.25, sun: 0xffdcd6, sunI: 2.55, near: 0xffeef4, far: 0xecd6e6, cloud: 0xc98aa8, snowTint: 0xfff8fa,
    cones: [0x1a5a4c, 0x1f6b59, 0x267a66], cap: 0xfff0f5, trunk: 0x5a3a35, rock: 0x6f5f8e, rockD: 0x5b4c79, snow: 0xfff0f6, snowB: 0xefd3e4, snowShift: 0.06 },
  { name: 'Powder Day', top: 0x86a2c8, mid: 0xbccee3, horizon: 0xe6edf5, fog: 0xdce5ef, fogNear: 90, fogFar: 270, hemiSky: 0xf2f6ff, hemiGround: 0xa3b1c9, hemiI: 1.75, sun: 0xf4f7ff, sunI: 1.7, near: 0xeef3fa, far: 0xdfe8f2, cloud: 0xb8c6d8, snowTint: 0xffffff,
    cones: [0x2d5f55, 0x33705f, 0x3b7f6a], cap: 0xffffff, trunk: 0x5d4636, rock: 0x8c98aa, rockD: 0x7a8698, snow: 0xfbfdff, snowB: 0xe4ebf3, snowShift: -0.2, snowfall: true },
];

/**
 * Ring aus Bergen um den Ursprung: Gipfel mit Graten, Fels unten, Schnee oben.
 * Der Fuß liegt näher als der Gipfel, so zeigen die Flanken zum Betrachter und fangen Licht.
 */
function ridgeRing(rand: () => number, R: number, hMin: number, hMax: number, snowLine: number) {
  const SEG = 150, ROWS = 6, base = -70;
  const peaks: { a: number; h: number; w: number }[] = [];
  const n = 11 + Math.floor(rand() * 5);
  for (let i = 0; i < n; i++) peaks.push({ a: (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.35, h: hMin + rand() * (hMax - hMin), w: 0.18 + rand() * 0.22 });
  const height = (a: number) => {
    let h = hMin * 0.45;
    for (const p of peaks) {
      let d = Math.abs(a - p.a) % (Math.PI * 2);
      if (d > Math.PI) d = Math.PI * 2 - d;
      const k = 1 - d / p.w;
      if (k > 0) h = Math.max(h, p.h * Math.pow(k, 1.25));
    }
    return h + Math.sin(a * 23) * 6 + Math.sin(a * 57 + 1.3) * 3;
  };
  const pts: THREE.Vector3[] = [];
  const tops: number[] = [];
  for (let i = 0; i <= SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    const H = height(a);
    tops.push(H);
    for (let j = 0; j <= ROWS; j++) {
      const f = j / ROWS;
      const jit = j === 0 || j === ROWS || i === SEG ? 0 : (rand() - 0.5) * 0.09;
      const r = R + f * H * 0.55 + (j > 0 && j < ROWS && i < SEG ? (rand() - 0.5) * 26 : 0);
      const y = base + (H - base) * Math.min(1, f + jit);
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
  }
  // Naht schließen
  for (let j = 0; j <= ROWS; j++) pts[SEG * (ROWS + 1) + j].copy(pts[j]);
  const pos: number[] = [], info: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, H: number, k: number) => {
    pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z);
    info.push((a.y + b.y + c.y) / 3, H, k);
  };
  for (let i = 0; i < SEG; i++) {
    for (let j = 0; j < ROWS; j++) {
      const a = pts[i * (ROWS + 1) + j], b = pts[i * (ROWS + 1) + j + 1];
      const c = pts[(i + 1) * (ROWS + 1) + j], d = pts[(i + 1) * (ROWS + 1) + j + 1];
      const H = (tops[i] + tops[i + 1]) / 2;
      tri(a, b, c, H, i * 7 + j);
      tri(b, d, c, H, i * 7 + j + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new Float32Array(pos.length);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const rock = new THREE.Color(), rockD = new THREE.Color(), snow = new THREE.Color(), snowB = new THREE.Color();
  /** Fels- und Schneefarben neu setzen, Schneegrenze verschieben */
  const recolor = (p: Palette) => {
    rock.setHex(p.rock); rockD.setHex(p.rockD); snow.setHex(p.snow); snowB.setHex(p.snowB);
    for (let t = 0; t < info.length / 3; t++) {
      const cy = info[t * 3], H = info[t * 3 + 1], k = info[t * 3 + 2];
      const line = base + (H - base) * Math.min(0.95, snowLine + p.snowShift) + Math.sin(k * 1.7) * 9 + Math.sin(k * 0.37) * 7;
      const cc = cy > line ? (k % 3 === 0 ? snowB : snow) : k % 2 ? rock : rockD;
      for (let q = 0; q < 3; q++) cc.toArray(col, t * 9 + q * 3);
    }
    g.attributes.color.needsUpdate = true;
  };
  recolor(PALETTES[0]);
  return { g, recolor };
}

export function buildSky(scene: THREE.Scene): Sky {
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x2f86e8) },
        uMid: { value: new THREE.Color(0x8ccbff) },
        uHorizon: { value: new THREE.Color(0xe3f3ff) },
        uSun: { value: SUN_DIR },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * p;
          gl_Position.z = gl_Position.w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uMid, uHorizon, uSun;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.18, h));
          col = mix(col, uTop, smoothstep(0.18, 0.75, h));
          float s = max(dot(normalize(vDir), uSun), 0.0);
          col += vec3(1.0, 0.93, 0.8) * (pow(s, 12.0) * 0.25 + pow(s, 220.0) * 0.6 + smoothstep(0.9993, 0.9997, s) * 1.2);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);

  // Gebirgsketten als Ringe um die Strecke: nah und kräftig, fern und blass
  const rand = rng(77);
  // Eigenleuchten in Himmelsfarbe hellt die Schattenseiten auf: wirkt wie Dunst über der Entfernung
  const nearR = ridgeRing(rand, 470, 55, 140, 0.62), farRR = ridgeRing(rand, 680, 120, 260, 0.56);
  const near = new THREE.Mesh(nearR.g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissiveIntensity: 0.22 }));
  const farR = new THREE.Mesh(farRR.g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissiveIntensity: 0.42 }));
  farR.rotation.y = 1.3;
  const far = new THREE.Group();
  scene.add(far);
  far.add(farR, near);

  // Wolken
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, fog: false, emissive: 0x8fa9c9, emissiveIntensity: 0.6 });
  const uni = (dome.material as THREE.ShaderMaterial).uniforms;
  for (let i = 0; i < 16; i++) {
    const parts: THREE.BufferGeometry[] = [];
    const n = 4 + Math.floor(rand() * 4);
    for (let k = 0; k < n; k++) {
      const s = 10 + rand() * 12;
      const g = new THREE.IcosahedronGeometry(s, 1);
      g.scale(1.45, 0.55, 1);
      g.translate((k - n / 2) * 14 + rand() * 6, rand() * 5, rand() * 10 - 5);
      parts.push(g);
    }
    const cloud = new THREE.Mesh(mergeGeometries(parts)!, cloudMat);
    const ang = rand() * Math.PI * 2;
    // weit draußen und tief am Horizont: Wolken hängen über den Gipfeln, nicht über dem Kopf
    const d = 340 + rand() * 260;
    cloud.position.set(Math.cos(ang) * d, 85 + rand() * 60, Math.sin(ang) * d);
    cloud.rotation.y = rand() * Math.PI;
    cloud.userData.speed = 1 + rand() * 2;
    cloudGroup.add(cloud);
  }
  far.add(cloudGroup);

  // Schneefall: Flocken liegen fest in der Welt und werden im Shader um die Kamera gekachelt
  const N = 2200, seeds = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) seeds[i] = rand();
  const fallGeo = new THREE.BufferGeometry();
  fallGeo.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  const fallMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uPx: { value: Math.min(2, window.devicePixelRatio || 1) } },
    vertexShader: /* glsl */ `
      uniform vec3 uCam; uniform float uTime, uPx;
      varying float vA;
      void main() {
        vec3 box = vec3(70.0, 36.0, 70.0);
        vec3 p = position * box;
        p.y -= uTime * (2.2 + position.x * 1.4);
        p.x += sin(uTime * 0.8 + position.z * 30.0) * 1.2;
        vec3 rel = mod(p - uCam, box) - box * 0.5;
        vec4 mv = viewMatrix * vec4(uCam + rel, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        gl_PointSize = clamp(8.0 * uPx * 10.0 / max(d, 1.0), 1.0, 9.0 * uPx);
        vA = (1.0 - smoothstep(22.0, 34.0, d)) * smoothstep(0.8, 2.5, d);
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(1.0, 1.0, 1.0, vA * 0.85 * (1.0 - smoothstep(0.25, 0.5, r)));
      }`,
  });
  const fall = new THREE.Points(fallGeo, fallMat);
  fall.frustumCulled = false;
  fall.visible = false;
  scene.add(fall);
  let time = 0;

  return {
    setPalette(p) {
      fall.visible = !!p.snowfall;
      uni.uTop.value.setHex(p.top);
      uni.uMid.value.setHex(p.mid);
      uni.uHorizon.value.setHex(p.horizon);
      near.material.color.setHex(p.near);
      farR.material.color.setHex(p.far);
      near.material.emissive.setHex(p.horizon);
      farR.material.emissive.setHex(p.horizon);
      cloudMat.emissive.setHex(p.cloud);
      nearR.recolor(p);
      farRR.recolor(p);
    },
    update(dt, camPos) {
      dome.position.copy(camPos);
      time += dt;
      fallMat.uniforms.uTime.value = time;
      fallMat.uniforms.uCam.value.copy(camPos);
      // Berge und Wolken wandern mit, die Strecke ist endlos
      far.position.set(camPos.x, camPos.y - 40, camPos.z);
      for (const c of cloudGroup.children) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 600) c.position.x = -600;
      }
    },
  };
}
