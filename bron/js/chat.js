import { $$, rustig } from './kern.js';
export default function chat(el) {
  if (rustig.matches) return; const a = $$('.app', el); el.classList.add('speelt');
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); let t = 250; a.forEach((b) => { setTimeout(() => b.classList.add('zie'), t); t += 620 + b.textContent.length * 13; }); }, { threshold: innerWidth < 900 ? 0.2 : 0.45 }).observe(el);
}
