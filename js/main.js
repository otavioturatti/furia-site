/* ==========================================================
   FÚRIA! — main.js
   Cinematic loader · custom cursor · canvas embers · countdown
   ========================================================== */

(() => {
  const isTouch = matchMedia('(hover: none)').matches || innerWidth < 800;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============ LOADER ============
  const loader = document.getElementById('loader');
  const counter = document.getElementById('loaderCounter');

  window.addEventListener('load', () => {
    let pct = 0;
    const tick = () => {
      pct += Math.random() * 16 + 4;
      if (pct >= 100) {
        pct = 100;
        counter.textContent = '100';
        setTimeout(() => loader.classList.add('done'), 280);
        return;
      }
      counter.textContent = String(Math.floor(pct)).padStart(2, '0');
      setTimeout(tick, 90 + Math.random() * 60);
    };
    setTimeout(tick, 200);
  });

  // ============ CUSTOM CURSOR ============
  if (!isTouch) {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;

    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const renderRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(renderRing);
    };
    renderRing();

    const hoverables = 'a, button, .entidade, .lote, .countdown-unit, .furia-letter, .footer-logo';
    document.querySelectorAll(hoverables).forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  // ============ HERO SPOTLIGHT ============
  const hero = document.querySelector('.hero');
  const spotlight = document.getElementById('spotlight');

  if (hero && spotlight && !isTouch) {
    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      spotlight.style.left = (e.clientX - rect.left) + 'px';
      spotlight.style.top = (e.clientY - rect.top) + 'px';
      spotlight.style.opacity = '1';
    });
    hero.addEventListener('mouseleave', () => {
      spotlight.style.opacity = '0';
    });
  }

  // ============ EMBERS / PARTICLES ============
  if (!reduceMotion) {
    const canvas = document.getElementById('embers');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const DPR = Math.min(window.devicePixelRatio || 1, 2);
      let W, H;

      const resize = () => {
        W = canvas.offsetWidth;
        H = canvas.offsetHeight;
        canvas.width = W * DPR;
        canvas.height = H * DPR;
        ctx.scale(DPR, DPR);
      };
      resize();
      addEventListener('resize', () => { ctx.setTransform(1, 0, 0, 1, 0, 0); resize(); });

      const COUNT = isTouch ? 45 : 90;
      const embers = [];

      class Ember {
        constructor() { this.reset(true); }
        reset(initial = false) {
          this.x = Math.random() * W;
          this.y = initial ? Math.random() * H : H + Math.random() * 80;
          this.vx = (Math.random() - 0.5) * 0.35;
          this.vy = -(Math.random() * 1.4 + 0.3);
          this.size = Math.random() * 2.2 + 0.4;
          this.life = Math.random() * 0.5 + 0.5;
          this.maxLife = this.life;
          this.flicker = Math.random() * 0.5 + 0.5;
          const palette = Math.random();
          if (palette < 0.65) this.color = [220, 8, 36];     // blood
          else if (palette < 0.9) this.color = [255, 110, 50]; // orange
          else this.color = [58, 143, 255];                    // electric
        }
        update() {
          this.x += this.vx;
          this.y += this.vy;
          this.vy *= 0.992;
          this.vx += (Math.random() - 0.5) * 0.02;
          this.life -= 0.0045;
          this.flicker = 0.7 + Math.sin(Date.now() * 0.01 + this.x) * 0.3;
          if (this.life <= 0 || this.y < -20) this.reset();
        }
        draw() {
          const alpha = (this.life / this.maxLife) * 0.85 * this.flicker;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${alpha})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgb(${this.color[0]}, ${this.color[1]}, ${this.color[2]})`;
          ctx.fill();
        }
      }

      for (let i = 0; i < COUNT; i++) embers.push(new Ember());

      const loop = () => {
        ctx.clearRect(0, 0, W, H);
        ctx.shadowBlur = 0;
        embers.forEach(e => { e.update(); e.draw(); });
        requestAnimationFrame(loop);
      };
      loop();
    }
  }

  // ============ COUNTDOWN ============
  const TARGET = new Date('2026-08-15T22:00:00-03:00').getTime();

  const els = {
    days:    document.querySelector('[data-unit="days"]'),
    hours:   document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]'),
  };

  const tickCountdown = () => {
    const diff = TARGET - Date.now();
    if (diff < 0) {
      Object.values(els).forEach(el => el && (el.textContent = '00'));
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (els.days)    els.days.textContent    = String(d).padStart(3, '0');
    if (els.hours)   els.hours.textContent   = String(h).padStart(2, '0');
    if (els.minutes) els.minutes.textContent = String(m).padStart(2, '0');
    if (els.seconds) els.seconds.textContent = String(s).padStart(2, '0');
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);

  // ============ MAGNETIC BUTTONS ============
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      const strength = 0.25;
      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * strength;
        const dy = (e.clientY - cy) * strength;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
      });
    });
  }

  // ============ SCROLL REVEALS ============
  if (!reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

    const revealSelector = '.manifesto-title, .manifesto-text, .manifesto-stamp, .entidade, .countdown-unit, .countdown-eyebrow, .countdown-date-line, .lote, .footer-headline, .footer-meta';
    document.querySelectorAll(revealSelector).forEach(el => {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  // ============ FURIA LETTER GLITCH ON HOVER ============
  if (!isTouch && !reduceMotion) {
    const letters = document.querySelectorAll('.furia-letter');
    const glyphs = '!@#$%FÚRIA?<>*+';
    letters.forEach(letter => {
      const original = letter.dataset.letter;
      letter.addEventListener('mouseenter', () => {
        let iterations = 0;
        const interval = setInterval(() => {
          letter.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
          iterations++;
          if (iterations > 4) {
            clearInterval(interval);
            letter.textContent = original;
          }
        }, 45);
      });
    });
  }

  // ============ KONAMI EASTER EGG ============
  // Toggle blood mode with "F U R I A"
  const keys = [];
  const target = ['f', 'u', 'r', 'i', 'a'];
  addEventListener('keydown', e => {
    keys.push(e.key.toLowerCase());
    if (keys.length > 5) keys.shift();
    if (keys.join('') === target.join('')) {
      document.body.style.filter = document.body.style.filter ? '' : 'hue-rotate(-20deg) contrast(1.1) saturate(1.3)';
      keys.length = 0;
    }
  });
})();
