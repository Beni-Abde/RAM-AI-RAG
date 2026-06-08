import { useState, useEffect, useRef } from 'react';
import { Send, Plane } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}

// Mock data for simulation
const MOCK_MESSAGES = [
    { id: '1', user: 'Sarah (Siège 12A)', text: "Quelqu'un a réussi à se connecter au Wi-Fi ?", type: 'user', time: '10:30' },
    { id: '2', user: 'Karim (Siège 05C)', text: "Oui, ça marche super bien pour moi !", type: 'user', time: '10:31' },
    { id: '3', user: 'System', text: "Le service repas sera servi dans 20 minutes.", type: 'system', time: '10:35' },
    { id: '4', user: 'Thomas (Siège 28D)', text: "Qui est partant pour partager un taxi vers Manhattan à l'arrivée ?", type: 'user', time: '10:42' },
    { id: '5', user: 'Julie (Siège 14F)', text: "Moi ! On est déjà deux.", type: 'user', time: '10:43' },
];

const SIMULATED_INCOMING = [
    { user: 'Mehdi (Siège 33B)', text: "Est-ce que quelqu'un aurait un chargeur iPhone à prêter pour 30min ? Ma batterie est à plat...", type: 'user' },
    { user: 'Sofia (Siège 04A)', text: "J'en ai un ! Je suis au rang 4.", type: 'user' },
    { user: 'System', text: "Nous traversons une zone de turbulences légères. Veuillez regagner votre siège.", type: 'system' },
    { user: 'Lucas (Siège 19C)', text: "Quelqu'un veut échanger un hublot contre un couloir ? Je veux dormir...", type: 'user' },
];

export function FlightChat() {
    const [messages, setMessages] = useState(MOCK_MESSAGES);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    // Simulate incoming messages loop
    useEffect(() => {
        let msgIndex = 0;

        const interval = setInterval(() => {
            // 1. Show typing indicator
            setIsTyping(true);

            // 2. Add message after random delay
            setTimeout(() => {
                setIsTyping(false);
                const newMsg = SIMULATED_INCOMING[msgIndex % SIMULATED_INCOMING.length];
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    user: newMsg.user,
                    text: newMsg.text,
                    type: newMsg.type,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
                msgIndex++;
            }, 2000 + Math.random() * 2000); // Typing for 2-4s

        }, 8000 + Math.random() * 5000); // New message every 8-13s

        return () => clearInterval(interval);
    }, []);

    const handleSend = () => {
        if (!inputText.trim()) return;

        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            user: 'Moi (Siège 15A)',
            text: inputText,
            type: 'me',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setInputText('');
    };

    return (
        <div className="flex flex-col h-[350px] md:h-[450px] lg:h-[550px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl relative">
            {/* Header */}
            <div className="p-3 md:p-4 border-b border-white/10 bg-black/20 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <h3 className="font-bold text-white text-sm md:text-base">Salon AT200</h3>
                </div>
                <span className="text-[10px] md:text-xs text-white/50">142 connectés</span>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 scrollbar-thin scrollbar-thumb-white/20 hover:scrollbar-thumb-white/40"
            >
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex flex-col ${msg.type === 'me' ? 'items-end' : 'items-start'}`}
                        >
                            {msg.type !== 'system' && msg.type !== 'me' && (
                                <span className="text-xs text-white/70 ml-1 mb-1">{msg.user}</span>
                            )}

                            <div
                                className={cn(
                                    "max-w-[85%] px-4 py-3 rounded-2xl relative",
                                    msg.type === 'me'
                                        ? "bg-[#C8102E] text-white rounded-br-none"
                                        : msg.type === 'system'
                                            ? "bg-blue-500/20 text-blue-100 border border-blue-500/30 w-full text-center py-2"
                                            : "bg-white/10 text-white border border-white/10 rounded-bl-none"
                                )}
                            >
                                {msg.type === 'system' && <Plane className="w-4 h-4 inline-block mr-2 mb-0.5" />}
                                {msg.text}
                                {msg.type !== 'system' && (
                                    <div className={`text-[10px] opacity-50 mt-1 ${msg.type === 'me' ? 'text-right' : 'text-left'}`}>
                                        {msg.time}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-1 ml-2 text-white/50 text-sm"
                    >
                        <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" />
                    </motion.div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-3 md:p-4 bg-black/20 border-t border-white/10">
                <div className="relative">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Message..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-3 md:pl-4 pr-10 md:pr-12 py-2 md:py-3 text-sm md:text-base text-white placeholder:text-white/30 focus:outline-none focus:bg-white/10 focus:border-white/30 transition-all font-light"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputText.trim()}
                        className="absolute right-1 md:right-2 top-1/2 -translate-y-1/2 p-1.5 md:p-2 bg-[#C8102E] rounded-lg text-white hover:bg-[#A60D25] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                </div>
                <div className="flex gap-1.5 md:gap-2 mt-2 md:mt-3 overflow-x-auto pb-1 scrollbar-none">
                    {['👋 Bonjour', '🚕 Taxi ?', '🍲 Repas ?'].map(tag => (
                        <button
                            key={tag}
                            onClick={() => {
                                setInputText(tag);
                            }}
                            className="whitespace-nowrap px-2 md:px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] md:text-xs text-white/70 hover:bg-white/10 transition-colors"
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
