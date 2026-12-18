import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './xmas-kit.css';

const CONTACT = '/contact';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const cv = ref.current, ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0, flakes = [];
    const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
    size();
    const n = innerWidth < 700 ? 28 : 55;
    for (let i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.2, v: 0.3 + Math.random() * 0.8, p: Math.random() * 6 });
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v; f.p += 0.01; f.x += Math.sin(f.p) * 0.4;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.shadowColor = 'rgba(120,160,220,.6)'; ctx.shadowBlur = 3; ctx.fill();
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

function Sleigh() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    let t = 0, a = null;
    const fly = () => {
      const top = 70 + Math.random() * Math.max(60, innerHeight * 0.3);
      el.style.top = top + 'px';
      a = el.animate([
        { transform: 'translate(110vw, 0) rotate(-4deg)' },
        { transform: 'translate(60vw, -30px) rotate(3deg)', offset: 0.3 },
        { transform: 'translate(20vw, 20px) rotate(-3deg)', offset: 0.65 },
        { transform: 'translate(-40vw, -20px) rotate(2deg)' }
      ], { duration: 11000, easing: 'linear' });
      t = setTimeout(fly, 26000);
    };
    t = setTimeout(fly, 2500);
    return () => { clearTimeout(t); if (a) a.cancel(); };
  }, []);
  return (
    <div ref={ref} className="xk-sleigh" aria-hidden="true">
      <img src="/xmas/sleigh.webp" alt="" />
      <span className="xk-trail" />
    </div>
  );
}

function Offer() {
  const [stage, setStage] = useState('hidden');
  const fig = useRef(null);
  useEffect(() => {
    const a = setTimeout(() => setStage('peek'), 600), b = setTimeout(() => setStage('open'), 1500);
    return () => { clearTimeout(a); clearTimeout(b); };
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
        <img src="/xmas/santa-gift.webp" alt="" width="280" height="501" />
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
        <p className="xk-txt">Book a consultation before 31 December and the discount is yours on any new project with us.</p>
        <a href={CONTACT} onClick={close} className="xk-btn">Claim my 20% off</a>
      </div>
    </div>
  );
}

function XmasKit() {
  return (<><Snow /><Sleigh /><Offer /></>);
}

if (!document.getElementById('xk-root')) {
  const host = document.createElement('div');
  host.id = 'xk-root';
  document.body.appendChild(host);
  createRoot(host).render(<XmasKit />);
}
