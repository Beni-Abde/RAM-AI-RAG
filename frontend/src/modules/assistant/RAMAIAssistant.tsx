import { useChat } from './useRamaiChat';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell, Bot, BotMessageSquare, Briefcase, CalendarCheck,
  CreditCard, FileQuestion, Gamepad2, Gift, LifeBuoy, Mic, Phone,
  Plane, Send, Sparkles, Trash2, Trophy, User, Volume2,
} from 'lucide-react';
import { useCallback, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';
import { BackButton } from '@/components/BackButton';

interface Props {
  mode: 'page' | 'widget';
  isOpen?: boolean;
  onClose?: () => void;
  onNavigate?: (dest: string) => void;
}

const PAGE_QUICK_ACTIONS = [
  { icon: Plane, label: 'Rechercher un vol', prompt: "Je souhaite réserver un vol Royal Air Maroc. Peux-tu me guider ?", gradient: 'from-blue-500 to-cyan-500' },
  { icon: CreditCard, label: 'Mes miles', prompt: "Où en est mon solde de miles et comment puis-je atteindre le statut supérieur ?", gradient: 'from-amber-500 to-orange-500' },
  { icon: Gamepad2, label: 'Jeux Safar Flyer', prompt: "Quels jeux Safar Flyer sont disponibles aujourd'hui pour gagner des miles ?", gradient: 'from-purple-500 to-pink-500' },
  { icon: Phone, label: 'Conseiller humain', prompt: "J'ai besoin d'être mis en relation avec un conseiller Safar Flyer, comment faire ?", gradient: 'from-green-500 to-emerald-500' },
];

const WIDGET_QUICK_ACTIONS = [
  { icon: Plane, label: 'Rechercher un vol', action: 'search_flight' },
  { icon: Gift, label: 'Mes miles', action: 'my_miles' },
  { icon: Trophy, label: 'Jeux Safar Flyer', action: 'games' },
  { icon: User, label: 'Mon compte', action: 'account' },
];

const PAGE_SUGGESTION_CHIPS = [
  { label: '✈️ Meilleur vol pour Paris', prompt: 'Quel est le meilleur vol RAM pour Paris cette semaine ?' },
  { label: '🎯 Comment gagner plus de miles', prompt: 'Comment puis-je gagner des miles plus rapidement ?' },
  { label: '🎮 Jeux disponibles', prompt: "Quels jeux sont ouverts aujourd'hui ?" },
  { label: '⭐ Statut Gold', prompt: 'Combien de miles pour passer Gold ?' },
  { label: '🎁 Mes avantages', prompt: 'Peux-tu résumer mes avantages actuels ?' },
];

const detectCard = (content: string): 'flight' | 'miles' | 'game' | null => {
  const l = content.toLowerCase();
  if (l.includes('vol') || l.includes('partir')) return 'flight';
  if (l.includes('miles') || l.includes('statut')) return 'miles';
  if (l.includes('jeu') || l.includes('jouer')) return 'game';
  return null;
};

export function RAMAIAssistant({ mode, isOpen, onClose }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { messages, input, handleInputChange, handleSubmit, isLoading, append } = useChat({
    api: '/api/assistant/chat',
    streamProtocol: 'text',
    headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
    initialMessages: [{
      id: 'welcome',
      role: 'assistant',
      content: `Bonjour ${user?.firstName || user?.email?.split('@')[0] || 'cher voyageur'} ! 👋 Je suis RAM'AI, votre V.I.ssistant personnel. Comment puis-je illuminer votre journée ?`,
    }],
  });

  // Voice recording state (simulated)
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleStartRecording = useCallback(() => {
    setIsRecording(true);
    setRecordingDuration(0);
    timerRef.current = setInterval(() => setRecordingDuration((p) => p + 1), 1000);
  }, []);

  const handleCancelRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setRecordingDuration(0);
  }, []);

  const handleStopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    append({ role: 'user', content: '🎤 [Message Vocal simulé - 0:15]' });
  }, [append]);

  const speakMessage = useCallback((text: string) => {
    const u = new SpeechSynthesisUtterance(text.replace(/\[NOTIFICATION\].*?\[\/NOTIFICATION\]/g, ''));
    u.lang = 'fr-FR';
    window.speechSynthesis.speak(u);
  }, []);

  // ── Shared chat area (messages + input bar) ──────────────────
  const chatArea = (
    <>
      {/* Messages */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 ${mode === 'page' ? 'bg-gradient-to-b from-white/20 to-white/40' : 'bg-white/70'}`}>
        <AnimatePresence>
          {messages.map((message) => {
            const card = message.role === 'assistant' ? detectCard(message.content) : null;
            const isAI = message.role === 'assistant';
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex items-end gap-2 ${isAI ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isAI ? 'bg-gradient-to-br from-[#C8102E] to-[#8B0A1F]' : 'bg-gradient-to-br from-gray-500 to-gray-700'}`}>
                  {isAI ? <Sparkles className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white" />}
                </div>
                <div className={`max-w-[85%] flex flex-col gap-1 ${isAI ? 'items-start' : 'items-end'}`}>
                  <div className={`px-4 py-2.5 rounded-2xl shadow-md ${isAI ? 'bg-white text-gray-900 rounded-bl-sm border border-gray-100' : 'bg-[#2d2d2d] text-white rounded-br-sm'}`}>
                    {isAI ? (
                      <div className="leading-relaxed text-sm overflow-hidden">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            strong: ({ ...props }) => <span className="font-bold text-[#C8102E] bg-red-50 p-0.5 rounded" {...props} />,
                            ul: ({ ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                            ol: ({ ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                            li: ({ ...props }) => <li className="pl-1 mb-1" {...props} />,
                            p: ({ ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                          }}
                        >
                          {message.content
                            .replace(/\[NOTIFICATION\](.*?)\[\/NOTIFICATION\]/g, '')
                            .replace(/([^\n])\n\*/g, '$1\n\n*')
                          }
                        </ReactMarkdown>

                        {/* [NOTIFICATION] bell card */}
                        {message.content.includes('[NOTIFICATION]') && (
                          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="mt-3 bg-gradient-to-r from-gray-900 to-gray-800 text-white p-3 rounded-xl border-l-4 border-[#C8102E] shadow-lg flex items-start gap-3">
                            <div className="bg-white/20 p-1.5 rounded-full shrink-0"><Bell className="w-4 h-4" /></div>
                            <div>
                              <p className="text-xs font-bold text-gray-300 uppercase mb-0.5">Safar Flyer • Maintenant</p>
                              <p className="text-sm font-medium">{message.content.match(/\[NOTIFICATION\](.*?)\[\/NOTIFICATION\]/)?.[1] || 'Nouvelle offre disponible !'}</p>
                            </div>
                          </motion.div>
                        )}

                        {/* Message cards — page mode only */}
                        {mode === 'page' && card === 'miles' && (
                          <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                            <div className="flex items-center gap-3 mb-2"><CreditCard className="w-5 h-5 text-amber-600" /><span className="font-bold text-amber-900">Statut: {user?.tier || 'Blue'}</span></div>
                            <div className="text-sm text-amber-800">Solde: <span className="font-bold">{(user?.miles || 0).toLocaleString()} Miles</span></div>
                            <button onClick={() => navigate('/compte')} className="mt-2 w-full py-1.5 bg-white hover:bg-amber-100 rounded-lg text-xs font-semibold text-amber-900 transition-colors border border-amber-200">Voir mon compte</button>
                          </div>
                        )}
                        {mode === 'page' && card === 'game' && (
                          <div className="mt-3 p-3 bg-purple-50 rounded-xl border border-purple-100">
                            <div className="flex items-center gap-3 mb-2"><Gamepad2 className="w-5 h-5 text-purple-600" /><span className="font-bold text-purple-900">Jouez & Gagnez</span></div>
                            <div className="text-sm text-purple-800">Jusqu'à <span className="font-bold">500 Miles</span>/jour</div>
                            <button onClick={() => navigate('/jeux')} className="mt-2 w-full py-1.5 bg-white hover:bg-purple-100 rounded-lg text-xs font-semibold text-purple-900 transition-colors border border-purple-200">Jouer maintenant</button>
                          </div>
                        )}
                        {mode === 'page' && card === 'flight' && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                            <div className="flex items-center gap-3 mb-2"><Plane className="w-5 h-5 text-blue-600" /><span className="font-bold text-blue-900">Planifier un voyage</span></div>
                            <button onClick={() => navigate('/safar-flyer')} className="mt-2 w-full py-1.5 bg-white hover:bg-blue-100 rounded-lg text-xs font-semibold text-blue-900 transition-colors border border-blue-200">Rechercher un vol</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="leading-relaxed whitespace-pre-line text-sm">{message.content}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-[10px] text-gray-400">{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                    {isAI && mode === 'page' && (
                      <button onClick={() => speakMessage(message.content)} className="hover:bg-black/5 p-1 rounded-full transition-colors opacity-40 hover:opacity-100"><Volume2 className="w-3 h-3 text-gray-600" /></button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-end gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm border border-gray-100 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className={`p-4 border-t border-white/60 shrink-0 ${mode === 'page' ? 'bg-white/60 backdrop-blur-md border-white/50 space-y-3' : 'bg-white/90 sm:rounded-b-3xl'}`}>
        {/* Suggestion chips (page only) */}
        {mode === 'page' && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {PAGE_SUGGESTION_CHIPS.map((chip) => (
              <button key={chip.label} onClick={() => append({ role: 'user', content: chip.prompt })} className="px-3 py-1.5 bg-white hover:bg-gray-50 rounded-full text-xs font-medium text-gray-700 transition-colors border border-gray-200 whitespace-nowrap shadow-sm">{chip.label}</button>
            ))}
          </div>
        )}

        {/* Quick actions grid */}
        {mode === 'page' ? (
          <div className="grid grid-cols-4 gap-2">
            {PAGE_QUICK_ACTIONS.map((a) => (
              <button key={a.label} onClick={() => append({ role: 'user', content: a.prompt })} className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/50 transition-colors">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${a.gradient} flex items-center justify-center shadow-sm`}><a.icon className="w-4 h-4 text-white" /></div>
                <span className="text-[10px] font-medium text-gray-600 text-center leading-tight">{a.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {WIDGET_QUICK_ACTIONS.map((a) => (
              <button key={a.action} onClick={() => append({ role: 'user', content: a.label })} className="flex items-center gap-2 p-3 bg-white/80 hover:bg-white rounded-xl transition-colors text-left border border-white/60">
                <a.icon className="w-4 h-4 text-[#C8102E]" />
                <span className="text-xs font-medium text-gray-700">{a.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Text / recording input */}
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait">
            {isRecording ? (
              <motion.div key="rec" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`flex items-center gap-2 w-full ${mode === 'page' ? 'bg-red-50 p-1.5 rounded-full border border-red-100' : ''}`}>
                <button onClick={handleCancelRecording} className="p-2 hover:bg-red-100 rounded-full text-red-500"><Trash2 className="w-5 h-5" /></button>
                <div className="flex-1 text-center font-mono text-red-600 text-sm">{Math.floor(recordingDuration / 60).toString().padStart(2, '0')}:{(recordingDuration % 60).toString().padStart(2, '0')}</div>
                {mode === 'widget' && (
                  <div className="flex gap-0.5 items-center h-4 shrink-0">
                    {[...Array(8)].map((_, i) => (
                      <motion.div key={i} animate={{ height: [3, Math.random() * 12 + 3, 3] }} transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }} className="w-0.5 bg-red-400 rounded-full" />
                    ))}
                  </div>
                )}
                <button onClick={handleStopRecording} className="p-2 bg-red-600 text-white rounded-full"><Send className="w-5 h-5" /></button>
              </motion.div>
            ) : (
              <motion.form key="txt" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`flex items-center gap-2 w-full ${mode === 'page' ? 'bg-white p-1.5 rounded-full border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#C8102E]/20' : ''}`}>
                <button type="button" onClick={handleStartRecording} className={`p-${mode === 'page' ? '2' : '3'} ${mode === 'page' ? 'hover:bg-gray-100 text-gray-500' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'} rounded-full transition-colors shrink-0`}>
                  <Mic className="w-5 h-5" />
                </button>
                <input
                  value={input}
                  onChange={handleInputChange}
                  placeholder={mode === 'page' ? "Message RAM'AI..." : 'Posez votre question...'}
                  className={`flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400 min-w-0 ${mode === 'page' ? 'ml-2' : 'px-2'}`}
                />
                <button
                  type="submit"
                  className="p-2 bg-[#C8102E] hover:bg-[#a00d25] text-white rounded-full shadow-md shrink-0"
                  aria-label="Envoyer"
                >
                  <Send className={`w-${mode === 'page' ? '4' : '5'} h-${mode === 'page' ? '4' : '5'}`} />
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );

  // ── Widget mode ──────────────────────────────────────────────
  if (mode === 'widget') {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed z-[9999] flex flex-col bg-white/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)]
              inset-0 w-full h-[100dvh] rounded-none
              sm:inset-auto sm:bottom-24 sm:right-6 sm:w-[380px] sm:max-w-[90vw] sm:h-[520px] sm:rounded-3xl sm:border sm:border-white/60 sm:bg-white/90"
          >
            <div className="bg-gradient-to-r from-[#C8102E] to-[#a00d25] text-white p-4 flex items-center justify-between sm:rounded-t-3xl shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm"><Bot className="w-6 h-6" /></div>
                <div><h2 className="text-lg font-semibold">RAM'AI</h2><p className="text-xs text-white/80">Assistant Safar Flyer</p></div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors" aria-label="Fermer le chat RAM'AI">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {chatArea}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // ── Page mode ────────────────────────────────────────────────
  return (
    <div className="min-h-screen pt-32 pb-12 px-6 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        <BackButton />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center mb-6 lg:mb-8">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="inline-flex items-center gap-2 bg-white/40 backdrop-blur-md px-3 py-1.5 lg:px-4 lg:py-2 rounded-full mb-3 lg:mb-4 border border-white/50">
            <Sparkles className="w-3 h-3 lg:w-4 lg:h-4 text-[#C8102E]" />
            <span className="text-xs lg:text-sm font-semibold text-gray-900">Intelligence Artificielle Avancée</span>
          </motion.div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-2 lg:mb-4 text-gray-900">
            RAM'AI <span className="text-[#C8102E]">V.I.ssistant</span>
          </h1>
          <p className="text-base md:text-xl text-gray-600 font-light max-w-2xl mx-auto px-4">
            Votre assistant intelligent disponible 24/7 • Réponses instantanées
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 lg:pb-0">
          {/* Left sidebar */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="lg:col-span-3 hidden lg:block">
            <div className="sticky top-28 space-y-4">
              <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-5 border border-white/50 shadow-lg">
                <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#C8102E]" />Suggestions</h3>
                <div className="space-y-3">
                  <button onClick={() => append({ role: 'user', content: "Quelle est la politique et franchise bagages ?" })} className="w-full flex items-center gap-3 p-3 bg-white hover:bg-red-50 rounded-xl transition-all border border-gray-100 hover:border-red-100 group text-left shadow-sm hover:shadow-md">
                    <div className="p-2 bg-gray-50 group-hover:bg-white rounded-lg text-gray-500 group-hover:text-[#C8102E] transition-colors"><Briefcase className="w-5 h-5" /></div>
                    <div><div className="font-semibold text-sm text-gray-800 group-hover:text-[#C8102E] transition-colors">Bagages</div><div className="text-[10px] text-gray-500">Politique & Suivi</div></div>
                  </button>
                  <button onClick={() => append({ role: 'user', content: "Je souhaite gérer ma réservation ou modifier mon vol." })} className="w-full flex items-center gap-3 p-3 bg-white hover:bg-blue-50 rounded-xl transition-all border border-gray-100 hover:border-blue-100 group text-left shadow-sm hover:shadow-md">
                    <div className="p-2 bg-gray-50 group-hover:bg-white rounded-lg text-gray-500 group-hover:text-blue-600 transition-colors"><CalendarCheck className="w-5 h-5" /></div>
                    <div><div className="font-semibold text-sm text-gray-800 group-hover:text-blue-600 transition-colors">Mes Voyages</div><div className="text-[10px] text-gray-500">Gestion réservation</div></div>
                  </button>
                  <button onClick={() => append({ role: 'user', content: "Comment faire une réclamation ou un retour d'expérience ?" })} className="w-full flex items-center gap-3 p-3 bg-white hover:bg-amber-50 rounded-xl transition-all border border-gray-100 hover:border-amber-100 group text-left shadow-sm hover:shadow-md">
                    <div className="p-2 bg-gray-50 group-hover:bg-white rounded-lg text-gray-500 group-hover:text-amber-600 transition-colors"><FileQuestion className="w-5 h-5" /></div>
                    <div><div className="font-semibold text-sm text-gray-800 group-hover:text-amber-600 transition-colors">Réclamations</div><div className="text-[10px] text-gray-500">Service client</div></div>
                  </button>
                </div>
              </div>
              <div className="bg-[#C8102E] text-white rounded-3xl p-6 shadow-xl relative overflow-hidden group cursor-pointer" onClick={() => navigate('/safar-flyer')}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-white/20 transition-all" />
                <div className="relative z-10">
                  <LifeBuoy className="w-8 h-8 mb-3 opacity-90" />
                  <h3 className="font-bold text-lg mb-1">Besoin d'aide ?</h3>
                  <p className="text-xs text-white/80 mb-3">Nos conseillers experts sont disponibles 24/7 pour vous assister.</p>
                  <div className="inline-flex items-center gap-1 text-xs font-bold bg-white/20 px-3 py-1.5 rounded-full hover:bg-white/30 transition-colors border border-white/10">Contact Premium <Send className="w-3 h-3 ml-1" /></div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center: chat */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }} className="lg:col-span-9 xl:col-span-6">
            <div className="bg-white/40 backdrop-blur-xl rounded-2xl lg:rounded-3xl border border-white/50 shadow-2xl overflow-hidden flex flex-col h-[65vh] lg:h-[700px]">
              <div className="bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] text-white p-4 shadow-lg shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center ring-2 ring-white/50">
                    <BotMessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-md">RAM'AI V.I.ssistant</div>
                    <div className="text-xs opacity-90 flex items-center gap-2">
                      <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                      Actif
                    </div>
                  </div>
                </div>
              </div>
              {chatArea}
            </div>
          </motion.div>

          {/* Right sidebar */}
          <div className="lg:col-span-3 hidden xl:block space-y-4">
            <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] rounded-3xl p-6 text-white shadow-xl cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => navigate('/compte')}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm"><Trophy className="w-6 h-6 text-yellow-400" /></div>
                <div className="text-right"><div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Statut</div><div className="text-xl font-bold">{user?.tier || 'Blue'}</div></div>
              </div>
              <div><div className="text-4xl font-bold mb-1">{(user?.miles || 0).toLocaleString()}</div><div className="text-sm text-gray-400">Miles Primes</div></div>
              <div className="mt-4 h-1.5 w-full bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-yellow-400 w-[65%] rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)]" /></div>
              <div className="mt-2 text-xs text-gray-500 text-right">Continuer à voyager</div>
            </div>
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-lg group hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors"><Plane className="w-5 h-5" /></div>
                <span className="font-bold text-gray-800">Offre Flash</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">Voyagez vers <span className="font-bold text-blue-700">New York</span> et gagnez <span className="font-bold text-[#C8102E]">x2 Miles</span> sur votre prochain vol.</p>
              <button onClick={() => navigate('/safar-flyer')} className="mt-3 w-full py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">VOIR L'OFFRE</button>
            </div>
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl p-1 shadow-lg">
              <div className="bg-white/10 backdrop-blur-sm rounded-[20px] p-5 h-full text-white">
                <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-lg">Jeu du jour</span><Gamepad2 className="w-5 h-5 opacity-80" /></div>
                <h4 className="font-bold text-lg mb-1">Sky Runner</h4>
                <p className="text-xs text-purple-100 mb-3 block">Battez le record et gagnez 500 miles !</p>
                <button onClick={() => navigate('/jeux')} className="w-full py-2 bg-white text-purple-700 rounded-xl text-xs font-bold hover:bg-purple-50 transition-colors shadow-sm">JOUER</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
