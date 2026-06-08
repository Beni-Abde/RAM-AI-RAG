import { useState, useRef, useCallback } from 'react';
import { Menu, X, Globe, Search, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';

import logoRam from '@/assets/logo_ram.png';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSafarMenuOpen, setIsSafarMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const isGuest = !user || user.role === 'GUEST';

  const mainNavItems = [
    { label: 'Réserver', href: '#' },
    { label: 'Explorer', href: '#' },
    { label: 'Expérience', href: '#' },
    { label: 'Information', href: '#' },
    { label: 'Safar Flyer', href: '/', isActive: true }, // Safar Flyer is our app
  ];

  const appNavItems = [
    { id: '/', label: 'Accueil' },
    { id: '/jeux', label: 'Jeux & Récompenses' },
    { id: '/wingman', label: 'Wingman (Social)' },
    { id: '/ramai', label: "RAM'AI" },
    { id: '/compte', label: 'Mon Compte' },
    ...(user?.role === 'ADMIN' ? [{ id: '/admin', label: 'Administration' }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/connexion');
    setIsMobileNavOpen(false);
  };

  const activeAppRoute = (path: string) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/safar-flyer';
    }
    return location.pathname.startsWith(path);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setIsMobileNavOpen(false);
    setIsSafarMenuOpen(false); // Close submenu on navigation? Optional.
  };

  // Hover Handlers with debounce
  const handleMouseEnter = useCallback(() => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setIsSafarMenuOpen(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    hoverTimeout.current = setTimeout(() => {
      setIsSafarMenuOpen(false);
    }, 200);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 font-sans" onMouseLeave={handleMouseLeave}>
      {/* Main Global Header */}
      <div className="bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 relative z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Left: Logos */}
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('/')} className="flex items-center gap-4">
                <img src={logoRam} alt="Royal Air Maroc" className="h-12 w-auto object-contain" />
                <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>
                {/* OneWorld Logo Mock */}
                <div className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#1c4d9e] text-white text-[10px] font-bold">
                  OW
                </div>
              </button>
            </div>

            {/* Center: Main Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {mainNavItems.map((item) => (
                <div
                  key={item.label}
                  className="relative group h-20 flex items-center"
                  onMouseEnter={item.label === 'Safar Flyer' ? handleMouseEnter : undefined}
                >
                  <a
                    href={item.href}
                    className={`text-sm font-medium transition-colors hover:text-[#C8102E] ${item.isActive ? 'text-[#C8102E]' : 'text-gray-700'
                      }`}
                  >
                    {item.label}
                  </a>
                  {/* Red Underline for Active Item */}
                  {item.isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#C8102E]"
                    />
                  )}
                </div>
              ))}
            </nav>

            {/* Right: Tools (Search, Lang, Login) */}
            <div className="flex items-center gap-4 md:gap-6">
              <button className="text-gray-600 hover:text-[#C8102E] transition-colors">
                <Search className="w-5 h-5" />
              </button>
              <button className="flex items-center gap-2 text-gray-700 hover:text-[#C8102E] transition-colors text-sm font-medium">
                <Globe className="w-5 h-5" />
                <span>FR</span>
              </button>

              {!user ? (
                <button
                  onClick={() => navigate('/connexion')}
                  className="hidden md:flex bg-[#C8102E] hover:bg-[#a00d25] text-white px-6 py-2.5 rounded-none font-semibold text-sm transition-colors items-center gap-2"
                >
                  Se connecter | S'inscrire
                </button>
              ) : (
                <button
                  onClick={() => navigate('/compte')}
                  className="hidden md:flex bg-[#C8102E] hover:bg-[#a00d25] text-white px-6 py-2.5 rounded-none font-semibold text-sm transition-colors items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>Mon Compte</span>
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                className="md:hidden p-2"
                onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              >
                {isMobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Safar Flyer Submenu (Mega Menu) */}
      <AnimatePresence>
        {(isSafarMenuOpen) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={handleMouseEnter} // Keep open while hovering menu
            onMouseLeave={handleMouseLeave}
            className="hidden md:block absolute top-[80px] left-0 right-0 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-xl z-40"
          >
            <div className="max-w-7xl mx-auto px-8 py-8">
              <div className="grid grid-cols-4 gap-12">
                {/* Column 1: Navigation */}
                <div className="col-span-1 space-y-4">
                  <h3 className="text-[#C8102E] font-bold text-lg mb-4">Découvrez Safar Flyer</h3>
                  <ul className="space-y-3">
                    {appNavItems.map(item => (
                      <li key={item.id}>
                        <button
                          onClick={() => handleNavigate(item.id)}
                          className={`text-sm hover:text-[#C8102E] transition-colors text-left w-full ${activeAppRoute(item.id) ? 'font-bold text-gray-900' : 'font-medium text-gray-600'
                            }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Column 2: Miles */}
                <div className="col-span-1 space-y-4">
                  <h3 className="text-gray-900 font-bold text-lg mb-4">Gagnez et dépensez</h3>
                  <ul className="space-y-3 text-sm text-gray-600">
                    <li><a href="#" className="hover:text-[#C8102E]">Calculateur de Miles</a></li>
                    <li><a href="#" className="hover:text-[#C8102E]">Partenaires aériens</a></li>
                    <li><a href="#" className="hover:text-[#C8102E]">Prime billet</a></li>
                    <li><a href="#" className="hover:text-[#C8102E]">Surclassement</a></li>
                  </ul>
                </div>

                {/* Column 3: Help */}
                <div className="col-span-1 space-y-4">
                  <h3 className="text-gray-900 font-bold text-lg mb-4">Aide & Contact</h3>
                  <ul className="space-y-3 text-sm text-gray-600">
                    <li><a href="#" className="hover:text-[#C8102E]">FAQ</a></li>
                    <li><a href="#" className="hover:text-[#C8102E]">Réclamer des Miles</a></li>
                    <li><a href="#" className="hover:text-[#C8102E]">Statuts & Avantages</a></li>
                    <li><button onClick={handleLogout} className="text-red-600 hover:underline flex items-center gap-2"><LogOut className="w-3 h-3" /> Déconnexion</button></li>
                  </ul>
                </div>

                {/* Column 4: Card Preview */}
                <div className="col-span-1">
                  <div className="bg-gray-100 rounded-xl p-4 flex flex-col items-center text-center">
                    <div className="w-full aspect-[1.58] bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg shadow-lg mb-4 relative overflow-hidden">
                      <div className="absolute top-4 right-4 text-white/50 text-xs tracking-widest">GENERIC</div>
                      <div className="absolute bottom-4 left-4 text-white font-mono text-sm">**** **** **** 1234</div>
                    </div>
                    <p className="text-sm font-medium text-gray-900">Pas encore membre ?</p>
                    <button onClick={() => navigate('/connexion')} className="mt-2 text-[#C8102E] text-xs font-bold uppercase tracking-wider hover:underline">Rejoindre Safar Flyer</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu (Simplified Overlay) */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="md:hidden fixed inset-0 z-50 bg-white"
          >
            <div className="p-6 flex flex-col h-full">
              <div className="flex items-center justify-between mb-8">
                <img src={logoRam} alt="RAM" className="h-8 w-auto" />
                <button onClick={() => setIsMobileNavOpen(false)}><X className="w-6 h-6" /></button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Navigation Principale</p>
                  {mainNavItems.map(item => (
                    <a key={item.label} href={item.href} className="block text-lg font-semibold text-gray-900">{item.label}</a>
                  ))}
                </div>

                <div className="pt-6 border-t border-gray-100 space-y-4">
                  <p className="text-xs font-bold text-[#C8102E] uppercase tracking-widest">Safar Flyer</p>
                  {appNavItems.map(item => (
                    <button key={item.id} onClick={() => handleNavigate(item.id)} className="block w-full text-left text-lg font-medium text-gray-700">{item.label}</button>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-gray-100">
                <button onClick={handleLogout} className="flex items-center gap-2 text-red-600 font-medium">
                  <LogOut className="w-5 h-5" /> Déconnexion
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
