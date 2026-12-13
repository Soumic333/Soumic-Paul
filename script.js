/* =========================================================
   PROJECT: SOUMIC PAUL — CINEMATIC PORTFOLIO
   Design Direction: Peaky Blinders-inspired Cinematic Archive
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================
     1. GLOBAL CONSTANTS
     ========================================================= */
  const NAV_OFFSET = 78;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================================
     3. CLEAN ANCHOR NAVIGATION WITH OFFSET
     Zero-lag smooth native scrolling to target sections
     ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      const topPos = target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;

      window.scrollTo({
        top: topPos,
        behavior: 'smooth'
      });

      if (history.pushState) {
        history.pushState(null, '', targetId);
      }
    });
  });

  /* =========================================================
     4. SCROLL SPY: ACTIVE NAV LINK & CHAPTER READOUT
     Uses IntersectionObserver for 60fps performance
     ========================================================= */
  const navLinks = document.querySelectorAll('.nav-content nav a');
  const chapters = document.querySelectorAll('.archive-chapter');

  if (chapters.length > 0) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');

          // Highlight current navigation link
          navLinks.forEach(link => {
            const href = link.getAttribute('href').replace('#', '');
            if (href === currentId) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, {
      rootMargin: '-20% 0px -55% 0px',
      threshold: 0
    });

    chapters.forEach(chapter => navObserver.observe(chapter));

    // Pause CSS infinite @keyframes in off-screen sections for rock-solid Chrome 180Hz rendering
    const perfTargets = document.querySelectorAll('.archive-chapter, #gazetteWrapper, .site-footer');
    if (perfTargets.length > 0 && 'IntersectionObserver' in window) {
      const perfObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('perf-offscreen', !entry.isIntersecting);
        });
      }, { rootMargin: '240px 0px', threshold: 0 });
      perfTargets.forEach((el) => perfObserver.observe(el));
    }
  }

  /* =========================================================
     4B. SYMMETRIC 3D HOLO-BLUEPRINT INTERACTIVE STAGE (180Hz LOCKED)
     ========================================================= */
  const heroStage = document.getElementById('heroAiEeeStage');
  const heroRig = document.getElementById('hero3dRig');
  const heroSection = document.getElementById('home');
  const heroArchBackdrop = document.getElementById('heroArchBackdrop');
  const heroKineticBg = document.getElementById('heroKineticBg');
  const heroCenterBeacon = document.getElementById('heroCenterBeacon');
  const heroStagePlinth = document.getElementById('heroStagePlinth');
  const heroPlinthLink = document.getElementById('heroPlinthLink');
  const heroPlinthReadout = document.getElementById('heroPlinthReadout');
  const tvCards = heroRig ? Array.from(heroRig.querySelectorAll('.hero-tv-card')) : [];

  if (heroStage && heroRig) {
    let heroVisible = true;
    let heroPointer = false;
    let hTargetX = 0;
    let hTargetY = 0;
    let hCurX = 0;
    let hCurY = 0;
    let heroRaf = null;
    let lastHeroTs = 0;
    let prevHeroTransform = '';
    let prevArchTransform = '';
    let prevKineticTransform = '';
    let activeChannelIdx = 0;
    let pauseScanUntil = 0;

    let hHoverPending = false;
    let hMouseX = 0;
    let hMouseY = 0;
    const parallaxHost = heroSection || heroStage;
    parallaxHost.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 900 || prefersReduced) return;
      hMouseX = e.clientX;
      hMouseY = e.clientY;
      if (hHoverPending) return;
      hHoverPending = true;
      requestAnimationFrame(() => {
        hHoverPending = false;
        heroPointer = true;
        const rect = parallaxHost.getBoundingClientRect();
        const nx = ((hMouseX - rect.left) / (rect.width || 1) - 0.5) * 2;
        const ny = ((hMouseY - rect.top) / (rect.height || 1) - 0.5) * 2;
        hTargetY = nx * 9.5;
        hTargetX = -ny * 6.5;
      });
    }, { passive: true });

    parallaxHost.addEventListener('mouseleave', () => {
      heroPointer = false;
    });

    let plinthTimer = null;
    const pulsePlinth = () => {
      if (!heroStagePlinth) return;
      heroStagePlinth.classList.remove('is-plinth-pulse');
      void heroStagePlinth.offsetWidth;
      heroStagePlinth.classList.add('is-plinth-pulse');
      clearTimeout(plinthTimer);
      plinthTimer = setTimeout(() => {
        heroStagePlinth.classList.remove('is-plinth-pulse');
      }, 360);
    };

    const setActiveChannel = (idx, pauseMs = 0) => {
      if (!tvCards.length) return;
      activeChannelIdx = ((idx % tvCards.length) + tvCards.length) % tvCards.length;
      if (pauseMs > 0) pauseScanUntil = Date.now() + pauseMs;
      tvCards.forEach((card, i) => {
        card.classList.toggle('is-channel-active', i === activeChannelIdx);
      });
      const current = tvCards[activeChannelIdx];
      const ch = current.dataset.ch || 'CH 01';
      const title = current.dataset.title || 'AI EXPLORER';
      const target = current.dataset.target || '#projects';
      if (heroPlinthReadout) heroPlinthReadout.textContent = `${ch} \u2022 ${title} \u2192`;
      if (heroPlinthLink) heroPlinthLink.setAttribute('href', target);
    };

    const scrollToHeroTarget = (targetId) => {
      const targetEl = targetId ? document.querySelector(targetId) : null;
      if (!targetEl) return;
      const topPos = targetEl.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;
      window.scrollTo({ top: topPos, behavior: 'smooth' });
      if (history.pushState) history.pushState(null, '', targetId);
    };

    // Interactive per-card 3D tilt, specular glint, spotlight sync & section jump
    tvCards.forEach((card, idx) => {
      const tiltWrap = card.querySelector('.tv-tilt-wrap');
      const glint = card.querySelector('.tv-cursor-glint');
      let cardPending = false;
      let cx = 0;
      let cy = 0;

      card.addEventListener('pointerenter', () => {
        setActiveChannel(idx, 5000);
        pulsePlinth();
      });

      card.addEventListener('focus', () => {
        setActiveChannel(idx, 5000);
      });

      card.addEventListener('mousemove', (e) => {
        if (!isFinePointer || window.innerWidth <= 900 || prefersReduced || !tiltWrap) return;
        cx = e.clientX;
        cy = e.clientY;
        if (cardPending) return;
        cardPending = true;
        requestAnimationFrame(() => {
          cardPending = false;
          const rect = card.getBoundingClientRect();
          const lx = (cx - rect.left) / (rect.width || 1);
          const ly = (cy - rect.top) / (rect.height || 1);
          const rotY = (lx - 0.5) * 20;
          const rotX = -(ly - 0.5) * 16;
          tiltWrap.style.transform = `translate3d(0, -4px, 38px) scale(1.06) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
          if (glint) {
            glint.style.transform = `translate3d(${(lx * Math.max(160, rect.width - 24)).toFixed(1)}px, ${(ly * 54).toFixed(1)}px, 0)`;
          }
        });
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        if (tiltWrap) tiltWrap.style.transform = '';
        pauseScanUntil = Date.now() + 2500;
      });

      card.addEventListener('click', () => {
        setActiveChannel(idx, 6000);
        pulsePlinth();
        scrollToHeroTarget(card.dataset.target);
      });
    });

    // Portrait crest interactive cycle burst
    if (heroCenterBeacon) {
      let crestTimer = null;
      heroCenterBeacon.addEventListener('click', (e) => {
        if (e.target.closest && e.target.closest('#heroPlinthLink')) return;
        heroCenterBeacon.classList.remove('is-crest-pulse');
        void heroCenterBeacon.offsetWidth;
        heroCenterBeacon.classList.add('is-crest-pulse');
        clearTimeout(crestTimer);
        crestTimer = setTimeout(() => {
          heroCenterBeacon.classList.remove('is-crest-pulse');
        }, 600);
        pulsePlinth();
        setActiveChannel(activeChannelIdx + 1, 4500);
      });
    }

    // Subtle magnetic lift on Hero action buttons
    if (isFinePointer && !prefersReduced) {
      const heroActionBtns = heroSection ? heroSection.querySelectorAll('.hero-ai-actions a') : [];
      heroActionBtns.forEach((btn) => {
        let btnPending = false;
        let bx = 0;
        let by = 0;
        btn.addEventListener('mousemove', (e) => {
          if (window.innerWidth <= 900) return;
          bx = e.clientX;
          by = e.clientY;
          if (btnPending) return;
          btnPending = true;
          requestAnimationFrame(() => {
            btnPending = false;
            const r = btn.getBoundingClientRect();
            const dx = ((bx - r.left) / (r.width || 1) - 0.5) * 9;
            const dy = ((by - r.top) / (r.height || 1) - 0.5) * 6;
            btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
          });
        }, { passive: true });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }

    // Broadcast channel auto-scanner (pauses when off-screen or user interacts)
    if (tvCards.length > 1 && !prefersReduced) {
      setInterval(() => {
        if (!heroVisible || document.hidden || Date.now() < pauseScanUntil) return;
        setActiveChannel(activeChannelIdx + 1, 0);
      }, 2800);
    }

    const renderHero3D = (ts = 0) => {
      if (!heroVisible || document.hidden || prefersReduced) {
        heroRaf = null;
        lastHeroTs = 0;
        return;
      }
      const dtMs = lastHeroTs ? (ts - lastHeroTs) : 16.667;
      lastHeroTs = ts;
      const dt60 = Math.min(3, dtMs / 16.6667);

      if (window.innerWidth > 900) {
        if (!heroPointer) {
          const t = ts * 0.001;
          hTargetY = Math.sin(t) * 4.8;
          hTargetX = Math.cos(t * 0.8) * 2.4;
        }
        const lerp = 1 - Math.pow(1 - 0.085, dt60);
        hCurX += (hTargetX - hCurX) * lerp;
        hCurY += (hTargetY - hCurY) * lerp;

        const nextT = `rotateX(${hCurX.toFixed(2)}deg) rotateY(${hCurY.toFixed(2)}deg)`;
        if (nextT !== prevHeroTransform) {
          heroRig.style.transform = nextT;
          prevHeroTransform = nextT;
        }

        if (heroArchBackdrop) {
          const archT = `translate3d(${(-hCurY * 1.1).toFixed(2)}px, ${(hCurX * 0.85).toFixed(2)}px, -24px)`;
          if (archT !== prevArchTransform) {
            heroArchBackdrop.style.transform = archT;
            prevArchTransform = archT;
          }
        }

        if (heroKineticBg) {
          const kinT = `translate3d(${(-hCurY * 1.8).toFixed(2)}px, ${(hCurX * 1.2).toFixed(2)}px, 0)`;
          if (kinT !== prevKineticTransform) {
            heroKineticBg.style.transform = kinT;
            prevKineticTransform = kinT;
          }
        }
      } else {
        if (prevHeroTransform !== '') {
          heroRig.style.transform = '';
          prevHeroTransform = '';
        }
        if (heroArchBackdrop && prevArchTransform !== '') {
          heroArchBackdrop.style.transform = '';
          prevArchTransform = '';
        }
        if (heroKineticBg && prevKineticTransform !== '') {
          heroKineticBg.style.transform = '';
          prevKineticTransform = '';
        }
      }

      heroRaf = requestAnimationFrame(renderHero3D);
    };

    const startHero3D = () => {
      if (!heroRaf && heroVisible && !document.hidden && !prefersReduced) {
        lastHeroTs = 0;
        heroRaf = requestAnimationFrame(renderHero3D);
      }
    };

    if (heroSection && 'IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) startHero3D();
      }, { threshold: 0.05 });
      heroObs.observe(heroSection);
    }
    document.addEventListener('visibilitychange', startHero3D);
    startHero3D();
  }

  /* =========================================================
     5. MOBILE MENU ACCESSIBILITY & DRAWER
     ========================================================= */
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const navWrap = document.querySelector('.nav-wrap');

  if (mobileBtn && navWrap) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = navWrap.classList.toggle('menu-open');
      mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    const mobileLinks = navWrap.querySelectorAll('.nav-content a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        navWrap.classList.remove('menu-open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* =========================================================
     6. CINEMATIC FIREWORK PARTICLES & SPARKS ENGINE
     Industrial furnace sparks, cursor trails & radial bursts
     ========================================================= */
  const sparksCanvas = document.getElementById('cinematicSparksCanvas');

  if (sparksCanvas && !prefersReduced) {
    const ctx = sparksCanvas.getContext('2d');
    let width = (sparksCanvas.width = window.innerWidth);
    let height = (sparksCanvas.height = window.innerHeight);

    let sparkResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(sparkResizeTimer);
      sparkResizeTimer = setTimeout(() => {
        width = sparksCanvas.width = window.innerWidth;
        height = sparksCanvas.height = window.innerHeight;
      }, 150);
    }, { passive: true });

    // Interactive particle pool (on-demand RAF only — zero continuous idle Chrome damage)
    const particles = [];
    const maxParticles = isFinePointer ? 56 : 20;

    // Pre-bake radial ember glow sprites once (avoids per-particle path/arc & string allocation)
    const sparkPalette = [
      '232, 217, 186',  // Parchment #E8D9BA
      '212, 163, 89',   // Gold #D4A359
      '184, 138, 74',   // Antique Gold #B88A4A
      '255, 170, 70',   // Warm Furnace Amber
      '255, 215, 120'   // Golden incandescent
    ];
    const sparkSprites = sparkPalette.map((rgb) => {
      const sp = document.createElement('canvas');
      sp.width = 16;
      sp.height = 16;
      const sctx = sp.getContext('2d');
      const g = sctx.createRadialGradient(8, 8, 0.5, 8, 8, 8);
      g.addColorStop(0, `rgba(${rgb}, 1)`);
      g.addColorStop(0.55, `rgba(${rgb}, 0.55)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 16, 16);
      return sp;
    });

    class Spark {
      constructor(x, y, vx, vy, size, life, spriteIdx) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = size;
        this.initialLife = life;
        this.life = life;
        this.sprite = sparkSprites[spriteIdx] || sparkSprites[0];
        this.gravity = 0.045;
        this.friction = 0.985;
      }

      update(dt60) {
        const damp = Math.pow(this.friction, dt60);
        this.vx *= damp;
        this.vy = this.vy * damp + this.gravity * dt60;
        this.x += this.vx * dt60;
        this.y += this.vy * dt60;
        this.life -= dt60;
      }

      draw(c) {
        const progress = Math.max(0, this.life / this.initialLife);
        const alpha = Math.min(1, progress * 0.9);
        if (alpha <= 0.01) return;
        const r = Math.max(1.2, this.size * progress * 2.1);
        c.globalAlpha = alpha;
        c.drawImage(this.sprite, this.x - r, this.y - r, r * 2, r * 2);
      }
    }

    let sparkRafId = null;
    let lastSparkTs = 0;

    function startSparkLoop() {
      if (!sparkRafId && particles.length > 0 && !document.hidden) {
        lastSparkTs = 0;
        sparkRafId = requestAnimationFrame(renderSparkSystem);
      }
    }

    function createSparkTrail(x, y, count = 2) {
      if (particles.length >= maxParticles) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.6 + 0.3;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 0.3;
        const size = Math.random() * 2.2 + 0.8;
        const life = Math.floor(Math.random() * 24 + 16);
        const colIdx = Math.floor(Math.random() * sparkSprites.length);
        particles.push(new Spark(x, y, vx, vy, size, life, colIdx));
      }
      startSparkLoop();
    }

    function triggerSparkBurst(x, y, count = 12) {
      const actualCount = Math.min(count, maxParticles - particles.length + 8);
      for (let i = 0; i < actualCount; i++) {
        const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.4;
        const speed = Math.random() * 3.8 + 1.2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 0.6;
        const size = Math.random() * 2.8 + 1.1;
        const life = Math.floor(Math.random() * 34 + 22);
        const colIdx = Math.floor(Math.random() * sparkSprites.length);
        particles.push(new Spark(x, y, vx, vy, size, life, colIdx));
      }
      startSparkLoop();
    }

    // Expose trigger globally for interactive elements
    window.triggerCinematicSpark = (x, y, count = 12) => {
      triggerSparkBurst(x, y, count);
    };

    // Mouse movement listener (throttled, desktop pointers only)
    if (isFinePointer) {
      let lastMoveTime = 0;
      window.addEventListener('mousemove', (e) => {
        const now = performance.now();
        if (now - lastMoveTime > 48) {
          lastMoveTime = now;
          createSparkTrail(e.clientX, e.clientY, 1);

          if (Math.random() < 0.02) {
            triggerSparkBurst(e.clientX, e.clientY, 5);
          }
        }
      }, { passive: true });

      // Delegated hover spark for primary interactive controls
      document.addEventListener('pointerover', (e) => {
        const target = e.target.closest && e.target.closest('.archive-btn, .hero-btn-primary, .hero-btn-secondary, .hero-btn-ghost, .hero-tv-card, .social-3d-card, .mailbox-door, .mailbox-send-btn, .clapper-scene-tab, .clapper-sticks-assembly, .case-file-dossier');
        if (!target || (e.relatedTarget && target.contains(e.relatedTarget))) return;
        const rect = target.getBoundingClientRect();
        triggerSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
      }, { passive: true });
    }

    // Click burst on document
    window.addEventListener('click', (e) => {
      triggerSparkBurst(e.clientX, e.clientY, 12);
    }, { passive: true });

    function renderSparkSystem(ts = 0) {
      if (document.hidden || particles.length === 0) {
        ctx.clearRect(0, 0, width, height);
        sparkRafId = null;
        lastSparkTs = 0;
        return;
      }

      if (lastSparkTs && ts - lastSparkTs < 15.5) {
        sparkRafId = requestAnimationFrame(renderSparkSystem);
        return;
      }

      const dtMs = lastSparkTs ? (ts - lastSparkTs) : 16.667;
      lastSparkTs = ts;
      const dt60 = Math.min(3, dtMs / 16.6667);

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update(dt60);
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.draw(ctx);
      }
      ctx.globalAlpha = 1;
      if (particles.length === 0) {
        ctx.clearRect(0, 0, width, height);
        sparkRafId = null;
        lastSparkTs = 0;
        return;
      }
      sparkRafId = requestAnimationFrame(renderSparkSystem);
    }

    document.addEventListener('visibilitychange', startSparkLoop);
  }

  /* =========================================================
     6B. PERSONAL MEMORANDUM — 3D STEREOSCOPE & SIGNAL-TO-CINEMA OSCILLOSCOPE
     Coupled dual-plane 3D parallax + live electrical-to-cinema waveform morph
     ========================================================= */
  const aboutTheater = document.getElementById('about3dTheater');
  const stereoPhotoCard = document.getElementById('stereoPhotoCard');
  const memoConsoleShell = document.querySelector('#memoConsole3d .memo-console-shell');
  const signalCanvas = document.getElementById('memoSignalCanvas');

  if (aboutTheater && stereoPhotoCard && memoConsoleShell) {
    let pointerActive = false;
    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;

    let aboutHoverPending = false;
    let aboutMouseX = 0;
    let aboutMouseY = 0;
    aboutTheater.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 900 || prefersReduced) return;
      aboutMouseX = e.clientX;
      aboutMouseY = e.clientY;
      if (aboutHoverPending) return;
      aboutHoverPending = true;
      requestAnimationFrame(() => {
        aboutHoverPending = false;
        pointerActive = true;
        const rect = aboutTheater.getBoundingClientRect();
        const nx = ((aboutMouseX - rect.left) / (rect.width || 1) - 0.5) * 2;  // -1 .. 1
        const ny = ((aboutMouseY - rect.top) / (rect.height || 1) - 0.5) * 2; // -1 .. 1
        targetRotY = nx * 9;
        targetRotX = -ny * 7;
      });
    }, { passive: true });

    aboutTheater.addEventListener('mouseleave', () => {
      pointerActive = false;
    });

    const sigCtx = signalCanvas ? signalCanvas.getContext('2d') : null;
    let sigGrad = null;
    if (sigCtx && signalCanvas) {
      sigGrad = sigCtx.createLinearGradient(0, 0, signalCanvas.width, 0);
      sigGrad.addColorStop(0, '#D4AF37');
      sigGrad.addColorStop(0.5, '#FFD700');
      sigGrad.addColorStop(1, '#FFF2C2');
    }

    let phase = 0;
    let isMemoVisible = false;
    let memoRafId = null;
    let lastMemoTs = 0;
    let lastMemoOscTs = 0;

    let prevMemoT1 = '';
    let prevMemoT2 = '';
    const renderMemo3D = (timeMs) => {
      if (!isMemoVisible || document.hidden) {
        memoRafId = null;
        lastMemoTs = 0;
        return;
      }

      const dtMs = lastMemoTs ? (timeMs - lastMemoTs) : 16.667;
      lastMemoTs = timeMs;
      const dt60 = Math.min(3, dtMs / 16.6667);

      if (window.innerWidth > 900 && !prefersReduced) {
        if (!pointerActive) {
          const t = timeMs * 0.0011;
          targetRotY = Math.sin(t) * 5.2;
          targetRotX = Math.cos(t * 0.85) * 3.4;
        }
        const lerp = 1 - Math.pow(1 - 0.08, dt60);
        curRotX += (targetRotX - curRotX) * lerp;
        curRotY += (targetRotY - curRotY) * lerp;

        const t1 = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${(curRotY + 3).toFixed(2)}deg)`;
        const t2 = `rotateX(${(curRotX * 0.55).toFixed(2)}deg) rotateY(${(curRotY * 0.45 - 2).toFixed(2)}deg)`;
        if (t1 !== prevMemoT1) { stereoPhotoCard.style.transform = t1; prevMemoT1 = t1; }
        if (t2 !== prevMemoT2) { memoConsoleShell.style.transform = t2; prevMemoT2 = t2; }
      }

      phase += 0.065 * dt60;
      if (sigCtx && signalCanvas && (!lastMemoOscTs || timeMs - lastMemoOscTs >= 15.5)) {
        lastMemoOscTs = timeMs;
        const w = signalCanvas.width;
        const h = signalCanvas.height;
        const midY = h / 2;

        sigCtx.clearRect(0, 0, w, h);

        sigCtx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
        sigCtx.lineWidth = 1;
        sigCtx.beginPath();
        sigCtx.moveTo(0, midY);
        sigCtx.lineTo(w, midY);
        sigCtx.stroke();

        sigCtx.strokeStyle = sigGrad;
        sigCtx.lineWidth = 1.6;
        sigCtx.beginPath();

        for (let x = 0; x <= w; x += 2) {
          const progress = x / w;
          const rawSine = Math.sin(x * 0.055 - phase);
          const sharpness = 4.2 * (1 - progress) + 0.15;
          const morphed = Math.tanh(rawSine * sharpness) / Math.tanh(sharpness);
          const env = 0.5 + 0.5 * Math.sin(x * 0.015 + phase * 0.4);
          const y = midY + morphed * (h * 0.34) * env;

          if (x === 0) sigCtx.moveTo(x, y);
          else sigCtx.lineTo(x, y);
        }
        sigCtx.stroke();
      }

      memoRafId = requestAnimationFrame(renderMemo3D);
    };

    const startMemoLoop = () => {
      if (!memoRafId && isMemoVisible && !document.hidden) {
        lastMemoTs = 0;
        memoRafId = requestAnimationFrame(renderMemo3D);
      }
    };

    const memoObserver = new IntersectionObserver((entries) => {
      isMemoVisible = entries[0].isIntersecting;
      if (isMemoVisible) startMemoLoop();
    }, { threshold: 0.05 });
    memoObserver.observe(aboutTheater);

    document.addEventListener('visibilitychange', startMemoLoop);
  }

  /* =========================================================
     7. MILESTONE DISPATCHES — 3D ORBITAL SPACE SHOWCASE
     ========================================================= */
  const surrealVoid = document.getElementById('gazetteWrapper');
  const surrealStage = document.getElementById('surrealOrbitStage');
  const surrealRing = document.getElementById('surrealOrbitRing');
  const voidGyroAssembly = document.getElementById('voidGyroAssembly');
  const voidCursorAura = document.getElementById('voidCursorAura');
  const surrealCards = document.querySelectorAll('.surreal-orb-card');

  if (surrealStage && surrealRing && surrealCards.length > 0) {
    const totalNodes = surrealCards.length;
    const stepDeg = 360 / totalNodes;
    let orbitYaw = 0;
    let targetYaw = null;
    let orbitPitch = -4;
    let passivePitchTilt = 0;
    let velYaw = 0;
    let isDraggingVoid = false;
    let hasMovedVoid = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastX = 0;
    let lastY = 0;
    let pauseOrbitUntil = 0;
    let isHoveringCard = false;
    let prevClosestIdx = -1;
    let isVoidVisible = false;
    let voidRafId = null;

    const computeMobileOrbitRadius = () => Math.max(114, Math.min(182, window.innerWidth * 0.34));
    let dragAxis = null;
    const mobileOrbitMq = window.matchMedia('(max-width: 900px)');
    let isMobileOrbit = mobileOrbitMq.matches;
    let orbitRadiusCached = isMobileOrbit ? computeMobileOrbitRadius() : 415;
    const syncMobileOrbitMetrics = () => {
      isMobileOrbit = window.innerWidth <= 900;
      orbitRadiusCached = isMobileOrbit ? computeMobileOrbitRadius() : 415;
    };
    if (mobileOrbitMq.addEventListener) {
      mobileOrbitMq.addEventListener('change', () => {
        syncMobileOrbitMetrics();
        renderSurrealOrbit(performance.now());
      });
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        syncMobileOrbitMetrics();
        renderSurrealOrbit(performance.now());
      }).observe(surrealStage);
    }
    let orbitResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(orbitResizeTimer);
      orbitResizeTimer = setTimeout(() => {
        syncMobileOrbitMetrics();
        renderSurrealOrbit(performance.now());
      }, 60);
    }, { passive: true });

    const renderSurrealOrbit = (nowTime = 0) => {
      const radius = orbitRadiusCached;
      const totalPitch = orbitPitch + passivePitchTilt;
      const ringT = `rotateX(${totalPitch.toFixed(2)}deg)`;
      if (surrealRing._prevT !== ringT) {
        surrealRing.style.transform = ringT;
        surrealRing._prevT = ringT;
      }

      const arcAmp = isMobileOrbit ? 7 : 18;
      const pulseAmp = isMobileOrbit ? 6 : 16;
      const tiltAmp = isMobileOrbit ? 2.4 : 5.2;

      let closestIdx = 0;
      let highestFrontness = -2;

      surrealCards.forEach((card, i) => {
        const angleDeg = i * stepDeg + orbitYaw;
        const rad = (angleDeg * Math.PI) / 180;
        const frontness = Math.cos(rad);

        if (frontness > highestFrontness) {
          highestFrontness = frontness;
          closestIdx = i;
        }

        const waveT = nowTime * 0.0012;
        const floatArcY = Math.sin(rad * 2 + waveT) * arcAmp;
        const radialPulse = radius + Math.cos(rad * 3 - waveT) * pulseAmp;
        const tiltZ = Math.sin(rad + waveT * 0.5) * -tiltAmp;

        let cardOpacity;
        if (isMobileOrbit) {
          cardOpacity = frontness <= -0.18
            ? 0
            : (frontness >= 0.45 ? 1 : Math.min(1, 0.45 + (frontness + 0.18) * 0.87));
          const pe = frontness <= -0.18 ? 'none' : '';
          if (card._prevPe !== pe) { card.style.pointerEvents = pe; card._prevPe = pe; }
          const depthScale = 0.84 + Math.max(0, (frontness + 1) * 0.5) * 0.16;
          card.style.transform = `rotateY(${angleDeg.toFixed(2)}deg) translateZ(${radialPulse.toFixed(1)}px) translateY(${floatArcY.toFixed(1)}px) rotateZ(${tiltZ.toFixed(2)}deg) scale3d(${depthScale.toFixed(3)}, ${depthScale.toFixed(3)}, 1)`;
        } else {
          cardOpacity = Math.max(0.24, Math.min(1, (frontness + 1.15) / 1.82));
          if (card._prevPe !== '') { card.style.pointerEvents = ''; card._prevPe = ''; }
          card.style.transform = `rotateY(${angleDeg.toFixed(2)}deg) translateZ(${radialPulse.toFixed(1)}px) translateY(${floatArcY.toFixed(1)}px) rotateZ(${tiltZ.toFixed(2)}deg)`;
        }

        const opStr = cardOpacity.toFixed(2);
        if (card._prevOp !== opStr) {
          card.style.opacity = opStr;
          card._prevOp = opStr;
        }
        const zStr = String(Math.round((frontness + 1) * 50));
        if (card._prevZ !== zStr) {
          card.style.zIndex = zStr;
          card._prevZ = zStr;
        }
      });

      if (closestIdx !== prevClosestIdx) {
        prevClosestIdx = closestIdx;
        surrealCards.forEach((card, i) => {
          card.classList.toggle('is-orb-focus', i === closestIdx);
        });
      }
    };

    const focusNodeByIndex = (targetIdx) => {
      const normalizedIdx = ((targetIdx % totalNodes) + totalNodes) % totalNodes;
      const desiredMod = -normalizedIdx * stepDeg;
      const currentMod = orbitYaw;
      const diff = ((desiredMod - currentMod) % 360 + 540) % 360 - 180;
      targetYaw = currentMod + diff;
      pauseOrbitUntil = performance.now() + 4800;
    };

    let lastVoidTs = 0;
    const animateVoidLoop = (now) => {
      if (!isVoidVisible || document.hidden) {
        voidRafId = null;
        lastVoidTs = 0;
        return;
      }
      const dtMs = lastVoidTs ? (now - lastVoidTs) : 16.667;
      lastVoidTs = now;
      const dt60 = Math.min(3, dtMs / 16.6667);

      if (targetYaw !== null) {
        const delta = targetYaw - orbitYaw;
        orbitYaw += delta * (1 - Math.pow(1 - 0.11, dt60));
        if (Math.abs(delta) < 0.12) {
          orbitYaw = targetYaw;
          targetYaw = null;
        }
      } else if (!isDraggingVoid) {
        orbitPitch += (-4 - orbitPitch) * (1 - Math.pow(1 - 0.085, dt60));
        if (Math.abs(-4 - orbitPitch) < 0.05) orbitPitch = -4;

        if (Math.abs(velYaw) > 0.18) {
          orbitYaw += velYaw * dt60;
          velYaw *= Math.pow(0.9, dt60);
        } else {
          velYaw = 0;
          if (!isHoveringCard && now > pauseOrbitUntil && !prefersReduced) {
            orbitYaw -= 0.16 * dt60;
          }
        }
      }
      renderSurrealOrbit(now);
      voidRafId = requestAnimationFrame(animateVoidLoop);
    };

    const startVoidLoop = () => {
      if (!voidRafId && isVoidVisible && !document.hidden) {
        lastVoidTs = 0;
        voidRafId = requestAnimationFrame(animateVoidLoop);
      }
    };

    const voidObserver = new IntersectionObserver((entries) => {
      isVoidVisible = entries[0].isIntersecting;
      if (isVoidVisible) startVoidLoop();
    }, { threshold: 0.05 });
    voidObserver.observe(surrealVoid || surrealStage);

    document.addEventListener('visibilitychange', startVoidLoop);

    if (surrealVoid && voidCursorAura) {
      let voidHoverPending = false;
      let voidHoverX = 0;
      let voidHoverY = 0;
      surrealVoid.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 900 || prefersReduced) return;
        voidHoverX = e.clientX;
        voidHoverY = e.clientY;
        if (voidHoverPending) return;
        voidHoverPending = true;
        requestAnimationFrame(() => {
          voidHoverPending = false;
          const rect = surrealVoid.getBoundingClientRect();
          const relX = voidHoverX - rect.left - rect.width / 2;
          const relY = voidHoverY - rect.top - rect.height / 2;
          voidCursorAura.style.transform = `translate3d(calc(-50% + ${(relX * 0.65).toFixed(1)}px), calc(-50% + ${(relY * 0.65).toFixed(1)}px), 0)`;
          passivePitchTilt = 0;
        });
      }, { passive: true });

      surrealVoid.addEventListener('mouseleave', () => {
        voidCursorAura.style.transform = 'translate3d(-50%, -50%, 0)';
        passivePitchTilt = 0;
      });
    }

    let lastVoidMoveTs = 0;
    surrealStage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDraggingVoid = true;
      hasMovedVoid = false;
      dragAxis = null;
      targetYaw = null;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastVoidMoveTs = performance.now();
      velYaw = 0;
      surrealStage.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingVoid) return;
      const totalDx = e.clientX - dragStartX;
      const totalDy = e.clientY - dragStartY;

      if (!dragAxis) {
        if (Math.abs(totalDy) > 6 && Math.abs(totalDy) > Math.abs(totalDx)) {
          // Vertical swipe/drag: release immediately so normal page scroll is unobstructed
          hasMovedVoid = true;
          isDraggingVoid = false;
          dragAxis = null;
          surrealStage.classList.remove('is-dragging');
          return;
        }
        if (Math.abs(totalDx) > 6) {
          dragAxis = 'x';
          hasMovedVoid = true;
          lastX = e.clientX;
          lastVoidMoveTs = performance.now();
        }
        return;
      }

      const nowMove = performance.now();
      const moveDt = Math.max(4, nowMove - lastVoidMoveTs);
      lastVoidMoveTs = nowMove;
      const dx = e.clientX - lastX;
      orbitYaw += dx * 0.36;
      velYaw = Math.max(-7, Math.min(7, (dx / moveDt) * 4.6));
      lastX = e.clientX;
    }, { passive: true });

    const endVoidDrag = () => {
      if (!isDraggingVoid) return;
      isDraggingVoid = false;
      dragAxis = null;
      isHoveringCard = false;
      pauseOrbitUntil = 0;
      passivePitchTilt = 0;
      surrealStage.classList.remove('is-dragging');
    };

    window.addEventListener('pointerup', endVoidDrag);
    window.addEventListener('pointercancel', endVoidDrag);

    surrealCards.forEach((card, i) => {
      card.addEventListener('mouseenter', () => {
        isHoveringCard = true;
      });
      card.addEventListener('mouseleave', () => {
        isHoveringCard = false;
      });
      card.addEventListener('click', () => {
        if (hasMovedVoid) return;
        focusNodeByIndex(i);
      });
    });

    renderSurrealOrbit(0);
  }

  /* =========================================================
     8. RESTORED STATS COUNT-UP ANIMATION (REQUIREMENT 4 & 13)
     Preserves authentic numbers and animates smoothly on entry
     ========================================================= */
  const statElements = document.querySelectorAll('.stat-num, .count-up');
  let statsTriggered = false;

  if (statElements.length > 0) {
    const statsContainer = document.getElementById('about-stats');

    const animateStatistics = () => {
      if (statsTriggered) return;
      statsTriggered = true;

      statElements.forEach(stat => {
        const targetVal = parseInt(
          stat.getAttribute('data-target') || stat.innerText.replace(/[^0-9]/g, ''),
          10
        );
        if (isNaN(targetVal)) return;

        if (prefersReduced) {
          stat.innerText = targetVal;
          return;
        }

        let current = 0;
        const duration = 1600;
        const step = Math.max(1, Math.ceil(targetVal / (duration / 25)));

        const timer = setInterval(() => {
          current += step;
          if (current >= targetVal) {
            stat.innerText = targetVal;
            clearInterval(timer);
          } else {
            stat.innerText = current;
          }
        }, 25);
      });
    };

    if (statsContainer) {
      const statsObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          animateStatistics();
          statsObserver.unobserve(entries[0].target);
        }
      }, { threshold: 0.2 });

      statsObserver.observe(statsContainer);
    } else {
      animateStatistics();
    }
  }

  /* =========================================================
     9. CHAPTER 04: LEADERSHIP — THE CINEMATIC CAMERA LENS ENGINE
     Transparent high-contrast logo, rotating rings & verified records
     ========================================================= */
  const leadershipRecords = [
    {
      org: "AUST ROBOTICS CLUB",
      role: "Assistant Director – Administration",
      tenure: "JAN 2025 – PRESENT",
      scene: "01",
      take: "EXEC // DIR",
      roll: "2025-SP",
      spec: { shutter: "1/1000s", aperture: "f/1.4", focal: "50mm PRIME" },
      img: "assets/AUST_RC.png",
      imgClass: "logo-aust-rc",
      imgAlt: "AUST Robotics Club Official Insignia",
      index: "REC // 01",
      seal: "OFFICIAL DISPATCH RECORD",
      narrative: "Oversee high-stakes administrative operations, coordinate cross-team engineering workflows, govern schedules, and drive large-scale organizational initiatives across the university.",
      points: [
        "Led end-to-end planning and flawless execution of 2 major national robotics events.",
        "Coordinated 200+ event participants and 70+ operational volunteers on the ground.",
        "Managed vendor negotiations, equipment procurement, and comprehensive event logistics.",
        "Engineered cross-functional frameworks for prompt conflict resolution and execution."
      ],
      citation: "REF: ARC-ADM-2025-SP"
    },
    {
      org: "TICKIFY",
      role: "Student Ambassador",
      tenure: "SEPT 2026 – PRESENT",
      scene: "02",
      take: "AMBASSADOR",
      roll: "2026-TCK",
      spec: { shutter: "1/500s", aperture: "f/2.0", focal: "35mm WIDE" },
      img: "assets/Tickify_clean.png",
      imgClass: "logo-tickify",
      imgAlt: "Tickify Brand Emblem",
      index: "REC // 02",
      seal: "CAMPUS LIAISON DOSSIER",
      narrative: "Representing Tickify within the university ecosystem — driving strategic awareness, successfully onboarding student creators, and channeling vital user feedback directly back to the engineering team.",
      points: [
        "Spearheading campus-wide outreach to onboard engineering & tech creator cohorts.",
        "Formulating viral promotional blueprints for university events and student festivals.",
        "Synthesizing bi-weekly user friction telemetry for core product leads."
      ],
      citation: "REF: TCK-AMB-2026-SP"
    },
    {
      org: "HSBC BUSINESS CASE COMPETITION",
      role: "National Round Qualifier",
      tenure: "2025 // NATIONAL STAGE",
      scene: "03",
      take: "NAT-FINALS",
      roll: "2025-NAT",
      spec: { shutter: "1/1000s", aperture: "f/2.8", focal: "85mm TELE" },
      img: "assets/HSBC_Logo.svg",
      imgClass: "logo-hsbc",
      imgAlt: "HSBC Business Case Official Emblem",
      index: "REC // 03",
      seal: "STRATEGIC COMPETITION RECORD",
      narrative: "Competed in Bangladesh's foremost undergraduate business strategy arena, formulating high-impact turnaround blueprints under strict time-lock constraints.",
      points: [
        "Synthesized multi-tiered financial models and corporate risk mitigation frameworks under 6-hour pressure windows.",
        "Architected boardroom-grade pitch decks delivered before senior banking executives and management consultants.",
        "Advanced through rigorous university preliminaries to represent AUST on the national qualifying stage."
      ],
      citation: "REF: HSBC-BC-2025-NAT"
    }
  ];

  const clapperTabs = document.querySelectorAll('.clapper-scene-tab');
  const lensSubjectImg = document.getElementById('lensSubjectImg');
  const lensShutterSpec = document.getElementById('lensShutterSpec');
  const lensApertureSpec = document.getElementById('lensApertureSpec');
  const lensFocalSpec = document.getElementById('lensFocalSpec');
  const clapperArmTop = document.getElementById('clapperArmTop');
  const filmClapperboard = document.getElementById('filmClapperboard');
  const lensOuterBezel = document.getElementById('lensOuterBezel');
    const lensStreak = document.getElementById('lensAnamorphicStreak');
  const cineLensBarrel = document.getElementById('cineLensBarrel');
  const clapperSticksAssembly = document.getElementById('clapperSticksAssembly');

  let bezelRotation = 0;
  let distanceRotation = 0;

  // Running 24 FPS Cinema Timecode (only ticks when Leadership section is in view)
  let timecodeFrames = 18;
  let timecodeSeconds = 24;
  let timecodeMinutes = 1;
  let timecodeHours = 0;
  const timecodeEl = document.getElementById('hudTimecode');
  const leadershipSection = document.getElementById('leadership');
  let isLeadershipVisible = false;

  if (leadershipSection && timecodeEl) {
    let timecodeTimer = null;
    const tickTimecode = () => {
      if (document.hidden) return;
      timecodeFrames++;
      if (timecodeFrames >= 24) {
        timecodeFrames = 0;
        timecodeSeconds++;
        if (timecodeSeconds >= 60) {
          timecodeSeconds = 0;
          timecodeMinutes++;
          if (timecodeMinutes >= 60) {
            timecodeMinutes = 0;
            timecodeHours++;
          }
        }
      }
      const pad = (n) => String(n).padStart(2, '0');
      timecodeEl.textContent = `${pad(timecodeHours)}:${pad(timecodeMinutes)}:${pad(timecodeSeconds)}:${pad(timecodeFrames)}`;
    };
    const syncTimecodeTimer = () => {
      if (isLeadershipVisible && !document.hidden) {
        if (!timecodeTimer) timecodeTimer = setInterval(tickTimecode, 1000 / 24);
      } else if (timecodeTimer) {
        clearInterval(timecodeTimer);
        timecodeTimer = null;
      }
    };
    const leadershipObserver = new IntersectionObserver((entries) => {
      isLeadershipVisible = entries[0].isIntersecting;
      syncTimecodeTimer();
    }, { threshold: 0.05 });
    leadershipObserver.observe(leadershipSection);
    document.addEventListener('visibilitychange', syncTimecodeTimer);
  }

  function triggerClapperSnap() {
    if (clapperArmTop) {
      clapperArmTop.classList.remove('arm-clapping');
      void clapperArmTop.offsetWidth; // Force reflow
      clapperArmTop.classList.add('arm-clapping');
    }
    if (filmClapperboard) {
      filmClapperboard.classList.remove('board-vibrate');
      void filmClapperboard.offsetWidth;
      filmClapperboard.classList.add('board-vibrate');
    }
  }
  window.triggerClapperSnap = triggerClapperSnap;

  function renderLeadershipRecord(recIndex) {
    const data = leadershipRecords[recIndex];
    if (!data) return;

    // 1. Cinematic Clapper Snap
    triggerClapperSnap();

    // 2. Camera Lens Tactile Focus Pulse (Continuous circulation preserved)
    const barrel = document.getElementById('cineLensBarrel');
    if (barrel) {
      barrel.classList.remove('barrel-focus-pulse');
      void barrel.offsetWidth;
      barrel.classList.add('barrel-focus-pulse');
    }

    
    // 4. Anamorphic Lens Flare Beam Sweep
    if (lensStreak) {
      lensStreak.classList.remove('streak-active');
      void lensStreak.offsetWidth;
      lensStreak.classList.add('streak-active');
    }

    // 5. Optical Focus Pull on Genuine Logo (Zero color blending)
    if (lensSubjectImg) {
      lensSubjectImg.classList.remove('rack-focus');
      void lensSubjectImg.offsetWidth;
      lensSubjectImg.src = data.img;
      lensSubjectImg.alt = data.imgAlt;
      lensSubjectImg.className = `lens-subject-img ${data.imgClass || ''} rack-focus`;
    }

    // 6. Update Telemetry Readouts
    if (lensShutterSpec) lensShutterSpec.innerText = `SHUTTER: ${data.spec.shutter}`;
    if (lensApertureSpec) lensApertureSpec.innerText = `APERTURE: ${data.spec.aperture}`;
    if (lensFocalSpec) lensFocalSpec.innerText = `FOCUS: ${data.spec.focal}`;

    // 7. Update Hollywood Film Clapperboard Slate Fields
    const slateValProd = document.getElementById('slateValProd');
    const slateValScene = document.getElementById('slateValScene');
    const slateValTake = document.getElementById('slateValTake');
    const slateValRoll = document.getElementById('slateValRoll');
    const slateValDirector = document.getElementById('slateValDirector');
    const slateValDate = document.getElementById('slateValDate');
    const slateNarrativeText = document.getElementById('slateNarrativeText');
    const slateVerifiedPoints = document.getElementById('slateVerifiedPoints');
    const slateCitation = document.getElementById('slateCitation');

    if (slateValProd) {
      slateValProd.innerText = data.org;
      slateValProd.classList.remove('val-pop');
      void slateValProd.offsetWidth;
      slateValProd.classList.add('val-pop');
    }
    if (slateValScene) {
      slateValScene.innerText = data.scene;
      slateValScene.classList.remove('val-pop');
      void slateValScene.offsetWidth;
      slateValScene.classList.add('val-pop');
    }
    if (slateValTake) {
      slateValTake.innerText = data.take;
      slateValTake.classList.remove('val-pop');
      void slateValTake.offsetWidth;
      slateValTake.classList.add('val-pop');
    }
    if (slateValRoll) {
      slateValRoll.innerText = data.roll;
      slateValRoll.classList.remove('val-pop');
      void slateValRoll.offsetWidth;
      slateValRoll.classList.add('val-pop');
    }
    if (slateValDirector) slateValDirector.innerText = `SOUMIC PAUL // ${data.role}`;
    if (slateValDate) slateValDate.innerText = data.tenure;

    if (slateNarrativeText) {
      slateNarrativeText.innerText = data.narrative;
    }
    if (slateVerifiedPoints) {
      slateVerifiedPoints.innerHTML = data.points.map(pt => `<li>${pt}</li>`).join('');
    }
    if (slateCitation) slateCitation.innerText = data.citation;
  }
  window.renderLeadershipRecord = renderLeadershipRecord;

  // Global scene switch caller for robust click response
  let activeSceneIndex = 0;
  window.switchLeadershipScene = function(index) {
    if (typeof index !== 'number' || index < 0 || index >= leadershipRecords.length) return;
    activeSceneIndex = index;
    const tabs = document.querySelectorAll('.clapper-scene-tab');
    tabs.forEach((t, i) => {
      if (i === index) {
        t.classList.add('active');
        t.setAttribute('aria-selected', 'true');
      } else {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      }
    });
    renderLeadershipRecord(index);
  };

  window.triggerLensInteraction = function() {
    renderLeadershipRecord(activeSceneIndex);
  };

  // Scene tab click handling
  if (clapperTabs.length > 0) {
    clapperTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        window.switchLeadershipScene(index);
      });

      // Keyboard arrow navigation
      tab.addEventListener('keydown', (e) => {
        let targetIndex = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          targetIndex = (index + 1) % clapperTabs.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          targetIndex = (index - 1 + clapperTabs.length) % clapperTabs.length;
        }

        if (targetIndex !== -1) {
          e.preventDefault();
          clapperTabs[targetIndex].focus();
          window.switchLeadershipScene(targetIndex);
        }
      });
    });
  }

  /* =========================================================
     10. CHAPTER 06: 3D FLOATING ART DIARY & PAGE SHUFFLING ENGINE
     ========================================================= */
  const artDiaryStage = document.getElementById('artDiaryStage');
  const artDiaryBook = document.getElementById('artDiaryBook');
  const diaryFrontCover = document.getElementById('diaryFrontCover');
  const diarySheet1 = document.getElementById('diarySheet1');
  const diarySheet2 = document.getElementById('diarySheet2');
  const diarySheet3 = document.getElementById('diarySheet3');
  const diaryBackCover = document.getElementById('diaryBackCover');
  const diaryPrevBtn = document.getElementById('diaryPrevBtn');
  const diaryNextBtn = document.getElementById('diaryNextBtn');
  const diaryNextLabel = document.getElementById('diaryNextLabel');
  const diaryCloseBtn = document.getElementById('diaryCloseBtn');
  const diaryPills = document.querySelectorAll('.diary-pill');
  const diaryIndexBtns = document.querySelectorAll('.diary-index-btn');

  if (artDiaryBook && artDiaryStage) {
    let currentDiaryPage = 0; // 0 = closed, 1 = Page 1, 2 = Page 2, 3 = Page 3
    let isAnimatingBackFlip = false;
    let backHoldTimer = null;
    let frontSettleTimer = null;

    // 360-DEGREE 3D ORBIT & LIVE 1:1 LEFT-CLICK DRAG PAGE/COVER TURNING STATE
    let orbitRotX = 8;
    let orbitRotY = -12;
    let velX = 0;
    let velY = 0;
    let isPointerDown = false;
    let dragMode = 'pending'; // 'pending' | 'orbit' | 'leaf'
    let hasDraggedOrbit = false;
    let suppressNextCoverClick = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastDeltaX = 0;
    let orbitInertiaFrame = null;
    let bookRectW = 400;
    let isMobileDiary = false;
    let dragLeafEl = null;
    let dragDir = 0; // +1 forward (open / next), -1 backward (prev / close)
    let leafProgress = 0;
    let leafMaxAngle = 176;
    let leafDragRafPending = false;
    let settleLeafTimer = null;

    const applyOrbitTransform = () => {
      artDiaryBook.style.transform = `rotateX(${orbitRotX.toFixed(2)}deg) rotateY(${orbitRotY.toFixed(2)}deg) translateX(0)`;
    };

    let lastOrbitInertiaTs = 0;
    const stopOrbitInertia = () => {
      if (orbitInertiaFrame) {
        cancelAnimationFrame(orbitInertiaFrame);
        orbitInertiaFrame = null;
      }
      lastOrbitInertiaTs = 0;
      artDiaryBook.classList.remove('no-transition', 'is-orbiting');
    };

    const resetOrbitToDefault = () => {
      stopOrbitInertia();
      artDiaryBook.style.transform = '';
      orbitRotX = 8;
      orbitRotY = -12;
      velX = 0;
      velY = 0;
    };

    const runOrbitInertia = (ts = performance.now()) => {
      if (isPointerDown || currentDiaryPage !== 0 || isAnimatingBackFlip || dragMode !== 'orbit') {
        stopOrbitInertia();
        return;
      }

      const dtMs = lastOrbitInertiaTs ? (ts - lastOrbitInertiaTs) : 16.667;
      lastOrbitInertiaTs = ts;
      const dt60 = Math.min(3, dtMs / 16.6667);

      if (Math.abs(velX) > 0.45 || Math.abs(velY) > 0.45) {
        const damp = Math.pow(0.86, dt60);
        velX *= damp;
        velY *= damp;
        orbitRotY += velY * dt60;
        orbitRotX = Math.max(-75, Math.min(75, orbitRotX + velX * dt60));
        applyOrbitTransform();
        orbitInertiaFrame = requestAnimationFrame(runOrbitInertia);
        return;
      }

      // Smoothly return to the front cover side along the shortest angular path
      velX = 0;
      velY = 0;
      const targetFrontY = Math.round((orbitRotY + 12) / 360) * 360 - 12;
      const targetFrontX = 8;
      const diffY = targetFrontY - orbitRotY;
      const diffX = targetFrontX - orbitRotX;

      if (Math.abs(diffY) > 0.18 || Math.abs(diffX) > 0.18) {
        const lerp = 1 - Math.pow(1 - 0.12, dt60);
        orbitRotY += diffY * lerp;
        orbitRotX += diffX * lerp;
        applyOrbitTransform();
        orbitInertiaFrame = requestAnimationFrame(runOrbitInertia);
      } else {
        resetOrbitToDefault();
      }
    };

    const flushLeafDrag = () => {
      leafDragRafPending = false;
      if (!isPointerDown || dragMode !== 'leaf' || !dragLeafEl) return;

      const t = leafProgress;
      const angle = dragDir === 1 ? (-t * leafMaxAngle) : (-leafMaxAngle * (1 - t));
      dragLeafEl.style.transform = `rotateY(${angle.toFixed(1)}deg)`;

      // Sync whole-book spread shift & tilt smoothly when dragging Front Cover open/shut
      if (dragLeafEl === diaryFrontCover) {
        const openT = dragDir === 1 ? t : (1 - t);
        if (isMobileDiary) {
          const rx = 4 * (1 - openT);
          const ry = -6 * (1 - openT);
          artDiaryBook.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateX(0)`;
        } else {
          const rx = 8 - 4 * openT;
          const ry = -12 * (1 - openT);
          const tx = 50 * openT;
          artDiaryBook.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateX(${tx.toFixed(2)}%)`;
        }
      }
    };

    const startLeafDragMode = (dir) => {
      let leaf = null;
      let maxDeg = 176;

      if (currentDiaryPage === 0) {
        if (dir !== 1 || !diaryFrontCover) return false;
        leaf = diaryFrontCover;
        maxDeg = 178;
        artDiaryBook.classList.add('is-peeking-cover', 'no-transition');
      } else if (dir === 1) {
        if (currentDiaryPage === 1 && diarySheet1) { leaf = diarySheet1; maxDeg = 176; }
        else if (currentDiaryPage === 2 && diarySheet2) { leaf = diarySheet2; maxDeg = 176; }
        else if (currentDiaryPage === 3 && diarySheet3) { leaf = diarySheet3; maxDeg = 34; }
      } else if (dir === -1) {
        if (currentDiaryPage === 3 && diarySheet2) { leaf = diarySheet2; maxDeg = 176; }
        else if (currentDiaryPage === 2 && diarySheet1) { leaf = diarySheet1; maxDeg = 176; }
        else if (currentDiaryPage === 1 && diaryFrontCover) {
          leaf = diaryFrontCover;
          maxDeg = 178;
          artDiaryBook.classList.add('no-transition');
        }
      }

      if (!leaf) return false;
      clearTimeout(settleLeafTimer);
      [diaryFrontCover, diarySheet1, diarySheet2, diarySheet3].forEach((el) => {
        if (el) el.classList.remove('is-settling-leaf', 'is-dragging-leaf');
      });

      dragMode = 'leaf';
      dragLeafEl = leaf;
      dragDir = dir;
      leafMaxAngle = maxDeg;
      leafProgress = 0;
      artDiaryBook.classList.add('is-leaf-dragging');
      leaf.classList.add('is-dragging-leaf');
      return true;
    };

    artDiaryBook.addEventListener('pointerdown', (e) => {
      if (isAnimatingBackFlip || (e.button !== 0 && e.pointerType === 'mouse')) return;
      if (e.target.closest('.diary-index-btn, .diary-nav-btn, .diary-pill, .diary-close-btn')) return;

      stopOrbitInertia();
      isPointerDown = true;
      dragMode = 'pending';
      hasDraggedOrbit = false;
      dragLeafEl = null;
      dragDir = 0;
      leafProgress = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      lastDeltaX = 0;
      velX = 0;
      velY = 0;
      bookRectW = artDiaryBook.offsetWidth || 400;
      isMobileDiary = window.innerWidth <= 900;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isPointerDown || isAnimatingBackFlip) return;

      const dxTotal = e.clientX - dragStartX;
      const dyTotal = e.clientY - dragStartY;
      const dxStep = e.clientX - lastPointerX;
      const dyStep = e.clientY - lastPointerY;
      const totalMoved = Math.hypot(dxTotal, dyTotal);

      if (dragMode === 'pending' && totalMoved >= 5) {
        if (currentDiaryPage === 0) {
          // Leftward drag pulls front cover open 1:1; rightward/vertical drag orbits 3D book
          if (dxTotal < -3 && Math.abs(dxTotal) >= Math.abs(dyTotal) * 0.65 && startLeafDragMode(1)) {
            hasDraggedOrbit = false;
          } else {
            dragMode = 'orbit';
            hasDraggedOrbit = true;
            artDiaryBook.classList.add('is-orbiting', 'no-transition');
          }
        } else {
          // Open diary: drag left -> turn forward, drag right -> turn backward
          if (Math.abs(dxTotal) >= Math.abs(dyTotal) * 0.55) {
            const dir = dxTotal <= 0 ? 1 : -1;
            if (!startLeafDragMode(dir)) {
              isPointerDown = false;
              return;
            }
          }
        }
      }

      if (dragMode === 'orbit') {
        orbitRotY += dxStep * 0.55;
        orbitRotX = Math.max(-75, Math.min(75, orbitRotX - dyStep * 0.45));
        velY = dxStep * 0.45;
        velX = -dyStep * 0.35;
        applyOrbitTransform();
      } else if (dragMode === 'leaf' && dragLeafEl) {
        const dragSpan = Math.max(150, Math.min(340, bookRectW * 0.84));
        leafProgress = dragDir === 1
          ? Math.max(0, Math.min(1, -dxTotal / dragSpan))
          : Math.max(0, Math.min(1, dxTotal / dragSpan));
        lastDeltaX = dxStep;
        if (!leafDragRafPending) {
          leafDragRafPending = true;
          requestAnimationFrame(flushLeafDrag);
        }
      }

      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    }, { passive: true });

    const handlePointerEnd = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      artDiaryBook.classList.remove('is-orbiting', 'is-leaf-dragging');

      if (dragMode === 'orbit') {
        artDiaryBook.classList.remove('no-transition');
        if (hasDraggedOrbit) {
          suppressNextCoverClick = true;
          setTimeout(() => { suppressNextCoverClick = false; }, 110);
          orbitInertiaFrame = requestAnimationFrame(runOrbitInertia);
        }
        return;
      }

      if (dragMode === 'leaf' && dragLeafEl) {
        suppressNextCoverClick = true;
        setTimeout(() => { suppressNextCoverClick = false; }, 120);

        const flicked = dragDir === 1 ? lastDeltaX < -5.5 : lastDeltaX > 5.5;
        const shouldComplete = leafProgress >= 0.22 || (leafProgress > 0.06 && flicked);
        const releasedLeaf = dragLeafEl;
        const releasedDir = dragDir;

        dragLeafEl = null;
        dragMode = 'pending';

        // Re-enable smooth CSS transition from exact dragged angle to destination pose
        releasedLeaf.classList.remove('is-dragging-leaf');
        releasedLeaf.classList.add('is-settling-leaf');
        artDiaryBook.classList.remove('no-transition', 'is-peeking-cover');
        void releasedLeaf.offsetWidth;

        releasedLeaf.style.transform = '';
        artDiaryBook.style.transform = '';

        settleLeafTimer = setTimeout(() => {
          releasedLeaf.classList.remove('is-settling-leaf');
        }, 780);

        if (shouldComplete) {
          if (releasedLeaf === diarySheet3 && releasedDir === 1) {
            playBackToFrontSequence();
          } else {
            currentDiaryPage = Math.max(0, Math.min(3, currentDiaryPage + releasedDir));
            updateDiaryUI();
          }
        } else {
          updateDiaryUI();
        }
        return;
      }

      artDiaryBook.classList.remove('no-transition', 'is-peeking-cover');
    };

    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    const clearBackSequenceTimers = () => {
      clearTimeout(backHoldTimer);
      clearTimeout(frontSettleTimer);
    };

    const updateDiaryUI = () => {
      const isOpen = currentDiaryPage > 0;
      artDiaryBook.classList.toggle('is-open', isOpen);
      artDiaryBook.classList.toggle('is-closed', !isOpen && !isAnimatingBackFlip);
      artDiaryStage.classList.toggle('diary-is-open', isOpen);
      artDiaryBook.setAttribute('data-page', String(currentDiaryPage));

      if (diaryFrontCover) {
        diaryFrontCover.classList.toggle('is-turned', currentDiaryPage >= 1);
      }
      if (diarySheet1) {
        diarySheet1.classList.toggle('is-turned', currentDiaryPage >= 2);
      }
      if (diarySheet2) {
        diarySheet2.classList.toggle('is-turned', currentDiaryPage >= 3);
      }

      if (diaryPrevBtn) {
        diaryPrevBtn.disabled = isAnimatingBackFlip || currentDiaryPage <= 1;
      }

      if (diaryNextBtn && diaryNextLabel) {
        if (isAnimatingBackFlip) {
          diaryNextBtn.disabled = true;
        } else if (currentDiaryPage === 0) {
          diaryNextLabel.innerText = 'OPEN DIARY →';
          diaryNextBtn.disabled = false;
        } else if (currentDiaryPage < 3) {
          diaryNextLabel.innerText = 'NEXT PAGE →';
          diaryNextBtn.disabled = false;
        } else {
          diaryNextLabel.innerText = 'BACK COVER →';
          diaryNextBtn.disabled = false;
        }
      }

      diaryPills.forEach(pill => {
        const p = parseInt(pill.getAttribute('data-page') || '0', 10);
        pill.classList.toggle('active', p === currentDiaryPage);
      });

      diaryIndexBtns.forEach(btn => {
        const p = parseInt(btn.getAttribute('data-goto') || '0', 10);
        btn.classList.toggle('active', p === currentDiaryPage);
      });
    };

    const finishRotateToFront = () => {
      clearBackSequenceTimers();
      if (diaryNextLabel) diaryNextLabel.innerText = 'ROTATING TO FRONT...';
      artDiaryBook.classList.remove('is-showing-back');
      artDiaryBook.classList.add('is-returning-front');

      frontSettleTimer = setTimeout(() => {
        artDiaryBook.classList.add('no-transition');
        artDiaryBook.classList.remove('is-returning-front');
        artDiaryBook.classList.add('is-closed');
        void artDiaryBook.offsetWidth; // Reflow to reset -372deg -> -12deg seamlessly
        artDiaryBook.classList.remove('no-transition');

        orbitRotX = 8;
        orbitRotY = -12;
        isAnimatingBackFlip = false;
        updateDiaryUI();
      }, 1050);
    };

    const playBackToFrontSequence = () => {
      if (isAnimatingBackFlip) return;
      resetOrbitToDefault();
      isAnimatingBackFlip = true;
      clearBackSequenceTimers();

      // Step 1: Close leaves smoothly and rotate 180deg to show Back Cover
      currentDiaryPage = 0;
      artDiaryBook.classList.remove('is-open', 'is-closed', 'is-returning-front');
      artDiaryStage.classList.remove('diary-is-open');
      if (diaryFrontCover) diaryFrontCover.classList.remove('is-turned');
      if (diarySheet1) diarySheet1.classList.remove('is-turned');
      if (diarySheet2) diarySheet2.classList.remove('is-turned');

      artDiaryBook.classList.add('is-showing-back');
      if (diaryNextLabel) diaryNextLabel.innerText = 'BACK COVER...';
      if (diaryNextBtn) diaryNextBtn.disabled = true;
      if (diaryPrevBtn) diaryPrevBtn.disabled = true;

      diaryPills.forEach(p => p.classList.remove('active'));
      diaryIndexBtns.forEach(b => b.classList.remove('active'));

      // Step 2: Pause cleanly on the Back Cover (~1.75s), then rotate around to Front Cover
      backHoldTimer = setTimeout(finishRotateToFront, 1750);
    };

    const goToDiaryPage = (targetPage) => {
      if (isAnimatingBackFlip) return;
      const clamped = Math.max(0, Math.min(3, targetPage));
      if (clamped === currentDiaryPage) return;

      // Clear any custom free-orbit transform smoothly when opening or closing
      resetOrbitToDefault();

      // Sequential multi-page shuffle if jumping more than 1 page
      if (Math.abs(clamped - currentDiaryPage) > 1 && currentDiaryPage > 0 && clamped > 0) {
        const step = clamped > currentDiaryPage ? 1 : -1;
        const shuffleStep = () => {
          currentDiaryPage += step;
          updateDiaryUI();
          if (currentDiaryPage !== clamped) {
            setTimeout(shuffleStep, 180);
          }
        };
        shuffleStep();
        return;
      }

      currentDiaryPage = clamped;
      updateDiaryUI();
    };

    if (diaryFrontCover) {
      diaryFrontCover.addEventListener('click', (e) => {
        if (suppressNextCoverClick || isAnimatingBackFlip || e.target.closest('.diary-index-btn')) return;
        if (currentDiaryPage === 0) {
          goToDiaryPage(1);
        } else if (currentDiaryPage === 1) {
          goToDiaryPage(0);
        }
      });

      diaryFrontCover.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && currentDiaryPage === 0 && !isAnimatingBackFlip) {
          e.preventDefault();
          goToDiaryPage(1);
        }
      });
    }

    if (diaryBackCover) {
      diaryBackCover.addEventListener('click', () => {
        if (suppressNextCoverClick) return;
        if (artDiaryBook.classList.contains('is-showing-back')) {
          finishRotateToFront();
        } else if (currentDiaryPage === 0 && !isAnimatingBackFlip) {
          // If user spun to back in 3D space and tapped it without dragging, smoothly open diary
          goToDiaryPage(1);
        }
      });
    }

    if (diarySheet1) {
      diarySheet1.addEventListener('click', () => {
        if (suppressNextCoverClick || isAnimatingBackFlip) return;
        if (currentDiaryPage === 1) {
          goToDiaryPage(2);
        } else if (currentDiaryPage === 2) {
          goToDiaryPage(1);
        }
      });
    }

    if (diarySheet2) {
      diarySheet2.addEventListener('click', () => {
        if (suppressNextCoverClick || isAnimatingBackFlip) return;
        if (currentDiaryPage === 2) {
          goToDiaryPage(3);
        } else if (currentDiaryPage === 3) {
          goToDiaryPage(2);
        }
      });
    }

    if (diarySheet3) {
      diarySheet3.addEventListener('click', () => {
        if (suppressNextCoverClick || isAnimatingBackFlip) return;
        if (currentDiaryPage === 3) {
          playBackToFrontSequence();
        }
      });
    }

    if (diaryPrevBtn) {
      diaryPrevBtn.addEventListener('click', () => {
        if (!isAnimatingBackFlip && currentDiaryPage > 1) {
          goToDiaryPage(currentDiaryPage - 1);
        }
      });
    }

    if (diaryNextBtn) {
      diaryNextBtn.addEventListener('click', () => {
        if (isAnimatingBackFlip) return;
        if (currentDiaryPage === 0) goToDiaryPage(1);
        else if (currentDiaryPage < 3) goToDiaryPage(currentDiaryPage + 1);
        else if (currentDiaryPage === 3) playBackToFrontSequence();
      });
    }

    if (diaryCloseBtn) {
      diaryCloseBtn.addEventListener('click', () => {
        if (!isAnimatingBackFlip) goToDiaryPage(0);
      });
    }

    diaryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        if (isAnimatingBackFlip) return;
        const target = parseInt(pill.getAttribute('data-page') || '1', 10);
        goToDiaryPage(target);
      });
    });

    diaryIndexBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isAnimatingBackFlip) return;
        const target = parseInt(btn.getAttribute('data-goto') || '1', 10);
        goToDiaryPage(target);
      });
    });

    updateDiaryUI();
  }

  /* =========================================================
     11. CHAPTER 03: INTERACTIVE 3D ROLLING PARCHMENT (EDUCATION)
     Starts wrapped with zero dead space; click unrolls in 3D smoothly
     ========================================================= */
  const parchmentStage = document.getElementById('parchmentScrollStage');
  const parchmentRig = document.getElementById('parchment3dRig');
  const parchmentSheet = document.getElementById('parchmentSheet');
  const parchmentSheetInner = document.getElementById('parchmentSheetInner');
  const parchmentOpenTrigger = document.getElementById('parchmentOpenTrigger');
  const parchmentCloseBtn = document.getElementById('parchmentCloseBtn');
  const parchmentRollerTop = document.getElementById('parchmentRollerTop');
  const parchmentRollerBottom = document.getElementById('parchmentRollerBottom');

  if (parchmentStage && parchmentSheet && parchmentSheetInner) {
    let isParchmentOpen = false;
    let parchmentTimer = null;

    const openParchment = () => {
      if (isParchmentOpen) return;
      isParchmentOpen = true;
      clearTimeout(parchmentTimer);

      const targetH = parchmentSheetInner.scrollHeight;
      parchmentStage.classList.remove('is-wrapped');
      parchmentStage.classList.add('is-open');
      parchmentSheet.style.height = '0px';
      void parchmentSheet.offsetHeight;
      parchmentSheet.style.height = `${targetH}px`;

      if (parchmentOpenTrigger) parchmentOpenTrigger.setAttribute('aria-expanded', 'true');
      parchmentSheet.setAttribute('aria-hidden', 'false');

      if (typeof window.triggerCinematicSpark === 'function' && parchmentOpenTrigger) {
        const rect = parchmentOpenTrigger.getBoundingClientRect();
        window.triggerCinematicSpark(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      }

      parchmentTimer = setTimeout(() => {
        if (isParchmentOpen) parchmentSheet.style.height = 'auto';
      }, 880);
    };

    const closeParchment = () => {
      if (!isParchmentOpen) return;
      isParchmentOpen = false;
      clearTimeout(parchmentTimer);

      const currentH = parchmentSheetInner.scrollHeight || parchmentSheet.scrollHeight;
      parchmentSheet.style.height = `${currentH}px`;
      void parchmentSheet.offsetHeight;
      parchmentStage.classList.remove('is-open');
      parchmentStage.classList.add('is-wrapped');
      parchmentSheet.style.height = '0px';

      if (parchmentOpenTrigger) parchmentOpenTrigger.setAttribute('aria-expanded', 'false');
      parchmentSheet.setAttribute('aria-hidden', 'true');
    };

    if (parchmentOpenTrigger) {
      parchmentOpenTrigger.addEventListener('click', openParchment);
    }
    if (parchmentCloseBtn) {
      parchmentCloseBtn.addEventListener('click', closeParchment);
    }
    [parchmentRollerTop, parchmentRollerBottom].forEach((roller) => {
      if (!roller) return;
      roller.style.cursor = 'pointer';
      roller.addEventListener('click', () => {
        if (isParchmentOpen) closeParchment();
        else openParchment();
      });
    });

    // Interactive 3D perspective tilt on hover (rAF-batched)
    if (parchmentRig && !prefersReduced) {
      let parchHoverPending = false;
      let parchX = 0;
      let parchY = 0;
      parchmentStage.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 900) return;
        parchX = e.clientX;
        parchY = e.clientY;
        if (parchHoverPending) return;
        parchHoverPending = true;
        requestAnimationFrame(() => {
          parchHoverPending = false;
          const rect = parchmentStage.getBoundingClientRect();
          const nx = ((parchX - rect.left) / (rect.width || 1) - 0.5) * 2;
          const ny = ((parchY - rect.top) / (rect.height || 1) - 0.5) * 2;
          const maxRotX = isParchmentOpen ? 2.5 : 7.5;
          const maxRotY = isParchmentOpen ? 3.2 : 6.0;
          parchmentRig.style.transform = `rotateX(${(-ny * maxRotX).toFixed(2)}deg) rotateY(${(nx * maxRotY).toFixed(2)}deg)`;
        });
      }, { passive: true });
      parchmentStage.addEventListener('mouseleave', () => {
        parchmentRig.style.transform = '';
      });
    }
  }

  /* =========================================================
     12. CHAPTER 07: THE ARCHIVE THEATRE — AUTOMATIC INFINITE SCREENING
     (Luxurious 1920s cinema screen, continuous infinite loop, progress timeline)
     ========================================================= */
  const CERTIFICATE_DATA = [
    {
      title: "Deputy Executive",
      issuer: "AUST ROBOTICS CLUB",
      category: "LEADERSHIP & MANAGEMENT",
      year: "2024 - 2025",
      desc: "AUST Robotics Club — Directing administrative governance, coordinating cross-disciplinary engineering teams, vendor procurement, and national robotics symposiums.",
      img: "assets/Certificates/Deputy Executive.png",
      ref: "ARC-DEP-2025"
    },
    {
      title: "Sub Executive",
      issuer: "AUST ROBOTICS CLUB",
      category: "OPERATIONAL COMMENDATION",
      year: "2023 - 2024",
      desc: "AUST Robotics Club — Foundational operational management, workshop scheduling, and student robotics event logistics.",
      img: "assets/Certificates/Sub_Executive.jpg",
      ref: "ARC-SUB-2024"
    },
    {
      title: "HSBC Business Case Competition 2025",
      issuer: "HSBC BANGLADESH & IBA",
      category: "STRATEGIC COMPETITION",
      year: "2025",
      desc: "National Round Qualifier in Bangladesh's premier undergraduate business strategy arena, formulating commercial turnaround blueprints under 6-hour pressure windows.",
      img: "assets/Certificates/HSBC_25.jpg",
      ref: "HSBC-BCC-2025"
    },
    {
      title: "BUP Capitalizer 2025",
      issuer: "BUP CAREER CLUB",
      category: "FINANCE & STRATEGY",
      year: "2025",
      desc: "Competitive achievement in the flagship national financial modeling and investment portfolio analysis arena hosted by BUP Career Club.",
      img: "assets/Certificates/BUP Capitalizer'25.jpg",
      ref: "BUP-CAP-2025"
    },
    {
      title: "Casemotion 1.0",
      issuer: "AUST BUSINESS & CASE CLUB",
      category: "BUSINESS CASE ANALYSIS",
      year: "2024",
      desc: "Intra-AUST business case competition finalist solving operational hurdles, market penetration strategies, and branding solutions.",
      img: "assets/Certificates/Casemotion.jpg",
      ref: "AUST-CASE-2024"
    },
    {
      title: "Oscillon 1.0 Idea & Pitch",
      issuer: "IEEE AUST STUDENT BRANCH",
      category: "IDEA & PITCH COMPETITION",
      year: "2025",
      desc: "Certificate of Participation in the Idea & Pitch segment of IEEE AUST Student Branch presents OSCILLON (6–7 September, 2025).",
      img: "assets/Certificates/OSCILLON.png",
      ref: "OSC-PITCH-2025"
    },
    {
      title: "PRISM AI Creative Awards 2026",
      issuer: "PRISM AI CREATIVE AWARDS & SPIKESTORY",
      category: "AI CREATIVE & CINEMA FINALIST",
      year: "2026",
      desc: "Certificate of Recognition presented to Soumic Kundu Paul for achieving Finalist status in PRISM AI Creative Awards 2026 and successfully completing the AI Creative Bootcamp.",
      img: "assets/Certificates/PRISM.jpeg",
      ref: "PRISM-AI-2026"
    },
    {
      title: "CaseCation Season 3",
      issuer: "RAJSHAHI UNIVERSITY BUSINESS CLUB",
      category: "NATIONAL BUSINESS CASE",
      year: "2026",
      desc: "Certificate of Participation in Nabil Group presents CaseCation Season 3 (Powered by Pubali Bank PLC), a national business case competition organized by Rajshahi University Business Club.",
      img: "assets/Certificates/CaseCation Season 3.png",
      ref: "CASE3-PART-2026-0198-02"
    },
    {
      title: "BiZCEPTION 2026",
      issuer: "DHAKA UNIVERSITY CAREER CLUB (DUCC)",
      category: "BUSINESS STRATEGY & CASE",
      year: "2026",
      desc: "Certificate of Excellence in recognition of distinguished participation in BiZCEPTION 2026 (Presented by Bashundhara, Co-Title Coca-Cola), organized by Dhaka University Career Club (DUCC).",
      img: "assets/Certificates/BiZCEPTION_2026.png",
      ref: "DUCC-BIZ-2026"
    },
    {
      title: "RoboMania 2.0 Circuit Wizardry",
      issuer: "AUST EEE SOCIETY",
      category: "ELECTRICAL ENGINEERING",
      year: "2024",
      desc: "Awarded for rapid analog and digital circuit troubleshooting, schematic analysis, and oscilloscope diagnostic mastery under strict time limits.",
      img: "assets/Certificates/RoboMania 2.0 Circuit Wizardry.png",
      ref: "RM-CIRC-2024"
    },
    {
      title: "RoboMania 2.0 Organizer",
      issuer: "AUST EEE SOCIETY",
      category: "ORGANIZATIONAL LEADERSHIP",
      year: "2024",
      desc: "Core organizer commendation for leading event logistics, university team registrations, and technical coordination for RoboMania 2.0.",
      img: "assets/Certificates/Robomania 2.0 Organizer.png",
      ref: "RM-ORG-2024"
    },
    {
      title: "ARC 2.0 Organizer",
      issuer: "AUST ROBOTICS CLUB",
      category: "NATIONAL EVENT DIRECTION",
      year: "2024",
      desc: "Executive organizing committee commendation for managing national engineering teams, venue infrastructure, and evaluation panels.",
      img: "assets/Certificates/ARC 2.0_organizer.jpg",
      ref: "ARC-ORG-2024"
    },
    {
      title: "Thesis Thrust 1.0",
      issuer: "AUST RESEARCH GUILD",
      category: "RESEARCH & PRESENTATION",
      year: "2024",
      desc: "Commended for academic defense and technical research presentation in electrical engineering innovations.",
      img: "assets/Certificates/Thesis Thrust 1.0.jpeg",
      ref: "TT-RES-2024"
    },
    {
      title: "GitHub Foundations",
      issuer: "GITHUB & MICROSOFT",
      category: "DEV & VERSION CONTROL",
      year: "2024",
      desc: "Verified credentials in Git architecture, distributed version control, GitHub Actions, repository governance, and collaborative engineering workflows.",
      img: "assets/Certificates/GIthub.jpg",
      ref: "GH-FND-2024"
    },
    {
      title: "EEE 3100 — Electrical Services Design",
      issuer: "DEPARTMENT OF EEE, AUST",
      category: "ACADEMIC DISTINCTION",
      year: "2024",
      desc: "Official academic commendation for excellence in Electrical Services Design and high-voltage power distribution modeling at AUST.",
      img: "assets/Certificates/EEE 3100.png",
      ref: "AUST-EEE-3100"
    }
  ];

  let currentCertIndex = 0;
  const totalCerts = CERTIFICATE_DATA.length;
  const AUTOPLAY_CYCLE_MS = 2600; // 2.6 seconds display duration per certificate
  const TRANSITION_DURATION_MS = 480; // 480ms cinematic film dissolve

  const projectorMat = document.getElementById('projectorMatBoard');
  const screeningActiveImg = document.getElementById('screeningActiveImg');
  const screeningIncomingImg = document.getElementById('screeningIncomingImg');
  const theatreSpotlightSweep = document.getElementById('theatreSpotlightSweep');
  const theatreMetaWrap = document.getElementById('theatreMetaWrap');
  const screeningCounter = document.getElementById('screeningCounterPill');
  const theatreRefCode = document.getElementById('theatreRefCode');
  const certTitleText = document.getElementById('certTitleText');
  const theatreIssuerText = document.getElementById('theatreIssuerText');
  const certCatText = document.getElementById('certCatText');
  const theatreYearText = document.getElementById('theatreYearText');
  const certDescText = document.getElementById('certDescText');
  const theatreCurrentNum = document.getElementById('theatreCurrentNum');
  const theatreTotalNum = document.getElementById('theatreTotalNum');
  const countdownBar = document.getElementById('screeningCountdownBar');
  const theatrePlayPauseBtn = document.getElementById('theatrePlayPauseBtn');
  const theatrePlayPauseGlyph = document.getElementById('theatrePlayPauseGlyph');
  const prevCertBtn = document.getElementById('prevCertBtn');
  const nextCertBtn = document.getElementById('nextCertBtn');
  const theatreEnv = document.getElementById('theatreEnvironment');
  const certSection = document.getElementById('certificates');

  let cycleStartTime = null;
  let isCertPaused = false;
  let isCertSectionVisible = false;
  let isTransitioning = false;
  let certRafId = null;

  // Preload next certificate image to guarantee instantaneous, flicker-free presentation
  function preloadCertificateImage(index) {
    const nextIdx = (index + 1) % totalCerts;
    const preloader = new Image();
    preloader.src = CERTIFICATE_DATA[nextIdx].img;
  }

  // CINEMATIC THEATRE SCREEN DISSOLVE SEQUENCE (900ms layered crossfade, 1.025 -> 1.0 scale, flicker, sweep)
  function displayCertificate(targetIndex, isManual = false, isInitial = false) {
    if (isTransitioning && !isInitial) return;

    const nextIndex = (targetIndex + totalCerts) % totalCerts;
    const nextCert = CERTIFICATE_DATA[nextIndex];
    if (!nextCert) return;

    currentCertIndex = nextIndex;

    // Reset progress bar (compositor transform scaleX avoids layout/paint at 180Hz)
    cycleStartTime = performance.now();
    if (countdownBar) countdownBar.style.transform = 'scaleX(0)';

    const paddedIndex = String(currentCertIndex + 1).padStart(2, '0');
    const paddedTotal = String(totalCerts).padStart(2, '0');

    // Instant clean paint on initial page load
    if (isInitial) {
      if (screeningCounter) screeningCounter.textContent = `NOW SCREENING · RECORD ${paddedIndex} / ${paddedTotal}`;
      if (theatreCurrentNum) theatreCurrentNum.textContent = paddedIndex;
      if (theatreTotalNum) theatreTotalNum.textContent = paddedTotal;
      if (theatreRefCode) theatreRefCode.textContent = nextCert.ref;
      if (certTitleText) certTitleText.textContent = nextCert.title;
      if (theatreIssuerText) theatreIssuerText.textContent = nextCert.issuer;
      if (certCatText) certCatText.textContent = nextCert.category;
      if (theatreYearText) theatreYearText.textContent = nextCert.year;
      if (certDescText) certDescText.textContent = nextCert.desc;

      if (screeningActiveImg) {
        screeningActiveImg.src = nextCert.img;
        screeningActiveImg.alt = `${nextCert.title} — ${nextCert.issuer} (${nextCert.category})`;
        screeningActiveImg.style.opacity = '1';
        screeningActiveImg.style.transform = 'scale(1)';
        screeningActiveImg.style.transition = 'none';
      }
      if (screeningIncomingImg) {
        screeningIncomingImg.style.opacity = '0';
        screeningIncomingImg.style.transition = 'none';
      }
      if (!isInitial) preloadCertificateImage(currentCertIndex);
      isTransitioning = false;
      return;
    }

    isTransitioning = true;

    // 1. FILM PROJECTOR FLICKER (160ms subtle brightness variation)
    if (projectorMat) {
      projectorMat.classList.remove('film-flicker');
      void projectorMat.offsetWidth;
      projectorMat.classList.add('film-flicker');
      setTimeout(() => {
        projectorMat.classList.remove('film-flicker');
      }, 180);
    }

    // 2. WARM GOLD LIGHT SWEEP ACROSS SCREEN (520ms)
    if (theatreSpotlightSweep) {
      theatreSpotlightSweep.classList.remove('sweep-active');
      void theatreSpotlightSweep.offsetWidth;
      theatreSpotlightSweep.classList.add('sweep-active');
      setTimeout(() => {
        theatreSpotlightSweep.classList.remove('sweep-active');
      }, 540);
    }

    // 3. SYNCHRONIZED METADATA TRANSITION (Fade out, update content, enter with upward movement)
    if (theatreMetaWrap) {
      theatreMetaWrap.classList.add('meta-transitioning');
      setTimeout(() => {
        if (screeningCounter) screeningCounter.textContent = `NOW SCREENING · RECORD ${paddedIndex} / ${paddedTotal}`;
        if (theatreCurrentNum) theatreCurrentNum.textContent = paddedIndex;
        if (theatreTotalNum) theatreTotalNum.textContent = paddedTotal;
        if (theatreRefCode) theatreRefCode.textContent = nextCert.ref;
        if (certTitleText) certTitleText.textContent = nextCert.title;
        if (theatreIssuerText) theatreIssuerText.textContent = nextCert.issuer;
        if (certCatText) certCatText.textContent = nextCert.category;
        if (theatreYearText) theatreYearText.textContent = nextCert.year;
        if (certDescText) certDescText.textContent = nextCert.desc;

        theatreMetaWrap.classList.remove('meta-transitioning');
      }, 160);
    }

    // 4. TWO-LAYER CINEMATIC DISSOLVE & GENTLE SCALE (1.025 -> 1.0)
    if (screeningActiveImg && screeningIncomingImg) {
      const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
      const duration = prefersReduced ? '120ms' : `${TRANSITION_DURATION_MS}ms`;

      // Assign incoming image source
      screeningIncomingImg.src = nextCert.img;
      screeningIncomingImg.alt = `${nextCert.title} — ${nextCert.issuer} (${nextCert.category})`;

      // Set initial states
      screeningIncomingImg.style.transition = 'none';
      screeningIncomingImg.style.opacity = '0';
      screeningIncomingImg.style.transform = prefersReduced ? 'scale(1)' : 'scale(1.025)';
      screeningIncomingImg.style.zIndex = '2';

      screeningActiveImg.style.transition = 'none';
      screeningActiveImg.style.opacity = '1';
      screeningActiveImg.style.transform = 'scale(1)';
      screeningActiveImg.style.zIndex = '1';

      // Force reflow
      void screeningIncomingImg.offsetWidth;

      // Animate crossfade: Outgoing fades out, incoming scales down to 1.0 and fades in
      screeningIncomingImg.style.transition = `opacity ${duration} ${ease}, transform ${duration} ${ease}`;
      screeningActiveImg.style.transition = `opacity ${duration} ${ease}`;

      screeningIncomingImg.style.opacity = '1';
      screeningIncomingImg.style.transform = 'scale(1)';
      screeningActiveImg.style.opacity = '0';

      setTimeout(() => {
        // Finalize: Commit incoming image to base layer and reset incoming layer
        screeningActiveImg.src = nextCert.img;
        screeningActiveImg.alt = screeningIncomingImg.alt;
        screeningActiveImg.style.transition = 'none';
        screeningActiveImg.style.opacity = '1';
        screeningActiveImg.style.transform = 'scale(1)';

        screeningIncomingImg.style.transition = 'none';
        screeningIncomingImg.style.opacity = '0';
        screeningIncomingImg.style.transform = prefersReduced ? 'scale(1)' : 'scale(1.025)';

        isTransitioning = false;
        preloadCertificateImage(currentCertIndex);
      }, prefersReduced ? 130 : 500);
    } else {
      isTransitioning = false;
    }
  }

  // Automatic infinite screening loop (only runs while visible and active)
  function runCertificateAutoplay(timestamp) {
    if (!cycleStartTime) cycleStartTime = timestamp;

    const modal = document.getElementById('certModal');
    const isModalOpen = modal && modal.classList.contains('open');

    if (isCertPaused || !isCertSectionVisible || document.hidden || prefersReduced) {
      certRafId = null;
      return;
    }

    if (!isModalOpen) {
      const elapsed = timestamp - cycleStartTime;
      const progress = Math.min(100, (elapsed / AUTOPLAY_CYCLE_MS) * 100);

      if (countdownBar && (!runCertificateAutoplay._lastBarTs || timestamp - runCertificateAutoplay._lastBarTs >= 45)) {
        runCertificateAutoplay._lastBarTs = timestamp;
        countdownBar.style.transform = `scaleX(${(progress / 100).toFixed(3)})`;
      }

      if (elapsed >= AUTOPLAY_CYCLE_MS && !isTransitioning) {
        displayCertificate(currentCertIndex + 1);
        cycleStartTime = timestamp;
      }
    } else {
      cycleStartTime = timestamp;
    }

    certRafId = requestAnimationFrame(runCertificateAutoplay);
  }

  function startCertificateAutoplay() {
    if (!certRafId && !isCertPaused && isCertSectionVisible && !document.hidden && !prefersReduced) {
      cycleStartTime = performance.now();
      certRafId = requestAnimationFrame(runCertificateAutoplay);
    }
  }

  // Viewport Observer (only runs animation & preloading when certificates section approaches view)
  if (certSection) {
    let certPreloaded = false;
    const certObserver = new IntersectionObserver((entries) => {
      isCertSectionVisible = entries[0].isIntersecting;
      if (isCertSectionVisible) {
        if (!certPreloaded) {
          certPreloaded = true;
          preloadCertificateImage(currentCertIndex);
        }
        startCertificateAutoplay();
      }
    }, { rootMargin: '250px 0px', threshold: 0.05 });

    certObserver.observe(certSection);
  }

  // Pause on hover over theatre environment
  if (theatreEnv) {
    theatreEnv.addEventListener('mouseenter', () => { isCertPaused = true; });
    theatreEnv.addEventListener('mouseleave', () => { 
      if (!theatrePlayPauseBtn || !theatrePlayPauseBtn.classList.contains('manual-paused')) {
        isCertPaused = false; 
        startCertificateAutoplay();
      }
    });
  }

  // Manual Play/Pause Button
  if (theatrePlayPauseBtn) {
    theatrePlayPauseBtn.addEventListener('click', () => {
      isCertPaused = !isCertPaused;
      if (isCertPaused) {
        theatrePlayPauseBtn.classList.add('manual-paused');
        if (theatrePlayPauseGlyph) theatrePlayPauseGlyph.textContent = '▶';
        theatrePlayPauseBtn.setAttribute('aria-label', 'Resume automatic screening');
      } else {
        theatrePlayPauseBtn.classList.remove('manual-paused');
        if (theatrePlayPauseGlyph) theatrePlayPauseGlyph.textContent = '⏸';
        theatrePlayPauseBtn.setAttribute('aria-label', 'Pause automatic screening');
        startCertificateAutoplay();
      }
    });
  }

  // Previous & Next controls
  if (prevCertBtn) {
    prevCertBtn.addEventListener('click', () => {
      displayCertificate(currentCertIndex - 1, true);
    });
  }

  if (nextCertBtn) {
    nextCertBtn.addEventListener('click', () => {
      displayCertificate(currentCertIndex + 1, true);
    });
  }

  // Pause on tab visibility change
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isCertPaused = true;
    } else {
      if (!theatrePlayPauseBtn || !theatrePlayPauseBtn.classList.contains('manual-paused')) {
        isCertPaused = false;
        startCertificateAutoplay();
      }
    }
  });

  // Clicking projector screen enlarges certificate
  if (projectorMat) {
    projectorMat.addEventListener('click', () => {
      const activeCert = CERTIFICATE_DATA[currentCertIndex];
      if (activeCert) {
        openCertificate(activeCert.img, activeCert.title, activeCert.desc);
      }
    });

    projectorMat.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        projectorMat.click();
      }
    });
  }

  // Keyboard navigation when user is in certificates section
  window.addEventListener('keydown', (e) => {
    const modal = document.getElementById('certModal');
    if (modal && modal.classList.contains('open')) return;

    if (certSection) {
      const rect = certSection.getBoundingClientRect();
      const isInView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.2;
      if (isInView) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          displayCertificate(currentCertIndex - 1, true);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          displayCertificate(currentCertIndex + 1, true);
        } else if (e.key === ' ' && document.activeElement !== projectorMat) {
          // Space toggles pause when looking at theatre
          e.preventDefault();
          if (theatrePlayPauseBtn) theatrePlayPauseBtn.click();
        }
      }
    }
  });

  // Launch initial display; IntersectionObserver starts autoplay loop when visible
  displayCertificate(0, false, true);

  /* =========================================================
     13. HIGH-PERFORMANCE AMBIENT SMOKE CANVAS
     Pre-rendered radial sprite, pauses on hidden tab
     ========================================================= */
  const smokeCanvas = document.getElementById('ambient-smoke');
  if (smokeCanvas && window.innerWidth > 900 && !prefersReduced) {
    const ctx = smokeCanvas.getContext('2d');
    const SMOKE_SCALE = 0.25;
    let sWidth = (smokeCanvas.width = Math.max(240, Math.floor(window.innerWidth * SMOKE_SCALE)));
    let sHeight = (smokeCanvas.height = Math.max(160, Math.floor(window.innerHeight * SMOKE_SCALE)));

    let smokeResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(smokeResizeTimer);
      smokeResizeTimer = setTimeout(() => {
        sWidth = smokeCanvas.width = Math.max(240, Math.floor(window.innerWidth * SMOKE_SCALE));
        sHeight = smokeCanvas.height = Math.max(160, Math.floor(window.innerHeight * SMOKE_SCALE));
      }, 150);
    }, { passive: true });

    // Pre-render one smoke puff sprite & tiny ember sprite once
    const puffSprite = document.createElement('canvas');
    puffSprite.width = 96;
    puffSprite.height = 96;
    const pCtx = puffSprite.getContext('2d');
    const puffGrad = pCtx.createRadialGradient(48, 48, 0, 48, 48, 48);
    puffGrad.addColorStop(0, 'rgba(184, 138, 74, 1)');
    puffGrad.addColorStop(0.65, 'rgba(23, 21, 17, 0.3)');
    puffGrad.addColorStop(1, 'rgba(23, 21, 17, 0)');
    pCtx.fillStyle = puffGrad;
    pCtx.fillRect(0, 0, 96, 96);

    const emberSprite = document.createElement('canvas');
    emberSprite.width = 12;
    emberSprite.height = 12;
    const eCtx = emberSprite.getContext('2d');
    const eGrad = eCtx.createRadialGradient(6, 6, 0.5, 6, 6, 6);
    eGrad.addColorStop(0, 'rgba(255, 215, 120, 1)');
    eGrad.addColorStop(0.55, 'rgba(212, 163, 89, 0.45)');
    eGrad.addColorStop(1, 'rgba(212, 163, 89, 0)');
    eCtx.fillStyle = eGrad;
    eCtx.fillRect(0, 0, 12, 12);

    const smokeParticles = [];
    const maxSmoke = 7;
    for (let i = 0; i < maxSmoke; i++) {
      smokeParticles.push({
        x: Math.random() * sWidth,
        y: Math.random() * sHeight,
        radius: Math.random() * 24 + 16,
        vx: (Math.random() - 0.5) * 0.1,
        vy: -Math.random() * 0.14 - 0.04,
        alpha: Math.random() * 0.045 + 0.015
      });
    }

    const bgEmbers = Array.from({ length: 10 }, () => ({
      x: Math.random() * sWidth,
      y: Math.random() * sHeight,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -Math.random() * 0.18 - 0.06,
      r: Math.random() * 1.4 + 0.8,
      alpha: Math.random() * 0.45 + 0.25,
      osc: Math.random() * Math.PI * 2
    }));

    let smokeRafId = null;
    let lastSmokeTs = 0;

    function renderSmoke(ts = 0) {
      if (document.hidden) {
        smokeRafId = null;
        lastSmokeTs = 0;
        return;
      }
      const elapsed = lastSmokeTs ? (ts - lastSmokeTs) : 42;
      if (lastSmokeTs && elapsed < 39) {
        smokeRafId = requestAnimationFrame(renderSmoke);
        return;
      }
      lastSmokeTs = ts;
      const dt60 = Math.min(4, elapsed / 16.6667);
      ctx.clearRect(0, 0, sWidth, sHeight);

      for (let i = 0; i < smokeParticles.length; i++) {
        const p = smokeParticles[i];
        p.x += p.vx * dt60;
        p.y += p.vy * dt60;

        if (p.y < -p.radius * 2) {
          p.y = sHeight + p.radius;
          p.x = Math.random() * sWidth;
        }
        if (p.x < -p.radius) p.x = sWidth + p.radius;
        if (p.x > sWidth + p.radius) p.x = -p.radius;

        ctx.globalAlpha = p.alpha;
        ctx.drawImage(puffSprite, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
      }

      for (let i = 0; i < bgEmbers.length; i++) {
        const emb = bgEmbers[i];
        emb.osc += 0.02 * dt60;
        emb.x += (emb.vx + Math.sin(emb.osc) * 0.08) * dt60;
        emb.y += emb.vy * dt60;
        if (emb.y < -4) { emb.y = sHeight + 4; emb.x = Math.random() * sWidth; }
        if (emb.x < -4) emb.x = sWidth + 4;
        if (emb.x > sWidth + 4) emb.x = -4;
        ctx.globalAlpha = emb.alpha;
        ctx.drawImage(emberSprite, emb.x - emb.r, emb.y - emb.r, emb.r * 2, emb.r * 2);
      }

      ctx.globalAlpha = 1;
      smokeRafId = requestAnimationFrame(renderSmoke);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !smokeRafId) {
        lastSmokeTs = 0;
        smokeRafId = requestAnimationFrame(renderSmoke);
      }
    });

    smokeRafId = requestAnimationFrame(renderSmoke);
  }

  /* =========================================================
     13B. GENERATIVE AI COMMERCIALS — CINEMA PLAYER & NETFLIX RAIL ENGINE
     ========================================================= */
  const cinemaShell = document.getElementById('cinemaPlayerShell');
  const cinemaVideo = document.getElementById('pranPotataVideo');
  const playOverlay = document.getElementById('cinemaPlayOverlay');
  const playBtn = document.getElementById('cinemaPlayBtn');
  const muteBtn = document.getElementById('cinemaMuteBtn');
  const volumeSlider = document.getElementById('cinemaVolumeSlider');
  const seekTrack = document.getElementById('cinemaSeekTrack');
  const seekFill = document.getElementById('cinemaSeekFill');
  const seekBuffer = document.getElementById('cinemaSeekBuffer');
  const seekTooltip = document.getElementById('cinemaSeekTooltip');
  const timecodeDisplay = document.getElementById('cinemaTimecode');
  const speedBtn = document.getElementById('cinemaSpeedBtn');
  const fullscreenBtn = document.getElementById('cinemaFullscreenBtn');
  const playerStatus = document.getElementById('cinemaPlayerStatus');
  const screeningTitleEl = document.getElementById('cinemaScreeningTitle');
  const screeningSubtitleEl = document.getElementById('cinemaScreeningSubtitle');
  const qualityBadgeEl = document.getElementById('cinemaQualityBadge');
  const hudBadgeTextEl = document.getElementById('cinemaHudBadgeText');

  const netflixViewport = document.getElementById('netflixRailViewport');
  const netflixPrevBtn = document.getElementById('netflixPrevBtn');
  const netflixNextBtn = document.getElementById('netflixNextBtn');
  const netflixCards = document.querySelectorAll('.netflix-commercial-card');
  const netflixDots = document.querySelectorAll('.netflix-dot');
  const netflixIndicator = document.getElementById('netflixReelIndicator');

  const AI_COMMERCIAL_REELS = [
    {
      title: 'PREMIERE SCREENING // PRAN POTATA PLANET',
      subtitle: '“CRUNCH INTO YOUR IMAGINATION” — CREATIVE AI TELEVISION COMMERCIAL',
      src: 'assets/Pran_Potata_AI_TVC.mp4',
      poster: 'assets/Pran_Potata_Poster.jpg',
      quality: '1080P HD',
      statusLabel: 'FULL HD 1080p',
      durationStr: '01:16'
    },
    {
      title: 'PRISM AI CREATIVE AWARDS 2026 // তোর রঙে (ROUND 1)',
      subtitle: 'OFFICIAL 1ST ROUND SUBMISSION — CREATIVE AI PROMO & STORYTELLING',
      src: 'assets/PRISM_Round1_Tor_Ronge.mp4',
      poster: 'assets/PRISM_Round1_Poster.jpg',
      quality: '2K QHD',
      statusLabel: '2K QHD 1440p',
      durationStr: '01:02'
    }
  ];

  if (cinemaShell && cinemaVideo) {
    let activeReelIndex = 0;
    const speeds = [1.0, 1.25, 1.5, 0.75];
    let speedIndex = 0;
    let isSeeking = false;
    let controlsTimeout = null;

    const formatTime = (secs) => {
      if (!isFinite(secs) || secs < 0) return '00:00';
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const getQualityText = () => (AI_COMMERCIAL_REELS[activeReelIndex] || AI_COMMERCIAL_REELS[0]).statusLabel;

    const updatePlayIcons = () => {
      const iconPlay = playBtn ? playBtn.querySelector('.icon-play') : null;
      const iconPause = playBtn ? playBtn.querySelector('.icon-pause') : null;
      const qText = getQualityText();
      if (cinemaVideo.paused || cinemaVideo.ended) {
        cinemaShell.classList.remove('is-playing');
        if (iconPlay) iconPlay.style.display = 'block';
        if (iconPause) iconPause.style.display = 'none';
        if (playerStatus) {
          playerStatus.innerText = cinemaVideo.ended
            ? 'SCREENING COMPLETE • CLICK TO REPLAY'
            : `PAUSED • ${qText}`;
        }
      } else {
        cinemaShell.classList.add('is-playing');
        if (iconPlay) iconPlay.style.display = 'none';
        if (iconPause) iconPause.style.display = 'block';
        if (playerStatus) {
          playerStatus.innerText = `SCREENING LIVE • ${qText}`;
        }
      }
    };

    const updateVolumeIcons = () => {
      if (!muteBtn) return;
      const iconOn = muteBtn.querySelector('.icon-vol-on');
      const iconOff = muteBtn.querySelector('.icon-vol-off');
      const muted = cinemaVideo.muted || cinemaVideo.volume === 0;
      if (iconOn) iconOn.style.display = muted ? 'none' : 'block';
      if (iconOff) iconOff.style.display = muted ? 'block' : 'none';
    };

    const togglePlay = () => {
      if (cinemaVideo.paused || cinemaVideo.ended) {
        cinemaVideo.play().catch(() => {});
      } else {
        cinemaVideo.pause();
      }
    };

    const revealControlsTemporarily = () => {
      cinemaShell.classList.add('controls-visible');
      clearTimeout(controlsTimeout);
      controlsTimeout = setTimeout(() => {
        cinemaShell.classList.remove('controls-visible');
      }, 2400);
    };

    if (playOverlay) {
      playOverlay.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlay();
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlay();
      });
    }

    cinemaShell.addEventListener('click', (e) => {
      if (e.target.closest('.cinema-controls-bar')) return;
      togglePlay();
      revealControlsTemporarily();
    });

    cinemaShell.addEventListener('mousemove', revealControlsTemporarily);

    cinemaVideo.addEventListener('play', updatePlayIcons);
    cinemaVideo.addEventListener('pause', updatePlayIcons);
    cinemaVideo.addEventListener('ended', updatePlayIcons);

    cinemaVideo.addEventListener('loadedmetadata', () => {
      if (timecodeDisplay) {
        timecodeDisplay.innerText = `00:00 / ${formatTime(cinemaVideo.duration)}`;
      }
    });

    cinemaVideo.addEventListener('timeupdate', () => {
      if (isSeeking || !cinemaVideo.duration) return;
      const pct = (cinemaVideo.currentTime / cinemaVideo.duration) * 100;
      if (seekFill) seekFill.style.width = `${pct}%`;
      if (seekTrack) seekTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (timecodeDisplay) {
        timecodeDisplay.innerText = `${formatTime(cinemaVideo.currentTime)} / ${formatTime(cinemaVideo.duration)}`;
      }
    });

    cinemaVideo.addEventListener('progress', () => {
      if (!cinemaVideo.duration || cinemaVideo.buffered.length === 0) return;
      const end = cinemaVideo.buffered.end(cinemaVideo.buffered.length - 1);
      const pct = Math.min(100, (end / cinemaVideo.duration) * 100);
      if (seekBuffer) seekBuffer.style.width = `${pct}%`;
    });

    const scrubToClientX = (clientX) => {
      if (!seekTrack || !cinemaVideo.duration) return;
      const rect = seekTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      cinemaVideo.currentTime = ratio * cinemaVideo.duration;
      if (seekFill) seekFill.style.width = `${ratio * 100}%`;
    };

    if (seekTrack) {
      seekTrack.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isSeeking = true;
        scrubToClientX(e.clientX);
      });

      seekTrack.addEventListener('mousemove', (e) => {
        if (!cinemaVideo.duration) return;
        const rect = seekTrack.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        if (seekTooltip) {
          seekTooltip.style.left = `${ratio * 100}%`;
          seekTooltip.innerText = formatTime(ratio * cinemaVideo.duration);
        }
        if (isSeeking) scrubToClientX(e.clientX);
      });

      document.addEventListener('mouseup', () => {
        if (isSeeking) isSeeking = false;
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cinemaVideo.muted = !cinemaVideo.muted;
        if (volumeSlider) {
          volumeSlider.value = cinemaVideo.muted ? '0' : String(cinemaVideo.volume || 1);
        }
        updateVolumeIcons();
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        const val = parseFloat(e.target.value);
        cinemaVideo.volume = val;
        cinemaVideo.muted = val === 0;
        updateVolumeIcons();
      });
    }

    if (speedBtn) {
      speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        speedIndex = (speedIndex + 1) % speeds.length;
        const rate = speeds[speedIndex];
        cinemaVideo.playbackRate = rate;
        speedBtn.innerText = `${rate}x`;
      });
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!document.fullscreenElement) {
          if (cinemaShell.requestFullscreen) cinemaShell.requestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
        }
      });

      document.addEventListener('fullscreenchange', () => {
        const iconEnter = fullscreenBtn.querySelector('.icon-fs-enter');
        const iconExit = fullscreenBtn.querySelector('.icon-fs-exit');
        const isFs = document.fullscreenElement === cinemaShell;
        if (iconEnter) iconEnter.style.display = isFs ? 'none' : 'block';
        if (iconExit) iconExit.style.display = isFs ? 'block' : 'none';
      });
    }

    const switchCommercialReel = (reelIndex, autoPlay = true) => {
      const reel = AI_COMMERCIAL_REELS[reelIndex];
      if (!reel) return;

      const isDifferent = activeReelIndex !== reelIndex;
      activeReelIndex = reelIndex;

      if (isDifferent) {
        cinemaVideo.pause();
        cinemaVideo.poster = reel.poster;
        cinemaVideo.src = reel.src;
        cinemaVideo.load();
        if (seekFill) seekFill.style.width = '0%';
        if (seekBuffer) seekBuffer.style.width = '0%';
        if (timecodeDisplay) timecodeDisplay.innerText = `00:00 / ${reel.durationStr}`;
      }

      if (screeningTitleEl) screeningTitleEl.innerText = reel.title;
      if (screeningSubtitleEl) screeningSubtitleEl.innerText = reel.subtitle;
      if (qualityBadgeEl) qualityBadgeEl.innerText = reel.quality;
      if (hudBadgeTextEl) hudBadgeTextEl.innerText = reel.quality;
      if (playerStatus) playerStatus.innerText = `READY FOR SCREENING • ${reel.statusLabel}`;

      netflixCards.forEach(card => {
        const idx = card.getAttribute('data-reel-index');
        card.classList.toggle('is-active-reel', idx !== null && parseInt(idx, 10) === reelIndex);
      });

      const screeningStage = document.getElementById('pranPotataScreening');
      if (screeningStage) {
        screeningStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (autoPlay) {
        setTimeout(() => {
          cinemaVideo.play().catch(() => {});
        }, 380);
      }
    };

    // 3D Cinema Depth-Orbit Showcase (0 -> 1 -> 2 -> 0) + Bottom Manual Navigation
    const netflixTrack = document.getElementById('netflixRailTrack');

    if (netflixTrack && netflixCards.length > 0) {
      let currentSlide = 0;
      const totalSlides = netflixCards.length;
      const AUTO_SLIDE_MS = 4200;
      let autoSlideTimer = null;

      const startAutoSlide = () => {
        clearInterval(autoSlideTimer);
        if (prefersReduced) return;
        autoSlideTimer = setInterval(() => {
          if (!document.hidden && (cinemaVideo.paused || cinemaVideo.ended)) {
            goToSlide((currentSlide + 1) % totalSlides);
          }
        }, AUTO_SLIDE_MS);
      };

      const goToSlide = (slideIdx) => {
        const wrapped = ((slideIdx % totalSlides) + totalSlides) % totalSlides;
        const nextIdx = (wrapped + 1) % totalSlides;
        const prevIdx = (wrapped - 1 + totalSlides) % totalSlides;
        currentSlide = wrapped;

        netflixCards.forEach((card, i) => {
          card.classList.remove('is-stage-center', 'is-stage-next', 'is-stage-prev');
          if (i === wrapped) {
            card.classList.add('is-stage-center');
          } else if (i === nextIdx) {
            card.classList.add('is-stage-next');
          } else if (i === prevIdx) {
            card.classList.add('is-stage-prev');
          }
        });

        netflixDots.forEach((dot, i) => dot.classList.toggle('active', i === wrapped));
        if (netflixIndicator) {
          const modeNote = wrapped === totalSlides - 1
            ? 'MORE COMING SOON'
            : 'CLICK CENTER REEL TO PLAY';
          netflixIndicator.innerText = `0${wrapped + 1} / 0${totalSlides} • ${modeNote}`;
        }
        startAutoSlide();
      };

      // Clicking a side wing brings it into 3D center spotlight; clicking center streams it!
      netflixCards.forEach((card, slidePos) => {
        const idxAttr = card.getAttribute('data-reel-index');
        const reelIdx = idxAttr !== null ? parseInt(idxAttr, 10) : null;

        const activateCard = () => {
          if (slidePos !== currentSlide) {
            goToSlide(slidePos);
          } else if (reelIdx !== null) {
            switchCommercialReel(reelIdx, true);
          }
        };

        card.addEventListener('click', activateCard);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activateCard();
          }
        });
      });

      if (netflixPrevBtn) {
        netflixPrevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(currentSlide - 1);
        });
      }

      if (netflixNextBtn) {
        netflixNextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(currentSlide + 1);
        });
      }

      netflixDots.forEach((dot, i) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(i);
        });
      });

      cinemaVideo.addEventListener('play', () => {
        clearInterval(autoSlideTimer);
      });
      cinemaVideo.addEventListener('pause', startAutoSlide);
      cinemaVideo.addEventListener('ended', startAutoSlide);

      // Kick off smooth continuous 3D orbit
      goToSlide(0);
    }
  }

});

/* =========================================================
   14. GLOBAL MODAL CONTROLLERS (CERTIFICATES & BLUEPRINTS)
   ========================================================= */

function openCertificate(imgSrc, title, desc) {
  const modal = document.getElementById('certModal');
  const modalImg = document.getElementById('certModalImg');
  const modalTitle = document.getElementById('certModalTitle');
  const modalDesc = document.getElementById('certModalDesc');

  if (!modal || !modalImg) return;

  if (modalTitle) modalTitle.innerText = title;
  if (modalDesc) modalDesc.innerText = desc;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  window.requestAnimationFrame(() => {
    modalImg.src = imgSrc;
    modalImg.alt = title;
  });
}

function closeCertificate() {
  const modal = document.getElementById('certModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openImage(imgSrc) {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('imageModalImg');
  if (!modal || !modalImg) return;

  modalImg.src = imgSrc;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeImage() {
  const modal = document.getElementById('imageModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeCertificate();
    closeImage();
    if (typeof window.closeBizcompViewer === 'function') window.closeBizcompViewer();
  }
});

/* =========================================================
   SECTION 15 // BIZCOMP SLIDES — 3D ORBITAL VAULT & READER
   ========================================================= */
(() => {
  const BIZCOMP_DECK_RAW = [
    ['team-peaky-blinders-biznation-3', 'Team Peaky Blinders \u2014 BiznNation 3.0', 'TEAM PEAKY BLINDERS', 'BIZNATION 3.0 // ROUND 1', 'FMCG & BRAND STRATEGY', '16:9', 19],
    ['team-chiramuri-bizception-2026', 'Team ChiraMuri \u2014 Bizception 2026', 'TEAM CHIRAMURI', 'BIZCEPTION 2026 // 1ST ROUND', 'MARKET EXPANSION', '16:9', 12],
    ['team-of-losers-beyond-the-fair', 'Beyond The Fair \u2014 Idea Hunters 5.0', 'TEAM OF LOSERS', 'IDEA HUNTERS 5.0 // STUDYIN', 'BRAND & ACQUISITION', '16:9', 31],
    ['iscea26-novacure-supply-chain', 'Beyond Disruption \u2014 ISCEA Prize 2026', 'TEAM AUST-0107-26', 'ISCEA PRIZE // GLOBAL SUPPLY CHAIN', 'SUPPLY CHAIN STRATEGY', 'portrait', 12],
    ['nexora-ruet-crackjack', 'ShareTrip Automation \u2014 RUET Crackjack', 'TEAM NEXORA', 'RUET CRACKJACK // OPS STRATEGY', 'WORKFLOW AUTOMATION', '16:9', 11],
    ['nexora-capitalizer-ryze-reset', "Operation RYZE RESET \u2014 Capitalizer '25", 'TEAM NEXORA', "CAPITALIZER '25 // ROUND 1", 'AI CAREERS & GTM', '16:9', 19],
    ['nexora-casemotion-ev', 'Plug In, Power Up \u2014 Casemotion R1', 'TEAM NEXORA', 'CASEMOTION // ROUND 1', 'EV & CLEAN MOBILITY', '16:9', 20],
    ['nexora-breaking-brand-2025', 'Bring Your Childhood Back \u2014 Breaking Brand', 'TEAM NEXORA', 'BREAKING BRAND 2025 // R1', 'NOSTALGIA & REBRANDING', '16:9', 15],
    ['lily-of-the-valley-negocio-3', 'Fintech Growth \u2014 Negocio 3.0', 'LILY OF THE VALLEY', 'NEGOCIO 3.0 // ROUND 1', 'DIGITAL BANKING', '16:9', 18],
    ['braindead-cc3-chattogram', 'Chattogram Market Play \u2014 CC3 R1', 'TEAM BRAINDEAD', 'CC3 CHATTOGRAM // ROUND 1', 'REGIONAL GROWTH', '16:9', 20],
    ['corporate-dummies-aust-r1', 'Krako Flavor Surge \u2014 Round 1', 'CORPORATE DUMMIES', 'AUST CASE COMP // ROUND 1', 'CONSUMER SNACKS', '16:9', 16],
    ['team-fried-rice-osip25', "Public Health Access \u2014 OSIP '25", 'TEAM FRIED RICE', "OSIP '25 // SOCIAL IMPACT", 'HEALTHCARE ACCESS', '16:9', 12],
    ['bridge-x-assessment-aust', 'Urban Drainage & Plastic \u2014 Bridge X', 'SOUMIC KUNDU PAUL', 'BRIDGE X // ASSESSMENT', 'CIVIC INNOVATION', '16:9', 10]
  ];

  const BIZCOMP_DECKS = BIZCOMP_DECK_RAW.map(([slug, title, team, competition, tag, aspect, count], idx) => {
    const slides = Array.from({ length: count }, (_, i) =>
      `assets/slides/${slug}/slide-${String(i + 1).padStart(2, '0')}.jpg`
    );
    return { id: idx + 1, slug, title, team, competition, tag, aspect, count, cover: slides[0], slides };
  });

  const stage = document.getElementById('bizcompSpaceStage');
  const viewport = document.getElementById('bizcompPerspectiveViewport');
  const carousel = document.getElementById('bizcompOrbitCarousel');
  const spaceCanvas = document.getElementById('bizcompSpaceCanvas');

  const activeTeamEl = document.getElementById('bizcompActiveTeam');
  const activeCompEl = document.getElementById('bizcompActiveComp');
  const activeTitleEl = document.getElementById('bizcompActiveTitle');
  const activeCountEl = document.getElementById('bizcompActiveCount');
  const activeTagEl = document.getElementById('bizcompActiveTag');

  const modal = document.getElementById('bizcompViewerModal');
  const modalBackdrop = document.getElementById('bizcompViewerBackdrop');
  const modalCloseBtn = document.getElementById('bizcompViewerClose');
  const viewerTeam = document.getElementById('viewerTeamBadge');
  const viewerComp = document.getElementById('viewerCompBadge');
  const viewerCounter = document.getElementById('viewerSlideCounter');
  const viewerTitle = document.getElementById('viewerDeckTitle');
  const viewerStage = document.getElementById('bizcompViewerStage');
  const viewerImg = document.getElementById('viewerSlideImg');
  const viewerPrevBtn = document.getElementById('viewerPrevSlideBtn');
  const viewerNextBtn = document.getElementById('viewerNextSlideBtn');
  const thumbStrip = document.getElementById('bizcompThumbStrip');

  if (!stage || !carousel) return;

  const totalDecks = BIZCOMP_DECKS.length;
  const stepAngle = (Math.PI * 2) / totalDecks;

  let orbitAngle = 0;
  let targetAngle = null;
  let velocity = 0;
  let activeDeckIndex = 0;
  let isDragging = false;
  let pressedCardIdx = -1;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragMoved = 0;
  let pointerHovering = false;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let isStageVisible = false;
  let lastFrameTs = 0;
  let bizcompRafId = null;

  let openDeck = null;
  let openSlideIdx = 0;

  // Build floating 3D cards
  const cardElements = [];

  BIZCOMP_DECKS.forEach((deck, idx) => {
    const card = document.createElement('article');
    card.className = 'bizcomp-deck-card';
    card.dataset.deckIdx = String(idx);
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View ${deck.title} (${deck.count} slides)`);
    card.innerHTML = `
      <div class="bizcomp-cover-frame">
        <img src="${deck.cover}" alt="${deck.title} Cover" loading="lazy"
             class="bizcomp-cover-img ${deck.aspect === 'portrait' ? 'is-portrait-cover' : ''}" draggable="false" />
        <div class="bizcomp-cover-badge-top">
          <span class="bizcomp-deck-num">DECK ${String(deck.id).padStart(2, '0')}</span>
          <span class="bizcomp-slide-count-chip">${deck.count} SLIDES</span>
        </div>
        <div class="bizcomp-tap-overlay">
          <span class="bizcomp-tap-pill">TAP TO VIEW ALL ${deck.count} SLIDES ✦</span>
        </div>
      </div>
      <div class="bizcomp-card-caption">
        <span class="bizcomp-card-team">${deck.team}</span>
        <h3 class="bizcomp-card-title">${deck.title}</h3>
      </div>
    `;
    card.addEventListener('click', (e) => {
      if (dragMoved > 14) return;
      e.stopPropagation();
      focusDeck(idx);
      openBizcompViewer(idx, 0);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        focusDeck(idx);
        openBizcompViewer(idx, 0);
      }
    });
    carousel.appendChild(card);
    cardElements.push(card);
  });

  function updateTelemetry(idx) {
    const deck = BIZCOMP_DECKS[idx];
    if (!deck) return;
    if (activeTeamEl) activeTeamEl.textContent = deck.team;
    if (activeCompEl) activeCompEl.textContent = deck.competition;
    if (activeTitleEl) activeTitleEl.textContent = deck.title;
    if (activeCountEl) activeCountEl.textContent = `${deck.count} SLIDES`;
    if (activeTagEl) activeTagEl.textContent = deck.tag;
  }

  function focusDeck(idx) {
    const desired = -idx * stepAngle;
    const diff = Math.atan2(Math.sin(desired - orbitAngle), Math.cos(desired - orbitAngle));
    targetAngle = orbitAngle + diff;
    velocity = 0;
  }

  // Space canvas starfield & 3D constellation
  const ctx = spaceCanvas ? spaceCanvas.getContext('2d') : null;
  const stars = Array.from({ length: 56 }, () => ({
    x: (Math.random() - 0.5) * 2,
    y: (Math.random() - 0.5) * 2,
    z: Math.random() * 0.95 + 0.05,
    size: Math.random() * 1.9 + 0.6,
    alpha: Math.random() * 0.55 + 0.25
  }));

  let cachedStageW = 1000;
  let cachedStageH = 420;
  let cachedIsCompact = window.innerWidth <= 900;

  function resizeSpaceCanvas() {
    if (!spaceCanvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    cachedStageW = rect.width || 1000;
    cachedStageH = rect.height || 420;
    cachedIsCompact = window.innerWidth <= 900;
    spaceCanvas.width = Math.max(300, Math.floor(cachedStageW));
    spaceCanvas.height = Math.max(200, Math.floor(cachedStageH));
    if (ctx) ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  resizeSpaceCanvas();
  let spaceResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(spaceResizeTimer);
    spaceResizeTimer = setTimeout(resizeSpaceCanvas, 150);
  }, { passive: true });

  function renderSpaceCanvas(dt) {
    if (!ctx || !stage) return;
    const w = cachedStageW;
    const h = cachedStageH;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5 + pointerTiltX * 26;
    const cy = h * 0.5 + pointerTiltY * 18;
    const speedFactor = 0.09 + Math.min(0.6, Math.abs(velocity) * 2.5);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.z -= speedFactor * dt;
      if (s.z <= 0.04) {
        s.z = 1;
        s.x = (Math.random() - 0.5) * 2;
        s.y = (Math.random() - 0.5) * 2;
      }
      const px = cx + (s.x / s.z) * (w * 0.36);
      const py = cy + (s.y / s.z) * (h * 0.36);
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
      const radius = Math.max(0.5, (1.15 - s.z) * s.size * 1.6);
      const opacity = Math.min(0.9, (1 - s.z) * s.alpha * 1.25);
      ctx.fillStyle = `rgba(229, 192, 108, ${opacity.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let bizcompStarAccum = 0;
  let bizcompStarInit = false;

  function animateOrbit(ts) {
    if (!isStageVisible || document.hidden || (modal && modal.classList.contains('open'))) {
      bizcompRafId = null;
      lastFrameTs = 0;
      return;
    }

    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;

    if (targetAngle !== null) {
      const delta = targetAngle - orbitAngle;
      orbitAngle += delta * Math.min(1, dt * 8.5);
      if (Math.abs(delta) < 0.002) {
        orbitAngle = targetAngle;
        targetAngle = null;
      }
    } else if (!isDragging) {
      orbitAngle += velocity * dt;
      velocity *= Math.pow(0.04, dt);
      if (Math.abs(velocity) < 0.015 && !pointerHovering) {
        orbitAngle -= 0.14 * dt;
      }
    }

    const stageW = cachedStageW;
    const isCompact = cachedIsCompact;
    const radiusX = isCompact ? Math.min(230, stageW * 0.34) : Math.min(460, stageW * 0.42);

    let bestFrontIdx = 0;
    let bestDepth = -Infinity;

    for (let i = 0; i < totalDecks; i++) {
      const theta = orbitAngle + i * stepAngle;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const x = sinT * radiusX;
      const yArc = -cosT * (isCompact ? 18 : 30) + Math.sin(ts * 0.0016 + i * 0.72) * (isCompact ? 7 : 12) + pointerTiltY * 12 * cosT;
      const rotY = (sinT * -34) + pointerTiltX * 7;
      const rotX = -sinT * sinT * 6 + pointerTiltY * -5;
      const scale = 0.62 + ((cosT + 1) * 0.5) * 0.44;
      const depthAlpha = 0.34 + ((cosT + 1) * 0.5) * 0.66;

      const card = cardElements[i];
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${yArc.toFixed(1)}px, 0px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      const opStr = depthAlpha.toFixed(2);
      if (card._prevOp !== opStr) {
        card.style.opacity = opStr;
        card._prevOp = opStr;
      }
      const peStr = cosT > -0.25 ? 'auto' : 'none';
      if (card._prevPe !== peStr) {
        card.style.pointerEvents = peStr;
        card._prevPe = peStr;
      }
      const zStr = String(Math.round((cosT + 1) * 100) + 10);
      if (card._prevZ !== zStr) {
        card.style.zIndex = zStr;
        card._prevZ = zStr;
      }

      if (cosT > bestDepth) {
        bestDepth = cosT;
        bestFrontIdx = i;
      }
    }

    if (bestFrontIdx !== activeDeckIndex) {
      activeDeckIndex = bestFrontIdx;
      updateTelemetry(activeDeckIndex);
      cardElements.forEach((c, idx) => c.classList.toggle('is-front', idx === activeDeckIndex));
    }

    if (!bizcompStarInit) {
      bizcompStarInit = true;
      bizcompStarAccum = 0;
      renderSpaceCanvas(dt);
    } else {
      bizcompStarAccum += dt;
      if (bizcompStarAccum >= 0.0155) {
        renderSpaceCanvas(bizcompStarAccum);
        bizcompStarAccum = 0;
      }
    }
    bizcompRafId = window.requestAnimationFrame(animateOrbit);
  }

  function startBizcompLoop() {
    if (!bizcompRafId && isStageVisible && !document.hidden && !(modal && modal.classList.contains('open'))) {
      lastFrameTs = 0;
      bizcompStarInit = false;
      bizcompStarAccum = 0;
      bizcompRafId = window.requestAnimationFrame(animateOrbit);
    }
  }

  // Drag to spin in 3D space OR tap any slide cover directly to open
  if (viewport) {
    let stageHoverPending = false;
    let stageHoverX = 0;
    let stageHoverY = 0;
    stage.addEventListener('pointermove', (e) => {
      if (window.innerWidth <= 900) return;
      stageHoverX = e.clientX;
      stageHoverY = e.clientY;
      if (stageHoverPending) return;
      stageHoverPending = true;
      requestAnimationFrame(() => {
        stageHoverPending = false;
        const rect = stage.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerTiltX = ((stageHoverX - rect.left) / rect.width - 0.5) * 2;
          pointerTiltY = ((stageHoverY - rect.top) / rect.height - 0.5) * 2;
        }
      });
    }, { passive: true });

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      pointerHovering = true;
      targetAngle = null;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragMoved = 0;
      const hitCard = e.target.closest ? e.target.closest('.bizcomp-deck-card') : null;
      pressedCardIdx = hitCard && hitCard.dataset.deckIdx !== undefined ? Number(hitCard.dataset.deckIdx) : -1;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      dragMoved = Math.max(dragMoved, Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY));
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      if (dragMoved > 8) {
        const sensitivity = window.innerWidth <= 900 ? 0.0068 : 0.0048;
        orbitAngle += dx * sensitivity;
        velocity = dx * sensitivity * 16;
      }
    }, { passive: true });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (e && e.pointerType === 'touch') pointerHovering = false;
      const totalDist = e ? Math.max(dragMoved, Math.hypot((e.clientX ?? dragStartX) - dragStartX, (e.clientY ?? dragStartY) - dragStartY)) : dragMoved;
      if (totalDist <= 14 && pressedCardIdx >= 0 && !(modal && modal.classList.contains('open'))) {
        const targetIdx = pressedCardIdx;
        pressedCardIdx = -1;
        focusDeck(targetIdx);
        openBizcompViewer(targetIdx, 0);
        return;
      }
      pressedCardIdx = -1;
      setTimeout(() => { dragMoved = 0; }, 80);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', () => {
      isDragging = false;
      pressedCardIdx = -1;
      pointerHovering = false;
    });
  }

  stage.addEventListener('mouseenter', () => { pointerHovering = true; });
  stage.addEventListener('mouseleave', () => {
    pointerHovering = false;
    pointerTiltX = 0;
    pointerTiltY = 0;
  });

  // Visibility observer to save GPU/CPU off-screen
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      isStageVisible = entries.some((entry) => entry.isIntersecting);
      if (isStageVisible) startBizcompLoop();
    }, { threshold: 0.05 });
    obs.observe(stage);
  } else {
    isStageVisible = true;
    startBizcompLoop();
  }
  document.addEventListener('visibilitychange', startBizcompLoop);

  // Zero-Download In-Page Slide Reader Modal (3D Kinetic Swing transition — no dissolve)
  function renderReaderSlide(idx, dir = 0) {
    if (!openDeck) return;
    openSlideIdx = (idx + openDeck.count) % openDeck.count;
    const src = openDeck.slides[openSlideIdx];
    if (viewerImg) {
      viewerImg.classList.remove('kinetic-next', 'kinetic-prev', 'kinetic-open');
      void viewerImg.offsetWidth;
      viewerImg.src = src;
      viewerImg.alt = `${openDeck.title} — Slide ${openSlideIdx + 1} of ${openDeck.count}`;
      viewerImg.classList.add(dir > 0 ? 'kinetic-next' : dir < 0 ? 'kinetic-prev' : 'kinetic-open');
    }
    if (viewerCounter) {
      viewerCounter.textContent = `SLIDE ${String(openSlideIdx + 1).padStart(2, '0')} / ${String(openDeck.count).padStart(2, '0')}`;
    }

    // Preload adjacent slides
    [-1, 1].forEach((offset) => {
      const preIdx = (openSlideIdx + offset + openDeck.count) % openDeck.count;
      const pre = new Image();
      pre.src = openDeck.slides[preIdx];
    });

    if (thumbStrip) {
      const thumbs = thumbStrip.querySelectorAll('.viewer-thumb-btn');
      thumbs.forEach((btn, i) => {
        const isCurrent = i === openSlideIdx;
        btn.classList.toggle('is-current', isCurrent);
        if (isCurrent) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    }
  }

  function openBizcompViewer(deckIdx, slideIdx = 0) {
    const deck = BIZCOMP_DECKS[deckIdx];
    if (!deck || !modal) return;
    openDeck = deck;

    if (viewerTeam) viewerTeam.textContent = deck.team;
    if (viewerComp) viewerComp.textContent = deck.competition;
    if (viewerTitle) viewerTitle.textContent = deck.title;

    if (thumbStrip) {
      thumbStrip.innerHTML = '';
      deck.slides.forEach((slidePath, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'viewer-thumb-btn';
        btn.setAttribute('aria-label', `Jump to slide ${i + 1}`);
        btn.innerHTML = `<img src="${slidePath}" alt="Slide ${i + 1} thumbnail" loading="lazy" draggable="false" /><span class="viewer-thumb-num">${String(i + 1).padStart(2, '0')}</span>`;
        btn.addEventListener('click', () => renderReaderSlide(i, i >= openSlideIdx ? 1 : -1));
        thumbStrip.appendChild(btn);
      });
    }

    renderReaderSlide(slideIdx, 0);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeBizcompViewer() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    openDeck = null;
    startBizcompLoop();
  }

  window.closeBizcompViewer = closeBizcompViewer;

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeBizcompViewer);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeBizcompViewer);
  if (viewerPrevBtn) viewerPrevBtn.addEventListener('click', () => renderReaderSlide(openSlideIdx - 1, -1));
  if (viewerNextBtn) viewerNextBtn.addEventListener('click', () => renderReaderSlide(openSlideIdx + 1, 1));

  // Touch swipe inside Slide Reader
  if (viewerStage) {
    let touchStartX = 0;
    viewerStage.addEventListener('touchstart', (e) => {
      if (e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    viewerStage.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length || !openDeck) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 42) {
        const dir = dx < 0 ? 1 : -1;
        renderReaderSlide(openSlideIdx + dir, dir);
      }
    }, { passive: true });
  }

  // Keyboard arrows inside Slide Reader
  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('open') || !openDeck) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderReaderSlide(openSlideIdx + 1, 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderReaderSlide(openSlideIdx - 1, -1);
    }
  });

  updateTelemetry(0);
  if (cardElements[0]) cardElements[0].classList.add('is-front');
})();

/* =========================================================
   SECTION 16 // ENGINEERING CIRCUIT LAB — 3D WORKBENCH & INNER 3D WORLD
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     16A. MAIN PORTFOLIO (#engineering): 3D WORKBENCH & LIVE PIEZO ENGINE
     --------------------------------------------------------- */
  const engStage = document.getElementById('eng3dSpaceStage');
  const engChassis = document.getElementById('eng3dChassis');
  const engSpaceCanvas = document.getElementById('engSpaceCanvas');
  const engSpecimenCard = document.getElementById('engSpecimenCard3d');
  const engFlipBtn = document.getElementById('engFlipSpecimenBtn');
  const engFlipLabel = document.getElementById('engFlipBtnLabel');
  const engShockLayer = document.getElementById('engShockwaveLayer');
  const engVoltageReadout = document.getElementById('engVoltageReadout');
  const engLiveStatusPill = document.getElementById('engLiveStatusPill');

  if (engStage && engChassis) {
    let engPointerActive = false;
    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;
    let isEngVisible = false;
    let engRafId = null;
    let lastAutoPulse = 0;
    let engScrollBoost = 0;
    let engLastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      if (!isEngVisible) return;
      const dy = Math.abs(window.scrollY - engLastScrollY);
      engLastScrollY = window.scrollY;
      engScrollBoost = Math.min(0.02, dy * 0.00045);
    }, { passive: true });

    // 3D Star/Electron Circuit Backdrop Canvas
    const engCtx = engSpaceCanvas ? engSpaceCanvas.getContext('2d') : null;
    const engParticles = Array.from({ length: 48 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random() * 0.9 + 0.1,
      size: Math.random() * 1.9 + 0.7,
      alpha: Math.random() * 0.5 + 0.25
    }));

    let engStageW = 900;
    let engStageH = 520;
    const resizeEngCanvas = () => {
      if (!engStage) return;
      const rect = engStage.getBoundingClientRect();
      engStageW = rect.width || engStageW;
      engStageH = rect.height || engStageH;
      if (!engSpaceCanvas) return;
      engSpaceCanvas.width = Math.max(280, Math.floor(engStageW));
      engSpaceCanvas.height = Math.max(200, Math.floor(engStageH));
      if (engCtx) engCtx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resizeEngCanvas();
    let engResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(engResizeTimer);
      engResizeTimer = setTimeout(resizeEngCanvas, 150);
    }, { passive: true });

    const triggerEngStepImpulse = () => {
      if (engShockLayer) {
        engShockLayer.classList.remove('pulse-active');
        void engShockLayer.offsetWidth;
        engShockLayer.classList.add('pulse-active');
      }
      engChassis.classList.add('is-pulsing');
      if (engLiveStatusPill) engLiveStatusPill.classList.add('spike');
      if (engVoltageReadout) engVoltageReadout.textContent = 'STATUS: STEP IMPULSE · +0.1 mV';

      setTimeout(() => {
        engChassis.classList.remove('is-pulsing');
        if (engLiveStatusPill) engLiveStatusPill.classList.remove('spike');
        if (engVoltageReadout) engVoltageReadout.textContent = 'STATUS: HARVESTING · 0.1 mV / STEP';
      }, 1250);
    };

    if (engSpecimenCard) {
      const toggleEngSpecimenFlip = () => {
        const flipped = engSpecimenCard.classList.toggle('is-flipped');
        if (engFlipBtn) engFlipBtn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
        if (engFlipLabel) {
          engFlipLabel.textContent = flipped ? '3D FLIP TO PROTOTYPE' : '3D FLIP TO SCHEMATIC';
        }
      };

      engSpecimenCard.addEventListener('click', toggleEngSpecimenFlip);
      engSpecimenCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleEngSpecimenFlip();
        }
      });

      if (engFlipBtn) {
        engFlipBtn.addEventListener('click', toggleEngSpecimenFlip);
      }
    }

    let engHoverPending = false;
    let engMouseX = 0;
    let engMouseY = 0;
    engStage.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 900 || prefersReduced) return;
      engMouseX = e.clientX;
      engMouseY = e.clientY;
      if (engHoverPending) return;
      engHoverPending = true;
      requestAnimationFrame(() => {
        engHoverPending = false;
        engPointerActive = true;
        const rect = engStage.getBoundingClientRect();
        pointerNormX = ((engMouseX - rect.left) / (rect.width || 1) - 0.5) * 2;
        pointerNormY = ((engMouseY - rect.top) / (rect.height || 1) - 0.5) * 2;
        targetRotY = pointerNormX * 6.5;
        targetRotX = -pointerNormY * 5.0;
      });
    }, { passive: true });

    engStage.addEventListener('mouseleave', () => {
      engPointerActive = false;
      pointerNormX = 0;
      pointerNormY = 0;
    });

    let lastEngTs = 0;
    let lastEngCanvasTs = 0;
    const renderEngLoop = (now) => {
      if (!isEngVisible || document.hidden) {
        engRafId = null;
        lastEngTs = 0;
        return;
      }

      const dtMs = lastEngTs ? (now - lastEngTs) : 16.667;
      lastEngTs = now;
      const dt60 = Math.min(3, dtMs / 16.6667);

      const isDesktop = window.innerWidth > 900 && !prefersReduced;
      if (isDesktop) {
        if (!engPointerActive) {
          const t = now * 0.001;
          targetRotY = Math.sin(t) * 3.4;
          targetRotX = Math.cos(t * 0.8) * 2.4;
        }
        const lerp = 1 - Math.pow(1 - 0.085, dt60);
        curRotX += (targetRotX - curRotX) * lerp;
        curRotY += (targetRotY - curRotY) * lerp;
        engChassis.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
      } else if (engChassis.style.transform) {
        engChassis.style.transform = '';
      }

      // Autonomous gentle step pulse every 4.2s
      if (!prefersReduced && now - lastAutoPulse > 4200) {
        lastAutoPulse = now;
        triggerEngStepImpulse();
      }

      // Draw 3D Space Electron Backdrop paced at 60Hz divisor so 180Hz GPU uploads never stall
      if (engCtx && engSpaceCanvas) {
        const canvasElapsed = lastEngCanvasTs ? (now - lastEngCanvasTs) : 16.667;
        if (!lastEngCanvasTs || canvasElapsed >= 15.5) {
          lastEngCanvasTs = now;
          const canvasDt60 = Math.min(3, canvasElapsed / 16.6667);
          const w = engStageW;
          const h = engStageH;
          engCtx.clearRect(0, 0, w, h);
          const cx = w * 0.5 + pointerNormX * 28;
          const cy = h * 0.5 + pointerNormY * 20;
          const speed = (0.0038 + engScrollBoost) * canvasDt60;
          engScrollBoost *= Math.pow(0.9, canvasDt60);

          for (let i = 0; i < engParticles.length; i++) {
            const p = engParticles[i];
            p.z -= speed;
            if (p.z <= 0.05) {
              p.z = 1;
              p.x = (Math.random() - 0.5) * 2;
              p.y = (Math.random() - 0.5) * 2;
            }
            const px = cx + (p.x / p.z) * (w * 0.34);
            const py = cy + (p.y / p.z) * (h * 0.34);
            if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
            const r = Math.max(0.6, (1.1 - p.z) * p.size * 1.5);
            const a = Math.min(0.88, (1 - p.z) * p.alpha * 1.3);
            engCtx.fillStyle = `rgba(229, 192, 108, ${a.toFixed(3)})`;
            engCtx.beginPath();
            engCtx.arc(px, py, r, 0, Math.PI * 2);
            engCtx.fill();
          }
        }
      }

      engRafId = requestAnimationFrame(renderEngLoop);
    };

    const startEngLoop = () => {
      if (!engRafId && isEngVisible && !document.hidden) {
        lastEngTs = 0;
        engRafId = requestAnimationFrame(renderEngLoop);
      }
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isEngVisible = entries.some((entry) => entry.isIntersecting);
        if (isEngVisible) startEngLoop();
      }, { threshold: 0.05 });
      obs.observe(engStage);
    } else {
      isEngVisible = true;
      startEngLoop();
    }
    document.addEventListener('visibilitychange', startEngLoop);
  }

  /* ---------------------------------------------------------
     16B. INNER 3D WORLD (case-study.html & teammates.html)
     --------------------------------------------------------- */
  const cs3dWorldCanvas = document.getElementById('cs3dWorldCanvas');
  let cachedWorldWinW = window.innerWidth;
  if (cs3dWorldCanvas) {
    const wCtx = cs3dWorldCanvas.getContext('2d');
    const nodes = Array.from({ length: 60 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random() * 0.92 + 0.08,
      size: Math.random() * 2.0 + 0.7,
      alpha: Math.random() * 0.52 + 0.25
    }));
    let ptrX = 0;
    let ptrY = 0;
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;
    let worldRaf = null;
    let worldW = window.innerWidth;
    let worldH = window.innerHeight;

    const resizeWorldCanvas = () => {
      worldW = window.innerWidth;
      worldH = window.innerHeight;
      cachedWorldWinW = worldW;
      cs3dWorldCanvas.width = Math.max(300, worldW);
      cs3dWorldCanvas.height = Math.max(300, worldH);
      if (wCtx) wCtx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resizeWorldCanvas();
    let worldResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(worldResizeTimer);
      worldResizeTimer = setTimeout(resizeWorldCanvas, 160);
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
      ptrX = (e.clientX / (worldW || 1) - 0.5) * 2;
      ptrY = (e.clientY / (worldH || 1) - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      if (document.hidden) return;
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(0.022, dy * 0.0005);
    }, { passive: true });

    let lastWorldTs = 0;
    const renderWorldSpace = (ts = 0) => {
      if (document.hidden || prefersReduced) {
        worldRaf = null;
        lastWorldTs = 0;
        return;
      }
      const elapsed = lastWorldTs ? (ts - lastWorldTs) : 16.667;
      if (lastWorldTs && elapsed < 15.5) {
        worldRaf = requestAnimationFrame(renderWorldSpace);
        return;
      }
      lastWorldTs = ts;
      const dt60 = Math.min(3, elapsed / 16.6667);

      const w = worldW;
      const h = worldH;
      wCtx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + ptrX * 38;
      const cy = h * 0.45 + ptrY * 28;
      const speed = (0.0026 + scrollBoost) * dt60;
      scrollBoost *= Math.pow(0.9, dt60);

      for (let i = 0; i < nodes.length; i++) {
        const s = nodes[i];
        s.z -= speed;
        if (s.z <= 0.04) {
          s.z = 1;
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
        }
        const px = cx + (s.x / s.z) * (w * 0.42);
        const py = cy + (s.y / s.z) * (h * 0.42);
        if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
        const r = Math.max(0.55, (1.15 - s.z) * s.size * 1.55);
        const a = Math.min(0.9, (1 - s.z) * s.alpha * 1.3);
        wCtx.fillStyle = `rgba(229, 192, 108, ${a.toFixed(2)})`;
        wCtx.beginPath();
        wCtx.arc(px, py, r, 0, Math.PI * 2);
        wCtx.fill();
      }
      worldRaf = requestAnimationFrame(renderWorldSpace);
    };

    if (!prefersReduced) {
      worldRaf = requestAnimationFrame(renderWorldSpace);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !worldRaf) {
          lastWorldTs = 0;
          worldRaf = requestAnimationFrame(renderWorldSpace);
        }
      });
    }
  } else {
    let winResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(winResizeTimer);
      winResizeTimer = setTimeout(() => { cachedWorldWinW = window.innerWidth; }, 160);
    }, { passive: true });
  }

  // Universal 3D Card Pointer Tilt & Dynamic Specular Light Tracking (rAF-batched)
  const tiltNodes = document.querySelectorAll('[data-tilt-3d]');
  if (tiltNodes.length > 0 && !prefersReduced) {
    tiltNodes.forEach((el) => {
      const isTeamCard = el.classList.contains('cs3d-tm-card');
      let tiltPending = false;
      let lastClientX = 0;
      let lastClientY = 0;

      el.addEventListener('mousemove', (e) => {
        if (cachedWorldWinW <= 900) return;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        if (tiltPending) return;
        tiltPending = true;
        requestAnimationFrame(() => {
          tiltPending = false;
          const rect = el.getBoundingClientRect();
          const px = lastClientX - rect.left;
          const py = lastClientY - rect.top;
          el.style.setProperty('--mx', `${px.toFixed(1)}px`);
          el.style.setProperty('--my', `${py.toFixed(1)}px`);

          const nx = (px / (rect.width || 1) - 0.5) * 2;
          const ny = (py / (rect.height || 1) - 0.5) * 2;
          if (isTeamCard) {
            el.style.transform = `translateZ(40px) scale(1.03) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 8.5).toFixed(2)}deg)`;
          } else {
            el.style.transform = `perspective(1400px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(nx * 5.5).toFixed(2)}deg) translateZ(10px)`;
          }
        });
      }, { passive: true });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // Dynamic Cursor Specular Glare for Instrument Cards (Voltmeter & Lifetime Recorder)
  document.querySelectorAll('.cs3d-voltmeter-card, .cs3d-lifetime-card').forEach((card) => {
    let glarePending = false;
    let gx = 0;
    let gy = 0;
    card.addEventListener('mousemove', (e) => {
      if (cachedWorldWinW <= 900) return;
      gx = e.clientX;
      gy = e.clientY;
      if (glarePending) return;
      glarePending = true;
      requestAnimationFrame(() => {
        glarePending = false;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(gx - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(gy - rect.top).toFixed(1)}px`);
      });
    }, { passive: true });
  });

  // 3D Scroll Entrance Reveal & Active HUD Nav Tracking
  const revealNodes = document.querySelectorAll('.cs3d-reveal-node');
  const hudNavChips = document.querySelectorAll('.cs3d-nav-chip');
  if (revealNodes.length > 0 && 'IntersectionObserver' in window && !prefersReduced) {
    revealNodes.forEach((node, idx) => {
      if (idx > 0) node.classList.add('is-pending-3d');
      else node.classList.add('is-in-3d');
    });

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending-3d');
          entry.target.classList.add('is-in-3d');
          const id = entry.target.getAttribute('id');
          if (id && hudNavChips.length > 0) {
            hudNavChips.forEach((chip) => {
              chip.classList.toggle('active', chip.getAttribute('href') === `#${id}`);
            });
          }
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -4% 0px' });

    revealNodes.forEach((n) => revealObserver.observe(n));

    hudNavChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const target = document.querySelector(chip.getAttribute('href'));
        if (target) {
          target.classList.remove('is-pending-3d');
          target.classList.add('is-in-3d');
        }
      });
    });
  }

  /* ---------------------------------------------------------
     16C. INTERACTIVE 3D PIEZOELECTRIC HARVESTER, VOLTMETER & LIFETIME RECORDER
     --------------------------------------------------------- */
  const rigViewport = document.getElementById('cs3dRigViewport');
  const rigModel = document.getElementById('cs3dHarvesterRig');
  const rigStepPlate = document.getElementById('rigStepPlate');
  const cs3dPulseBtn = document.getElementById('cs3dPulseBtn');
  const cs3dResetRigBtn = document.getElementById('cs3dResetRigBtn');
  const cs3dRigOsc = document.getElementById('cs3dRigOscCanvas');
  const cs3dHeroVolt = document.getElementById('cs3dHeroVolt');
  const cs3dHeroLifetime = document.getElementById('cs3dHeroLifetime');
  const rigBatteryFill = document.getElementById('rigBatteryFill');
  const rigBatteryPct = document.getElementById('rigBatteryPct');
  const rigVoltPopups = document.getElementById('rigVoltPopups');
  const rigBulbStation = document.getElementById('rigBulbStation');
  const bulb5wStatusPill = document.getElementById('bulb5wStatusPill');
  const bulb5wStatusText = document.getElementById('bulb5wStatusText');
  const rigLcdLine1 = document.getElementById('rigLcdLine1');
  const rigLcdLine2 = document.getElementById('rigLcdLine2');

  const cs3dVoltmeter = document.getElementById('cs3dVoltmeter');
  const cs3dLifetimeRecorder = document.getElementById('cs3dLifetimeRecorder');
  const voltmeterNeedleGroup = document.getElementById('voltmeterNeedleGroup');
  const voltmeterArcFill = document.getElementById('voltmeterArcFill');
  const voltLiveDigital = document.getElementById('voltLiveDigital');
  const lifetimeTotalMv = document.getElementById('lifetimeTotalMv');
  const lifetimeStepCount = document.getElementById('lifetimeStepCount');
  const lifetimeTotalVolts = document.getElementById('lifetimeTotalVolts');
  const lifetimeStepLog = document.getElementById('lifetimeStepLog');
  const cs3dResetLogBtn = document.getElementById('cs3dResetLogBtn');

  if (rigViewport && rigModel) {
    const STORAGE_KEY = 'soumic_piezo_lifetime_v1';
    const STEP_MV = 0.1; // 0.1 mV generated per footstep
    const GAUGE_MAX_MV = 0.12;
    const ARC_TOTAL_LEN = 226;

    const BASE_ROT_X = 48;
    const BASE_ROT_Z = -14;
    let rigRotX = BASE_ROT_X;
    let rigRotZ = BASE_ROT_Z;
    let rigVelX = 0;
    let rigVelZ = 0;
    let draggingRig = false;
    let hasUserOrbited = false;
    let rigStartX = 0;
    let rigStartY = 0;
    let rigLastX = 0;
    let rigLastY = 0;
    let rigMoved = 0;
    let rigTargetReset = false;
    let rigOscAmp = 0.2;
    let rigOscPhase = 0;
    let liveMeterMv = 0;
    let isRigVisible = true;
    let rigRaf = null;
    let spikeTimer = null;

    let totalSteps = 0;
    let stepHistory = [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Number.isInteger(parsed.totalSteps) && parsed.totalSteps >= 0) {
          totalSteps = parsed.totalSteps;
        }
        if (Array.isArray(parsed.history)) {
          stepHistory = parsed.history.slice(0, 40);
        }
      }
    } catch (_) {
      // Safe fallback when storage is unavailable
    }

    const persistLifetime = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          totalSteps,
          history: stepHistory.slice(0, 40)
        }));
      } catch (_) {}
    };

    const renderLifetimeState = () => {
      const totalMvStr = (totalSteps * STEP_MV).toFixed(1);
      const totalVoltsStr = (totalSteps * 0.0001).toFixed(4);
      const batteryLevel = Math.min(100, totalSteps * 5);

      if (lifetimeTotalMv) lifetimeTotalMv.textContent = `${totalMvStr} mV`;
      if (lifetimeStepCount) lifetimeStepCount.textContent = String(totalSteps);
      if (lifetimeTotalVolts) lifetimeTotalVolts.textContent = `${totalVoltsStr} V`;
      if (cs3dHeroLifetime) cs3dHeroLifetime.textContent = `${totalMvStr} mV`;
      if (rigBatteryFill) rigBatteryFill.style.width = `${batteryLevel}%`;
      if (rigBatteryPct) rigBatteryPct.textContent = `${batteryLevel}%`;
      if (rigLcdLine1) rigLcdLine1.textContent = `STEPS: ${String(totalSteps).padStart(3, '0')}`;
      if (rigLcdLine2) rigLcdLine2.textContent = `TOT: ${totalMvStr}mV`;

      if (lifetimeStepLog) {
        lifetimeStepLog.innerHTML = '';
        if (stepHistory.length === 0) {
          const emptyLi = document.createElement('li');
          emptyLi.className = 'lt-log-empty';
          emptyLi.textContent = 'Step on the 3D pad to record +0.1 mV';
          lifetimeStepLog.appendChild(emptyLi);
        } else {
          stepHistory.forEach((entry) => {
            const li = document.createElement('li');
            li.className = 'lt-log-item';
            li.innerHTML = `<span>#${String(entry.step).padStart(3, '0')} &bull; ${entry.time}</span><span class="log-mv">+0.1 mV (Total ${entry.totalMv} mV)</span>`;
            lifetimeStepLog.appendChild(li);
          });
        }
      }
    };

    const updateVoltmeterDisplay = (mv) => {
      const clamped = Math.max(0, Math.min(GAUGE_MAX_MV, mv));
      const ratio = clamped / GAUGE_MAX_MV;
      const angle = -76 + ratio * 152;
      const dashOffset = ARC_TOTAL_LEN * (1 - ratio);

      if (voltmeterNeedleGroup) {
        voltmeterNeedleGroup.setAttribute('transform', `rotate(${angle.toFixed(1)} 90 90)`);
      }
      if (voltmeterArcFill) {
        voltmeterArcFill.style.strokeDashoffset = dashOffset.toFixed(1);
      }
      if (voltLiveDigital) {
        voltLiveDigital.textContent = `${clamped.toFixed(2)} mV`;
      }
    };

    const spawnVoltagePopup = () => {
      if (!rigVoltPopups) return;
      const badge = document.createElement('span');
      badge.className = 'rig-volt-float-badge';
      badge.textContent = '+0.1 mV ⚡';
      const offsetX = (Math.random() - 0.5) * 44;
      badge.style.left = `calc(50% + ${offsetX.toFixed(0)}px)`;
      badge.style.top = '34%';
      badge.style.transform = 'translateX(-50%)';
      rigVoltPopups.appendChild(badge);
      setTimeout(() => {
        badge.remove();
      }, 1050);
    };

    const rigOscCtx = cs3dRigOsc ? cs3dRigOsc.getContext('2d') : null;

    const fireRigImpulse = () => {
      totalSteps += 1;
      const nowTime = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const totalMvStr = (totalSteps * STEP_MV).toFixed(1);
      stepHistory.unshift({ step: totalSteps, time: nowTime, totalMv: totalMvStr });
      if (stepHistory.length > 40) stepHistory.pop();

      persistLifetime();
      renderLifetimeState();

      rigOscAmp = 1.0;
      liveMeterMv = 0.1;
      updateVoltmeterDisplay(liveMeterMv);
      spawnVoltagePopup();

      if (cs3dHeroVolt) cs3dHeroVolt.textContent = '+0.1 mV PULSE';
      if (cs3dVoltmeter) cs3dVoltmeter.classList.add('is-spiking');
      if (cs3dLifetimeRecorder) cs3dLifetimeRecorder.classList.add('is-spiking');

      rigModel.classList.remove('is-pulsing');
      void rigModel.offsetWidth;
      rigModel.classList.add('is-pulsing');
      if (rigStepPlate) rigStepPlate.classList.add('is-pressed');

      if (rigBulbStation) {
        rigBulbStation.classList.remove('is-blinking');
        void rigBulbStation.offsetWidth;
        rigBulbStation.classList.add('is-blinking');
      }
      if (bulb5wStatusPill) bulb5wStatusPill.classList.add('is-lit');
      if (bulb5wStatusText) bulb5wStatusText.textContent = '5W BULB: BLINK ⚡';
      if (rigLcdLine1) rigLcdLine1.textContent = `STEP #${totalSteps} +0.1mV`;

      clearTimeout(spikeTimer);
      spikeTimer = setTimeout(() => {
        if (rigStepPlate) rigStepPlate.classList.remove('is-pressed');
        rigModel.classList.remove('is-pulsing');
        if (rigBulbStation) rigBulbStation.classList.remove('is-blinking');
        if (bulb5wStatusPill) bulb5wStatusPill.classList.remove('is-lit');
        if (bulb5wStatusText) bulb5wStatusText.textContent = '5W BULB: READY';
        if (rigLcdLine1) rigLcdLine1.textContent = `STEPS: ${String(totalSteps).padStart(3, '0')}`;
        if (cs3dHeroVolt) cs3dHeroVolt.textContent = '0.1 mV';
        if (cs3dVoltmeter) cs3dVoltmeter.classList.remove('is-spiking');
        if (cs3dLifetimeRecorder) cs3dLifetimeRecorder.classList.remove('is-spiking');
      }, 780);
    };

    if (rigStepPlate) {
      rigStepPlate.addEventListener('click', (e) => {
        if (rigMoved > 10) return;
        e.stopPropagation();
        fireRigImpulse();
      });
    }

    if (cs3dPulseBtn) {
      cs3dPulseBtn.addEventListener('click', fireRigImpulse);
    }

    if (cs3dResetLogBtn) {
      cs3dResetLogBtn.addEventListener('click', () => {
        totalSteps = 0;
        stepHistory = [];
        liveMeterMv = 0;
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
        updateVoltmeterDisplay(0);
        renderLifetimeState();
      });
    }

    if (cs3dResetRigBtn) {
      cs3dResetRigBtn.addEventListener('click', () => {
        rigVelX = 0;
        rigVelZ = 0;
        hasUserOrbited = false;
        rigTargetReset = true;
      });
    }

    rigViewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      draggingRig = true;
      rigTargetReset = false;
      rigStartX = e.clientX;
      rigStartY = e.clientY;
      rigLastX = e.clientX;
      rigLastY = e.clientY;
      rigMoved = 0;
    });

    window.addEventListener('pointermove', (e) => {
      if (!draggingRig) return;
      const dx = e.clientX - rigLastX;
      const dy = e.clientY - rigLastY;
      rigMoved = Math.max(rigMoved, Math.hypot(e.clientX - rigStartX, e.clientY - rigStartY));
      if (rigMoved > 6) hasUserOrbited = true;
      rigLastX = e.clientX;
      rigLastY = e.clientY;
      rigRotZ += dx * 0.48;
      rigRotX = Math.max(16, Math.min(82, rigRotX - dy * 0.42));
      rigVelZ = dx * 0.28;
      rigVelX = -dy * 0.22;
    });

    const endRigDrag = () => {
      if (!draggingRig) return;
      draggingRig = false;
      setTimeout(() => { rigMoved = 0; }, 60);
    };
    window.addEventListener('pointerup', endRigDrag);
    window.addEventListener('pointercancel', endRigDrag);

    let rigVpW = rigViewport.clientWidth || 1000;
    let rigVpH = rigViewport.clientHeight || 415;
    const syncRigViewportMetrics = () => {
      rigVpW = rigViewport.clientWidth || rigVpW;
      rigVpH = rigViewport.clientHeight || rigVpH;
    };
    if ('ResizeObserver' in window) {
      new ResizeObserver(syncRigViewportMetrics).observe(rigViewport);
    }
    let rigResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(rigResizeTimer);
      rigResizeTimer = setTimeout(syncRigViewportMetrics, 150);
    }, { passive: true });

    let lastRigTs = 0;
    let lastRigOscTs = 0;
    let lastDisplayedMv = 0;
    const animateRig = (ts) => {
      if (!isRigVisible || document.hidden) {
        rigRaf = null;
        lastRigTs = 0;
        return;
      }

      const dtMs = lastRigTs ? (ts - lastRigTs) : 16.667;
      lastRigTs = ts;
      const dt60 = Math.min(3, dtMs / 16.6667);

      if (rigTargetReset) {
        const resetLerp = 1 - Math.pow(1 - 0.12, dt60);
        rigRotX += (BASE_ROT_X - rigRotX) * resetLerp;
        rigRotZ += (BASE_ROT_Z - rigRotZ) * resetLerp;
        if (Math.abs(BASE_ROT_X - rigRotX) < 0.2 && Math.abs(BASE_ROT_Z - rigRotZ) < 0.2) {
          rigRotX = BASE_ROT_X;
          rigRotZ = BASE_ROT_Z;
          rigTargetReset = false;
        }
      } else if (!draggingRig) {
        const damp = Math.pow(0.92, dt60);
        rigRotZ += rigVelZ * dt60;
        rigRotX = Math.max(16, Math.min(82, rigRotX + rigVelX * dt60));
        rigVelZ *= damp;
        rigVelX *= damp;
        if (!prefersReduced && !hasUserOrbited && Math.abs(rigVelZ) < 0.05) {
          const idleLerp = 1 - Math.pow(1 - 0.06, dt60);
          const targetIdleZ = BASE_ROT_Z + Math.sin(ts * 0.00055) * 10;
          const targetIdleX = BASE_ROT_X + Math.cos(ts * 0.00045) * 3.5;
          rigRotZ += (targetIdleZ - rigRotZ) * idleLerp;
          rigRotX += (targetIdleX - rigRotX) * idleLerp;
        }
      }

      const widthDenom = rigVpW < 760 ? 940 : 820;
      const rigScale = Math.min(1.06, Math.max(0.22, Math.min((rigVpW - 14) / widthDenom, (rigVpH - 12) / 375)));
      const floatY = prefersReduced ? 0 : Math.sin(ts * 0.0018) * 4;
      const s = rigScale.toFixed(3);
      rigModel.style.transform = `translateY(${floatY.toFixed(1)}px) scale3d(${s}, ${s}, ${s}) rotateX(${rigRotX.toFixed(2)}deg) rotateZ(${rigRotZ.toFixed(2)}deg)`;

      // Smoothly decay live voltmeter reading back toward zero after step pulse
      if (liveMeterMv > 0.0005) {
        liveMeterMv *= Math.pow(0.945, dt60);
        if (liveMeterMv < 0.001) liveMeterMv = 0;
        if (liveMeterMv === 0 || Math.abs(liveMeterMv - lastDisplayedMv) >= 0.0005) {
          lastDisplayedMv = liveMeterMv;
          updateVoltmeterDisplay(liveMeterMv);
        }
      }

      rigOscPhase += 0.18 * dt60;
      rigOscAmp += (0.16 - rigOscAmp) * (1 - Math.pow(1 - 0.045, dt60));
      if (rigOscCtx && cs3dRigOsc && (!lastRigOscTs || ts - lastRigOscTs >= 15.5)) {
        lastRigOscTs = ts;
        const w = cs3dRigOsc.width;
        const h = cs3dRigOsc.height;
        const midY = h * 0.52;

        rigOscCtx.clearRect(0, 0, w, h);
        rigOscCtx.strokeStyle = rigOscAmp > 0.45 ? '#FFF6D6' : '#D4AF37';
        rigOscCtx.lineWidth = 1.6;
        rigOscCtx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const norm = x / w;
          const env = Math.sin(norm * Math.PI);
          const wave = Math.sin(x * 0.12 - rigOscPhase) * Math.exp(-Math.abs(norm - 0.42) * 3.5);
          const y = midY - wave * rigOscAmp * env * (h * 0.44);
          if (x === 0) rigOscCtx.moveTo(x, y);
          else rigOscCtx.lineTo(x, y);
        }
        rigOscCtx.stroke();
      }

      rigRaf = requestAnimationFrame(animateRig);
    };

    const startRig = () => {
      if (!rigRaf && isRigVisible && !document.hidden) {
        lastRigTs = 0;
        rigRaf = requestAnimationFrame(animateRig);
      }
    };

    renderLifetimeState();
    updateVoltmeterDisplay(0);

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isRigVisible = entries.some((entry) => entry.isIntersecting);
        if (isRigVisible) startRig();
      }, { threshold: 0.05 });
      obs.observe(rigViewport);
    }
    document.addEventListener('visibilitychange', startRig);
    startRig();
  }

  /* ---------------------------------------------------------
     16D. STAGE 02 PROTOTYPE TAP-TO-FLIP & FULLSCREEN
     --------------------------------------------------------- */
  const cs3dProtoCard = document.getElementById('cs3dProtoCard');
  const cs3dProtoFlipBtn = document.getElementById('cs3dProtoFlipBtn');
  const cs3dProtoFlipText = document.getElementById('cs3dProtoFlipText');

  if (cs3dProtoCard) {
    const toggleProtoFlip = () => {
      const flipped = cs3dProtoCard.classList.toggle('is-flipped');
      if (cs3dProtoFlipBtn) cs3dProtoFlipBtn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      if (cs3dProtoFlipText) {
        cs3dProtoFlipText.textContent = flipped ? '3D FLIP TO PROTOTYPE' : '3D FLIP TO SCHEMATIC';
      }
    };

    cs3dProtoCard.addEventListener('click', toggleProtoFlip);
    cs3dProtoCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleProtoFlip();
      }
    });

    if (cs3dProtoFlipBtn) {
      cs3dProtoFlipBtn.addEventListener('click', toggleProtoFlip);
    }
  }

  /* ---------------------------------------------------------
     16E. STAGE 03: 3D ORBITAL COMPONENTS CAROUSEL & MODE SWITCH
     --------------------------------------------------------- */
  const compOrbitArena = document.getElementById('cs3dCompOrbitArena');
  const compViewport = document.getElementById('cs3dCompViewport');
  const compCarousel = document.getElementById('cs3dCompCarousel');
  const compGrid = document.getElementById('cs3dCompGrid');
  const orbitModeBtn = document.getElementById('cs3dOrbitModeBtn');
  const gridModeBtn = document.getElementById('cs3dGridModeBtn');
  const compNumEl = document.getElementById('cs3dCompNum');
  const compTitleEl = document.getElementById('cs3dCompTitle');
  const compDescEl = document.getElementById('cs3dCompDesc');

  if (compOrbitArena && compCarousel && compGrid) {
    const glyphList = ['⚡', '⏚', '⏦', '⊞', '🔋', '◈', '✦', '⑂'];
    const rawCards = Array.from(compGrid.querySelectorAll('.cs-comp-card'));
    const compData = rawCards.map((c, idx) => ({
      num: c.querySelector('span')?.textContent?.trim() || String(idx + 1).padStart(2, '0'),
      title: c.querySelector('h4')?.textContent?.trim() || '',
      desc: c.querySelector('p')?.textContent?.trim() || '',
      glyph: glyphList[idx % glyphList.length]
    }));

    const totalMods = compData.length;
    const stepAngle = (Math.PI * 2) / totalMods;
    let orbAngle = 0;
    let targetOrbAngle = null;
    let orbVel = 0;
    let activeModIdx = 0;
    let isDraggingOrb = false;
    let orbStartX = 0;
    let orbLastX = 0;
    let orbMoved = 0;
    let pressedModIdx = -1;
    let hoverOrb = false;
    let isArenaVisible = false;
    let orbRaf = null;
    let lastTs = 0;

    const orbNodes = compData.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cs3d-orb-mod';
      btn.dataset.modIdx = String(idx);
      btn.innerHTML = `
        <div class="cs3d-orb-head">
          <span class="cs3d-orb-num">MODULE ${item.num}</span>
          <span class="cs3d-orb-glyph">${item.glyph}</span>
        </div>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
      `;
      btn.addEventListener('click', (e) => {
        if (orbMoved > 12) return;
        e.stopPropagation();
        focusModule(idx);
      });
      compCarousel.appendChild(btn);
      return btn;
    });

    function updateCompTelemetry(idx) {
      const item = compData[idx];
      if (!item) return;
      if (compNumEl) compNumEl.textContent = `MODULE ${item.num}`;
      if (compTitleEl) compTitleEl.textContent = item.title;
      if (compDescEl) compDescEl.textContent = item.desc;
    }

    function focusModule(idx) {
      const desired = -idx * stepAngle;
      const diff = Math.atan2(Math.sin(desired - orbAngle), Math.cos(desired - orbAngle));
      targetOrbAngle = orbAngle + diff;
      orbVel = 0;
    }

    let compStageW = compOrbitArena.clientWidth || 960;
    let compCompact = window.innerWidth <= 900;
    let compResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(compResizeTimer);
      compResizeTimer = setTimeout(() => {
        compStageW = compOrbitArena.clientWidth || 960;
        compCompact = window.innerWidth <= 900;
      }, 150);
    }, { passive: true });

    const animateCompOrbit = (ts) => {
      if (!isArenaVisible || document.hidden || compOrbitArena.classList.contains('is-hidden')) {
        orbRaf = null;
        lastTs = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (targetOrbAngle !== null) {
        const d = targetOrbAngle - orbAngle;
        orbAngle += d * Math.min(1, dt * 8.5);
        if (Math.abs(d) < 0.002) {
          orbAngle = targetOrbAngle;
          targetOrbAngle = null;
        }
      } else if (!isDraggingOrb) {
        orbAngle += orbVel * dt;
        orbVel *= Math.pow(0.05, dt);
        if (Math.abs(orbVel) < 0.015 && !hoverOrb && !prefersReduced) {
          orbAngle -= 0.16 * dt;
        }
      }

      const stageW = compStageW;
      const isCompact = compCompact;
      const radiusX = isCompact ? Math.min(185, stageW * 0.34) : Math.min(395, stageW * 0.4);

      let bestFront = 0;
      let bestCos = -Infinity;

      for (let i = 0; i < totalMods; i++) {
        const theta = orbAngle + i * stepAngle;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const x = sinT * radiusX;
        const yArc = -cosT * (isCompact ? 16 : 26) + Math.sin(ts * 0.0017 + i * 0.8) * (isCompact ? 6 : 10);
        const rotY = sinT * -32;
        const scale = 0.64 + ((cosT + 1) * 0.5) * 0.4;

        const card = orbNodes[i];
        card.style.transform = `perspective(1300px) translate3d(${x.toFixed(1)}px, ${yArc.toFixed(1)}px, 0px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = Math.max(0.32, Math.min(1, (cosT + 1.2) / 1.85)).toFixed(2);
        card.style.zIndex = String(Math.round((cosT + 1) * 80) + 10);
        card.style.pointerEvents = cosT > -0.3 ? 'auto' : 'none';

        if (cosT > bestCos) {
          bestCos = cosT;
          bestFront = i;
        }
      }

      if (bestFront !== activeModIdx) {
        activeModIdx = bestFront;
        updateCompTelemetry(activeModIdx);
        orbNodes.forEach((n, idx) => n.classList.toggle('is-front', idx === activeModIdx));
      }

      orbRaf = requestAnimationFrame(animateCompOrbit);
    };

    const startCompOrbit = () => {
      if (!orbRaf && isArenaVisible && !document.hidden && !compOrbitArena.classList.contains('is-hidden')) {
        lastTs = 0;
        orbRaf = requestAnimationFrame(animateCompOrbit);
      }
    };

    if (compViewport) {
      compViewport.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDraggingOrb = true;
        hoverOrb = true;
        targetOrbAngle = null;
        orbStartX = e.clientX;
        orbLastX = e.clientX;
        orbMoved = 0;
        const hit = e.target.closest ? e.target.closest('.cs3d-orb-mod') : null;
        pressedModIdx = hit && hit.dataset.modIdx !== undefined ? Number(hit.dataset.modIdx) : -1;
      });

      window.addEventListener('pointermove', (e) => {
        if (!isDraggingOrb) return;
        orbMoved = Math.max(orbMoved, Math.abs(e.clientX - orbStartX));
        const dx = e.clientX - orbLastX;
        orbLastX = e.clientX;
        if (orbMoved > 6) {
          const sens = window.innerWidth <= 900 ? 0.0075 : 0.0052;
          orbAngle += dx * sens;
          orbVel = dx * sens * 15;
        }
      });

      const endOrbDrag = (e) => {
        if (!isDraggingOrb) return;
        isDraggingOrb = false;
        if (e && e.pointerType === 'touch') hoverOrb = false;
        if (orbMoved <= 12 && pressedModIdx >= 0) {
          focusModule(pressedModIdx);
        }
        pressedModIdx = -1;
        setTimeout(() => { orbMoved = 0; }, 70);
      };

      window.addEventListener('pointerup', endOrbDrag);
      window.addEventListener('pointercancel', endOrbDrag);
    }

    compOrbitArena.addEventListener('mouseenter', () => { hoverOrb = true; });
    compOrbitArena.addEventListener('mouseleave', () => { hoverOrb = false; });

    if (orbitModeBtn && gridModeBtn) {
      orbitModeBtn.addEventListener('click', () => {
        orbitModeBtn.classList.add('active');
        gridModeBtn.classList.remove('active');
        compOrbitArena.classList.remove('is-hidden');
        compGrid.classList.add('is-hidden');
        startCompOrbit();
      });

      gridModeBtn.addEventListener('click', () => {
        gridModeBtn.classList.add('active');
        orbitModeBtn.classList.remove('active');
        compOrbitArena.classList.add('is-hidden');
        compGrid.classList.remove('is-hidden');
      });
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isArenaVisible = entries.some((e) => e.isIntersecting);
        if (isArenaVisible) startCompOrbit();
      }, { threshold: 0.05 });
      obs.observe(compOrbitArena);
    } else {
      isArenaVisible = true;
      startCompOrbit();
    }
    document.addEventListener('visibilitychange', startCompOrbit);
    updateCompTelemetry(0);
    if (orbNodes[0]) orbNodes[0].classList.add('is-front');
  }

  /* ---------------------------------------------------------
     16F. STAGE 04: INTERACTIVE 3D ENERGY PIPELINE CONDUIT
     --------------------------------------------------------- */
  const cs3dFlowDiagram = document.getElementById('cs3dFlowDiagram');
  const cs3dPipelineStatus = document.getElementById('cs3dPipelineStatus');

  if (cs3dFlowDiagram) {
    const flowNodes = Array.from(cs3dFlowDiagram.querySelectorAll('.cs3d-flow-node'));
    const stageLabels = [
      'STAGE 01: FOOTSTEP KINETIC IMPACT',
      'STAGE 02: 40x PIEZO AC GENERATION (0.1 mV / STEP)',
      'STAGE 03: FULL-BRIDGE RECTIFICATION & FILTER',
      'STAGE 04: BOOST CONVERTER REGULATED (5.0V)',
      'STAGE 05: BATTERY RESERVOIR CHARGING',
      'STAGE 06: 5W BULB & LED ARRAY ILLUMINATED'
    ];
    let activePipeIdx = 0;
    let surgeTimer = null;

    const activatePipeStage = (idx) => {
      activePipeIdx = idx;
      flowNodes.forEach((n, i) => n.classList.toggle('is-lit', i === idx));
      if (cs3dPipelineStatus) {
        cs3dPipelineStatus.textContent = stageLabels[idx] || 'ACTIVE SURGE';
      }
    };

    const runSurgeFrom = (startIdx) => {
      clearInterval(surgeTimer);
      let idx = startIdx;
      activatePipeStage(idx);
      surgeTimer = setInterval(() => {
        idx += 1;
        if (idx >= flowNodes.length) {
          clearInterval(surgeTimer);
          return;
        }
        activatePipeStage(idx);
      }, 260);
    };

    flowNodes.forEach((node, i) => {
      node.addEventListener('click', () => runSurgeFrom(i));
    });

    if (!prefersReduced) {
      setInterval(() => {
        if (!document.hidden) {
          activePipeIdx = (activePipeIdx + 1) % flowNodes.length;
          activatePipeStage(activePipeIdx);
        }
      }, 1500);
    }
  }

  /* ---------------------------------------------------------
     16G. MAIN PORTFOLIO 3D PERSPECTIVE SCROLL-REVEAL ANIMATION
     --------------------------------------------------------- */
  const homeChapter = document.getElementById('home');
  const isInner3dPage = document.getElementById('cs3dWorldStage');

  if (homeChapter && !isInner3dPage && !prefersReduced && 'IntersectionObserver' in window) {
    const mainRevealSelectors = [
      '.archive-chapter:not(#home) > .section-heading-centered',
      '.about-3d-theater',
      '.archival-stats',
      '#gazetteWrapper',
      '#projects .case-file-dossier',
      '.reels-vault-stage',
      '#eng3dSpaceStage',
      '#bizcompSpaceStage',
      '#bizcompActiveTelemetry',
      '#parchmentScrollStage',
      '.clapper-production-stage',
      '.art-diary-stage',
      '.cinema-theatre-environment',
      '.contact-dossier-inner'
    ];

    const mainScrollTargets = [];
    mainRevealSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (!mainScrollTargets.includes(el)) mainScrollTargets.push(el);
      });
    });

    const settleNode = (el) => {
      el.classList.remove('is-pending-3d');
      el.classList.add('is-in-3d');
      setTimeout(() => {
        el.classList.add('is-settled-3d');
      }, 800);
    };

    mainScrollTargets.forEach((el) => {
      el.classList.add('main3d-scroll-node');
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.94) {
        el.classList.add('is-pending-3d');
      } else {
        el.classList.add('is-settled-3d');
      }
    });

    const mainObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          settleNode(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -4% 0px' });

    mainScrollTargets.forEach((el) => {
      if (el.classList.contains('is-pending-3d')) {
        mainObserver.observe(el);
      }
    });

    // Immediately settle target section's nodes when user jumps via nav links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const sec = document.querySelector(href);
        if (!sec) return;
        sec.querySelectorAll('.main3d-scroll-node.is-pending-3d').forEach(settleNode);
      });
    });
  }

  /* ---------------------------------------------------------
     16H. INTERACTIVE 3D DRAGGABLE CINEMA POPCORN BUCKET (GLOBAL)
     --------------------------------------------------------- */
  const initCinemaPopcorn3D = () => {
    let widget = document.getElementById('cinemaPopcornWidget');
    if (!widget) {
      widget = document.createElement('div');
      widget.id = 'cinemaPopcornWidget';
      widget.className = 'pc3d-widget';
      widget.setAttribute('aria-label', 'Interactive 3D Cinema Popcorn Bucket');
      document.body.appendChild(widget);
    }

    const MAX_KERNELS = 100;
    const STORAGE_KEY = 'sp_cinema_popcorn_v2';
    const KERNEL_SVG = `<svg viewBox="0 0 28 28" width="100%" height="100%" aria-hidden="true">
      <path d="M9 12 C5 10, 4 5, 9 4 C11 2, 16 2, 18 5 C23 5, 24 10, 21 13 C24 16, 22 22, 17 22 C14 25, 9 24, 8 20 C4 19, 4 14, 9 12 Z"
            fill="#FFF7DC" stroke="#B67C1A" stroke-width="1.3"/>
      <circle cx="11" cy="9" r="3.4" fill="#FFFDF7"/>
      <circle cx="17" cy="10" r="3.2" fill="#F4C752" opacity="0.88"/>
      <circle cx="13.5" cy="15.5" r="3.8" fill="#F7D36A" opacity="0.92"/>
      <circle cx="17.5" cy="17.5" r="2.6" fill="#FFFDF7"/>
      <path d="M10.5 13.5 Q14 11.5 17 14" stroke="#B97B16" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </svg>`;

    // Arranged bottom-to-top so eating removes peak kernels naturally first
    const KERNEL_LAYOUTS = [
      { kx: 8, ky: 11, kz: 16, kr: -18 },
      { kx: 44, ky: 11, kz: 15, kr: 22 },
      { kx: 26, ky: 12, kz: 8, kr: 8 },
      { kx: 12, ky: 7, kz: 20, kr: -12 },
      { kx: 40, ky: 7, kz: 19, kr: 16 },
      { kx: 26, ky: 8, kz: 22, kr: -6 },
      { kx: 16, ky: 2, kz: 14, kr: -24 },
      { kx: 38, ky: 3, kz: 14, kr: 28 },
      { kx: 26, ky: 1, kz: 18, kr: 10 },
      { kx: 18, ky: -3, kz: 16, kr: -15 },
      { kx: 34, ky: -2, kz: 17, kr: 20 },
      { kx: 26, ky: -6, kz: 20, kr: -4 }
    ];

    const BITE_WORDS = ['CRUNCH!', 'BUTTERY!', '+1 POP!', 'DELICIOUS!', 'SHOWTIME!', 'YUM!'];

    let remaining = MAX_KERNELS;
    let savedX = null;
    let savedY = null;

    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.remaining === 'number' && parsed.remaining >= 0 && parsed.remaining <= MAX_KERNELS) {
          remaining = parsed.remaining;
        }
        if (typeof parsed.x === 'number' && Number.isFinite(parsed.x)) savedX = parsed.x;
        if (typeof parsed.y === 'number' && Number.isFinite(parsed.y)) savedY = parsed.y;
      }
    } catch (_) {
      // Ignore storage access restrictions
    }

    widget.innerHTML = `
      <div class="pc3d-fx-layer" aria-hidden="true"></div>
      <div class="pc3d-scene" role="button" tabindex="0" title="Click to eat popcorn • Drag anywhere">
        <div class="pc3d-tub-wrap">
          <div class="pc3d-pivot">
            <div class="pc3d-floor-shadow"></div>
            <div class="pc3d-photo-stack">
              <div class="pc3d-depth-back">
                <img src="assets/popcorn-bucket-empty.png" class="pc3d-img" alt="" draggable="false" />
              </div>
              <div class="pc3d-layer-empty">
                <img src="assets/popcorn-bucket-empty.png" class="pc3d-img pc3d-img-main" alt="" draggable="false" />
              </div>
              <div class="pc3d-layer-full">
                <img src="assets/popcorn-bucket-full.png" class="pc3d-img pc3d-img-main" alt="Interactive 3D Cinema Popcorn Bucket" draggable="false" />
              </div>
            </div>
            <div class="pc3d-mound"></div>
          </div>
        </div>
      </div>
      <div class="pc3d-hud-pill">
        <span class="pc3d-count-num">100</span>
        <span class="pc3d-hud-label">EAT • DRAG</span>
      </div>
    `;

    const fxLayer = widget.querySelector('.pc3d-fx-layer');
    const scene = widget.querySelector('.pc3d-scene');
    const tubWrap = widget.querySelector('.pc3d-tub-wrap');
    const pivot = widget.querySelector('.pc3d-pivot');
    const fullLayer = widget.querySelector('.pc3d-layer-full');
    const mound = widget.querySelector('.pc3d-mound');
    const hudPill = widget.querySelector('.pc3d-hud-pill');
    const countNumEl = widget.querySelector('.pc3d-count-num');
    const hudLabelEl = widget.querySelector('.pc3d-hud-label');

    const initialPeakCount = remaining <= 0 ? 0 : Math.ceil((remaining / MAX_KERNELS) * KERNEL_LAYOUTS.length);
    const kernelEls = KERNEL_LAYOUTS.map((cfg, idx) => {
      const k = document.createElement('span');
      k.className = 'pc3d-kernel';
      k.style.setProperty('--kx', `${cfg.kx}px`);
      k.style.setProperty('--ky', `${cfg.ky}px`);
      k.style.setProperty('--kz', `${cfg.kz}px`);
      k.style.setProperty('--kr', `${cfg.kr}deg`);
      k.innerHTML = KERNEL_SVG;
      if (idx >= initialPeakCount) k.classList.add('is-eaten');
      mound.appendChild(k);
      return k;
    });

    const saveState = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ x: posX, y: posY, remaining }));
      } catch (_) {
        // Ignore quota errors
      }
    };

    const syncHud = () => {
      const visiblePeakCount = remaining <= 0 ? 0 : Math.ceil((remaining / MAX_KERNELS) * KERNEL_LAYOUTS.length);
      kernelEls.forEach((k, idx) => {
        k.classList.toggle('is-eaten', idx >= visiblePeakCount);
      });
      if (fullLayer) {
        if (remaining <= 0) {
          fullLayer.classList.add('is-empty-state');
          fullLayer.style.clipPath = 'inset(35% 0 0 0)';
        } else {
          fullLayer.classList.remove('is-empty-state');
          const topClip = ((MAX_KERNELS - remaining) / MAX_KERNELS) * 33;
          fullLayer.style.clipPath = `inset(${topClip.toFixed(1)}% 0 0 0)`;
        }
      }
      if (remaining > 0) {
        hudPill.classList.remove('is-empty');
        countNumEl.textContent = String(remaining);
        hudLabelEl.textContent = 'EAT • DRAG';
      } else {
        hudPill.classList.add('is-empty');
        countNumEl.textContent = '0';
        hudLabelEl.textContent = 'TAP TO REFILL';
      }
    };

    let posX = 0;
    let posY = 0;

    const clampWidgetPos = (rawX, rawY) => {
      const w = widget.offsetWidth || 112;
      const h = widget.offsetHeight || 138;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = vw <= 900 ? 10 : 18;
      const topPad = 72;
      return {
        x: Math.max(pad, Math.min(vw - w - pad, rawX)),
        y: Math.max(topPad, Math.min(vh - h - pad, rawY))
      };
    };

    const applyWidgetPosition = () => {
      widget.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
    };

    const initPlacement = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = widget.offsetWidth || 112;
      const h = widget.offsetHeight || 138;
      const pad = vw <= 900 ? 14 : 26;
      const fallbackX = vw - w - pad;
      const fallbackY = vh - h - pad;
      const clamped = clampWidgetPos(savedX !== null ? savedX : fallbackX, savedY !== null ? savedY : fallbackY);
      posX = clamped.x;
      posY = clamped.y;
      applyWidgetPosition();
      widget.classList.add('is-ready');
    };

    syncHud();
    requestAnimationFrame(initPlacement);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const clamped = clampWidgetPos(posX, posY);
        posX = clamped.x;
        posY = clamped.y;
        applyWidgetPosition();
      }, 150);
    }, { passive: true });

    const spawnFlyKernel = (delayMs = 0) => {
      if (prefersReduced || !fxLayer) return;
      const start = () => {
        if (fxLayer.childElementCount > 18) return;
        const pop = document.createElement('span');
        pop.className = 'pc3d-fly-pop';
        const dx = (Math.random() - 0.5) * 68;
        const rot = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 140);
        pop.style.setProperty('--dx', `${dx.toFixed(0)}px`);
        pop.style.setProperty('--rot', `${rot.toFixed(0)}deg`);
        pop.innerHTML = KERNEL_SVG;
        fxLayer.appendChild(pop);
        setTimeout(() => pop.remove(), 600);
      };
      if (delayMs > 0) setTimeout(start, delayMs);
      else start();
    };

    const spawnEatBurst = (labelText) => {
      if (prefersReduced || !fxLayer) return;
      spawnFlyKernel(0);

      for (let i = 0; i < 5; i++) {
        if (fxLayer.childElementCount > 24) break;
        const crumb = document.createElement('span');
        crumb.className = 'pc3d-crumb';
        const angle = (-Math.PI * 0.85) + (i / 4) * (Math.PI * 0.7) + (Math.random() - 0.5) * 0.25;
        const dist = 24 + Math.random() * 26;
        crumb.style.setProperty('--cx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        crumb.style.setProperty('--cy', `${(Math.sin(angle) * dist - 14).toFixed(1)}px`);
        fxLayer.appendChild(crumb);
        setTimeout(() => crumb.remove(), 520);
      }

      const toast = document.createElement('span');
      toast.className = 'pc3d-eat-toast';
      toast.textContent = labelText;
      fxLayer.appendChild(toast);
      setTimeout(() => toast.remove(), 700);
    };

    const triggerBucketHop = (className, durationMs) => {
      tubWrap.classList.remove('is-eating', 'is-refilling');
      void tubWrap.offsetWidth;
      tubWrap.classList.add(className);
      setTimeout(() => tubWrap.classList.remove(className), durationMs);
    };

    let wordIdx = 0;
    const handleConsumeOrRefill = () => {
      if (remaining > 0) {
        remaining -= 1;
        triggerBucketHop('is-eating', 360);
        const word = remaining === 0 ? 'BUCKET EMPTY!' : BITE_WORDS[wordIdx % BITE_WORDS.length];
        wordIdx += 1;
        spawnEatBurst(word);
      } else {
        remaining = MAX_KERNELS;
        kernelEls.forEach((el, idx) => {
          el.classList.remove('is-eaten', 'is-refill-pop');
          el.style.animationDelay = `${idx * 22}ms`;
        });
        void mound.offsetWidth;
        kernelEls.forEach((el) => {
          el.classList.add('is-refill-pop');
        });
        triggerBucketHop('is-refilling', 500);
        if (!prefersReduced) {
          spawnFlyKernel(0);
          spawnFlyKernel(70);
          spawnFlyKernel(140);
          const toast = document.createElement('span');
          toast.className = 'pc3d-eat-toast';
          toast.textContent = 'FRESH POP!';
          fxLayer.appendChild(toast);
          setTimeout(() => toast.remove(), 700);
        }
      }
      syncHud();
      saveState();
    };

    // Drag anywhere across viewport with reactive 3D tilt physics
    let isDragging = false;
    let dragMoved = 0;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let originX = 0;
    let originY = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let tiltVX = 0;
    let tiltVY = 0;
    let dragRafPending = false;
    let hoverRafPending = false;
    let hoverX = 0;
    let hoverY = 0;

    const flushDragFrame = () => {
      dragRafPending = false;
      applyWidgetPosition();
      if (!prefersReduced && isDragging) {
        const rotY = Math.max(-32, Math.min(8, -13 + tiltVX * 0.75));
        const rotX = Math.max(-24, Math.min(8, -9 - tiltVY * 0.55));
        const rotZ = Math.max(-14, Math.min(14, tiltVX * 0.45));
        pivot.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale3d(1.06, 1.06, 1.06)`;
      }
    };

    scene.addEventListener('mousemove', (e) => {
      if (isDragging || prefersReduced || window.innerWidth <= 900) return;
      hoverX = e.clientX;
      hoverY = e.clientY;
      if (hoverRafPending) return;
      hoverRafPending = true;
      requestAnimationFrame(() => {
        hoverRafPending = false;
        if (isDragging) return;
        const rect = scene.getBoundingClientRect();
        const nx = ((hoverX - rect.left) / (rect.width || 1) - 0.5) * 2;
        const ny = ((hoverY - rect.top) / (rect.height || 1) - 0.5) * 2;
        pivot.style.transform = `rotateX(${(-9 - ny * 11).toFixed(1)}deg) rotateY(${(-13 + nx * 16).toFixed(1)}deg) scale3d(1.04, 1.04, 1.04)`;
      });
    }, { passive: true });

    scene.addEventListener('mouseleave', () => {
      if (!isDragging) pivot.style.transform = '';
    });

    widget.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragMoved = 0;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      originX = posX;
      originY = posY;
      tiltVX = 0;
      tiltVY = 0;
      widget.classList.add('is-dragging');
      if (widget.setPointerCapture) {
        try { widget.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - pointerStartX;
      const dy = e.clientY - pointerStartY;
      dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));

      if (dragMoved > 5) {
        const clamped = clampWidgetPos(originX + dx, originY + dy);
        posX = clamped.x;
        posY = clamped.y;
        tiltVX = Math.max(-22, Math.min(22, e.clientX - lastClientX));
        tiltVY = Math.max(-22, Math.min(22, e.clientY - lastClientY));
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        if (!dragRafPending) {
          dragRafPending = true;
          requestAnimationFrame(flushDragFrame);
        }
      }
    }, { passive: true });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      widget.classList.remove('is-dragging');
      pivot.style.transform = '';
      if (dragMoved <= 6) {
        handleConsumeOrRefill();
      } else {
        saveState();
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    scene.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleConsumeOrRefill();
      }
    });
  };

  initCinemaPopcorn3D();

  /* =========================================================
     18. CONTACT 3D INTERACTIVE MAILBOX & SOCIAL NODES
     ========================================================= */
  const initContactMailbox3D = () => {
    const contactSection = document.getElementById('contact');
    const mbViewport = document.getElementById('mailboxViewport');
    const mbRig = document.getElementById('mailbox3dRig');
    const mbBody = document.getElementById('mailboxBody');
    const mbDoorBtn = document.getElementById('mailboxDoorBtn');
    const mbToggleBtn = document.getElementById('mailboxToggleDoorBtn');
    const mbFlagBtn = document.getElementById('mailboxFlagBtn');
    const mbCopyBtn = document.getElementById('mailboxCopyBtn');
    const mbForm = document.getElementById('mailboxComposeForm');
    const mbSubject = document.getElementById('mailboxSubjectInput');
    const mbMsg = document.getElementById('mailboxMsgInput');
    const mbStatus = document.getElementById('mailboxStatusNote');
    const presetChips = contactSection ? contactSection.querySelectorAll('.compose-chip') : [];
    const socialCards = contactSection ? contactSection.querySelectorAll('.social-3d-card') : [];

    if (!contactSection || !mbRig || !mbBody) return;

    let isOpen = false;
    let isSending = false;
    let mbYaw = -24;
    let mbPitch = -10;
    let targetYaw = -24;
    let targetPitch = -10;
    let draggingMb = false;
    let dragDist = 0;
    let startX = 0;
    let startY = 0;
    let startYaw = -24;
    let startPitch = -10;
    let prevMbTransform = '';
    let suppressMailboxClick = false;

    const applyMailboxRig = (scaleMobile = window.innerWidth <= 900) => {
      const nextT = scaleMobile
        ? `rotateX(${mbPitch.toFixed(1)}deg) rotateY(${mbYaw.toFixed(1)}deg) scale(0.88)`
        : `rotateX(${mbPitch.toFixed(1)}deg) rotateY(${mbYaw.toFixed(1)}deg)`;
      if (nextT !== prevMbTransform) {
        mbRig.style.transform = nextT;
        prevMbTransform = nextT;
      }
    };

    const syncDoorState = (open, statusText) => {
      isOpen = open;
      mbBody.classList.toggle('is-mailbox-open', isOpen);
      if (mbDoorBtn) mbDoorBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (mbToggleBtn) mbToggleBtn.textContent = isOpen ? 'CLOSE DOOR' : 'OPEN DOOR';
      if (isOpen && mbFlagBtn) mbFlagBtn.classList.add('is-flag-up');
      if (statusText && mbStatus) mbStatus.textContent = statusText;
    };

    if (mbDoorBtn) {
      mbDoorBtn.addEventListener('click', (e) => {
        if (suppressMailboxClick) {
          e.preventDefault();
          return;
        }
        syncDoorState(!isOpen, !isOpen
          ? 'Mailbox open — golden dispatch letter ejected.'
          : 'Mailbox sealed — tap to reopen or send a dispatch.');
      });
    }

    if (mbToggleBtn) {
      mbToggleBtn.addEventListener('click', () => {
        syncDoorState(!isOpen, !isOpen
          ? 'Mailbox open — golden dispatch letter ejected.'
          : 'Mailbox closed.');
      });
    }

    if (mbFlagBtn) {
      mbFlagBtn.addEventListener('click', (e) => {
        if (suppressMailboxClick) {
          e.preventDefault();
          return;
        }
        const up = mbFlagBtn.classList.toggle('is-flag-up');
        if (mbStatus) {
          mbStatus.textContent = up
            ? 'Signal flag raised — incoming message alert active.'
            : 'Signal flag lowered.';
        }
      });
    }

    if (mbViewport) {
      mbViewport.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        draggingMb = true;
        dragDist = 0;
        startX = e.clientX;
        startY = e.clientY;
        startYaw = mbYaw;
        startPitch = mbPitch;
        if (mbViewport.setPointerCapture) {
          try { mbViewport.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      mbViewport.addEventListener('pointermove', (e) => {
        if (!draggingMb) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        dragDist = Math.max(dragDist, Math.hypot(dx, dy));
        if (dragDist > 5) {
          mbYaw = Math.max(-62, Math.min(28, startYaw + dx * 0.35));
          mbPitch = Math.max(-28, Math.min(12, startPitch - dy * 0.25));
          targetYaw = mbYaw;
          targetPitch = mbPitch;
          applyMailboxRig();
        }
      }, { passive: true });

      const endMbDrag = () => {
        if (!draggingMb) return;
        if (dragDist > 6) {
          suppressMailboxClick = true;
          setTimeout(() => { suppressMailboxClick = false; }, 60);
        }
        draggingMb = false;
      };
      mbViewport.addEventListener('pointerup', endMbDrag);
      mbViewport.addEventListener('pointercancel', endMbDrag);

      // Gentle hover tilt on desktop when not dragging
      let mbHoverPending = false;
      let hx = 0;
      let hy = 0;
      mbViewport.addEventListener('mousemove', (e) => {
        if (draggingMb || !isFinePointer || window.innerWidth <= 900 || prefersReduced) return;
        hx = e.clientX;
        hy = e.clientY;
        if (mbHoverPending) return;
        mbHoverPending = true;
        requestAnimationFrame(() => {
          mbHoverPending = false;
          if (draggingMb) return;
          const r = mbViewport.getBoundingClientRect();
          const nx = ((hx - r.left) / (r.width || 1) - 0.5) * 2;
          const ny = ((hy - r.top) / (r.height || 1) - 0.5) * 2;
          mbYaw = Math.max(-50, Math.min(18, -24 + nx * 16));
          mbPitch = Math.max(-24, Math.min(8, -10 - ny * 10));
          applyMailboxRig(false);
        });
      }, { passive: true });

      mbViewport.addEventListener('mouseleave', () => {
        if (draggingMb || window.innerWidth <= 900) return;
        mbYaw = targetYaw;
        mbPitch = targetPitch;
        applyMailboxRig(false);
      });
    }

    presetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        presetChips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        if (mbSubject) mbSubject.value = chip.dataset.subject || 'Portfolio Inquiry';
        if (!isOpen) syncDoorState(true, 'Mailbox ready — write a note or click Drop & Send.');
      });
    });

    if (mbCopyBtn) {
      let copyTimer = null;
      mbCopyBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText('soumic44@gmail.com');
          }
          mbCopyBtn.textContent = 'COPIED ✓';
          if (mbStatus) mbStatus.textContent = 'Address soumic44@gmail.com copied to clipboard.';
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => {
            mbCopyBtn.textContent = 'COPY';
          }, 2000);
        } catch (_) {
          if (mbStatus) mbStatus.textContent = 'Direct email: soumic44@gmail.com';
        }
      });
    }

    if (mbForm) {
      mbForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (isSending) return;
        isSending = true;

        const subj = (mbSubject && mbSubject.value.trim()) || 'Portfolio Inquiry';
        const msg = (mbMsg && mbMsg.value.trim()) || 'Hi Soumic, reaching out from your interactive portfolio.';

        if (!isOpen) syncDoorState(true);
        if (mbStatus) mbStatus.textContent = 'Dropping mail into 3D vault...';

        setTimeout(() => {
          mbBody.classList.add('is-mail-sending');
        }, 140);

        setTimeout(() => {
          syncDoorState(false, 'Mail sealed & signal raised — launching mail client.');
          mbBody.classList.remove('is-mail-sending');
          if (mbFlagBtn) mbFlagBtn.classList.add('is-flag-up');
          isSending = false;
          window.location.href = `mailto:soumic44@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
        }, 560);
      });
    }

    // 3D Social icon card pointer tilt on desktop
    if (isFinePointer && !prefersReduced) {
      socialCards.forEach((card) => {
        let sPending = false;
        let sx = 0;
        let sy = 0;
        card.addEventListener('mousemove', (e) => {
          if (window.innerWidth <= 900) return;
          sx = e.clientX;
          sy = e.clientY;
          if (sPending) return;
          sPending = true;
          requestAnimationFrame(() => {
            sPending = false;
            const r = card.getBoundingClientRect();
            const rotY = (((sx - r.left) / (r.width || 1)) - 0.5) * 18;
            const rotX = -(((sy - r.top) / (r.height || 1)) - 0.5) * 14;
            card.style.transform = `translate3d(0, -5px, 24px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
          });
        }, { passive: true });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
  };

  initContactMailbox3D();
});
