import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { aiMentorApi, TestAttempt, TestMode } from '../../api/aiMentorApi';
import { Trophy, Home, RefreshCcw, CheckCircle, XCircle, Clock, Zap, Target, BarChart2, Code, List, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function TestResults() {
    const { testId } = useParams<{ testId: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [testAttempt, setTestAttempt] = useState<TestAttempt | null>(null);
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    useEffect(() => {
        loadResults();
    }, [testId]);

    const loadResults = async () => {
        if (!testId) {
            navigate('/mentee/ai-mentor');
            return;
        }

        try {
            const data = await aiMentorApi.getTest(testId);
            setTestAttempt(data);
            setLoading(false);
        } catch (error) {
            console.error('Error loading results:', error);
            toast.error('Failed to load results');
            navigate('/mentee/ai-mentor');
            setLoading(false);
        }
    };

    const getScoreColor = (percentage: number) => {
        if (percentage >= 80) return 'text-emerald-400';
        if (percentage >= 60) return 'text-amber-400';
        return 'text-rose-400';
    };

    const getScoreGradient = (percentage: number) => {
        if (percentage >= 80) return 'from-emerald-400 to-teal-500';
        if (percentage >= 60) return 'from-amber-400 to-orange-500';
        return 'from-rose-500 to-red-600';
    };

    const getScoreGrade = (percentage: number) => {
        if (percentage >= 90) return 'A+';
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        return 'F';
    };

    // Motivational Quotes
    const quotes = {
        high: [
            "Excellence is not an act, but a habit. You're proving it!",
            "Outstanding performance! Your hard work is clearly paying off.",
            "You're on fire! Keep this momentum going.",
            "Incredible job! You've mastered this concept."
        ],
        medium: [
            "Great progress! You're on the right track.",
            "Good job! A little more practice and you'll be unstoppable.",
            "Solid effort! Review the missed questions to come back stronger.",
            "You're doing well! Consistency is key to mastery."
        ],
        low: [
            "Every expert was once a beginner. Keep pushing!",
            "Don't give up! Mistakes are proof that you're trying.",
            "Success is stumbling from failure to failure with no loss of enthusiasm.",
            "This is just a stepping stone. Learn from this and try again!"
        ]
    };

    const getQuote = (percentage: number) => {
        const category = percentage >= 80 ? 'high' : percentage >= 60 ? 'medium' : 'low';
        const list = quotes[category];
        // Use a deterministic way to pick a quote based on the testId so it doesn't change on refresh
        const index = testId ? testId.charCodeAt(0) % list.length : 0;
        return list[index];
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[80vh]">
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                            <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="h-8 w-8 rounded-full bg-primary/10 animate-pulse" />
                            </div>
                        </div>
                        <p className="text-lg text-muted-foreground font-medium animate-pulse">Analyzing your performance...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!testAttempt) return null;

    const percentage = (testAttempt.totalScore / testAttempt.maxScore) * 100 || 0;
    const durationMins = Math.floor((new Date(testAttempt.endedAt || new Date()).getTime() - new Date(testAttempt.startedAt).getTime()) / 1000 / 60);
    const quote = getQuote(percentage);

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-10 pb-24 pt-8 px-4">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="relative"
                >
                    {/* Background Glow */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-r ${getScoreGradient(percentage)} opacity-10 blur-[100px] rounded-full pointer-events-none`} />

                    <Card className="border-border/5 bg-card/30 backdrop-blur-2xl shadow-2xl overflow-hidden relative border-t-white/10">
                        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />

                        <CardContent className="relative p-8 md:p-12 lg:p-16">
                            <div className="flex flex-col md:flex-row gap-12 md:gap-20 items-center justify-between">
                                {/* Left: Text & Motivation */}
                                <div className="flex-1 text-center md:text-left space-y-8">
                                    <div className="space-y-4">
                                        <motion.div
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.2 }}
                                        >
                                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
                                                {percentage >= 80 ? 'Outstanding!' : percentage >= 60 ? 'Well Done!' : 'Keep Going!'}
                                            </h1>
                                            <p className="text-xl md:text-2xl text-muted-foreground mt-4 font-light leading-relaxed">
                                                {quote}
                                            </p>
                                        </motion.div>
                                    </div>

                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                        className="flex flex-wrap gap-3 justify-center md:justify-start"
                                    >
                                        <div className="px-5 py-2.5 rounded-full bg-background/40 border border-white/5 backdrop-blur-md flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <Target className="w-4 h-4" />
                                            {testAttempt.difficulty}
                                        </div>
                                        <div className="px-5 py-2.5 rounded-full bg-background/40 border border-white/5 backdrop-blur-md flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <List className="w-4 h-4" />
                                            {testAttempt.mode === TestMode.Programming ? testAttempt.programmingProblems.length : testAttempt.mcqAnswers.length} Questions
                                        </div>
                                        <div className="px-5 py-2.5 rounded-full bg-background/40 border border-white/5 backdrop-blur-md flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            {durationMins} mins
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Right: Score Circle */}
                                <div className="relative shrink-0">
                                    <div className="relative h-64 w-64 md:h-72 md:w-72 flex items-center justify-center">
                                        {/* Outer Rings */}
                                        <div className={`absolute inset-0 rounded-full border border-white/5 ${percentage >= 80 ? 'animate-pulse-slow' : ''}`} />
                                        <div className="absolute inset-4 rounded-full border border-white/5" />

                                        <svg className="h-full w-full transform -rotate-90 drop-shadow-[0_0_15px_rgba(0,0,0,0.3)]">
                                            <circle
                                                cx="50%"
                                                cy="50%"
                                                r="46%"
                                                stroke="currentColor"
                                                strokeWidth="12"
                                                fill="transparent"
                                                className="text-muted/10"
                                            />
                                            <motion.circle
                                                initial={{ strokeDashoffset: 2 * Math.PI * 130 }} // Approx circumference
                                                animate={{ strokeDashoffset: 2 * Math.PI * (144 * 0.46) * (1 - percentage / 100) }} // r=46% of 300px approx
                                                transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                                                cx="50%"
                                                cy="50%"
                                                r="46%"
                                                stroke="url(#scoreGradient)"
                                                strokeWidth="12"
                                                fill="transparent"
                                                strokeDasharray={2 * Math.PI * (144 * 0.46)} // Dynamic based on size
                                                strokeLinecap="round"
                                                className="filter drop-shadow-lg"
                                            />
                                            <defs>
                                                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                    <stop offset="0%" stopColor={percentage >= 80 ? '#34d399' : percentage >= 60 ? '#fbbf24' : '#f43f5e'} />
                                                    <stop offset="100%" stopColor={percentage >= 80 ? '#10b981' : percentage >= 60 ? '#f59e0b' : '#e11d48'} />
                                                </linearGradient>
                                            </defs>
                                        </svg>

                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 1, duration: 0.5, type: "spring" }}
                                                className="text-center"
                                            >
                                                <span className={`text-7xl md:text-8xl font-bold tracking-tighter bg-gradient-to-br ${getScoreGradient(percentage)} text-transparent bg-clip-text`}>
                                                    {percentage.toFixed(0)}%
                                                </span>
                                                <div className="mt-2 px-4 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm inline-block">
                                                    <span className="text-lg font-semibold text-foreground/90">
                                                        Grade {getScoreGrade(percentage)}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Detailed Breakdown */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="flex items-center gap-3 mb-6 px-2">
                        <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                            {testAttempt.mode === TestMode.Programming ? <Code className="h-5 w-5 text-blue-400" /> : <List className="h-5 w-5 text-blue-400" />}
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight">Detailed Analysis</h2>
                    </div>

                    <div className="space-y-4">
                        {testAttempt.mode === TestMode.Programming ? (
                            // Programming Review
                            <div className="grid gap-4">
                                {testAttempt.programmingProblems.map((prob, idx) => {
                                    const isExpanded = expandedItem === prob.id;
                                    return (
                                        <motion.div
                                            key={prob.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.7 + idx * 0.1 }}
                                            className={`group border rounded-2xl overflow-hidden transition-all duration-300 ${isExpanded ? 'bg-card/40 border-primary/20 shadow-lg' : 'bg-card/20 border-border/5 hover:bg-card/30'}`}
                                        >
                                            <div
                                                className="p-5 flex items-center justify-between cursor-pointer"
                                                onClick={() => setExpandedItem(isExpanded ? null : prob.id)}
                                            >
                                                <div className="flex items-center gap-5">
                                                    <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${prob.finalVerdict ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
                                                        {prob.finalVerdict ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">Problem {idx + 1}</h3>
                                                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                                            <span className="flex items-center gap-1"><Code className="w-3 h-3" /> {prob.selectedLanguage || 'No submission'}</span>
                                                            {prob.complexityTime && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {prob.complexityTime}</span>}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className={`p-2 rounded-full transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-white/5' : ''}`}>
                                                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                            </div>

                                            <AnimatePresence>
                                                {isExpanded && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3 }}
                                                    >
                                                        <div className="p-5 pt-0 border-t border-white/5 space-y-6">
                                                            {prob.complexityExplanation && (
                                                                <div className="mt-4 bg-purple-500/5 border border-purple-500/10 rounded-xl p-4">
                                                                    <h4 className="text-sm font-semibold text-purple-400 mb-2 flex items-center gap-2">
                                                                        <Zap className="h-4 w-4" /> Complexity Analysis
                                                                    </h4>
                                                                    <p className="text-sm text-muted-foreground leading-relaxed">{prob.complexityExplanation}</p>
                                                                </div>
                                                            )}

                                                            <div>
                                                                <div className="flex items-center justify-between mb-3">
                                                                    <h4 className="text-sm font-semibold text-foreground/80">Your Solution</h4>
                                                                    <Badge variant="outline" className="text-xs font-mono bg-black/20 border-white/10">{prob.selectedLanguage}</Badge>
                                                                </div>
                                                                <div className="relative rounded-xl overflow-hidden border border-white/5 bg-[#0d1117]">
                                                                    <pre className="p-4 text-sm font-mono text-gray-300 overflow-x-auto custom-scrollbar">
                                                                        {prob.latestCode || '// No code submitted'}
                                                                    </pre>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ) : (
                            // MCQ Review
                            <div className="grid gap-4">
                                {testAttempt.mcqAnswers.map((ans, idx) => {
                                    const question = JSON.parse(ans.questionDataJson);
                                    const isExpanded = expandedItem === ans.id;
                                    return (
                                        <motion.div
                                            key={ans.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.7 + idx * 0.1 }}
                                            className={`group border rounded-2xl overflow-hidden transition-all duration-300 ${isExpanded ? 'bg-card/40 border-primary/20 shadow-lg' : 'bg-card/20 border-border/5 hover:bg-card/30'}`}
                                        >
                                            <div
                                                className="p-5 flex items-center justify-between cursor-pointer"
                                                onClick={() => setExpandedItem(isExpanded ? null : ans.id)}
                                            >
                                                <div className="flex items-center gap-5 flex-1">
                                                    <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${ans.isCorrect ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
                                                        {ans.isCorrect ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="font-medium text-lg truncate pr-4 group-hover:text-primary transition-colors">{question.questionText}</h3>
                                                    </div>
                                                </div>
                                                <div className={`p-2 rounded-full transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-white/5' : ''}`}>
                                                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                            </div>

                                            <AnimatePresence>
                                                {isExpanded && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3 }}
                                                    >
                                                        <div className="p-5 pt-0 border-t border-white/5 space-y-6">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                                <div className={`p-4 rounded-xl border ${ans.isCorrect ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-rose-500/5 border-rose-500/10'}`}>
                                                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Your Answer</span>
                                                                    <span className={`text-lg font-medium ${ans.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>{ans.selectedOption || 'Not Answered'}</span>
                                                                </div>
                                                                {!ans.isCorrect && (
                                                                    <div className="p-4 rounded-xl border bg-emerald-500/5 border-emerald-500/10">
                                                                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Correct Answer</span>
                                                                        <span className="text-lg font-medium text-emerald-400">{ans.correctOption}</span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {question.explanation && (
                                                                <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                                                                    <h4 className="text-sm font-semibold text-blue-400 mb-2 flex items-center gap-2">
                                                                        <Target className="h-4 w-4" /> Explanation
                                                                    </h4>
                                                                    <p className="text-sm text-muted-foreground leading-relaxed">{question.explanation}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex flex-col sm:flex-row justify-center gap-4 pt-8"
                >
                    <Button
                        variant="outline"
                        onClick={() => navigate('/mentee/ai-mentor/setup')}
                        className="h-14 px-8 text-lg border-white/10 bg-white/5 hover:bg-white/10 hover:text-white transition-all rounded-xl"
                    >
                        <RefreshCcw className="mr-2 h-5 w-5" />
                        Retake Assessment
                    </Button>
                    <Button
                        onClick={() => navigate('/mentee/ai-mentor')}
                        className="h-14 px-10 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-xl shadow-blue-600/20 transition-all rounded-xl"
                    >
                        <Home className="mr-2 h-5 w-5" />
                        Back to Dashboard
                    </Button>
                </motion.div>
            </div>
        </DashboardLayout>
    );
}
