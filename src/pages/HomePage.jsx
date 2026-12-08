import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Building2,
  Hammer,
  Wrench,
  ShieldCheck,
  Droplets,
  Waves,
  Zap,
  Pipette,
  Handshake,
  Calculator,
  Phone,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Award,
  Layers,
  HardHat,
  Network,
  Globe,
  Pause,
  Play,
} from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useSbsData } from '../context/SbsDataContext';
import { Reveal, AnimatedCounter, SpotlightCard } from '../components/MotionEffects';
// Les 8 domaines officiels de SB-S GROUP défilant un à un dans le titre Hero (Sentence case)
const HERO_ROTATING_DOMAINS = [
  'Bâtiment',
  'Travaux publics',
  'Constructions métalliques',
  'Ouvrages d’art',
  'Hydraulique',
  'Assainissement',
  'Énergie',
  'Plomberie',
];

const DOMAIN_ICONS = {
  batiment: Building2,
  'travaux-publics': Hammer,
  'constructions-metalliques': Wrench,
  'ouvrages-art': ShieldCheck,
  hydraulique: Waves,
  assainissement: Droplets,
  energie: Zap,
  plomberie: Pipette,
};

const STAT_ICONS = [Award, Layers, HardHat, Network, Globe];

export default function HomePage() {
  const {
    company: SBS_COMPANY,
    keyFigures: SBS_KEY_FIGURES,
    domains: SBS_DOMAINS,
    partners: SBS_PARTNERS,
  } = useSbsData();
  // Défilement fluide des 8 domaines dans le titre Hero (style SERMA BTP)
  const [wordIdx, setWordIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  // Carrousel interactif 1 par 1 des 8 domaines
  const [activeDomainIdx, setActiveDomainIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setWordIdx((i) => (i + 1) % HERO_ROTATING_DOMAINS.length);
        setFade(true);
      }, 340);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveDomainIdx((prev) => (prev + 1) % SBS_DOMAINS.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [paused]);

  const handleHeroMouseMove = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -16, y: ny * -10 });
  };

  const currentDomain = SBS_DOMAINS[activeDomainIdx];
  const CurrentDomainIcon = DOMAIN_ICONS[currentDomain.id] || Building2;

  const goPrev = () =>
    setActiveDomainIdx((prev) => (prev - 1 + SBS_DOMAINS.length) % SBS_DOMAINS.length);
  const goNext = () => setActiveDomainIdx((prev) => (prev + 1) % SBS_DOMAINS.length);

  return (
    <div className="bg-white">
      {/* HERO ARCHITECTURAL PLEIN ÉCRAN · PARALLAXE 3D & 8 DOMAINES QUI DÉFILENT UN À UN */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative min-h-[88vh] flex items-center overflow-hidden bg-[#061020] text-white"
      >
        <div
          className="absolute -inset-6 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: "url('/img/hero-sbs-construction.jpg?v=2')",
            transform: loaded
              ? `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`
              : 'translate3d(0, 0, 0) scale(1.1)',
            transition: 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061020]/92 via-[#0A192F]/60 to-[#0A192F]/12" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#061020]/70 to-transparent pointer-events-none" />

        {/* Faisceau lumineux architectural subtil */}
        <div
          className="absolute inset-x-0 top-0 h-[2px] animate-arch-scan pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent 5%, rgba(56,189,248,0.55) 35%, rgba(251,191,36,0.6) 65%, transparent 95%)',
            boxShadow: '0 0 22px rgba(56,189,248,0.35)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 w-full">
          <div
            className="max-w-3xl space-y-7"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 0.85s ease, transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0A192F]/75 border border-white/25 backdrop-blur-md text-xs font-semibold text-sky-100 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              SB-S GROUP · Stein Bauer Sénégal Group · Depuis {SBS_COMPANY.foundedYear}
            </div>

            {/* Titre principal grand, aéré et en casse phrase (1re lettre majuscule, reste minuscule) */}
            <h1 className="text-4xl sm:text-6xl lg:text-[66px] font-black tracking-tight leading-[1.16] space-y-2 drop-shadow-md">
              <span className="block text-white">Nous bâtissons vos ouvrages</span>
              <span
                className={`block animated-gradient-text-sbs transition-all duration-500 min-h-[1.2em] ${
                  fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                }`}
              >
                {HERO_ROTATING_DOMAINS[wordIdx]}
              </span>
              <span className="block text-sky-100">clé en main.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-100 leading-relaxed max-w-xl drop-shadow-sm">
              « {SBS_COMPANY.slogan} » · Entreprise générale de construction et de génie civil,
              dotée d’une organisation structurée (DG, DGA, DAF, direction technique, bureau des
              méthodes &amp; QHSE) au Sénégal et en Côte d’Ivoire.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/realisations"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4F8A] hover:bg-[#2E78C7] text-white font-bold text-sm shadow-xl shadow-[#061020]/45 transition-all hover:-translate-y-0.5"
              >
                Explorer nos réalisations
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/devis"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0A192F] hover:bg-sky-50 font-bold text-sm shadow-lg transition-all hover:-translate-y-0.5"
              >
                <Calculator className="w-4 h-4 text-[#1B4F8A]" />
                Déposer un cahier d’offres
              </Link>
              <a
                href={`https://wa.me/${SBS_COMPANY.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#0A192F]/65 hover:bg-[#0A192F]/85 border border-white/30 text-white font-semibold text-sm backdrop-blur-md transition-all"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                WhatsApp direct
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BANDEAU CHIFFRES CLÉS ANIMÉS */}
      <section className="relative bg-slate-50 border-b border-slate-200 py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#1B4F8A]">
                <span className="w-2 h-2 rounded-full bg-[#1B4F8A] animate-ping" />
                Chiffres clés officiels
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] mt-1">
                SB-S GROUP en chiffres : capacité d’exécution terrain
              </h2>
            </div>
            <Link
              to="/a-propos"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1B4F8A] hover:shadow-sm text-xs font-bold text-[#0A192F] transition-all self-start md:self-auto"
            >
              Notre organisation
              <ArrowRight className="w-3.5 h-3.5 text-[#1B4F8A]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {SBS_KEY_FIGURES.map((stat, idx) => {
              const Icon = STAT_ICONS[idx % STAT_ICONS.length];
              return (
                <Reveal key={stat.label} delay={idx * 90}>
                  <SpotlightCard className="group h-full rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#1B4F8A]/50 transition-all duration-300 min-w-0 overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B4F8A] to-[#2E78C7] text-white flex items-center justify-center shadow-md shadow-[#1B4F8A]/20 group-hover:scale-110 transition-transform duration-300 shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">0{idx + 1}</span>
                    </div>
                    <div className="text-2xl sm:text-4xl font-extrabold text-[#0A192F] group-hover:text-[#1B4F8A] transition-colors tracking-tight break-words">
                      <AnimatedCounter value={stat.value} />
                    </div>
                    <div className="text-xs font-bold text-slate-700 mt-1.5 break-words">{stat.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 break-words">{stat.detail}</div>
                    <div className="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full w-2/3 group-hover:w-full bg-gradient-to-r from-[#1B4F8A] to-amber-500 rounded-full transition-all duration-500" />
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* LES 8 DOMAINES D'INTERVENTION · DÉFILEMENT UN À UN */}
      <section
        className="py-20 bg-white overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-[#1B4F8A]">
                Cœur de métier · Défilement interactif
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0A192F] mt-1.5 tracking-tight">
                8 domaines d’intervention au service de vos infrastructures
              </h2>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                title={paused ? 'Reprendre le défilement' : 'Mettre en pause'}
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={goPrev}
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-[#1B4F8A] text-slate-700 hover:text-white transition-colors"
                aria-label="Domaine précédent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="p-2.5 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] text-white transition-colors"
                aria-label="Domaine suivant"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Carte vitrine plein cadre qui défile une à une */}
          <div
            key={currentDomain.id}
            className="animate-domain-slide rounded-3xl overflow-hidden bg-gradient-to-br from-[#0A192F] via-[#0F2C50] to-[#1B4F8A] text-white shadow-2xl border border-slate-200/20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[400px] overflow-hidden bg-slate-950">
                <img
                  src={currentDomain.cover}
                  alt={currentDomain.title}
                  className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/80 via-transparent to-[#0A192F]/20" />
                <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A192F]/80 backdrop-blur-md border border-white/20 text-xs font-extrabold text-amber-300">
                  Domaine 0{activeDomainIdx + 1} / 0{SBS_DOMAINS.length}
                </div>
              </div>

              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 text-sky-200 flex items-center justify-center shadow-lg">
                    <CurrentDomainIcon className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      {currentDomain.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-sky-200 mt-1">
                      {currentDomain.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">
                    {currentDomain.description}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {currentDomain.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-xs text-sky-100">
                        <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3">
                  <Link
                    to="/metiers"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#0A192F] hover:bg-sky-50 text-xs font-extrabold transition-all"
                  >
                    Voir tous nos métiers
                    <ArrowRight className="w-3.5 h-3.5 text-[#1B4F8A]" />
                  </Link>
                  <Link
                    to="/realisations"
                    className="text-xs font-bold text-amber-300 hover:text-amber-200"
                  >
                    Voir les chantiers →
                  </Link>
                </div>
              </div>
            </div>

            {!paused && (
              <div className="h-1 w-full bg-white/10">
                <div
                  key={`bar-${activeDomainIdx}`}
                  className="h-full bg-gradient-to-r from-sky-300 via-amber-400 to-white animate-progress-fill"
                />
              </div>
            )}
          </div>

          {/* Grille interactive d'accès direct aux 8 domaines BTP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 pt-2">
            {SBS_DOMAINS.map((dom, idx) => {
              const DomIcon = DOMAIN_ICONS[dom.id] || Building2;
              const isActive = idx === activeDomainIdx;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => setActiveDomainIdx(idx)}
                  className={`group text-left p-3 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#0A192F] border-[#1B4F8A] text-white shadow-xl -translate-y-1 ring-2 ring-amber-400/60'
                      : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B4F8A]/50 text-slate-800 hover:-translate-y-0.5 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-black font-mono ${
                        isActive ? 'text-amber-300' : 'text-slate-400 group-hover:text-[#1B4F8A]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <DomIcon
                      className={`w-4 h-4 ${
                        isActive ? 'text-sky-300' : 'text-[#1B4F8A]'
                      }`}
                    />
                  </div>
                  <div className="text-[11px] font-extrabold leading-snug line-clamp-2">
                    {dom.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CARROUSEL PARTENAIRES INSTITUTIONNELS */}
      <section className="py-16 bg-slate-50 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="flex items-center gap-2.5">
            <Handshake className="w-5 h-5 text-[#1B4F8A]" />
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F]">
                Partenaires &amp; maîtres d’ouvrage de référence
              </h2>
              <p className="text-xs text-slate-500">
                Industries, mines, infrastructures autoroutières, institutions publiques et groupes internationaux.
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden py-2">
          <div className="animate-marquee-partners gap-4 px-4">
            {[...SBS_PARTNERS, ...SBS_PARTNERS].map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="w-52 shrink-0 rounded-2xl bg-white border border-slate-200 p-4 flex flex-col items-center justify-between text-center shadow-xs hover:border-[#1B4F8A] hover:shadow-md transition-all"
              >
                <div className="h-14 w-full flex items-center justify-center mb-3">
                  <img
                    src={p.logo}
                    alt={p.name}
                    loading="lazy"
                    className="max-h-12 max-w-full object-contain"
                  />
                </div>
                <div className="pt-2 border-t border-slate-100 w-full">
                  <div className="text-xs font-bold text-[#0A192F]">{p.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{p.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MÉTHODE CHANTIER — contenu propre à l'accueil */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
                <span className="text-xs font-bold text-[#1B4F8A]">Notre méthode chantier</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] mt-1 tracking-tight">
                De l’étude à la livraison, chaque étape est maîtrisée
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Une démarche claire pour sécuriser les délais, la qualité d’exécution et la conformité
                de vos ouvrages, du premier relevé jusqu’à la réception.
              </p>
            </div>
            <Link
              to="/a-propos"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] text-white text-xs font-bold transition-colors self-start md:self-auto"
            >
              Découvrir l’entreprise
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: '01 · Étudier',
                detail: 'Analyser les plans et le cahier des charges, établir les quantités et préparer un planning réaliste.',
              },
              {
                title: '02 · Préparer',
                detail: 'Organiser les ressources, les approvisionnements et les méthodes adaptées aux contraintes du site.',
              },
              {
                title: '03 · Construire',
                detail: 'Coordonner les interventions et suivre l’avancement des travaux selon les plans d’exécution.',
              },
              {
                title: '04 · Contrôler & livrer',
                detail: 'Vérifier la qualité, appliquer les exigences QHSE et accompagner la réception des ouvrages.',
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 80}>
                <SpotlightCard className="h-full rounded-2xl bg-slate-50 border border-slate-200 p-5 hover:border-[#1B4F8A]/50 hover:shadow-md transition-all">
                  <div className="w-9 h-9 rounded-xl bg-[#1B4F8A]/10 text-[#1B4F8A] flex items-center justify-center mb-3">
                    <HardHat className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0A192F]">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{item.detail}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BANDEAU CTA FINAL */}
      <section className="py-20 bg-[#0A192F] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-blueprint-grid opacity-30 pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-sky-200 text-xs font-bold">
            Bureau des méthodes · Outils : Excel, Word, PDF &amp; MS Project
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Vous disposez d’un cahier d’offres (DAO) à chiffrer ?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Transmettez vos dossiers techniques (DQE/BPU Excel, CCTP Word, plans PDF, plannings MS
            Project) directement à notre bureau des méthodes basé à Mbao.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/devis"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0A192F] hover:bg-sky-50 font-bold text-sm shadow-lg"
            >
              <Calculator className="w-4 h-4 text-[#1B4F8A]" />
              Déposer mon cahier d’offres
            </Link>
            <Link
              to="/a-propos"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4F8A] hover:bg-[#2E78C7] text-white font-bold text-sm border border-sky-400/30"
            >
              Voir notre organisation
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20"
            >
              Contact &amp; prise de RDV
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
