// Case study cards: the captured site "runs" inside the card (scrolls down and back, then turns to
// the next page), like a video. Only while the card is on screen; nothing for reduced motion.
import MAP from './pages.json';
import './live-cases.css';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const key = (src) => (src.split('/').pop() || '').replace(/\.(webp|png|jpe?g|avif)$/i, '').toLowerCase();
const find = (k) => MAP[k] || MAP[k + '-com'] || MAP[k + '-net'] || MAP[k + '-io'] || MAP[k + '-co'] || MAP[k.replace(/-(com|net|io|co|org)$/, '')];

const io = new IntersectionObserver((es) => es.forEach((e) => e.target._lc && e.target._lc(e.isIntersecting)), { rootMargin: '100px' });

function enhance(img) {
  img.dataset.lc = '1';
  const pages = find(key(img.getAttribute('src') || ''));
  const box = img.parentElement;
  if (!pages || !box) return;
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  const wrap = document.createElement('div');
  wrap.className = 'lc-live';
  wrap.setAttribute('aria-hidden', 'true');
  box.appendChild(wrap);
  let i = 0, on = false, anim = null, timer = 0, cur = null;
  const next = () => {
    if (!on) return;
    const p = document.createElement('img');
    p.className = 'lc-page'; p.alt = ''; p.decoding = 'async'; p.src = pages[i % pages.length];
    p.onload = () => {
      if (!on) return;
      wrap.appendChild(p);
      requestAnimationFrame(() => { p.classList.add('lc-in'); wrap.classList.add('lc-ready'); });
      if (cur) { const old = cur; setTimeout(() => old.remove(), 700); }
      cur = p;
      const dist = Math.max(0, p.offsetHeight - wrap.clientHeight);
      const down = Math.max(3500, dist * 9);
      anim = p.animate([
        { transform: 'translateY(0)' },
        { transform: `translateY(${-dist}px)`, offset: 0.62 },
        { transform: `translateY(${-dist * 0.55}px)`, offset: 0.8 },
        { transform: `translateY(${-dist * 0.55}px)` }
      ], { duration: down * 1.6, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards', delay: 900 });
      anim.onfinish = () => { i++; timer = setTimeout(next, 600); };
    };
  };
  box._lc = (vis) => {
    if (vis === on) return;
    on = vis;
    if (on) { if (anim && anim.playState === 'paused') anim.play(); else if (!cur) next(); }
    else { if (anim) anim.pause(); clearTimeout(timer); }
  };
  io.observe(box);
}

function scan() {
  document.querySelectorAll('img:not([data-lc])').forEach((im) => {
    const s = im.getAttribute('src') || '';
    if (/\/(portfolio|case-studies|work|projects)\//i.test(s) && !/\/live\//.test(s)) enhance(im);
  });
}

if (!RM) {
  let t = 0;
  const go = () => { scan(); new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'complete') setTimeout(go, 500); else addEventListener('load', () => setTimeout(go, 500));
}
