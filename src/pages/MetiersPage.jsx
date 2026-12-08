import React from 'react';
import {
  Building2,
  Hammer,
  Wrench,
  ShieldCheck,
  Waves,
  Droplets,
  Zap,
  Pipette,
  CheckCircle2,
  ExternalLink,
  Truck,
  Factory,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import { PageHero, Reveal, SpotlightCard } from '../components/MotionEffects';
import { useSbsData } from '../context/SbsDataContext';
import { Link } from '../context/RouterContext';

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

export default function MetiersPage() {
  const { domains: SBS_DOMAINS, ownCapabilities: SBS_OWN_CAPABILITIES } = useSbsData();
  return (
    <div className="bg-white">
      <PageHero
        badge="8 domaines d’intervention · Exécution clé en main"
        title="Nos métiers de"
        highlight="construction & génie civil"
        subtitle="SB-S GROUP intervient sur l’ensemble des corps d’état techniques et structurels, en mobilisant ses propres équipes d’ingénieurs, son bureau des méthodes (Excel, Word, PDF, MS Project) et ses conducteurs de travaux."
        breadcrumb="Métiers & exécution"
        bgImage="/img/hero-metiers.jpg"
        stats={[
          { label: 'Domaines BTP intégrés', value: '08' },
          { label: 'Conformité Eurocodes & DTU', value: '100%' },
          { label: 'Politique sécurité QHSE', value: '0 Acc.' },
        ]}
      />

      {/* Les 8 corps d'état détaillés */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SBS_DOMAINS.map((domain, idx) => {
            const Icon = DOMAIN_ICONS[domain.id] || Building2;
            return (
              <Reveal key={domain.id} delay={idx * 50}>
                <SpotlightCard className="h-full rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#1B4F8A]/45 transition-all flex flex-col">
                  <div className="aspect-[16/9] overflow-hidden bg-slate-100 relative">
                    <img
                      src={domain.cover}
                      alt={domain.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/80 via-[#0A192F]/20 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center gap-3 text-white">
                      <div className="w-10 h-10 rounded-xl bg-white text-[#1B4F8A] flex items-center justify-center shrink-0 shadow-lg">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-extrabold leading-tight">{domain.title}</h2>
                        <div className="text-xs text-sky-200">{domain.subtitle}</div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">{domain.description}</p>
                    <ul className="space-y-2 pt-3 border-t border-slate-100">
                      {domain.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-[#1B4F8A] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Clarification transparente : Moyens propres d'exécution vs Entités partenaires du groupe */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal>
            <div className="max-w-3xl">
              <span className="text-xs font-bold text-[#1B4F8A]">
                Architecture opérationnelle claire
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] mt-1">
                Moyens propres de chantier &amp; mobilisation inter-entités
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                SB-S GROUP concentre ses ressources sur la construction (bureau des méthodes,
                équipes d’exécution, coffrages et atelier charpente). Les engins lourds, la centrale
                à béton et le laboratoire sont portés par nos entités sœurs dédiées.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Moyens propres SB-S GROUP */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 space-y-4 shadow-xs">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B4F8A]/10 text-[#1B4F8A] text-xs font-bold">
                Moyens propres · SB-S GROUP
              </div>
              <h3 className="text-lg font-extrabold text-[#0A192F]">
                Exécution terrain, coffrage &amp; atelier chaudronnerie
              </h3>
              <div className="space-y-3">
                {SBS_OWN_CAPABILITIES.map((c) => (
                  <div key={c.title} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-extrabold text-[#0A192F]">{c.title}</div>
                    <div className="text-xs text-slate-600 mt-1">{c.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobilisation directe auprès des entités sœurs */}
            <div className="rounded-3xl bg-[#0A192F] text-white p-6 sm:p-7 space-y-4 shadow-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                Synergie groupe · Mobilisation prioritaire
              </div>
              <h3 className="text-lg font-extrabold">
                Engins lourds, béton BPE &amp; essais certifiés fournis par nos entités sœurs
              </h3>
              <div className="space-y-3">
                <a
                  href="https://www.magatteniang-expert.sn/entites/sbs-logistik"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Truck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-extrabold text-white">SB-S LOGISTIK · Parc 82 engins lourds</div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        Grues 50 T, nacelles 30 m, tractopelles, chargeurs, pompes à béton et bennes 40 T.
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-sky-300 shrink-0" />
                </a>

                <a
                  href="https://www.magatteniang-expert.sn/entites/sbs-industries"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Factory className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-extrabold text-white">SB-S INDUSTRIES · Centrale BPE 60 m³/h</div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        Béton prêt à l’emploi C15 à C30, pondeuse QT40-3A, agglos, hourdis et pavés.
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-sky-300 shrink-0" />
                </a>

                <a
                  href="https://www.magatteniang-expert.sn/entites/sbs-labo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <FlaskConical className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-extrabold text-white">SB-S LABO · Agrément LNR-BTP C2 &amp; A3</div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        Études géotechniques de sol et écrasements d’éprouvettes béton (PV sous 24 h).
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-sky-300 shrink-0" />
                </a>
              </div>

              <div className="pt-2">
                <Link
                  to="/devis"
                  className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 hover:text-amber-200"
                >
                  Configurer un projet clé en main interconnecté <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
