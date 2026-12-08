import React, { useState, useEffect } from 'react';
import { Menu, X, FileSpreadsheet, ChevronRight, Lock } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/a-propos', label: 'Organisation' },
  { to: '/metiers', label: 'Métiers' },
  { to: '/realisations', label: 'Réalisations' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { path } = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 left-0 right-0 z-50">
      <nav
        className={`relative bg-white/95 backdrop-blur-md transition-all duration-200 ${
          isScrolled
            ? 'shadow-sm py-3 border-b border-slate-200/80'
            : 'py-4 border-b border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Logo officiel SB-S GROUP */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/img/logo-sbs-group.png"
              alt="Logo SB-S GROUP"
              className="h-9 sm:h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div className="whitespace-nowrap">
              <div className="text-lg sm:text-xl font-black tracking-tight text-slate-900 leading-none">
                <span>SB-S </span>
                <span className="text-[#1B4F8A]">GROUP</span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold tracking-widest mt-0.5">
                Construction &amp; génie civil
              </p>
            </div>
          </Link>

          {/* Navigation centrale épurée (style SERMA BTP) */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = path === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-1.5 text-sm transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#1B4F8A] font-bold'
                      : 'text-slate-600 hover:text-slate-950 font-medium'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#1B4F8A] rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Actions sobres à droite */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border transition-all whitespace-nowrap ${
                path === '/admin'
                  ? 'bg-[#0A192F] text-white border-[#0A192F]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B4F8A] hover:text-[#1B4F8A]'
              }`}
              title="Espace Direction travaux SB-S GROUP"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>

            <Link
              to="/devis"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-lg bg-[#1B4F8A] hover:bg-[#153E6E] text-white transition-all shadow-xs whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Cahier d'offres</span>
            </Link>
          </div>

          {/* Menu mobile */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/devis"
              className="px-3 py-2 rounded-lg bg-[#1B4F8A] text-white text-xs font-bold"
            >
              DAO
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Barre fine de progression de lecture */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden pointer-events-none">
          <div
            className="h-full bg-[#1B4F8A] transition-[width] duration-100 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Drawer mobile */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-5 pt-2 pb-5 shadow-lg">
            <div className="flex flex-col divide-y divide-slate-100">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between text-sm py-3 ${
                    path === item.to ? 'text-[#1B4F8A] font-bold' : 'text-slate-700 font-medium'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between text-sm py-3 text-[#1B4F8A] font-bold"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Direction travaux
                </span>
                <ChevronRight className="w-4 h-4 text-[#1B4F8A]" />
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
