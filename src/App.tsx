import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from '@/components/Layout/Sidebar';
import Header from '@/components/Layout/Header';
import Dashboard from '@/pages/Dashboard';
import BonsaiList from '@/pages/BonsaiList';
import BonsaiDetail from '@/pages/BonsaiDetail';
import BonsaiForm from '@/pages/BonsaiForm';
import Settings from '@/pages/Settings';
import { useBonsaiStore } from '@/store/useBonsaiStore';

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  const init = useBonsaiStore((state) => state.init);
  const isInitialized = useBonsaiStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isInitialized) {
      init();
    }
  }, [init, isInitialized]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-forest-700 font-medium">正在加载...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bonsai" element={<BonsaiList />} />
          <Route path="/bonsai/new" element={<BonsaiForm />} />
          <Route path="/bonsai/:id" element={<BonsaiDetail />} />
          <Route path="/bonsai/:id/edit" element={<BonsaiForm />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
