import { useEffect, useRef } from 'react';

/**
 * Christmas music: "Jingle Bells" (public domain) played live with Web Audio as soft bells,
 * a light bass and sleigh-bell shimmer. No audio file. Browsers only allow sound after the
 * visitor interacts, so it starts on their first click/tap/key anywhere. No mute button and it
 * never pauses (by request), it keeps looping across pages.
 */
const BEAT = 0.4; // seconds (150 bpm)
const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
const A = ['E5', 1, 'E5', 1, 'E5', 2, 'E5', 1, 'E5', 1, 'E5', 2, 'E5', 1, 'G5', 1, 'C5', 1.5, 'D5', 0.5, 'E5', 4];
const B1 = ['F5', 1, 'F5', 1, 'F5', 1.5, 'F5', 0.5, 'F5', 1, 'E5', 1, 'E5', 1, 'E5', 0.5, 'E5', 0.5];
const TUNE = [...A, ...B1, 'E5', 1, 'D5', 1, 'D5', 1, 'E5', 1, 'D5', 2, 'G5', 2, ...A, ...B1, 'G5', 1, 'G5', 1, 'F5', 1, 'D5', 1, 'C5', 4];
const BASS = [130.81, 130.81, 130.81, 130.81, 174.61, 130.81, 98, 98, 130.81, 130.81, 130.81, 130.81, 174.61, 130.81, 98, 130.81]; // one per bar

function buildNotes() {
  const out = [];
  let t = 0;
  for (let i = 0; i < TUNE.length; i += 2) {
    out.push([t, N[TUNE[i]], TUNE[i + 1]]);
    t += TUNE[i + 1];
  }
  return { notes: out, length: t };
}

function XmasMusic() {
  const eng = useRef(null);

  const start = () => {
    if (!eng.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      const noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const { notes, length } = buildNotes();
      const e = { ctx, master, noise, notes, length, loopStart: ctx.currentTime + 0.1, idx: 0, loop: 0, timer: 0 };

      const bell = (f, at, beats) => {
        [[1, 0.5], [2, 0.18], [2.76, 0.08], [4, 0.04]].forEach(([m, g]) => {
          const o = ctx.createOscillator();
          const v = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = f * m;
          v.gain.setValueAtTime(0.0001, at);
          v.gain.exponentialRampToValueAtTime(g, at + 0.008);
          v.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.6, beats * BEAT * 1.6) / m ** 0.3);
          o.connect(v).connect(master);
          o.start(at);
          o.stop(at + 2.2);
        });
      };
      const bass = (f, at) => {
        const o = ctx.createOscillator();
        const v = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        v.gain.setValueAtTime(0.0001, at);
        v.gain.exponentialRampToValueAtTime(0.22, at + 0.02);
        v.gain.exponentialRampToValueAtTime(0.0001, at + BEAT * 3.6);
        o.connect(v).connect(master);
        o.start(at);
        o.stop(at + BEAT * 4);
      };
      const jingle = (at) => {
        const s = ctx.createBufferSource();
        const hp = ctx.createBiquadFilter();
        const v = ctx.createGain();
        s.buffer = noise;
        hp.type = 'highpass';
        hp.frequency.value = 7000;
        v.gain.setValueAtTime(0.0001, at);
        v.gain.exponentialRampToValueAtTime(0.06, at + 0.005);
        v.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
        s.connect(hp).connect(v).connect(master);
        s.start(at);
        s.stop(at + 0.2);
      };

      // look-ahead scheduler: queue whatever falls in the next 0.35 s
      const pump = () => {
        const horizon = ctx.currentTime + (document.hidden ? 2.5 : 0.35);
        for (;;) {
          if (e.idx >= notes.length) {
            e.idx = 0;
            e.loop += 1;
          }
          const base = e.loopStart + e.loop * length * BEAT;
          const [beat, f, dur] = notes[e.idx];
          const at = base + beat * BEAT;
          if (at > horizon) break;
          bell(f, at, dur);
          e.idx += 1;
        }
        // bass on each bar, sleigh bells on beats 2 and 4
        e.beatNext ??= 0;
        for (;;) {
          const at = e.loopStart + e.beatNext * BEAT;
          if (at > horizon) break;
          const inLoop = e.beatNext % length;
          if (inLoop % 4 === 0) bass(BASS[(inLoop / 4) % BASS.length], at);
          if (inLoop % 2 === 1) jingle(at);
          e.beatNext += 1;
        }
      };
      e.pump = pump;
      ctx.onstatechange = () => {
        if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
      };
      eng.current = e;
    }
    const e = eng.current;
    e.ctx.resume();
    // (re)start the tune from the top so nothing missed while muted plays in a burst
    e.loopStart = e.ctx.currentTime + 0.12;
    e.idx = 0;
    e.loop = 0;
    e.beatNext = 0;
    e.master.gain.cancelScheduledValues(e.ctx.currentTime);
    e.master.gain.setTargetAtTime(0.16, e.ctx.currentTime, 0.4); // fade in
    clearInterval(e.timer);
    e.pump();
    e.timer = setInterval(e.pump, 100);
  };

  // It must never stop. Browsers only allow sound after a click, tap or key, so every such
  // interaction (not just the first) makes sure it is playing: it starts it the first time and
  // wakes it up again if the browser or the phone ever paused it.
  useEffect(() => {
    const ensure = () => {
      const e = eng.current;
      if (!e) start();
      else if (e.ctx.state !== 'running') e.ctx.resume();
    };
    const evs = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    evs.forEach((t) => window.addEventListener(t, ensure, { passive: true }));
    const vis = () => {
      if (!document.hidden && eng.current && eng.current.ctx.state !== 'running') eng.current.ctx.resume();
    };
    document.addEventListener('visibilitychange', vis);
    return () => {
      evs.forEach((t) => window.removeEventListener(t, ensure));
      document.removeEventListener('visibilitychange', vis);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      const e = eng.current;
      if (e) {
        clearInterval(e.timer);
        e.ctx.close();
      }
    },
    []
  );

  return null;
}

export default XmasMusic;
