import { motion } from 'motion/react';
import { ArrowRight, Gamepad2, MapPin, Plane, Sparkles, Award, Facebook, Instagram, Linkedin, Twitter, Mail, Phone, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MembershipCard } from '@/components/MembershipCard';
import { ConnectivityMap } from '@/components/ConnectivityMap';
import { DayOfFlightWidget } from '@/components/DayOfFlightWidget';

const featureCards = [
  {
    icon: Award,
    title: 'Gagner des Miles',
    description: "Accumulez des miles à chaque vol et profitez d'avantages exclusifs premium",
    gradient: 'from-amber-400 to-orange-500',
    glow: 'bg-amber-500/20',
    route: '/safar-flyer',
  },
  {
    icon: Gamepad2,
    title: 'Jouer & S\'engager',
    description: 'Participez à des jeux interactifs et gagnez des récompenses quotidiennes',
    gradient: 'from-purple-400 to-pink-500',
    glow: 'bg-purple-500/20',
    route: '/jeux',
  },
  {
    icon: Sparkles,
    title: "Assistant IA RAM'AI",
    description: "Votre V.I.ssistant (Very Important assistant) disponible 24/7 pour optimiser vos voyages",
    gradient: 'from-blue-400 to-cyan-500',
    glow: 'bg-blue-500/20',
    route: '/ramai',
  },
];

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1551288121-2fc24eaed11c?auto=format&fit=crop&w=1600&q=80"
            alt="Royal Air Maroc window view"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#C8102E]/60 via-black/20 to-blue-900/40"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 bg-white/20 backdrop-blur-md border border-white/30"
              >
                <Plane className="w-4 h-4 text-[#C8102E]" />
                <span className="text-sm font-semibold text-gray-900">Programme de Fidélité Premium</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-6xl md:text-7xl font-bold mb-4 text-gray-900 tracking-tight"
              >
                Safar Flyer
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-700 mb-8 leading-relaxed font-light"
              >
                L'expérience de fidélité réinventée : hospitalité marocaine, technologie de pointe et accompagnement humain pour un voyage sans limites.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap items-center gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(200,16,46,0.4)' }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/ramai')}
                  className="bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] text-white px-8 py-4 rounded-full font-semibold shadow-2xl shadow-[#C8102E]/40 flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Parler à mon V.I.ssistant
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.href = 'https://www.royalairmaroc.com'}
                  className="px-8 py-4 rounded-full font-semibold bg-white/20 backdrop-blur-md border border-white/30 text-gray-900 hover:bg-white/30 transition-all flex items-center gap-2"
                >
                  Réserver un vol
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-12 grid grid-cols-3 gap-6"
              >
                {[
                  { value: '+2M', label: 'Clients Fidélisés' },
                  { value: '5M+', label: 'Miles distribués' },
                  { value: '98%', label: 'Satisfaction' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30">
                    <div className="text-3xl font-bold text-[#C8102E] mb-1">{stat.value}</div>
                    <div className="text-sm text-gray-700 font-light">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50, rotateY: -20 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="relative space-y-6"
            >
              {/* Day of Flight Mock */}
              <DayOfFlightWidget />

              <MembershipCard
                status="Silver"
                milesAvailable={45230}
                milesNeeded={4770}
                memberSince="Mars 2023"
                userName="Hassan Mohamed"
                progressToGold={90}
              />
              <motion.div
                animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur-2xl opacity-50"
              />
              <motion.div
                animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full blur-2xl opacity-50"
              />
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-gray-400 rounded-full flex items-start justify-center p-2"
          >
            <motion.div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-amber-50/30 to-white"></div>
        <div className="relative max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">
              Votre voyage, <span className="text-[#C8102E]">réinventé</span>
            </h2>
            <p className="text-xl text-gray-600 font-light max-w-2xl mx-auto">
              Découvrez un écosystème complet pensé pour les voyageurs modernes.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {featureCards.map((feature, index) => (
              <motion.button
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                onClick={() => navigate(feature.route)}
                className="group relative cursor-pointer text-left"
              >
                <div className="relative h-full bg-white/40 backdrop-blur-xl rounded-3xl p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all">
                  <div className={`absolute inset-0 ${feature.glow} rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity -z-10`}></div>
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 font-light leading-relaxed">{feature.description}</p>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileHover={{ opacity: 1, x: 0 }}
                    className="mt-4 flex items-center gap-2 text-[#C8102E] font-semibold"
                  >
                    Découvrir
                    <ArrowRight className="w-4 h-4" />
                  </motion.div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-32 px-6 bg-[#0A1E40] overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle at 50% 50%, white 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}></div>
          {/* Abstract Connectivity Background */}
          <div className="absolute inset-0 opacity-20">
            <ConnectivityMap className="w-full h-full" />
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-white mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 bg-white/10 backdrop-blur-md border border-white/20">
              <Globe className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold">Réseau Mondial</span>
            </div>
            <h2 className="text-5xl font-bold mb-6">Un Monde de Possibilités</h2>
            <p className="text-xl font-light opacity-80 max-w-2xl mx-auto">
              Plus de 100 destinations connectées. Casablanca, votre hub vers le monde.
            </p>
          </motion.div>

          <div className="relative h-[600px] w-full rounded-3xl bg-[#112240] border border-white/10 shadow-2xl overflow-hidden group">
            {/* Map Container */}
            <div className="absolute inset-0 bg-[#0A1E40]">
              <ConnectivityMap className="w-full h-full" />
            </div>

            {/* Animated Flight Lines */}


            {/* Booking CTA Overlay */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = 'https://www.royalairmaroc.com'}
                className="bg-white text-[#C8102E] px-8 py-4 rounded-full font-bold shadow-xl hover:shadow-white/20 transition-all flex items-center gap-2"
              >
                <Plane className="w-5 h-5" />
                Réserver mon vol
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0A0A0A] text-white pt-20 pb-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#C8102E] rounded-lg flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <div className="font-bold text-lg">Royal Air Maroc</div>
              </div>
              <p className="text-gray-400 font-light">
                Faire voyager l'Afrique, rapprocher les cultures.
              </p>
              <div className="flex gap-4">
                {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ y: -5, color: '#C8102E' }}
                    className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </motion.a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-6">Liens Rapides</h4>
              <ul className="space-y-4 text-gray-400 font-light">
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Réserver un vol</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Safar Flyer</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Nos Destinations</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Offres Spéciales</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Informations</h4>
              <ul className="space-y-4 text-gray-400 font-light">
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Conditions Générales</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Politique de Confidentialité</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Aide & Contact</a></li>
                <li><a href="#" className="hover:text-[#C8102E] transition-colors">Plan du site</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Contact</h4>
              <ul className="space-y-4 text-gray-400 font-light">
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#C8102E]" />
                  <span>+212 5 22 48 97 97</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#C8102E]" />
                  <span>callcenter@royalairmaroc.com</span>
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-[#C8102E]" />
                  <span>Aéroport Casa-Anfa, Casablanca</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 text-center text-gray-500 font-light text-sm">
            <p>&copy; {new Date().getFullYear()} Royal Air Maroc. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
