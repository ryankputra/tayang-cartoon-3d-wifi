// Timeline for "Blocky World: Rahasia Sinyal Wi-Fi" (Cartoon 3D world style).
// The 23 beats follow AGENTS.md. Times are frames at 30 fps; the voice-over is public/voice/voice.mp3 (86.6 s, unchanged).
// Grammar: "Jadi ..." is always a hard cut to a new shot; "tapi ..." continues the shot with a push-in, and its
// consequence lands 0-3 frames BEFORE the word. Every hold creeps; rolls 4-5 deg; impacts flip-shake for 7 frames.
export const FPS = 30;
export const TOTAL = 2598;
export const BATH = { x: 100, z: 0 }; // the small bathroom (own set, far from the street)
export const HOME = { x: 0, z: -5.5 }; // Budi's house front wall on the street set
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export type Look = "day" | "golden" | "dusk" | "night" | "dark" | "inside";
export type Shot = {
  id: number; a: number; b: number; look: Look; set: "bath" | "street";
  /** key story times inside the beat (seconds from the video start) */
  tapi?: number; beat?: number;
};
export const BEATS: Shot[] = [
  { id: 1, a: 0, b: 108, look: "inside", set: "bath" }, // hook: bathroom, phone, dead Wi-Fi
  { id: 2, a: 108, b: 141, look: "inside", set: "bath" }, // "Kita benerin."
  { id: 3, a: 141, b: 216, look: "day", set: "street" }, // sledgehammer vs the bathroom wall
  { id: 4, a: 216, b: 333, look: "day", set: "street", tapi: 8.15 }, // neighbour through the hole
  { id: 5, a: 333, b: 432, look: "golden", set: "street" }, // one-way mirror
  { id: 6, a: 432, b: 579, look: "golden", set: "street", tapi: 15.4 }, // mirror burns the washing
  { id: 7, a: 579, b: 681, look: "golden", set: "street" }, // concrete dome descends
  { id: 8, a: 681, b: 720, look: "golden", set: "street" }, // the last sun edge
  { id: 9, a: 720, b: 852, look: "dark", set: "street", tapi: 24.0 }, // darkness, candles
  { id: 10, a: 852, b: 969, look: "night", set: "street" }, // stadium floodlights
  { id: 11, a: 969, b: 1113, look: "night", set: "street", tapi: 33.0 }, // mosquito concert
  { id: 12, a: 1113, b: 1203, look: "night", set: "street" }, // ancient frogs
  { id: 13, a: 1203, b: 1338, look: "night", set: "street", tapi: 40.75 }, // croaking breaks glass
  { id: 14, a: 1338, b: 1452, look: "night", set: "street" }, // acoustic foam
  { id: 15, a: 1452, b: 1563, look: "night", set: "street", tapi: 49.35 }, // silence, zero bars
  { id: 16, a: 1563, b: 1665, look: "inside", set: "bath" }, // LAN cable into the closet
  { id: 17, a: 1665, b: 1764, look: "inside", set: "bath", tapi: 56.1 }, // trip over the cable
  { id: 18, a: 1764, b: 1863, look: "dusk", set: "street" }, // private satellite
  { id: 19, a: 1863, b: 2001, look: "dusk", set: "street", tapi: 63.3 }, // the bill kills the block
  { id: 20, a: 2001, b: 2094, look: "night", set: "street" }, // mini reactor
  { id: 21, a: 2094, b: 2256, look: "inside", set: "bath", tapi: 71.1 }, // green tap water
  { id: 22, a: 2256, b: 2427, look: "night", set: "street" }, // epic wide + tiny closet
  { id: 23, a: 2427, b: TOTAL, look: "inside", set: "bath" }, // reset: Wi-Fi off, data on
];

export const shotAt = (f: number) => BEATS.find((s) => f >= s.a && f < s.b) ?? BEATS[BEATS.length - 1];
export const beatAt = (f: number) => shotAt(f).id;

/** the light actually used: the dome closes in shot 8, the block dies in shot 19 */
export const lookFor = (id: number, f: number): Look => {
  if (id === 8 && f >= at(23.94)) return "dark";
  if (id === 19 && f >= at(63.32)) return "dark";
  return BEATS[id - 1].look;
};

/** 3-frame fade to black that closes shot 8 (the dome shuts on the last light) */
export const fadeAt = (f: number): number => {
  const a = at(23.9), b = at(24.0) + 1;
  return f >= a && f < b ? clamp01((f + 1 - a) / (b - a)) : 0;
};

/** consequence frames: 0-3 frames before "tapi" (or the beat's own hook word) */
export const at = (sec: number) => Math.round(sec * FPS);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const C = (pos: V3, look: V3, fov = 42, roll = 0): Cam => ({ pos, look, fov, roll });
/** creep toward the look point: 1 = start, <1 = closer */
const push = (c: Cam, k: number): Cam => ({
  pos: [c.look[0] + (c.pos[0] - c.look[0]) * k, c.look[1] + (c.pos[1] - c.look[1]) * k, c.look[2] + (c.pos[2] - c.look[2]) * k],
  look: c.look, fov: c.fov, roll: c.roll,
});
const lerpC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => mix(v, b.pos[i], k)) as V3, look: a.look.map((v, i) => mix(v, b.look[i], k)) as V3,
  fov: mix(a.fov, b.fov, k), roll: mix(a.roll, b.roll, k),
});

const B = BATH;
const bathCam = (u: number): Cam => {
  // glide in from the door, slight roll, creeping all the way (aimed at Budi, not at the room centre)
  const c = lerpC(C([B.x + 0.3, 1.68, B.z + 2.4], [B.x - 0.34, 1.05, B.z - 0.75], 44, 0.075),
    C([B.x + 0.2, 1.54, B.z + 1.75], [B.x - 0.32, 1.12, B.z - 0.75], 40, 0.04), glide(u));
  return push(c, 1 - 0.05 * u);
};

/** per-beat camera. f is the absolute frame. */
export const camAt = (id: number, f: number): Cam => {
  const s = BEATS[id - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const e = glide(u);
  switch (id) {
    case 1: return bathCam(u);
    case 2: return push(C([B.x + 0.16, 1.5, B.z + 1.55], [B.x - 0.36, 1.14, B.z - 0.7], 36, -0.07), 1 - 0.08 * e);
    case 3: {
      // low side view of the hammer wall
      const a = C([3.6, 1.05, 2.6], [-1.2, 1.55, HOME.z], 44, 0.06);
      const b = C([2.4, 1.15, 1.4], [-1.2, 1.6, HOME.z], 40, -0.05);
      return push(lerpC(a, b, e), 1 - 0.05 * u);
    }
    case 4: {
      // phone close -> the hole (two framings, hard reframe at the "tapi" beat)
      const hole = C([-1.4, 1.35, 1.9], [-1.4, 1.3, HOME.z], 38, 0.07);
      const phone = C([0.5, 1.35, 1.6], [0, 1.25, 1.3], 40, 0.03);
      return push(u < 0.34 ? phone : hole, 1 - 0.07 * u);
    }
    case 5: {
      // slow slide along the mirror as it is mounted
      const a = C([-4.6, 1.5, 0.9], [-1.0, 1.35, HOME.z], 42, 0.06);
      const b = C([1.15, 1.45, 1.5], [-0.7, 1.3, HOME.z + 0.1], 40, 0.02);
      return push(lerpC(a, b, e), 1 - 0.05 * u);
    }
    case 6: {
      // orbit the washing line, then the beam
      const a = C([3.2, 1.9, 5.2], [7.4, 1.5, 2.6], 44, 0.07);
      const b = C([11.6, 2.1, 4.6], [7.4, 1.4, 2.4], 42, -0.04);
      return push(c0(lerpC(a, b, e), u), 1 - 0.05 * u);
    }
    case 7: {
      // wide outside the dome: it falls over the block, rim and skyline stay in frame
      const y = mix(21, 15, Math.min(1, u * 1.05));
      return push(C([9, y, 72], [0, mix(13, 6, u), -4], 42, 0.05), 1 - 0.02 * u);
    }
    case 8: return push(C([2, 8.5, 12], [-6, 20, -30], 44, -0.06), 1 - 0.05 * u);
    case 9: {
      // dark corridor glide (phone light): held back far enough that all five candles read
      const a = C([4.01, 1.68, 5.9], [0.0, 1.3, -2.6], 50, 0.08);
      const b = C([3.06, 1.6, 5.11], [0.02, 1.26, -2.8], 52, 0.03);
      return push(lerpC(a, b, e), 1 - 0.03 * u);
    }
    case 10: {
      // crane up as the floodlights grow: the two far towers and their heads stay in frame
      const c = C([4.4, mix(1.5, 6.6, e), mix(11.5, 14.5, e)], [0.3, mix(3.4, 6.1, e), -8.5], 52, 0.06);
      return push(c, 1 - 0.04 * u);
    }
    case 11: {
      // wide, then push into the swarm
      const a = C([0.5, 3.2, 13.5], [0.6, 4.6, -2], 50, 0.05);
      const b = C([1.9, 4.6, 3.6], [1.1, 5.2, -1.2], 40, -0.04);
      return push(lerpC(a, b, glide(clamp01((u - 0.3) / 0.7))), 1 - 0.05 * u);
    }
    case 12: {
      // low angle, Budi scattering frogs
      const c = C([2.1, 0.72, 4.2], [0, 0.75, -1], 38, 0.07);
      return push(c, 1 - 0.07 * u);
    }
    case 13: {
      // croak, crack, hands on ears (three quick framings cut by f)
      const third = Math.floor((f - s.a) / ((s.b - s.a) / 3));
      if (third === 0) return push(C([-0.2, 1.5, 3.4], [0, 1.1, -2], 40, -0.08), 1 - 0.06 * u);
      if (third === 1) return push(C([5.4, 1.6, 2.6], [1.4, 1.3, -3], 40, 0.09), 1 - 0.06 * u);
      return push(C([1.4, 1.3, 4.0], [0, 1.25, -1], 42, 0.03), 1 - 0.08 * u);
    }
    case 14: {
      // glide along the foam wall
      const a = C([-5.4, 1.55, 2.4], [-1.5, 1.4, HOME.z], 42, 0.06);
      const b = C([2.0, 1.5, 2.2], [0, 1.35, HOME.z], 40, 0.03);
      return push(lerpC(a, b, e), 1 - 0.06 * u);
    }
    case 15: {
      // dead quiet: Budi shouts, phone has no bars
      return push(C([0.7, 1.45, 3.1], [0, 1.25, -1], 36, -0.05), 1 - 0.05 * u);
    }
    case 16: {
      // tracking the orange cable from the router into the closet
      const a = C([B.x + 0.5, 1.3, B.z + 2.3], [B.x + 0.2, 0.35, B.z + 0.3], 46, 0.05);
      const b = C([B.x + 0.1, 1.05, B.z + 1.0], [B.x, 0.5, B.z - 1.0], 42, 0.02);
      return push(lerpC(a, b, e), 1 - 0.04 * u);
    }
    case 17: {
      // handheld-ish, trip
      const trip = clamp01((f - at(56.1)) / 20);
      return push(C([B.x + 0.4 + 0.1 * trip, 1.35 - 0.2 * trip, B.z + 1.9], [B.x, 1.0, B.z - 0.9], 44 + 4 * trip, 0.06 - 0.12 * trip), 1 - 0.03 * u);
    }
    case 18: {
      // crane from the street up to the dish
      const c = lerpC(C([4.5, 3.4, 6.5], [0, 6.4, -8.5], 46, 0.06), C([3.2, 6.4, 3.0], [0, 6.9, -9], 40, 0.02), e);
      return push(c, 1 - 0.04 * u);
    }
    case 19: {
      // the giant bill above the roof, then the blackout
      const cut = f - at(63.3);
      if (cut < 6) return push(C([4.0, 7.7, 8.6], [0.4, 7.3, -8.5], 46, 0.07), 1 - 0.05 * u);
      return push(C([3.6, 7.5, 9.0], [0.2, 6.7, -8.5], 48, -0.03), 1 - 0.02 * u);
    }
    case 20: {
      // 180 deg orbit of the mini reactor (in the backyard behind the house)
      const ang = mix(0.35, Math.PI - 0.35, e);
      const r = 8.6;
      return push(C([Math.sin(ang) * r, 2.3, -20 + Math.cos(ang) * r], [0, 4.4, -20], 44, mix(0.06, -0.05, e)), 1 - 0.04 * u);
    }
    case 21: {
      // push in to the green tap, then his face
      if (u < 0.55) return push(C([B.x + 0.5, 1.55, B.z + 1.1], [B.x + 0.55, 0.95, B.z - 0.9], 44, 0.06), 1 - 0.1 * (u / 0.55));
      // his face, with the crown of the head and the cap kept inside the framing
      return push(C([B.x + 0.28, 1.5, B.z + 1.2], [B.x, 1.34, B.z - 0.55], 40, -0.05), 1 - 0.04 * ((u - 0.55) / 0.45));
    }
    case 22: {
      // wide epic first (billboard, reactor, dome, floodlights), then the crane drifts in on the tiny closet
      const wide = C([1.2, mix(2.1, 2.7, e), mix(11.6, 10.6, e)], [0.9, mix(4.0, 4.6, e), -7], 52, -0.05);
      const close = C([1.95, 1.15, 2.5], [1.62, 0.74, -2.1], 44, -0.03);
      return push(lerpC(wide, close, glide(clamp01((u - 0.5) / 0.5))), 1 - 0.03 * u);
    }
    default: {
      // 23: clean hard cut back to the little bathroom, hold 1.5 s, freeze + flash
      return push(C([B.x + 0.42, 1.56, B.z + 2.45], [B.x - 0.34, 1.1, B.z - 0.7], 46, 0.07), 1 - 0.05 * u);
    }
  }
};
/** tiny helper so shot 6 can keep its roll direction while gliding */
const c0 = (c: Cam, u: number): Cam => ({ ...c, roll: mix(0.07, -0.04, glide(u)) });

// impact flip-shakes (palu hits, glass break, transformer blast). 3 px at 720p, decays over 7 frames.
const KICKS: [number, number][] = [[at(5.5), 1.0], [at(5.95), 1.2], [at(5.1), 0.7], [at(40.8), 1.3], [at(41.0), 1.5], [at(63.3), 2.0], [at(63.36), 1.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

/** camera with the impact shake applied (called by the world each frame) */
export const camShake = (id: number, f: number): Cam => {
  const c = camAt(id, f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; cInf: number; focus?: V3 };
const bEyes = (id: number): V3 => {
  const b = BEATS[id - 1], u = b.id === 2 || b.id === 1 ? 1 : 1;
  return b.set === "bath" ? [B.x, 1.25, B.z - 0.6] : [0, 1.3, 0];
};
export const DOF: Dof[] = [
  { f: 0, cInf: 15, focus: bEyes(1) },
  { f: 108, cInf: 16, focus: bEyes(2) },
  { f: 141, cInf: 0 },
  { f: 216, cInf: 13, focus: [-1.4, 1.3, HOME.z + 0.2] },
  { f: 333, cInf: 10, focus: [-1.2, 1.3, HOME.z + 0.2] },
  { f: 432, cInf: 9, focus: [7.4, 1.5, 2.6] },
  { f: 579, cInf: 0 },
  { f: 681, cInf: 0 },
  { f: 720, cInf: 12, focus: [0, 1.1, 0] },
  { f: 852, cInf: 0 },
  { f: 969, cInf: 0 },
  { f: 1113, cInf: 8, focus: [0, 0.8, 1] },
  { f: 1203, cInf: 10, focus: [0, 1.3, 0] },
  { f: 1338, cInf: 6, focus: [-1.5, 1.3, HOME.z] },
  { f: 1452, cInf: 12, focus: [0, 1.25, 0] },
  { f: 1563, cInf: 12, focus: [B.x, 0.6, B.z + 0.2] },
  { f: 1665, cInf: 10, focus: [B.x, 1.0, B.z - 0.7] },
  { f: 1764, cInf: 5, focus: [0, 6.5, -8.5] },
  { f: 1863, cInf: 0 },
  { f: 2001, cInf: 6, focus: [0, 4, -20] },
  { f: 2094, cInf: 11, focus: [B.x, 1.0, B.z - 0.6] },
  { f: 2256, cInf: 0 },
  { f: 2427, cInf: 13, focus: bEyes(23) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  return DOF[i];
};
export const focusAt = (id: number, f: number): V3 => dofAt(f).focus ?? camAt(id, f).look;

/** white flash frames: the hook's impact, and the final freeze */
export const FLASHES: [number, number][] = [[108, 3], [at(63.3), 2], [2560, 8]];
export const flashAt = (f: number) => {
  for (const [f0, n] of FLASHES) if (f >= f0 && f < f0 + n) return 1 - (f - f0) / n;
  return 0;
};
