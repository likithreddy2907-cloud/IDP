import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 240;

const getFrameUrl = (i: number) =>
  `/exploded-view/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

/* ─── DATA ─────────────────────────────────────────────────── */

const COMPONENTS = [
  { id: 'housing',  name: 'Structural Housing',    tag: 'Thermal Polymer Chassis',          top: '18%', left: '22%', align: 'right' as const },
  { id: 'chamber',  name: 'Thermal Chamber',        tag: 'SS-304 Dual-Wall · 500mL',         top: '30%', left: '76%', align: 'left'  as const },
  { id: 'esp32',    name: 'ESP32 Microcontroller',  tag: 'Dual-Core 240MHz · Wi-Fi + BT',   top: '44%', left: '20%', align: 'right' as const },
  { id: 'sensor',   name: 'DS18B20 Sensor',         tag: '±0.5°C Accuracy · 1-Wire',        top: '54%', left: '80%', align: 'left'  as const },
  { id: 'peltier',  name: 'Peltier Module',          tag: 'TEC1-12706 · 60W Thermal Engine', top: '64%', left: '18%', align: 'right' as const },
  { id: 'fan',      name: 'Cooling Fan',             tag: 'Brushless DC · 24dB Low-Noise',   top: '72%', left: '78%', align: 'left'  as const },
  { id: 'battery',  name: 'Li-Ion Battery Pack',    tag: '11.1V · 4400mAh · Smart BMS',    top: '84%', left: '28%', align: 'right' as const },
];

const TECH_DATA = [
  { frame: '030', tag: 'Processing',        name: 'ESP32 Microcontroller',    spec: 'Dual-core Xtensa LX6 @ 240MHz',      desc: 'The intelligent brain of Smart Lunch Box. Manages real-time thermal regulation, sensor data processing, and IoT connectivity simultaneously without compromise.' },
  { frame: '080', tag: 'Thermal Core',      name: 'Peltier Thermoelectric',   spec: 'TEC1-12706 · Up to 60W capacity',    desc: 'Solid-state heat pump using the Peltier effect—no refrigerants, no compressors. Pure, silent, precise thermal transfer in either heating or cooling direction.' },
  { frame: '120', tag: 'Precision Sensing', name: 'DS18B20 Sensor Array',     spec: '±0.5°C accuracy · Digital 1-Wire',   desc: 'High-precision digital temperature probes delivering continuous real-time thermal feedback across every critical system zone inside the enclosure.' },
  { frame: '155', tag: 'Active Cooling',    name: 'Fan + Heat Sink Assembly',  spec: 'Brushless DC fan · Anodized Al fins', desc: 'Nine-blade brushless fan paired with an anodized aluminum fin matrix to maximize heat transfer efficiency and maintain silent, consistent airflow.' },
  { frame: '185', tag: 'Power System',      name: 'Li-Ion Battery Pack',       spec: '11.1V · 4400mAh · Smart BMS',        desc: 'Intelligent battery management with thermal protection, balance charging, and adaptive power allocation—enabling up to 4 hours of autonomous operation.' },
  { frame: '210', tag: 'Connectivity',      name: 'Wireless IoT Stack',        spec: '802.11 b/g/n · Bluetooth 4.2 BLE',  desc: 'Dual-mode wireless connectivity enabling real-time telemetry, OTA updates, and seamless companion app pairing from anywhere in the world.' },
];

const AI_FEATURES = [
  { icon: '🧠', title: 'Temperature Profiles',   desc: 'AI learns your daily meal schedule and automatically preheats or pre-cools to your preferred temperature before mealtime—every single day.' },
  { icon: '📊', title: 'Real-Time Analytics',    desc: 'Live temperature charts, energy consumption metrics, and thermal efficiency data delivered directly to your phone in real time.' },
  { icon: '🔔', title: 'Smart Reminders',        desc: 'Intelligent notifications for meal times, optimal eating windows, food freshness alerts, hydration tracking, and battery warnings.' },
  { icon: '🗣', title: 'AI Voice Assistant',    desc: '"Is my food ready?" "Heat to 60°C." "How long does the battery last?" The AI responds instantly via voice or text commands.' },
  { icon: '☁️', title: 'Cloud Intelligence',     desc: 'Full telemetry syncs to the cloud for multi-device access, family sharing profiles, and AI-powered weekly food intelligence reports.' },
  { icon: '⚡', title: 'Adaptive Power Mode',   desc: 'Smart power algorithms dynamically balance thermal performance and battery efficiency based on your usage patterns and environment.' },
];

/* ─── COMPONENT ─────────────────────────────────────────────── */

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded]         = useState(false);
  const [navScrolled, setNavScrolled]   = useState(false);
  const [canvasPhase, setCanvasPhase]   = useState(0);
  const [activeCallout, setActiveCallout] = useState<string | null>(null);

  const canvasRef        = useRef<HTMLCanvasElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const imagesRef        = useRef<HTMLImageElement[]>([]);
  const lenisRef         = useRef<Lenis | null>(null);

  /* ── Draw a specific frame to canvas ─────────────────── */
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imagesRef.current[Math.max(0, Math.min(TOTAL_FRAMES - 1, index))];
    if (!img?.complete || !img.naturalWidth) return;

    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = '#030303';
    ctx.fillRect(0, 0, W, H);

    const scale = Math.min(W / img.naturalWidth, H / img.naturalHeight) * 0.85;
    const dw = img.naturalWidth  * scale;
    const dh = img.naturalHeight * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }, []);

  /* ── Preload all 240 frames ───────────────────────────── */
  useEffect(() => {
    let loaded = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src    = getFrameUrl(i);
      img.onload = img.onerror = () => {
        loaded++;
        setLoadProgress(Math.floor((loaded / TOTAL_FRAMES) * 100));
        if (loaded >= TOTAL_FRAMES) setTimeout(() => setIsLoaded(true), 600);
      };
      imgs.push(img);
    }
    imagesRef.current = imgs;
  }, []);

  /* ── Main effect: GSAP + Lenis ───────────────────────── */
  useEffect(() => {
    if (!isLoaded) return;

    const canvas  = canvasRef.current;
    const wrapper = canvasWrapperRef.current;
    if (!canvas || !wrapper) return;

    /* Canvas sizing */
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const setupCanvas = () => {
      canvas.width        = window.innerWidth  * dpr;
      canvas.height       = window.innerHeight * dpr;
      canvas.style.width  = '100%';
      canvas.style.height = '100%';
      drawFrame(0);
    };
    setupCanvas();
    window.addEventListener('resize', setupCanvas);

    /* Lenis smooth scroll */
    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lenis.on('scroll', (e: any) => setNavScrolled(e.scroll > 80));

    /* ── Hero entrance ──────────────────────────── */
    const heroTl = gsap.timeline({ delay: 0.1 });
    heroTl
      .from('.hero-badge',      { opacity: 0, y: 16, duration: 0.8, ease: 'power3.out' })
      .from('.hero-title-line', { opacity: 0, y: 90, duration: 1.1, stagger: 0.1, ease: 'power4.out' }, '-=0.4')
      .from('.hero-sub',        { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out' }, '-=0.55')
      .from('.hero-cta-group',  { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
      .from('.hero-stats',      { opacity: 0, y: 16, duration: 0.7, ease: 'power3.out' }, '-=0.35')
      .from('.scroll-hint',     { opacity: 0, duration: 0.8, ease: 'power2.out' },          '-=0.2');

    /* Floating product image */
    gsap.to('.hero-product-img', {
      y: -18, duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
    });

    /* Pulsing ambient glows */
    gsap.to('.hero-glow-orb--blue', {
      scale: 1.2, opacity: 0.55, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut',
    });
    gsap.to('.hero-glow-orb--cyan', {
      scale: 1.15, opacity: 0.5, duration: 4, delay: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
    });

    /* ── Canvas scroll-scrub ─────────────────────── */
    ScrollTrigger.create({
      trigger: wrapper,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        const p = self.progress;
        let fi: number;

        if (p < 0.62) {
          fi = Math.round((p / 0.62) * 239);
        } else if (p < 0.80) {
          fi = 239; // Hold fully exploded
        } else {
          fi = Math.round(239 * (1 - (p - 0.80) / 0.20));
        }

        drawFrame(fi);

        // Phase gates for overlay text
        if      (p < 0.08) setCanvasPhase(0);
        else if (p < 0.32) setCanvasPhase(1);
        else if (p < 0.76) setCanvasPhase(2);
        else if (p < 0.90) setCanvasPhase(3);
        else               setCanvasPhase(4);
      },
    });

    /* ── Section reveals ─────────────────────────── */
    gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 55, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    });

    gsap.from('.tech-card', {
      opacity: 0, y: 45, scale: 0.97, duration: 0.75, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: '.tech-cards-grid', start: 'top 80%' },
    });

    gsap.from('.ai-card', {
      opacity: 0, y: 30, duration: 0.7, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.ai-cards', start: 'top 82%' },
    });

    gsap.from('.thermal-feat', {
      opacity: 0, x: -20, duration: 0.6, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.thermal-section--hot .thermal-features', start: 'top 80%' },
    });

    gsap.from('.thermal-feat--cool', {
      opacity: 0, x: 20, duration: 0.6, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.thermal-section--cool .thermal-features', start: 'top 80%' },
    });

    return () => {
      lenis.destroy();
      ScrollTrigger.killAll();
      window.removeEventListener('resize', setupCanvas);
    };
  }, [isLoaded, drawFrame]);

  /* ── Mouse parallax for hero ─────────────────────────── */
  useEffect(() => {
    if (!isLoaded) return;
    let mx = 0, my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth  - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    let raf: number;
    const tick = () => {
      gsap.to('.hero-product-wrap', {
        rotateY: mx * 7, rotateX: -my * 7,
        duration: 0.9, ease: 'power2.out', overwrite: 'auto',
      });
      gsap.to('.hero-glow-orb--blue', {
        x: mx * 50, y: my * 30,
        duration: 1.4, ease: 'power2.out', overwrite: 'auto',
      });
      gsap.to('.hero-glow-orb--cyan', {
        x: -mx * 40, y: -my * 25,
        duration: 1.6, ease: 'power2.out', overwrite: 'auto',
      });
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMouse, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener('mousemove', onMouse); cancelAnimationFrame(raf); };
  }, [isLoaded]);

  /* ── Smooth-scroll helper ────────────────────────────── */
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el && lenisRef.current) lenisRef.current.scrollTo(el, { offset: -56 });
    else el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* ──────────────────────────── JSX ─────────────────────── */
  return (
    <div className="site" style={{ background: '#030303' }}>

      {/* ── PRELOADER ───────────────────────────────────── */}
      <div className={`preloader${isLoaded ? ' preloader--out' : ''}`}>
        <div className="pre-grid" />
        <div className="pre-content">
          <div className="pre-logo">SMART LUNCH BOX</div>
          <div className="pre-tagline">Initializing Engineering Sequence</div>
          <div className="pre-bar">
            <div className="pre-fill" style={{ width: `${loadProgress}%` }} />
          </div>
          <div className="pre-num">{String(loadProgress).padStart(3, '0')}<small>%</small></div>
        </div>
      </div>

      {/* ── NAVIGATION ──────────────────────────────────── */}
      <nav className={`nav${navScrolled ? ' nav--glass' : ''}`}>
        <button className="nav-logo" onClick={() => scrollTo('top')}>Smart Lunch Box</button>
        <div className="nav-center">
          {[
            { id: 'experience', label: 'Experience' },
            { id: 'technology', label: 'Technology' },
            { id: 'ai',         label: 'AI Features' },
            { id: 'app',        label: 'Mobile App' },
          ].map(({ id, label }) => (
            <button key={id} className="nav-link" onClick={() => scrollTo(id)}>{label}</button>
          ))}
        </div>
        <button className="nav-cta" onClick={() => scrollTo('order')}>Order Now</button>
      </nav>

      {/* ── HERO ────────────────────────────────────────── */}
      <section className="hero" id="top">
        <div className="hero-bg">
          <div className="hero-glow-orb hero-glow-orb--blue" />
          <div className="hero-glow-orb hero-glow-orb--cyan" />
          <div className="hero-noise" />
        </div>

        <div className="hero-layout">
          {/* Copy */}
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="badge-dot" />
              AI-Powered Smart Temperature Control
            </div>
            <h1 className="hero-title">
              <span className="hero-title-line">SMART</span>
              <span className="hero-title-line gradient-text">LUNCH</span>
              <span className="hero-title-line">BOX</span>
            </h1>
            <p className="hero-sub">
              Engineered for the future of food intelligence.<br />
              <em>Heat. Cool. Monitor. Anywhere.</em>
            </p>
            <div className="hero-cta-group">
              <button className="btn-primary" onClick={() => scrollTo('experience')}>
                <span>Explore Experience</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
              <button className="btn-ghost" onClick={() => scrollTo('technology')}>
                View Technology
              </button>
            </div>
            <div className="hero-stats">
              {[
                { num: '4hr',   label: 'Battery Life' },
                { num: '±0.5°', label: 'Precision'    },
                { num: '65°C',  label: 'Max Heat'     },
              ].map((s, i) => (
                <div key={s.label} style={{ display: 'contents' }}>
                  {i > 0 && <div className="hero-stats-div" />}
                  <div className="hero-stat">
                    <div className="hero-stat-num">{s.num}</div>
                    <div className="hero-stat-label">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product */}
          <div className="hero-product-wrap" style={{ perspective: '1200px' }}>
            <img
              className="hero-product-img"
              src="/exploded-view/ezgif-frame-001.jpg"
              alt="Smart Lunch Box"
              loading="eager"
              draggable={false}
            />
            <div className="hero-product-glow" />
          </div>
        </div>

        <div className="scroll-hint" onClick={() => scrollTo('experience')}>
          <span>Scroll to explore</span>
          <div className="scroll-hint-bar" />
        </div>
      </section>

      {/* ── CANVAS SCROLL SEQUENCE ───────────────────────── */}
      <div className="canvas-wrapper" ref={canvasWrapperRef} id="experience">
        <div className="canvas-sticky">
          <canvas ref={canvasRef} className="seq-canvas" />

          {/* Phase 0 — Intro (assembled) */}
          <div className={`cp cp-0 cp-center${canvasPhase === 0 ? ' cp--active' : ''}`}>
            <div className="cp-eye">Engineering Reveal</div>
            <h2 className="cp-h">One product.<br /><em>Ten precision systems.</em></h2>
            <p className="cp-p">Scroll down to disassemble the Smart Lunch Box layer by layer.</p>
            <div className="cp-scroll-arr">↓</div>
          </div>

          {/* Phase 1 — Separation begins */}
          <div className={`cp cp-1 cp-left${canvasPhase === 1 ? ' cp--active' : ''}`}>
            <div className="cp-eye">Structural Engineering</div>
            <h2 className="cp-h">Precision-crafted,<br /><em>layer by layer.</em></h2>
            <p className="cp-p">Dual-wall thermal chambers, structural housing, and advanced heat management architecture separate to reveal the intelligence within.</p>
          </div>

          {/* Phase 2 — Fully exploded + callouts */}
          <div className={`cp cp-2 cp-right${canvasPhase === 2 ? ' cp--active' : ''}`}>
            <div className="cp-eye">Full System Architecture</div>
            <h2 className="cp-h">Every component,<br /><em>precisely placed.</em></h2>
            <p className="cp-p">Ten advanced systems working in perfect harmony.<br />Hover any component to learn more.</p>
          </div>

          {/* Callout markers — shown only in phase 2 */}
          <div className={`callout-layer${canvasPhase === 2 ? ' callout-layer--visible' : ''}`}>
            {COMPONENTS.map((c) => (
              <div
                key={c.id}
                className={`callout${activeCallout === c.id ? ' callout--active' : ''}`}
                style={{ top: c.top, left: c.left }}
                onMouseEnter={() => setActiveCallout(c.id)}
                onMouseLeave={() => setActiveCallout(null)}
              >
                <div className="callout-ping" />
                <div className="callout-dot" />
                <div className={`callout-card callout-card--${c.align}`}>
                  <div className="callout-name">{c.name}</div>
                  <div className="callout-spec">{c.tag}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Phase 3 — Reassembly */}
          <div className={`cp cp-3 cp-center${canvasPhase === 3 ? ' cp--active' : ''}`}>
            <div className="cp-eye">System Integration</div>
            <h2 className="cp-h">Returning to form.</h2>
            <p className="cp-p">Every component glides back to its precise engineered position.</p>
          </div>

          {/* Phase 4 — Final assembled */}
          <div className={`cp cp-4 cp-center${canvasPhase === 4 ? ' cp--active' : ''}`}>
            <div className="cp-eye">Completely assembled</div>
            <h2 className="cp-h cp-h--large">
              Perfect temperature.<br /><em>Every moment.</em>
            </h2>
            <button
              className="btn-primary"
              style={{ pointerEvents: 'auto', marginTop: '8px' }}
              onClick={() => scrollTo('technology')}
            >
              <span>Explore Technology</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Phase progress indicator */}
          <div className="phase-dots">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`phase-dot${canvasPhase >= i ? ' phase-dot--active' : ''}`} />
            ))}
          </div>
        </div>
      </div>

      {/* ── HEATING ─────────────────────────────────────── */}
      <section className="thermal-section thermal-section--hot" id="heating">
        <div className="thermal-bg">
          <div className="thermal-orb thermal-orb--1" />
          <div className="thermal-orb thermal-orb--2" />
          <div className="thermal-orb thermal-orb--3" />
        </div>
        <div className="thermal-layout">
          <div className="thermal-copy reveal-up">
            <div className="thermal-eyebrow thermal-eyebrow--hot">Heating System</div>
            <h2 className="thermal-headline">Warmth on demand.</h2>
            <p className="thermal-body">
              The TEC1-12706 Peltier module reaches up to 65°C in under 3 minutes.
              Keep your meals warm, safe, and perfectly preserved through the entire day.
            </p>
            <div className="thermal-features">
              {[
                { icon: '🌡', h: 'Up to 65°C',    sub: 'Precision heating target temperature' },
                { icon: '⚡', h: '3-min warm-up', sub: 'Ultra-fast thermoelectric response'     },
                { icon: '🛡', h: 'Auto Safety',   sub: 'Overheat protection circuits built-in'  },
              ].map((f) => (
                <div key={f.h} className="thermal-feat">
                  <span className="tf-icon">{f.icon}</span>
                  <div>
                    <div className="tf-h">{f.h}</div>
                    <div className="tf-sub">{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="thermal-visual reveal-up">
            <div className="thermal-display thermal-display--hot">
              <img
                src="/exploded-view/ezgif-frame-001.jpg"
                alt="Smart Lunch Box Heating"
                className="thermal-img"
              />
              <div className="thermal-ring tr-1" />
              <div className="thermal-ring tr-2" />
              <div className="thermal-ring tr-3" />
              <div className="thermal-badge thermal-badge--hot">
                <div className="tb-num">65°</div>
                <div className="tb-unit">Celsius</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COOLING ─────────────────────────────────────── */}
      <section className="thermal-section thermal-section--cool" id="cooling">
        <div className="thermal-bg">
          <div className="thermal-orb thermal-orb--cool-1" />
          <div className="thermal-orb thermal-orb--cool-2" />
          <div className="thermal-orb thermal-orb--cool-3" />
        </div>
        <div className="thermal-layout thermal-layout--rev">
          <div className="thermal-visual reveal-up">
            <div className="thermal-display thermal-display--cool">
              <img
                src="/exploded-view/ezgif-frame-001.jpg"
                alt="Smart Lunch Box Cooling"
                className="thermal-img"
              />
              <div className="thermal-ring cool-ring tr-1" />
              <div className="thermal-ring cool-ring tr-2" />
              <div className="thermal-ring cool-ring tr-3" />
              <div className="thermal-badge thermal-badge--cool">
                <div className="tb-num">4°</div>
                <div className="tb-unit">Celsius</div>
              </div>
            </div>
          </div>
          <div className="thermal-copy reveal-up">
            <div className="thermal-eyebrow thermal-eyebrow--cool">Cooling System</div>
            <h2 className="thermal-headline">Refreshing precision.</h2>
            <p className="thermal-body">
              Active thermoelectric cooling drives temperatures down to 4°C.
              Combined with the brushless fan and aluminum heat sink, your cold food stays cold wherever you go.
            </p>
            <div className="thermal-features">
              {[
                { icon: '❄', h: 'Down to 4°C',  sub: 'Active thermoelectric cooling system' },
                { icon: '💨', h: 'Active Airflow', sub: 'Brushless DC fan + aluminum heat sink' },
                { icon: '🍱', h: 'Food Safe',     sub: 'WHO-compliant cold chain standards met' },
              ].map((f) => (
                <div key={f.h} className="thermal-feat thermal-feat--cool">
                  <span className="tf-icon">{f.icon}</span>
                  <div>
                    <div className="tf-h">{f.h}</div>
                    <div className="tf-sub">{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TECHNOLOGY ──────────────────────────────────── */}
      <section className="tech-section" id="technology">
        <div className="section-header reveal-up">
          <div className="sec-eye">Hardware Architecture</div>
          <h2 className="sec-h">Inside the intelligence.</h2>
          <p className="sec-p">
            Six precision-engineered systems working in perfect harmony to deliver
            the world's most advanced portable food temperature management.
          </p>
        </div>
        <div className="tech-cards-grid">
          {TECH_DATA.map((card) => (
            <div key={card.name} className="tech-card">
              <div className="tc-img-wrap">
                <img
                  src={`/exploded-view/ezgif-frame-${card.frame}.jpg`}
                  alt={card.name}
                  className="tc-img"
                  loading="lazy"
                />
                <div className="tc-img-fade" />
              </div>
              <div className="tc-body">
                <span className="tc-tag">{card.tag}</span>
                <h3 className="tc-name">{card.name}</h3>
                <div className="tc-spec">{card.spec}</div>
                <p className="tc-desc">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI FEATURES ─────────────────────────────────── */}
      <section className="ai-section" id="ai">
        <div className="section-header reveal-up">
          <div className="sec-eye">AI Intelligence</div>
          <h2 className="sec-h">Smart <em>by design.</em></h2>
          <p className="sec-p">
            An embedded AI system that learns your patterns, optimizes thermal performance,
            and keeps you connected to your food intelligence at all times.
          </p>
        </div>
        <div className="ai-cards">
          {AI_FEATURES.map((f) => (
            <div key={f.title} className="ai-card">
              <div className="ai-icon">{f.icon}</div>
              <h3 className="ai-title">{f.title}</h3>
              <p className="ai-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── MOBILE APP ──────────────────────────────────── */}
      <section className="app-section" id="app">
        <div className="app-layout">
          <div className="app-copy reveal-up">
            <div className="sec-eye">Companion App</div>
            <h2 className="sec-h">Total control,<br /><em>anywhere.</em></h2>
            <p className="sec-p">
              Monitor, control, and optimize your Smart Lunch Box from your smartphone.
              Real-time telemetry, AI features, and complete food intelligence at your fingertips.
            </p>
            <ul className="app-feat-list">
              {[
                'Live temperature monitoring & charts',
                'Remote heating & cooling control',
                'AI-powered meal scheduling',
                'Battery status & power management',
                'Food freshness & safety tracking',
                'Smart alerts & smart reminders',
              ].map((f) => (
                <li key={f} className="app-feat">
                  <svg viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2.5" className="feat-check">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Phone mockup */}
          <div className="phone-wrap reveal-up">
            <div className="phone">
              <div className="phone-frame">
                <div className="phone-notch" />
                <div className="phone-screen">
                  <div className="app-ui">
                    <div className="aui-header">
                      <span className="aui-title">Smart Lunch Box</span>
                      <span className="aui-conn">● Live</span>
                    </div>
                    <div className="aui-ring">
                      <div className="aui-temp-big">42°C</div>
                      <div className="aui-temp-sub">Current Temperature</div>
                    </div>
                    <div className="aui-btns">
                      <button className="aui-btn aui-btn--heat">🌡 Heat</button>
                      <button className="aui-btn aui-btn--cool">❄ Cool</button>
                    </div>
                    <div className="aui-stats">
                      {[
                        { l: 'Battery', v: '78%'  },
                        { l: 'Target',  v: '60°C' },
                        { l: 'ETA',     v: '4 min'},
                      ].map((s) => (
                        <div key={s.l} className="aui-stat">
                          <div className="auis-label">{s.l}</div>
                          <div className="auis-val">{s.v}</div>
                        </div>
                      ))}
                    </div>
                    <div className="aui-notif">
                      <span>🔔</span>
                      <span>Your lunch is ready to eat!</span>
                    </div>
                  </div>
                </div>
                <div className="phone-home" />
              </div>
            </div>
            <div className="phone-glow" />
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="cta-section" id="order">
        <div className="cta-bg">
          <div className="cta-orb cta-orb--1" />
          <div className="cta-orb cta-orb--2" />
        </div>
        <div className="cta-inner reveal-up">
          <div className="sec-eye">Ready to experience it?</div>
          <h2 className="cta-h">
            The future of food<br /><em>intelligence is here.</em>
          </h2>
          <p className="cta-p">
            Join thousands of early adopters experiencing intelligent temperature control every day.
          </p>
          <div className="cta-btns">
            <button className="btn-primary btn-primary--xl" onClick={() => alert('Coming soon! 🚀')}>
              <span>Order Smart Lunch Box</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            <button className="btn-ghost" onClick={() => scrollTo('experience')}>
              Watch the Reveal
            </button>
          </div>
          <div className="cta-trust">
            <span>Free Shipping</span>
            <span className="cta-dot">·</span>
            <span>1-Year Warranty</span>
            <span className="cta-dot">·</span>
            <span>30-Day Returns</span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-left">
            <div className="footer-logo">Smart Lunch Box</div>
            <div className="footer-tagline">Engineered for intelligent living.</div>
          </div>
          <div className="footer-right">
            <div className="footer-copy">© 2026 Smart Utensils Inc. All rights reserved.</div>
          </div>
        </div>
      </footer>

    </div>
  );
}
