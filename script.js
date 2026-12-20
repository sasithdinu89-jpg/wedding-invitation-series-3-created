/* =========================================================
   Pass-the-quiz wedding invitation — script
   Vanilla ES6+, zero dependencies (canvas-confetti is optional).
   ========================================================= */
'use strict';

/* =========================================================
   ✏️ CONFIG — everything you'll want to edit lives here.
   ========================================================= */
const CONFIG = {
  /* ---- Photos ------------------------------------------------------------
     Swap each `src` for your own file (e.g. "images/landing.jpg") or any URL.
     Relative paths work on GitHub Pages / Cloudflare Pages as long as the
     files are committed next to index.html.
     If an image fails to load, a styled SVG placeholder is shown instead.
     The Unsplash URLs below are free example photos (Unsplash License). */
  images: {
    // 1:1 — playful couple selfie (landing card)
    landingPhoto: {
      src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&h=600&q=75',
      alt: 'A joyful couple kissing as petals fly around them',
      width: 600, height: 600,
      label: 'Couple selfie',
    },
    // 1:1 — suspicious side-eye reaction (Q1, Q3 and the Wrong Answer screen)
    sideEyePhoto: {
      src: 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=600&h=600&q=75',
      alt: 'A man raising one eyebrow with a suspicious smirk',
      width: 600, height: 600,
      label: 'Side-eye',
    },
    // 1:1 — laughing couple (Q2)
    happyCouplePhoto: {
      src: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=600&h=600&q=75',
      alt: 'A couple laughing together',
      width: 600, height: 600,
      label: 'Laughing couple',
    },
    // 3:4 — romantic portrait (inside the final invitation card)
    invitationPortrait: {
      src: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&h=1200&q=75',
      alt: 'A couple embracing on the beach under a long veil',
      width: 900, height: 1200,
      label: 'Couple portrait',
    },
  },

  /* ---- Landing gate ---- */
  landing: {
    photo: 'landingPhoto',
    heading: 'Want to come to our wedding? 💍',
    yesLabel: 'Yes',
    noLabel: 'No',
  },

  /* ---- Quiz ----
     `photo`          → key from CONFIG.images
     `correctIndices` → array of option indexes (0-based) that pass. Add as many as you like.
     Counter text uses {n} and {total}. */
  counterTemplate: 'Question {n} of {total}',
  questions: [
    {
      photo: 'sideEyePhoto',
      question: 'What color are you wearing? 👗',
      options: [
        'Black. I know the rules.',
        'Whatever the bride tells me.',
        'White. With a little veil.',
      ],
      correctIndices: [1],
    },
    {
      photo: 'happyCouplePhoto',
      question: 'What are you bringing? 🎁',
      options: [
        'Cash. In this economy? Yes.',
        'A gift from the registry.',
        'My presence has a retail value.',
      ],
      correctIndices: [0, 1],
    },
    {
      photo: 'sideEyePhoto',
      question: 'What if someone objects? 💍',
      options: [
        "I suddenly can't hear.",
        "I'm guarding the microphone.",
        'I object. For the plot.',
      ],
      correctIndices: [1],
    },
  ],

  /* ---- Wrong answer screen ---- */
  wrong: {
    photo: 'sideEyePhoto',
    heading: 'Wrong answer!',
    buttonLabel: 'Try again',
  },

  /* ---- Celebration hero ---- */
  celebration: {
    title: 'You passed!',
    subtitle: "You're invited!",
    badge: 'Guest status: Confirmed',
  },

  /* ---- Invitation card ---- */
  invitation: {
    names: 'Mia & Noah',
    date: 'Saturday, June 12, 2027',
    time: '4:30 PM · Ceremony',
    venue: 'The Willow Garden',
    location: 'Portland, OR',
    dressCode: 'Dress code: Garden formal',
    portrait: 'invitationPortrait',
  },

  /* ---- Confetti palette (muted wedding tones) ---- */
  confettiColors: ['#9E5A6B', '#D8B4BC', '#C7B8A6', '#5C534E'],
};

/* =========================================================
   Helpers
   ========================================================= */
const $ = (sel, root = document) => root.querySelector(sel);

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Tiny DOM builder: h('div', { class: 'x', onClick }, child, 'text') */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    el.append(child.nodeType ? child : document.createTextNode(child));
  }
  return el;
}

/** Styled SVG placeholder (data URI) used when an image fails to load. */
function fallbackSvg({ width = 600, height = 600, label = 'Photo' }) {
  const cx = width / 2;
  const cy = height * 0.42;
  const r = Math.min(width, height) * 0.14;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#EFE0E4"/><stop offset="1" stop-color="#E4D9CC"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <g fill="none" stroke="#9E5A6B" stroke-opacity=".55" stroke-width="${Math.max(width, height) * 0.006}" stroke-linecap="round">
    <circle cx="${cx - r * 0.9}" cy="${cy}" r="${r}"/>
    <circle cx="${cx + r * 0.9}" cy="${cy}" r="${r}"/>
    <path d="M${cx - r * 2.4} ${cy + r * 3} q${r * 0.4} -${r * 1.6} ${r * 1.5} -${r * 1.6} q${r * 0.9} 0 ${r * 0.9} ${r * 0.6} q0 -${r * 0.6} ${r * 0.9} -${r * 0.6} q${r * 1.1} 0 ${r * 1.5} ${r * 1.6}"/>
  </g>
  <text x="50%" y="${height * 0.86}" text-anchor="middle" font-family="Georgia, serif" font-style="italic"
        font-size="${Math.min(width, height) * 0.06}" fill="#7A716A">${label}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/** Build an <img> for a CONFIG.images slot, with a guaranteed fallback. */
function createPhoto(slotKey, className) {
  const slot = CONFIG.images[slotKey] || {};
  const img = h('img', {
    class: `photo ${className}`,
    alt: slot.alt || '',
    width: slot.width || 600,
    height: slot.height || 600,
    decoding: 'async',
    referrerpolicy: 'no-referrer',
  });
  img.addEventListener('error', () => {
    img.onerror = null; // never loop
    img.src = fallbackSvg(slot);
  }, { once: true });
  img.src = slot.src || fallbackSvg(slot);
  return img;
}

/* =========================================================
   Elements & state
   ========================================================= */
const els = {
  quizStage: $('#quiz-stage'),
  card: $('#card'),
  content: $('#card-content'),
  hero: $('#celebration'),
  heroTitle: $('#hero-title'),
  heroSubtitle: $('#hero-subtitle'),
  heroBadge: $('#hero-badge'),
  scrollArrow: $('#scroll-arrow'),
  invitation: $('#invitation'),
  inviteCard: $('#invite-card'),
};

const state = {
  locked: false,        // blocks input while a transition is running
  cleanup: null,        // teardown for the current view (e.g. runaway listeners)
};

/* =========================================================
   View switching (fade + translate)
   ========================================================= */
async function showView(buildView, { mode = 'quiz', focusHeading = true } = {}) {
  state.locked = true;
  if (state.cleanup) { state.cleanup(); state.cleanup = null; }

  const duration = prefersReducedMotion() ? 0 : 280;
  els.content.classList.add('is-hidden');
  await wait(duration);

  els.card.classList.toggle('card--gate', mode === 'gate');
  els.card.classList.toggle('card--quiz', mode !== 'gate');

  const view = buildView();
  els.content.replaceChildren(view.node);
  if (typeof view.afterMount === 'function') state.cleanup = view.afterMount() || null;

  void els.content.offsetWidth; // force reflow so the fade-in transition runs
  els.content.classList.remove('is-hidden');

  if (focusHeading) {
    const heading = els.content.querySelector('[data-heading]');
    if (heading) heading.focus({ preventScroll: true });
  }
  await wait(duration);
  state.locked = false;
}

/* =========================================================
   Stage 1 — Landing gate
   ========================================================= */
function buildLanding() {
  const cfg = CONFIG.landing;

  const photo = createPhoto(cfg.photo, 'photo--landing');
  const title = h('h1', { class: 'card__title', tabindex: '-1', 'data-heading': '' }, cfg.heading);
  const yes = h('button', { class: 'btn btn--primary', type: 'button', onClick: () => startQuiz() }, cfg.yesLabel);
  const no = h('button', { class: 'btn btn--ghost btn--runaway', type: 'button' }, cfg.noLabel);
  const row = h('div', { class: 'btn-row' }, yes, no);

  const node = h('div', { class: 'gate', style: 'display:contents' }, photo, title, row);

  return {
    node,
    afterMount: () => setupRunaway({ card: els.card, no, yes, avoid: [photo, title] }),
  };
}

/**
 * Runaway NO button.
 * The button stays in the layout flow (so nothing shifts) and is moved only with
 * `transform: translate()`. Each flee picks a random spot strictly inside the card's
 * padding box that doesn't overlap YES, the photo or the heading.
 */
function setupRunaway({ card, no, yes, avoid }) {
  let tx = 0;
  let ty = 0;
  let lastFlee = 0;
  const GAP = 14;           // breathing room around obstacles
  const COOLDOWN = 160;     // ms, prevents jitter while the button is mid-flight

  const inflate = (r, m) => ({ left: r.left - m, top: r.top - m, right: r.right + m, bottom: r.bottom + m });
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  function flee(pointer) {
    const now = performance.now();
    if (now - lastFlee < COOLDOWN) return;
    lastFlee = now;

    const cardRect = card.getBoundingClientRect();
    const cs = getComputedStyle(card);
    const inner = {
      left: cardRect.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft),
      right: cardRect.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight),
      top: cardRect.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop),
      bottom: cardRect.bottom - parseFloat(cs.borderBottomWidth) - parseFloat(cs.paddingBottom),
    };

    const cur = no.getBoundingClientRect();
    const w = cur.width;
    const hgt = cur.height;
    const natural = { left: cur.left - tx, top: cur.top - ty }; // position with no transform

    const maxX = inner.right - w;
    const maxY = inner.bottom - hgt;
    if (maxX < inner.left || maxY < inner.top) return; // card too small, stay put

    const yesRect = inflate(yes.getBoundingClientRect(), GAP);
    const hardObstacles = [yesRect, ...avoid.slice(0, 1).map((el) => inflate(el.getBoundingClientRect(), GAP))];
    const softObstacles = avoid.slice(1).map((el) => inflate(el.getBoundingClientRect(), GAP));

    const candidate = (x, y) => ({ left: x, top: y, right: x + w, bottom: y + hgt });
    const dist = (x, y, px, py) => Math.hypot(x + w / 2 - px, y + hgt / 2 - py);

    const tries = [
      // strictest first, then progressively relax
      { soft: true, far: true },
      { soft: true, far: false },
      { soft: false, far: false },
    ];

    let best = null;
    for (const rule of tries) {
      for (let i = 0; i < 80 && !best; i++) {
        const x = inner.left + Math.random() * (maxX - inner.left);
        const y = inner.top + Math.random() * (maxY - inner.top);
        const box = candidate(x, y);
        if (hardObstacles.some((o) => overlaps(box, o))) continue;
        if (rule.soft && softObstacles.some((o) => overlaps(box, o))) continue;
        if (rule.far) {
          if (dist(x, y, cur.left + w / 2, cur.top + hgt / 2) < 90) continue;      // actually move
          if (pointer && dist(x, y, pointer.x, pointer.y) < 110) continue;          // away from finger/cursor
        }
        best = { x, y };
      }
      if (best) break;
    }
    if (!best) return;

    tx = best.x - natural.left;
    ty = best.y - natural.top;
    no.style.transform = `translate(${tx}px, ${ty}px)`;
  }

  const pointerFrom = (e) => (e && 'clientX' in e ? { x: e.clientX, y: e.clientY } : null);

  // Mouse hover (direct)
  const onEnter = (e) => flee(pointerFrom(e));
  // Touch / pen / mouse press — pointerdown beats click, touchstart prevents ghost clicks
  const onDown = (e) => { e.preventDefault(); flee(pointerFrom(e)); };
  const onTouch = (e) => { e.preventDefault(); flee(e.touches[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null); };
  // Never allow an actual click (also covers Enter/Space from the keyboard)
  const onClick = (e) => { e.preventDefault(); e.stopPropagation(); flee(null); };
  // Keyboard users: moving focus onto it makes it dodge too
  const onFocus = () => flee(null);
  // Proximity check: dodge before the cursor even touches it
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const r = no.getBoundingClientRect();
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
    const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
    if (Math.hypot(dx, dy) < 56) flee({ x: e.clientX, y: e.clientY });
  };
  // Layout changes (rotate / resize): snap back to the natural slot
  const onResize = () => { tx = 0; ty = 0; no.style.transform = ''; };

  no.addEventListener('pointerenter', onEnter);
  no.addEventListener('pointerdown', onDown);
  no.addEventListener('touchstart', onTouch, { passive: false });
  no.addEventListener('click', onClick);
  no.addEventListener('focus', onFocus);
  card.addEventListener('pointermove', onMove);
  window.addEventListener('resize', onResize);

  return () => {
    card.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', onResize);
  };
}

/* =========================================================
   Stage 2 — Quiz
   ========================================================= */
function buildQuestion(index) {
  const q = CONFIG.questions[index];
  const total = CONFIG.questions.length;

  const counter = h('p', { class: 'counter' },
    CONFIG.counterTemplate.replace('{n}', index + 1).replace('{total}', total));
  const photo = createPhoto(q.photo, 'photo--quiz');
  const title = h('h2', { class: 'card__title card__title--small', tabindex: '-1', 'data-heading': '' }, q.question);

  const options = h('div', { class: 'options', role: 'group', 'aria-label': 'Answer options' },
    q.options.map((text, i) =>
      h('button', {
        class: 'option',
        type: 'button',
        onClick: (e) => answer(index, i, e.currentTarget),
      }, text)));

  return { node: h('div', { style: 'display:contents' }, counter, photo, title, options) };
}

function startQuiz() {
  if (state.locked) return;
  showView(() => buildQuestion(0), { mode: 'quiz' });
}

async function answer(qIndex, optionIndex, button) {
  if (state.locked) return;
  const q = CONFIG.questions[qIndex];
  const correct = q.correctIndices.includes(optionIndex);

  button.classList.add('is-selected'); // brief blush feedback on touch + click
  state.locked = true;
  await wait(prefersReducedMotion() ? 0 : 180);
  state.locked = false;

  if (!correct) {
    showView(() => buildWrong(qIndex), { mode: 'quiz' });
  } else if (qIndex + 1 < CONFIG.questions.length) {
    showView(() => buildQuestion(qIndex + 1), { mode: 'quiz' });
  } else {
    passQuiz();
  }
}

/* =========================================================
   Stage 3 — Wrong answer
   ========================================================= */
function buildWrong(qIndex) {
  const cfg = CONFIG.wrong;
  const photo = createPhoto(cfg.photo, 'photo--landing');
  const title = h('h2', { class: 'card__title', tabindex: '-1', 'data-heading': '' }, cfg.heading);
  const retry = h('button', {
    class: 'btn btn--primary',
    type: 'button',
    // Restore the exact question the guest failed — progress is preserved
    onClick: () => { if (!state.locked) showView(() => buildQuestion(qIndex), { mode: 'quiz' }); },
  }, cfg.buttonLabel);
  return { node: h('div', { style: 'display:contents' }, photo, title, retry) };
}

/* =========================================================
   Stage 4 — Pass: celebration + invitation
   ========================================================= */
function fillInvitation() {
  const c = CONFIG.celebration;
  const inv = CONFIG.invitation;

  els.heroTitle.textContent = c.title;
  els.heroSubtitle.textContent = c.subtitle;
  els.heroBadge.textContent = c.badge;

  $('#invite-names').textContent = inv.names;
  $('#invite-date').textContent = inv.date;
  $('#invite-time').textContent = inv.time;
  $('#invite-venue').textContent = inv.venue;
  $('#invite-location').textContent = inv.location;
  $('#invite-dress').textContent = inv.dressCode;

  const portrait = $('#invite-portrait');
  portrait.replaceChildren(createPhoto(inv.portrait, 'photo--portrait'));
}

function passQuiz() {
  state.locked = true;
  if (state.cleanup) { state.cleanup(); state.cleanup = null; }

  fillInvitation();
  els.quizStage.hidden = true;
  els.hero.hidden = false;
  els.invitation.hidden = false;

  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  els.heroTitle.focus({ preventScroll: true });

  observeReveal();
  celebrate();
}

/** Fade the invitation card in as it scrolls into view. */
function observeReveal() {
  const card = els.inviteCard;
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    card.classList.add('is-visible');
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      card.classList.add('is-visible');
      io.disconnect();
    }
  }, { threshold: 0.15 });
  io.observe(card);
}

/** Falling rectangular confetti in the wedding palette. Skipped for reduced-motion users. */
function celebrate() {
  if (prefersReducedMotion() || typeof window.confetti !== 'function') return;
  const confetti = window.confetti;

  let shapes = ['square'];
  try {
    if (typeof confetti.shapeFromPath === 'function') {
      shapes = [confetti.shapeFromPath({ path: 'M0 0 L24 0 L24 10 L0 10 Z' })]; // rectangle
    }
  } catch (_) { /* fall back to squares */ }

  const base = {
    colors: CONFIG.confettiColors,
    shapes,
    scalar: 1.1,
    gravity: 0.75,
    ticks: 380,
    disableForReducedMotion: true,
  };

  // Opening burst from both sides…
  confetti({ ...base, particleCount: 60, angle: 60, spread: 70, startVelocity: 55, origin: { x: 0, y: 0.7 } });
  confetti({ ...base, particleCount: 60, angle: 120, spread: 70, startVelocity: 55, origin: { x: 1, y: 0.7 } });

  // …then a gentle shower from the top edge.
  const end = performance.now() + 2800;
  (function shower() {
    confetti({
      ...base,
      particleCount: 3,
      angle: 270,
      spread: 70,
      startVelocity: 14,
      origin: { x: Math.random(), y: -0.05 },
    });
    if (performance.now() < end) requestAnimationFrame(shower);
  })();
}

/* =========================================================
   Boot
   ========================================================= */
els.scrollArrow.addEventListener('click', () => {
  els.invitation.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
});

// Warm the browser cache so every later screen shows its photo instantly
Object.values(CONFIG.images).forEach((slot) => { if (slot.src) new Image().src = slot.src; });

// Initial landing view (no fade-in wait, no focus steal)
(function init() {
  const view = buildLanding();
  els.content.replaceChildren(view.node);
  state.cleanup = view.afterMount() || null;
})();
