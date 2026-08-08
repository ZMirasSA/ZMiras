import { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Header } from '@/components/site/Header';
import { Hero } from '@/components/site/Hero';
import { Services } from '@/components/site/Services';
import { Portfolio } from '@/components/site/Portfolio';
import { WhyUs } from '@/components/site/WhyUs';
import { About } from '@/components/site/About';
import { Reviews } from '@/components/site/Reviews';
import { Footer } from '@/components/site/Footer';
import { WhatsAppButton } from '@/components/site/WhatsAppButton';
import { Chatbot } from '@/components/site/Chatbot';
import { AdminGate } from '@/components/admin/AdminGate';
import { Dashboard } from '@/components/admin/Dashboard';
import { ServiceDetail } from '@/components/site/ServiceDetail';
import { ProjectsPage } from '@/components/site/ProjectsPage';
import { useSettings } from '@/hooks/useData';
import type { Service } from '@/lib/types';

function AppContent() {
  const { session, loading } = useAuth();
  const { settings } = useSettings();
  const [gateOpen, setGateOpen] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showProjects, setShowProjects] = useState(false);

  const handleUnlock = () => {
    if (session) {
      setShowDashboard(true);
    } else {
      setGateOpen(true);
    }
  };

  const handleGateSuccess = () => {
    setGateOpen(false);
    setShowDashboard(true);
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
      </div>
    );
  }

  if (showProjects) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header onAdmin={handleUnlock} />
        <ProjectsPage onBack={() => setShowProjects(false)} />
        <Footer settings={settings} onUnlock={handleUnlock} />
        <WhatsAppButton settings={settings} />
        <Chatbot settings={settings} onViewService={setSelectedService} />
        {selectedService && (
          <ServiceDetail
            service={selectedService}
            settings={settings}
            onClose={() => setSelectedService(null)}
          />
        )}
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Header onAdmin={handleUnlock} />
        <main>
          <Hero settings={settings} />
          <Services onSelectService={setSelectedService} settings={settings} />
          <Portfolio onViewAll={() => setShowProjects(true)} />
          <WhyUs settings={settings} />
          <About settings={settings} />
          <Reviews />
        </main>
        <Footer settings={settings} onUnlock={handleUnlock} />
        <WhatsAppButton settings={settings} />
        <Chatbot settings={settings} onViewService={setSelectedService} />
      </div>

      {selectedService && (
        <ServiceDetail
          service={selectedService}
          settings={settings}
          onClose={() => setSelectedService(null)}
        />
      )}

      <AdminGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSuccess={handleGateSuccess}
      />

      {showDashboard && session && <Dashboard onExit={() => setShowDashboard(false)} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
