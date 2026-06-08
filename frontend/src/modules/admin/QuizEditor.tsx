import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash, Check, Zap } from 'lucide-react';
import { api } from '@/modules/assistant/api/client';

export function QuizEditor() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [rewardMiles, setRewardMiles] = useState(100);
    const [questions, setQuestions] = useState([
        { text: '', choices: ['', '', '', ''], correct: 0 }
    ]);

    const addQuestion = () => {
        setQuestions([...questions, { text: '', choices: ['', '', '', ''], correct: 0 }]);
    };

    const removeQuestion = (idx: number) => {
        setQuestions(questions.filter((_, i) => i !== idx));
    };

    const updateQuestion = (idx: number, field: string, value: any) => {
        const newQuestions = [...questions];
        newQuestions[idx] = { ...newQuestions[idx], [field]: value };
        setQuestions(newQuestions);
    };

    const updateChoice = (qIdx: number, cIdx: number, value: string) => {
        const newQuestions = [...questions];
        const newChoices = [...newQuestions[qIdx].choices];
        newChoices[cIdx] = value;
        newQuestions[qIdx].choices = newChoices;
        setQuestions(newQuestions);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return alert("Le titre est requis");
        if (questions.some(q => !q.text || q.choices.some(c => !c))) return alert("Remplissez toutes les questions");

        setSubmitting(true);
        try {
            await api.post('/api/quizzes', {
                title,
                type: "DESTINATION_EVENT",
                timeLimit: 60,
                rewardMiles,
                questions
            });
            navigate('/admin');
        } catch (e) {
            alert("Erreur lors de la création");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-28 pb-12 px-6">
            <div className="max-w-4xl mx-auto">

                <button
                    onClick={() => navigate('/admin')}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Retour au tableau de bord</span>
                </button>

                <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100">
                    <div className="p-8 border-b border-gray-100 bg-gray-50/50">
                        <h1 className="text-2xl font-bold text-gray-900 mb-6">Créer un nouveau Quiz</h1>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Titre du Quiz</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                                    placeholder="Ex: Destination Dubai"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Récompense (Miles)</label>
                                <div className="relative">
                                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
                                    <input
                                        type="number"
                                        value={rewardMiles}
                                        onChange={e => setRewardMiles(parseInt(e.target.value))}
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-gray-50 space-y-8">
                        {questions.map((q, qIdx) => (
                            <div key={qIdx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 relative group">
                                <button
                                    onClick={() => removeQuestion(qIdx)}
                                    className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 transition-colors"
                                >
                                    <Trash className="w-5 h-5" />
                                </button>

                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Question {qIdx + 1}</h3>

                                <input
                                    type="text"
                                    value={q.text}
                                    onChange={e => updateQuestion(qIdx, 'text', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 mb-6 font-medium"
                                    placeholder="Intitulé de la question..."
                                />

                                <div className="grid md:grid-cols-2 gap-4">
                                    {q.choices.map((choice, cIdx) => (
                                        <div key={cIdx} className="relative">
                                            <div className={`absolute top-1/2 -translate-y-1/2 left-3 w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${q.correct === cIdx ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 hover:border-gray-400'}`}
                                                onClick={() => updateQuestion(qIdx, 'correct', cIdx)}
                                            >
                                                {q.correct === cIdx && <Check className="w-4 h-4" />}
                                            </div>
                                            <input
                                                type="text"
                                                value={choice}
                                                onChange={e => updateChoice(qIdx, cIdx, e.target.value)}
                                                className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-colors ${q.correct === cIdx ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}
                                                placeholder={`Choix ${cIdx + 1}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <button
                            onClick={addQuestion}
                            className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 font-semibold hover:border-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Ajouter une question</span>
                        </button>
                    </div>

                    <div className="p-8 border-t border-gray-100 bg-white sticky bottom-0 z-10 flex justify-end">
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="px-8 py-4 bg-[#C8102E] text-white font-bold rounded-xl shadow-lg hover:bg-[#A60D25] transition-colors disabled:opacity-70 flex items-center gap-3"
                        >
                            {submitting ? 'Enregistrement...' : (
                                <>
                                    <Save className="w-5 h-5" />
                                    <span>Publier le Quiz</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
