// The Wi-Fi world: two painted sets. The little bathroom at BATH is a three-walled box open toward the lens;
// the street at HOME holds Budi's flat-roofed house, the neighbours, the washing line, the pole transformer and —
// as the story escalates — the mirror, the acoustic foam, the concrete dome, the floodlight towers, the giant bill,
// the SELAMAT billboard, the mini reactor and the tiny closet diorama. Post chain lives in Wifi.tsx.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, Strand, boxGeo, V, lam, house, prop, kitClone, Kit } from "../bridge/build";
import { beamHD, ctex, cloudHD, cobbleHD, grassHD, stoneHD } from "../bridge/paint";
import { bathWallHD, bathFloorHD, stuccoHD, concreteHD, billHD, signHD, selamatHD, glassHD, glowTex, smokeTex, foamHD, tiled } from "./paint";
import { twoTone, untone, TONE, CHAR } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx, CamInfo, FxPlace } from "../bridge/cast";
import { stage } from "./cast";
import { BATH, HOME, FPS, BEATS, camShake, lookFor, focusAt, clamp01, glide, smooth, Look } from "./story";
import { LIGHTS_ALL, LOOK_ALL } from "./looks";

// ---------------- assets ----------------
const KITS: [string, string][] = [
  ["toilet", "furniture-kit"], ["bathroomSink", "furniture-kit"], ["bathroomCabinet", "furniture-kit"],
  ["bathroomMirror", "furniture-kit"], ["doorway", "furniture-kit"], ["plantSmall1", "furniture-kit"],
  ["lampSquareCeiling", "furniture-kit"],
  ["tree_oak", "nature-kit"], ["tree_default", "nature-kit"], ["plant_bush", "nature-kit"], ["grass_large", "nature-kit"],
  ["electricity-pole-single", "city-kit-roads"], ["light-square", "city-kit-roads"],
];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KITS.map(([n, dir]) =>
      loader.loadAsync(staticFile(`kenney/${dir}/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

// ---------------- small helpers ----------------
type Mats = Record<string, THREE.Material>;
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const bx = (b: Batch, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
const wallQuad = (b: Batch, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z: number, u = 1, v = 1) =>
  b.add(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(
    [x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z], 3))
    .setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
    .setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2)), m);
const sideQuad = (b: Batch, m: THREE.Material, x: number, z0: number, z1: number, y0: number, y1: number, dir: number, u = 1, v = 1) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x, y0, z0, x, y0, z1, x, y1, z1, x, y0, z0, x, y1, z1, x, y1, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([dir, 0, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  b.add(g, m);
};
const cylBetween = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, mat: THREE.Material, seg = 10) => {
  const d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
  g.translate(0, len / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.position.copy(a);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const glowSprite = (tex: THREE.Texture, color: THREE.ColorRepresentation, size: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size); s.layers.set(NOINK); s.frustumCulled = false;
  return s;
};
const smokeSprite = (tex: THREE.Texture, color = "#dfe2ea") => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: 0.5, depthWrite: false }));
  s.layers.set(NOINK); s.frustumCulled = false;
  return s;
};
const clothGeo = (w: number, h: number) => {
  const g = new THREE.PlaneGeometry(w, h, 8, 8), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getX(i) * 14) + 0.028 * Math.sin(p.getY(i) * 11));
  g.computeVertexNormals();
  return g;
};
const discTex = () => ctex("wifiSunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 56, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("wifiSunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const SUN = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3();
const light2D = (cam: CamInfo, mirror = false) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? Math.round(v * 90) / 90 : v));

export class World {
  root = new THREE.Group();
  private street = new THREE.Group();
  private bath = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunDir = new THREE.Vector3(0.5, 0.8, -0.3).normalize();
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Partial<Record<Look, THREE.Texture[]>> = {};
  private M: Mats = {};
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  // dynamic dressing
  private mirror = new THREE.Group();
  private sign = new THREE.Group();
  private foam = new THREE.Group();
  private windows = new THREE.Group();
  private wash = new THREE.Group();
  private dome = new THREE.Group();
  private farDome = new THREE.Group();
  private towerG: THREE.Group[] = []; private beamMat: THREE.MeshBasicMaterial;
  private transformer = new THREE.Group();
  private bill = new THREE.Group();
  private billboard = new THREE.Group();
  private reactor = new THREE.Group();
  private dish = new THREE.Group();
  private closet = new THREE.Group();
  private cable: Strand; private cablePts: THREE.Vector3[];
  private transformerSmoke: THREE.Sprite[] = [];
  private reactorSteam: { s: THREE.Sprite; k: number }[] = [];
  private bathGlow: THREE.Sprite;
  private closetGlow: THREE.Sprite;
  private lampGlows: THREE.Sprite[] = [];

  constructor(kit: Kit) {
    const R = this.root;
    R.add(this.street, this.bath);
    this.street.visible = false; this.bath.visible = false;

    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.2, 2.2), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.9);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024);
    R.add(this.hemi, this.sun, this.sun.target);
    const cloudLooks: Look[] = ["day", "golden", "dusk", "night"];
    for (const l of cloudLooks) this.cloudMaps[l] = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK_ALL[l].cloud));
    for (let i = 0; i < 8; i++) {
      const a = -2.7 + i * 0.67, d = 430 + (i % 3) * 30;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day![i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      const w = 150 + (i % 4) * 34;
      m.position.set(Math.cos(a) * d, 95 + (i % 4) * 34, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK); m.visible = false;
      this.clouds.push(m); R.add(m);
    }

    this.makeMats();
    this.buildBath(kit);
    this.buildStreet(kit);

    // ---- the lamp/steam sprites that animate ----
    this.bathGlow = glowSprite(glowTex(), "#ffe4b0", 1.1); this.bathGlow.position.set(BATH.x, 2.18, BATH.z - 0.25); this.bath.add(this.bathGlow);
    this.closetGlow = glowSprite(glowTex(), "#ffdca8", 0.45); this.closetGlow.position.set(1.6, 0.8, -2.0); this.closet.add(this.closetGlow);
    for (const [x, y, z, s] of [[-6.8, 8.6, -18.0, 2.3], [6.8, 8.6, -18.0, 2.3], [-9.5, 8.6, -4.6, 1.8], [9.5, 8.6, -4.6, 1.8]] as const) {
      const g = glowSprite(glowTex(), "#fff8e0", s * 2.4); g.position.set(x, y, z); this.street.add(g); this.lampGlows.push(g);
    }
    this.beamMat = new THREE.MeshBasicMaterial({ color: "#fff7d8", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.buildTowers();

    this.cable = new Strand(8, 0.05, 0.05, this.M.orange, 1);
    this.cablePts = [
      V(BATH.x + 1.02, 1.06, BATH.z - 1.15), V(BATH.x + 1.22, 0.55, BATH.z - 1.18), V(BATH.x + 1.22, 0.035, BATH.z - 0.9),
      V(BATH.x + 0.7, 0.03, BATH.z - 0.35), V(BATH.x + 0.1, 0.03, BATH.z + 0.15), V(BATH.x - 0.35, 0.03, BATH.z - 0.5),
      V(BATH.x - 0.55, 0.3, BATH.z - 0.95), V(BATH.x - 0.5, 0.62, BATH.z - 1.05),
    ];
    this.cable.set(this.cablePts); this.bath.add(this.cable.mesh);
    this.buildBathCableDressing();
  }

  // ---------------- materials ----------------
  private makeMats() {
    const M = this.M;
    const L = (k: string, mk: () => THREE.MeshLambertMaterialParameters) => { M[k] = lam("wifi_" + k, mk); };
    L("grass", () => ({ map: grassHD() }));
    L("road", () => ({ map: cobbleHD() }));
    L("walk", () => ({ map: stoneHD("wifiWalk", ["#c9c3b8", "#ded8cb", "#bdb6a9", "#d3ccc0"], "#988f82") }));
    L("stucco", () => ({ map: stuccoHD() }));
    L("bathWall", () => ({ map: bathWallHD() }));
    L("bathFloor", () => ({ map: bathFloorHD() }));
    L("concrete", () => ({ map: concreteHD() }));
    L("wood", () => ({ map: beamHD() }));
    M.bill = new THREE.MeshBasicMaterial({ map: billHD(), side: THREE.DoubleSide });
    L("foam", () => ({ map: foamHD(), side: THREE.DoubleSide }));
    L("trim", () => ({ color: "#efe4cc" }));
    L("white", () => ({ color: "#f2ede2" }));
    L("orange", () => ({ color: "#e8752a" }));
    L("dark", () => ({ color: "#161a26" }));
    L("clothW", () => ({ color: "#eeece2", side: THREE.DoubleSide }));
    L("clothR", () => ({ color: "#c9605c", side: THREE.DoubleSide }));
    L("clothB", () => ({ color: "#6c93bd", side: THREE.DoubleSide }));
    L("roof", () => ({ color: "#7f8286" }));
    L("green", () => ({ color: "#3dbb63" }));
    M.metal = twoTone(new THREE.MeshPhongMaterial({ color: "#5b616b", specular: "#b9bec7", shininess: 55 }), 0.15);
    M.steel = twoTone(new THREE.MeshPhongMaterial({ color: "#8d939c", specular: "#d8dde4", shininess: 45 }), 0.15);
    M.glass = twoTone(new THREE.MeshPhongMaterial({ map: glassHD(), specular: "#ffffff", shininess: 110, side: THREE.DoubleSide }), 0.08);
    M.sign = new THREE.MeshBasicMaterial({ map: signHD() });
    M.selamat = new THREE.MeshBasicMaterial({ map: selamatHD() });
    M.lampBody = lam("wifi_lampBody", () => ({ color: "#3d424c" }));
    M.lampFace = new THREE.MeshBasicMaterial({ color: "#fffbe6" });
    M.greenLight = new THREE.MeshBasicMaterial({ color: "#82ff9c" });
  }

  // ---------------- bathroom ----------------
  private buildBath(kit: Kit) {
    const g = this.bath, b = new Batch(), M = this.M, B = BATH;
    const X0 = B.x - 1.45, X1 = B.x + 1.45, Z0 = B.z - 1.45, Z1 = B.z + 1.45, H = 2.52;
    bx(b, M.bathFloor, B.x - 1.45, B.x + 1.45, -0.1, 0.02, Z0, Z1, 1.2);          // floor
    bx(b, M.bathWall, B.x - 1.45, B.x + 1.45, 0, H, Z0, Z0 + 0.12, 1.2);         // back wall
    bx(b, M.bathWall, X0, X0 + 0.12, 0, H, Z0, Z1, 1.2);                          // left wall
    bx(b, M.bathWall, X1 - 0.12, X1, 0, H, Z0, Z1, 1.2);                          // right wall
    bx(b, M.bathWall, X0, X1, H, H + 0.14, Z0, Z1, 1.2);                          // ceiling (no shadow: bath batch never casts)
    // open front: jambs and lintel, a plain door frame the camera looks through
    bx(b, M.trim, X0, X0 + 0.16, 0, H, Z1 - 0.14, Z1, 0);
    bx(b, M.trim, X1 - 0.16, X1, 0, H, Z1 - 0.14, Z1, 0);
    bx(b, M.trim, X0, X1, 2.12, H, Z1 - 0.14, Z1, 0);
    bx(b, M.trim, X0, X1, 0, 0.1, Z1 - 0.16, Z1, 0);                              // threshold
    // little details: skirting, a dark soap shelf, a bath mat
    bx(b, M.trim, X0 + 0.12, X1 - 0.12, 0.02, 0.12, Z0 + 0.12, Z0 + 0.16, 0);
    bx(b, M.steel, B.x + 0.55, B.x + 1.32, 0.92, 0.96, Z0 + 0.12, Z0 + 0.36, 0);
    bx(b, M.white, B.x - 0.9, B.x + 0.1, 0.022, 0.032, B.z - 0.55, B.z + 0.3, 0);
    b.build(g, false);

    // fixtures from the Kenney furniture kit
    const add = (name: string, h: number, x: number, y: number, z: number, yaw = 0) => {
      const o = kitClone(kit, name, h); if (!o) return;
      o.position.set(x, y, z); o.rotation.y = yaw; g.add(o);
    };
    add("toilet", 0.68, B.x - 0.5, 0.02, B.z - 1.12, Math.PI);
    add("bathroomCabinet", 0.72, B.x + 0.85, 0.02, B.z - 1.28, 0);
    add("bathroomSink", 0.24, B.x + 0.85, 0.74, B.z - 1.25, 0);
    add("bathroomMirror", 0.62, B.x + 0.85, 1.55, B.z - 1.38, 0);
    add("plantSmall1", 0.55, B.x - 1.18, 0.02, B.z - 1.2, 0.4);
    add("lampSquareCeiling", 0.16, B.x, 2.4, B.z - 0.3, 0);

    // router on its little shelf (the LED is drawn by cast.ts)
    bx(b, M.wood, B.x + 0.62, B.x + 1.3, 0.98, 1.02, B.z - 1.3, B.z - 0.92, 0);
    bx(b, M.dark, B.x + 0.82, B.x + 1.08, 1.02, 1.12, B.z - 1.2, B.z - 1.02, 0);
    bx(b, M.steel, B.x + 0.8, B.x + 0.83, 1.12, 1.32, B.z - 1.09, B.z - 1.06, 0);
    bx(b, M.steel, B.x + 1.07, B.x + 1.1, 1.12, 1.3, B.z - 1.18, B.z - 1.15, 0);
    // towel rail + towel
    bx(b, M.steel, B.x + 0.2, B.x + 1.0, 1.46, 1.49, Z0 + 0.13, Z0 + 0.17, 0);
    wallQuad(b, M.white, B.x + 0.28, B.x + 0.92, 1.1, 1.45, Z0 + 0.17, 1, 1);
  }

  private buildBathCableDressing() {
    // the orange cable climbs into the toilet: a painted clip keeps it against the wall in 16
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.06), this.M.orange);
    clip.position.set(BATH.x - 0.5, 0.44, BATH.z - 1.05); this.bath.add(clip);
  }

  // ---------------- street ----------------
  private buildStreet(kit: Kit) {
    const g = this.street, b = new Batch(), M = this.M, H0 = HOME;

    // ground, road, sidewalks
    b.add(quadUp(-140, 140, -140, 140, 28, 28), M.grass);
    bx(b, M.road, -46, 46, 0, 0.02, -2.55, 11.6, 4);
    bx(b, M.walk, -46, 46, 0, 0.14, -3.35, -2.55, 1.2);
    bx(b, M.walk, -46, 46, 0, 0.14, 11.6, 12.4, 1.2);
    bx(b, M.walk, -7.0, -6.4, 0, 0.14, -5.5, -2.55, 1.2);
    bx(b, M.walk, 6.4, 7.0, 0, 0.14, -5.5, -2.55, 1.2);

    // ---- Budi's house: flat roof, wall with the hole, two windows, a door ----
    const X0 = -6, X1 = 6, ZF = H0.z, ZB = H0.z - 4.6, H = 5.0;
    const hx0 = -2.05, hx1 = -0.75, hy0 = 0.8, hy1 = 2.2;
    bx(b, M.stucco, X0, hx0, 0, H, ZF - 0.28, ZF, 2.4);
    bx(b, M.stucco, hx1, X1, 0, H, ZF - 0.28, ZF, 2.4);
    bx(b, M.stucco, hx0, hx1, hy1, H, ZF - 0.28, ZF, 2.4);
    bx(b, M.stucco, hx0, hx1, 0, hy0, ZF - 0.28, ZF, 2.4);
    bx(b, M.dark, hx0 + 0.02, hx1 - 0.02, hy0, hy1, ZB + 0.4, ZF - 0.3, 0);                 // the dark inside of the hole
    bx(b, M.dark, hx0, hx1, hy0, hy0 + 0.04, ZF - 0.3, ZF, 0);
    // side/back walls, plinth, cornice
    bx(b, M.stucco, X0, X0 + 0.28, 0, H, ZB, ZF, 2.4);
    bx(b, M.stucco, X1 - 0.28, X1, 0, H, ZB, ZF, 2.4);
    bx(b, M.stucco, X0, X1, 0, H, ZB, ZB + 0.28, 2.4);
    bx(b, M.walk, X0 - 0.08, X1 + 0.08, 0, 0.45, ZF - 0.36, ZF + 0.06, 1.2);
    bx(b, M.trim, X0 - 0.1, X1 + 0.1, 4.55, 4.8, ZF - 0.4, ZF + 0.1, 0);
    bx(b, M.trim, X0 - 0.1, X1 + 0.1, 4.55, 4.8, ZB - 0.1, ZB + 0.2, 0);
    for (const s of [-1, 1]) bx(b, M.trim, s < 0 ? X0 - 0.1 : X1 - 0.1, s < 0 ? X0 + 0.2 : X1 + 0.1, 4.55, 4.8, ZB, ZF, 0);
    // flat roof + low parapet (Budi stands on it in 18-19)
    bx(b, M.roof, X0 - 0.2, X1 + 0.2, H - 0.2, H + 0.02, ZB - 0.2, ZF + 0.2, 3);
    bx(b, M.stucco, X0 - 0.2, X1 + 0.2, H + 0.02, H + 0.32, ZF - 0.1, ZF + 0.2, 2.4);
    for (const s of [-1, 1]) bx(b, M.stucco, s < 0 ? X0 - 0.2 : X1 - 0.2, s < 0 ? X0 + 0.1 : X1 + 0.2, H + 0.02, H + 0.32, ZB - 0.2, ZF, 2.4);
    bx(b, M.stucco, X0 - 0.2, X1 + 0.2, H + 0.02, H + 0.32, ZB - 0.2, ZB + 0.1, 2.4);
    // chimney/vent pipe
    bx(b, M.roof, 4.6, 5.1, H + 0.02, H + 0.9, ZB + 0.8, ZB + 1.3, 0);
    // window frames at x -2.9 and 3.0 (the panes are a toggleable group: the frogs break them in 13)
    const win = (x: number) => {
      const y = 2.05, w = 1.16, h = 1.4, z = ZF - 0.03;
      bx(b, M.trim, x - w / 2 - 0.08, x + w / 2 + 0.08, y - h / 2 - 0.08, y - h / 2 + 0.02, z - 0.03, z + 0.12, 0);
      bx(b, M.trim, x - w / 2 - 0.08, x + w / 2 + 0.08, y + h / 2 - 0.02, y + h / 2 + 0.08, z - 0.03, z + 0.12, 0);
      bx(b, M.trim, x - w / 2 - 0.08, x - w / 2 + 0.02, y - h / 2, y + h / 2, z - 0.03, z + 0.12, 0);
      bx(b, M.trim, x + w / 2 - 0.02, x + w / 2 + 0.08, y - h / 2, y + h / 2, z - 0.03, z + 0.12, 0);
      bx(b, M.trim, x - w / 2, x + w / 2, y - 0.035, y + 0.035, z, z + 0.07, 0);
      bx(b, M.trim, x - 0.035, x + 0.035, y - h / 2, y + h / 2, z, z + 0.07, 0);
      bx(b, M.walk, x - w / 2 - 0.14, x + w / 2 + 0.14, y - h / 2 - 0.18, y - h / 2 - 0.06, z - 0.03, z + 0.18, 0);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.glass);
      pane.position.set(x, y, ZF + 0.012); this.windows.add(pane);
    };
    win(-2.9); win(3.0);
    // front door
    bx(b, M.wood, 4.1, 5.05, 0.02, 2.22, ZF - 0.08, ZF - 0.02, 1);
    bx(b, M.trim, 4.04, 5.11, 2.22, 2.42, ZF - 0.1, ZF + 0.1, 0);
    bx(b, M.trim, 4.0, 4.08, 0.02, 2.22, ZF - 0.1, ZF + 0.08, 0);
    bx(b, M.trim, 5.07, 5.15, 0.02, 2.22, ZF - 0.1, ZF + 0.08, 0);
    bx(b, M.walk, 3.95, 5.2, 0, 0.16, ZF, ZF + 0.45, 1.2);

    // neighbours (painted kit facades) with their fronts on the same street line
    house(b, -12.6, ZF - 4.0, 0, 9.2, 8, 5.2, 1, 0);
    house(b, 12.6, ZF - 4.0, 0, 9.2, 8, 4.7, 0, 0);
    house(b, -24.5, ZF - 4.2, 0, 10, 8.4, 6.4, 5, 0);
    house(b, 24.5, ZF - 4.2, 0, 10, 8.4, 5.8, 3, 0);
    // a distant row for the high dome shot
    for (const [cx, si, hh] of [[-25, 2, 6.0], [-14, 6, 5.4], [14, 4, 5.8], [25, 7, 6.2]] as const)
      house(b, cx, -27, 0, 9, 8, hh, si, 0);
    // low garden walls framing the neighbours' yards
    for (const [x0, x1] of [[-17.4, -6.5], [6.5, 17.4]] as const) bx(b, M.walk, x0, x1, 0, 0.72, -3.55, -3.3, 1.2);

    // street furniture: poles, lamps, trees, bushes
    prop(b, kit, "electricity-pole-single", -4.4, 0, -1.8, 7.4);
    prop(b, kit, "light-square", -7.4, 0, 4.2, 3.4);
    prop(b, kit, "light-square", 12.8, 0, 6.0, 3.4);
    prop(b, kit, "tree_oak", -19.5, 0, 7.0, 9.2, 0.4);
    prop(b, kit, "tree_default", 19.0, 0, -1.0, 8.6, 1.7);
    prop(b, kit, "tree_oak", 26.5, 0, 9.5, 10.2, 2.4);
    prop(b, kit, "tree_default", -27.0, 0, -14.0, 9.6, 0.9);
    prop(b, kit, "tree_oak", 9.5, 0, -19.0, 10.4, 0.2);
    prop(b, kit, "plant_bush", -6.7, 0, -3.0, 1.1);
    prop(b, kit, "plant_bush", 6.7, 0, -3.05, 1.2);
    prop(b, kit, "grass_large", -8.5, 0, -2.9, 0.35);
    prop(b, kit, "grass_large", 8.6, 0, -3.0, 0.32);

    // washing line: two poles and a sagging line (the clothes are a card group below)
    const wx0 = 6.3, wx1 = 9.6, wz = 2.6, wy = 1.96;
    for (const x of [wx0, wx1]) {
      bx(b, M.wood, x - 0.05, x + 0.05, 0, 2.28, wz - 0.05, wz + 0.05, 0);
      bx(b, M.wood, x - 0.05, x + 0.05, 2.18, 2.24, wz - 0.24, wz + 0.24, 0);
    }
    b.build(g);
    const line = new Strand(24, 0.03, 0.03, M.steel);
    line.set(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return V(wx0 + (wx1 - wx0) * u, wy - 0.06 * 4 * u * (1 - u), wz); }));
    g.add(line.mesh);

    // static laundry for the early street beats (cast.ts takes over with burning clothes in 6)
    const cloths: [number, THREE.Material][] = [[0, M.clothW], [1, M.clothR], [2, M.clothB], [3, M.clothW], [4, M.clothR]];
    for (const [i, m] of cloths) {
      const c = new THREE.Mesh(clothGeo(0.55, 0.66), m);
      c.position.set(6.6 + i * 0.45, 1.58, wz); this.wash.add(c);
    }
    this.wash.visible = false; g.add(this.wash);

    // next door's electricity pole + transformer (transformer detail is its own group)
    bx(b, M.dark, -4.55, -4.25, 0, 0.1, -1.95, -1.65, 0);
    // a lead wire from the pole to the house
    g.add(cylBetween(V(-4.4, 6.55, -1.8), V(-3.2, 5.25, ZF - 0.1), 0.025, 0.025, M.dark, 6));
    g.add(cylBetween(V(-4.4, 6.1, -1.8), V(12.8, 3.4, 6.0), 0.02, 0.02, M.dark, 5));

    // transformer
    const tr = this.transformer;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 16), M.steel);
    tank.position.set(-4.4, 5.55, -1.8); tr.add(tank);
    for (let i = 0; i < 5; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.06), M.steel);
      fin.position.set(-4.4, 5.15 + i * 0.22, -1.47); tr.add(fin);
    }
    for (const dx of [-0.18, 0.18]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 8), M.white);
      ins.position.set(-4.4 + dx, 6.28, -1.8); tr.add(ins);
    }
    tr.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.add(tr);

    // the one-way mirror over the hole (mounted in 5), its sign, the acoustic foam (14), windows
    this.buildMirror(g, b);
    this.buildSign(g);
    this.buildFoam(g);
    g.add(this.windows);
    this.buildDome(g);
    this.buildBillAndBoard(g);
    this.buildReactor(g);
    this.buildCloset(g, kit);
    this.buildDish(g);
    this.buildTransformerSmoke(g);
  }

  private buildMirror(g: THREE.Group, b: Batch) {
    const M = this.M, z = HOME.z + 0.08;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), M.glass);
    board.position.set(-1.2, 0, 0); this.mirror.add(board);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.72, 1.92, 0.08), M.dark);
    back.position.set(-1.2, 0, -0.05); this.mirror.add(back);
    for (const [x0, x1, y0, y1] of [[-2.55, -2.45, -0.95, 0.95], [0.05, 0.15, -0.95, 0.95], [-2.55, 0.15, 0.86, 0.95], [-2.55, 0.15, -0.95, -0.86]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.12), M.metal);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.02); this.mirror.add(m);
    }
    this.mirror.position.set(0, 1.35, z);
    this.mirror.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } });
    g.add(this.mirror);
  }

  private buildSign(g: THREE.Group) {
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.05), this.M.metal);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.281), this.M.sign);
    face.position.z = 0.031;
    this.sign.add(back, face);
    for (const dx of [-0.32, 0.32]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8), this.M.dark);
      screw.rotation.x = Math.PI / 2; screw.position.set(dx, 0.12, 0.036); this.sign.add(screw);
    }
    this.sign.position.set(0.72, 1.9, HOME.z + 0.12);
    g.add(this.sign);
  }

  private buildFoam(g: THREE.Group) {
    // front of Budi's house and the two neighbours, plus the visible side wall
    const b = new Batch();
    for (const [x0, x1] of [[-5.95, 5.95], [-17.1, -8.1], [8.1, 17.1]] as const)
      wallQuad(b, this.M.foam, x0, x1, 0.12, 4.75, HOME.z + 0.16, (x1 - x0) / 1.15, 4.05);
    sideQuad(b, this.M.foam, -5.98, HOME.z - 4.4, HOME.z + 0.1, 0.12, 4.75, -1, 3.9, 4.05);
    b.build(this.foam, false);
    g.add(this.foam);
  }

  private buildDome(g: THREE.Group) {
    const geo = new THREE.SphereGeometry(21, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(geo, this.M.concrete);
    dome.receiveShadow = true; dome.castShadow = false;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(20.8, 64, 30, 0.2, Math.PI * 1.8, 0.1, Math.PI / 2), this.M.concrete);
    inner.material = this.M.concrete; inner.receiveShadow = true; inner.castShadow = false;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(21, 21.4, 0.7, 72, 1, true), this.M.concrete);
    base.position.y = 0.35; base.castShadow = false; base.receiveShadow = true;
    this.dome.add(dome, base);
    g.add(this.dome);
    // the far silhouette that still looms over the block at night
    const far = new THREE.Mesh(new THREE.SphereGeometry(64, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), this.M.concrete);
    far.position.set(-72, 0, -148); far.castShadow = false; far.receiveShadow = false;
    this.farDome.add(far); g.add(this.farDome);
    this.dome.visible = false; this.farDome.visible = false;
  }

  private buildTowers() {
    const targets: [number, number][] = [[-6.8, -18.0], [6.8, -18.0], [-9.5, -4.6], [9.5, -4.6]];
    for (const [x, z] of targets) {
      const t = new THREE.Group(); t.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 8.2, 10), this.M.metal);
      pole.position.y = 4.1; pole.castShadow = true; t.add(pole);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.8), this.M.concrete);
      base.position.y = 0.15; base.castShadow = true; t.add(base);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 0.34), this.M.metal);
      bar.position.y = 8.3; bar.castShadow = true; t.add(bar);
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 0.44), this.M.lampBody);
      head.position.y = 8.45; head.castShadow = true; t.add(head);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), this.M.lampFace);
      face.position.set(0, 8.45, 0.23); t.add(face);
      for (let k = 0; k < 4; k++) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.2), this.M.lampFace);
        lamp.position.set((k - 1.5) * 0.58, 8.15, 0.27); t.add(lamp);
      }
      // the beam down toward the middle of the street (local coordinates keep it with the tower's grow)
      const tx = -x * 0.72, tz = -z * 0.75;
      const beam = cylBetween(V(0, 8.2, 0.2), V(tx, 0.05, tz), 0.2, 1.0, this.beamMat, 18);
      beam.frustumCulled = false; beam.renderOrder = 2; beam.layers.set(NOINK); t.add(beam);
      t.visible = false; this.towerG.push(t); this.street.add(t);
    }
  }

  private buildBillAndBoard(g: THREE.Group) {
    // the giant electricity bill (19), anchored at the roof so it can shoot up as tall as the house
    const bill = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 7.0), this.M.bill);
    bill.position.set(0, 3.5, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.08, 0.1), this.M.white);
    back.position.set(0, 3.5, -0.07);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), this.M.wood); peg.position.set(0, -0.6, 0);
    this.bill.add(bill, back, peg);
    this.bill.position.set(1.9, 5.0, -9.1); this.bill.visible = false; g.add(this.bill);

    // the sarcastic SELAMAT billboard above the roof (22)
    const face = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.78), this.M.selamat);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(7.7, 3.05, 0.14), this.M.metal);
    frame.position.z = -0.09;
    this.billboard.add(face, frame);
    for (const dx of [-3.25, 3.25]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.7, 8), this.M.metal);
      post.position.set(dx, -1.55, -0.1); this.billboard.add(post);
    }
    this.billboard.position.set(0.6, 9.1, -9.6);
    this.billboard.rotation.x = -0.04;
    this.billboard.visible = false; g.add(this.billboard);
    const gl = glowSprite(glowTex(), "#ffb060", 4.2); gl.position.set(0.6, 9.1, -9.45); gl.visible = false; this.street.add(gl);
    (this.billboard as THREE.Group & { userData: { glow: THREE.Sprite } }).userData = { glow: gl };
  }

  private buildReactor(g: THREE.Group) {
    const r = this.reactor; r.position.set(0, 0, -20);
    // concrete pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(13, 0.16, 10), this.M.walk); pad.position.set(0, 0.08, 0); pad.receiveShadow = true; r.add(pad);
    // cooling tower (hyperboloid-ish stack) and its steam
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.5, 4.6, 24, 1, true), this.M.concrete);
    tower.position.set(2.7, 2.3, 0.4); tower.castShadow = true; tower.receiveShadow = true; r.add(tower);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 8, 28), this.M.concrete);
    rim.rotation.x = Math.PI / 2; rim.position.set(2.7, 4.6, 0.4); r.add(rim);
    // containment: cylinder + dome, green windows and a glowing seam
    const cont = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 2.7, 28), this.M.concrete);
    cont.position.set(-2.4, 1.35, 0); cont.castShadow = true; cont.receiveShadow = true; r.add(cont);
    const top = new THREE.Mesh(new THREE.SphereGeometry(2.15, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), this.M.concrete);
    top.position.set(-2.4, 2.7, 0); top.castShadow = true; r.add(top);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.035, 6, 36), this.M.greenLight);
    seam.rotation.x = Math.PI / 2; seam.position.set(-2.4, 1.5, 0); r.add(seam);
    for (const a of [-0.7, 0.4, 1.5]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.06), this.M.greenLight);
      win.position.set(-2.4 + Math.sin(a) * 2.2, 1.9, Math.cos(a) * 2.2); win.rotation.y = a; r.add(win);
    }
    // tanks and pipes
    for (const [x, z, h] of [[-4.6, -2.0, 2.4], [4.7, -2.4, 2.0], [4.2, -1.9, 1.6]] as const) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, h, 16), this.M.steel);
      tank.position.set(x, h / 2 + 0.16, z); tank.castShadow = true; r.add(tank);
    }
    r.add(cylBetween(V(-0.4, 1.1, 0.2), V(2.7, 1.1, 0.4), 0.18, 0.18, this.M.steel));
    r.add(cylBetween(V(-2.4, 2.4, 0.4), V(-2.4, 4.3, 0.4), 0.14, 0.14, this.M.steel));
    r.add(cylBetween(V(-2.4, 4.3, 0.4), V(0.4, 4.3, 0.4), 0.14, 0.14, this.M.steel));
    // green core glow
    const gl = glowSprite(glowTex(), "#5dff8a", 8.5); gl.position.set(-2.0, 3.4, 1.6); r.add(gl);
    const gl2 = glowSprite(glowTex(), "#b6ffc0", 3.2); gl2.position.set(2.7, 5.2, 0.4); r.add(gl2);
    const steamT = smokeTex();
    for (let i = 0; i < 6; i++) {
      const s = smokeSprite(steamT, "#cdd6d9"); s.position.set(2.7, 4.9, 0.4); r.add(s);
      this.reactorSteam.push({ s, k: i / 6 });
    }
    r.visible = false; g.add(r);
  }

  private buildCloset(g: THREE.Group, kit: Kit) {
    const c = this.closet, b = new Batch(), M = this.M;
    // a tiny bathroom diorama on the street, open toward the wide camera
    const x0 = 0.82, x1 = 2.38, z0 = -2.82, z1 = -1.4, h = 1.38;
    bx(b, M.bathWall, x0, x1, 0, 0.06, z0, z1, 0.9);
    bx(b, M.bathWall, x0, x1, 0, h, z0, z0 + 0.08, 0.9);
    bx(b, M.bathWall, x0, x0 + 0.08, 0, h, z0, z1, 0.9);
    bx(b, M.bathWall, x1 - 0.08, x1, 0, h, z0, z1, 0.9);
    bx(b, M.bathWall, x0, x1, h, h + 0.08, z0, z1, 0.9);
    bx(b, M.trim, x0, x1, h - 0.14, h, z1 - 0.06, z1, 0);
    b.build(c, true);
    const mini = kitClone(kit, "toilet", 0.34);
    if (mini) { mini.position.set(1.6, 0.05, -2.12); mini.rotation.y = Math.PI; c.add(mini); }
    const router = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.08), M.dark);
    router.position.set(2.18, 0.62, -1.55); c.add(router);
    const led = glowSprite(glowTex(), "#6cffa0", 0.22); led.position.set(2.18, 0.66, -1.5); c.add(led);
    c.visible = false; g.add(c);
  }

  private buildDish(g: THREE.Group) {
    const d = this.dish;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 8), this.M.steel);
    mast.position.y = 0.75; d.add(mast);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3), this.M.steel);
    dish.material = this.M.steel; dish.position.set(0, 1.5, 0.15); dish.rotation.x = 2.25; dish.rotation.z = 0.08;
    dish.material = twoTone(new THREE.MeshPhongMaterial({ color: "#c7ccd2", specular: "#ffffff", shininess: 35, side: THREE.DoubleSide }), 0.12);
    d.add(dish);
    d.add(cylBetween(V(0, 1.35, 0.1), V(0, 2.15, 1.15), 0.045, 0.045, this.M.steel));
    const lnb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.25), this.M.dark);
    lnb.position.set(0, 2.18, 1.18); d.add(lnb);
    d.position.set(-1.6, 5.02, -8.6); d.visible = false; g.add(d);
  }

  private buildTransformerSmoke(g: THREE.Group) {
    for (let i = 0; i < 6; i++) {
      const s = smokeSprite(smokeTex(), "#30323c"); s.visible = false; g.add(s); this.transformerSmoke.push(s);
    }
  }

  // ---------------- per-frame ----------------
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, shot = BEATS[id - 1], look = lookFor(id, f);
    const L = LIGHTS_ALL[look], K = LOOK_ALL[look];
    const setStreet = shot.set === "street";
    this.street.visible = setStreet; this.bath.visible = !setStreet;

    // ---- camera ----
    const c = camShake(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = setStreet ? 0.15 : 0.05; cam.far = 1400; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = new THREE.Vector3(...focusAt(id, f));
    const dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    // ---- sun: camera-relative, frozen per shot ----
    let sd = this.sunCache.get(id);
    if (!sd) {
      let fx = 0, fz = 0;
      for (let q = shot.a; q < shot.b; q += 3) {
        const cc = camShake(id, q), x = cc.look[0] - cc.pos[0], z = cc.look[2] - cc.pos[2], n = Math.hypot(x, z) || 1;
        fx += x / n; fz += z / n;
      }
      const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
      const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
      const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
      sd = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
      this.sunCache.set(id, sd);
    }
    this.sunDir.copy(sd);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // beats 10-11 are "cahayanya terang benderang": the floodlights flood the block with white light
    if (setStreet && (id === 10 || id === 11)) { this.hemi.intensity *= 2.7; this.sun.intensity *= 2.0; }
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sd, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    // ---- sky, fog, sun disc ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const ee = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(ee[1], ee[2], ee[3], ee[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;

    // ---- story dressing ----
    const u = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const domeOn = id >= 7 && id <= 17;
    this.dome.visible = domeOn;
    const domeY = id === 7 ? 34 * (1 - glide(u)) : 0;
    this.dome.position.y = domeY;
    this.farDome.visible = setStreet && id >= 18 && id <= 22;
    const showSun = (look === "golden" || look === "dusk") && setStreet && !(domeOn && domeY < 23);
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sd, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.2);
    }
    const cloudsOn = setStreet && !domeOn && look !== "dark";
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = cloudsOn;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      const cm = this.cloudMaps[look as "day" | "golden" | "dusk" | "night"];
      if (cm) mat.map = cm[i % 4];
    }

    // mirror + sign: mounted over the hole from shot 5, gone in the reset
    const mirrorOn = setStreet && id >= 5 && id <= 22;
    this.mirror.visible = mirrorOn;
    if (mirrorOn) {
      const k = id > 5 ? 1 : smooth((t - 11.7) / 0.8);
      this.mirror.position.y = 1.35 + (1 - k) * 2.1;
      this.mirror.rotation.z = (1 - k) * -0.06;
    }
    this.sign.visible = setStreet && id >= 5 && id <= 22;
    this.foam.visible = setStreet && id >= 14 && id <= 22;
    const glassOn = !(id >= 14) && !(id === 13 && t > 42.32);
    this.windows.visible = glassOn;
    this.wash.visible = setStreet && id >= 3 && id <= 6;

    // floodlights grow in 10, stay up through the wide
    const towersOn = setStreet && id >= 10 && id <= 22;
    for (let i = 0; i < this.towerG.length; i++) {
      const tw = this.towerG[i]; tw.visible = towersOn;
      if (towersOn) {
        const k = id > 10 ? 1 : smooth((t - 28.6 - i * 0.12) / 0.9);
        tw.scale.y = Math.max(0.001, k);
      }
    }
    this.beamMat.opacity = towersOn && id <= 12 || towersOn && id >= 20
      ? (look === "night" || look === "dark" ? (id === 10 || id === 11 ? 0.2 : 0.05) : 0.025) * (id === 10 ? smooth((t - 28.8) / 1.2) : 1) : 0;
    for (const gl of this.lampGlows) gl.visible = towersOn;

    // transformer dies in 19
    this.transformer.visible = setStreet && id <= 19;
    const burnt = id === 19 && t > 63.3;
    for (let i = 0; i < this.transformerSmoke.length; i++) {
      const s = this.transformerSmoke[i];
      if (!burnt) { s.visible = false; continue; }
      const uu = ((t - 63.3) * 0.35 + i / 6) % 1;
      s.visible = true;
      s.position.set(-4.4 + uu * 0.7, 6.1 + uu * 3.2, -1.8 + uu * 0.5);
      s.scale.setScalar(0.8 + uu * 1.7);
      s.material.opacity = 0.55 * (1 - uu) ** 1.2;
    }

    // the giant bill (19), billboard (22)
    this.bill.visible = setStreet && id === 19;
    if (this.bill.visible) {
      const k = smooth((t - 62.2) / 0.55);
      this.bill.scale.y = 0.06 + 0.94 * k;
      this.bill.rotation.z = 0.025 * Math.sin(t * 2.1);
    }
    this.billboard.visible = setStreet && id === 22;
    (this.billboard.userData as { glow: THREE.Sprite }).glow.visible = this.billboard.visible;

    // reactor (20-22) with its steam
    this.reactor.visible = setStreet && id >= 20 && id <= 22;
    for (const { s, k } of this.reactorSteam) {
      const uu = (t * 0.18 + k) % 1;
      s.visible = this.reactor.visible;
      s.position.set(2.7 + uu * 0.6, 4.9 + uu * 4.2, 0.4 + uu * 0.4);
      s.scale.setScalar(0.9 + uu * 3.2);
      s.material.opacity = 0.5 * (1 - uu) ** 1.25;
    }

    // satellite dish (18-22) slowly tunes itself
    this.dish.visible = setStreet && id >= 18 && id <= 22;
    if (this.dish.visible) {
      this.dish.rotation.y = 0.3 + 0.35 * Math.sin((t - 58.8) * 0.8);
      this.dish.rotation.z = 0.04 * Math.sin((t - 58.8) * 1.3);
    }

    // the tiny closet diorama
    this.closet.visible = setStreet && id === 22;
    this.closetGlow.visible = this.closet.visible;

    // cable: laid from the router in 16, kicked in 17, still there in the reset
    const cableOn = !setStreet;
    this.cable.mesh.visible = cableOn;
    if (cableOn) {
      const n = id === 16 ? Math.max(2, Math.round(this.cablePts.length * (0.15 + 0.85 * smooth((t - 52.2) / 1.7)))) : this.cablePts.length;
      this.cable.set(this.cablePts.slice(0, n));
    }
    this.bathGlow.visible = !setStreet;

    // ---- cast + card effects ----
    SUN.copy(sd);
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sd });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const s2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * s2, p.z), 3.5 * s2))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -s2 : s2, s2, s2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      const k = (p as FxPlace & { k?: number }).k ?? 1;
      e.r = this.pool.req(p.key, p.cw, p.ch, k, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
