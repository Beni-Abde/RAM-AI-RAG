import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BotMessageSquare } from 'lucide-react';

import { Header } from '@/components/Header';
import { GlobalNotifications } from '@/components/GlobalNotifications';
import { HomePage } from '@/modules/home/HomePage';
import { SafarFlyerPage } from '@/modules/home/SafarFlyerPage';
import { AccountPage } from '@/modules/home/AccountPage';
import { RAMAIAssistant } from '@/modules/assistant/RAMAIAssistant';
import { GamificationModule } from '@/modules/gamification/GamificationModule';
import { LoginPage } from '@/modules/auth/LoginPage';
import { ProtectedRoute } from '@/modules/auth/ProtectedRoute';
import { AdminDashboard } from '@/modules/admin/AdminDashboard';
import { QuizEditor } from '@/modules/admin/QuizEditor';
import { WingmanPage } from '@/modules/wingman/WingmanPage';

function AppShell() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigateFromChat = (destination: string) => {
    const normalized = destination?.toLowerCase?.() || '';
    if (normalized.includes('game')) {
      navigate('/jeux');
    } else if (normalized.includes('account')) {
      navigate('/compte');
    } else if (normalized.startsWith('/')) {
      navigate(normalized);
    }
    setIsChatOpen(false);
  };

  const hideLauncher = location.pathname === '/ramai';

  return (
    <div className="min-h-screen bg-white">
      <GlobalNotifications />
      <Header />
      <Routes>
        <Route path="/" element={
          <ProtectedRoute allowGuest>
            <HomePage />
          </ProtectedRoute>
        } />
        <Route path="/safar-flyer" element={
          <ProtectedRoute allowGuest>
            <SafarFlyerPage />
          </ProtectedRoute>
        } />
        <Route path="/compte" element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        } />

        {/* Administration */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/quiz/new" element={
          <ProtectedRoute>
            <QuizEditor />
          </ProtectedRoute>
        } />

        {/* Pages accessibles aux invités */}
        <Route path="/jeux" element={
          <ProtectedRoute allowGuest>
            <GamificationModule />
          </ProtectedRoute>
        } />
        <Route path="/ramai" element={
          <ProtectedRoute allowGuest>
            <RAMAIAssistant mode="page" />
          </ProtectedRoute>
        } />
        <Route path="/wingman" element={
          <ProtectedRoute allowGuest>
            <WingmanPage />
          </ProtectedRoute>
        } />

        <Route path="/connexion" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideLauncher && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(200,16,46,0.25)' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] px-5 py-3 text-white shadow-xl"
          aria-label="Ouvrir le chat RAM'AI"
        >
          <BotMessageSquare className="w-5 h-5" />
          <span className="text-sm font-semibold">Parler à RAM'AI</span>
        </motion.button>
      )}

      <RAMAIAssistant
        mode="widget"
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onNavigate={handleNavigateFromChat}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
