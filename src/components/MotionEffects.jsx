import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '../context/RouterContext';

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      setProgress(total > 0 ? Math.min(100, (h.scrollTop / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-[#1B4F8A] via-[#2E78C7] to-[#D97706] transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function Reveal({ children, delay = 0, className = '', y = 24 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.01, rootMargin: '160px 0px 160px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : `translateY(${y}px)`,
        transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export function AnimatedCounter({ value, className = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const match = String(value).match(/^([^\d]*)(\d+(?:\s+\d+)*)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }
    const prefix = match[1];
    const target = parseInt(match[2].replace(/\s+/g, ''), 10);
    const suffix = match[3];
    const duration = 900;
    const startTime = performance.now();

    let rafId;
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * target);
      setDisplay(`${prefix}${current.toLocaleString('fr-FR')}${suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [started, value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

export function SpotlightCard({ children, className = '', spotlightColor = 'rgba(46, 120, 199, 0.14)' }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function PageHero({
  badge,
  title,
  highlight,
  subtitle,
  breadcrumb,
  bgImage = '/img/hero-sbs-construction.jpg',
  backgroundImages = null,
  stats = [],
}) {
  const heroRef = useRef(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setEntered(false);
    const t = setTimeout(() => setEntered(true), 40);
    return () => clearTimeout(t);
  }, [title, breadcrumb]);

  const onMove = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -18, y: ny * -12 });
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={onMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative overflow-hidden bg-[#061020] text-white pt-20 pb-20 sm:pt-28 sm:pb-24 min-h-[430px] flex items-center"
    >
      {/* Fond HD avec Ken Burns + Parallaxe 3D fluide */}
      <div
        className="absolute -inset-6 transition-transform duration-500 ease-out will-change-transform"
        style={{ transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}
      >
        {backgroundImages?.length ? (
          <div className="absolute inset-0 ml-auto grid h-full w-full grid-cols-3 grid-rows-2 gap-1.5 p-1.5 opacity-85 sm:w-[88%] lg:w-[78%]">
            {backgroundImages.map((member) => (
              <div key={member.id} className="overflow-hidden rounded-xl bg-[#0A192F]">
                <img
                  src={member.image}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover object-[center_20%] brightness-75 animate-ken-burns"
                />
              </div>
            ))}
          </div>
        ) : (
          <img
            src={bgImage}
            alt={breadcrumb || title}
            className="w-full h-full object-cover object-center opacity-85 animate-ken-burns"
          />
        )}
      </div>

      {/* Superpositions architecturales & halos lumineux */}
      <div className={`absolute inset-0 bg-gradient-to-r ${
        backgroundImages?.length
          ? 'from-[#061020]/95 via-[#0A192F]/75 to-[#0A192F]/45'
          : 'from-[#061020]/95 via-[#0A192F]/78 to-[#0A192F]/25'
      }`} />
      <div className="absolute inset-0 bg-blueprint-grid opacity-35 pointer-events-none" />
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.55), transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 left-1/3 w-80 h-80 rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.5), transparent 70%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#061020]/80 to-transparent pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-[2px] animate-arch-scan pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 5%, rgba(56,189,248,0.65) 35%, rgba(251,191,36,0.7) 65%, transparent 95%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <nav
              className="flex items-center gap-2 text-xs text-sky-200/90 mb-5 transition-all duration-500"
              style={{
                opacity: entered ? 1 : 0,
                transform: entered ? 'none' : 'translateY(10px)',
              }}
            >
              <Link to="/" className="hover:text-white transition-colors">
                Accueil
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-sky-300/80" />
              <span className="text-amber-300 font-semibold">{breadcrumb}</span>
            </nav>

            <div className="max-w-2xl space-y-4">
              {badge && (
                <div
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0A192F]/75 border border-sky-300/30 text-sky-100 text-xs font-semibold backdrop-blur-md shadow-lg transition-all duration-600 delay-75"
                  style={{
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'none' : 'translateY(14px)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute" />
                  <span className="w-2 h-2 rounded-full bg-amber-400 relative" />
                  {badge}
                </div>
              )}
              <h1
                className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight leading-[1.14] drop-shadow-md transition-all duration-700 delay-100"
                style={{
                  opacity: entered ? 1 : 0,
                  transform: entered ? 'none' : 'translateY(18px)',
                }}
              >
                {title}{' '}
                {highlight && (
                  <span className="animated-gradient-text-sbs bg-clip-text text-transparent">
                    {highlight}
                  </span>
                )}
              </h1>
              {subtitle && (
                <p
                  className="text-sm sm:text-base text-slate-100/95 leading-relaxed max-w-xl drop-shadow-sm transition-all duration-700 delay-150"
                  style={{
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'none' : 'translateY(18px)',
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {Array.isArray(stats) && stats.length > 0 && (
            <div
              className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 transition-all duration-700 delay-200 min-w-0"
              style={{
                opacity: entered ? 1 : 0,
                transform: entered ? 'none' : 'translateY(22px)',
              }}
            >
              {stats.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 px-4 py-3 flex items-center justify-between sm:flex-col-reverse sm:items-start sm:justify-center lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-1 lg:gap-3 shadow-lg transition-all min-w-0 overflow-hidden"
                >
                  <span className="text-xs text-sky-100/90 font-medium leading-snug break-words min-w-0">
                    {st.label}
                  </span>
                  <span className="text-base sm:text-lg lg:text-xl font-black text-amber-300 shrink-0 sm:shrink lg:shrink-0 tabular-nums leading-tight break-words max-w-full text-right sm:text-left lg:text-right">
                    {st.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
