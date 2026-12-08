import React from 'react';
import { ShieldCheck, Users, MapPin, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { PageHero, Reveal, SpotlightCard } from '../components/MotionEffects';
import LocauxAndTeamSection from '../components/LocauxAndTeamSection';
import { useSbsData } from '../context/SbsDataContext';
import { Link } from '../context/RouterContext';

export default function AboutPage() {
  const {
    company: SBS_COMPANY,
    organization: SBS_ORGANIZATION,
    ownCapabilities: SBS_OWN_CAPABILITIES,
    staffTeam: SBS_STAFF_TEAM,
  } = useSbsData();
  return (
    <div className="bg-white">
      <PageHero
        badge="Stein Bauer Sénégal Group · Depuis 2016"
        title="Une entreprise de construction"
        highlight="structurée et rigoureuse"
        subtitle="« Nous partageons vos projets » · Basée à Mbao Ville Neuve (Dakar), SB-S GROUP réunit ingénieurs, bureau des méthodes, cellule QHSE et équipes qualifiées pour livrer des ouvrages durables au Sénégal et en Afrique de l’Ouest."
        breadcrumb="À propos & organisation"
        bgImage="/img/hero-apropos.jpg"
        backgroundImages={SBS_STAFF_TEAM.filter((member) => member.image && member.category !== 'filiales').slice(0, 6)}
        stats={[
          { label: 'Année de fondation', value: '2016' },
          { label: 'Siège opérationnel', value: 'Mbao' },
          { label: 'Équipes & méthodes', value: 'Intégrées' },
        ]}
      />

      {/* Mission & Identité */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-7 space-y-5">
            <span className="text-xs font-bold text-[#1B4F8A]">Notre identité</span>
            <h2 className="text-3xl font-extrabold text-[#0A192F] tracking-tight">
              Une entreprise générale de construction structurée et autonome
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Fondée en {SBS_COMPANY.foundedYear} et dirigée par son directeur général{' '}
              <strong className="text-[#0A192F]">{SBS_COMPANY.director}</strong>,{' '}
              <strong className="text-[#0A192F]">SB-S GROUP</strong> est une société organisée
              autour d’une gouvernance complète (DG, DGA, DAF, bureau des méthodes &amp; service
              commercial, direction technique / conducteur des travaux et QHSE), dédiée à
              l’exécution des travaux de construction : bâtiment, travaux publics, constructions
              métalliques, ouvrages d’art, hydraulique, assainissement, énergie et plomberie.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Notre bureau des méthodes étudie directement les cahiers d’offres de nos clients à
              l’aide de nos outils professionnels (<strong>Excel, Word, PDF et MS Project</strong>)
              pour garantir des offres chiffrées fiables, des plannings maîtrisés et une exécution
              conforme aux normes Eurocodes et DTU.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {SBS_OWN_CAPABILITIES.map((cap) => (
                <div
                  key={cap.title}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#0A192F]">
                    <CheckCircle2 className="w-4 h-4 text-[#1B4F8A] shrink-0" />
                    {cap.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cap.detail}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white">
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src="/img/locaux/local-06.jpeg"
                  alt="Siège social SB-S GROUP · Mbao Ville Neuve, Villa S/04"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/img/logo-sbs-group.png"
                    alt="SB-S GROUP"
                    className="h-10 w-auto object-contain"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-[#0A192F]">
                      Siège social · Mbao Ville Neuve
                    </div>
                    <div className="text-xs text-slate-500">
                      GPS : {SBS_COMPANY.gps.lat} · {SBS_COMPANY.gps.lng}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-600 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{SBS_COMPANY.address}</span>
                </div>
                <Link
                  to="/devis"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white text-xs font-bold transition-colors"
                >
                  Déposer un cahier d’offres (DAO)
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Visite intérieure des locaux (slides) & Personnel complet — propres à la page Organisation */}
      <LocauxAndTeamSection showLocaux={true} showTeam={true} />

      {/* Organigramme officiel (PDF Page 4) */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <span className="text-xs font-bold text-[#1B4F8A]">Organisation interne</span>
              <h2 className="text-3xl font-extrabold text-[#0A192F] mt-1">
                Une équipe jeune, dynamique et opérationnelle
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Structure opérationnelle officielle de Stein Bauer Sénégal Group dédiée à la
                maîtrise des délais, de la qualité et de la sécurité sur chantier.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SBS_ORGANIZATION.map((item, idx) => (
              <Reveal key={item.role} delay={idx * 45}>
                <SpotlightCard className="h-full rounded-2xl bg-white border border-slate-200 p-5 shadow-xs hover:border-[#1B4F8A]/50 transition-all">
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4F8A]/10 text-[#1B4F8A] flex items-center justify-center shrink-0">
                      {item.level === 'direction' ? (
                        <Award className="w-4 h-4" />
                      ) : item.level === 'methodes' ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <Users className="w-4 h-4" />
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0A192F]">{item.role}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.scope}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
