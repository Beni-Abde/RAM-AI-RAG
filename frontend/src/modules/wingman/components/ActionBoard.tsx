import { motion } from 'motion/react';
import { ArrowRightLeft, Car, Briefcase, MessageSquare, Check } from 'lucide-react';
import { useState } from 'react';

interface Request {
    id: string;
    type: 'seat' | 'taxi' | 'business' | 'other';
    user: string;
    seat: string;
    title: string;
    description: string;
    status: 'open' | 'accepted';
}

const MOCK_REQUESTS: Request[] = [
    {
        id: '1',
        type: 'seat',
        user: 'Sarah M.',
        seat: '12A',
        title: 'Échange Hublot',
        description: 'Je propose mon siège hublot 12A contre un siège couloir (rangées 10-15).',
        status: 'open'
    },
    {
        id: '2',
        type: 'taxi',
        user: 'Karim B.',
        seat: '05C',
        title: 'Taxi vers Manhattan',
        description: 'Cherche 2 personnes pour partager un Uber vers Times Square à l\'arrivée.',
        status: 'open'
    },
    {
        id: '3',
        type: 'business',
        user: 'Pierre L.',
        seat: '02A',
        title: 'Netowrking Tech',
        description: 'Entrepreneur dans la Fintech, dispo pour discuter innovation pendant le vol.',
        status: 'open'
    }
];

export function ActionBoard() {
    const [requests, setRequests] = useState(MOCK_REQUESTS);

    const handleAccept = (id: string) => {
        setRequests(prev => prev.map(req =>
            req.id === id ? { ...req, status: 'accepted' } : req
        ));
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'seat': return <ArrowRightLeft className="w-5 h-5" />;
            case 'taxi': return <Car className="w-5 h-5" />;
            case 'business': return <Briefcase className="w-5 h-5" />;
            default: return <MessageSquare className="w-5 h-5" />;
        }
    };

    return (
        <div className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 md:mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-6 md:h-8 bg-[#C8102E] rounded-full" />
                    Offres en direct
                </h2>
                <button className="bg-[#C8102E] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#A60D25] transition-colors flex items-center gap-2 shadow-lg shadow-[#C8102E]/20 text-sm md:text-base w-full sm:w-auto justify-center">
                    <span>+ Créer une offre</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requests.map((req, i) => (
                    <motion.div
                        key={req.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="group bg-[#0A1E40]/80 backdrop-blur-md border border-white/10 p-4 md:p-6 rounded-2xl md:rounded-3xl hover:bg-[#0A1E40] transition-colors relative overflow-hidden"
                    >
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity hidden md:block">
                            {getIcon(req.type)}
                        </div>

                        <div className="flex items-start justify-between mb-3 md:mb-4">
                            <div className="flex items-center gap-2 md:gap-3">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-white font-bold text-xs md:text-sm">
                                    {req.user.charAt(0)}
                                </div>
                                <div>
                                    <div className="font-semibold text-white text-sm md:text-base">{req.user}</div>
                                    <div className="text-[10px] md:text-xs text-white/50">Siège {req.seat}</div>
                                </div>
                            </div>
                            <div className="bg-white/10 p-1.5 md:p-2 rounded-lg text-white/80">
                                {getIcon(req.type)}
                            </div>
                        </div>

                        <h3 className="text-base md:text-lg font-bold text-white mb-1 md:mb-2">{req.title}</h3>
                        <p className="text-xs md:text-sm text-gray-300 font-light leading-relaxed mb-4 md:mb-6">
                            {req.description}
                        </p>

                        {req.status === 'open' ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleAccept(req.id)}
                                    className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 md:py-3 rounded-xl text-sm md:text-base font-medium transition-all border border-white/10 flex items-center justify-center gap-1 md:gap-2"
                                >
                                    <Check className="w-3 h-3 md:w-4 md:h-4" />
                                    Accepter
                                </button>
                                <button className="p-2 md:p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white/70 border border-white/10">
                                    <MessageSquare className="w-3 h-3 md:w-4 md:h-4" />
                                </button>
                            </div>
                        ) : (
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-green-500/20 text-green-200 border border-green-500/30 py-3 rounded-xl text-center font-medium flex items-center justify-center gap-2"
                            >
                                <Check className="w-4 h-4" />
                                Offre acceptée !
                            </motion.div>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
