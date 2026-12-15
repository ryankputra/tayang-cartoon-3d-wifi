// Painted canvas textures for the Wi-Fi world: bathroom tiles, stucco, concrete, the two allowed signs,
// the giant bill, mirror glass and the soft glow/smoke cards.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

const hex = (n: number) => "#" + n.toString(16).padStart(2, "0");

/** bathroom wall: glazed pale-aqua tiles, dark grout, a few hairline cracks */
export const bathWallHD = () => ctex("wifiBathWall", 768, 768, (g, r) => {
  g.fillStyle = "#b9c9cc"; g.fillRect(0, 0, 768, 768);
  const N = 6, s = 768 / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.9 + r() * 0.1;
    g.fillStyle = "#" + [0xdd, 0xee, 0xef].map((c) => hex(Math.round(c * v))).join("");
    g.fillRect(x * s + 4, y * s + 4, s - 8, s - 8);
    g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(x * s + 6, y * s + 6, s - 12, 6);
    g.fillStyle = "rgba(90,120,130,0.14)"; g.fillRect(x * s + 6, (y + 1) * s - 18, s - 12, 10);
  }
  g.strokeStyle = "rgba(60,80,88,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    let x = r() * 768, y = r() * 768;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 46; y += r() * 34; g.lineTo(x, y); }
    g.stroke();
  }
});

/** bathroom floor: warm terracotta / cream checker tiles */
export const bathFloorHD = () => ctex("wifiBathFloor", 768, 768, (g, r) => {
  g.fillStyle = "#9a8371"; g.fillRect(0, 0, 768, 768);
  const N = 4, s = 768 / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dark = (x + y) % 2 === 0, v = 0.92 + r() * 0.1;
    const base = dark ? [0xc2, 0x6f, 0x4c] : [0xe8, 0xd6, 0xb6];
    g.fillStyle = "#" + base.map((c) => hex(Math.min(255, Math.round(c * v)))).join("");
    g.fillRect(x * s + 5, y * s + 5, s - 10, s - 10);
    g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(x * s + 8, y * s + 8, s - 16, 8);
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(60,40,30,${0.03 + r() * 0.05})`;
    g.fillRect(r() * 768, r() * 768, 2 + r() * 5, 2 + r() * 5);
  }
});

/** house stucco: warm cream paint with brush drags */
export const stuccoHD = () => ctex("wifiStucco", 512, 512, (g, r) => {
  g.fillStyle = "#f0d6ad"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const a = 0.02 + r() * 0.06;
    g.strokeStyle = r() < 0.5 ? `rgba(255,250,235,${a})` : `rgba(140,110,80,${a})`;
    g.lineWidth = 1 + r() * 3;
    const x = r() * 512, y = r() * 512, l = 8 + r() * 46;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 4); g.stroke();
  }
  g.fillStyle = "rgba(120,95,70,0.08)";
  for (let i = 0; i < 5; i++) g.fillRect(0, r() * 512, 512, 2 + r() * 3);
});

/** dome / tower concrete: formwork panels, tie holes, rain stains */
export const concreteHD = () => ctex("wifiConcrete", 1024, 1024, (g, r) => {
  g.fillStyle = "#9aa0a3"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.05})` : `rgba(40,44,50,${0.02 + r() * 0.06})`;
    g.fillRect(r() * 1024, r() * 1024, 1 + r() * 6, 1 + r() * 4);
  }
  g.strokeStyle = "rgba(50,54,60,0.32)"; g.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    g.beginPath(); g.moveTo((i * 1024) / 4, 0); g.lineTo((i * 1024) / 4, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, (i * 1024) / 4); g.lineTo(1024, (i * 1024) / 4); g.stroke();
  }
  g.fillStyle = "rgba(35,38,44,0.5)";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++)
    for (const [dx, dy] of [[30, 30], [226, 226]]) g.beginPath(), g.arc(x * 256 + dx, y * 256 + dy, 7, 0, 7), g.fill();
  g.fillStyle = "rgba(30,34,40,0.1)";
  for (let i = 0; i < 26; i++) { const x = r() * 1024; g.fillRect(x, r() * 400, 3 + r() * 9, 300 + r() * 600); }
});

/** the giant electricity bill: white paper, rows of illegible print, one red total */
export const billHD = () => ctex("wifiBill", 512, 1024, (g, r) => {
  g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = "#2b3f66"; g.fillRect(0, 0, 512, 90);
  g.fillStyle = "#f4f0e4"; g.fillRect(28, 30, 200, 12); g.fillRect(28, 52, 130, 10);
  g.fillStyle = "#8a97a8";
  for (let y = 130; y < 760; y += 34) g.fillRect(34, y, (0.35 + r() * 0.55) * 430, 8);
  g.fillStyle = "rgba(90,100,110,0.5)";
  for (let y = 130; y < 760; y += 68) g.fillRect(34, y + 14, 430, 3);
  g.fillStyle = "#c9ccd2"; g.fillRect(0, 800, 512, 6);
  g.fillStyle = "#b8322f"; g.fillRect(34, 838, 444, 110);
  g.fillStyle = "#f4f0e4"; g.fillRect(54, 872, 240, 18); g.fillRect(54, 902, 150, 14);
  g.beginPath(); g.arc(410, 894, 40, 0, 7); g.fillStyle = "#8f2020"; g.fill();
  g.strokeStyle = "#f4f0e4"; g.lineWidth = 6; g.beginPath(); g.arc(410, 894, 30, 0, 7); g.stroke();
  g.fillStyle = "#7c8794"; for (let i = 0; i < 6; i++) g.fillRect(34, 970 + i * 8, 380 - i * 30, 4);
});

/** the little interrogation-room sign (one of the two allowed texts) */
export const signHD = () => ctex("wifiSign", 512, 160, (g) => {
  g.fillStyle = "#e7e0cd"; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = "#2c2c33"; g.lineWidth = 14; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = "#2c2c33"; g.font = "bold 56px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("INTEROGASI", 256, 82);
  g.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 20; y < 160; y += 22) g.fillRect(18, y, 476, 2);
});

/** the sarcastic billboard (the other allowed text) */
export const selamatHD = () => ctex("wifiSelamat", 1024, 384, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 384);
  gr.addColorStop(0, "#b9302c"); gr.addColorStop(1, "#7f1f2a"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = "#f6d98a"; g.lineWidth = 14; g.strokeRect(12, 12, 1000, 360);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = ["#f7cf5f", "#f4f1e8", "#7fd0e8", "#f59a5a"][i % 4];
    g.globalAlpha = 0.5 + r() * 0.4;
    g.save(); g.translate(r() * 1024, r() * 384); g.rotate(r() * 3); g.fillRect(-5, -5, 10, 10); g.restore();
  }
  g.globalAlpha = 1;
  g.fillStyle = "#f7cf5f"; g.font = "bold 168px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 16; g.strokeStyle = "#4a1018"; g.strokeText("SELAMAT", 512, 188);
  g.fillText("SELAMAT", 512, 188);
  g.fillStyle = "#f4f1e8"; g.font = "bold 34px Arial, sans-serif"; g.fillText("★★★", 512, 306);
  // two cartoon stars
  for (const [x, y, s] of [[90, 80, 1], [934, 300, 0.8]] as const) {
    g.fillStyle = "#f7cf5f"; g.beginPath(); g.moveTo(x, y - 38 * s); g.lineTo(x + 12 * s, y - 12 * s); g.lineTo(x + 40 * s, y - 12 * s);
    g.lineTo(x + 18 * s, y + 4 * s); g.lineTo(x + 26 * s, y + 32 * s); g.lineTo(x, y + 16 * s); g.lineTo(x - 26 * s, y + 32 * s);
    g.lineTo(x - 18 * s, y + 4 * s); g.lineTo(x - 40 * s, y - 12 * s); g.lineTo(x - 12 * s, y - 12 * s); g.closePath(); g.fill();
  }
});

/** one-way mirror glass: cool vertical gradient with painted streaks */
export const glassHD = () => ctex("wifiGlass", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 512, 512);
  gr.addColorStop(0, "#9fd2d6"); gr.addColorStop(0.45, "#6fb3c2"); gr.addColorStop(0.7, "#4d8fa6"); gr.addColorStop(1, "#2f6d8c");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 14;
  for (const x of [70, 130, 300, 380]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x - 90, 500); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, 0, 512, 90);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 20 + r() * 80); }
});

/** soft round glow (light pools, lamp halos, candle light) */
export const glowTex = () => ctex("wifiGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.7, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** soft smoke puff */
export const smokeTex = () => ctex("wifiSmoke", 256, 256, (g) => {
  for (const [x, y, rr, a] of [[128, 150, 80, 0.55], [90, 120, 64, 0.5], [170, 118, 62, 0.45], [130, 90, 48, 0.4]] as const) {
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, `rgba(210,210,218,${a})`); gr.addColorStop(1, "rgba(210,210,218,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
});

/** acoustic foam: a grid of shaded pyramids (beat 14 turns the whole house into a studio) */
export const foamHD = () => ctex("wifiFoam", 512, 512, (g) => {
  g.fillStyle = "#6f7b8a"; g.fillRect(0, 0, 512, 512);
  const N = 4, s = 512 / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = x * s + s / 2, cy = y * s + s / 2, r = s * 0.47;
    const apex: [number, number] = [cx, cy - r], left: [number, number] = [cx - r, cy], right: [number, number] = [cx + r, cy], bot: [number, number] = [cx, cy + r], mid: [number, number] = [cx, cy];
    for (const [a, b, col] of [[apex, left, "#a9b5c3"], [apex, right, "#8b97a6"], [left, bot, "#76828f"], [right, bot, "#626d7a"]] as const) {
      g.fillStyle = col; g.beginPath(); g.moveTo(mid[0], mid[1]); g.lineTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.closePath(); g.fill();
    }
    g.strokeStyle = "rgba(40,46,58,0.4)"; g.lineWidth = 2; g.strokeRect(x * s + 2, y * s + 2, s - 4, s - 4);
  }
});

/** three.repeat helper for tiled concrete */
export const tiled = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c;
};
