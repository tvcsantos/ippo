/* global Buffer, URL, console */
// Writes build/soundtrack.wav. Everything is synthesised here, so no samples or licences are involved.
import { mkdirSync, writeFileSync } from 'node:fs';
import * as cue from './cues.js';
const SR = 48000,
  N = Math.ceil(cue.DURATION * SR),
  TAU = Math.PI * 2;
const dry = [new Float32Array(N), new Float32Array(N)],
  send = [new Float32Array(N), new Float32Array(N)];
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
let seed = 7;
const noise = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
function put(at, length, gain, pan, wet, voice) {
  const start = Math.round((at + cue.OPENING) * SR),
    l = Math.cos(((pan + 1) * Math.PI) / 4),
    r = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0, n = Math.round(length * SR); i < n; i++) {
    const j = start + i;
    if (j < 0) continue;
    if (j >= N) break;
    const v = voice(i / SR, i) * gain;
    dry[0][j] += v * l;
    dry[1][j] += v * r;
    send[0][j] += v * l * wet;
    send[1][j] += v * r * wet;
  }
}
const kalimba = (at, midi, gain = 0.16, pan = 0) => {
  const f = hz(midi);
  put(
    at,
    2,
    gain,
    pan,
    0.5,
    (t) =>
      Math.min(1, t / 0.002) *
      (Math.sin(TAU * f * t) * Math.exp(-t * 3.6) +
        0.28 * Math.sin(TAU * f * 2.01 * t) * Math.exp(-t * 7) +
        0.16 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 26)),
  );
};
const pad = (at, length, notes, gain = 0.03) =>
  notes.forEach((m, k) => {
    const f = hz(m);
    put(at, length + 1, gain, k % 2 ? 0.5 : -0.5, 0.6, (t) => {
      const env =
        Math.min(1, t / 0.7) * (t > length ? Math.max(0, 1 - (t - length)) : 1);
      return (
        env *
        (Math.sin(TAU * f * t) +
          0.5 * Math.sin(TAU * f * 1.003 * t + 1) +
          0.18 * Math.sin(TAU * f * 2 * t))
      );
    });
  });
const bass = (at, midi, length = 1.1, gain = 0.17) => {
  const f = hz(midi);
  put(
    at,
    length,
    gain,
    0,
    0.05,
    (t) =>
      Math.min(1, t / 0.01) *
      Math.exp(-t * 2) *
      Math.min(1, (length - t) / 0.05) *
      (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t)),
  );
};
/** A pebble landing on a pebble, tuned so that hops play a melody. */
const stone = (at, midi, gain = 0.3, pan = 0) => {
  const f = hz(midi);
  put(
    at,
    0.5,
    gain,
    pan,
    0.45,
    (t) =>
      Math.min(1, t / 0.0008) *
      (Math.sin(TAU * f * t * (1 + 0.05 * Math.exp(-t * 90))) *
        Math.exp(-t * 16) +
        0.45 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 42) +
        0.25 * noise() * Math.exp(-t * 260)),
  );
};
const shaker = (at, gain) => {
  let last = 0;
  put(at, 0.09, gain, 0.3, 0.1, (t) => {
    const n = noise(),
      v = n - last;
    last = n;
    return v * Math.min(1, t / 0.008) * Math.exp(-t * 55);
  });
};
const whoosh = (at) => {
  let a = 0,
    b = 0;
  put(at, 1, 0.5, 0, 0.3, (t) => {
    const c = 0.02 + 0.1 * Math.sin(Math.min(1, t / 0.9) * Math.PI);
    a += c * (noise() - a);
    b += c * (a - b);
    return b * Math.sin(Math.min(1, t / 0.95) * Math.PI) ** 2;
  });
};
const tap = (at) =>
  put(
    at,
    0.05,
    0.1,
    0.35,
    0.1,
    (t) => Math.sin(TAU * 1500 * t) * Math.exp(-t * 130),
  );
const right = (at) => {
  kalimba(at + 0.02, 81, 0.15, 0.3);
  kalimba(at + 0.13, 86, 0.17, 0.3);
};
const wrong = (at) => {
  kalimba(at + 0.02, 64, 0.2, 0.3);
  kalimba(at + 0.17, 61, 0.2, 0.3);
};

// 21 bars of 2.4 s in D. The mountain sits on B minor, and the path opens into D.
const B = {
  Bm: [47, [59, 62, 66, 69]],
  G: [43, [59, 62, 67, 69]],
  D: [38, [57, 62, 66, 69]],
  A: [45, [57, 61, 64, 69]],
  Em: [40, [59, 64, 67, 71]],
};
const bars = [
  'Bm',
  'G',
  'A',
  'D',
  'G',
  'D',
  'G',
  'D',
  'Em',
  'A',
  'D',
  'Bm',
  'G',
  'A',
  'Bm',
  'G',
  'D',
  'G',
  'A',
  'D',
  'D',
];
bars.forEach((name, i) => {
  const at = i * 2.4,
    [root, notes] = B[name];
  pad(at, 2.4, notes, i < 2 ? 0.02 : 0.021);
  if (i === 20) {
    bass(at, 38, 2.4);
    [62, 66, 69, 74, 78, 81].forEach((m, k) =>
      kalimba(at + k * 0.07, m, 0.13, k / 6 - 0.4),
    );
    return;
  }
  if (i < 2) {
    kalimba(at, notes[3] + 0, 0.1, -0.3);
    kalimba(at + 1.2, notes[1], 0.09, 0.3);
    return;
  }
  bass(at, root);
  if (i > 3) bass(at + 1.5, root, 0.7, 0.1);
  const quiet = i === 11 || i === 14 || i === 16;
  const order = [0, 2, 1, 3, 2, 1, 3, 2];
  order.forEach((n, k) => {
    if (!quiet || k % 2 === 0)
      kalimba(
        at + k * 0.3,
        notes[n] + (k === 3 || k === 6 ? 12 : 0),
        k % 4 ? 0.075 : 0.1,
        Math.sin(k * 2.1) * 0.5,
      );
  });
  if (i >= 5 && !quiet)
    for (let k = 0; k < 8; k++) shaker(at + k * 0.3, k % 2 ? 0.075 : 0.035);
});

// The logo that opens the video.
pad(-cue.OPENING, cue.OPENING, [57, 62, 66, 69], 0.02);
[62, 69, 74, 78].forEach((midi, i) =>
  kalimba(-cue.OPENING + 0.05 + i * 0.1, midi, 0.13, i * 0.2 - 0.3),
);

// The mountain comes down one stone at a time.
for (let slot = 1; slot <= 45; slot++)
  put(
    cue.mountainFalls + 0.1 + slot * 0.034 + 0.72,
    0.16,
    0.1 * (slot < 12 ? 1 : 0.6),
    Math.min(0.9, slot / 20 - 0.6),
    0.4,
    (
      (f) => (t) =>
        Math.sin(TAU * f * t) * Math.exp(-t * 42)
    )(hz([62, 64, 67, 69, 71, 74][(slot * 5) % 6] + (slot % 3 ? 0 : 12))),
  );
cue.trailHops.forEach((t, i) => stone(t, [62, 66, 69, 74][i], 0.3, -0.2));
kalimba(cue.logoIn, 74, 0.16);
kalimba(cue.logoIn, 81, 0.12);
kalimba(cue.logoIn + 0.6, 78, 0.14);
Object.values(cue.wipes).forEach((t) => whoosh(t));
cue.courseHops.forEach((t, i) =>
  stone(t, [62, 67, 69, 74][i], 0.3, i * 0.35 - 0.55),
);
cue.lessonHops.forEach((t, i) =>
  stone(t, [62, 64, 66, 69, 71, 74][i], 0.24, i * 0.12 - 0.6),
);
[...cue.lessonHops, ...cue.lessonRight, ...cue.orderMoves].forEach(tap);
cue.lessonRight.forEach(right);
[69, 74, 78, 81].forEach((m, i) =>
  kalimba(cue.lessonDone + i * 0.09, m, 0.14, 0.2),
);
stone(cue.lessonDone + 0.84, 74, 0.2);
const m = cue.mistake;
[m.pick, m.wrong, m.again, m.repick, m.right].forEach(tap);
wrong(m.wrong);
right(m.right);
stone(m.right + 0.96, 69, 0.22, -0.5);
kalimba(cue.reviewCard, 79, 0.12, 0.4);
kalimba(cue.reviewCard + 0.12, 83, 0.12, 0.4);
cue.memoryHops.forEach((t, i) =>
  stone(t, [74, 71, 69, 74][i], 0.26, 0.4 - i * 0.35),
);
right(cue.memoryHops.at(-1) + 0.05);
stone(38.1, 74, 0.18, -0.6);
cue.yoursLines
  .slice(0, 3)
  .forEach((t, i) => stone(t, [67, 69, 74][i], 0.28, 0.3));
kalimba(cue.yoursLines[3], 78, 0.13);
cue.endHops.forEach((t, i) =>
  stone(t, [62, 66, 69, 74][i], 0.3, i * 0.3 - 0.3),
);
stone(49.2, 74, 0.2, 0.5);

// A small feedback delay network gives the room.
const out = [0, 1].map((c) => {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({
    buf: new Float32Array(Math.round((d + c * 23) * 1.25)),
    i: 0,
    low: 0,
  }));
  const passes = [225, 556, 441].map((d) => ({
    buf: new Float32Array(d + c * 23),
    i: 0,
  }));
  return dry[c].map((x, n) => {
    let wet = 0;
    for (const k of combs) {
      const y = k.buf[k.i];
      k.low = y * 0.7 + k.low * 0.3;
      k.buf[k.i] = send[c][n] + k.low * 0.82;
      k.i = (k.i + 1) % k.buf.length;
      wet += y;
    }
    for (const k of passes) {
      const y = k.buf[k.i];
      k.buf[k.i] = wet + y * 0.5;
      k.i = (k.i + 1) % k.buf.length;
      wet = y - wet * 0.5;
    }
    const fade = Math.min(1, (N - n) / SR / 1.2);
    return Math.tanh((x + wet * 0.13) * 1.1) * fade;
  });
});
const data = Buffer.alloc(44 + N * 4);
data.write('RIFF', 0);
data.writeUInt32LE(36 + N * 4, 4);
data.write('WAVEfmt ', 8);
data.writeUInt32LE(16, 16);
data.writeUInt16LE(1, 20);
data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24);
data.writeUInt32LE(SR * 4, 28);
data.writeUInt16LE(4, 32);
data.writeUInt16LE(16, 34);
data.write('data', 36);
data.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let n = 0; n < N; n++)
  for (const c of [0, 1]) {
    const v = out[c][n];
    peak = Math.max(peak, Math.abs(v));
    data.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, v)) * 32767),
      44 + n * 4 + c * 2,
    );
  }
mkdirSync(new URL('build/', import.meta.url), { recursive: true });
writeFileSync(new URL('build/soundtrack.wav', import.meta.url), data);
console.log('peak', peak.toFixed(3));
