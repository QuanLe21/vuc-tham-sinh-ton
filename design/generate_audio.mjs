/**
 * Generates crisp, lightweight procedural WAV audio files (16-bit PCM mono, 22050 Hz)
 * for Vực Thẳm Sinh Tồn (works natively on PC, iOS, Android, and Web HTML5!).
 */
import fs from "node:fs";
import path from "node:path";

const OUT = "d:\\Fish\\assets\\audio";
fs.mkdirSync(OUT, { recursive: true });
const SR = 22050;

function writeWav(filename, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT, filename), buf);
}

const makeBuf = sec => new Float32Array(Math.floor(SR * sec));
const env = (t, dur, att = 0.008) => (t < att ? t / att : Math.exp(-(t - att) * (4.5 / Math.max(0.01, dur - att))));

// 1. sfx_bite.wav — snappy crunch + low thump
{
  const b = makeBuf(0.16);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const freq = 220 * Math.exp(-t * 18) + 60;
    const tone = Math.sin(2 * Math.PI * freq * t);
    const snap = (Math.random() * 2 - 1) * Math.exp(-t * 36);
    b[i] = (tone * 0.65 + snap * 0.45) * env(t, 0.16, 0.003) * 0.85;
  }
  writeWav("sfx_bite.wav", b);
}

// 2. sfx_clash.wav — metallic head-on impact
{
  const b = makeBuf(0.24);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f1 = 150 * Math.exp(-t * 10);
    const f2 = 420 * Math.exp(-t * 14);
    const noise = (Math.random() * 2 - 1) * Math.exp(-t * 22);
    b[i] = (Math.sin(2 * Math.PI * f1 * t) * 0.5 + Math.sin(2 * Math.PI * f2 * t) * 0.35 + noise * 0.4) * env(t, 0.24, 0.002) * 0.8;
  }
  writeWav("sfx_clash.wav", b);
}

// 3. sfx_crit.wav — bright golden slash ping
{
  const b = makeBuf(0.28);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const s = Math.sin(2 * Math.PI * 880 * t) * 0.45 + Math.sin(2 * Math.PI * 1320 * t) * 0.35 + Math.sin(2 * Math.PI * 1760 * t) * 0.2;
    b[i] = s * env(t, 0.28, 0.004) * 0.7;
  }
  writeWav("sfx_crit.wav", b);
}

// 4. sfx_dash.wav — underwater whoosh
{
  const b = makeBuf(0.26);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const n = Math.random() * 2 - 1;
    const alpha = 0.06 + 0.18 * Math.sin(Math.PI * t / 0.26);
    lp += alpha * (n - lp);
    b[i] = lp * Math.sin(Math.PI * t / 0.26) * 0.9;
  }
  writeWav("sfx_dash.wav", b);
}

// 5. sfx_starfish.wav — sparkling chime arpeggio
{
  const notes = [659.25, 880, 1174.66];
  const b = makeBuf(0.36);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let sum = 0;
    notes.forEach((f, idx) => {
      const dt = t - idx * 0.07;
      if (dt >= 0) sum += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 11) * 0.4;
    });
    b[i] = sum * 0.8;
  }
  writeWav("sfx_starfish.wav", b);
}

// 6. sfx_chest.wav — radiant treasure fanfare chord
{
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const b = makeBuf(0.75);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let sum = 0;
    notes.forEach((f, idx) => {
      const dt = t - idx * 0.08;
      if (dt >= 0) sum += (Math.sin(2 * Math.PI * f * dt) * 0.7 + Math.sin(4 * Math.PI * f * dt) * 0.2) * Math.exp(-dt * 4.2) * 0.32;
    });
    b[i] = sum * 0.85;
  }
  writeWav("sfx_chest.wav", b);
}

// 7. sfx_upgrade_ok.wav
{
  const notes = [587.33, 880, 1174.66, 1479.98];
  const b = makeBuf(0.55);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    notes.forEach((f, idx) => {
      const dt = t - idx * 0.055;
      if (dt >= 0) s += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 6.5) * 0.32;
    });
    b[i] = s * 0.8;
  }
  writeWav("sfx_upgrade_ok.wav", b);
}

// 8. sfx_upgrade_fail.wav
{
  const b = makeBuf(0.38);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 220 * Math.exp(-t * 2.5);
    b[i] = (Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(2 * Math.PI * (f * 0.94) * t) * 0.4) * env(t, 0.38, 0.01) * 0.65;
  }
  writeWav("sfx_upgrade_fail.wav", b);
}

// 9. sfx_levelup.wav
{
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  const b = makeBuf(0.85);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    notes.forEach((f, idx) => {
      const dt = t - idx * 0.09;
      if (dt >= 0) s += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 3.8) * 0.28;
    });
    b[i] = s * 0.85;
  }
  writeWav("sfx_levelup.wav", b);
}

// 10. bgm_home.wav — serene looping aquatic ambient pad + soft harp arpeggio (12s seamless)
{
  const dur = 12.0;
  const b = makeBuf(dur);
  const chords = [
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
    [196.0, 246.94, 293.66, 392.0],  // G
  ];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const ci = Math.floor(t / 3.0) % 4;
    const localT = t % 3.0;
    const ch = chords[ci];
    const padEnv = Math.sin(Math.PI * localT / 3.0) * 0.55 + 0.45;
    let pad = 0;
    ch.forEach(f => { pad += Math.sin(2 * Math.PI * f * t + Math.sin(t * 0.6) * 0.15) * 0.07; });
    // Soft bell harp pulse every 0.75s
    const noteIdx = Math.floor(localT / 0.75) % 4;
    const nt = localT % 0.75;
    const bell = Math.sin(2 * Math.PI * ch[noteIdx] * 2.0 * nt) * Math.exp(-nt * 4.5) * 0.11;
    // Gentle ocean wave noise
    const wave = (Math.sin(2 * Math.PI * t / dur) * 0.5 + 0.5) * 0.012 * (Math.random() * 2 - 1);
    b[i] = (pad * padEnv + bell + wave) * 0.7;
  }
  writeWav("bgm_home.wav", b);
}

// 11. bgm_ocean.wav — mysterious deeper survival loop (12s seamless)
{
  const dur = 12.0;
  const b = makeBuf(dur);
  const bass = [82.41, 73.42, 65.41, 73.42]; // Em - D - C - D
  const arp = [329.63, 392.0, 493.88, 392.0, 293.66, 369.99, 440.0, 369.99];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const ci = Math.floor(t / 3.0) % 4;
    const bf = bass[ci];
    const drone = Math.sin(2 * Math.PI * bf * t) * 0.16 + Math.sin(2 * Math.PI * bf * 1.5 * t) * 0.07;
    const step = Math.floor(t / 0.5) % arp.length;
    const st = t % 0.5;
    const pulse = Math.sin(2 * Math.PI * arp[step] * st) * Math.exp(-st * 6.5) * 0.08;
    const sub = Math.sin(2 * Math.PI * 55 * (t % 1.0)) * Math.exp(-(t % 1.0) * 8) * 0.14;
    b[i] = (drone + pulse + sub) * 0.72;
  }
  writeWav("bgm_ocean.wav", b);
}

console.log("Generated 11 audio WAV files in", OUT);
