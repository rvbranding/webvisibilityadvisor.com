import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import './xmas-kit.css';
import XmasMusic from './XmasMusic.jsx';

const CONTACT = '/contact';
const VARIANT = 'kit'; // dss | elevate | kit
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// re-scan the page only when its DOM actually changes (route change, late mount), at most once a second; nothing runs while it is quiet
function onDom(fn) {
  let t = 0;
  const go = () => { if (!t) t = setTimeout(() => { t = 0; if (!document.hidden) fn(); }, 1000); };
  const mo = new MutationObserver(go);
  mo.observe(document.body, { childList: true, subtree: true });
  addEventListener('popstate', go); addEventListener('resize', go); document.addEventListener('visibilitychange', go);
  fn();
  return () => { clearTimeout(t); mo.disconnect(); removeEventListener('popstate', go); removeEventListener('resize', go); document.removeEventListener('visibilitychange', go); };
}

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const cv = ref.current, ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0, flakes = [];
    const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
    size();
    const n = innerWidth < 700 ? 40 : 90;
    const sp = document.createElement('canvas'); sp.width = sp.height = 32;
    const sx = sp.getContext('2d'); sx.shadowColor = 'rgba(120,160,220,.6)'; sx.shadowBlur = 6; sx.fillStyle = 'rgba(255,255,255,.85)'; sx.beginPath(); sx.arc(16, 16, 10, 0, 6.283); sx.fill();
    for (let i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 2 + Math.random() * 4, v: 0.5 + Math.random() * 1.1, p: Math.random() * 6 });
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v; f.p += 0.01; f.x += Math.sin(f.p) * 0.4;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        const d = f.r * 3.2; ctx.drawImage(sp, f.x - d / 2, f.y - d / 2, d, d);
      }
      raf = requestAnimationFrame(tick);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(tick); };
    addEventListener('resize', size); document.addEventListener('visibilitychange', vis);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className="xk-snow" aria-hidden="true" />;
}

function Sleigh({ host, top: t0 = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    let t = 0, a = null, on = true;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on && a) a.cancel(); });
    io.observe(host);
    const fly = () => {
      if (!on || document.hidden) { t = setTimeout(fly, 2500); return; }
      const H = host.clientHeight, W = host.clientWidth;
      const top = VARIANT === 'elevate' ? t0 + 30 : t0 + 50 + Math.random() * Math.max(40, H * 0.35);
      el.style.top = top + 'px';
      a = el.animate([
        { transform: `translate(${W + 40}px, 0) rotate(-4deg)` },
        { transform: `translate(${W * 0.6}px, -30px) rotate(3deg)`, offset: 0.3 },
        { transform: `translate(${W * 0.2}px, 20px) rotate(-3deg)`, offset: 0.65 },
        { transform: `translate(${-W * 0.4}px, -20px) rotate(2deg)` }
      ], { duration: 11000, easing: 'linear' });
      t = setTimeout(fly, 18000);
    };
    t = setTimeout(fly, 150);
    return () => { clearTimeout(t); io.disconnect(); if (a) a.cancel(); };
  }, [host, t0]);
  return (
    <div ref={ref} className="xk-sleigh" aria-hidden="true">
      <img src="/xmas/sleigh.webp" alt="" decoding="async" />
      <span className="xk-trail" />
    </div>
  );
}

function Offer() {
  const [stage, setStage] = useState('hidden');
  const fig = useRef(null);
  useEffect(() => {
    // appear only once the visitor has scrolled past the 2nd section (the partners / logos band)
    let b = 0, done = false;
    const check = () => {
      if (done) return;
      const all = [...document.querySelectorAll('section')].filter((el) => !el.closest('#xk-root') && !el.parentElement.closest('section'));
      const s = all[1] || all[0];
      if (s && s.getBoundingClientRect().bottom > innerHeight * 0.4) return;
      done = true; removeEventListener('scroll', check);
      setStage('peek'); b = setTimeout(() => setStage('open'), 900);
    };
    addEventListener('scroll', check, { passive: true });
    return () => { removeEventListener('scroll', check); clearTimeout(b); };
  }, []);
  useEffect(() => {
    const el = fig.current;
    if (!el || stage === 'hidden' || reduced()) return undefined;
    const a = el.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out', delay: 700 });
    return () => a.cancel();
  }, [stage]);
  const open = stage === 'open', out = stage !== 'hidden', close = () => setStage('peek');
  return (
    <div className="xk-offer" aria-live="polite">
      <button type="button" ref={fig} className="xk-santa" onClick={() => setStage(open ? 'peek' : 'open')}
        aria-label={open ? 'Hide the Christmas offer' : 'Show the Christmas offer: 20% off'}
        style={{ transform: out ? (open ? 'translateX(0)' : 'translateX(-36%)') : 'translateX(-115%)' }}>
        <img src="/xmas/santa-gift.webp" alt="" decoding="async" width="280" height="501" />
        <span className="xk-tag" style={{ opacity: open ? 0 : 1 }}>20%<br />OFF</span>
      </button>
      <div role="dialog" aria-label="Christmas offer" aria-hidden={!open} className={'xk-card' + (open ? ' xk-open' : '')}>
        <span className="xk-stripe" aria-hidden="true" />
        <button type="button" className="xk-x" onClick={close} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <p className="xk-kick">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>
          Merry Christmas
        </p>
        <p className="xk-big"><span className="xk-shine">20% off</span></p>
        <p className="xk-sub">on every new project this Christmas</p>
        <p className="xk-txt">Book a consultation and the discount is yours on any new project with us.</p>
        <a href={CONTACT} onClick={close} className="xk-btn">Claim my 20% off</a>
      </div>
    </div>
  );
}


const BULBS = ['#F6C453', '#FF5A5F', '#3FBF7F', '#7CC4FF', '#FFF1C9'];
const BALLS = [['#C8352B', '#F06A5F'], ['#C9A227', '#F6D873'], ['#1F7A4D', '#4CC38A'], ['#1E40AF', '#6EA8FF']];

function findHero() {
  if (location.pathname.replace(/\/+$/, '') !== '') return null;
  const all = document.querySelectorAll('main section, #root section, section');
  for (const el of all) {
    if (el.closest('#xk-root')) continue;
    const r = el.getBoundingClientRect();
    if (r.height > 260 && r.top + scrollY < 400) return el;
  }
  return null;
}

function HeroDeco({ top, host }) {
  const n = Math.max(14, Math.round(innerWidth / 46));
  const swags = VARIANT === 'dss' ? 5 : 3;
  const bulbs = Array.from({ length: n }, (_, i) => {
    const x = (i + 0.5) / n * 100;
    return { x, y: VARIANT === 'dss' ? 4 + Math.abs(Math.sin((i / n) * Math.PI * swags)) * 16 : 6 + Math.sin((i / n) * Math.PI * 6) * 5 + 8, c: BULBS[i % BULBS.length], d: (i % 6) * 0.25 };
  });
  const balls = [[1.5, 40, 0], [5, 74, 1], [8.5, 26, 2], [91.5, 30, 3], [95, 72, 0], [98.5, 44, 1]];
  const stars = Array.from({ length: 14 }, (_, i) => [(i * 37 + 11) % 100, ((i * 53) % 70) + 12, (i % 5) * 0.6]);
  const sway = useRef(null), root = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => root.current && root.current.classList.toggle('xk-off', !e.isIntersecting));
    io.observe(host);
    return () => io.disconnect();
  }, [host]);
  useEffect(() => {
    if (VARIANT !== 'dss' || reduced()) return undefined;
    const mv = (e) => { if (sway.current) sway.current.style.transform = `translateX(${(e.clientX / innerWidth - 0.5) * 14}px) skewX(${(e.clientX / innerWidth - 0.5) * -3}deg)`; };
    addEventListener('mousemove', mv);
    return () => removeEventListener('mousemove', mv);
  }, []);
  return (
    <div ref={root} className={'xk-hero xk-v-' + VARIANT} aria-hidden="true">
      <Sleigh host={host} top={top} />
      <div ref={sway} className="xk-lights" style={{ top }}>
        <svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d={'M0 14 ' + bulbs.map((b) => `L${b.x} ${b.y - 3}`).join(' ') + ' L100 14'} fill="none" stroke="#2b3a2e" strokeWidth="0.25" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} /></svg>
        {bulbs.map((b, i) => <i key={i} className="xk-bulb" style={{ left: b.x + '%', top: b.y * 1.15 + 'px', '--c': b.c, animationDelay: (VARIANT === 'elevate' ? i * 0.12 : b.d) + 's' }} />)}
      </div>
      {balls.map(([x, len, c], i) => (
        <span key={i} className="xk-ball" style={{ left: x + '%', top, animationDelay: -i * 0.6 + 's' }}>
          <span className="xk-string" style={{ height: len }} />
          <span className="xk-orb" style={{ background: `radial-gradient(circle at 35% 30%, #fff8, transparent 30%), radial-gradient(circle at 40% 40%, ${BALLS[c][1]}, ${BALLS[c][0]} 70%)` }}><span className="xk-cap" /></span>
        </span>
      ))}
      {stars.map(([x, y, d], i) => <span key={i} className="xk-star" style={{ left: x + '%', top: y + '%', animationDelay: d + 's' }}>✦</span>)}
      <svg className="xk-drift" viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 40V22c60-14 120-16 180-6s110 12 170 0 120-18 190-8 120 14 190 2 130-16 200-6 110 12 150 4 70-8 120-4V40Z" fill="#fff" /><path d="M0 40V28c80-8 160-8 240 0s170 6 260-2 180-8 260 0 180 8 260 0 100-6 140-2V40Z" fill="#EEF4FB" /></svg>
    </div>
  );
}

function DssSleigh({ host }) {
  const el = useRef(null), cv = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    let raf = 0, tw = 0, target = 0, ty = 0, on = true, running = false, trail = null, last = 0, spent = 0;
    const kick = () => { if (!running && on && !document.hidden) { running = true; raf = requestAnimationFrame(draw); } };
    const lock = (dy) => {
      if (scrollY > 2 || !on) return false;
      if (dy < 0) return target > 0;
      if (!(dy > 0) || target >= 1) return false;
      // never trap anyone: after ~3s of active scrolling the swoop finishes on its own and the page is released
      const n = performance.now(); if (n - last < 300) spent += n - last; last = n;
      if (spent > 3000) { target = 1; kick(); return false; }
      return true;
    };
    const step = (dy) => { target = Math.min(1, Math.max(0, target + dy / 1400)); if (target === 0) spent = 0; kick(); };
    const wheel = (e) => { if (e.ctrlKey) return; const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY; if (lock(dy)) { e.preventDefault(); step(dy); } };
    const ts = (e) => { ty = e.touches[0].clientY; };
    const tm = (e) => { if (e.touches.length > 1) return; const y = e.touches[0].clientY, dy = (ty - y) * 2; ty = y; if (lock(dy)) { if (e.cancelable) e.preventDefault(); step(dy); } };
    const key = (e) => {
      const k = e.target;
      if (e.ctrlKey || e.metaKey || e.altKey || (k && k.closest && k.closest('input,textarea,select,button,a,[contenteditable],[role="button"]'))) return;
      const dy = { ArrowDown: 120, PageDown: 400, ' ': e.shiftKey ? -400 : 400, ArrowUp: -120, PageUp: -400 }[e.key];
      if (dy && lock(dy)) { e.preventDefault(); step(dy); }
    };
    addEventListener('wheel', wheel, { passive: false }); addEventListener('touchstart', ts, { passive: true }); addEventListener('touchmove', tm, { passive: false }); addEventListener('keydown', key);
    const pt = (t, W, H) => { const a = [W * 0.86, H * 0.12], c = [W * 0.45, H * 0.05], b = [-W * 0.25, H * 0.75], u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
    const line = (x, W, H, px, py) => {
      x.lineCap = 'round'; x.beginPath();
      for (let t = 0; t <= tw; t += 0.01) { const [a, b] = pt(t, W, H); t ? x.lineTo(a + 60, b + 40) : x.moveTo(a + 60, b + 40); }
      const g = x.createLinearGradient(px, py, pt(0, W, H)[0], 0); g.addColorStop(0, 'rgba(246,196,83,.9)'); g.addColorStop(1, 'rgba(246,196,83,0)');
      x.strokeStyle = g; // soft glow from a few wide faint strokes (canvas shadowBlur over the whole hero was the main cause of dropped frames)
      for (const [lw, al] of [[24, 0.07], [15, 0.12], [8, 0.22], [3, 1]]) { x.lineWidth = lw; x.globalAlpha = al; x.stroke(); }
      x.globalAlpha = 1;
    };
    const draw = () => {
      const W = host.clientWidth, H = host.clientHeight, k = cv.current, x = k.getContext('2d');
      if (k.width !== W || k.height !== H) { k.width = W; k.height = H; trail = null; }
      const still = Math.abs(target - tw) < 0.0008;
      if (still) tw = target; else { tw += (target - tw) * 0.12; trail = null; }
      const [px, py] = pt(tw, W, H), [qx, qy] = pt(Math.min(1, tw + 0.01), W, H);
      el.current.style.transform = `translate(${px}px, ${py}px) rotate(${Math.atan2(qy - py, qx - px) * 57.3 - 180 + 8}deg) scaleY(-1) scaleX(-1)`;
      x.clearRect(0, 0, W, H);
      if (tw > 0.01) {
        if (still) { // trail no longer changes: keep the glowing line in a bitmap, only the sparkles are redrawn
          if (!trail) { trail = document.createElement('canvas'); trail.width = W; trail.height = H; line(trail.getContext('2d'), W, H, px, py); }
          x.drawImage(trail, 0, 0);
        } else line(x, W, H, px, py);
        for (let i = 0; i < 18; i++) { const t = tw * Math.random(), [a, b] = pt(t, W, H); x.fillStyle = `rgba(255,230,150,${Math.random()})`; const sx = a + 60 + (Math.random() - 0.5) * 30, sy = b + 40 + (Math.random() - 0.5) * 30; x.fillRect(sx, sy, 2, 2); x.globalAlpha = 0.22; x.fillRect(sx - 2, sy - 2, 6, 6); x.globalAlpha = 1; }
      }
      if (!on || document.hidden || (still && tw <= 0.01)) { running = false; return; }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; kick(); });
    io.observe(host);
    addEventListener('resize', kick); document.addEventListener('visibilitychange', kick);
    kick();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', kick); document.removeEventListener('visibilitychange', kick); removeEventListener('wheel', wheel); removeEventListener('touchstart', ts); removeEventListener('touchmove', tm); removeEventListener('keydown', key); };
  }, [host]);
  return (<><canvas ref={cv} className="xk-dust" /><div ref={el} className="xk-hsleigh"><img src="/xmas/sleigh.webp" alt="" decoding="async" /></div></>);
}


function Hero() {
  const [host, setHost] = useState(null);
  const [top, setTop] = useState(0);
  useEffect(() => {
    const scan = () => {
      if (document.hidden) return;
      const el = findHero();
      if (el === host) return;
      if (el) {
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
        const hd = document.querySelector('header');
        let t = 0;
        if (hd) { const p = getComputedStyle(hd).position; if (p === 'fixed' || p === 'sticky' || p === 'absolute') t = Math.max(0, hd.getBoundingClientRect().bottom - el.getBoundingClientRect().top); }
        setTop(t);
      }
      setHost(el);
    };
    return onDom(scan);
  }, [host]);
  return host ? createPortal(<HeroDeco top={top} host={host} />, host) : null;
}

function SectionSantas() {
  const [hosts, setHosts] = useState([]);
  useEffect(() => {
    const scan = () => {
      if (document.hidden) return;
      const all = [...document.querySelectorAll('section')].filter((el) => !el.closest('#xk-root') && !el.parentElement.closest('section') && el.offsetHeight > 220);
      const hero = findHero();
      const list = all.filter((el) => el !== hero).filter((_, i) => i % 3 === 1);
      setHosts((old) => (old.length === list.length && old.every((h, i) => h === list[i]) ? old : list));
    };
    return onDom(scan);
  }, []);
  return hosts.map((h, i) => {
    if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
    return i % 2 ? null : createPortal(<SectionSanta right gift={false} />, h, 'xks' + i);
  });
}

function SectionSanta({ right, gift }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('xk-in', e.isIntersecting), { threshold: 0.3 });
    io.observe(el.parentElement);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={'xk-ssanta ' + (right ? 'xk-r' : 'xk-l')} aria-hidden="true">
      <span><img src={gift ? '/xmas/santa-gift.webp' : '/xmas/santa.webp'} alt="" decoding="async" loading="lazy" /></span>
    </span>
  );
}

function findFoot() {
  const ok = (el) => !el.closest('#xk-root');
  const f = [...document.querySelectorAll('footer')].filter((el) => ok(el) && el.offsetHeight > 80).pop();
  if (f) return f;
  const s = [...document.querySelectorAll('section')].filter((el) => ok(el) && !el.parentElement.closest('section') && el.offsetHeight > 220);
  return s.length > 1 ? s[s.length - 1] : null;
}

const SHOW = 6500; // ms the tree stays before it fades

// the sleigh's arrival in the footer: flies in from the left, turns round past the right edge, backs in to park,
// throws a present that bursts into a lit tree. WAAPI only (compositor), nothing runs while the footer is off screen.
function FootSleigh({ host }) {
  const box = useRef(null), pic = useRef(null), gift = useRef(null), scene = useRef(null), rays = useRef(null), glow = useRef(null), tree = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    if (reduced()) { el.style.opacity = '1'; return undefined; }
    let anims = [], timers = [], parked = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const run = (node, frames, opts) => { const a = node.animate(frames, { fill: 'both', ...opts }); anims.push(a); return a; };
    const mid = () => `translate3d(${innerWidth / 2}px, ${innerHeight / 2}px, 0) translate(-50%, -50%)`;
    const burst = () => {
      const g = gift.current, sc = scene.current;
      run(g, [{ opacity: 1, transform: mid() + ' scale(1.6)' }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: mid() + ' scale(3.2)' }], { duration: 420, easing: 'ease-out' });
      run(glow.current, [{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.3)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.25)', offset: 0.35 }, { opacity: 0.85, transform: 'translate(-50%, -50%) scale(1)' }], { duration: 1100, easing: 'ease-out' });
      run(rays.current, [{ opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1)' });
      run(tree.current, [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(0.25) translateY(60px)', offset: 0 },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1.06) translateY(-6px)', offset: 0.7 },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1) translateY(0)', offset: 1 }
      ], { duration: 820, delay: 120, easing: 'cubic-bezier(.2,1.1,.3,1)' });
      [...sc.querySelectorAll('.xk-spark')].forEach((s, i) => {
        const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.3, d = 140 + (i % 3) * 60;
        run(s, [{ opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }, { opacity: 0, transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0.2)` }], { duration: 900 + (i % 3) * 200, delay: 60, easing: 'cubic-bezier(.1,.7,.3,1)' });
      });
      later(() => run(sc, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out' }), SHOW);
      later(() => sc.classList.remove('xk-go'), SHOW + 950);
    };
    const throwGift = () => {
      const g = gift.current, sc = scene.current, vh = innerHeight, r = pic.current.getBoundingClientRect();
      const sx = r.left + r.width * 0.22, sy = r.top + r.height * 0.42, cx = innerWidth / 2, cy = vh / 2, mx = (sx + cx) / 2, my = Math.min(sy, cy) - vh * 0.22;
      sc.classList.add('xk-go'); sc.style.opacity = '1'; g.style.opacity = '1';
      run(g, [
        { transform: `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) rotate(0deg) scale(0.45)`, offset: 0 },
        { transform: `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) rotate(200deg) scale(1)`, offset: 0.5 },
        { transform: `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) rotate(380deg) scale(1.6)`, offset: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.3,.6,.4,1)' });
      later(burst, 960);
    };
    const arrive = () => {
      parked = true;
      if (!tree.current.getAttribute('src')) { tree.current.src = '/xmas/tree.webp'; if (tree.current.decode) tree.current.decode().catch(() => {}); } // fetched + decoded during the flight, not at the burst
      const W = host.offsetWidth, w = el.offsetWidth, park = W - w * 0.36, past = W + 60, from = -w - 60;
      el.style.opacity = '1';
      run(el, [
        { transform: `translate3d(${from - park}px, 120px, 0)`, offset: 0 },
        { transform: `translate3d(${(from + past) / 2 - park}px, 40px, 0)`, offset: 0.35 },
        { transform: `translate3d(${past - park}px, 70px, 0)`, offset: 0.68 },
        { transform: `translate3d(${past - park}px, 0px, 0)`, offset: 0.72 },
        { transform: 'translate3d(0, 0, 0)', offset: 1 }
      ], { duration: 3200, easing: 'cubic-bezier(.45,.05,.35,1)' });
      run(pic.current, [
        { transform: 'scaleX(-1) rotate(8deg)', offset: 0 },
        { transform: 'scaleX(-1) rotate(-6deg)', offset: 0.68 },
        { transform: 'scaleX(1) rotate(0deg)', offset: 0.72 },
        { transform: 'scaleX(1) rotate(-14deg)', offset: 1 }
      ], { duration: 3200, easing: 'ease-in-out' });
      later(() => {
        const lean = -Math.min(90, w * 0.28);
        run(el, [
          { transform: 'translate3d(0, 0, 0)', offset: 0 },
          { transform: `translate3d(${lean}px, -10px, 0)`, offset: 0.3 },
          { transform: `translate3d(${lean}px, -10px, 0)`, offset: 0.62 },
          { transform: 'translate3d(0, 0, 0)', offset: 1 }
        ], { duration: 2000, easing: 'cubic-bezier(.4,0,.2,1)' });
        run(pic.current, [{ transform: 'scaleX(1) rotate(-14deg)' }, { transform: 'scaleX(1) rotate(-4deg)', offset: 0.3 }, { transform: 'scaleX(1) rotate(-4deg)', offset: 0.62 }, { transform: 'scaleX(1) rotate(-14deg)' }], { duration: 2000, easing: 'ease-in-out' });
        later(throwGift, 560);
      }, 3250);
    };
    const reset = () => {
      parked = false;
      anims.forEach((a) => a.cancel()); anims = [];
      timers.forEach(clearTimeout); timers = [];
      el.style.opacity = '0';
      if (scene.current) { scene.current.style.opacity = '0'; scene.current.classList.remove('xk-go'); }
      if (gift.current) gift.current.style.opacity = '0';
    };
    const io = new IntersectionObserver(([e]) => {
      const need = Math.min(e.boundingClientRect.height * 0.35, innerHeight * 0.4);
      if (e.isIntersecting && e.intersectionRect.height >= need && !parked) arrive();
      else if (!e.isIntersecting && e.boundingClientRect.top > 0 && parked) reset(); // footer back below the screen
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.5] });
    io.observe(host);
    return () => { io.disconnect(); reset(); };
  }, [host]);
  return (
    <>
      {createPortal(<div className="xk-foot" aria-hidden="true"><div className="xk-fframe"><div ref={box} className="xk-fbox"><img ref={pic} src="/xmas/sleigh.webp" alt="" decoding="async" loading="lazy" /></div></div></div>, host)}
      <div ref={gift} className="xk-gift" aria-hidden="true"><i /><b /></div>
      <div ref={scene} className="xk-scene" aria-hidden="true">
        <div ref={glow} className="xk-glow" />
        <div ref={rays} className="xk-rays" />
        {Array.from({ length: 10 }, (_, i) => <span key={i} className="xk-spark" />)}
        <img ref={tree} className="xk-tree" alt="" decoding="async" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      </div>
    </>
  );
}

function Foot() {
  const [host, setHost] = useState(null);
  useEffect(() => {
    const scan = () => {
      if (document.hidden) return;
      const el = findFoot();
      if (el && getComputedStyle(el).position === 'static') el.style.position = 'relative';
      setHost(el);
    };
    return onDom(scan);
  }, []);
  return host ? <FootSleigh key="f" host={host} /> : null;
}

// keeps the page feeling alive: small icons in the sections bob gently (individual `translate`, so
// any existing transform is untouched); skips header/footer, anything already animated, reduced motion
function Alive() {
  useEffect(() => {
    if (reduced()) return undefined;
    return onDom(() => {
      let n = document.querySelectorAll('.xk-bob').length;
      if (document.hidden || n > 160) return;
      document.querySelectorAll('main section svg:not(.xk-bob), main section img:not(.xk-bob), section svg:not(.xk-bob)').forEach((el) => {
        if (n > 160 || el.closest('header,footer,nav,#xk-root,button,[class*="btn"],.xk-ssanta')) return;
        const r = el.getBoundingClientRect();
        if (r.width < 14 || r.width > 72 || getComputedStyle(el).animationName !== 'none') return;
        el.classList.add('xk-bob'); el.style.setProperty('--xkd', -((n * 0.37) % 4.5) + 's'); n++;
      });
    });
  }, []);
  return null;
}

function XmasKit() {
  return (<><Hero /><SectionSantas /><Snow /><Offer /><Alive /></>);
}

// start only after the page has loaded and the browser is idle, so the kit never competes with first paint
const boot = () => {
  if (document.getElementById('xk-root')) return;
  const host = document.createElement('div');
  host.id = 'xk-root';
  document.body.appendChild(host);
  createRoot(host).render(<XmasKit />);
};
const idle = () => (window.requestIdleCallback ? requestIdleCallback(boot, { timeout: 600 }) : setTimeout(boot, 300));
if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
