import { $$, rustig } from './kern.js';
export default function chat(el) {
  if (rustig.matches) return; const a = $$('.app', el); el.classList.add('speelt');
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); let t = 60; a.forEach((b) => { setTimeout(() => b.classList.add('zie'), t); t += 480 + b.textContent.length * 9; }); }, { threshold: innerWidth < 900 ? 0.15 : 0.35 }).observe(el);
}
