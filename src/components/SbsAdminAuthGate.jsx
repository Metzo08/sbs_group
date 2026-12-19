import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Lock, KeyRound, Eye, EyeOff, LogOut, AlertTriangle } from 'lucide-react';

export default function SbsAdminAuthGate({ children }) {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);

  const [username, setUsername] = useState('admin-sbs');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Change password modal
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdMsg, setPwdMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.user) setUser(d.user);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        setError(`Réponse serveur invalide (HTTP ${res.status}). Réessayez dans un instant.`);
        return;
      }
      if (!res.ok) {
        setError(data.error || 'Identifiant ou mot de passe incorrect.');
        return;
      }
      if (data.user) {
        setUser(data.user);
        setPassword('');
      } else {
        setError('Réponse d’authentification incomplète.');
      }
    } catch {
      setError('Impossible de joindre le serveur d’authentification.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setPassword('');
    setError('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    if (
      pwdForm.newPassword.length < 10 ||
      !/[a-z]/.test(pwdForm.newPassword) ||
      !/[A-Z]/.test(pwdForm.newPassword) ||
      !/\d/.test(pwdForm.newPassword) ||
      !/[^A-Za-z0-9]/.test(pwdForm.newPassword)
    ) {
      setPwdMsg('Le nouveau mot de passe doit contenir au moins 10 caractères avec majuscule, minuscule, chiffre et caractère spécial.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdMsg('Les deux mots de passe ne correspondent pas.');
      return;
    }
    const res = await fetch('/api/admin/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setPwdMsg('Mot de passe mis à jour avec succès (hash salé scrypt).');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setPwdMsg(data.error || 'Erreur lors du changement de mot de passe.');
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-sm">
        Vérification de la session sécurisée...
      </div>
    );
  }

  if (user) {
    return (
      <div>
        {/* Barre de sécurité persistante en haut de l'admin */}
        <div className="bg-slate-900 text-slate-200 border-b border-slate-800 px-4 py-2 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white">{user.displayName}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                SESSION SÉCURISÉE
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPwdMsg('');
                  setShowPwdModal(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold"
              >
                <KeyRound className="w-3.5 h-3.5" /> Changer mot de passe
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" /> Déconnexion
              </button>
            </div>
          </div>
        </div>

        {children}

        {showPwdModal &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowPwdModal(false);
              }}
            >
              <form
                onSubmit={handleChangePassword}
                className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl my-auto border border-slate-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">Changer le mot de passe administrateur</h3>
                  <button
                    type="button"
                    onClick={() => setShowPwdModal(false)}
                    className="text-slate-400 hover:text-slate-700 text-lg font-bold leading-none px-1.5"
                    aria-label="Fermer"
                  >
                    ×
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mot de passe actuel</label>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nouveau mot de passe (min. 10 caractères, majuscule, minuscule, chiffre et caractère spécial)
                  </label>
                  <input
                    type="password"
                    required
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Confirmer le nouveau mot de passe</label>
                  <input
                    type="password"
                    required
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                {pwdMsg && (
                  <p
                    className={`text-xs font-semibold ${
                      pwdMsg.includes('succès') ? 'text-emerald-700' : 'text-[#c8102e]'
                    }`}
                  >
                    {pwdMsg}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPwdModal(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-50"
                  >
                    Fermer
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#c8102e] text-white text-xs font-bold hover:bg-red-700">
                    Mettre à jour
                  </button>
                </div>
              </form>
            </div>,
            document.body
          )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0A192F] to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-7 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#c8102e]/10 text-[#c8102e] flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Administration SB-S GROUP</h1>
          <p className="text-xs text-slate-600">
            Accès protégé par mot de passe chiffré (hash scrypt) et session sécurisée.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Identifiant administrateur</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mot de passe</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 pr-10 border border-slate-300 rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-800"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#c8102e] text-white font-bold text-sm hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? 'Connexion...' : 'Se connecter au tableau de bord'}
          </button>
        </form>
      </div>
    </div>
  );
}
