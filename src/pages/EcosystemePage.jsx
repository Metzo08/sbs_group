import React from 'react';
import { ExternalLink, Phone, ArrowRight, CheckCircle2, Network } from 'lucide-react';
import { PageHero, Reveal, SpotlightCard } from '../components/MotionEffects';
import EcosystemChain from '../components/EcosystemChain';
import { useSbsData } from '../context/SbsDataContext';
import { Link } from '../context/RouterContext';

export default function EcosystemePage() {
  const { entities: SBS_ECOSYSTEM_ENTITIES, company: SBS_COMPANY } = useSbsData();
  return (
    <div className="bg-white">
      <PageHero
        badge="Écosystème Magatte NIANG · 7 entités complémentaires"
        title="Interconnexion totale"
        highlight="au service de vos projets"
        subtitle="Chaque entité du groupe excelle dans sa spécialité et se connecte directement à SB-S GROUP pour offrir aux maîtres d’ouvrage un interlocuteur unique, rapide et certifié."
        breadcrumb="Écosystème & synergies"
        bgImage="/img/hero-ecosysteme.jpg"
        stats={[
          { label: 'Entités interconnectées', value: '07' },
          { label: 'PV Géotechnique & Béton', value: '24h' },
          { label: 'Centrale BPE Mbao', value: '60 m³/h' },
        ]}
      />

      {/* Bloc synthèse : Rôle dans l'écosystème (déplacé depuis l'Accueil) */}
      <section className="pt-14 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-[#0A192F] via-[#0F2C50] to-[#1B4F8A] text-white p-6 sm:p-8 shadow-xl border border-sky-400/20 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <div className="text-xs font-bold text-amber-300">Rôle dans l’écosystème</div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                  Exécution &amp; construction intégrée
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <a
                  href={SBS_COMPANY.sermaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sky-100 font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  Plateforme SERMA BTP <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SBS_COMPANY.parentPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0A192F] font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  Portail Magatte NIANG <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block mb-1">Amont certifié</span>
                  <span className="text-slate-200">
                    Études de sol <strong className="text-sky-200">SB-S LABO (C2/A3)</strong> &amp; modélisation 3D/BIM{' '}
                    <strong className="text-sky-200">SERMA BTP</strong>.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block mb-1">Force terrain</span>
                  <span className="text-slate-200">
                    Mobilisation immédiate des engins <strong className="text-sky-200">SB-S LOGISTIK</strong> et du béton BPE{' '}
                    <strong className="text-sky-200">SB-S INDUSTRIES</strong>.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block mb-1">Finitions clé en main</span>
                  <span className="text-slate-200">
                    Lots carrelage &amp; sanitaire <strong className="text-sky-200">P2M Showroom</strong> et sourcing{' '}
                    <strong className="text-sky-200">PGT Dubaï</strong>.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Schéma interactif */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-8 max-w-3xl">
            <span className="text-xs font-bold text-[#1B4F8A]">Cycle de vie d’un ouvrage</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] mt-1">
              Parcourez le flux opérationnel des 7 entités
            </h2>
          </div>
        </Reveal>
        <EcosystemChain />
      </section>

      {/* Cartes complètes de mise en valeur de chaque entité */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#1B4F8A]">Annuaire interconnecté</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] mt-1">
                Chaque entité mise en valeur dans son rôle exact
              </h2>
            </div>
            <a
              href={SBS_COMPANY.parentPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] text-white text-xs font-bold transition-colors self-start md:self-auto"
            >
              <Network className="w-4 h-4 text-amber-400" />
              Ouvrir le portail Magatte NIANG
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SBS_ECOSYSTEM_ENTITIES.map((ent, idx) => (
              <Reveal key={ent.id} delay={idx * 55}>
                <SpotlightCard className="h-full rounded-3xl bg-white border border-slate-200 p-6 shadow-xs hover:shadow-xl transition-all flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: ent.color }}
                      >
                        {ent.step} · {ent.name}
                      </span>
                      {ent.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                          Plateforme active
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-[#0A192F]">{ent.badge}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{ent.roleInChain}</p>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#0A192F]">
                        <CheckCircle2 className="w-3.5 h-3.5" style={{ color: ent.color }} />
                        {ent.flowLabel}
                      </div>
                      <div className="text-slate-500">Direction : {ent.leader}</div>
                      <a
                        href={`tel:${String(ent.phone || '').replace(/\s+/g, '')}`}
                        className="text-slate-600 hover:text-[#1B4F8A] font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Phone className="w-3 h-3 text-[#1B4F8A]" />
                        {ent.phone}
                      </a>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {ent.isCurrent ? (
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4F8A] hover:underline"
                      >
                        Ouvrir la direction travaux <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <a
                        href={ent.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4F8A] hover:underline"
                      >
                        Accéder à {ent.name} <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {ent.portalUrl && !ent.isCurrent && (
                      <a
                        href={ent.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-slate-500 hover:text-[#0A192F]"
                      >
                        Fiche portail ↗
                      </a>
                    )}
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
