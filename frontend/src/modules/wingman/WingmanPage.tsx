import { motion } from 'motion/react';
import { Wifi, Users, Clock, Plane } from 'lucide-react';
import { FlightChat } from './components/FlightChat';
import { ActionBoard } from './components/ActionBoard';

export function WingmanPage() {
    return (
        <div className="min-h-screen bg-[#030213] relative overflow-hidden">
            {/* Dynamic Background */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-[#030213] via-[#030213]/90 to-[#030213]"></div>

            {/* Content */}
            <div className="relative z-10 px-4 py-6 pt-24 md:p-6 md:pt-24 max-w-7xl mx-auto">

                {/* Flight Status Header (HUD Style) */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 md:mb-8 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-blue-900/20 backdrop-blur-xl border border-blue-500/20 flex flex-col md:flex-row flex-wrap gap-4 md:gap-6 items-center justify-between"
                >
                    <div className="flex items-center gap-4 md:gap-8 w-full justify-center md:justify-start">
                        <div className="text-center md:text-left">
                            <div className="text-2xl md:text-4xl font-bold text-white mb-1">CMN</div>
                            <div className="text-white/50 text-xs md:text-sm">Casablanca</div>
                        </div>
                        <div className="flex-1 flex flex-col items-center min-w-[100px] md:min-w-[150px]">
                            <div className="flex items-center gap-1 md:gap-2 text-[#C8102E] text-xs md:text-sm font-bold mb-1">
                                <Plane className="w-3 h-3 md:w-4 md:h-4 rotate-90" />
                                Vol AT200
                            </div>
                            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: '0%' }}
                                    animate={{ width: '65%' }}
                                    transition={{ duration: 2, delay: 0.5 }}
                                    className="h-full bg-[#C8102E]"
                                />
                            </div>
                            <div className="text-white/50 text-[10px] md:text-xs mt-1">2h 45m restantes</div>
                        </div>
                        <div className="text-center md:text-right">
                            <div className="text-2xl md:text-4xl font-bold text-white mb-1">JFK</div>
                            <div className="text-white/50 text-xs md:text-sm">New York</div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 md:gap-4 justify-center md:justify-start w-full">
                        <div className="px-2 md:px-4 py-1 md:py-2 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                            <Wifi className="w-3 h-3 md:w-4 md:h-4" />
                            Connecté
                        </div>
                        <div className="px-2 md:px-4 py-1 md:py-2 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                            <Users className="w-3 h-3 md:w-4 md:h-4" />
                            284
                        </div>
                        <div className="px-2 md:px-4 py-1 md:py-2 rounded-full bg-white/5 text-white/70 border border-white/10 flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                            <Clock className="w-3 h-3 md:w-4 md:h-4" />
                            18:42
                        </div>
                    </div>
                </motion.div>

                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-6 md:mb-12 bg-gradient-to-r from-[#C8102E] to-[#8B0A1F] rounded-2xl md:rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl shadow-[#C8102E]/20"
                >
                    <div className="absolute right-0 top-0 h-full w-1/3 opacity-10">
                        <Plane className="w-full h-full -rotate-12 translate-x-12 -translate-y-6" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 md:mb-4">Wingman</h1>
                    <p className="text-white/80 max-w-xl text-base md:text-lg leading-relaxed">
                        Votre réseau social de vol. Connectez-vous avec vos compagnons de voyage, échangez des services et partagez l'expérience.
                    </p>
                </motion.div>

                {/* Main Grid */}
                <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
                    <div className="lg:col-span-2 space-y-6 md:space-y-8 order-2 lg:order-1">
                        <ActionBoard />
                    </div>
                    <div className="lg:col-span-1 order-1 lg:order-2">
                        <div className="lg:sticky lg:top-24">
                            <FlightChat />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
