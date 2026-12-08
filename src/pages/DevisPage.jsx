import React, { useState, useRef } from 'react';
import {
  FileSpreadsheet,
  FileText,
  FileCheck2,
  GanttChartSquare,
  Upload,
  Trash2,
  CheckCircle2,
  Send,
  Mail,
  Building2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { PageHero, Reveal } from '../components/MotionEffects';
import { useSbsData } from '../context/SbsDataContext';

const ALLOWED_EXTS = ['.xlsx', '.xls', '.docx', '.doc', '.pdf', '.mpp', '.zip'];

const TOOL_ICONS = {
  excel: FileSpreadsheet,
  word: FileText,
  pdf: FileCheck2,
  msproject: GanttChartSquare,
};

const TOOL_STYLES = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

function getFileBadge(name) {
  const lower = name.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls'))
    return { label: 'EXCEL', cls: 'bg-emerald-100 text-emerald-800' };
  if (lower.endsWith('.docx') || lower.endsWith('.doc'))
    return { label: 'WORD', cls: 'bg-blue-100 text-blue-800' };
  if (lower.endsWith('.pdf')) return { label: 'PDF', cls: 'bg-rose-100 text-rose-800' };
  if (lower.endsWith('.mpp')) return { label: 'MS PROJECT', cls: 'bg-indigo-100 text-indigo-800' };
  return { label: 'ARCHIVE', cls: 'bg-slate-200 text-slate-700' };
}

export default function DevisPage() {
  const {
    company: SBS_COMPANY,
    workTools: SBS_WORK_TOOLS,
    domains: SBS_DOMAINS,
  } = useSbsData();
  const fileInputRef = useRef(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [domain, setDomain] = useState(SBS_DOMAINS[0]?.title || 'Bâtiment');
  const [location, setLocation] = useState('Dakar');
  const [deadline, setDeadline] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);

  const addFiles = (fileList) => {
    setErrorMsg('');
    const valid = [];
    Array.from(fileList).forEach((f) => {
      const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
      if (!ALLOWED_EXTS.includes(ext)) {
        setErrorMsg(
          `Format non pris en charge : ${f.name}. Formats acceptés : Excel (.xlsx, .xls), Word (.docx, .doc), PDF (.pdf), MS Project (.mpp) ou ZIP.`
        );
        return;
      }
      if (f.size > 15 * 1024 * 1024) {
        setErrorMsg(`Fichier trop volumineux (> 15 Mo) : ${f.name}`);
        return;
      }
      valid.push(f);
    });
    if (valid.length) setFiles((prev) => [...prev, ...valid]);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const buildSummaryText = (aoId) => {
    const fileNames = files.length ? files.map((f) => f.name).join(', ') : 'À transmettre par email';
    return [
      'Bonjour SB-S GROUP (bureau des méthodes & service commercial),',
      `Dépôt de cahier d'offres (DAO) · Réf : ${aoId}`,
      reference ? `Référence marché : ${reference}` : '',
      `Maître d'ouvrage / Société : ${clientName}`,
      `Téléphone : ${clientPhone}`,
      clientEmail ? `Email : ${clientEmail}` : '',
      `Domaine : ${domain}`,
      `Localisation : ${location}`,
      deadline ? `Date limite de remise : ${deadline}` : '',
      `Pièces jointes (Excel/Word/PDF/MS Project) : ${fileNames}`,
      notes ? `Précisions techniques : ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!clientName.trim() || !clientPhone.trim()) {
      setErrorMsg('Veuillez renseigner votre nom / société et votre numéro de téléphone.');
      return;
    }

    setSubmitting(true);
    try {
      const attachments = [];
      for (const f of files) {
        const fileBase64 = await fileToBase64(f);
        attachments.push({ fileName: f.name, fileBase64 });
      }

      const res = await fetch('/api/cahiers-offres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          clientEmail: clientEmail.trim(),
          domain,
          location: location.trim(),
          deadline,
          reference: reference.trim(),
          notes: notes.trim(),
          attachments,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "Erreur lors de l'enregistrement du cahier d'offres.");
        return;
      }

      const dossier = json.dossier;
      setSubmittedRef({
        id: dossier.id,
        summary: buildSummaryText(dossier.id),
        filesCount: (dossier.files || []).length,
        savedFiles: dossier.files || [],
      });
      setFiles([]);
      setReference('');
      setNotes('');
    } catch {
      setErrorMsg("Impossible de joindre le serveur de réception des cahiers d'offres.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageHero
        badge="Bureau des méthodes · Excel · Word · PDF · MS Project"
        title="Déposez votre"
        highlight="cahier d’offres (DAO)"
        subtitle="Chez SB-S GROUP, chaque étude de prix et mémoire technique est élaboré directement à partir de votre cahier d’offres client. Transmettez vos pièces Excel, Word, PDF ou MS Project à notre bureau des méthodes."
        breadcrumb="Cahier d’offres (DAO)"
        bgImage="/img/hero-devis.jpg"
        stats={[
          { label: 'Outils de travail', value: '4 formats' },
          { label: 'Corps d’état couverts', value: '08' },
          { label: 'Accusé de réception', value: 'Immédiat' },
        ]}
      />

      {/* Nos 4 outils de travail officiels */}
      <section className="py-10 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-bold tracking-wider text-[#1B4F8A]">
              Environnement de travail SB-S GROUP
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F] mt-1">
              Nos outils d’étude de prix et de planification
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SBS_WORK_TOOLS.map((tool) => {
              const Icon = TOOL_ICONS[tool.id] || FileText;
              const style = TOOL_STYLES[tool.color] || TOOL_STYLES.blue;
              return (
                <div
                  key={tool.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2.5 hover:border-[#1B4F8A]/50 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${style}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tool.badge}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{tool.ext}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0A192F]">{tool.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{tool.usage}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formulaire de dépôt de cahier d'offres */}
      <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm space-y-7"
          >
            <div className="border-b border-slate-100 pb-5">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#1B4F8A]" />
                <h2 className="text-xl font-extrabold text-[#0A192F]">
                  Transmission de votre Dossier d’Appel d’Offres
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                Renseignez vos coordonnées et joignez vos fichiers (DQE/BPU Excel, CCTP Word, plans
                PDF, planning MS Project). Votre dossier est traité par le bureau des méthodes &amp;
                service commercial (Mme Mareme DIOP).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Maître d’ouvrage / Société *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex. : Groupe industriel, cabinet ou institution"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Téléphone / WhatsApp *
                </label>
                <input
                  type="text"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+221 77 000 00 00"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Email professionnel *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="achats@entreprise.sn"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Domaine principal des travaux *
                </label>
                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                >
                  {SBS_DOMAINS.map((d) => (
                    <option key={d.id} value={d.title}>
                      {d.title} — {d.subtitle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Localisation du chantier *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex. : Dakar, Diamniadio, Thiès..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Référence de l’appel d’offres
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex. : DAO-2026-014"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1B4F8A]" />
                    Date limite de remise
                  </span>
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
                />
              </div>
            </div>

            {/* Zone Drag & Drop pour les pièces du Cahier d'Offres */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Pièces du cahier d’offres (Excel, Word, PDF, MS Project, ZIP)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer?.files) addFiles(e.dataTransfer.files);
                }}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition ${
                  dragOver
                    ? 'border-[#1B4F8A] bg-sky-50'
                    : 'border-slate-300 bg-slate-50 hover:border-[#1B4F8A]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".xlsx,.xls,.docx,.doc,.pdf,.mpp,.zip"
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-[#1B4F8A]/10 text-[#1B4F8A] flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-[#0A192F]">
                  Cliquez pour sélectionner ou glissez-déposez votre cahier d’offres
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Formats acceptés : <strong>.xlsx, .xls</strong> (Excel) ·{' '}
                  <strong>.docx, .doc</strong> (Word) · <strong>.pdf</strong> ·{' '}
                  <strong>.mpp</strong> (MS Project) · <strong>.zip</strong> — Max 15 Mo / fichier
                </p>
              </div>

              {files.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {files.map((f, idx) => {
                    const badge = getFileBadge(f.name);
                    const sizeLabel =
                      f.size > 1024 * 1024
                        ? `${(f.size / (1024 * 1024)).toFixed(2)} Mo`
                        : `${Math.max(1, Math.round(f.size / 1024))} Ko`;
                    return (
                      <li
                        key={`${f.name}-${idx}`}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] shrink-0 ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                          <span className="font-semibold text-slate-800 truncate">{f.name}</span>
                          <span className="text-slate-400 shrink-0">({sizeLabel})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                          aria-label="Retirer ce fichier"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Objet du marché &amp; remarques techniques
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Précisez les lots concernés, la date de visite de site ou toute exigence technique particulière..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-colors"
            >
              <Send className="w-4 h-4" />
              {submitting
                ? 'Réception et vérification sécurisée en cours...'
                : 'Transmettre mon cahier d’offres au bureau des méthodes'}
            </button>

            {submittedRef && (
              <div className="animate-drawer-enter rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Cahier d’offres réceptionné sur le serveur — Réf. {submittedRef.id}
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Votre dossier ({submittedRef.filesCount} pièce(s) vérifiée(s) et archivée(s)) est
                  désormais disponible dans l’espace direction &amp; bureau des méthodes (Mme Mareme
                  DIOP).
                </p>
                {submittedRef.savedFiles && submittedRef.savedFiles.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {submittedRef.savedFiles.map((sf) => (
                      <li
                        key={sf.storedName}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs"
                      >
                        <span className="font-semibold text-slate-800 truncate">
                          {sf.originalName}{' '}
                          <span className="text-slate-400 font-normal">({sf.sizeLabel})</span>
                        </span>
                        <a
                          href={sf.downloadUrl}
                          className="text-[#1B4F8A] font-bold hover:underline shrink-0"
                        >
                          Vérifier ↓
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={`https://wa.me/${SBS_COMPANY.whatsapp}?text=${encodeURIComponent(
                      submittedRef.summary
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <Send className="w-4 h-4" />
                    Notifier sur WhatsApp (bureau des méthodes)
                  </a>
                  <a
                    href={`mailto:${SBS_COMPANY.email}?subject=${encodeURIComponent(
                      `Cahier d'offres ${submittedRef.id} : ${clientName}`
                    )}&body=${encodeURIComponent(submittedRef.summary)}`}
                    className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white text-xs font-bold"
                  >
                    <Mail className="w-4 h-4" />
                    Doubler par email ({SBS_COMPANY.email})
                  </a>
                </div>
              </div>
            )}
          </form>
        </Reveal>
      </section>
    </div>
  );
}
