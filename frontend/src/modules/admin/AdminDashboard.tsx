import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash, Eye, EyeOff, Trophy } from 'lucide-react';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';
import { api } from '@/modules/assistant/api/client';
import { BackButton } from '@/components/BackButton';

export function AdminDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const { data } = await api.get('/api/quizzes/admin/all');
            setQuizzes(data);
        } catch (error) {
            console.error("Failed to fetch quizzes", error);
        } finally {
            setLoading(false);
        }
    };

    const deleteQuiz = async (id: string) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce quiz ?")) return;
        try {
            await api.delete(`/api/quizzes/${id}`);
            setQuizzes(quizzes.filter(q => q.id !== id));
        } catch (e) {
            alert("Erreur lors de la suppression");
        }
    };

    const toggleActive = async (id: string) => {
        try {
            await api.patch(`/api/quizzes/${id}/toggle`);
            setQuizzes(quizzes.map(q => q.id === id ? { ...q, active: !q.active } : q));
        } catch (e) {
            alert("Erreur update");
        }
    };

    if (!user || user.role !== 'ADMIN') {
        return <div className="p-8 text-center text-red-500">Accès interdit</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-32 pb-12 px-6">
            <div className="max-w-7xl mx-auto">
                <BackButton />
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Administration Safar Flyer</h1>
                        <p className="text-gray-500">Gestion des Quiz et Événements Spéciaux</p>
                    </div>
                    <button
                        onClick={() => navigate('/admin/quiz/new')}
                        className="flex items-center gap-2 px-6 py-3 bg-[#C8102E] text-white rounded-xl shadow-lg hover:bg-[#A60D25] transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Créer un Quiz</span>
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-gray-400">Chargement...</div>
                ) : quizzes.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                        <Trophy className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-700 mb-2">Aucun quiz disponible</h3>
                        <p className="text-gray-400">Commencez par en créer un pour vos membres.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {quizzes.map((quiz) => (
                            <motion.div
                                key={quiz.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${quiz.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {quiz.active ? 'Actif' : 'Brouillon'}
                                        </span>
                                        <span className="text-xs text-gray-400">{new Date(quiz.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-1">{quiz.title}</h3>
                                    <div className="flex items-center gap-6 text-sm text-gray-500">
                                        <span className="flex items-center gap-1.5">
                                            <Trophy className="w-4 h-4 text-amber-500" />
                                            {quiz.reward?.miles || 0} Miles
                                        </span>
                                        <span>{quiz._count?.questions || 0} Questions</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => toggleActive(quiz.id)}
                                        className={`p-2 rounded-lg transition-colors ${quiz.active ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}
                                        title={quiz.active ? 'Désactiver' : 'Activer'}
                                    >
                                        {quiz.active ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                    </button>
                                    <button
                                        onClick={() => deleteQuiz(quiz.id)}
                                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Supprimer"
                                    >
                                        <Trash className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
