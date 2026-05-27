/* ─────────────────────────────────────────────
   Reveal on scroll + tiny niceties
   ───────────────────────────────────────────── */

// Mark candidates for reveal animation
const revealTargets = [
  '.section__head',
  '.felt-card',
  '.company__head',
  '.project',
  '.edu',
];

document.querySelectorAll(revealTargets.join(',')).forEach((el, i) => {
  el.classList.add('reveal');
  // Stagger items inside the same parent so they cascade nicely
  el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ── soft parallax on the hero portrait ── */
const portrait = document.querySelector('.portrait-frame');
if (portrait && window.matchMedia('(hover: hover)').matches) {
  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    portrait.style.transform =
      `rotate(${-2.5 + x * 3}deg) translate(${x * 12}px, ${y * 10}px)`;
  });
  hero.addEventListener('mouseleave', () => {
    portrait.style.transform = '';
  });
}

/* ── active nav link on scroll ── */
const navLinks = document.querySelectorAll('.nav__links a');
const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute('href')));

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach((a) => {
          const active = a.getAttribute('href') === `#${id}`;
          a.style.color = active ? 'var(--grape)' : '';
          a.style.background = active ? 'var(--haze)' : '';
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px' }
);
sections.forEach((s) => s && navObserver.observe(s));
