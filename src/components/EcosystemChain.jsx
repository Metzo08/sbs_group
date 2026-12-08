import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Phone, CheckCircle2, Layers } from 'lucide-react';
import { useSbsData } from '../context/SbsDataContext';
import { Link } from '../context/RouterContext';

export default function EcosystemChain({ compact = false }) {
  const { entities: SBS_ECOSYSTEM_ENTITIES } = useSbsData();
  const [selectedId, setSelectedId] = useState('sbs-group');
  const active = SBS_ECOSYSTEM_ENTITIES.find((e) => e.id === selectedId) || SBS_ECOSYSTEM_ENTITIES[2];

  return (
    <div className="space-y-8">
      {/* Chaîne horizontale interactive des 7 entités */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {SBS_ECOSYSTEM_ENTITIES.map((ent) => {
          const isSelected = ent.id === active.id;
          return (
            <button
              key={ent.id}
              type="button"
              onClick={() => setSelectedId(ent.id)}
              className={`group relative text-left p-3.5 rounded-2xl border transition-all duration-300 ${
                isSelected
                  ? 'bg-[#0A192F] text-white border-[#2E78C7] shadow-xl shadow-[#1B4F8A]/20 -translate-y-1'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-[#1B4F8A]/50 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[11px] font-extrabold px-2 py-0.5 rounded-md text-white"
                  style={{ backgroundColor: ent.color }}
                >
                  {ent.step}
                </span>
                {ent.isCurrent && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Pivot
                  </span>
                )}
              </div>
              <div className={`text-xs font-extrabold leading-snug ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                {ent.name}
              </div>
              <div
                className={`text-[11px] mt-1 line-clamp-2 leading-tight ${
                  isSelected ? 'text-sky-200/90' : 'text-slate-500'
                }`}
              >
                {ent.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* Panneau de détail de l'entité sélectionnée */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0A192F] via-[#0F2C50] to-[#1B4F8A] text-white p-6 sm:p-8 shadow-2xl border border-sky-400/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-blueprint-grid opacity-30 pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: active.color }}
              >
                Étape {active.step} · {active.name}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sky-200 text-xs font-semibold">
                {active.connectionToSbs}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {active.badge}
            </h3>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {active.roleInChain}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-sky-200">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {active.flowLabel}
              </span>
              <span className="text-slate-300">Responsable : {active.leader}</span>
              <a
                href={`tel:${String(active.phone || '').replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                {active.phone}
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
            {active.isCurrent ? (
              <Link
                to="/metiers"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A192F] font-bold text-xs sm:text-sm hover:bg-sky-50 transition-all shadow-lg"
              >
                <Layers className="w-4 h-4 text-[#1B4F8A]" />
                Découvrir nos 8 métiers
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <a
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A192F] font-bold text-xs sm:text-sm hover:bg-sky-50 transition-all shadow-lg"
              >
                Ouvrir la plateforme {active.name}
                <ExternalLink className="w-4 h-4 text-[#1B4F8A]" />
              </a>
            )}
            {compact && (
              <Link
                to="/ecosysteme"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-xs transition-all"
              >
                Voir toute la matrice d’interconnexion
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
