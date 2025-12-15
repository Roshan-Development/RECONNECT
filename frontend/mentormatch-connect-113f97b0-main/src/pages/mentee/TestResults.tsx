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

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="flex flex-col items-center gap-4">
                        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        <p className="text-muted-foreground animate-pulse">Calculating score...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!testAttempt) return null;

    const percentage = (testAttempt.totalScore / testAttempt.maxScore) * 100 || 0;
    const durationMins = Math.floor((new Date(testAttempt.endedAt || new Date()).getTime() - new Date(testAttempt.startedAt).getTime()) / 1000 / 60);

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                {/* Hero Score Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Card className="border-border/10 bg-card/40 backdrop-blur-xl shadow-2xl overflow-hidden relative">
                        <div className={`absolute inset-0 bg-gradient-to-br ${getScoreGradient(percentage)} opacity-10`} />
                        <CardContent className="relative p-8 md:p-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                                <div className="text-center md:text-left space-y-6">
                                    <div>
                                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-2">
                                            Assessment Complete! 🎉
                                        </h1>
                                        <p className="text-xl text-muted-foreground">
                                            Here's how you performed on your <span className="text-foreground font-medium">{testAttempt.mode === TestMode.Programming ? 'Programming Challenge' : `${testAttempt.subject} Assessment`}</span>
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                        <Badge variant="outline" className="px-4 py-2 text-base border-border/10 bg-card/5">
                                            {testAttempt.difficulty}
                                        </Badge>
                                        <Badge variant="outline" className="px-4 py-2 text-base border-border/10 bg-card/5">
                                            {testAttempt.mode === TestMode.Programming ? testAttempt.programmingProblems.length : testAttempt.mcqAnswers.length} Questions
                                        </Badge>
                                        <Badge variant="outline" className="px-4 py-2 text-base border-border/10 bg-card/5">
                                            {durationMins} mins
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex justify-center">
                                    <div className="relative h-64 w-64 flex items-center justify-center">
                                        {/* Outer Glow */}
                                        <div className={`absolute inset-0 rounded-full blur-3xl opacity-20 bg-gradient-to-r ${getScoreGradient(percentage)}`} />

                                        <svg className="h-full w-full transform -rotate-90 drop-shadow-2xl">
                                            <circle
                                                cx="128"
                                                cy="128"
                                                r="110"
                                                stroke="currentColor"
                                                strokeWidth="12"
                                                fill="transparent"
                                                className="text-muted/20"
                                            />
                                            <motion.circle
                                                initial={{ strokeDashoffset: 2 * Math.PI * 110 }}
                                                animate={{ strokeDashoffset: 2 * Math.PI * 110 * (1 - percentage / 100) }}
                                                transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                                                cx="128"
                                                cy="128"
                                                r="110"
                                                stroke="url(#scoreGradient)"
                                                strokeWidth="12"
                                                fill="transparent"
                                                strokeDasharray={2 * Math.PI * 110}
                                                strokeLinecap="round"
                                            />
                                            <defs>
                                                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                    <stop offset="0%" stopColor={percentage >= 80 ? '#34d399' : percentage >= 60 ? '#fbbf24' : '#f43f5e'} />
                                                    <stop offset="100%" stopColor={percentage >= 80 ? '#10b981' : percentage >= 60 ? '#f59e0b' : '#e11d48'} />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <motion.span
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 1, duration: 0.5 }}
                                                className={`text-6xl font-bold tracking-tighter ${getScoreColor(percentage)}`}
                                            >
                                                {percentage.toFixed(0)}%
                                            </motion.span>
                                            <span className="text-2xl font-bold text-foreground/80 mt-1">
                                                Grade {getScoreGrade(percentage)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Detailed Breakdown */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Card className="border-border/10 bg-card/40 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {testAttempt.mode === TestMode.Programming ? <Code className="h-5 w-5 text-blue-400" /> : <List className="h-5 w-5 text-blue-400" />}
                                Detailed Review
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {testAttempt.mode === TestMode.Programming ? (
                                // Programming Review
                                <div className="space-y-4">
                                    {testAttempt.programmingProblems.map((prob, idx) => {
                                        const isExpanded = expandedItem === prob.id;
                                        return (
                                            <div key={prob.id} className="border border-border/10 rounded-lg bg-card/20 overflow-hidden">
                                                <div
                                                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-card/30 transition-colors"
                                                    onClick={() => setExpandedItem(isExpanded ? null : prob.id)}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        {prob.finalVerdict ? (
                                                            <CheckCircle className="h-5 w-5 text-emerald-500" />
                                                        ) : (
                                                            <XCircle className="h-5 w-5 text-rose-500" />
                                                        )}
                                                        <div>
                                                            <h3 className="font-medium">Problem {idx + 1}</h3>
                                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                                <Badge variant="outline" className="text-[10px]">{prob.selectedLanguage || 'No submission'}</Badge>
                                                                {prob.complexityTime && <span>Time: {prob.complexityTime}</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                </div>

                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div
                                                            initial={{ height: 0 }}
                                                            animate={{ height: 'auto' }}
                                                            exit={{ height: 0 }}
                                                            className="overflow-hidden"
                                                        >
                                                            <div className="p-4 border-t border-border/10 bg-card/10 space-y-4">
                                                                {prob.complexityExplanation && (
                                                                    <div className="bg-purple-500/10 border border-purple-500/20 rounded p-3">
                                                                        <h4 className="text-sm font-semibold text-purple-400 mb-1 flex items-center gap-2">
                                                                            <Zap className="h-3 w-3" /> Complexity Analysis
                                                                        </h4>
                                                                        <p className="text-sm text-purple-200/80">{prob.complexityExplanation}</p>
                                                                    </div>
                                                                )}

                                                                <div>
                                                                    <h4 className="text-sm font-semibold mb-2">Your Code:</h4>
                                                                    <pre className="bg-black/30 p-3 rounded text-xs font-mono overflow-x-auto">
                                                                        {prob.latestCode || '// No code submitted'}
                                                                    </pre>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                // MCQ Review
                                <div className="space-y-4">
                                    {testAttempt.mcqAnswers.map((ans, idx) => {
                                        const question = JSON.parse(ans.questionDataJson);
                                        const isExpanded = expandedItem === ans.id;
                                        return (
                                            <div key={ans.id} className="border border-border/10 rounded-lg bg-card/20 overflow-hidden">
                                                <div
                                                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-card/30 transition-colors"
                                                    onClick={() => setExpandedItem(isExpanded ? null : ans.id)}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        {ans.isCorrect ? (
                                                            <CheckCircle className="h-5 w-5 text-emerald-500" />
                                                        ) : (
                                                            <XCircle className="h-5 w-5 text-rose-500" />
                                                        )}
                                                        <div className="flex-1">
                                                            <h3 className="font-medium truncate max-w-md">{question.questionText}</h3>
                                                        </div>
                                                    </div>
                                                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                </div>

                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div
                                                            initial={{ height: 0 }}
                                                            animate={{ height: 'auto' }}
                                                            exit={{ height: 0 }}
                                                            className="overflow-hidden"
                                                        >
                                                            <div className="p-4 border-t border-border/10 bg-card/10 space-y-4">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                    <div className={`p-3 rounded border ${ans.isCorrect ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                                                                        <span className="text-xs text-muted-foreground block mb-1">Your Answer</span>
                                                                        <span className={ans.isCorrect ? 'text-emerald-400' : 'text-rose-400'}>{ans.selectedOption || 'Not Answered'}</span>
                                                                    </div>
                                                                    {!ans.isCorrect && (
                                                                        <div className="p-3 rounded border bg-emerald-500/10 border-emerald-500/20">
                                                                            <span className="text-xs text-muted-foreground block mb-1">Correct Answer</span>
                                                                            <span className="text-emerald-400">{ans.correctOption}</span>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {question.explanation && (
                                                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                                                                        <h4 className="text-sm font-semibold text-blue-400 mb-1 flex items-center gap-2">
                                                                            <Target className="h-3 w-3" /> Explanation
                                                                        </h4>
                                                                        <p className="text-sm text-blue-200/80">{question.explanation}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="flex justify-center gap-4 pt-8"
                >
                    <Button
                        variant="outline"
                        onClick={() => navigate('/mentee/ai-mentor/setup')}
                        className="h-14 px-8 text-lg border-border/10 hover:bg-card/5"
                    >
                        <RefreshCcw className="mr-2 h-5 w-5" />
                        Retake Test
                    </Button>
                    <Button
                        onClick={() => navigate('/mentee/ai-mentor')}
                        className="h-14 px-8 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/20"
                    >
                        <Home className="mr-2 h-5 w-5" />
                        Back to Dashboard
                    </Button>
                </motion.div>
            </div>
        </DashboardLayout>
    );
}
