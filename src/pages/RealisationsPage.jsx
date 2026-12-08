import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Calendar, Building2, X, ChevronLeft, ChevronRight, Layers, Search } from 'lucide-react';
import { PageHero, Reveal } from '../components/MotionEffects';
import { useSbsData } from '../context/SbsDataContext';

function getProjectImages(p) {
  if (Array.isArray(p?.images) && p.images.length > 0) return p.images;
  if (Array.isArray(p?.gallery) && p.gallery.length > 0) return p.gallery;
  if (p?.cover) return [p.cover];
  if (p?.image) return [p.image];
  return ['/img/hero-realisations.jpg'];
}

export default function RealisationsPage() {
  const { projects: rawProjects, projectCategories: SBS_PROJECT_CATEGORIES } = useSbsData();
  const SBS_PROJECTS = (Array.isArray(rawProjects) ? rawProjects : []).map((p) => ({
    ...p,
    images: getProjectImages(p),
    summary: p.summary || p.description || '',
    domain: p.domain || p.category || '',
    synergies: Array.isArray(p.synergies) ? p.synergies : [],
  }));
  const [selectedCategory, setSelectedCategory] = useState('Tous les chantiers');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  const filtered = SBS_PROJECTS.filter((p) => {
    const matchCat =
      selectedCategory === 'Tous les chantiers' || p.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.client || '').toLowerCase().includes(q) ||
      String(p.location || '').toLowerCase().includes(q) ||
      String(p.domain || '').toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  useEffect(() => {
    if (!activeProject) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveProject(null);
      if (e.key === 'ArrowRight') {
        setPhotoIdx((i) => (i + 1) % activeProject.images.length);
      }
      if (e.key === 'ArrowLeft') {
        setPhotoIdx((i) => (i - 1 + activeProject.images.length) % activeProject.images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeProject]);

  const openProject = (project) => {
    setActiveProject(project);
    setPhotoIdx(0);
  };

  return (
    <div className="bg-white min-h-screen">
      <PageHero
        badge="Catalogue officiel des ouvrages · Sénégal & Côte d’Ivoire"
        title="Nos réalisations"
        highlight="de construction"
        subtitle="Découvrez les chantiers réels exécutés par SB-S GROUP pour les secteurs industriel, minier, portuaire, institutionnel, hôtelier et résidentiel."
        breadcrumb="Réalisations"
        bgImage="/img/hero-realisations.jpg"
        stats={[
          { label: 'Grands chantiers livrés', value: `${SBS_PROJECTS.length}+` },
          { label: 'Zones d’intervention', value: 'SN · CI' },
          { label: 'Exécution clé en main', value: 'R+7 / Ind.' },
        ]}
      />

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Bandeau Chantiers emblématiques à la une (déplacé depuis l'Accueil) */}
        <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[#1B4F8A]">
                Preuves terrain · Sénégal &amp; Côte d’Ivoire
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F] mt-0.5">
                Chantiers emblématiques livrés et en cours
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Cliquez sur un ouvrage pour ouvrir sa galerie complète
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SBS_PROJECTS.filter((p) => p.featured)
              .slice(0, 3)
              .map((project) => (
                <button
                  key={`featured-${project.id}`}
                  type="button"
                  onClick={() => openProject(project)}
                  className="group text-left rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-[#1B4F8A] shadow-xs hover:shadow-lg transition-all flex items-center gap-3.5 p-2.5"
                >
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    className="w-24 h-20 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-[#1B4F8A] truncate">
                      {project.client} · {project.year}
                    </div>
                    <div className="text-xs font-extrabold text-[#0A192F] line-clamp-2 leading-snug mt-0.5">
                      {project.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 truncate">
                      {project.location}
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>

        {/* Filtres & recherche */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SBS_PROJECT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#1B4F8A] text-white shadow-md shadow-[#1B4F8A]/25'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un chantier, client..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
            />
          </div>
        </div>

        {/* Grille des réalisations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project, idx) => (
            <Reveal key={project.id} delay={(idx % 6) * 50}>
              <article
                onClick={() => openProject(project)}
                className="group cursor-pointer h-full rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-[#1B4F8A]/60 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-slate-100 relative">
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0A192F]/85 text-white text-[11px] font-bold">
                    {project.year}
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 text-[#1B4F8A] text-[11px] font-bold">
                    {project.images.length} photo{project.images.length > 1 ? 's' : ''}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-[#1B4F8A]">{project.client}</div>
                    <h3 className="text-base font-extrabold text-[#0A192F] leading-snug group-hover:text-[#1B4F8A] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{project.summary}</p>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-slate-100">
                    {project.synergies && project.synergies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.synergies.map((syn) => (
                          <span
                            key={syn}
                            className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200/70 text-[10px] font-bold text-[#1B4F8A]"
                          >
                            Synergie {syn}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-500" />
                        {project.location}
                      </span>
                      <span className="font-bold text-[#1B4F8A]">Voir la galerie →</span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-sm text-slate-500">
            Aucun chantier ne correspond à votre recherche.
          </div>
        )}
      </section>

      {/* VISIONNEUSE PLEIN ÉCRAN CENTRÉE (createPortal sur document.body) */}
      {typeof document !== 'undefined' &&
        activeProject &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveProject(null)}
          >
            <div
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* En-tête fixe */}
              <div className="shrink-0 px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#1B4F8A]">
                    <span>{activeProject.category}</span>
                    <span>·</span>
                    <span>{activeProject.domain}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0A192F] mt-0.5 leading-snug">
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Corps avec photo principale & miniatures */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/10] flex items-center justify-center">
                  <img
                    src={activeProject.images[photoIdx]}
                    alt={activeProject.title}
                    className="w-full h-full object-contain"
                  />
                  {activeProject.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoIdx(
                            (i) => (i - 1 + activeProject.images.length) % activeProject.images.length
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoIdx((i) => (i + 1) % activeProject.images.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-bold">
                    {photoIdx + 1} / {activeProject.images.length}
                  </div>
                </div>

                {activeProject.images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {activeProject.images.map((img, i) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setPhotoIdx(i)}
                        className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                          i === photoIdx
                            ? 'border-[#1B4F8A] ring-2 ring-[#1B4F8A]/30'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#1B4F8A] shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">Client</div>
                      <div className="font-bold text-[#0A192F]">{activeProject.client}</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">Localisation</div>
                      <div className="font-bold text-[#0A192F]">{activeProject.location}</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">Période</div>
                      <div className="font-bold text-[#0A192F]">{activeProject.year}</div>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{activeProject.summary}</p>

                {activeProject.synergies && activeProject.synergies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                      <Layers className="w-3.5 h-3.5 text-[#1B4F8A]" />
                      Interconnexion mobilisée :
                    </span>
                    {activeProject.synergies.map((syn) => (
                      <span
                        key={syn}
                        className="px-2.5 py-1 rounded-lg bg-[#1B4F8A]/10 text-[#1B4F8A] text-xs font-bold"
                      >
                        {syn}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
