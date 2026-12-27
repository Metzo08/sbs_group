import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CalendarCheck,
  FolderArchive,
  FileText,
  Plus,
  Search,
  Download,
  FileDown,
  Printer,
  Trash2,
  Edit3,
  Star,
  CheckCircle2,
  Clock,
  Archive,
  RefreshCw,
  X,
  FolderUp,
  Upload,
  FileSpreadsheet,
} from 'lucide-react';
import {
  formatFcfa,
  computeClientTotals,
  numberToFrenchWords,
  exportOfferToDocx,
  exportOfferToPdfPrint,
  exportOfferToExcel,
  exportMondayRegisterCsv,
} from '../utils/offerDocuments';

const MONTHS = [
  { index: 1, label: 'Janvier', short: 'Jan' },
  { index: 2, label: 'Février', short: 'Fév' },
  { index: 3, label: 'Mars', short: 'Mar' },
  { index: 4, label: 'Avril', short: 'Avr' },
  { index: 5, label: 'Mai', short: 'Mai' },
  { index: 6, label: 'Juin', short: 'Juin' },
  { index: 7, label: 'Juillet', short: 'Juil' },
  { index: 8, label: 'Août', short: 'Août' },
  { index: 9, label: 'Septembre', short: 'Sep' },
  { index: 10, label: 'Octobre', short: 'Oct' },
  { index: 11, label: 'Novembre', short: 'Nov' },
  { index: 12, label: 'Décembre', short: 'Déc' },
];

const DOC_TYPES = [
  { value: 'DAO', label: 'DAO', example: 'DAO N°00-2026' },
  { value: 'DEVIS', label: 'DEVIS', example: 'DEVIS N°00-2026' },
  { value: 'OFFRE TECHNIQUE ET FINANCIERE', label: 'OFFRE TECHNIQUE ET FINANCIÈRE', example: 'OFFRE TECHNIQUE ET FINANCIERE N°00-2026' },
];

const EMPTY_REGISTER_FORM = {
  id: null,
  year: new Date().getFullYear(),
  month_index: new Date().getMonth() + 1,
  intitule: '',
  client_pays: '',
  date_depot: '',
  delai_modification: '',
  montant_htva: '',
  observations: '',
  offre_envoyee: 'EN COURS',
  offre_retenue: 'En attente',
  contact_client: '',
  relance: '',
  monday_priority: true,
};

function createEmptyEditorForm(docType = 'OFFRE TECHNIQUE ET FINANCIERE') {
  const today = new Date().toISOString().slice(0, 10);
  const year = Number(today.slice(0, 4)) || 2026;
  return {
    id: null,
    registre_id: null,
    doc_type: docType,
    doc_year: year,
    seq_number: 1,
    reference_code: `${docType} N°01-${year}`,
    doc_date: today,
    intitule: '',
    client_name: '',
    client_contact: '',
    location: 'Dakar, Sénégal',
    delai_execution: '30 jours calendaires',
    validite_offre: '30 jours',
    conditions_paiement: '40% à la commande, 40% à l’avancement, 20% à la réception',
    presentation_technique:
      'Exécution des travaux conformément aux normes Eurocodes / DTU en vigueur au Sénégal, avec mobilisation complète des équipes techniques SB-S GROUP et contrôle qualité SB-S LABO.',
    items: [
      { code: '1.1', designation: 'Installation de chantier et mobilisation', unite: 'FF', quantite: 1, prixUnitaire: 0 },
    ],
    apply_tva: true,
    tva_rate: 18,
    status: 'Brouillon',
  };
}

export default function OffersSuiteAdmin({ mode = 'planning' }) {
  // mode: 'planning' | 'archives' | 'editor'
  const [subMode, setSubMode] = useState(mode);
  useEffect(() => {
    setSubMode(mode);
  }, [mode]);

  // ── State Registre du Lundi ─────────────────────────────────────────────
  const [offres, setOffres] = useState([]);
  const [loadingReg, setLoadingReg] = useState(false);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('monday'); // 'monday' | 'all' | '1'..'12'
  const [regSearch, setRegSearch] = useState('');
  const [showRegModal, setShowRegModal] = useState(false);
  const [regForm, setRegForm] = useState(EMPTY_REGISTER_FORM);
  const [savingReg, setSavingReg] = useState(false);

  // ── State Archives & Éditeur Word/PDF ───────────────────────────────────
  const [archives, setArchives] = useState([]);
  const [loadingArc, setLoadingArc] = useState(false);
  const [arcTypeFilter, setArcTypeFilter] = useState('all');
  const [arcStatusFilter, setArcStatusFilter] = useState('all');
  const [arcSearch, setArcSearch] = useState('');

  const [editorForm, setEditorForm] = useState(() => createEmptyEditorForm());
  const [savingDoc, setSavingDoc] = useState(false);
  const [feedback, setFeedback] = useState('');

  // ── Chargement par dossier DAO / Devis & Remplacement Offre (PDF / Word / Excel) ──
  const [daoFolders, setDaoFolders] = useState(() => {
    try {
      const raw = localStorage.getItem('sbs_group_dao_folders_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [folderCategory, setFolderCategory] = useState('DAO');
  const [folderClient, setFolderClient] = useState('');
  const [uploadingFolder, setUploadingFolder] = useState(false);

  const [offerFilesMap, setOfferFilesMap] = useState(() => {
    try {
      const raw = localStorage.getItem('sbs_group_offer_files_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const persistDaoFolders = (next) => {
    setDaoFolders(next);
    try {
      localStorage.setItem('sbs_group_dao_folders_v1', JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const persistOfferFilesMap = (next) => {
    setOfferFilesMap(next);
    try {
      localStorage.setItem('sbs_group_offer_files_v1', JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const detectFileFormat = (name = '') => {
    const low = name.toLowerCase();
    if (low.endsWith('.pdf')) return 'PDF';
    if (low.endsWith('.doc') || low.endsWith('.docx')) return 'Word';
    if (low.endsWith('.xls') || low.endsWith('.xlsx') || low.endsWith('.csv')) return 'Excel';
    return 'Autre';
  };

  const readFileAsDataUrlSafe = (file, maxBytes = 1_500_000) =>
    new Promise((resolve) => {
      if (!file || file.size > maxBytes) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const handleDaoFolderUpload = async (e) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;
    setUploadingFolder(true);
    try {
      const firstRel = fileList[0].webkitRelativePath || '';
      const inferredName = firstRel.includes('/')
        ? firstRel.split('/')[0]
        : `Dossier_${folderCategory}_${new Date().toISOString().slice(0, 10)}`;

      const files = [];
      for (const f of fileList) {
        const dataUrl = await readFileAsDataUrlSafe(f, 800_000);
        files.push({
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: f.name,
          relativePath: f.webkitRelativePath || f.name,
          size: f.size,
          format: detectFileFormat(f.name),
          dataUrl,
          addedAt: new Date().toISOString(),
        });
      }

      const newFolder = {
        id: `dao-dir-${Date.now()}`,
        folderName: inferredName,
        category: folderCategory,
        client: folderClient.trim() || 'Client SB-S GROUP',
        files,
        createdAt: new Date().toISOString(),
      };
      persistDaoFolders([newFolder, ...daoFolders]);
      setFolderClient('');
      flash(`Dossier « ${inferredName} » archivé (${files.length} fichier(s)).`);
    } finally {
      setUploadingFolder(false);
      e.target.value = '';
    }
  };

  const deleteDaoFolder = (id) => {
    persistDaoFolders(daoFolders.filter((d) => d.id !== id));
    flash('Dossier DAO supprimé des archives.');
  };

  const handleReplaceOfferFile = async (e, expectedFormat) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const refKey = editorForm.reference_code || `OFFRE-${Date.now()}`;
    const detected = detectFileFormat(file.name);
    const dataUrl = await readFileAsDataUrlSafe(file, 2_500_000);

    // Si CSV, proposer d'importer automatiquement les lignes dans le DQE
    if (file.name.toLowerCase().endsWith('.csv')) {
      try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        const parsedItems = [];
        for (let i = 1; i < lines.length; i += 1) {
          const cols = lines[i].split(/[;,]/).map((c) => c.replace(/^"|"$/g, '').trim());
          if (cols.length >= 2 && cols[1]) {
            parsedItems.push({
              code: cols[0] || `1.${i}`,
              designation: cols[1],
              unite: cols[2] || 'FF',
              quantite: Number(String(cols[3] || '1').replace(',', '.')) || 1,
              prixUnitaire: Number(String(cols[4] || '0').replace(/\s/g, '').replace(',', '.')) || 0,
            });
          }
        }
        if (parsedItems.length > 0) {
          setEditorForm((prev) => ({ ...prev, items: parsedItems }));
        }
      } catch {
        // ignore CSV parse error
      }
    }

    const entry = {
      name: file.name,
      format: expectedFormat || detected,
      size: file.size,
      dataUrl,
      replacedAt: new Date().toISOString(),
    };
    persistOfferFilesMap({ ...offerFilesMap, [refKey]: entry });
    flash(`Offre remplacée par le fichier ${entry.format} : ${file.name}`);
    e.target.value = '';
  };

  const removeReplacedOfferFile = (refKey) => {
    const next = { ...offerFilesMap };
    delete next[refKey];
    persistOfferFilesMap(next);
    flash('Fichier joint retiré de cette offre.');
  };

  const formatBytes = (b = 0) => {
    if (b < 1024) return `${b} o`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} Ko`;
    return `${(b / (1024 * 1024)).toFixed(2)} Mo`;
  };

  const flash = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 4000);
  };

  const loadRegistre = useCallback(async () => {
    setLoadingReg(true);
    try {
      const qs = new URLSearchParams();
      if (selectedYear !== 'all') qs.set('year', selectedYear);
      const res = await fetch(`/api/offres-registre?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setOffres(Array.isArray(json.offres) ? json.offres : []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingReg(false);
    }
  }, [selectedYear]);

  const loadArchives = useCallback(async () => {
    setLoadingArc(true);
    try {
      const res = await fetch('/api/offres-archives');
      if (res.ok) {
        const json = await res.json();
        setArchives(Array.isArray(json.archives) ? json.archives : []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingArc(false);
    }
  }, []);

  useEffect(() => {
    loadRegistre();
    loadArchives();
  }, [loadRegistre, loadArchives]);

  const fetchNextRef = async (docType, docDateStr) => {
    const year = Number(String(docDateStr || '').slice(0, 4)) || new Date().getFullYear();
    try {
      const res = await fetch(`/api/offres-archives/next-ref?docType=${encodeURIComponent(docType)}&year=${year}`);
      if (res.ok) {
        const json = await res.json();
        return { seqNumber: json.seqNumber, referenceCode: json.referenceCode, docYear: year };
      }
    } catch {
      // fallback
    }
    return { seqNumber: 1, referenceCode: `${docType} N°01-${year}`, docYear: year };
  };

  // ── Filtrage Registre ───────────────────────────────────────────────────
  const filteredOffres = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return offres.filter((o) => {
      if (selectedMonth === 'monday') {
        const isMonday =
          o.monday_priority ||
          o.offre_envoyee === 'EN COURS' ||
          String(o.offre_retenue || '').toLowerCase().includes('susceptible') ||
          String(o.offre_retenue || '').toLowerCase().includes('attente');
        if (!isMonday) return false;
      } else if (selectedMonth !== 'all') {
        if (Number(o.month_index) !== Number(selectedMonth)) return false;
      }
      if (!q) return true;
      return [o.intitule, o.client_pays, o.observations, o.offre_retenue, o.contact_client, o.relance]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [offres, selectedMonth, regSearch]);

  const regStats = useMemo(() => {
    const total = offres.length;
    const envoyees = offres.filter((o) => String(o.offre_envoyee).toUpperCase().includes('ENVOYER') && !String(o.offre_envoyee).toUpperCase().includes('NON')).length;
    const retenues = offres.filter((o) => String(o.offre_retenue).toUpperCase().includes('RETENUE') && !String(o.offre_retenue).toUpperCase().includes('NON') && !String(o.offre_retenue).toUpperCase().includes('SUSCEPTIBLE')).length;
    const susceptibles = offres.filter((o) => String(o.offre_retenue).toLowerCase().includes('susceptible') || o.offre_envoyee === 'EN COURS').length;
    const montantTotal = offres.reduce((acc, o) => acc + (Number(o.montant_htva) || 0), 0);
    return { total, envoyees, retenues, susceptibles, montantTotal };
  }, [offres]);

  // ── Actions CRUD Registre ───────────────────────────────────────────────
  const openNewReg = () => {
    const m = selectedMonth !== 'all' && selectedMonth !== 'monday' ? Number(selectedMonth) : (new Date().getMonth() + 1);
    setRegForm({ ...EMPTY_REGISTER_FORM, year: Number(selectedYear) || 2026, month_index: m });
    setShowRegModal(true);
  };

  const openEditReg = (row) => {
    setRegForm({
      id: row.id,
      year: row.year || 2026,
      month_index: row.month_index || 1,
      intitule: row.intitule || '',
      client_pays: row.client_pays || '',
      date_depot: row.date_depot || '',
      delai_modification: row.delai_modification || '',
      montant_htva: row.montant_htva || '',
      observations: row.observations || '',
      offre_envoyee: row.offre_envoyee || 'EN COURS',
      offre_retenue: row.offre_retenue || '',
      contact_client: row.contact_client || '',
      relance: row.relance || '',
      monday_priority: Boolean(row.monday_priority),
    });
    setShowRegModal(true);
  };

  const saveRegForm = async (e) => {
    e.preventDefault();
    if (!regForm.intitule.trim()) return;
    setSavingReg(true);
    try {
      const isEdit = Boolean(regForm.id);
      const url = isEdit ? `/api/offres-registre/${encodeURIComponent(regForm.id)}` : '/api/offres-registre';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...regForm, montant_htva: Number(regForm.montant_htva) || 0 }),
      });
      if (res.ok) {
        await loadRegistre();
        setShowRegModal(false);
        flash(isEdit ? 'Ligne du registre mise à jour.' : 'Nouvelle offre ajoutée au planning du lundi.');
      }
    } finally {
      setSavingReg(false);
    }
  };

  const toggleMondayPriority = async (row) => {
    const nextVal = !row.monday_priority;
    setOffres((prev) => prev.map((o) => (o.id === row.id ? { ...o, monday_priority: nextVal } : o)));
    await fetch(`/api/offres-registre/${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ monday_priority: nextVal }),
    }).catch(() => {});
  };

  const quickUpdateField = async (row, patch) => {
    setOffres((prev) => prev.map((o) => (o.id === row.id ? { ...o, ...patch } : o)));
    await fetch(`/api/offres-registre/${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const deleteRegRow = async (id) => {
    if (!window.confirm("Supprimer cette ligne du registre des appels d'offres ?")) return;
    const res = await fetch(`/api/offres-registre/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setOffres((prev) => prev.filter((o) => o.id !== id));
      flash('Offre retirée du registre.');
    }
  };

  // ── Lancer l'éditeur Word/PDF depuis une ligne du planning ──────────────
  const openEditorFromRegister = async (row, docType = 'OFFRE TECHNIQUE ET FINANCIERE') => {
    const today = new Date().toISOString().slice(0, 10);
    const next = await fetchNextRef(docType, today);
    setEditorForm({
      ...createEmptyEditorForm(docType),
      registre_id: row.id,
      doc_type: docType,
      doc_year: next.docYear,
      seq_number: next.seqNumber,
      reference_code: next.referenceCode,
      doc_date: today,
      intitule: row.intitule || '',
      client_name: row.client_pays || '',
      client_contact: row.contact_client || '',
      items: [
        {
          code: '1.1',
          designation: row.intitule || 'Travaux selon cahier des charges',
          unite: 'FF',
          quantite: 1,
          prixUnitaire: Number(row.montant_htva) || 0,
        },
      ],
    });
    setSubMode('editor');
  };

  const openNewOfferEditor = async (docType = 'OFFRE TECHNIQUE ET FINANCIERE') => {
    const today = new Date().toISOString().slice(0, 10);
    const next = await fetchNextRef(docType, today);
    setEditorForm({
      ...createEmptyEditorForm(docType),
      doc_type: docType,
      doc_year: next.docYear,
      seq_number: next.seqNumber,
      reference_code: next.referenceCode,
      doc_date: today,
    });
    setSubMode('editor');
  };

  const openExistingArchiveInEditor = (arc) => {
    setEditorForm({
      id: arc.id,
      registre_id: arc.registre_id || null,
      doc_type: arc.doc_type || 'OFFRE TECHNIQUE ET FINANCIERE',
      doc_year: arc.doc_year || 2026,
      seq_number: arc.seq_number || 1,
      reference_code: arc.reference_code,
      doc_date: String(arc.doc_date || new Date().toISOString()).slice(0, 10),
      intitule: arc.intitule || '',
      client_name: arc.client_name || '',
      client_contact: arc.client_contact || '',
      location: arc.location || 'Dakar, Sénégal',
      delai_execution: arc.delai_execution || '30 jours calendaires',
      validite_offre: arc.validite_offre || '30 jours',
      conditions_paiement: arc.conditions_paiement || '',
      presentation_technique: arc.presentation_technique || '',
      items: Array.isArray(arc.items) && arc.items.length > 0 ? arc.items : [{ code: '1.1', designation: '', unite: 'FF', quantite: 1, prixUnitaire: 0 }],
      apply_tva: arc.apply_tva !== undefined ? Boolean(arc.apply_tva) : true,
      tva_rate: Number(arc.tva_rate) || 18,
      status: arc.status || 'Brouillon',
    });
    setSubMode('editor');
  };

  const handleDocTypeOrDateChange = async (nextType, nextDate) => {
    if (editorForm.id) {
      setEditorForm((prev) => ({ ...prev, doc_type: nextType, doc_date: nextDate }));
      return;
    }
    const next = await fetchNextRef(nextType, nextDate);
    setEditorForm((prev) => ({
      ...prev,
      doc_type: nextType,
      doc_date: nextDate,
      doc_year: next.docYear,
      seq_number: next.seqNumber,
      reference_code: next.referenceCode,
    }));
  };

  const saveOfferDocument = async (forceStatus = null) => {
    if (!editorForm.intitule.trim()) {
      flash("Veuillez saisir l'intitulé de l'offre avant d'enregistrer.");
      return null;
    }
    setSavingDoc(true);
    try {
      const isEdit = Boolean(editorForm.id);
      const status = forceStatus || editorForm.status;
      const url = isEdit ? `/api/offres-archives/${encodeURIComponent(editorForm.id)}` : '/api/offres-archives';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editorForm, status }),
      });
      const json = await res.json();
      if (res.ok && json.archive) {
        setEditorForm((prev) => ({
          ...prev,
          id: json.archive.id,
          reference_code: json.archive.reference_code,
          seq_number: json.archive.seq_number,
          status: json.archive.status,
        }));
        await loadArchives();
        flash(`Document ${json.archive.reference_code} enregistré (${json.archive.status}).`);
        return json.archive;
      }
      flash(json.error || "Erreur lors de l'enregistrement.");
      return null;
    } finally {
      setSavingDoc(false);
    }
  };

  const archiveToggle = async (arc) => {
    const nextStatus = arc.status === 'Archivée' ? 'Validée' : 'Archivée';
    const res = await fetch(`/api/offres-archives/${encodeURIComponent(arc.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadArchives();
      flash(`${arc.reference_code} passé au statut « ${nextStatus} ».`);
    }
  };

  const deleteArchive = async (arc) => {
    if (!window.confirm(`Supprimer définitivement ${arc.reference_code} ?`)) return;
    const res = await fetch(`/api/offres-archives/${encodeURIComponent(arc.id)}`, { method: 'DELETE' });
    if (res.ok) {
      setArchives((prev) => prev.filter((a) => a.id !== arc.id));
      flash(`${arc.reference_code} supprimé.`);
    }
  };

  const filteredArchives = useMemo(() => {
    const q = arcSearch.trim().toLowerCase();
    return archives.filter((a) => {
      if (arcTypeFilter !== 'all' && a.doc_type !== arcTypeFilter) return false;
      if (arcStatusFilter !== 'all' && a.status !== arcStatusFilter) return false;
      if (!q) return true;
      return [a.reference_code, a.intitule, a.client_name, a.doc_type, a.status].join(' ').toLowerCase().includes(q);
    });
  }, [archives, arcTypeFilter, arcStatusFilter, arcSearch]);

  const editorTotals = useMemo(
    () => computeClientTotals(editorForm.items, editorForm.apply_tva, editorForm.tva_rate),
    [editorForm.items, editorForm.apply_tva, editorForm.tva_rate]
  );

  const editorAmountWords = useMemo(() => {
    const val = editorForm.apply_tva ? editorTotals.montantTtc : editorTotals.montantHt;
    const w = numberToFrenchWords(val);
    return `${w.charAt(0).toUpperCase() + w.slice(1)} francs CFA ${editorForm.apply_tva ? 'TTC' : 'HTVA'}`;
  }, [editorForm.apply_tva, editorTotals]);

  const updateItem = (idx, field, value) => {
    setEditorForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)),
    }));
  };

  const addItem = () => {
    setEditorForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { code: `${prev.items.length + 1}.1`, designation: '', unite: 'FF', quantite: 1, prixUnitaire: 0 },
      ],
    }));
  };

  const removeItem = (idx) => {
    setEditorForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Sous-navigation interne de la Suite Offres */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubMode('planning')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
              subMode === 'planning' ? 'bg-[#c8102e] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CalendarCheck className="w-4 h-4" /> Planning du Lundi ({offres.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archives')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
              subMode === 'archives' ? 'bg-[#c8102e] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FolderArchive className="w-4 h-4" /> Archivage DAO / Devis / OTF ({archives.length})
          </button>
          <button
            type="button"
            onClick={() => openNewOfferEditor('OFFRE TECHNIQUE ET FINANCIERE')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
              subMode === 'editor' ? 'bg-[#0f172a] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" /> Rédiger une Offre (Word & PDF)
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            loadRegistre();
            loadArchives();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingReg || loadingArc ? 'animate-spin' : ''}`} /> Actualiser
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {feedback}
          </span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODULE 1 : PLANNING DES OFFRES (REVUE HEBDOMADAIRE DU LUNDI)
      ══════════════════════════════════════════════════════════════════════ */}
      {subMode === 'planning' && (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total Offres {selectedYear}</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{regStats.total}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Offres Envoyées</div>
              <div className="text-2xl font-extrabold text-blue-700 mt-1">{regStats.envoyees}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Offres Retenues</div>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">{regStats.retenues}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">En cours / Susceptibles</div>
              <div className="text-2xl font-extrabold text-amber-600 mt-1">{regStats.susceptibles}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 lg:col-span-1">
              <div className="text-[11px] font-bold uppercase text-slate-500">Volume Chiffré HTVA</div>
              <div className="text-lg font-extrabold text-[#c8102e] mt-1">{formatFcfa(regStats.montantTotal)}</div>
            </div>
          </div>

          {/* Barre filtres + mois */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold bg-white"
                >
                  <option value="2026">Année 2026</option>
                  <option value="2027">Année 2027</option>
                  <option value="all">Toutes les années</option>
                </select>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Rechercher projet, client (SECCA, BOTO, GCO...)"
                    className="pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs w-72 max-w-full"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => exportMondayRegisterCsv(filteredOffres, `Planning_Offres_SBS_${selectedYear}_${selectedMonth}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" /> Export Excel (CSV)
                </button>
                <button
                  type="button"
                  onClick={openNewReg}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#c8102e] text-white text-xs font-bold hover:bg-red-700"
                >
                  <Plus className="w-4 h-4" /> Nouvelle offre au registre
                </button>
              </div>
            </div>

            {/* Onglets mensuels identiques aux feuilles Excel + Vue Lundi */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedMonth('monday')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                  selectedMonth === 'monday' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                ★ Revue du Lundi
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                  selectedMonth === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Toute l’année
              </button>
              {MONTHS.map((m) => (
                <button
                  key={m.index}
                  type="button"
                  onClick={() => setSelectedMonth(String(m.index))}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${
                    selectedMonth === String(m.index)
                      ? 'bg-[#c8102e] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.short}
                </button>
              ))}
            </div>
          </div>

          {/* Tableau Registre de Suivi des Appels d'Offres */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
                    <th className="p-3 w-12">Lundi</th>
                    <th className="p-3 w-14">N°</th>
                    <th className="p-3 min-w-[260px]">Intitulé du projet</th>
                    <th className="p-3 min-w-[140px]">Pays & Clients</th>
                    <th className="p-3 min-w-[110px]">Date dépôt</th>
                    <th className="p-3 min-w-[120px] text-right">Montant HTVA</th>
                    <th className="p-3 min-w-[130px]">Offre envoyée</th>
                    <th className="p-3 min-w-[155px]">Offre retenue</th>
                    <th className="p-3 min-w-[140px]">Observations / Relance</th>
                    <th className="p-3 text-right min-w-[165px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOffres.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-500">
                        Aucune offre trouvée pour ce filtre. Cliquez sur « Nouvelle offre au registre » pour en ajouter une.
                      </td>
                    </tr>
                  ) : (
                    filteredOffres.map((row) => {
                      const monthObj = MONTHS.find((m) => m.index === Number(row.month_index));
                      const isRetenue =
                        String(row.offre_retenue).toUpperCase().includes('RETENUE') &&
                        !String(row.offre_retenue).toUpperCase().includes('NON') &&
                        !String(row.offre_retenue).toUpperCase().includes('SUSCEPTIBLE');
                      const isSusceptible = String(row.offre_retenue).toLowerCase().includes('susceptible');

                      return (
                        <tr key={row.id} className="hover:bg-slate-50 transition">
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              title="Épingler pour la réunion du lundi"
                              onClick={() => toggleMondayPriority(row)}
                              className={`p-1 rounded ${row.monday_priority ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'}`}
                            >
                              <Star className="w-4 h-4" fill={row.monday_priority ? 'currentColor' : 'none'} />
                            </button>
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-700">
                            <div>{row.row_number}</div>
                            <div className="text-[10px] text-slate-400">{monthObj?.short || row.month_index}</div>
                          </td>
                          <td className="p-3 font-semibold text-slate-900">{row.intitule}</td>
                          <td className="p-3 font-bold text-slate-700">{row.client_pays || '—'}</td>
                          <td className="p-3 text-slate-600">{row.date_depot || '—'}</td>
                          <td className="p-3 text-right font-mono font-semibold text-slate-800">
                            {Number(row.montant_htva) > 0 ? formatFcfa(row.montant_htva) : '—'}
                          </td>
                          <td className="p-3">
                            <select
                              value={row.offre_envoyee || 'EN COURS'}
                              onChange={(e) => quickUpdateField(row, { offre_envoyee: e.target.value })}
                              className={`px-2 py-1 rounded text-[11px] font-bold border ${
                                row.offre_envoyee === 'ENVOYER'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : row.offre_envoyee === 'NON ENVOYER'
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              <option value="EN COURS">EN COURS</option>
                              <option value="ENVOYER">ENVOYÉE</option>
                              <option value="NON ENVOYER">NON ENVOYÉE</option>
                            </select>
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-block px-2 py-1 rounded text-[11px] font-bold ${
                                isRetenue
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isSusceptible
                                    ? 'bg-blue-100 text-blue-800'
                                    : row.offre_retenue
                                      ? 'bg-slate-100 text-slate-700'
                                      : 'text-slate-400'
                              }`}
                            >
                              {row.offre_retenue || 'En attente'}
                            </span>
                          </td>
                          <td className="p-3 text-slate-600">
                            {row.observations && <div>{row.observations}</div>}
                            {row.relance && <div className="text-[11px] text-[#c8102e] font-semibold mt-0.5">Relance : {row.relance}</div>}
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Rédiger l'offre Word / PDF liée"
                                onClick={() => openEditorFromRegister(row, 'OFFRE TECHNIQUE ET FINANCIERE')}
                                className="px-2 py-1 rounded bg-slate-900 text-white text-[11px] font-bold hover:bg-[#c8102e] transition"
                              >
                                Offre PDF
                              </button>
                              <button
                                type="button"
                                title="Modifier"
                                onClick={() => openEditReg(row)}
                                className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-slate-900"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Supprimer"
                                onClick={() => deleteRegRow(row.id)}
                                className="p-1.5 rounded border border-slate-200 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODULE 2 : ARCHIVAGE STRUCTURÉ (DAO / DEVIS / OFFRE TECHNIQUE ET FINANCIERE)
      ══════════════════════════════════════════════════════════════════════ */}
      {subMode === 'archives' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {['all', 'DAO', 'DEVIS', 'OFFRE TECHNIQUE ET FINANCIERE'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setArcTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    arcTypeFilter === t ? 'bg-[#c8102e] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t === 'all' ? 'Tous les types' : t}
                </button>
              ))}
              <select
                value={arcStatusFilter}
                onChange={(e) => setArcStatusFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="all">Tous les statuts</option>
                <option value="Brouillon">Brouillon</option>
                <option value="Validée">Validée</option>
                <option value="Envoyée au client">Envoyée au client</option>
                <option value="Archivée">Archivée</option>
              </select>
              <input
                type="text"
                value={arcSearch}
                onChange={(e) => setArcSearch(e.target.value)}
                placeholder="Rechercher référence (N°01-2026), client..."
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs w-64 max-w-full"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {DOC_TYPES.map((dt) => (
                <button
                  key={dt.value}
                  type="button"
                  onClick={() => openNewOfferEditor(dt.value)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-[#c8102e] transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Nouveau {dt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chargement par dossier complet (DAO / Devis / Offre) */}
          <div className="bg-slate-900 text-white rounded-xl p-5 space-y-4 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <FolderUp className="w-4 h-4 text-amber-400" />
                  Archivage DAO / Devis par dossier complet
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Importez tout un dossier (PDF, Word, Excel, plans, BPU) en conservant automatiquement sa structure et ses sous-fichiers.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-amber-300 text-[11px] font-bold">
                {daoFolders.length} dossier(s) archivé(s)
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <select
                value={folderCategory}
                onChange={(e) => setFolderCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
              >
                <option value="DAO">DAO (Appel d’offres)</option>
                <option value="Devis">Devis client</option>
                <option value="Offre technique">Offre technique</option>
                <option value="Offre financière">Offre financière</option>
              </select>
              <input
                type="text"
                value={folderClient}
                onChange={(e) => setFolderClient(e.target.value)}
                placeholder="Client / Maître d’ouvrage (ex : AGEROUTE, SOCOCIM...)"
                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-400"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#c8102e] hover:bg-red-700 text-white text-xs font-bold cursor-pointer transition">
                <FolderUp className="w-4 h-4" />
                {uploadingFolder ? 'Chargement du dossier...' : 'Charger un dossier complet'}
                <input
                  type="file"
                  className="hidden"
                  multiple
                  webkitdirectory=""
                  directory=""
                  onChange={handleDaoFolderUpload}
                />
              </label>
            </div>

            {daoFolders.length > 0 && (
              <div className="grid md:grid-cols-2 gap-3 pt-2">
                {daoFolders.map((dir) => (
                  <div key={dir.id} className="rounded-lg bg-slate-800/80 border border-slate-700 p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                            {dir.category}
                          </span>
                          <span className="text-xs font-extrabold text-white">{dir.folderName}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Client : {dir.client} · {dir.files.length} fichier(s) · {String(dir.createdAt || '').slice(0, 10)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDaoFolder(dir.id)}
                        className="p-1.5 rounded text-rose-400 hover:bg-rose-500/20"
                        title="Supprimer ce dossier"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="max-h-36 overflow-y-auto divide-y divide-slate-700/60 text-[11px]">
                      {dir.files.map((f) => (
                        <div key={f.id} className="py-1.5 flex items-center justify-between gap-2">
                          <span className="truncate text-slate-200" title={f.relativePath}>
                            <span className={`inline-block mr-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              f.format === 'PDF' ? 'bg-rose-500/20 text-rose-300' :
                              f.format === 'Word' ? 'bg-blue-500/20 text-blue-300' :
                              f.format === 'Excel' ? 'bg-emerald-500/20 text-emerald-300' :
                              'bg-slate-700 text-slate-300'
                            }`}>{f.format}</span>
                            {f.relativePath}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-slate-400 font-mono">{formatBytes(f.size)}</span>
                            {f.dataUrl && (
                              <a
                                href={f.dataUrl}
                                download={f.name}
                                className="text-sky-300 hover:underline font-semibold"
                              >
                                Ouvrir
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredArchives.length === 0 ? (
              <div className="md:col-span-2 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
                Aucun document archivé pour ce filtre. Créez un nouveau DAO, Devis ou Offre Technique et Financière ci-dessus.
              </div>
            ) : (
              filteredArchives.map((arc) => (
                <div
                  key={arc.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#c8102e]/50 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="px-2.5 py-1 rounded bg-slate-900 text-white font-mono text-xs font-bold">
                        {arc.reference_code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          arc.status === 'Archivée'
                            ? 'bg-slate-200 text-slate-700'
                            : arc.status === 'Envoyée au client'
                              ? 'bg-emerald-100 text-emerald-800'
                              : arc.status === 'Validée'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {arc.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">{arc.intitule}</h3>
                    <div className="text-xs text-slate-600 mt-1.5 space-y-0.5">
                      <div>
                        <strong>Client :</strong> {arc.client_name || '—'}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {String(arc.doc_date || '').slice(0, 10)}
                        </span>
                        <span>{arc.apply_tva ? 'Avec TVA 18%' : 'Hors Taxes (HT)'}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                      <span className="text-[11px] uppercase font-bold text-slate-500">
                        {arc.apply_tva ? 'Montant TTC' : 'Montant HTVA'}
                      </span>
                      <span className="font-mono font-extrabold text-[#c8102e] text-sm">
                        {formatFcfa(arc.apply_tva ? arc.montant_ttc : arc.montant_ht)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    {offerFilesMap[arc.reference_code] && (
                      <div className="w-full mb-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 flex items-center justify-between gap-2">
                        <span className="truncate">
                          <strong>Fichier {offerFilesMap[arc.reference_code].format} :</strong>{' '}
                          {offerFilesMap[arc.reference_code].name}
                        </span>
                        {offerFilesMap[arc.reference_code].dataUrl && (
                          <a
                            href={offerFilesMap[arc.reference_code].dataUrl}
                            download={offerFilesMap[arc.reference_code].name}
                            className="font-bold text-emerald-700 hover:underline shrink-0"
                          >
                            Télécharger
                          </a>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => exportOfferToDocx(arc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                    >
                      <FileDown className="w-3.5 h-3.5" /> Word (.docx)
                    </button>
                    <button
                      type="button"
                      onClick={() => exportOfferToExcel(arc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xls)
                    </button>
                    <button
                      type="button"
                      onClick={() => exportOfferToPdfPrint(arc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#c8102e] text-white text-xs font-bold hover:bg-red-700"
                    >
                      <Printer className="w-3.5 h-3.5" /> PDF Client
                    </button>
                    <button
                      type="button"
                      onClick={() => openExistingArchiveInEditor(arc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Éditer
                    </button>
                    <button
                      type="button"
                      onClick={() => archiveToggle(arc)}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-50"
                      title={arc.status === 'Archivée' ? 'Désarchiver' : 'Archiver'}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteArchive(arc)}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs hover:bg-rose-50 ml-auto"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODULE 3 : ÉDITEUR D'OFFRE WORD (.docx) & PDF PRÊT À ENVOYER AU CLIENT
      ══════════════════════════════════════════════════════════════════════ */}
      {subMode === 'editor' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#c8102e]">
                Logiciel d’édition & d’archivage SB-S GROUP
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{editorForm.reference_code}</h2>
              <p className="text-xs text-slate-500">
                La numérotation et la date s’incrémentent automatiquement par type (DAO, DEVIS, OFFRE TECHNIQUE ET FINANCIÈRE) et par année.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={savingDoc}
                onClick={() => saveOfferDocument('Validée')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" /> Enregistrer
              </button>
              <button
                type="button"
                disabled={savingDoc}
                onClick={() => saveOfferDocument('Archivée')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-60"
              >
                <Archive className="w-4 h-4" /> Archiver
              </button>
              <button
                type="button"
                onClick={() => exportOfferToDocx(editorForm)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                <FileDown className="w-4 h-4" /> Word (.docx)
              </button>
              <button
                type="button"
                onClick={() => exportOfferToExcel(editorForm)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
              >
                <FileSpreadsheet className="w-4 h-4" /> Excel (.xls)
              </button>
              <button
                type="button"
                onClick={() => exportOfferToPdfPrint(editorForm)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#c8102e] text-white text-xs font-bold hover:bg-red-700"
              >
                <Printer className="w-4 h-4" /> Convertir en PDF
              </button>
            </div>
          </div>

          {/* Changer / Remplacer l'offre technique et financière par PDF, Word ou Excel */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#c8102e]" />
                  Changer / Importer cette offre par fichier (PDF, Word ou Excel)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Remplacez ou joignez directement une offre prête au format PDF, Word (.doc/.docx) ou Excel (.xls/.xlsx/.csv). Un fichier CSV remplit automatiquement le bordereau DQE.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#c8102e] hover:bg-red-700 text-white text-xs font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" /> Par PDF
                  <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleReplaceOfferFile(e, 'PDF')} />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" /> Par Word
                  <input type="file" accept=".doc,.docx" className="hidden" onChange={(e) => handleReplaceOfferFile(e, 'Word')} />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" /> Par Excel
                  <input type="file" accept=".xls,.xlsx,.csv" className="hidden" onChange={(e) => handleReplaceOfferFile(e, 'Excel')} />
                </label>
              </div>
            </div>
            {offerFilesMap[editorForm.reference_code] && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-emerald-200 px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    {offerFilesMap[editorForm.reference_code].format}
                  </span>
                  <span className="font-semibold text-slate-900">{offerFilesMap[editorForm.reference_code].name}</span>
                  <span className="text-slate-400 font-mono text-[11px]">
                    ({formatBytes(offerFilesMap[editorForm.reference_code].size)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {offerFilesMap[editorForm.reference_code].dataUrl && (
                    <a
                      href={offerFilesMap[editorForm.reference_code].dataUrl}
                      download={offerFilesMap[editorForm.reference_code].name}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Télécharger
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeReplacedOfferFile(editorForm.reference_code)}
                    className="text-rose-600 font-bold hover:underline"
                  >
                    Retirer
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* En-tête document */}
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Type de document *</label>
              <select
                value={editorForm.doc_type}
                onChange={(e) => handleDocTypeOrDateChange(e.target.value, editorForm.doc_date)}
                disabled={Boolean(editorForm.id)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold bg-white disabled:bg-slate-100"
              >
                {DOC_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>
                    {dt.label} ({dt.example})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date du document *</label>
              <input
                type="date"
                value={editorForm.doc_date}
                onChange={(e) => handleDocTypeOrDateChange(editorForm.doc_type, e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Référence générée</label>
              <input
                type="text"
                value={editorForm.reference_code}
                onChange={(e) => setEditorForm((p) => ({ ...p, reference_code: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold text-[#c8102e]"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Objet / Intitulé de l’offre *</label>
              <input
                type="text"
                value={editorForm.intitule}
                onChange={(e) => setEditorForm((p) => ({ ...p, intitule: e.target.value }))}
                placeholder="Ex : Travaux de génie civil et construction de hangar industriel..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Statut</label>
              <select
                value={editorForm.status}
                onChange={(e) => setEditorForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold bg-white"
              >
                <option value="Brouillon">Brouillon</option>
                <option value="Validée">Validée</option>
                <option value="Envoyée au client">Envoyée au client</option>
                <option value="Archivée">Archivée</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Client / Maître d’ouvrage *</label>
              <input
                type="text"
                value={editorForm.client_name}
                onChange={(e) => setEditorForm((p) => ({ ...p, client_name: e.target.value }))}
                placeholder="Ex : SECCA SA, SOCOCIM SA, VINCI..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact client</label>
              <input
                type="text"
                value={editorForm.client_contact}
                onChange={(e) => setEditorForm((p) => ({ ...p, client_contact: e.target.value }))}
                placeholder="Téléphone / Email / Interlocuteur"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Lieu / Site</label>
              <input
                type="text"
                value={editorForm.location}
                onChange={(e) => setEditorForm((p) => ({ ...p, location: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Méthodologie & Spécifications techniques (inclus dans le Word et le PDF)
            </label>
            <textarea
              rows={3}
              value={editorForm.presentation_technique}
              onChange={(e) => setEditorForm((p) => ({ ...p, presentation_technique: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          {/* Tableau DQE / BPU */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold uppercase text-slate-900">
                Bordereau des Prix Unitaires / DQE
              </h3>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editorForm.apply_tva}
                    onChange={(e) => setEditorForm((p) => ({ ...p, apply_tva: e.target.checked }))}
                    className="rounded border-slate-300 text-[#c8102e]"
                  />
                  Appliquer la TVA (18%)
                </label>
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-[#c8102e]"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter une ligne
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[11px]">
                    <th className="p-2 w-20 text-left">N°</th>
                    <th className="p-2 text-left">Désignation des prestations</th>
                    <th className="p-2 w-20">Unité</th>
                    <th className="p-2 w-24 text-right">Quantité</th>
                    <th className="p-2 w-36 text-right">P.U. HTVA (FCFA)</th>
                    <th className="p-2 w-36 text-right">Total HTVA</th>
                    <th className="p-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {editorForm.items.map((item, idx) => {
                    const lineTotal = Math.round((Number(item.quantite) || 0) * (Number(item.prixUnitaire) || 0));
                    return (
                      <tr key={idx}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.code}
                            onChange={(e) => updateItem(idx, 'code', e.target.value)}
                            className="w-full px-2 py-1 border border-slate-200 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.designation}
                            onChange={(e) => updateItem(idx, 'designation', e.target.value)}
                            placeholder="Description du poste de travaux..."
                            className="w-full px-2 py-1 border border-slate-200 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.unite}
                            onChange={(e) => updateItem(idx, 'unite', e.target.value)}
                            className="w-full px-2 py-1 border border-slate-200 rounded text-center"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.quantite}
                            onChange={(e) => updateItem(idx, 'quantite', e.target.value)}
                            className="w-full px-2 py-1 border border-slate-200 rounded text-right"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.prixUnitaire}
                            onChange={(e) => updateItem(idx, 'prixUnitaire', e.target.value)}
                            className="w-full px-2 py-1 border border-slate-200 rounded text-right font-mono"
                          />
                        </td>
                        <td className="p-2 text-right font-mono font-bold text-slate-900">
                          {formatFcfa(lineTotal)}
                        </td>
                        <td className="p-2 text-center">
                          {editorForm.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeItem(idx)}
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Récapitulatif financier + montant en lettres */}
            <div className="grid md:grid-cols-2 gap-4 items-end pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
                <div className="text-[11px] font-bold uppercase text-slate-500 mb-1">Montant arrêté en lettres</div>
                <div className="font-bold text-slate-900">{editorAmountWords}</div>
              </div>
              <div className="bg-slate-900 text-white rounded-lg p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">Total HTVA</span>
                  <span className="font-mono font-bold">{formatFcfa(editorTotals.montantHt)}</span>
                </div>
                {editorForm.apply_tva && (
                  <div className="flex justify-between">
                    <span className="text-slate-300">TVA ({editorTotals.tvaRate}%)</span>
                    <span className="font-mono font-bold">{formatFcfa(editorTotals.montantTva)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-700 pt-2 text-sm font-extrabold text-amber-300">
                  <span>{editorForm.apply_tva ? 'TOTAL TTC' : 'NET À PAYER (HTVA)'}</span>
                  <span className="font-mono">{formatFcfa(editorForm.apply_tva ? editorTotals.montantTtc : editorTotals.montantHt)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Délai d’exécution</label>
              <input
                type="text"
                value={editorForm.delai_execution}
                onChange={(e) => setEditorForm((p) => ({ ...p, delai_execution: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Validité de l’offre</label>
              <input
                type="text"
                value={editorForm.validite_offre}
                onChange={(e) => setEditorForm((p) => ({ ...p, validite_offre: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Conditions de paiement</label>
              <input
                type="text"
                value={editorForm.conditions_paiement}
                onChange={(e) => setEditorForm((p) => ({ ...p, conditions_paiement: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODALE AJOUT / ÉDITION LIGNE DU REGISTRE DU LUNDI
      ══════════════════════════════════════════════════════════════════════ */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveRegForm}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                {regForm.id ? "Modifier l'offre du registre" : 'Nouvelle offre au planning du lundi'}
              </h3>
              <button type="button" onClick={() => setShowRegModal(false)} className="text-slate-500 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mois</label>
                <select
                  value={regForm.month_index}
                  onChange={(e) => setRegForm((p) => ({ ...p, month_index: Number(e.target.value) }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {MONTHS.map((m) => (
                    <option key={m.index} value={m.index}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Année</label>
                <input
                  type="number"
                  value={regForm.year}
                  onChange={(e) => setRegForm((p) => ({ ...p, year: Number(e.target.value) }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Intitulé du projet *</label>
                <input
                  type="text"
                  required
                  value={regForm.intitule}
                  onChange={(e) => setRegForm((p) => ({ ...p, intitule: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pays et Client</label>
                <input
                  type="text"
                  value={regForm.client_pays}
                  onChange={(e) => setRegForm((p) => ({ ...p, client_pays: e.target.value }))}
                  placeholder="Ex : SECCA SA, SOCOCIM, BOTO SA..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date de dépôt</label>
                <input
                  type="text"
                  value={regForm.date_depot}
                  onChange={(e) => setRegForm((p) => ({ ...p, date_depot: e.target.value }))}
                  placeholder="Ex : 21/12/2026 à 12h"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Délai pour modification</label>
                <input
                  type="text"
                  value={regForm.delai_modification}
                  onChange={(e) => setRegForm((p) => ({ ...p, delai_modification: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Montant HTVA (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  value={regForm.montant_htva}
                  onChange={(e) => setRegForm((p) => ({ ...p, montant_htva: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Offre envoyée</label>
                <select
                  value={regForm.offre_envoyee}
                  onChange={(e) => setRegForm((p) => ({ ...p, offre_envoyee: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="EN COURS">EN COURS</option>
                  <option value="ENVOYER">ENVOYÉE</option>
                  <option value="NON ENVOYER">NON ENVOYÉE</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Offre retenue</label>
                <input
                  type="text"
                  value={regForm.offre_retenue}
                  onChange={(e) => setRegForm((p) => ({ ...p, offre_retenue: e.target.value }))}
                  placeholder="RETENUE / Non retenue / Susceptible d'être retenue"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact client</label>
                <input
                  type="text"
                  value={regForm.contact_client}
                  onChange={(e) => setRegForm((p) => ({ ...p, contact_client: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Relance</label>
                <input
                  type="text"
                  value={regForm.relance}
                  onChange={(e) => setRegForm((p) => ({ ...p, relance: e.target.value }))}
                  placeholder="Ex : Relance prévue lundi 10h"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Observations</label>
                <textarea
                  rows={2}
                  value={regForm.observations}
                  onChange={(e) => setRegForm((p) => ({ ...p, observations: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regForm.monday_priority}
                    onChange={(e) => setRegForm((p) => ({ ...p, monday_priority: e.target.checked }))}
                  />
                  Épingler dans la vue « Revue du Lundi »
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowRegModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingReg}
                className="px-5 py-2 rounded-lg bg-[#c8102e] text-white text-xs font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {savingReg ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
