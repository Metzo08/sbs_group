import React, { Suspense, lazy } from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { SbsDataProvider } from './context/SbsDataContext';
import { ScrollProgressBar } from './components/MotionEffects';
import RouteSeo from './components/RouteSeo';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const MetiersPage = lazy(() => import('./pages/MetiersPage'));
const RealisationsPage = lazy(() => import('./pages/RealisationsPage'));
const EcosystemePage = lazy(() => import('./pages/EcosystemePage'));
const DevisPage = lazy(() => import('./pages/DevisPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 rounded-full border-3 border-slate-200 border-t-[#1B4F8A] animate-spin" />
        <span className="text-xs font-semibold text-slate-500">Chargement SB-S GROUP…</span>
      </div>
    </div>
  );
}

function AppShell() {
  const { path } = useRouter();

  const renderPage = () => {
    switch (path) {
      case '/a-propos':
        return <AboutPage />;
      case '/metiers':
        return <MetiersPage />;
      case '/realisations':
        return <RealisationsPage />;
      case '/ecosysteme':
        return <EcosystemePage />;
      case '/devis':
        return <DevisPage />;
      case '/contact':
        return <ContactPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <RouteSeo />
      <ScrollProgressBar />
      <Navbar />
      <main key={path} className="flex-1 animate-page-enter">
        <Suspense fallback={<PageLoader />}>
          {renderPage()}
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <SbsDataProvider>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </SbsDataProvider>
  );
}
