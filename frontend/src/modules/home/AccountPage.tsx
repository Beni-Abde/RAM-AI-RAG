import { motion } from 'motion/react';
import {
  ArrowUpCircle,
  Award,
  BaggageClaim,
  Calendar,
  CreditCard,
  Gift,
  Hotel,
  MapPin,
  Plane,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MembershipCard } from '@/components/MembershipCard';
import { useAppStore } from '@/store/useStore';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';
import { BackButton } from '@/components/BackButton';

const recentFlights = [
  { from: 'Casablanca', to: 'Paris', date: '15 Nov 2024', miles: 1500, class: 'Économique' },
  { from: 'Paris', to: 'New York', date: '28 Oct 2024', miles: 3500, class: 'Business' },
  { from: 'Casablanca', to: 'Dubai', date: '10 Sep 2024', miles: 2200, class: 'Économique' },
];

const earnMilesFeatures = [
  { icon: Plane, title: 'Sur nos vols', description: 'Vols RAM', gradient: 'from-blue-500 to-cyan-500' },
  { icon: Star, title: 'Vols oneworld', description: 'Partenaires', gradient: 'from-purple-500 to-pink-500' },
  { icon: MapPin, title: 'Autres lignes', description: 'Monde entier', gradient: 'from-green-500 to-emerald-500' },
  { icon: CreditCard, title: 'Carte bonus', description: 'Miles supplémentaires', gradient: 'from-amber-500 to-orange-500' },
  { icon: ShoppingBag, title: 'Shopping & Hôtels', description: 'Partenaires RAM', gradient: 'from-red-500 to-pink-500' },
];

const useMilesFeatures = [
  { icon: Ticket, title: "Billet d'avion", description: 'Vols gratuits', color: 'bg-blue-500' },
  { icon: ArrowUpCircle, title: 'Surclassement', description: 'Business Class', color: 'bg-purple-500' },
  { icon: BaggageClaim, title: 'Bagages +', description: 'Supplément', color: 'bg-green-500' },
  { icon: Ticket, title: 'Billet oneworld', description: 'Partenaires', color: 'bg-orange-500' },
  { icon: Calendar, title: 'Modification', description: 'De billet', color: 'bg-pink-500' },
  { icon: Hotel, title: 'Services', description: 'Hotels & plus', color: 'bg-cyan-500' },
];

export function AccountPage() {
  const navigate = useNavigate();
  const { miles: storeMiles, userName, tier } = useAppStore();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/connexion');
  };

  const miles = user?.miles ?? storeMiles;
  const displayName = user?.email ?? userName ?? 'Safar Flyer';
  const currentTier = tier ?? 'Silver';
  const milesNeededForGold = Math.max(0, 50000 - miles);
  const progressToGold = Math.min(100, Math.round((miles / 50000) * 100));

  return (
    <div className="min-h-screen pt-36 pb-12 px-6 bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        <BackButton />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mb-12">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-3 text-gray-900">
                Mon Compte <span className="text-[#C8102E]">Safar Flyer</span>
              </h1>
              <p className="text-2xl text-gray-600 font-light">Bienvenue, {displayName}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-6 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 transition-colors flex items-center gap-2"
            >
              Déconnexion
            </button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-6 mb-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-8">
            <MembershipCard
              status={currentTier}
              milesAvailable={miles}
              statusMiles={Math.floor(miles * 0.8)} // Mock calculation for demo
              milesNeeded={milesNeededForGold}
              memberSince="Mars 2023"
              userName={displayName}
              progressToGold={progressToGold}
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="lg:col-span-4 space-y-6">
            {[
              { icon: MapPin, label: 'Vols cette année', value: '12', gradient: 'from-blue-500 to-cyan-500' },
              { icon: Award, label: 'Miles gagnés', value: `${miles.toLocaleString('fr-FR')}`, gradient: 'from-purple-500 to-pink-500' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/40 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-xl">
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.gradient} rounded-2xl flex items-center justify-center mb-4`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-sm text-gray-600 font-light mb-1">{stat.label}</div>
                <div className="text-4xl font-bold text-gray-900">{stat.value}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="mb-12">
          <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-8 border border-white/50 shadow-xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Comment gagner des miles</h2>
            </div>
            <div className="grid md:grid-cols-5 gap-4">
              {earnMilesFeatures.map((feature) => (
                <motion.div
                  key={feature.title}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/50 shadow-lg hover:shadow-xl transition-all cursor-pointer text-center"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600 font-light">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="mb-12">
          <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-8 border border-white/50 shadow-xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Comment utiliser mes miles</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {useMilesFeatures.map((feature) => (
                <motion.div
                  key={feature.title}
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/50 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{feature.title}</h3>
                      <p className="text-sm text-gray-600 font-light">{feature.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-6">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="lg:col-span-8">
            <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-8 border border-white/50 shadow-xl h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Vols Récents</h2>
              </div>
              <div className="space-y-4">
                {recentFlights.map((flight, index) => (
                  <motion.div
                    key={flight.date}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                    whileHover={{ x: 5 }}
                    className="flex items-center justify-between p-5 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/50 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-2xl flex items-center justify-center">
                        <Plane className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <div className="font-bold text-lg text-gray-900">
                          {flight.from} → {flight.to}
                        </div>
                        <div className="text-sm text-gray-600 font-light flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          {flight.date} • {flight.class}
                        </div>
                      </div>
                    </div>
                    <div className="text-right bg-green-100 px-4 py-2 rounded-full">
                      <div className="font-bold text-lg text-green-700">+{flight.miles}</div>
                      <div className="text-xs text-green-600">miles</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }} className="lg:col-span-4">
            <div className="bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-3xl p-8 border border-white/20 shadow-2xl text-white h-full">
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-8 h-8" />
                <h2 className="text-2xl font-bold">Suggestions RAM'AI</h2>
              </div>
              <div className="space-y-4 mb-6">
                {[
                  { icon: Plane, title: 'Réservez avant le 31 Déc', description: '+50% de miles bonus', route: '/safar-flyer' },
                  { icon: Gift, title: 'Presque Gold !', description: `${milesNeededForGold.toLocaleString('fr-FR')} miles restants`, route: '/compte' },
                  { icon: Sparkles, title: 'Jouez quotidiennement', description: 'Jusqu\'à 1000 miles/jour', route: '/jeux' },
                ].map((suggestion) => (
                  <motion.button
                    key={suggestion.title}
                    whileHover={{ scale: 1.03 }}
                    className="w-full bg-white/10 backdrop-blur-sm p-4 rounded-2xl hover:bg-white/20 transition-all border border-white/20 text-left"
                    onClick={() => navigate(suggestion.route)}
                  >
                    <div className="flex items-start gap-3">
                      <suggestion.icon className="w-5 h-5 mt-1" />
                      <div>
                        <div className="font-semibold mb-1">{suggestion.title}</div>
                        <div className="text-sm opacity-90 font-light">{suggestion.description}</div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => navigate('/ramai')}
                className="w-full bg-white text-[#C8102E] py-4 rounded-2xl font-bold hover:shadow-2xl transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Optimiser mes miles
              </motion.button>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }} className="mt-6">
          <div className="bg-gradient-to-br from-gray-300 to-gray-500 rounded-3xl p-8 border border-white/30 shadow-2xl text-white">
            <div className="flex items-center gap-3 mb-6">
              <Star className="w-10 h-10" fill="white" />
              <h2 className="text-3xl font-bold">Vos Avantages {currentTier}</h2>
            </div>
            <div className="grid md:grid-cols-5 gap-4">
              {[
                '10% bonus sur les miles',
                "Priorité à l'enregistrement",
                '+5kg bagages',
                'Service client prioritaire',
                'Offres partenaires',
              ].map((benefit) => (
                <div key={benefit} className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20 text-center">
                  <div className="text-3xl mb-2">✓</div>
                  <div className="text-sm font-light">{benefit}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

