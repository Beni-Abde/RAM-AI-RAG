import { motion } from 'motion/react';
import { Check, Gift, MapPin, Plane, Award, Star, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '@/components/BackButton';

const howItWorks = [
  {
    icon: Plane,
    title: 'Voyagez',
    description: 'Gagnez des miles sur tous vos vols Royal Air Maroc et partenaires oneworld',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Award,
    title: 'Accumulez',
    description: 'Cumulez des points grâce aux vols, jeux, shopping et services partenaires',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: Gift,
    title: 'Profitez',
    description: 'Échangez vos miles contre des vols gratuits, surclassements et plus encore',
    gradient: 'from-orange-500 to-red-500',
  },
];

const tiers = [
  {
    name: 'Silver',
    gradient: 'from-gray-300 via-gray-400 to-gray-500',
    benefits: ['10% bonus miles', 'Priorité enregistrement', 'Bagages +5kg', 'Service client prioritaire'],
    minMiles: '0 - 25,000 miles',
    icon: '🥈',
  },
  {
    name: 'Gold',
    gradient: 'from-yellow-300 via-yellow-500 to-yellow-600',
    benefits: ['25% bonus miles', 'Accès salons', 'Bagages +15kg', 'Surclassement prioritaire', 'Embarquement prioritaire'],
    minMiles: '25,000 - 75,000 miles',
    icon: '🥇',
    featured: true,
  },
  {
    name: 'Platinum',
    gradient: 'from-purple-400 via-purple-600 to-purple-800',
    benefits: [
      '50% bonus miles',
      'Salons VIP illimités',
      'Bagages +30kg',
      'Surclassement garanti',
      "V.I.ssistant dédié 24/7 (Very Important assistant)",
      'Fast Track sécurité',
    ],
    minMiles: '75,000+ miles',
    icon: '💎',
  },
];

export function SafarFlyerPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pt-24 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1663007714483-2fe4742a6a3c?auto=format&fit=crop&w=1600&q=80"
            alt="Aircraft wing"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#C8102E]/80 to-purple-900/80"></div>
        </div>
        <div className="relative max-w-7xl mx-auto text-center text-white">
          <div className="absolute top-0 left-0">
            <BackButton className="text-white hover:text-white/80" />
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/30">
              <Star className="w-4 h-4" />
              <span className="text-sm font-semibold">Programme de Fidélité Premium</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">Programme Safar Flyer</h1>
            <p className="text-2xl font-light opacity-90 max-w-3xl mx-auto">
              Votre fidélité mérite d'être récompensée. Découvrez un univers d'avantages exclusifs conçus pour les voyageurs passionnés.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Comment ça marche ?</h2>
            <p className="text-xl text-gray-600 font-light max-w-2xl mx-auto">
              Un parcours simple et intuitif pour maximiser vos avantages.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="relative"
              >
                <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-8 border border-white/50 shadow-2xl h-full">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {index + 1}
                  </div>
                  <div className={`w-20 h-20 bg-gradient-to-br ${step.gradient} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl`}>
                    <step.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold mb-3 text-gray-900 text-center">{step.title}</h3>
                  <p className="text-gray-600 font-light leading-relaxed text-center">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 relative">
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
              Niveaux de <span className="text-[#C8102E]">Fidélité</span>
            </h2>
            <p className="text-xl text-gray-600 font-light max-w-2xl mx-auto">
              Plus vous voyagez, plus vous profitez d'avantages exclusifs et de privilèges premium.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {tiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -15, scale: 1.02 }}
                className={`relative ${tier.featured ? 'md:-mt-4' : ''}`}
              >
                {tier.featured && (
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg z-10">
                    ⭐ Recommandé
                  </div>
                )}
                <div className={`bg-white/40 backdrop-blur-xl rounded-3xl overflow-hidden border ${tier.featured ? 'border-[#C8102E]' : 'border-white/50'} shadow-2xl h-full`}>
                  <div className={`h-48 bg-gradient-to-br ${tier.gradient} flex flex-col items-center justify-center relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-20">
                      {Array.from({ length: 20 }).map((_, particleIndex) => (
                        <motion.div
                          key={particleIndex}
                          className="absolute w-2 h-2 bg-white rounded-full"
                          style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
                          animate={{ y: [0, -20, 0], opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
                        />
                      ))}
                    </div>
                    <motion.div className="text-7xl mb-4 relative z-10" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                      {tier.icon}
                    </motion.div>
                    <Star className="w-16 h-16 text-white relative z-10" fill="white" />
                  </div>
                  <div className="p-8">
                    <h3 className="text-4xl font-bold mb-2 text-gray-900">{tier.name}</h3>
                    <p className="text-sm text-gray-600 font-light mb-6 pb-6 border-b border-gray-200">{tier.minMiles}</p>
                    <ul className="space-y-3 mb-8">
                      {tier.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="w-4 h-4 text-green-600" />
                          </div>
                          <span className="text-gray-700 font-light">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/compte')}
                      className={`w-full py-4 rounded-2xl font-bold shadow-xl transition-all ${tier.featured
                        ? 'bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] text-white hover:shadow-2xl'
                        : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 hover:from-gray-300 hover:to-gray-400'
                        }`}
                    >
                      {tier.featured ? 'Atteindre Gold' : 'Voir les détails'}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-24 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1675682346189-25c58dd5a214?auto=format&fit=crop&w=1600&q=80"
            alt="Morocco Desert"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/90 to-red-600/90"></div>
        </div>
        <div className="relative max-w-5xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <MapPin className="w-20 h-20 mx-auto mb-8" />
            <h2 className="text-4xl md:text-6xl font-bold mb-6">+100 Destinations Mondiales</h2>
            <p className="text-2xl font-light opacity-90 mb-12 leading-relaxed">
              De Casablanca à New York, de Paris à Dubai, voyagez partout dans le monde et gagnez des miles à chaque étape.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/compte')}
                className="bg-white text-[#C8102E] px-10 py-5 rounded-full font-bold text-lg shadow-2xl hover:shadow-white/50 transition-all"
              >
                Voir Mon Compte
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/jeux')}
                className="bg-white/20 backdrop-blur-md border-2 border-white text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white/30 transition-all"
              >
                Découvrir les Jeux
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-6 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-white/40 backdrop-blur-xl rounded-3xl p-12 border border-white/50 shadow-2xl text-center"
          >
            <TrendingUp className="w-20 h-20 text-[#C8102E] mx-auto mb-6" />
            <h2 className="text-5xl font-bold mb-4 text-gray-900">
              Prêt à commencer votre <span className="text-[#C8102E]">aventure</span> ?
            </h2>
            <p className="text-xl text-gray-600 font-light mb-8 max-w-2xl mx-auto">
              Rejoignez des milliers de voyageurs qui profitent déjà des avantages exclusifs du programme Safar Flyer.
            </p>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(200,16,46,0.4)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/ramai')}
              className="bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] text-white px-10 py-5 rounded-full font-bold text-lg shadow-2xl transition-all flex items-center gap-2 justify-center mx-auto"
            >
              Optimiser mes Miles avec RAM'AI
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
