import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  ArrowUp,
  ExternalLink,
  Globe,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useSbsData } from '../context/SbsDataContext';

export default function Footer() {
  const { company: SBS_COMPANY, entities: SBS_ECOSYSTEM_ENTITIES } = useSbsData();
  const [showMagatteEntities, setShowMagatteEntities] = useState(false);

  return (
    <footer className="bg-[#0A192F] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Identité */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-4 py-2.5 shadow-sm">
              <img
                src="/img/logo-sbs-group.png"
                alt="SB-S GROUP"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">
                {SBS_COMPANY.fullName} ({SBS_COMPANY.shortName})
              </strong>{' '}
              · « {SBS_COMPANY.slogan} ». Entreprise générale de construction : bâtiment, travaux
              publics, constructions métalliques, ouvrages d’art, hydraulique, assainissement,
              énergie et plomberie depuis {SBS_COMPANY.foundedYear}.
            </p>
            <a
              href={SBS_COMPANY.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-white transition-colors"
            >
              <Globe className="w-4 h-4" />
              Page Facebook officielle SB-S GROUP
            </a>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-white">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="hover:text-white transition-colors">
                  Organisation &amp; locaux
                </Link>
              </li>
              <li>
                <Link to="/metiers" className="hover:text-white transition-colors">
                  Métiers &amp; exécution
                </Link>
              </li>
              <li>
                <Link to="/realisations" className="hover:text-white transition-colors">
                  Réalisations
                </Link>
              </li>
              <li>
                <Link to="/devis" className="hover:text-white transition-colors">
                  Déposer un cahier d’offres
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; prise de RDV
                </Link>
              </li>
            </ul>
          </div>

          {/* Gouvernance structurée */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-white">Gouvernance &amp; Direction</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <strong className="text-white">DG :</strong> M. Magatte NIANG
              </li>
              <li>
                <strong className="text-white">DGA :</strong> Mme Coumba SY
              </li>
              <li>
                <strong className="text-white">DAF :</strong> Mme Oumy DIOP
              </li>
              <li>
                <strong className="text-white">Méthodes &amp; commercial :</strong> Mme Mareme DIOP
              </li>
              <li>
                <strong className="text-white">DT &amp; QHSE :</strong> Direction travaux &amp; QHSE
              </li>
            </ul>
          </div>

          {/* Siège social */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-white">Siège social</h4>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{SBS_COMPANY.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div>
                    <a
                      href={`tel:${String(SBS_COMPANY.phones[0] || '').replace(/\s+/g, '')}`}
                      className="hover:text-white transition-colors"
                    >
                      {SBS_COMPANY.phones[0]}
                    </a>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5">
                    <a
                      href={`tel:${String(SBS_COMPANY.phones[1] || '').replace(/\s+/g, '')}`}
                      className="hover:text-white transition-colors"
                    >
                      {SBS_COMPANY.phones[1]}
                    </a>
                    <span>/</span>
                    <a
                      href={`tel:${String(SBS_COMPANY.phones[2] || '').replace(/\s+/g, '')}`}
                      className="hover:text-white transition-colors"
                    >
                      {SBS_COMPANY.phones[2]}
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={`mailto:${SBS_COMPANY.email}`} className="hover:text-white">
                  {SBS_COMPANY.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Option dédiée en bas de page : Voir les entités de Magatte NIANG */}
        <div className="mt-10 pt-6 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Layers className="w-3.5 h-3.5" />
                Autres entités du groupe
              </div>
              <p className="text-xs text-slate-300">
                Vous souhaitez consulter les autres sociétés dirigées par M. Magatte NIANG (SB-S
                Industries, SB-S Logistik, SB-S Labo, SERMA BTP, P2M, PGT) ?
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowMagatteEntities((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B4F8A] hover:bg-[#2E78C7] text-white text-xs font-bold transition"
              >
                <span>Voir les entités de Magatte NIANG</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showMagatteEntities ? 'rotate-180' : ''}`}
                />
              </button>
              <a
                href={SBS_COMPANY.parentPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition"
              >
                Portail groupe
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {showMagatteEntities && (
            <div className="animate-drawer-enter mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {SBS_ECOSYSTEM_ENTITIES.filter((e) => !e.isCurrent).map((ent) => (
                <a
                  key={ent.id}
                  href={ent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-sky-400/40 transition text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-white truncate">{ent.name}</span>
                    <ExternalLink className="w-3 h-3 text-sky-300 shrink-0" />
                  </div>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {ent.role || ent.shortRole || 'Entité spécialisée'}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 {SBS_COMPANY.shortName}</span>
            <span>·</span>
            <span>
              Plateforme développée par{' '}
              <a
                href="https://www.senecarte.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-semibold hover:text-sky-300 underline decoration-sky-400/50 underline-offset-2"
              >
                Sen-E-Carte
              </a>{' '}
              <span className="text-amber-400 font-semibold">(77 602 67 83)</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors"
          >
            Haut <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
