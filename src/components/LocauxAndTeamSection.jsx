import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Building2,
  Users,
  Maximize2,
  X,
  ArrowRight,
  ExternalLink,
  Phone,
} from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useSbsData } from '../context/SbsDataContext';
import { Reveal } from './MotionEffects';

export default function LocauxAndTeamSection({ showLocaux = true, showTeam = true }) {
  const { officeSlides: SBS_OFFICE_SLIDES, staffTeam: SBS_STAFF_TEAM } = useSbsData();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [orgFilter, setOrgFilter] = useState('all');
  const [activeMemberId, setActiveMemberId] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    if (!showLocaux || paused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SBS_OFFICE_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [showLocaux, paused]);

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  const filteredTeam =
    orgFilter === 'all'
      ? SBS_STAFF_TEAM
      : SBS_STAFF_TEAM.filter((m) => m.category === orgFilter);

  const memberById = (id) => SBS_STAFF_TEAM.find((member) => member.id === id);
  const director = memberById('dg');
  const deputy = memberById('dga');
  const visibleResponsibilities = filteredTeam.filter(
    (member) => !['dg', 'dga'].includes(member.id) && member.category !== 'filiales'
  );
  const visibleGroupEntities = filteredTeam.filter((member) => member.category === 'filiales');

  const renderResponsibility = (member, prominent = false) => {
    const isActive = activeMemberId === member.id;
    return (
      <div key={member.id} className="group relative flex justify-center">
        <button
          type="button"
          onClick={() => setActiveMemberId((current) => current === member.id ? null : member.id)}
          aria-label={`${member.acronym} : afficher la fiche de ${member.name}`}
          aria-expanded={isActive}
          className={`relative z-10 w-full ${prominent ? 'max-w-xs min-h-24' : 'min-h-24'} rounded-2xl border bg-white py-4 pl-4 pr-[4.5rem] text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#1B4F8A] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4F8A] ${
            isActive ? 'border-[#1B4F8A] ring-2 ring-[#1B4F8A]/20' : 'border-slate-200'
          }`}
        >
          <span className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-xs font-extrabold text-[#1B4F8A]">
            {member.image ? (
              <img
                src={member.image}
                alt=""
                className="h-full w-full object-cover object-top"
              />
            ) : (
              member.initials || member.acronym
            )}
          </span>
          <span className="inline-flex rounded-lg bg-[#0A192F] px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white">
            {member.acronym}
          </span>
          <span className="mt-2 block text-sm font-extrabold leading-snug text-[#0A192F]">
            {member.department}
          </span>
          <span className="mt-1 block text-[11px] font-medium leading-relaxed text-slate-500">
            {member.role}
          </span>
        </button>
        <div
          className={`pointer-events-none absolute bottom-[calc(100%+0.75rem)] left-1/2 z-30 w-56 -translate-x-1/2 translate-y-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all duration-200 ${
            isActive
              ? 'visible translate-y-0 opacity-100'
              : 'invisible opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100'
          }`}
        >
          {member.image ? (
            <div className="h-40 bg-slate-100">
              <img src={member.image} alt={member.name} className="h-full w-full object-contain" />
            </div>
          ) : (
            <div className="flex h-28 items-center justify-center bg-[#0A192F] text-3xl font-black text-white">
              {member.initials || member.acronym}
            </div>
          )}
          <div className="p-3">
            <p className="text-sm font-extrabold text-[#0A192F]">{member.name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#1B4F8A]">{member.role}</p>
            <p className="mt-1 text-[10px] text-slate-500">{member.entity}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 1. PRÉSENTATION DE L'INTÉRIEUR DES LOCAUX (SLIDES DÉFILANTS) */}
      {showLocaux && (
        <section id="locaux" className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#1B4F8A]">
                    <Building2 className="w-4 h-4" />
                    Siège social · Mbao Ville Neuve, Villa S/04
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0A192F] tracking-tight mt-1.5">
                    À l’intérieur des locaux de SB-S GROUP
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Découvrez nos bureaux opérationnels : hall d’accueil, Service Administratif et
                    financier (DAF), bureau des méthodes (Excel, Word, PDF, MS Project) et pôle de
                    coordination chantier.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700"
                    title={paused ? 'Reprendre le défilement' : 'Mettre en pause'}
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{paused ? 'Lire' : 'Pause'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx(
                        (prev) => (prev - 1 + SBS_OFFICE_SLIDES.length) % SBS_OFFICE_SLIDES.length
                      )
                    }
                    aria-label="Slide précédent"
                    className="btn-tactile w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-[#0A192F] hover:text-white text-[#0A192F] flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-mono font-bold text-[#0A192F] tabular-nums">
                    {slideIdx + 1} / {SBS_OFFICE_SLIDES.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % SBS_OFFICE_SLIDES.length)}
                    aria-label="Slide suivant"
                    className="btn-tactile w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-[#0A192F] hover:text-white text-[#0A192F] flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </Reveal>

            {/* Carrousel principal */}
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative rounded-3xl overflow-hidden border border-slate-200 bg-[#0A192F] shadow-xl"
            >
              <div className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden">
                {SBS_OFFICE_SLIDES.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                      idx === slideIdx
                        ? 'opacity-100 z-10'
                        : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      onClick={() =>
                        setLightbox({ src: slide.image, caption: `${slide.badge} — ${slide.title}` })
                      }
                      className="w-full h-full object-cover cursor-zoom-in"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/95 via-[#0A192F]/35 to-transparent pointer-events-none" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-10 text-white">
                      <div
                        key={`caption-${slide.id}-${idx === slideIdx}`}
                        className={`flex items-end justify-between gap-4 ${idx === slideIdx ? 'animate-slide-caption' : ''}`}
                      >
                        <div className="max-w-3xl">
                          <span className="inline-block px-3 py-1 rounded-full bg-[#1B4F8A]/90 border border-sky-400/30 text-[11px] font-bold tracking-wide mb-2.5">
                            {slide.badge}
                          </span>
                          <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug">
                            {slide.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed max-w-2xl">
                            {slide.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              src: slide.image,
                              caption: `${slide.badge} — ${slide.title}`,
                            })
                          }
                          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-bold text-white shrink-0 transition"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Agrandir
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Barre de progression */}
              <div className="h-1 bg-slate-800 w-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all duration-300"
                  style={{
                    width: `${Math.round(((slideIdx + 1) / SBS_OFFICE_SLIDES.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Miniatures cliquables */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
              {SBS_OFFICE_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`btn-tactile group text-left rounded-2xl overflow-hidden border-2 bg-white ${
                    idx === slideIdx
                      ? 'border-[#1B4F8A] ring-2 ring-[#1B4F8A]/20 shadow-sm'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="h-20 sm:h-24 overflow-hidden bg-slate-100">
                    <img
                      src={slide.image}
                      alt={slide.badge}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-2.5">
                    <span className="text-[11px] font-bold text-[#0A192F] block truncate">
                      {slide.badge}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {!showTeam && (
              <div className="mt-8 flex justify-end">
                <Link
                  to="/a-propos"
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-[#0A192F] text-[#0A192F] hover:text-white text-xs font-bold border border-slate-200"
                >
                  Découvrir notre gouvernance &amp; équipe complète (DG, DGA, DAF, DT, QHSE)
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. GOUVERNANCE & PERSONNEL (SB-S GROUP, SB-S INDUSTRIES & SB-S LOGISTIK) */}
      {showTeam && (
        <section id="organisation" className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#1B4F8A]">
                    <Users className="w-4 h-4" />
                    Gouvernance &amp; capital humain
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0A192F] tracking-tight mt-1.5">
                    Une entreprise structurée : DG, DGA, DAF, DT & QHSE
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Découvrez les responsables qui pilotent au quotidien <strong>SB-S GROUP</strong>,
                    ainsi que les responsables dédiés de <strong>SB-S INDUSTRIES</strong> et{' '}
                    <strong>SB-S LOGISTIK</strong>. Survolez une responsabilit&eacute; ou touchez-la pour d&eacute;couvrir le responsable.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: `Toute l'équipe (${SBS_STAFF_TEAM.length})` },
                    { key: 'direction', label: 'Direction & DAF' },
                    { key: 'technique', label: 'Méthodes, travaux & QHSE' },
                    { key: 'filiales', label: 'SB-S Industrie & Logistik' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setOrgFilter(tab.key)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                        orgFilter === tab.key
                          ? 'bg-[#0A192F] text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-[#1B4F8A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="mx-auto max-w-6xl pb-12">
              <div className="flex justify-center">{renderResponsibility(director, true)}</div>
              <div className="mx-auto h-8 w-px bg-gradient-to-b from-[#1B4F8A] to-slate-300" />
              <div className="flex justify-center">{renderResponsibility(deputy, true)}</div>

              {visibleResponsibilities.length > 0 && (
                <div className="relative mt-10 border-t border-dashed border-[#1B4F8A]/40 pt-10">
                  <div className="absolute -top-10 left-1/2 h-10 w-px -translate-x-1/2 bg-[#1B4F8A]/40" />
                  <div className="absolute left-[10%] right-[10%] top-0 hidden border-t border-[#1B4F8A]/40 lg:block" />
                  <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
                    {visibleResponsibilities.map((member) => (
                      <div key={member.id} className="relative pt-2 lg:pt-0">
                        <div className="absolute left-1/2 top-[-2rem] hidden h-8 w-px -translate-x-1/2 bg-[#1B4F8A]/40 lg:block" />
                        {renderResponsibility(member)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visibleGroupEntities.length > 0 && (
                <div className="mt-14 border-t border-slate-200 pt-8">
                  <div className="mb-6 text-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B4F8A]">
                      Entit&eacute;s associ&eacute;es au groupe
                    </span>
                    <p className="mt-1 text-xs text-slate-500">
                      Responsables des p&ocirc;les industrie et logistique
                    </p>
                  </div>
                  <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
                    {visibleGroupEntities.map((member) => (
                      <div
                        key={member.id}
                        className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#1B4F8A] hover:shadow-xl flex flex-col"
                      >
                        <a
                          href={member.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative block aspect-[4/3] overflow-hidden bg-slate-100"
                          title={`Ouvrir ${member.entity} sur la plateforme Magatte NIANG`}
                        >
                          <img
                            src={member.image}
                            alt={`${member.name} · ${member.entity}`}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 inline-flex rounded-lg bg-[#0A192F]/90 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white backdrop-blur-xs">
                            {member.entity}
                          </span>
                        </a>
                        <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                          <div>
                            <h3 className="text-base font-extrabold text-[#0A192F]">
                              {member.name}
                            </h3>
                            <p className="text-xs font-bold text-[#1B4F8A] mt-0.5">
                              {member.role}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {member.department}
                            </p>
                            {member.phone && (
                              <a
                                href={`tel:${String(member.phone).replace(/\s+/g, '')}`}
                                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#1B4F8A] transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5 text-[#1B4F8A]" />
                                {member.phone}
                              </a>
                            )}
                          </div>
                          {member.url && (
                            <a
                              href={member.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1B4F8A] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0A192F]"
                            >
                              Découvrir {member.entity}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>


          </div>
        </section>
      )}

      {/* Modale Lightbox centrée sur tout l'écran (createPortal sur document.body) */}
      {typeof document !== 'undefined' &&
        lightbox &&
        createPortal(
          <div
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-modal-enter relative max-w-4xl w-full flex flex-col items-center justify-center"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="self-end mb-2 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightbox.src}
                alt={lightbox.caption}
                className="max-h-[78vh] max-w-full w-auto mx-auto rounded-2xl shadow-2xl object-contain bg-black"
              />
              <p className="mt-3 text-sm font-semibold text-white text-center px-2">
                {lightbox.caption}
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
