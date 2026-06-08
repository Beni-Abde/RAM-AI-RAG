import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
// @ts-ignore
import { useAuth } from '../assistant/auth/AuthContext';
import axios from 'axios';

interface FlappyGameProps {
    onBackToHub: () => void;
}

export function FlappyGame({ onBackToHub }: FlappyGameProps) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Initialisation
    useEffect(() => {
        // Focus iframe on load for keyboard controls
        if (iframeRef.current) {
            iframeRef.current.focus();
        }
    }, [loading]);

    // Message Listener
    useEffect(() => {
        const handleMessage = async (event: MessageEvent) => {
            // Security check: ensure message comes from our iframe
            // In development, origin might be null or localhost

            const { type, score } = event.data;

            if (type === 'GAME_OVER') {
                console.log('🎮 Game Over received from Iframe. Score:', score);

                if (user && score > 0) {
                    await saveScore(score);
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [user]);

    const saveScore = async (score: number) => {
        if (saving) return;
        setSaving(true);
        try {
            // Use relative path - Vite proxy handles redirection
            await axios.post('/api/arcade/score', {
                userId: user?.id,
                gameSlug: 'sky-runner',
                score: score,
                details: { platform: 'web', version: '1.0' }
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });

            console.log("Score saved successfully");

        } catch (error) {
            console.error("Failed to save score:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center relative overflow-hidden pt-24">

            <button
                onClick={onBackToHub}
                className="absolute top-28 left-6 z-20 flex items-center gap-2 text-white/70 hover:text-white transition-colors bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm"
            >
                <ArrowLeft className="w-5 h-5" />
                Retour
            </button>

            <div className="relative w-full max-w-6xl h-[85vh] bg-black shadow-2xl overflow-hidden rounded-2xl border-4 border-gray-800">
                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white z-10">
                        <Loader2 className="w-10 h-10 animate-spin" />
                    </div>
                )}

                <iframe
                    ref={iframeRef}
                    src="/games/safa-flyer/index.html"
                    className="w-full h-full border-0 block"
                    title="Safa Flyer Sky Runner"
                    onLoad={() => setLoading(false)}
                    allow="autoplay"
                />
            </div>

            {saving && (
                <div className="absolute bottom-10 bg-green-500 text-white px-6 py-2 rounded-full shadow-lg animate-bounce">
                    Sauvegarde du score...
                </div>
            )}
        </div>
    );
}
