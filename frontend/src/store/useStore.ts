// ⚠️ DÉMO / MOCK — état factice pour la vitrine front.
// Le profil réel (miles, statut) vient du backend via l'auth (AuthContext).
// Ce store n'est PAS la source de vérité et n'est pas connecté au RAG.
import { create } from 'zustand';

interface AppState {
    miles: number;
    userName: string;
    tier: 'Silver' | 'Gold' | 'Platinum';
    addMiles: (amount: number) => void;
    setTier: (tier: 'Silver' | 'Gold' | 'Platinum') => void;
}

export const useAppStore = create<AppState>((set) => ({
    miles: 45230, // Initial mock value
    userName: 'Hassan',
    tier: 'Silver',
    addMiles: (amount) => set((state) => ({ miles: state.miles + amount })),
    setTier: (tier) => set({ tier }),
}));
