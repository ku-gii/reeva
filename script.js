const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

const header = $('.site-header');
const progress = $('.scroll-progress span');
const logoStage = $('#logo-stage');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function onScroll() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max ? (y / max) * 100 : 0}%`;
  header.classList.toggle('scrolled', y > 40);

  if (!reducedMotion && logoStage) {
    const rect = $('.hero').getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -rect.top / innerHeight));
    logoStage.style.transform = `translateY(${p * 170}px) rotateX(${p * 22}deg) rotateY(${p * -28}deg) scale(${1 - p * .16})`;
  }

  $$('.story-line').forEach(line => {
    const r = line.getBoundingClientRect();
    line.classList.toggle('active', r.top < innerHeight * .7 && r.bottom > innerHeight * .2);
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: .16 });
$$('.reveal').forEach(el => revealObserver.observe(el));

if (!reducedMotion) {
  $$('.logo-card, [data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateZ(18px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });
}

const form = $('#signup-form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#email').value.trim();
  $('#form-note').textContent = email ? 'You are on the REEVA early-access list.' : '';
  if (email) form.reset();
});
$('#year').textContent = new Date().getFullYear();

// Lightweight canvas particles for the magical 3D ambience.
const canvas = $('#magic-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({ length: Math.min(90, Math.floor(innerWidth / 14)) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.7 + .3, vy: Math.random() * .18 + .04,
    a: Math.random() * .36 + .08, phase: Math.random() * Math.PI * 2
  }));
}
function draw(t = 0) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach(p => {
    p.y -= p.vy; if (p.y < -5) { p.y = innerHeight + 5; p.x = Math.random() * innerWidth; }
    const alpha = p.a * (.55 + Math.sin(t * .001 + p.phase) * .45);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(163, 50, 102, ${alpha})`; ctx.fill();
  });
  if (!reducedMotion) requestAnimationFrame(draw);
}
addEventListener('resize', resize); resize(); draw();
