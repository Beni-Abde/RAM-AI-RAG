import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
    Award,
    BadgeCheck,
    Brain,
    CheckCircle2,
    Clock,
    Loader2,
    ShieldCheck,
    Sparkles,
    Trophy,
    ArrowLeft
} from 'lucide-react';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';
import { fetchQuizzes, fetchQuiz } from '@/modules/assistant/api/quiz.api.js';
import { startSession, submitSession, claimReward } from '@/modules/assistant/api/session.api.js';

interface QuizSummary {
    id: string;
    title: string;
    type: string;
    timeLimit: number;
    questionsCount: number;
    reward?: { miles: number; label: string } | null;
    completed?: boolean;
    score?: number | null;
    canPlay?: boolean;
}

interface QuizDetail {
    id: string;
    title: string;
    timeLimit: number;
    reward?: { miles: number; label: string } | null;
    questions: Array<{ id: string; text: string; choices: string[] }>;
}

interface SessionData {
    id: string;
    quizId: string;
}

interface SessionResult {
    session: SessionData & { score: number; finishedAt?: string };
    score: number;
    total: number;
}

interface Banner {
    variant: 'success' | 'error' | 'info';
    message: string;
}

interface QuizGameProps {
    onBackToHub: () => void;
}

export function QuizGame({ onBackToHub }: QuizGameProps) {
    const { user, refreshUser } = useAuth();
    const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
    const [loadingQuizzes, setLoadingQuizzes] = useState(true);
    const [selectedQuiz, setSelectedQuiz] = useState<QuizSummary | null>(null);
    const [quizDetail, setQuizDetail] = useState<QuizDetail | null>(null);
    const [session, setSession] = useState<SessionData | null>(null);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [result, setResult] = useState<SessionResult | null>(null);
    const [playgroundLoading, setPlaygroundLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [banner, setBanner] = useState<Banner | null>(null);

    const loadQuizzes = useCallback(async () => {
        setLoadingQuizzes(true);
        try {
            const data = await fetchQuizzes();
            setQuizzes(data.quizzes || []);
        } catch (error: any) {
            setBanner({
                variant: 'error',
                message: error?.response?.data?.error || 'Impossible de charger les quiz Safar Flyer.'
            });
        } finally {
            setLoadingQuizzes(false);
        }
    }, []);

    useEffect(() => {
        loadQuizzes();
    }, [loadQuizzes]);

    // Random Quiz Auto-Selection
    useEffect(() => {
        if (quizzes.length > 0 && !selectedQuiz && !loadingQuizzes) {
            const activeQuizzes = quizzes.filter(q => q.canPlay !== false); // Assumption: canPlay is true if active
            if (activeQuizzes.length > 0) {
                const randomQuiz = activeQuizzes[Math.floor(Math.random() * activeQuizzes.length)];
                console.log("🎲 Randomly selecting quiz:", randomQuiz.title);
                selectQuiz(randomQuiz);
            }
        }
    }, [quizzes, loadingQuizzes]);

    const completedCount = useMemo(
        () => quizzes.filter((quiz) => quiz.completed).length,
        [quizzes]
    );

    const availableMiles = useMemo(
        () =>
            quizzes.reduce((sum, quiz) => {
                if (!quiz.reward) return sum;
                if (quiz.completed && user?.role !== 'GUEST') return sum;
                return sum + quiz.reward.miles;
            }, 0),
        [quizzes, user?.role]
    );

    const selectQuiz = async (quiz: QuizSummary) => {
        if (!quiz.canPlay && user?.role !== 'GUEST') {
            setBanner({ variant: 'info', message: 'Vous avez déjà joué à ce quiz.' });
            return;
        }

        setSelectedQuiz(quiz);
        setQuizDetail(null);
        setSession(null);
        setAnswers({});
        setResult(null);
        setBanner(null);
        setPlaygroundLoading(true);

        try {
            const [{ quiz: detail }, sessionResponse] = await Promise.all([
                fetchQuiz(quiz.id),
                startSession(quiz.id)
            ]);

            setQuizDetail(detail);
            setSession(sessionResponse.session);
        } catch (error: any) {
            const alreadyPlayed = error?.response?.data?.alreadyPlayed;
            setSelectedQuiz(null);
            setBanner({
                variant: alreadyPlayed ? 'info' : 'error',
                message:
                    error?.response?.data?.message ||
                    (alreadyPlayed ? 'Ce quiz a déjà été complété.' : 'Impossible de démarrer le quiz.')
            });
        } finally {
            setPlaygroundLoading(false);
        }
    };

    const handleAnswer = (questionId: string, choiceIndex: number) => {
        setAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }));
    };

    const submitAnswers = async () => {
        if (!quizDetail || !session) return;

        const payload = quizDetail.questions
            .map((question) => ({
                questionId: question.id,
                selected: answers[question.id]
            }))
            .filter((entry) => typeof entry.selected === 'number');

        if (!payload.length) {
            setBanner({ variant: 'info', message: 'Sélectionnez au moins une réponse avant de valider.' });
            return;
        }

        setSubmitting(true);
        setBanner(null);

        try {
            const data = await submitSession(session.id, payload);
            setResult(data);
            setBanner({ variant: 'success', message: `Bravo ! Score ${data.score}/${data.total}` });
            await loadQuizzes();
        } catch (error: any) {
            setBanner({
                variant: 'error',
                message: error?.response?.data?.error || 'Une erreur est survenue lors de la validation.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const claimMiles = async () => {
        if (!result?.session?.id || !selectedQuiz?.reward) return;

        if (user?.role === 'GUEST') {
            setBanner({ variant: 'info', message: 'Connectez-vous pour réclamer vos miles.' });
            return;
        }

        try {
            const data = await claimReward(result.session.id);
            setBanner({ variant: 'success', message: data.message || 'Récompense ajoutée à votre solde !' });
            await refreshUser?.();
        } catch (error: any) {
            setBanner({
                variant: 'error',
                message: error?.response?.data?.message || 'Récompense déjà réclamée pour ce quiz.'
            });
        }
    };

    const resetPlayground = () => {
        setSelectedQuiz(null);
        setQuizDetail(null);
        setSession(null);
        setAnswers({});
        setResult(null);
        setBanner(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 pt-24 pb-12 px-6">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={onBackToHub}
                    className="mb-6 flex items-center gap-2 text-gray-600 hover:text-[#C8102E] transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Retour aux jeux
                </button>

                <HeroSection
                    miles={user?.miles ?? 0}
                    completed={completedCount}
                    availableMiles={availableMiles}
                />

                {banner && <StatusBanner banner={banner} />}

                {selectedQuiz && quizDetail ? (
                    <QuizPlayground
                        quiz={selectedQuiz}
                        detail={quizDetail}
                        answers={answers}
                        onAnswer={handleAnswer}
                        onSubmit={submitAnswers}
                        onClaim={claimMiles}
                        onBack={resetPlayground}
                        submitting={submitting}
                        loading={playgroundLoading}
                        result={result}
                        isGuest={user?.role === 'GUEST'}
                    />
                ) : (
                    <QuizCatalog
                        quizzes={quizzes}
                        loading={loadingQuizzes}
                        onSelect={selectQuiz}
                    />
                )}

                <CommunityBoard quizzes={quizzes} />
            </div>
        </div>
    );
}

function HeroSection({ miles, completed, availableMiles }: { miles: number; completed: number; availableMiles: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
        >
            <div className="inline-flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full mb-4">
                <Trophy className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-purple-600">Safar Quiz</span>
            </div>

            <h1 className="text-5xl mb-4 text-gray-900">Quiz & Défis</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Testez vos connaissances sur Royal Air Maroc et gagnez des miles.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 bg-white px-8 py-6 rounded-2xl shadow-lg">
                <StatCard icon={Award} label="Miles actuels" value={`${miles.toLocaleString()} mi`}
                    description="Votre solde" />
                <StatCard icon={ShieldCheck} label="Quiz réussis" value={`${completed}`} description="Challenges complétés" />
                <StatCard icon={Sparkles} label="À gagner" value={`${availableMiles.toLocaleString()} mi`}
                    description="Miles disponibles" />
            </div>
        </motion.div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    description
}: {
    icon: typeof Award;
    label: string;
    value: string;
    description: string;
}) {
    return (
        <div className="flex items-center gap-4 border border-gray-100 rounded-2xl p-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
                <Icon className="w-6 h-6 text-[#C8102E]" />
            </div>
            <div>
                <div className="text-xs uppercase tracking-wide text-gray-500">{label}</div>
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                <div className="text-xs text-gray-500">{description}</div>
            </div>
        </div>
    );
}

function StatusBanner({ banner }: { banner: Banner }) {
    const palette = {
        success: 'bg-emerald-50 text-emerald-800 border-emerald-100',
        error: 'bg-red-50 text-red-700 border-red-100',
        info: 'bg-blue-50 text-blue-700 border-blue-100'
    };

    return (
        <div className={`mb-8 rounded-2xl border px-4 py-3 text-sm ${palette[banner.variant]}`}>
            {banner.message}
        </div>
    );
}

function QuizCatalog({
    quizzes,
    loading,
    onSelect
}: {
    quizzes: QuizSummary[];
    loading: boolean;
    onSelect: (quiz: QuizSummary) => void;
}) {
    if (loading) {
        return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, index) => (
                    <div key={index} className="h-64 rounded-3xl bg-white shadow animate-pulse" />
                ))}
            </div>
        );
    }

    if (!quizzes.length) {
        return (
            <div className="bg-white rounded-3xl shadow-xl p-10 text-center text-gray-600">
                Aucun quiz disponible pour le moment. Revenez très vite !
            </div>
        );
    }

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {quizzes.map((quiz, index) => (
                <motion.button
                    key={quiz.id}
                    onClick={() => onSelect(quiz)}
                    disabled={!quiz.canPlay}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`text-left bg-white rounded-3xl shadow-xl overflow-hidden border-2 transition-all ${quiz.canPlay ? 'hover:-translate-y-1 hover:border-[#C8102E]' : 'opacity-60 cursor-not-allowed'
                        }`}
                >
                    <div className="h-40 bg-gradient-to-r from-[#C8102E] to-[#a00d25] flex items-center justify-center">
                        <Brain className="w-16 h-16 text-white" />
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <div className="text-sm uppercase text-gray-400">{quiz.type}</div>
                            <h3 className="text-2xl text-gray-900 font-semibold line-clamp-2">{quiz.title}</h3>
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                            <p>{quiz.questionsCount} questions</p>
                            <p className="flex items-center gap-2"><Clock className="w-4 h-4" /> {quiz.timeLimit}s</p>
                            {quiz.reward && (
                                <p className="flex items-center gap-2 text-[#C8102E] font-semibold">
                                    <Trophy className="w-4 h-4" />
                                    {quiz.reward.miles} miles
                                </p>
                            )}
                        </div>
                        {quiz.completed && (
                            <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                                <CheckCircle2 className="w-4 h-4" /> Déjà complété
                            </div>
                        )}
                        <div className="w-full text-center py-3 rounded-xl font-semibold bg-gray-100">
                            {quiz.canPlay ? 'Jouer maintenant' : 'Indisponible'}
                        </div>
                    </div>
                </motion.button>
            ))}
        </div>
    );
}

function QuizPlayground({
    quiz,
    detail,
    answers,
    onAnswer,
    onSubmit,
    onClaim,
    onBack,
    submitting,
    loading,
    result,
    isGuest
}: {
    quiz: QuizSummary;
    detail: QuizDetail;
    answers: Record<string, number>;
    onAnswer: (questionId: string, choiceIndex: number) => void;
    onSubmit: () => void;
    onClaim: () => void;
    onBack: () => void;
    submitting: boolean;
    loading: boolean;
    result: SessionResult | null;
    isGuest?: boolean;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8"
        >
            <div className="flex items-center justify-between mb-8">
                <button onClick={onBack} className="text-gray-500 hover:text-gray-900 text-sm">
                    ← Retour aux quiz
                </button>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                    <BadgeCheck className="w-4 h-4" />
                    {detail.questions.length} questions • {detail.timeLimit}s
                </div>
            </div>

            <h2 className="text-3xl text-gray-900 font-semibold mb-6">{detail.title}</h2>

            {loading ? (
                <div className="h-64 flex items-center justify-center text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin" /> Chargement du quiz…
                </div>
            ) : (
                <div className="space-y-6">
                    {detail.questions.map((question, index) => (
                        <div key={question.id} className="border border-gray-100 rounded-2xl p-4">
                            <div className="flex items-start gap-3 mb-4">
                                <div className="w-8 h-8 rounded-full bg-[#C8102E]/10 text-[#C8102E] flex items-center justify-center font-semibold">
                                    {index + 1}
                                </div>
                                <p className="text-lg text-gray-800">{question.text}</p>
                            </div>
                            <div className="grid gap-3">
                                {question.choices.map((choice, choiceIndex) => {
                                    const isSelected = answers[question.id] === choiceIndex;
                                    return (
                                        <button
                                            key={choiceIndex}
                                            onClick={() => onAnswer(question.id, choiceIndex)}
                                            className={`text-left px-4 py-3 rounded-xl border transition ${isSelected
                                                ? 'border-[#C8102E] bg-[#C8102E]/10 text-[#C8102E]'
                                                : 'border-gray-100 hover:border-gray-300'
                                                }`}
                                        >
                                            {choice}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-8 flex flex-col md:flex-row items-center gap-4">
                <button
                    onClick={onSubmit}
                    disabled={submitting || !!result}
                    className="w-full md:w-auto px-6 py-3 rounded-xl bg-[#C8102E] text-white font-semibold hover:bg-[#a00d25] disabled:opacity-60"
                >
                    {submitting ? 'Validation…' : result ? 'Quiz validé' : 'Valider mes réponses'}
                </button>

                {detail.reward && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Trophy className="w-4 h-4 text-[#C8102E]" />
                        {detail.reward.miles} miles à remporter
                    </div>
                )}
            </div>

            {result && (
                <div className="mt-8 bg-gray-50 rounded-2xl p-6">
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">Résultat</h3>
                    <p className="text-gray-600 mb-4">
                        Score obtenu : {result.score}/{result.total}
                    </p>
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <button
                            onClick={onClaim}
                            disabled={isGuest}
                            className="w-full md:w-auto px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:bg-gray-300"
                        >
                            {isGuest ? 'Connectez-vous pour réclamer' : 'Réclamer ma récompense'}
                        </button>
                        {isGuest && <span className="text-sm text-gray-500">Les invités ne peuvent pas ajouter de miles.</span>}
                    </div>
                </div>
            )}
        </motion.div>
    );
}

function CommunityBoard({ quizzes }: { quizzes: QuizSummary[] }) {
    const podium = useMemo(() => quizzes.slice(0, 3), [quizzes]);
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-16 bg-white rounded-3xl shadow-xl p-8"
        >
            <h2 className="text-3xl mb-6 text-gray-900 flex items-center gap-3">
                <Trophy className="w-8 h-8 text-yellow-500" />
                Classement des quiz actifs
            </h2>
            {podium.length ? (
                <div className="space-y-4">
                    {podium.map((quiz, index) => (
                        <div key={quiz.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${index === 0 ? 'bg-yellow-300' : index === 1 ? 'bg-gray-300' : 'bg-orange-200'
                                    }`}>
                                    #{index + 1}
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900">{quiz.title}</div>
                                    <div className="text-sm text-gray-500">{quiz.questionsCount} questions</div>
                                </div>
                            </div>
                            {quiz.reward && (
                                <div className="flex items-center gap-2 text-[#C8102E] font-semibold">
                                    <Award className="w-4 h-4" />
                                    {quiz.reward.miles} miles
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-500">Les quiz apparaîtront ici dès qu'ils seront publiés.</p>
            )}
        </motion.div>
    );
}
