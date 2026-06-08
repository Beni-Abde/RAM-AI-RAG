import { motion } from 'motion/react';
import { Plane, Coffee, QrCode, ArrowRight, Utensils, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/modules/assistant/auth/AuthContext';

export function DayOfFlightWidget() {
    const { user } = useAuth();
    const [flight, setFlight] = useState<any>(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const fetchFlight = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setLoading(false);
                    return;
                }

                // Use relative path - Vite proxy handles the redirection
                const response = await axios.get('/api/flights/current', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setFlight(response.data);
            } catch (error) {
                console.error("Failed to fetch flight data", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchFlight();
        } else {
            setLoading(false);
        }
    }, [user]);

    if (loading) return (
        <div className="bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-3xl p-6 text-white shadow-2xl h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-white/50" />
        </div>
    );

    if (!flight) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-[#C8102E] to-[#8B0A1F] rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Plane className="w-32 h-32" />
            </div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="text-white/80 text-sm font-medium mb-1">Voyage d'aujourd'hui</div>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            {flight.from} <ArrowRight className="w-5 h-5 opacity-70" /> {flight.to}
                        </div>
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                        {flight.status}
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                        <div className="text-white/60 text-xs mb-1">Vol</div>
                        <div className="font-bold text-lg">{flight.number}</div>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                        <div className="text-white/60 text-xs mb-1">Porte</div>
                        <div className="font-bold text-lg">{flight.gate}</div>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                        <div className="text-white/60 text-xs mb-1">Embarquement</div>
                        <div className="font-bold text-lg">{flight.boarding}</div>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10 cursor-pointer hover:bg-white/20 transition-colors">
                        <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-300">
                            <Coffee className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-sm">Salon VIP Zénith</div>
                            <div className="text-xs text-white/60">Accès gratuit avec votre statut Gold</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-white/60" />
                    </div>

                    <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10 cursor-pointer hover:bg-white/20 transition-colors">
                        <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-300">
                            <QrCode className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-sm">Fast Track</div>
                            <div className="text-xs text-white/60">Passez la sécurité en priorité</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-white/60" />
                    </div>

                    <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10 cursor-pointer hover:bg-white/20 transition-colors">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-300">
                            <Utensils className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-sm">Restaurants Partenaires (Arrivée)</div>
                            <div className="text-xs text-white/60">Payez en Cash & Miles à Paris</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-white/60" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
