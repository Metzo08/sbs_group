import React from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { SbsDataProvider } from './context/SbsDataContext';
import { ScrollProgressBar } from './components/MotionEffects';
import RouteSeo from './components/RouteSeo';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import MetiersPage from './pages/MetiersPage';
import RealisationsPage from './pages/RealisationsPage';
import EcosystemePage from './pages/EcosystemePage';
import DevisPage from './pages/DevisPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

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
        {renderPage()}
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
