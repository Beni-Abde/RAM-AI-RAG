import { motion, AnimatePresence } from 'motion/react';
import { Bell, Info, MapPin, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export function GlobalNotifications() {
    const [notifications, setNotifications] = useState<{ id: number; title: string; message: string; type: 'info' | 'alert' | 'success' }[]>([]);

    useEffect(() => {
        // Simulate push notifications
        const timers = [
            setTimeout(() => {
                addNotification({
                    id: 1,
                    title: "Vol AT780 - Mise à jour",
                    message: "L'embarquement débutera dans 40 minutes Porte B12.",
                    type: "info"
                });
            }, 3000),
            setTimeout(() => {
                addNotification({
                    id: 2,
                    title: "Suggestion Arrivée",
                    message: "Besoin d'un transport ? Réservez votre chauffeur partenaire via RAM'AI.",
                    type: "success"
                });
            }, 8000)
        ];

        return () => timers.forEach(clearTimeout);
    }, []);

    const addNotification = (notif: any) => {
        setNotifications(prev => [...prev, notif]);
        // Auto dismiss
        setTimeout(() => {
            removeNotification(notif.id);
        }, 8000);
    };

    const removeNotification = (id: number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 pointer-events-none">
            <AnimatePresence>
                {notifications.map((notif) => (
                    <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50, scale: 0.9 }}
                        className="pointer-events-auto w-80 bg-white/90 backdrop-blur-md border border-white/50 rounded-2xl shadow-2xl p-4 flex gap-3"
                    >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notif.type === 'alert' ? 'bg-red-100 text-red-600' :
                                notif.type === 'success' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                            {notif.type === 'alert' ? <Bell className="w-5 h-5" /> :
                                notif.type === 'success' ? <MapPin className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-900 text-sm truncate">{notif.title}</h4>
                            <p className="text-gray-600 text-xs leading-relaxed mt-0.5">{notif.message}</p>
                        </div>
                        <button
                            onClick={() => removeNotification(notif.id)}
                            className="text-gray-400 hover:text-gray-600 self-start"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
