// Light/look presets for the Wi-Fi short: the template's day and golden plus the four this story needs
// (inside = tungsten bathroom, dusk = satellite evening, night = floodlight night, dark = candle dark).
// Field contracts are the template's (bridge/lights.ts): the world reads LIGHTS_ALL, post reads GRADE_FOR.
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GRADE_DAY2, GRADE_GOLDEN2, GradeParams } from "../bridge/grade";
import { Look } from "./story";

const inside: LightPreset = {
  ...LIGHTS.day, az: 155, el: 46,
  lit: [1.42, 1.26, 1.1], shade: [0.42, 0.39, 0.54], lift: [0.03, 0.035, 0.07], lambert: 0.45, sideK: 0.9, term: 0.32,
  charTint: [1.0, 0.95, 0.9], charShade: 0.9, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.98],
  blob: [0.5, 0.46, 0.6], actorShadow: false,
  top: "#5d7d8f", hor: "#cfdde8", skyCurve: [0, 0.5, 0.8], fog: "#b9c6d6", fogNear: 10, fogFar: 60,
  sunCol: "#fff1d8", sunI: 1.5, sky: "#eaf2fb", ground: "#9a8168", hemiI: 0.9,
  bias: -0.00025, normalBias: 0.012,
};

const day: LightPreset = { ...LIGHTS.day, az: 145, el: 42, hemiI: 0.62 };
/** golden keeps the low sun in front (the flare, the burning washing) but the shaded facade picks up warm bounce,
 *  not the template's violet: the story's walls fill the frame for 4 beats. */
const golden: LightPreset = { ...LIGHTS.golden, shade: [0.66, 0.4, 0.3], hemiI: 0.8 };

const dusk: LightPreset = {
  ...LIGHTS.golden, az: 12, el: 10,
  lit: [1.34, 0.7, 0.46], shade: [0.2, 0.18, 0.36], lift: [0.05, 0.05, 0.16], lambert: 0.35, sideK: 0.84, term: 0.1,
  charTint: [1.0, 0.8, 0.62], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.85, 0.81, 0.97],
  blob: [0.7, 0.68, 0.9], actorShadow: true,
  top: "#5f518c", hor: "#ffb27c", skyCurve: [0.05, 0.6, 1.0], fog: "#e8a489", fogNear: 35, fogFar: 300,
  sunCol: "#ff9d5c", sunI: 4.4, sky: "#dcb4b4", ground: "#8a6a60", hemiI: 0.55,
  bias: -0.0005, normalBias: 0.025,
};

const night: LightPreset = {
  ...LIGHTS.day, az: 42, el: 58,
  lit: [0.72, 0.8, 1.02], shade: [0.13, 0.145, 0.3], lift: [0.02, 0.025, 0.09], lambert: 0.32, sideK: 0.8, term: 0.26,
  charTint: [0.86, 0.9, 1.0], charShade: 0.82, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.8, 0.84, 1.0],
  blob: [0.3, 0.32, 0.5], actorShadow: false,
  top: "#1b2246", hor: "#33406a", skyCurve: [0, 0.5, 0.9], fog: "#1b2340", fogNear: 18, fogFar: 190,
  sunCol: "#a8c4ff", sunI: 1.4, sky: "#33406a", ground: "#242a42", hemiI: 0.6,
  bias: -0.0003, normalBias: 0.015,
};

const dark: LightPreset = {
  ...night,
  lit: [0.46, 0.35, 0.27], shade: [0.09, 0.09, 0.16], lift: [0.02, 0.014, 0.04], term: 0.3,
  charTint: [1.0, 0.84, 0.72], charShade: 0.74, charGrad: 0.05, bodyGrad: 0.16, sideTint: [0.9, 0.82, 0.98],
  blob: [0.32, 0.26, 0.3],
  top: "#141226", hor: "#2a2230", fog: "#141018", fogNear: 8, fogFar: 60,
  sunCol: "#ffb066", sunI: 0.55, sky: "#2a2230", ground: "#1c1620", hemiI: 0.45,
};

export const LIGHTS_ALL: Record<Look, LightPreset> = { ...LIGHTS, day, golden, inside, dusk, night, dark };

const insideLook: WorldLook = {
  ...LOOK.day,
  sky: { c: ["#dbe6f2", "#cfddeb", "#b9cbe0", "#a9bdd8", "#96aecd"], e: [0, 5, 20, 45, 80] },
  cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
  bounce: [0.02, 0.03, 0.05], sat: 1.0,
};
const duskLook: WorldLook = {
  ...LOOK.golden,
  sky: { c: ["#ffb27c", "#f39a86", "#cd7f9e", "#8f6fa8", "#4a4a86"], e: [0, 6, 16, 32, 60] },
  cloud: { lit: "#ffd2a8", mid: "#ef9c94", shade: "#a98fc4" },
  bounce: [0.04, 0.02, 0.0], sat: 1.08,
};
const nightLook: WorldLook = {
  ...LOOK.day,
  sky: { c: ["#2a3358", "#202a4e", "#182244", "#101833", "#0b1024"], e: [0, 6, 18, 40, 80] },
  cloud: { lit: "#586590", mid: "#3b466e", shade: "#242c4c" },
  bounce: [0, 0, 0.02], sat: 1.04,
};
const darkLook: WorldLook = {
  ...nightLook,
  sky: { c: ["#1a1828", "#151426", "#101020", "#0c0c18", "#07070f"], e: [0, 6, 18, 40, 80] },
  cloud: { lit: "#2c2c44", mid: "#20203a", shade: "#141428" },
  bounce: [0.01, 0.005, 0.005], sat: 0.94,
};
export const LOOK_ALL: Record<Look, WorldLook> = { ...LOOK, inside: insideLook, dusk: duskLook, night: nightLook, dark: darkLook };

export const GRADE_NIGHT: GradeParams = {
  ky: [0, 0.075, 0.2, 0.5, 0.78, 0.92, 1],
  sat: [0.95, 1.0, 1.06],
  tintS: [0.03, 0.005], tintM: [0.01, -0.003], tintH: [0.004, 0],
  vig: [0.24, 0.38],
};
export const GRADE_DARK: GradeParams = {
  ky: [0, 0.06, 0.17, 0.44, 0.72, 0.9, 1],
  sat: [0.9, 0.95, 1.0],
  tintS: [0.014, 0.006], tintM: [0.005, 0], tintH: [0, 0],
  vig: [0.3, 0.34],
};
export const GRADE_FOR: Record<Look, GradeParams> = {
  day: GRADE_DAY2, inside: GRADE_DAY2, golden: GRADE_GOLDEN2, dusk: GRADE_GOLDEN2, night: GRADE_NIGHT, dark: GRADE_DARK,
};
export const GRADE_STRENGTH: Record<Look, number> = { day: 1, inside: 0.85, golden: 1, dusk: 0.95, night: 1, dark: 1 };
