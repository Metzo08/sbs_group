import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Calendar,
  Building2,
  Video,
  HardHat,
} from 'lucide-react';
import { PageHero, Reveal } from '../components/MotionEffects';
import { useSbsData } from '../context/SbsDataContext';

const RDV_MODES = [
  { id: 'siege', label: 'Au siège social (Mbao)', icon: Building2 },
  { id: 'chantier', label: 'Visite sur site / chantier', icon: HardHat },
  { id: 'visio', label: 'Visioconférence / appel', icon: Video },
];

const RDV_SLOTS = ['09h00', '10h30', '12h00', '14h30', '16h00'];

const RDV_CONTACTS = [
  'Direction technique & bureau des méthodes',
  'Direction travaux & suivi chantiers',
  'Direction générale (Mr. Magatte NIANG)',
];

function getTomorrowDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function ContactPage() {
  const { company: SBS_COMPANY } = useSbsData();
  const [activeTab, setActiveTab] = useState('rdv');

  // Formulaire consultation marché
  const [form, setForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    domain: 'Bâtiment',
    message: '',
  });
  const [sent, setSent] = useState(false);

  // Formulaire prise de RDV
  const [rdv, setRdv] = useState({
    mode: 'siege',
    date: getTomorrowDate(),
    slot: '10h30',
    interlocutor: RDV_CONTACTS[0],
    name: '',
    company: '',
    phone: '',
    subject: '',
  });
  const [rdvConfirmed, setRdvConfirmed] = useState(null);

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entitySlug: 'sbs-group',
          fullName: form.name,
          company: form.company,
          phone: form.phone,
          email: form.email,
          subject: `Consultation marché (${form.domain})`,
          message: form.message,
        }),
      });
    } catch {
      // Poursuite vers WhatsApp même si le réseau bloque l'API
    }

    const text = [
      'Bonjour SB-S GROUP,',
      `Contact : ${form.name}${form.company ? ` (${form.company})` : ''}`,
      `Téléphone : ${form.phone}`,
      form.email ? `Email : ${form.email}` : '',
      `Domaine : ${form.domain}`,
      `Message : ${form.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSent(true);
    window.open(
      `https://wa.me/${SBS_COMPANY.whatsapp}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSubmitRdv = async (e) => {
    e.preventDefault();
    const modeLabel = RDV_MODES.find((m) => m.id === rdv.mode)?.label || 'Siège social';
    const ref = `RDV-SBS-${String(Date.now()).slice(-4)}`;
    try {
      await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entitySlug: 'sbs-group',
          fullName: rdv.name,
          company: rdv.company,
          phone: rdv.phone,
          subject: `Demande RDV ${ref} (${modeLabel} - ${rdv.date} ${rdv.slot})`,
          message: `Interlocuteur : ${rdv.interlocutor}${rdv.subject ? `\nObjet : ${rdv.subject}` : ''}`,
        }),
      });
    } catch {
      // Poursuite vers WhatsApp même si le réseau bloque l'API
    }

    const text = [
      `Bonjour SB-S GROUP · Demande de rendez-vous (${ref})`,
      `Format : ${modeLabel}`,
      `Date & heure souhaitées : ${rdv.date} à ${rdv.slot}`,
      `Interlocuteur : ${rdv.interlocutor}`,
      `Demandeur : ${rdv.name}${rdv.company ? ` (${rdv.company})` : ''}`,
      `Téléphone : ${rdv.phone}`,
      rdv.subject ? `Objet du projet : ${rdv.subject}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setRdvConfirmed({ ref, modeLabel, ...rdv });
    window.open(
      `https://wa.me/${SBS_COMPANY.whatsapp}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="bg-white min-h-screen">
      <PageHero
        badge="Siège social Mbao Ville Neuve · Dakar"
        title="Contact &"
        highlight="prise de RDV"
        subtitle="Planifiez un rendez-vous au siège social, une visite de site ou consultez notre direction technique et notre bureau des méthodes pour vos marchés de construction."
        breadcrumb="Contact & prise de RDV"
        bgImage="/img/hero-contact.jpg"
        stats={[
          { label: 'Siège opérationnel', value: 'Mbao · Dakar' },
          { label: 'Formats RDV', value: 'Siège · Site' },
          { label: 'Réactivité études', value: '< 24h' },
        ]}
      />

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Coordonnées officielles */}
          <Reveal className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#0A192F] text-white p-7 space-y-6 shadow-xl">
              <div>
                <div className="text-xs font-bold text-amber-300">Coordonnées officielles</div>
                <h2 className="text-2xl font-extrabold mt-1">Stein Bauer Sénégal Group</h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Siège social</div>
                    <div className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                      {SBS_COMPANY.address}
                    </div>
                    <div className="text-[11px] text-sky-300 font-mono mt-1">
                      GPS : {SBS_COMPANY.gps.lat} · {SBS_COMPANY.gps.lng}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Standard &amp; direction</div>
                    <div className="text-slate-300 text-xs mt-0.5 space-y-1">
                      {SBS_COMPANY.phones.map((p) => (
                        <div key={p}>
                          <a
                            href={`tel:${String(p).replace(/\s+/g, '')}`}
                            className="hover:text-white underline-offset-2 hover:underline transition-colors"
                          >
                            {p}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Emails</div>
                    <div className="text-slate-300 text-xs mt-0.5 space-y-1">
                      <div>
                        <a
                          href={`mailto:${SBS_COMPANY.email}`}
                          className="hover:text-white underline-offset-2 hover:underline transition-colors"
                        >
                          {SBS_COMPANY.email}
                        </a>
                      </div>
                      {SBS_COMPANY.secondaryEmails.map((em) => (
                        <div key={em}>
                          <a
                            href={`mailto:${em}`}
                            className="hover:text-white underline-offset-2 hover:underline transition-colors"
                          >
                            {em}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Horaires d’accueil</div>
                    <div className="text-slate-300 text-xs mt-0.5">
                      Lundi au vendredi : 08h00 à 17h30 · Samedi : 09h00 à 13h00
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/${SBS_COMPANY.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Écrire sur WhatsApp ({SBS_COMPANY.whatsappDisplay})
              </a>
            </div>
          </Reveal>

          {/* Panneau droit : Prise de RDV + Consultation marché */}
          <Reveal delay={100} className="lg:col-span-7">
            <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-6">
              {/* Onglets */}
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white border border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveTab('rdv')}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === 'rdv'
                      ? 'bg-[#1B4F8A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0A192F]'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Demander un RDV
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('message')}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === 'message'
                      ? 'bg-[#1B4F8A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0A192F]'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  Consulter pour un marché
                </button>
              </div>

              {/* ONGLET PRISE DE RENDEZ-VOUS */}
              {activeTab === 'rdv' && (
                <form onSubmit={handleSubmitRdv} className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F]">
                      Planifier un rendez-vous technique ou commercial
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Choisissez votre format, votre date et votre créneau. Confirmation rapide par
                      notre secrétariat technique.
                    </p>
                  </div>

                  {rdvConfirmed && (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                      <div className="font-extrabold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        Demande de RDV préparée ({rdvConfirmed.ref})
                      </div>
                      <div className="text-emerald-800">
                        {rdvConfirmed.modeLabel} · {rdvConfirmed.date} à {rdvConfirmed.slot} ·{' '}
                        {rdvConfirmed.interlocutor}
                      </div>
                    </div>
                  )}

                  {/* Format du RDV */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-2">
                      Format du rendez-vous
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {RDV_MODES.map((m) => {
                        const Icon = m.icon;
                        const active = rdv.mode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setRdv({ ...rdv, mode: m.id })}
                            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                              active
                                ? 'bg-[#0A192F] text-white border-[#1B4F8A] shadow-sm'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B4F8A]/50'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                active ? 'text-amber-400' : 'text-[#1B4F8A]'
                              }`}
                            />
                            <span className="text-xs font-bold leading-tight">{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date & créneau */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Date souhaitée *
                      </label>
                      <input
                        type="date"
                        required
                        min={getTomorrowDate()}
                        value={rdv.date}
                        onChange={(e) => setRdv({ ...rdv, date: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Créneau horaire
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {RDV_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setRdv({ ...rdv, slot })}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                              rdv.slot === slot
                                ? 'bg-[#1B4F8A] text-white border-[#1B4F8A]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B4F8A]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interlocuteur */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Interlocuteur souhaité
                    </label>
                    <select
                      value={rdv.interlocutor}
                      onChange={(e) => setRdv({ ...rdv, interlocutor: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    >
                      {RDV_CONTACTS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Coordonnées demandeur */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={rdv.name}
                      onChange={(e) => setRdv({ ...rdv, name: e.target.value })}
                      placeholder="Nom complet *"
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    />
                    <input
                      type="text"
                      value={rdv.company}
                      onChange={(e) => setRdv({ ...rdv, company: e.target.value })}
                      placeholder="Société / organisme"
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    />
                    <input
                      type="tel"
                      required
                      value={rdv.phone}
                      onChange={(e) => setRdv({ ...rdv, phone: e.target.value })}
                      placeholder="Téléphone *"
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={rdv.subject}
                    onChange={(e) => setRdv({ ...rdv, subject: e.target.value })}
                    placeholder="Objet du rendez-vous (construction bâtiment, hangar, génie civil, visite de site...)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                  />

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white font-bold text-sm shadow-md transition-all"
                  >
                    <Calendar className="w-4 h-4" />
                    Confirmer ma demande de RDV
                  </button>
                </form>
              )}

              {/* ONGLET CONSULTATION MARCHÉ */}
              {activeTab === 'message' && (
                <form onSubmit={handleSubmitContact} className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F]">
                      Consulter pour un marché ou un chantier
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Réponse rapide de notre direction technique sous 24 heures ouvrées.
                    </p>
                  </div>

                  {sent && (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Votre demande a été préparée et transmise vers WhatsApp SB-S GROUP.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Nom complet *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Société / organisme</label>
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Téléphone *</label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Domaine concerné</label>
                    <select
                      value={form.domain}
                      onChange={(e) => setForm({ ...form, domain: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    >
                      <option>Bâtiment</option>
                      <option>Travaux publics &amp; VRD</option>
                      <option>Constructions métalliques</option>
                      <option>Ouvrages d’art</option>
                      <option>Hydraulique &amp; assainissement</option>
                      <option>Énergie &amp; industrie</option>
                      <option>Plomberie &amp; aménagements</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Description du projet *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Décrivez votre ouvrage, sa localisation et l’échéance souhaitée..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white font-bold text-sm shadow-md transition-all"
                  >
                    <Send className="w-4 h-4" />
                    Envoyer la demande
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
