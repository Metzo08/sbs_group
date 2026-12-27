import React, { useState, useEffect } from 'react';
import {
  HardHat,
  Network,
  Plus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Trash2,
  Building2,
  FileSpreadsheet,
  Download,
  RefreshCw,
  LayoutDashboard,
  Calculator,
  FolderArchive,
  TrendingUp,
} from 'lucide-react';
import { useSbsData } from '../context/SbsDataContext';
import OffersSuiteAdmin from '../components/OffersSuiteAdmin';
import SbsAdminAuthGate from '../components/SbsAdminAuthGate';
import { evaluateCellFormula, formatFcfa } from '../utils/offerDocuments';

const STORAGE_KEY = 'sbs_group_direction_travaux_v1';

const DEFAULT_SITES = [
  {
    id: 'CH-2026-01',
    name: 'Immeuble commercial R+7 + terrasse · Sandaga',
    client: 'Press High-Tech',
    location: 'Sandaga · Dakar',
    progress: 72,
    status: 'En cours',
    linkedEntities: ['SB-S LABO', 'SERMA BTP', 'SB-S INDUSTRIES'],
  },
  {
    id: 'CH-2026-02',
    name: 'Aménagement bureaux DFC / SMTI · Institut Pasteur',
    client: 'Institut Pasteur de Dakar',
    location: 'Dakar Plateau',
    progress: 90,
    status: 'Finitions',
    linkedEntities: ['P2M Showroom'],
  },
  {
    id: 'CH-2026-03',
    name: 'Deuxième concasseur & génie civil Plan WOL',
    client: 'Polytech Entreprise',
    location: 'Site industriel',
    progress: 85,
    status: 'En cours',
    linkedEntities: ['SB-S LABO', 'SB-S LOGISTIK'],
  },
  {
    id: 'CH-2026-04',
    name: 'Villa R+2 + piscine · Médinatoul Salam',
    client: 'Daouda THIAM',
    location: 'Mbour',
    progress: 65,
    status: 'Gros œuvre',
    linkedEntities: ['SB-S INDUSTRIES', 'P2M Showroom'],
  },
];

const DEFAULT_DISPATCHES = [
  {
    id: 'FLX-01',
    target: 'SB-S LOGISTIK',
    site: 'Immeuble R+7 Sandaga',
    detail: 'Mobilisation grue mobile 50 T & pompe à béton pour coulage dalle R+6',
    status: 'Validé',
    date: '2026-11-26',
  },
  {
    id: 'FLX-02',
    target: 'SB-S INDUSTRIES',
    site: 'Immeuble R+7 Sandaga',
    detail: 'Commande 120 m³ béton BPE C30 + 2 500 agglos pleins 20×20×40',
    status: 'Livré',
    date: '2026-11-25',
  },
  {
    id: 'FLX-03',
    target: 'SERMA BTP',
    site: 'Hangar industriel Bayakh',
    detail: 'Réception plans d’exécution charpente métallique & carnet d’assemblage BIM',
    status: 'Validé',
    date: '2026-11-24',
  },
  {
    id: 'FLX-04',
    target: 'SB-S LABO',
    site: 'Concasseur Plan WOL',
    detail: 'Demande d’écrasement éprouvettes béton 28 jours (PV Catégorie A3)',
    status: 'En attente',
    date: '2026-11-27',
  },
];

export default function AdminPage() {
  const { entities: SBS_ECOSYSTEM_ENTITIES } = useSbsData();
  const [tab, setTab] = useState('dashboard');
  const [offersInitialMode, setOffersInitialMode] = useState('planning');
  const [daoList, setDaoList] = useState([]);
  const [daoLoading, setDaoLoading] = useState(false);
  const [dbHealth, setDbHealth] = useState(null);

  // Suivi journalier chantier avec calculs dans les cellules
  const [dailyRows, setDailyRows] = useState(() => {
    try {
      const raw = localStorage.getItem('sbs_group_daily_calc_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return [
      { id: 'd-1', date: new Date().toISOString().slice(0, 10), site: 'Immeuble R+7 Sandaga', label: 'Coulage béton BPE C30 (m³)', qtyExpr: '=18+12', unitCostExpr: '=72000', note: 'Toupie Mbao' },
      { id: 'd-2', date: new Date().toISOString().slice(0, 10), site: 'Hangar industriel Bayakh', label: 'Main-d’œuvre journalière équipe gros œuvre', qtyExpr: '=12', unitCostExpr: '=8500', note: 'Pointage chef chantier' },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('sbs_group_daily_calc_v1', JSON.stringify(dailyRows));
    } catch { /* ignore */ }
  }, [dailyRows]);

  const addDailyRow = () => {
    setDailyRows((prev) => [
      ...prev,
      {
        id: `d-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        site: sites[0]?.name || 'Chantier SB-S GROUP',
        label: '',
        qtyExpr: '1',
        unitCostExpr: '0',
        note: '',
      },
    ]);
  };

  const updateDailyRow = (id, field, val) => {
    setDailyRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const removeDailyRow = (id) => {
    setDailyRows((prev) => prev.filter((r) => r.id !== id));
  };

  const loadDossiers = async () => {
    setDaoLoading(true);
    try {
      const [daoRes, sitesRes, dispRes, healthRes] = await Promise.all([
        fetch('/api/cahiers-offres'),
        fetch('/api/sites'),
        fetch('/api/dispatches'),
        fetch('/api/health'),
      ]);
      if (daoRes.ok) {
        const json = await daoRes.json();
        setDaoList(Array.isArray(json.dossiers) ? json.dossiers : []);
      }
      if (sitesRes.ok) {
        const sj = await sitesRes.json();
        if (Array.isArray(sj.sites) && sj.sites.length > 0) setSites(sj.sites);
      }
      if (dispRes.ok) {
        const dj = await dispRes.json();
        if (Array.isArray(dj.dispatches) && dj.dispatches.length > 0) setDispatches(dj.dispatches);
      }
      if (healthRes.ok) {
        const hj = await healthRes.json();
        setDbHealth(hj.database || null);
      }
    } catch {
      // fallback gracieux
    } finally {
      setDaoLoading(false);
    }
  };

  useEffect(() => {
    loadDossiers();
  }, []);

  const cycleDaoStatus = async (dossier) => {
    const order = ['Nouveau', 'En étude', 'Offre transmise', 'Archivé'];
    const nextStatus = order[(order.indexOf(dossier.status) + 1) % order.length];
    try {
      const res = await fetch(`/api/cahiers-offres/${dossier.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setDaoList((prev) =>
          prev.map((d) => (d.id === dossier.id ? { ...d, status: nextStatus } : d))
        );
      }
    } catch {
      // ignore
    }
  };

  const deleteDao = async (id) => {
    try {
      const res = await fetch(`/api/cahiers-offres/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDaoList((prev) => prev.filter((d) => d.id !== id));
      }
    } catch {
      // ignore
    }
  };
  const [sites, setSites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.sites || DEFAULT_SITES;
    } catch {
      return DEFAULT_SITES;
    }
  });
  const [dispatches, setDispatches] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.dispatches || DEFAULT_DISPATCHES;
    } catch {
      return DEFAULT_DISPATCHES;
    }
  });

  const [newSite, setNewSite] = useState({ name: '', client: '', location: '' });
  const [newDispatch, setNewDispatch] = useState({
    target: 'SB-S LOGISTIK',
    site: '',
    detail: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ sites, dispatches }));
    } catch {
      // ignore storage errors
    }
  }, [sites, dispatches]);

  const addSite = async (e) => {
    e.preventDefault();
    if (!newSite.name.trim()) return;
    const payload = {
      name: newSite.name.trim(),
      client: newSite.client.trim() || 'Client privé',
      location: newSite.location.trim() || 'Dakar',
      progress: 15,
      status: 'Démarrage',
      linkedEntities: ['SB-S LABO', 'SERMA BTP'],
    };
    try {
      const res = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.site) {
          setSites((prev) => [json.site, ...prev]);
          setNewSite({ name: '', client: '', location: '' });
          return;
        }
      }
    } catch { /* fallback local */ }
    setSites((prev) => [{ id: `CH-2026-0${prev.length + 1}`, ...payload }, ...prev]);
    setNewSite({ name: '', client: '', location: '' });
  };

  const addDispatch = async (e) => {
    e.preventDefault();
    if (!newDispatch.detail.trim()) return;
    const payload = {
      target: newDispatch.target,
      site: newDispatch.site.trim() || sites[0]?.name || 'Chantier SB-S GROUP',
      detail: newDispatch.detail.trim(),
      status: 'En attente',
      date: new Date().toISOString().slice(0, 10),
    };
    try {
      const res = await fetch('/api/dispatches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.dispatch) {
          setDispatches((prev) => [json.dispatch, ...prev]);
          setNewDispatch({ target: 'SB-S LOGISTIK', site: '', detail: '' });
          return;
        }
      }
    } catch { /* fallback local */ }
    setDispatches((prev) => [{ id: `FLX-0${prev.length + 1}`, ...payload }, ...prev]);
    setNewDispatch({ target: 'SB-S LOGISTIK', site: '', detail: '' });
  };

  const toggleDispatchStatus = async (id) => {
    const order = ['En attente', 'Validé', 'Livré'];
    const current = dispatches.find((d) => d.id === id);
    const nextStatus = current ? order[(order.indexOf(current.status) + 1) % order.length] : 'Validé';
    setDispatches((prev) => prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)));
    try {
      await fetch(`/api/dispatches/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch { /* ignore */ }
  };

  return (
    <SbsAdminAuthGate>
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* En-tête Direction Travaux avec fond architectural HD */}
        <div className="relative overflow-hidden rounded-3xl bg-[#061020] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
          <img
            src="/img/hero-metiers.jpg"
            alt="Direction travaux SB-S GROUP"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061020]/95 via-[#0A192F]/80 to-[#1B4F8A]/45 pointer-events-none" />
          <div className="relative z-10 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                <HardHat className="w-3.5 h-3.5" />
                Espace direction travaux · SB-S GROUP
              </div>
              {dbHealth && (
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                    dbHealth.ok
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                  }`}
                >
                  <span>
                    {dbHealth.ok
                      ? `PostgreSQL 17 connecté (${dbHealth.db} · ${dbHealth.entities_count} entités)`
                      : 'Mode repli local (configurer DATABASE_URL)'}
                  </span>
                </div>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Pilotage des chantiers &amp; flux inter-entités
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Suivi opérationnel des travaux, mobilisation engins SB-S LOGISTIK, commandes BPE SB-S
              INDUSTRIES et réception des plans SERMA BTP.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('dashboard')}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                tab === 'dashboard'
                  ? 'bg-[#c8102e] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Tableau de bord
            </button>
            <button
              type="button"
              onClick={() => { setOffersInitialMode('planning'); setTab('offres'); }}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                tab === 'offres'
                  ? 'bg-[#c8102e] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Offres &amp; Archivage DAO
            </button>
            <button
              type="button"
              onClick={() => setTab('dao')}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                tab === 'dao'
                  ? 'bg-[#1B4F8A] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              DAO reçus ({daoList.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('chantiers')}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === 'chantiers'
                  ? 'bg-[#1B4F8A] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              Chantiers ({sites.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('daily')}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                tab === 'daily'
                  ? 'bg-[#1B4F8A] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Suivi journalier
            </button>
            <button
              type="button"
              onClick={() => setTab('flux')}
              className={`btn-tactile px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                tab === 'flux'
                  ? 'bg-[#1B4F8A] text-white shadow-md'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              Flux inter-entités ({dispatches.length})
            </button>
          </div>
        </div>

        {/* ONGLET TABLEAU DE BORD (STYLE P2M ADAPTÉ SB-S GROUP) */}
        {tab === 'dashboard' && (() => {
          const avgProgress = sites.length
            ? Math.round(sites.reduce((acc, s) => acc + (Number(s.progress) || 0), 0) / sites.length)
            : 0;
          const deliveredDispatches = dispatches.filter((d) => d.status === 'Livré' || d.status === 'Validé').length;
          const dailyTotal = dailyRows.reduce((sum, r) => {
            const q = evaluateCellFormula(r.qtyExpr).value;
            const pu = evaluateCellFormula(r.unitCostExpr).value;
            return sum + q * pu;
          }, 0);
          let archivedFoldersCount = 0;
          try {
            const parsed = JSON.parse(localStorage.getItem('sbs_group_dao_folders_v1') || '[]');
            archivedFoldersCount = Array.isArray(parsed) ? parsed.length : 0;
          } catch { /* ignore */ }

          return (
            <div className="space-y-6">
              {/* 4 KPIs principaux style P2M */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Chantiers actifs</span>
                    <HardHat className="w-4 h-4 text-[#c8102e]" />
                  </div>
                  <div className="text-2xl font-extrabold text-[#0A192F] mt-2">{sites.length} chantiers</div>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">
                    Avancement moyen : {avgProgress}%
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>DAO reçus &amp; dossiers archivés</span>
                    <FolderArchive className="w-4 h-4 text-[#1B4F8A]" />
                  </div>
                  <div className="text-2xl font-extrabold text-[#0A192F] mt-2">
                    {daoList.length + archivedFoldersCount}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {daoList.length} DAO serveur · {archivedFoldersCount} dossier(s) local
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Flux inter-entités groupe</span>
                    <Network className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-extrabold text-[#0A192F] mt-2">{dispatches.length} ordres</div>
                  <div className="text-xs font-semibold text-sky-700 mt-1">
                    {deliveredDispatches} validé(s) ou livré(s)
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Suivi journalier calculé</span>
                    <TrendingUp className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-2xl font-extrabold text-[#c8102e] font-mono mt-2">
                    {formatFcfa(dailyTotal)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{dailyRows.length} ligne(s) avec formules</div>
                </div>
              </div>

              {/* Accès rapides opérationnels */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
                <h2 className="text-sm font-extrabold text-[#0A192F]">
                  Actions rapides · Pilotage SB-S GROUP
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setOffersInitialMode('archives'); setTab('offres'); }}
                    className="px-4 py-2 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] text-white text-xs font-bold transition"
                  >
                    Archivage DAO / Devis par dossier
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOffersInitialMode('editor'); setTab('offres'); }}
                    className="px-4 py-2 rounded-xl bg-[#c8102e] hover:bg-red-700 text-white text-xs font-bold transition"
                  >
                    Offre Technique &amp; Financière (PDF / Word / Excel)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('daily')}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
                  >
                    Suivi journalier (calculs cellules)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('chantiers')}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A192F] text-xs font-bold transition"
                  >
                    Gérer les chantiers ({sites.length})
                  </button>
                </div>
              </div>

              {/* Vue synthétique Chantiers + Flux */}
              <div className="grid lg:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#0A192F]">Avancement des chantiers en cours</h3>
                    <button type="button" onClick={() => setTab('chantiers')} className="text-xs font-bold text-[#1B4F8A] hover:underline">
                      Tout voir →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {sites.slice(0, 4).map((s) => (
                      <div key={s.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900 truncate">{s.name}</span>
                          <span className="font-mono font-bold text-[#1B4F8A] shrink-0 ml-2">{s.progress}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full bg-[#1B4F8A] rounded-full" style={{ width: `${Math.min(100, Number(s.progress) || 0)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#0A192F]">Derniers flux inter-entités</h3>
                    <button type="button" onClick={() => setTab('flux')} className="text-xs font-bold text-[#1B4F8A] hover:underline">
                      Tout voir →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {dispatches.slice(0, 4).map((d) => (
                      <div key={d.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{d.target} · <span className="font-normal text-slate-500">{d.site}</span></div>
                          <div className="text-slate-600 line-clamp-1">{d.detail}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] shrink-0">
                          {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {tab === 'offres' && <OffersSuiteAdmin mode={offersInitialMode} />}

        {/* ONGLET SUIVI JOURNALIER AVEC CALCULS DANS LES CELLULES */}
        {tab === 'daily' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#0A192F] flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#c8102e]" />
                  Suivi journalier chantiers · Calculs dans les cellules
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Saisissez directement un nombre ou une formule dans les cellules (ex : <code className="bg-slate-100 px-1 rounded">=18+12</code>, <code className="bg-slate-100 px-1 rounded">=10*500</code>, <code className="bg-slate-100 px-1 rounded">=SOMME(150;250)</code>).
                </p>
              </div>
              <button
                type="button"
                onClick={addDailyRow}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A192F] hover:bg-[#1B4F8A] text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Ajouter une ligne
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[11px] text-left">
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Chantier</th>
                    <th className="p-2.5">Désignation / Poste</th>
                    <th className="p-2.5 text-right">Qté / Formule</th>
                    <th className="p-2.5 text-right">Coût unitaire / Formule</th>
                    <th className="p-2.5 text-right">Total calculé</th>
                    <th className="p-2.5">Note</th>
                    <th className="p-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dailyRows.map((row) => {
                    const qEval = evaluateCellFormula(row.qtyExpr);
                    const puEval = evaluateCellFormula(row.unitCostExpr);
                    const total = Math.round(qEval.value * puEval.value);
                    return (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input type="date" value={row.date} onChange={(e) => updateDailyRow(row.id, 'date', e.target.value)} className="px-2 py-1 border border-slate-200 rounded" />
                        </td>
                        <td className="p-2">
                          <input type="text" value={row.site} onChange={(e) => updateDailyRow(row.id, 'site', e.target.value)} className="w-40 px-2 py-1 border border-slate-200 rounded" />
                        </td>
                        <td className="p-2">
                          <input type="text" value={row.label} onChange={(e) => updateDailyRow(row.id, 'label', e.target.value)} placeholder="Béton, ferraillage, engins..." className="w-56 px-2 py-1 border border-slate-200 rounded" />
                        </td>
                        <td className="p-2 text-right">
                          <input type="text" value={row.qtyExpr} onChange={(e) => updateDailyRow(row.id, 'qtyExpr', e.target.value)} className="w-28 px-2 py-1 border border-slate-200 rounded text-right font-mono" />
                          {qEval.isFormula && <div className="text-[10px] font-bold text-emerald-700">= {qEval.display}</div>}
                        </td>
                        <td className="p-2 text-right">
                          <input type="text" value={row.unitCostExpr} onChange={(e) => updateDailyRow(row.id, 'unitCostExpr', e.target.value)} className="w-32 px-2 py-1 border border-slate-200 rounded text-right font-mono" />
                          {puEval.isFormula && <div className="text-[10px] font-bold text-emerald-700">= {puEval.display}</div>}
                        </td>
                        <td className="p-2 text-right font-mono font-extrabold text-[#0A192F] whitespace-nowrap">
                          {formatFcfa(total)}
                        </td>
                        <td className="p-2">
                          <input type="text" value={row.note} onChange={(e) => updateDailyRow(row.id, 'note', e.target.value)} className="w-36 px-2 py-1 border border-slate-200 rounded" />
                        </td>
                        <td className="p-2 text-center">
                          <button type="button" onClick={() => removeDailyRow(row.id)} className="text-rose-500 hover:text-rose-700">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ONGLET 0 : CAHIERS D'OFFRES (DAO) REÇUS SUR LE SERVEUR */}
        {tab === 'dao' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div>
                <h2 className="text-base font-extrabold text-[#0A192F]">
                  Cahiers d’offres reçus (Excel, Word, PDF, MS Project)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Réception sécurisée avec validation binaire · Traitement bureau des méthodes (Mme
                  Mareme DIOP).
                </p>
              </div>
              <button
                type="button"
                onClick={loadDossiers}
                className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${daoLoading ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
            </div>

            {daoList.length === 0 ? (
              <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
                <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-[#0A192F]">
                  Aucun cahier d’offres reçu pour le moment
                </p>
                <p className="text-xs text-slate-500">
                  Dès qu’un client soumet son dossier sur la page « Cahier d’offres », ses fichiers
                  Excel, Word, PDF et MS Project apparaissent ici prêts au téléchargement.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {daoList.map((dao) => (
                  <div
                    key={dao.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#0A192F] text-white text-[11px] font-mono font-bold">
                            {dao.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-sky-50 text-[#1B4F8A] border border-sky-200 text-[11px] font-bold">
                            {dao.domain}
                          </span>
                          {dao.reference && (
                            <span className="text-xs font-mono text-slate-500">
                              Réf. client : {dao.reference}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-extrabold text-[#0A192F]">
                          {dao.clientName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {dao.location} · Tél. {dao.clientPhone}
                          {dao.clientEmail ? ` · ${dao.clientEmail}` : ''}
                          {dao.deadline ? ` · Date limite : ${dao.deadline}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => cycleDaoStatus(dao)}
                          title="Cliquer pour faire avancer le statut"
                          className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold border ${
                            dao.status === 'Offre transmise'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : dao.status === 'En étude'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : dao.status === 'Archivé'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-blue-50 text-[#1B4F8A] border-blue-200'
                          }`}
                        >
                          {dao.status}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDao(dao.id)}
                          title="Supprimer ce dossier"
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {dao.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                        {dao.notes}
                      </p>
                    )}

                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Pièces jointes réceptionnées ({(dao.files || []).length})
                      </div>
                      {(dao.files || []).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Aucune pièce jointe attachée.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {dao.files.map((f) => (
                            <a
                              key={f.storedName}
                              href={f.downloadUrl}
                              className="btn-tactile flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-[#1B4F8A] text-xs transition"
                            >
                              <div className="min-w-0">
                                <span className="font-bold text-[#0A192F] block truncate">
                                  {f.originalName}
                                </span>
                                <span className="text-[11px] text-slate-500 font-mono">
                                  {(f.ext || '').toUpperCase().replace('.', '')} · {f.sizeLabel}
                                </span>
                              </div>
                              <Download className="w-4 h-4 text-[#1B4F8A] shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ONGLET 1 : CHANTIERS */}
        {tab === 'chantiers' && (
          <div className="space-y-6">
            <form
              onSubmit={addSite}
              className="rounded-2xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 shadow-xs"
            >
              <input
                type="text"
                required
                value={newSite.name}
                onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                placeholder="Intitulé du nouveau chantier *"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
              />
              <input
                type="text"
                value={newSite.client}
                onChange={(e) => setNewSite({ ...newSite, client: e.target.value })}
                placeholder="Client / maître d’ouvrage"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                Ouvrir un chantier
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {sites.map((site) => (
                <div
                  key={site.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-[#1B4F8A]">{site.id}</span>
                      <h3 className="text-base font-extrabold text-[#0A192F] mt-0.5">{site.name}</h3>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {site.client} · {site.location}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSites((prev) => prev.filter((s) => s.id !== site.id))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                      title="Retirer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-600">Avancement physique</span>
                      <span className="text-[#1B4F8A]">{site.progress}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={site.progress}
                      onChange={(e) =>
                        setSites((prev) =>
                          prev.map((s) =>
                            s.id === site.id ? { ...s, progress: Number(e.target.value) } : s
                          )
                        )
                      }
                      className="w-full accent-[#1B4F8A]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    {site.linkedEntities.map((ent) => (
                      <span
                        key={ent}
                        className="px-2.5 py-0.5 rounded-md bg-sky-50 text-[#1B4F8A] text-[11px] font-bold"
                      >
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ONGLET 2 : FLUX INTER-ENTITÉS */}
        {tab === 'flux' && (
          <div className="space-y-6">
            <form
              onSubmit={addDispatch}
              className="rounded-2xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 shadow-xs"
            >
              <select
                value={newDispatch.target}
                onChange={(e) => setNewDispatch({ ...newDispatch, target: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0A192F]"
              >
                {SBS_ECOSYSTEM_ENTITIES.filter((e) => !e.isCurrent).map((e) => (
                  <option key={e.id} value={e.name}>
                    Vers {e.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newDispatch.detail}
                onChange={(e) => setNewDispatch({ ...newDispatch, detail: e.target.value })}
                placeholder="Besoin (engin, BPE, plan BIM, essai béton...) *"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B4F8A]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4F8A] hover:bg-[#153E6E] text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                Transmettre
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dispatches.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#1B4F8A]" />
                      <span className="text-xs font-extrabold text-[#0A192F]">{d.target}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDispatchStatus(d.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                        d.status === 'Livré'
                          ? 'bg-emerald-100 text-emerald-800'
                          : d.status === 'Validé'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {d.status === 'Livré' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {d.status}
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{d.detail}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span>Chantier : {d.site}</span>
                    <span>{d.date}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Raccourcis directs vers les espaces des entités sœurs */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#0A192F]">
                Accès rapide aux plateformes interconnectées
              </h3>
              <div className="relative z-10 flex flex-wrap gap-2">
                {SBS_ECOSYSTEM_ENTITIES.filter((e) => !e.isCurrent).map((ent) => (
                  <a
                    key={ent.id}
                    href={ent.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-xs font-bold text-[#0A192F]"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ent.color }} />
                    {ent.name}
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </SbsAdminAuthGate>
  );
}
