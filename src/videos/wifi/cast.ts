// The Wi-Fi short's cast: flat cards in the painted world (Budi, the neighbour, the block's people, frogs),
// their phone screens, and the drawn effects (hammer, bucket, candles, fire, smoke, shards, sound lines).
// Timing follows story.ts: every reaction lands 0-3 frames before its word.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Outfit, Expr, FrontOpts, SideOpts, fxBurst, fxPuff, INK } from "../bridge/toon";
import { Pool, Actor, Fx, tier, Place, FxPlace, CamInfo } from "../bridge/cast";
import { BATH, HOME, FPS, at, clamp01, glide, smooth } from "./story";

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 90) => Math.round(v * n) / n;
const LEAD = 2 / FPS;

// ---------------- people ----------------
export const BUDI: Outfit = { jacket: "#f2892d", pants: "#2f3f63", boots: "#f6f3ec", hat: "cap", cap: "#2ea79a", skin: "#ffd6ad" };
export const BUDI_HELMET: Outfit = { ...BUDI, hat: "cap", cap: "#f2c230", jacket: "#e08028" };
const TETANGGA: Outfit = { jacket: "#cc4038", pants: "#39405a", boots: "#4a3426", hat: "hair", hair: "#2f2320", moustache: "#3a2a1e", skin: "#eec39a", build: "stout" };
const COATS = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9", "#c9566a"];
const FOLK: Outfit[] = COATS.map((c, i) => ({ jacket: c, pants: "#3b3f52", boots: "#4a3426", skin: ["#ffd6ad", "#f5c9a0", "#ecd0b6", "#c99067"][i % 4], hat: i % 3 === 0 ? "cap" : "hair", cap: ["#e2c14a", "#4f8fbf", "#d4756a"][i % 3], hair: "#33241c", build: i % 4 === 2 ? "kid" : "adult" }));

type Who = { i: number; o: Outfit; okey: string; seed: number };
const who = (i: number, o: Outfit, key: string): Who => ({ i, o, okey: key, seed: ((i * 5 + 3) % 7) + 1 });

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; n < 400 && s <= f; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};

const SUN = new THREE.Vector3(0.5, 0.8, -0.3).normalize();
const tmp = new THREE.Vector3();
/** canvas angle the light comes FROM, snapped to 45 deg (keeps the texture cache small) */
const light2D = (cam: CamInfo, mirror = false) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

const person = (cam: CamInfo, w: Who, x: number, y: number, z: number, side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [cw, ch, k] = tier(d);
  const mir = side && mirror, light = light2D(cam, mir);
  const f2: FrontOpts = { ...fo, light, seed: w.seed }, s2: SideOpts = { ...so, light, seed: w.seed };
  const key = side ? `S|${w.okey}|${fkey(s2)}` : `F|${w.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror: mir, size: [cw, ch, k], draw: (p) => (side ? bodySide(p, w.o, s2) : bodyFront(p, w.o, f2)) };
};

const CONTACT = "#4a4766";
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 0.9) => {
  const a = [0x66, 0x63, 0x8c].map((c) => Math.round(c * k).toString(16).padStart(2, "0")).join("");
  out.fx.push({ key: `shadow|contact|${a}`, cw: 128, ch: 128, draw: (p) => contact(p, "#" + a), x, y: y + 0.02, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, soft: true });
};
const contact = (p: Pen, col: string) => {
  const g = p.g;
  for (const [r, a] of [[62, 0.25], [46, 0.35], [30, 0.5]] as const) {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, r);
    gr.addColorStop(0, col); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.globalAlpha = a; g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  g.globalAlpha = 1;
};

export type Stage = { places: Place[]; fx: FxPlace[] };

// ---------------- phone ----------------
export type PhoneState = "off" | "one" | "zero" | "full" | "data" | "tiktok";
const WIFI = "#eef6ff", RED = "#ff4d4d";
const wifiIcon = (p: Pen, cx: number, cy: number, s: number, col: string, ring = 3) => {
  for (let k = 0; k < ring; k++) {
    const r = (10 + k * 9) * s;
    p.arc(cx, cy, r, r, 208, 332, 4.2 * s, col);
  }
  p.dot(cx, cy + 3 * s, 4 * s, col);
};
const bars = (p: Pen, x: number, y: number, n: number, col: string, dim: string) => {
  for (let k = 0; k < 5; k++) {
    const h = 7 + k * 5;
    p.g.fillStyle = k < n ? col : dim;
    p.g.fillRect(x + k * 11, y - h, 7, h);
  }
};
const phoneDraw = (state: PhoneState) => (p: Pen) => {
  const g = p.g;
  // 420 x 800 canvas, k = 2: 210 x 400 units
  g.fillStyle = "#171a22"; g.beginPath(); g.roundRect(4, 4, 202, 392, 24); g.fill();
  g.lineWidth = 4; g.strokeStyle = "#0c0d12"; g.stroke();
  const gr = g.createLinearGradient(0, 16, 0, 384);
  if (state === "tiktok") { gr.addColorStop(0, "#1b1020"); gr.addColorStop(1, "#05060a"); }
  else if (state === "off") { gr.addColorStop(0, "#5a6472"); gr.addColorStop(1, "#39414d"); }
  else { gr.addColorStop(0, "#3f6fd8"); gr.addColorStop(0.55, "#6f4bc0"); gr.addColorStop(1, "#b0478a"); }
  g.fillStyle = gr; g.beginPath(); g.roundRect(12, 14, 186, 372, 18); g.fill();
  // status bar
  g.fillStyle = "rgba(255,255,255,0.9)"; g.font = "bold 11px Arial"; g.fillText("12:07", 22, 30);
  bars(p, 158, 32, state === "one" ? 1 : state === "zero" ? 0 : 5, "#fff", "rgba(255,255,255,0.25)");
  g.fillStyle = "#fff"; g.fillRect(178, 23, 12, 7);
  // island
  g.fillStyle = "#0c0d12"; g.beginPath(); g.roundRect(82, 20, 46, 9, 5); g.fill();
  if (state === "tiktok") {
    // vertical video + hearts
    g.fillStyle = "#2a1636"; g.beginPath(); g.roundRect(20, 42, 170, 286, 12); g.fill();
    g.fillStyle = "#e9b48c"; g.beginPath(); g.arc(105, 150, 34, 0, 7); g.fill();
    g.fillStyle = "#f2892d"; g.beginPath(); g.roundRect(71, 178, 68, 92, 18); g.fill();
    g.fillStyle = "#2ea79a"; g.beginPath(); g.ellipse(105, 120, 38, 16, 0, 0, Math.PI); g.fill();
    for (let i = 0; i < 3; i++) heart(p, 172, 250 - i * 30, 7, 0.9 - i * 0.2);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(20, 336, 170, 4);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(20, 336, 62, 4);
  } else if (state === "off") {
    wifiIcon(p, 105, 150, 1.6, "#d8dde6", 3);
    p.stroke([[70, 108], [140, 192]], 10, RED);
    p.stroke([[70, 108], [140, 192]], 5, "#ffdada");
    g.fillStyle = "rgba(20,24,32,0.35)"; g.beginPath(); g.roundRect(30, 250, 150, 40, 10); g.fill();
    p.stroke([[52, 270], [88, 270]], 5, "#e8edf4"); p.stroke([[100, 270], [140, 270]], 5, "#e8edf4");
  } else if (state === "data") {
    wifiIcon(p, 62, 120, 0.8, "rgba(230,235,245,0.45)", 3);
    p.stroke([[48, 108], [76, 138]], 6, RED);
    bars(p, 118, 128, 5, "#6cf08a", "rgba(255,255,255,0.2)");
    guiCard(p, 40, 170, 130, 120);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.roundRect(60, 186, 90, 10, 5); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.roundRect(60, 204, 60, 8, 4); g.fill();
    g.fillStyle = "#6cf08a"; g.beginPath(); g.arc(105, 252, 20, 0, 7); g.fill();
    p.stroke([[95, 252], [102, 259], [116, 244]], 5, "#0a2a12");
  } else {
    wifiIcon(p, 105, 128, 1.25, WIFI, 3);
    bars(p, 58, 210, state === "one" ? 1 : state === "zero" ? 0 : 5, WIFI, "rgba(255,255,255,0.22)");
    if (state === "one") { g.fillStyle = "#ffd75e"; g.beginPath(); g.arc(105, 158, 8, 0, 7); g.fill(); }
    guiCard(p, 36, 240, 138, 86);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.roundRect(50, 254, 110, 10, 5); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.roundRect(50, 272, 74, 8, 4); g.fill();
    g.fillStyle = "#ff5a7a"; g.beginPath(); g.arc(138, 300, 12, 0, 7); g.fill();
    heart(p, 138, 300, 6, 1, "#fff");
  }
  // home indicator
  g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.roundRect(78, 376, 54, 5, 2.5); g.fill();
  // holding thumb
  g.fillStyle = "#ffd6ad"; g.beginPath(); g.roundRect(176, 300, 26, 54, 13); g.fill();
  g.lineWidth = 3; g.strokeStyle = "#7a4a34"; g.stroke();
};
const guiCard = (p: Pen, x: number, y: number, w: number, h: number) => {
  p.g.fillStyle = "rgba(18,20,34,0.35)"; p.g.beginPath(); p.g.roundRect(x, y, w, h, 12); p.g.fill();
};
const heart = (p: Pen, x: number, y: number, s: number, a: number, col = "#ff4d6d") => {
  const g = p.g; g.globalAlpha = a; g.fillStyle = col; g.beginPath();
  g.moveTo(x, y + s * 0.8); g.bezierCurveTo(x - s * 1.6, y - s * 0.4, x - s * 0.4, y - s * 1.5, x, y - s * 0.5);
  g.bezierCurveTo(x + s * 0.4, y - s * 1.5, x + s * 1.6, y - s * 0.4, x, y + s * 0.8); g.fill(); g.globalAlpha = 1;
};
const phone = (out: Stage, state: PhoneState, x: number, y: number, z: number, w = 0.2, rot = 0) =>
  out.fx.push({ key: `phone|${state}`, cw: 420, ch: 800, k: 2, draw: phoneDraw(state), x, y, z, w, h: w * 1.9, rot } as FxPlace & { k: number });
const glowCard = (out: Stage, x: number, y: number, z: number, w: number, h: number, key = "glow") =>
  out.fx.push({ key, cw: 256, ch: 256, draw: glowDraw, x, y, z, w, h, soft: true });

const glowDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)");
  gr.addColorStop(0.7, "rgba(255,255,255,0.14)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

// ---------------- one-off props drawn as cards ----------------
const peekDraw = (p: Pen) => {
  // 400 x 420: red-shirted neighbour filling the hole, both hands on the rim, eyes wide
  const g = p.g;
  p.ell(200, 400, 190, 120, "#cc4038", 9);                       // shoulders
  p.ell(200, 400, 120, 80, "#a8332f", 0);
  p.poly([[120, 168], [280, 168], [286, 206], [114, 206]], "#2f2320", 7); // hair
  p.ell(200, 200, 96, 92, "#eec39a", 9);
  p.ell(200, 168, 92, 34, "#2f2320", 0);
  for (const s of [-1, 1]) {
    p.ell(200 + s * 38, 204, 19, 21, "#fff", 5);
    p.dot(200 + s * 36, 206, 8);
    p.stroke([[200 + s * 22, 176], [200 + s * 50, 172]], 7);
  }
  p.stroke([[186, 244], [214, 244]], 6);                          // flat mouth
  p.stroke([[170, 226], [230, 226]], 4, "#8a5a44");
  for (const s of [-1, 1]) { p.ell(200 + s * 132, 300, 34, 42, "#eec39a", 7); p.dot(200 + s * 122, 296, 8); }
  p.ell(200, 300, 30, 22, "#c98a6a", 6);
};
const handsEars = (p: Pen) => {
  // 520 x 260: two hands pressed on the ears (drawn over Budi's head)
  for (const s of [0, 1]) {
    const x = 80 + s * 360;
    p.ell(x, 160, 52, 64, "#ffd6ad", 8);
    p.ell(x - 18 * (s ? -1 : 1), 150, 26, 42, "#f2c19a", 5);
    p.stroke([[x, 220], [x - 10 * (s ? -1 : 1), 256]], 22, "#f2892d");
  }
};
const pinchNose = (p: Pen) => {
  p.ell(250, 120, 70, 54, "#ffd6ad", 8);
  p.ell(250, 128, 58, 40, "#f2c19a", 2);
  p.stroke([[210, 150], [250, 120], [292, 148]], 10, "#c98a6a");
  p.stroke([[180, 120], [210, 96]], 22, "#ffd6ad");
};
const candleDraw = (p: Pen) => {
  // 120 x 220
  p.poly([[38, 92], [82, 92], [86, 196], [34, 196]], "#f3e3bb", 7);
  p.ell(60, 92, 22, 8, "#e8d3a3", 0);
  p.poly([[60, 72], [52, 52], [60, 30], [70, 52]], "#ffd45e", 5);
  p.poly([[60, 66], [56, 52], [60, 42], [65, 52]], "#fff3b0", 0);
  p.ell(60, 88, 5, 10, "#8a6a4a", 0);
};
const hammerDraw = (p: Pen) => {
  // 600 x 600, handle from the bottom centre up to the head at the top-left
  const g = p.g;
  p.band([[300, 580], [230, 190]], "#a8724a", 44, 12, "round");
  g.save(); g.translate(230, 170); g.rotate(-0.28);
  p.poly([[-100, -70], [96, -70], [108, 12], [-92, 12]], "#8d949c", 10);
  p.poly([[-100, 26], [96, 26], [86, 74], [-88, 74]], "#6f767e", 9);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(-84, -56, 150, 10);
  g.restore();
};
const bucketDraw = (p: Pen) => {
  p.poly([[60, 90], [240, 90], [216, 230], [84, 230]], "#7fa7b8", 9);
  p.poly([[96, 98], [204, 98], [190, 148], [110, 148]], "#3f7f6a", 0);
  p.arc(150, 92, 74, 28, 200, 340, 8);
  p.ell(150, 90, 90, 26, null, 9);
  p.dot(140, 120, 6, "#2a4a40"); p.dot(170, 128, 5, "#2a4a40");
};
const frogDraw = (tongue: boolean) => (p: Pen) => {
  // 320 x 300, sitting frog; tongue shoots up to a mosquito
  const g = p.g;
  if (tongue) { p.band([[160, 150], [168, 60]], "#e86e78", 14, 6, "round"); p.dot(172, 46, 10, "#3a2c22"); }
  p.ell(160, 210, 104, 62, "#6aa84f", 9);
  p.ell(160, 226, 80, 40, "#cfe4a8", 0);
  for (const s of [-1, 1]) {
    p.ell(160 + s * 58, 152, 38, 34, "#6aa84f", 8);
    p.ell(160 + s * 58, 142, 26, 22, "#fff", 6);
    p.dot(160 + s * 58, 146, 10);
  }
  p.arc(160, 176, 62, 20, 15, 165, 8);
  if (tongue) p.ell(160, 182, 30, 12, "#5a1e28", 0);
  for (const s of [-1, 1]) {
    p.stroke([[160 + s * 74, 236], [160 + s * 112, 262], [160 + s * 104, 286]], 16, "#4f8a3c");
    p.stroke([[160 + s * 40, 246], [160 + s * 46, 278]], 12, "#4f8a3c");
  }
};
const mosquitoDraw = (p: Pen) => {
  // 120 x 90, wings up
  const g = p.g;
  for (const s of [-1, 1]) { g.globalAlpha = 0.55; p.ell(60 + s * 20, 30, 22, 12, "#dfe9f5", 3, 0, 360, s * 25); }
  g.globalAlpha = 1;
  p.ell(60, 52, 8, 22, "#3a3f4a", 4);
  p.dot(60, 32, 7, "#2a2e36");
  p.stroke([[60, 70], [62, 86]], 4, "#3a3f4a");
  for (const s of [-1, 1]) p.stroke([[56 + s * 2, 44], [56 + s * 22, 30]], 3, "#3a3f4a");
};
const washDraw = (item: number, burnt: boolean) => (p: Pen) => {
  // 300 x 320 shirt / 300 x 340 pants on a hanger line
  const base = burnt ? "#3b3631" : item % 3 === 0 ? "#f2f1e8" : item % 3 === 1 ? "#d4736a" : "#6f9fc9";
  const dark = burnt ? "#26221f" : item % 3 === 0 ? "#d8d5c4" : item % 3 === 1 ? "#a8534c" : "#4f7ba6";
  if (item % 2 === 0) {
    p.poly([[150, 20], [70, 90], [70, 108], [108, 102], [104, 300], [196, 300], [192, 102], [230, 108], [230, 90]], base, 8);
    p.poly([[120, 108], [180, 108], [180, 190], [120, 190]], dark, 0);
    p.arc(150, 108, 30, 22, 0, 180, 6, dark);
  } else {
    p.poly([[92, 30], [208, 30], [200, 120], [236, 300], [164, 300], [150, 160], [136, 300], [64, 300], [100, 120]], base, 8);
    p.poly([[110, 44], [190, 44], [186, 110], [114, 110]], dark, 0);
  }
  if (burnt) { for (let i = 0; i < 5; i++) p.ell(90 + i * 30, 150 + (i % 3) * 50, 12 + (i % 2) * 8, 9, "#141210", 0); }
};
const fireDraw = (t: number) => (p: Pen) => {
  // 240 x 300 flames, t 0..1
  const h = 70 + 170 * Math.min(1, t * 1.4);
  const g = p.g;
  for (const [x, w, col] of [[120, 60, "#ff7a2a"], [104, 34, "#ffb13b"], [136, 30, "#ffd75e"]] as const) {
    g.beginPath(); g.moveTo(x - w, 280);
    g.quadraticCurveTo(x - w * 0.6, 280 - h * 0.6, x + Math.sin(t * 9 + x) * 14, 280 - h);
    g.quadraticCurveTo(x + w * 0.7, 280 - h * 0.55, x + w, 280);
    g.fillStyle = col; g.fill();
  }
};
const smokeDraw = (k: number) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 140, 0, 128, 140, 120);
  gr.addColorStop(0, "rgba(70,70,82,0.55)"); gr.addColorStop(0.6, "rgba(90,90,100,0.28)"); gr.addColorStop(1, "rgba(90,90,100,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalAlpha = 0.35; p.ell(96 + k * 10, 120, 56, 44, "#6a6a76", 0); g.globalAlpha = 1;
};
const crackDraw = (k: number) => (p: Pen) => {
  // 320 x 360: crack web, k 0..1 growth
  const g = p.g;
  g.strokeStyle = "rgba(250,255,255,0.95)"; g.lineWidth = 7; g.lineCap = "round";
  const cx = 160, cy = 180;
  const arms = 9;
  for (let a = 0; a < arms; a++) {
    const ang = (a / arms) * Math.PI * 2 + 0.3;
    let x = cx, y = cy;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 1; s <= 6; s++) {
      const d = s * (34 + k * 20);
      x = cx + Math.cos(ang + Math.sin(s * 2 + a) * 0.24) * d;
      y = cy + Math.sin(ang + Math.sin(s * 2 + a) * 0.24) * d;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.strokeStyle = "rgba(210,230,240,0.7)"; g.lineWidth = 3;
  for (let a = 0; a < 6; a++) { const ang = a * 1.1; g.beginPath(); g.arc(cx, cy, 40 + a * 26, ang, ang + 0.9); g.stroke(); }
};
const shardDraw = (k: number) => (p: Pen) => {
  p.poly([[30, 90], [120, 30], [170, 120], [80, 160]], "#a8d8e8", 6);
  p.poly([[150, 20], [230, 60], [200, 140]], "#cfeef6", 5);
  p.stroke([[60, 100], [130, 60]], 3, "#fff");
};
const shoutDraw = (filled: boolean) => (p: Pen) => {
  // 420 x 300: three sound arcs to the right
  const g = p.g;
  g.strokeStyle = filled ? "#2a2438" : "rgba(150,150,170,0.5)";
  for (let k = 0; k < 3; k++) {
    g.lineWidth = 7 - k;
    g.beginPath(); g.arc(30, 150, 60 + k * 40, -0.65, 0.65); g.stroke();
  }
  if (!filled) {
    g.setLineDash([9, 9]); g.strokeStyle = "rgba(150,150,170,0.55)"; g.lineWidth = 5;
    g.beginPath(); g.arc(30, 150, 170, -0.6, 0.6); g.stroke(); g.setLineDash([]);
  }
};
const croakDraw = (k: number) => (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#2b2f3a"; g.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.arc(150, 150, 30 + i * 26 + k * 8, -0.7, 0.7); g.stroke();
  }
};
const splashDraw = (k: number) => (p: Pen) => {
  for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, d = 20 + 40 * k; p.dot(150 + Math.cos(a) * d, 170 + Math.sin(a) * d, 6 + 5 * (1 - k), "#bfe0ee"); }
};

// ---------------- stance helpers ----------------
const bBudi = (cam: CamInfo, out: Stage, x: number, y: number, z: number, fo: FrontOpts, t: number, i = 1, scale = 1, side = false, so: SideOpts = {}) => {
  const blink = fo.blink ?? lidAt(t, i);
  out.places.push(person(cam, who(i, BUDI, "budi"), x, y, z, side, false, { ...fo, blink }, { mode: "stand", expr: fo.expr, ...so, blink }, scale));
  if (fo.mode !== "sit") blob(out, x, y, z, scale);
};
const bFolk = (cam: CamInfo, out: Stage, i: number, x: number, y: number, z: number, expr: Expr, t: number, extra: Partial<FrontOpts> = {}, scale = 1) => {
  out.places.push(person(cam, who(100 + i, FOLK[i % FOLK.length], `f${i % FOLK.length}`), x, y, z, false, false,
    { mode: "stand", expr, blink: lidAt(t, 100 + i), ...extra }, {}, scale));
  blob(out, x, y, z, scale);
};

// street crowd for the floodlight / mosquito / frog / foam beats
const crowd = (cam: CamInfo, out: Stage, t: number, n: number, expr: (i: number) => Expr, extra: (i: number) => Partial<FrontOpts> = () => ({}), spots?: [number, number][]) => {
  for (let i = 0; i < n; i++) {
    const [x, z] = spots?.[i] ?? [[-4.4, -2.2], [4.3, -2.4], [-3.4, 1.6], [3.8, 1.4], [-5.4, 0.2], [5.2, 0.4], [2.6, 2.4]][i % 7];
    bFolk(cam, out, i, x, 0, z, expr(i), t, extra(i), i % 4 === 2 ? 0.82 : 1);
  }
};

// ---------------- the world's little animations ----------------
const K_HIT = [at(5.1), at(5.5), at(5.95)];
const hammerK = (t: number) => {
  let k = 0;
  for (const th of K_HIT) {
    const n = (t - th) * FPS;
    if (n >= -10 && n < -6) k = Math.max(k, smooth((n + 10) / 4));
    else if (n >= -6 && n < 0) k = 1;
    else if (n >= 0 && n < 3) k = 1 - n / 3;
  }
  return k; // 0 = overhead, 1 = struck
};

const fireT = (t: number) => clamp01((t - 15.4) / 0.9);
/** where the candle-carrying neighbours stand in beat 9 (close enough to read in the vertical frame) */
const CANDLE_SPOTS: [number, number][] = [[-2.74, -4.3], [-0.66, -4.7], [-0.03, -5.0], [0.66, -5.4], [1.33, -5.5]];
const BILL_AT = at(63.3);

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const B = BATH;
  const sun = cam.sun;
  if (sun) SUN.copy(sun).normalize();
  switch (id) {
    case 1:
    case 2: {
      const sit = id === 1;
      bBudi(cam, out, B.x - 0.42, 0.02, B.z - 0.78,
        { mode: "sit", seat: 150, expr: sit ? "neutral" : "stern", look: sit ? 0 : 0, facing: sit ? 0 : 1, headTilt: sit ? 0 : -4 }, t, 1, 1);
      phone(out, "off", B.x - 0.18, 1.06, B.z - 0.42, 0.2, -0.08);
      if (sit) glowCard(out, B.x - 0.18, 1.06, B.z - 0.4, 0.55, 0.8);
      const blink = (t % 0.9) < 0.45 ? 1 : 0.7;
      out.fx.push({ key: `wifiBad|${blink > 0.8 ? 1 : 0}`, cw: 320, ch: 320, draw: wifiBadDraw(blink > 0.8), x: B.x + 0.12, y: 1.52, z: B.z - 0.3, w: 0.24, h: 0.24 });
      break;
    }
    case 3: {
      bBudi(cam, out, -0.15, 0, -3.5, { mode: "stand", expr: "grin", facing: -1, tilt: -4 }, t, 1, 1, false);
      const k = hammerK(t);
      out.fx.push({ key: `hammer|${q(k, 20)}`, cw: 600, ch: 600, draw: hammerDraw, x: -1.15, y: 2.05 + 0.12 * k, z: -4.55, w: 2.1, h: 2.1, rot: -(-0.5 + 1.25 * k) });
      for (const th of K_HIT) if (t >= th && t < th + 0.3) {
        const u = (t - th) / 0.3;
        out.fx.push({ key: `burst${q(u, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), "#ffe6b0", 9, 34, 200), x: -1.35, y: 1.55, z: -4.95, w: 1.5, h: 1.5 });
      }
      if (t > 5.4) for (let i = 0; i < 7; i++) {
        const age = Math.max(0, t - 5.5 - hh(i) * 0.3);
        if (age > 1.6) continue;
        out.fx.push({ key: `puff${q(((age * 1.3 + hh(i, 3)) % 1), 20)}`, cw: 300, ch: 300,
          draw: (p) => fxPuff(p, q(((age * 1.3 + hh(i, 3)) % 1), 20)), x: -1.5 + (hh(i, 2) - 0.5) * 1.4, y: 1.0 + age * 1.1, z: -4.6 + hh(i, 4) * 0.8, w: 0.9, h: 0.9 });
      }
      break;
    }
    case 4: {
      const u = (t - 7.2) / 3.9;
      if (u < 0.34) {
        phone(out, "one", -0.05, 1.25, 1.05, 0.3, 0.05);
        glowCard(out, -0.05, 1.25, 1.0, 0.9, 1.3);
        bBudi(cam, out, -0.55, 0, -0.5, { mode: "stand", expr: "nervous", look: 0 }, t, 1, 1);
      } else {
        bBudi(cam, out, 0.1, 0, -2.4, { mode: "stand", expr: "nervous", facing: 1 }, t, 1, 1);
        phone(out, "one", 0.3, 1.15, -2.1, 0.18, 0.1);
        out.fx.push({ key: "peek", cw: 400, ch: 420, draw: peekDraw, x: -1.4, y: 0.72, z: -5.35, w: 1.0, h: 1.05 });
        for (let i = 0; i < 3; i++) out.fx.push({ key: `puff${q((t * 0.4 + i * 0.33) % 1, 20)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q((t * 0.4 + i * 0.33) % 1, 20)), x: -1.4 + (i - 1) * 0.5, y: 0.6 + i * 0.1, z: -4.9, w: 0.6, h: 0.6 });
      }
      break;
    }
    case 5: {
      bBudi(cam, out, -0.35, 0, -3.2, { mode: "stand", expr: "smile", facing: 1, wave: 0.5 + 0.5 * Math.sin(t * 5) }, t, 1, 1);
      // wiping cloth, small and quick on the glass
      const wx = -1.15 + 0.35 * Math.sin(t * 3.2), wy = 1.45 + 0.22 * Math.cos(t * 2.1);
      out.fx.push({ key: "rag", cw: 160, ch: 160, draw: (p) => { p.ell(80, 80, 44, 34, "#e8dcc8", 6); p.ell(64, 74, 18, 12, "#cfc0a6", 0); }, x: wx, y: wy, z: -5.35, w: 0.22, h: 0.22, rot: 0.3 });
      out.fx.push({ key: "sparkle", cw: 160, ch: 160, draw: (p) => { p.stroke([[36, 80], [124, 80]], 6, "#fff"); p.stroke([[80, 36], [80, 124]], 6, "#fff"); }, x: -1.7, y: 1.8, z: -5.3, w: 0.2, h: 0.2, soft: true });
      break;
    }
    case 6: {
      // the burning laundry: clothes char as the beam hits them
      const ft = fireT(t);
      for (let i = 0; i < 5; i++) {
        const burnt = t > 15.9 + i * 0.12;
        out.fx.push({ key: `wash${i % 2}|${burnt ? 1 : 0}`, cw: 300, ch: 340, draw: washDraw(i, burnt),
          x: 6.6 + i * 0.45, y: 1.55, z: 2.6, w: 0.55, h: 0.62, rot: 0.05 * Math.sin(t + i) });
      }
      if (ft > 0) for (let i = 0; i < 8; i++) {
        const u = (ft * 1.1 + i * 0.13) % 1;
        out.fx.push({ key: `fire${q((0.3 + 0.7 * Math.abs(Math.sin(t * 6 + i))), 12)}`, cw: 240, ch: 300,
          draw: fireDraw(0.3 + 0.7 * Math.abs(Math.sin(t * 6 + i))), x: 6.3 + i * 0.28, y: 1.5 + 0.3 * u, z: 2.55, w: 0.45, h: 0.55 });
      }
      if (t > 15.8) for (let i = 0; i < 5; i++) {
        const u = ((t - 15.8) * 0.22 + i * 0.19) % 1;
        out.fx.push({ key: `smoke${i}`, cw: 256, ch: 256, draw: smokeDraw(i), x: 6.5 + i * 0.3 + u * 0.8, y: 2.2 + u * 2.4, z: 2.5, w: 1.0 + u, h: 1.0 + u, soft: true, rot: u });
      }
      // the neighbour panicking under his burning washing
      bBudi(cam, out, 8.9, 0, 0.9, { mode: "stand", expr: "shock", wave: q(Math.abs(Math.sin(t * 9)), 20), facing: -1 }, t, 40, 1);
      bFolk(cam, out, 2, 9.9, 0, 1.6, "shock", t, { wave: q(Math.abs(Math.sin(t * 8 + 1)), 20) });
      break;
    }
    case 7:
      break;
    case 8: {
      // last warm sliver at the rim: the dome's edge eats it between 23.4 and 23.9
      const k = clamp01((t - 23.4) / 0.5);
      if (t < 23.9) out.fx.push({ key: `love${q(k, 10)}`, cw: 400, ch: 200, draw: (p) => {
        const g = p.g, a = 1 - k;
        g.save(); g.translate(200, 100); g.scale(1, 0.5);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 200);
        gr.addColorStop(0, `rgba(255,214,150,${0.95 * a})`);
        gr.addColorStop(0.45, `rgba(255,168,92,${0.7 * a})`);
        gr.addColorStop(1, "rgba(255,150,70,0)");
        g.fillStyle = gr; g.fillRect(-200, -200, 400, 400);
        g.restore();
      }, x: -6 + k * 1.8, y: 15 + k * 1.8, z: -28, w: 12 * (1 - 0.85 * k), h: 12 * (1 - 0.85 * k), soft: true });
      break;
    }
    case 9: {
      // candles in the dark corridor, phone light on Budi's face: the neighbours crowd in close, each holding a candle
      crowd(cam, out, t, 5, (i) => (i % 2 ? "nervous" : "dazed"), () => ({}), CANDLE_SPOTS);
      for (const [x, z] of CANDLE_SPOTS) {
        out.fx.push({ key: "candle", cw: 120, ch: 220, draw: candleDraw, x, y: 1.12, z: z + 0.28, w: 0.17, h: 0.32 });
        glowCard(out, x, 1.38, z + 0.26, 0.3, 0.3);
      }
      bBudi(cam, out, -0.25, 0, -1.4, { mode: "stand", expr: "nervous", look: -1 }, t, 1, 1);
      phone(out, "off", 0.0, 1.1, -1.15, 0.2, 0.06);
      glowCard(out, 0.0, 1.22, -1.1, 0.34, 0.5);
      for (let i = 0; i < 3; i++) {
        const u = ((t * 0.7 + i * 0.31) % 1);
        out.fx.push({ key: `drip${q(u, 20)}`, cw: 60, ch: 120, draw: (p) => { p.ell(30, 40, 7, 14, "#bfe4f4", 3); p.ell(30, 90, 5, 9, "#bfe4f4", 0); }, x: -3 + i * 3.2, y: 6.5 - u * 6.3, z: i % 2 ? -6 : -1, w: 0.06, h: 0.12 });
      }
      break;
    }
    case 10: {
      crowd(cam, out, t, 4, () => "shock", () => ({ look: 1 }));
      bBudi(cam, out, 0.1, 0, -0.9, { mode: "stand", expr: "shock", look: 1 }, t, 1, 1);
      break;
    }
    case 11: {
      crowd(cam, out, t, 5, () => "pained", (i) => (i < 2 ? {} : {}));
      for (let i = 0; i < 3; i++) out.fx.push({ key: "pinch", cw: 320, ch: 200, draw: pinchNose, x: -4.4 + i * 4.3, y: 1.55, z: i === 1 ? 1.6 : -2.2, w: 0.22, h: 0.14 });
      bBudi(cam, out, 0.2, 0, -1.0, { mode: "stand", expr: "pained", look: 1, headTilt: -4 }, t, 1, 1);
      // the swarm: giant mosquitoes droning right beside Budi, under the near floodlight
      for (let i = 0; i < 26; i++) {
        const a = t * (1.1 + hh(i) * 1.6) + hh(i, 2) * 6.28, r = 0.5 + hh(i, 3) * 2.0;
        const y = 3.0 + hh(i, 4) * 2.8 + 0.45 * Math.sin(t * 2 + i);
        out.fx.push({ key: `mosq${i % 3}`, cw: 120, ch: 90, draw: mosquitoDraw, x: 1.5 + Math.cos(a) * r, y, z: -1.2 + Math.sin(a) * r * 0.7, w: 0.5, h: 0.38, rot: a * 0.3 });
      }
      for (let i = 0; i < 3; i++) out.fx.push({ key: `note${i % 2}`, cw: 220, ch: 260, draw: (p) => { p.ell(70, 200, 30, 22, "#2a2438", 6); p.stroke([[98, 196], [98, 60]], 9); p.poly([[98, 60], [150, 86], [150, 116], [98, 92]], "#2a2438", 6); }, x: 3.2 + i * 0.5, y: 5.6 + i * 0.4, z: 0.4, w: 0.24, h: 0.28, rot: 0.4 * Math.sin(t + i) });
      break;
    }
    case 12: {
      bBudi(cam, out, 0.2, 0, -0.5, { mode: "stand", expr: "grin", facing: 1, tilt: 6 }, t, 1, 1);
      out.fx.push({ key: "bucket", cw: 300, ch: 300, draw: bucketDraw, x: -0.35, y: 0.42, z: -0.1, w: 0.45, h: 0.45, rot: -0.2 });
      for (let i = 0; i < 7; i++) {
        const born = 37.4 + i * 0.22, age = t - born;
        if (age < -0.2) continue;
        const hop = age > 0 ? Math.abs(Math.sin(age * 5 + i)) : 0;
        const x = -0.3 + (hh(i, 5) - 0.5) * 4.4 + (i % 2 ? 1 : -1) * Math.min(2.2, Math.max(0, age) * 1.5);
        const z = -0.6 + (hh(i, 6) - 0.5) * 3.2;
        out.fx.push({ key: i % 2 ? "frogT" : "frog", cw: 320, ch: 300, draw: frogDraw(i % 3 === 1), x, y: 0.35 + hop * 0.35, z, w: 0.9, h: 0.84, rot: (hop - 0.5) * 0.3 });
        if (i % 3 === 1 && age > 0) for (let n = 0; n < 3; n++) out.fx.push({ key: `mosq${n % 3}`, cw: 120, ch: 90, draw: mosquitoDraw, x: x + (n - 1) * 0.35, y: 1.4 + hop * 0.5, z: z + 0.2, w: 0.32, h: 0.24 });
      }
      break;
    }
    case 13: {
      bBudi(cam, out, 0, 0, -0.4, { mode: "stand", expr: "pained", headTilt: -3 }, t, 1, 1);
      out.fx.push({ key: "hands", cw: 520, ch: 260, draw: handsEars, x: 0, y: 1.55, z: -0.3, w: 0.72, h: 0.36 });
      for (let i = 0; i < 9; i++) {
        const x = -4.6 + i * 1.15, z = -1.6 + (i % 3) * 1.4;
        out.fx.push({ key: "frog", cw: 320, ch: 300, draw: frogDraw(false), x, y: 0.35, z, w: 0.75, h: 0.7 });
        if (i % 2 === 0) out.fx.push({ key: `croak${q((t * 1.2 + i * 0.2) % 1, 20)}`, cw: 300, ch: 300,
          draw: (p) => croakDraw(q((t * 1.2 + i * 0.2) % 1, 20)), x: x + 0.3, y: 0.9, z: z + 0.2, w: 0.6, h: 0.6 });
      }
      // crack, then shatter both windows
      const ck = clamp01((t - 41.4) / 0.9), sh = clamp01((t - 42.35) / 0.5);
      for (const wx of [-2.9, 3.0]) {
        if (sh <= 0) out.fx.push({ key: `crack${q(ck, 20)}`, cw: 320, ch: 360, draw: crackDraw(q(ck, 20)), x: wx, y: 2.05, z: -5.4, w: 1.05, h: 1.18 });
        else for (let n = 0; n < 4; n++) out.fx.push({ key: `shard${n}`, cw: 260, ch: 180, draw: shardDraw(n),
          x: wx + (hh(n, 7) - 0.5) * 1.6 * sh, y: 2.0 - sh * sh * 1.6, z: -5.2 - sh * 0.5, w: 0.22, h: 0.15, rot: sh * (n % 2 ? 3 : -2) });
      }
      break;
    }
    case 14: {
      // Budi pressing the last foam panel onto the wall
      bBudi(cam, out, 1.15, 0, -3.9, { mode: "stand", expr: "grin", facing: -1, wave: 0.7 }, t, 1, 1);
      const press = clamp01((t - 44.9) / 0.7);
      out.fx.push({ key: "foamCard", cw: 220, ch: 220, draw: foamDraw, x: 1.0 - press * 0.25, y: 1.35, z: -5.3 + press * 0.15, w: 0.6, h: 0.6, rot: press * 0.1 });
      if (press > 0.85) for (let i = 0; i < 3; i++) out.fx.push({ key: `puff${i}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, 0.4 + i * 0.15), x: 0.75, y: 1.15, z: -5.1, w: 0.4, h: 0.4 });
      break;
    }
    case 15: {
      bBudi(cam, out, 0, 0, -1.3, { mode: "stand", expr: "shock", headTilt: -2 }, t, 1, 1);
      out.fx.push({ key: "hands", cw: 520, ch: 260, draw: handsEars, x: 0, y: 1.55, z: -1.2, w: 0.62, h: 0.31 });
      out.fx.push({ key: "shout", cw: 420, ch: 300, draw: shoutDraw(false), x: 0.9, y: 1.55, z: -1.2, w: 0.55, h: 0.4, rot: -0.2 });
      phone(out, "zero", 0.35, 1.05, -1.05, 0.19, 0.1);
      break;
    }
    case 16: {
      // Budi on the toilet while the cable is laid; router LED blinks
      bBudi(cam, out, B.x - 0.42, 0.02, B.z - 0.78, { mode: "sit", seat: 150, expr: "smile", look: 0 }, t, 1, 1);
      out.fx.push({ key: "routerLed", cw: 60, ch: 60, draw: (p) => p.dot(30, 30, 12, t % 0.8 < 0.4 ? "#5cff9a" : "#1f6a3c"), x: B.x + 0.95, y: 1.12, z: B.z - 1.1, w: 0.05, h: 0.05 });
      break;
    }
    case 17: {
      const trip = clamp01((t - 56.1) / 0.25);
      bBudi(cam, out, B.x - 0.3 - 0.12 * trip, 0, B.z - 0.2, { mode: "stand", expr: "shock", tilt: 18 * trip, headTilt: -6 * trip, facing: 1 }, t, 1, 1);
      // phone thrown up and forward
      const pt = Math.max(0, t - 56.1);
      phone(out, "full", B.x - 0.05 + pt * 1.1, 1.15 + pt * 2.4 - 4.9 * pt * pt, B.z - 0.15 - pt * 0.9, 0.18, pt * 7);
      if (t > 56.1 && t < 56.5) out.fx.push({ key: `burst${q((t - 56.1) / 0.4, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q((t - 56.1) / 0.4, 20), "#ffe6b0", 8, 30, 150), x: B.x + 0.1, y: 0.4, z: B.z - 0.1, w: 0.5, h: 0.5 });
      break;
    }
    case 18: {
      bBudi(cam, out, 0.55, 5.02, -8.0, { mode: "stand", expr: "grin", facing: -1, wave: q(0.5 + 0.5 * Math.sin(t * 3), 20) }, t, 1, 1);
      phone(out, "full", 0.85, 6.1, -7.8, 0.18, 0.12);
      for (let i = 0; i < 3; i++) {
        const u = ((t * 0.8 + i * 0.33) % 1);
        out.fx.push({ key: `wifiGood${q(u, 20)}`, cw: 320, ch: 320, draw: wifiGoodDraw(q(u, 20)), x: 0.4, y: 6.5 + u * 0.8, z: -8.2, w: 0.2 + u * 0.3, h: 0.2 + u * 0.3, soft: true });
      }
      break;
    }
    case 19: {
      bBudi(cam, out, 0.3, 5.02, -7.8, { mode: "stand", expr: "grin", look: 1 }, t, 1, 1);
      phone(out, "full", 0.62, 6.1, -7.7, 0.18, 0.1);
      if (t < 63.5) {
        const u = clamp01((t - 63.3) / 0.25);
        out.fx.push({ key: `zap${q(u, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), "#bfe4ff", 12, 40, 240), x: -4.4, y: 5.6, z: -1.8, w: 2.6, h: 2.6 });
        glowCard(out, -4.4, 5.6, -1.8, 5, 5);
      }
      for (let i = 0; i < 4; i++) {
        const u = ((t - 63.3) * 0.5 + i * 0.25) % 1;
        if (t > 63.3) out.fx.push({ key: `smoke${i}`, cw: 256, ch: 256, draw: smokeDraw(i), x: -4.4 + u * 0.6, y: 5.6 + u * 2.2, z: -1.8, w: 0.9 + u, h: 0.9 + u, soft: true });
      }
      break;
    }
    case 20: {
      bBudi(cam, out, 2.5, 0, -16.4, { mode: "stand", expr: "grin", facing: -1 }, t, 1, 1, false);
      out.places[out.places.length - 1] = { ...out.places[out.places.length - 1], draw: person(cam, who(1, BUDI_HELMET, "budiH"), 2.5, 0, -16.4, false, false, { mode: "stand", expr: "grin", facing: -1, light: light2D(cam), seed: 1, blink: lidAt(t, 1) }, {}).draw };
      break;
    }
    case 21: {
      bBudi(cam, out, B.x - 0.1, 0, B.z - 0.45, { mode: "stand", expr: "shock", look: -1, headTilt: 4 }, t, 1, 1);
      // glowing green water stream + drip
      out.fx.push({ key: "greenStream", cw: 80, ch: 200, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#a8ff8a"); gr.addColorStop(1, "#2fbf5a"); g.fillStyle = gr; g.fillRect(30, 0, 20, 200); }, x: B.x + 0.55, y: 0.72, z: B.z - 0.86, w: 0.1, h: 0.4 });
      glowCard(out, B.x + 0.55, 0.85, B.z - 0.84, 1.4, 1.4);
      for (let i = 0; i < 4; i++) { const u = ((t * 1.4 + i * 0.3) % 1); out.fx.push({ key: "greenDrip", cw: 60, ch: 100, draw: (p) => p.ell(30, 40, 8, 12, "#8affb0", 2), x: B.x + 0.55 + (i - 1.5) * 0.12, y: 0.95 - u * 0.4, z: B.z - 0.85, w: 0.05, h: 0.08 }); }
      break;
    }
    case 22: {
      bBudi(cam, out, 1.6, 0.12, -2.05, { mode: "sit", seat: 110, expr: "smile", look: 0 }, t, 1, 0.62);
      phone(out, "tiktok", 1.58, 0.74, -1.95, 0.13, 0.06);
      glowCard(out, 1.58, 0.78, -1.92, 0.4, 0.52);
      break;
    }
    default: {
      // 23: clean reset. Same bathroom, phone: Wi-Fi off, mobile data five bars.
      bBudi(cam, out, B.x - 0.42, 0.02, B.z - 0.78, { mode: "sit", seat: 150, expr: "smile_closed", look: 0 }, t, 1, 1);
      phone(out, "data", B.x - 0.18, 1.06, B.z - 0.42, 0.26, -0.05);
      glowCard(out, B.x - 0.18, 1.08, B.z - 0.4, 0.8, 1.1);
      if (t > 84.7) out.fx.push({ key: "ding", cw: 200, ch: 200, draw: (p) => { p.stroke([[40, 100], [100, 100]], 8, "#fff"); p.stroke([[70, 40], [70, 160]], 8, "#fff"); }, x: B.x + 0.3, y: 1.45, z: B.z - 0.4, w: 0.28, h: 0.28, soft: true });
      break;
    }
  }
  return out;
};

// ---------------- extra drawings used above ----------------
const wifiBadDraw = (lit: boolean) => (p: Pen) => {
  wifiIcon(p, 160, 170, 1.1, lit ? "#ffffff" : "#d9d9e2", 3);
  p.stroke([[110, 120], [210, 220]], 16, "#ffffff");
  p.stroke([[110, 120], [210, 220]], 9, "#ff4444");
  p.ell(160, 160, 120, 120, null, 8);
};
const wifiGoodDraw = (u: number) => (p: Pen) => {
  const g = p.g; g.globalAlpha = (1 - u) * 0.9;
  wifiIcon(p, 160, 160, 0.8 + u * 0.5, "#eaffff", 3);
  g.globalAlpha = 1;
};
const foamDraw = (p: Pen) => {
  // 220 x 220: one pyramid foam panel
  const g = p.g;
  p.poly([[8, 8], [212, 8], [212, 212], [8, 212]], "#8d99a8", 7);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    const cx = 36 + x * 68, cy = 36 + y * 68;
    p.poly([[cx - 34, cy + 34], [cx + 34, cy + 34], [cx, cy - 34]], "#a5b2c0", 4);
    p.poly([[cx - 34, cy + 34], [cx, cy + 34], [cx, cy - 34]], "#8d99a8", 0);
  }
};
