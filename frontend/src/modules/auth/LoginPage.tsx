import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Plane, User, QrCode, LogIn } from 'lucide-react';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';
import { TicketScanner } from './TicketScanner';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, register, user } = useAuth();

  // State
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [email, setEmail] = useState('demo@safar-flyer.ma');
  const [password, setPassword] = useState('demo123');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Checks
  const isAuthenticatedMember = user && user.role !== 'GUEST';

  if (isAuthenticatedMember) {
    return <Navigate to="/compte" replace />;
  }

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      // Admin check or simple redirect
      if (isAdminMode && email.includes('admin')) {
        // Logic specific for admin if needed, otherwise standard redirect
      }
      navigate('/compte');
    } catch (err: any) {
      const fallback = err?.response?.data?.message || "Identifiants incorrects. Veuillez réessayer.";
      setError(fallback);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      // Assuming 'register' is exposed from useAuth(), if not I need to add it to the destructured object
      // I saw in AuthContext it exports register.
      await register(email, password);
      // After register, usually we are logged in or need to login. AuthContext 'register' function does log us in.
      navigate('/compte');
    } catch (err: any) {
      const fallback = err?.response?.data?.message || "Erreur lors de l'inscription. Veuillez réessayer.";
      setError(fallback);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestAccess = () => {
    // In a real app, this might trigger a specific "guest login" to backend
    // For now, we reuse the auth context or just navigate if the context supports it
    // Assuming context has a guest mode or we just navigate to discovery
    navigate('/jeux');
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0A1E40] text-white">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/40 via-[#C8102E]/20 to-amber-500/10"></div>
        <div className="absolute -top-1/2 -right-1/2 w-[100vw] h-[100vw] rounded-full bg-blue-600/10 blur-3xl"></div>
        <div className="absolute -bottom-1/2 -left-1/2 w-[100vw] h-[100vw] rounded-full bg-[#C8102E]/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6">

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-5xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden grid lg:grid-cols-2"
        >

          {/* Left Column: Branding & Scanner */}
          <div className="p-10 lg:p-14 flex flex-col justify-between bg-gradient-to-br from-white/5 to-transparent relative overflow-hidden">

            {/* Decorative Plane */}
            <div className="absolute top-10 right-10 opacity-10 rotate-12">
              <Plane className="w-48 h-48" />
            </div>

            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/20">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-widest uppercase">Safar Flyer</span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
                Votre voyage <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
                  commence ici
                </span>
              </h1>

              <p className="text-white/60 text-lg leading-relaxed max-w-sm">
                Accédez à votre espace privilège, consultez votre solde de miles et découvrez nos offres exclusives.
              </p>
            </div>

            <div className="mt-12 space-y-4">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors cursor-pointer group"
                onClick={() => setShowScanner(true)}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#C8102E] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <QrCode className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Scanner mon billet</h3>
                    <p className="text-white/50 text-sm">Identification rapide via Boarding Pass</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Login Forms */}
          <div className="p-10 lg:p-14 bg-white/90 text-gray-900">

            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-800">
                {isRegisterMode ? 'Créer un compte' : (isAdminMode ? 'Accès Administrateur' : 'Identification')}
              </h2>
              <div className="flex gap-2">
                {!isRegisterMode && (
                  <button
                    onClick={() => {
                      const newAdminMode = !isAdminMode;
                      setIsAdminMode(newAdminMode);
                      if (newAdminMode) {
                        setEmail('admin@safar.local');
                        setPassword('Admin123!');
                      } else {
                        setEmail('demo@safar-flyer.ma');
                        setPassword('demo123');
                      }
                    }}
                    className={`text-xs px-3 py-1 rounded-full border transition-colors ${isAdminMode ? 'bg-[#C8102E] text-white border-[#C8102E]' : 'border-gray-300 text-gray-400 hover:text-gray-600'}`}
                  >
                    Admin
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={isRegisterMode ? handleRegister : handleLogin} autoComplete="off" className="space-y-6">
              <div className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#C8102E] transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isAdminMode ? "Email administrateur" : "Email Safar Flyer"}
                    autoComplete="username"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-lg py-4 pl-12 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] transition-all"
                    required
                  />
                </div>

                <div className="relative group">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#C8102E] transition-colors" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mot de passe"
                    autoComplete="new-password"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-lg py-4 pl-12 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E] transition-all"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100 flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-red-500"></div>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#C8102E] hover:bg-[#A60D25] text-white text-lg font-bold rounded-xl shadow-lg shadow-[#C8102E]/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="animate-pulse">Traitement...</span>
                ) : (
                  <>
                    <span>{isRegisterMode ? "S'inscrire" : "Se connecter"}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-100 text-center">
              <p className="text-gray-500 mb-4 text-sm">
                {isRegisterMode ? "Déjà membre ?" : "Pas encore membre ?"}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setError(null);
                    if (!isRegisterMode) { // Switching TO register
                      setEmail('');
                      setPassword('');
                    } else { // Switching BACK to login
                      setEmail('demo@safar-flyer.ma');
                      setPassword('demo123');
                    }
                  }}
                  className="w-full py-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors"
                >
                  {isRegisterMode ? "Me connecter" : "Créer un compte"}
                </button>

                {!isRegisterMode && (
                  <button
                    onClick={handleGuestAccess}
                    className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 group"
                  >
                    <User className="w-5 h-5 opacity-50 group-hover:opacity-100" />
                    <span>Continuer en tant qu'invité</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </motion.div>

        <p className="mt-8 text-white/40 text-sm">
          © {new Date().getFullYear()} Royal Air Maroc. Tous droits réservés.
        </p>

      </div>

      {/* Ticket Scanner Modal */}
      <AnimatePresence>
        {showScanner && (
          <TicketScanner onClose={() => setShowScanner(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

