import { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Plane, Brain, Star, Cloud, Ticket } from 'lucide-react'; // Added icons
import { QuizGame } from './QuizGame';
import { FlappyGame } from './FlappyGame';
import { BackButton } from '@/components/BackButton';

type GameMode = 'hub' | 'quiz' | 'flappy';

// Simple Cloud Component for the background
const CloudDecor = ({ style }: { style: any }) => (
  <motion.div
    initial={{ x: -100, opacity: 0 }}
    animate={{ x: "120vw", opacity: [0, 1, 1, 0] }}
    transition={{ duration: Math.random() * 20 + 30, repeat: Infinity, ease: "linear", delay: Math.random() * 10 }}
    style={style}
    className="absolute text-white/10 pointer-events-none z-0"
  >
    <Cloud fill="currentColor" className="w-24 h-24" />
  </motion.div>
);

export function GamificationModule() {
  const [mode, setMode] = useState<GameMode>('hub');

  if (mode === 'quiz') {
    return <QuizGame onBackToHub={() => setMode('hub')} />;
  }

  if (mode === 'flappy') {
    return <FlappyGame onBackToHub={() => setMode('hub')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#4ca1af] to-[#2c3e50] text-white pt-24 pb-12 px-6 relative overflow-hidden">
      {/* Sky Background Atmosphere */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
      {Array.from({ length: 5 }).map((_, i) => (
        <CloudDecor key={i} style={{ top: `${Math.random() * 60}%`, scale: Math.random() * 0.5 + 0.8 }} />
      ))}

      {/* Floating 3D Elements Effect */}

      <div className="max-w-7xl mx-auto relative z-10">
        <BackButton className="text-white hover:text-white/80" />

        <div className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/30 shadow-lg"
          >
            <Plane className="w-5 h-5 text-sky-200" />
            <span className="font-bold tracking-wide">ESPACE JEUX</span>
          </motion.div>

          <h1 className="text-5xl lg:text-7xl font-black tracking-tight drop-shadow-xl">
            Safar <span className="text-transparent bg-clip-text bg-gradient-to-br from-amber-300 to-amber-500">Arcade</span>
          </h1>
          <p className="text-xl text-sky-100 max-w-2xl mx-auto font-light leading-relaxed">
            Envolez-vous vers de nouveaux records. Défiez les nuages et gagnez des miles réels pour votre prochain voyage.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Quiz Card */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            onClick={() => setMode('quiz')}
            className="group relative cursor-pointer rounded-[2.5rem] overflow-hidden bg-white/10 backdrop-blur-lg border border-white/20 hover:border-purple-400/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="h-96 flex flex-col items-center justify-center p-8 relative">
              {/* Decorative Icon Background */}
              <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-20 transition-all duration-500 transform group-hover:rotate-12 group-hover:scale-125">
                <Brain className="w-64 h-64" />
              </div>

              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-8 ring-4 ring-white/10">
                <Brain className="w-12 h-12 text-white" />
              </div>

              <h3 className="text-4xl font-bold mb-2">Safar Quiz</h3>
              <div className="flex items-center gap-2 text-purple-200 bg-purple-900/30 px-4 py-1.5 rounded-full mb-6 border border-purple-500/30">
                <Star className="w-4 h-4 text-purple-300" />
                <span className="font-semibold text-sm">Gagnez 500 Miles</span>
              </div>

              <p className="text-center text-white/70 max-w-sm leading-relaxed">
                Prouvez que vous connaissez le Maroc et l'aviation comme votre poche.
              </p>

              <div className="mt-8 px-6 py-3 bg-white text-purple-900 rounded-full font-bold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl">
                JOUER MAINTENANT
              </div>
            </div>
          </motion.div>

          {/* Flappy Card */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => setMode('flappy')}
            className="group relative cursor-pointer rounded-[2.5rem] overflow-hidden bg-white/10 backdrop-blur-lg border border-white/20 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20 hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="h-96 flex flex-col items-center justify-center p-8 relative">
              <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-20 transition-all duration-500 transform group-hover:-rotate-12 group-hover:scale-125">
                <Plane className="w-64 h-64" />
              </div>

              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-8 ring-4 ring-white/10">
                <Plane className="w-12 h-12 text-white -rotate-12" />
              </div>

              <h3 className="text-4xl font-bold mb-2">Sky Runner</h3>
              <div className="flex items-center gap-2 text-cyan-200 bg-cyan-900/30 px-4 py-1.5 rounded-full mb-6 border border-cyan-500/30">
                <Ticket className="w-4 h-4 text-cyan-300" />
                <span className="font-semibold text-sm">Tombola Voyage</span>
              </div>

              <p className="text-center text-white/70 max-w-sm leading-relaxed">
                Prenez les commandes, évitez les obstacles et volez vers l'infini.
              </p>

              <div className="mt-8 px-6 py-3 bg-white text-blue-900 rounded-full font-bold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl">
                DÉCOLLER
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-16 text-center">
          <div className="inline-block bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 max-w-2xl">
            <h4 className="text-lg font-bold mb-2 flex items-center justify-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Classement Général
            </h4>
            <div className="flex justify-center gap-8 mt-4 text-sm">
              <div className="text-center">
                <div className="font-bold text-2xl text-white">#1</div>
                <div className="text-white/60">Sarah B.</div>
                <div className="text-amber-400 font-bold">12,450 pts</div>
              </div>
              <div className="text-center scale-110 origin-bottom">
                <div className="font-bold text-2xl text-white">#2</div>
                <div className="text-white/60">Karim M.</div>
                <div className="text-amber-400 font-bold">11,200 pts</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-2xl text-white">#3</div>
                <div className="text-white/60">You</div>
                <div className="text-white/40 font-bold">---</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
