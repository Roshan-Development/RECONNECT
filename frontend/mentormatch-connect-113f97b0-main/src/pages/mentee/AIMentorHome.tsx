import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { aiMentorApi, TestHistoryItem } from '../../api/aiMentorApi';
import { Brain, Trophy, TrendingUp, Clock, BookOpen, ArrowRight, Sparkles, Calendar, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function AIMentorHome() {
    const navigate = useNavigate();
    const [history, setHistory] = useState<TestHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTestHistory();
    }, []);

    const loadTestHistory = async () => {
        try {
            const data = await aiMentorApi.getTestHistory();
            setHistory(data);
        } catch (error) {
            toast.error((error as Error).message || 'Failed to load test history');
        } finally {
            setLoading(false);
        }
    };

    const completedTests = Array.isArray(history) ? history.filter((t) => t.isCompleted) : [];

    console.log('History:', history);
    console.log('Completed Tests:', completedTests);

    const avgScore = completedTests.length > 0
        ? completedTests.reduce((sum, t) => {
            const p = typeof t.percentage === 'number' ? t.percentage : 0;
            return sum + p;
        }, 0) / completedTests.length
        : 0;

    const getDifficultyLabel = (difficulty: number) => {
        switch (difficulty) {
            case 0: return 'Beginner';
            case 1: return 'Intermediate';
            case 2: return 'Advanced';
            default: return '';
        }
    };

    const getDifficultyColor = (difficulty: number) => {
        switch (difficulty) {
            case 0: return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 1: return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 2: return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-gray-500/10 text-gray-500';
        }
    };

    const getModeLabel = (mode: number) => {
        switch (mode) {
            case 0: return 'Coding';  // Programming = 0 in C# enum
            case 1: return 'MCQ';     // MCQ = 1 in C# enum
            case 2: return 'Mix';
            default: return '';
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Hero Section */}
                {/* Header Section */}
                <div className="mb-2">
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3 mb-2">
                        AI Powered Mentor
                        <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0">
                            Beta
                        </Badge>
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-3xl">
                        Elevate your professional journey with our elite suite of AI-driven tools. Master technical assessments,
                        craft a world-class resume, and navigate your career path with precision-engineered roadmaps designed for top-tier success.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* AI Mocktest Promo */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 dark:from-purple-900/20 dark:to-blue-900/20 dark:border-purple-500/20 backdrop-blur-md p-8 flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                                Mock Test
                            </h2>
                            <p className="text-muted-foreground mt-2 max-w-xl">
                                Challenge yourself with adaptive, AI-curated assessments. Receive granular, actionable feedback to refine your expertise and dominate technical interviews.
                            </p>
                            <Button
                                onClick={() => navigate('/mentee/ai-mentor/setup')}
                                className="mt-6 bg-purple-600 hover:bg-purple-700 text-white border-0"
                            >
                                Start New Test
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-purple-500/10 to-transparent" />
                        <Brain className="absolute right-10 top-1/2 -translate-y-1/2 h-32 w-32 text-purple-500/10 rotate-12" />
                    </motion.div>

                    {/* Resume Analyzer Promo */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 dark:from-emerald-900/20 dark:to-teal-900/20 dark:border-emerald-500/20 backdrop-blur-md p-8 flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <FileText className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                                Resume Analyzer
                            </h2>
                            <p className="text-muted-foreground mt-2 max-w-xl">
                                Unlock instant, high-impact insights for your resume. Our AI dissects your profile against industry standards to ensure you stand out to recruiters at leading tech firms.
                            </p>
                            <Button
                                onClick={() => navigate('/mentee/ai-mentor/resume-analyzer')}
                                className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white border-0"
                            >
                                Analyze My Resume
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-emerald-500/10 to-transparent" />
                        <FileText className="absolute right-10 top-1/2 -translate-y-1/2 h-32 w-32 text-emerald-500/10 rotate-12" />
                    </motion.div>

                    {/* AI Resume Builder Promo */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-100 dark:from-pink-900/20 dark:to-rose-900/20 dark:border-pink-500/20 backdrop-blur-md p-8 flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <Sparkles className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                                Resume Builder
                            </h2>
                            <p className="text-muted-foreground mt-2 max-w-xl">
                                Craft a compelling professional narrative. Leverage advanced AI to optimize content, perfect grammar, and structure your resume for maximum ATS compatibility and recruiter impact.
                            </p>
                            <Button
                                onClick={() => navigate('/mentee/resume-builder-new')}
                                className="mt-6 bg-pink-600 hover:bg-pink-700 text-white border-0"
                            >
                                Build My Resume
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-pink-500/10 to-transparent" />
                        <Sparkles className="absolute right-10 top-1/2 -translate-y-1/2 h-32 w-32 text-pink-500/10 rotate-12" />
                    </motion.div>

                    {/* Career Roadmap Promo */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 dark:from-indigo-900/20 dark:to-violet-900/20 dark:border-indigo-500/20 backdrop-blur-md p-8 flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <TrendingUp className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                                Career Roadmap
                            </h2>
                            <p className="text-muted-foreground mt-2 max-w-xl">
                                Visualize your path to excellence. Generate a bespoke, milestone-driven career strategy complete with curated resources and timelines tailored to your ultimate professional ambitions.
                            </p>
                            <Button
                                onClick={() => navigate('/mentee/ai-mentor/roadmap')}
                                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white border-0"
                            >
                                Generate Roadmap
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-indigo-500/10 to-transparent" />
                        <TrendingUp className="absolute right-10 top-1/2 -translate-y-1/2 h-32 w-32 text-indigo-500/10 rotate-12" />
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Card className="border-slate-200 bg-white/80 dark:border-border/5 dark:bg-card/50 backdrop-blur-md">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                    <BookOpen className="h-6 w-6 text-blue-500" />
                                </div>
                                <div>
                                    <CardDescription>Total Tests</CardDescription>
                                    <CardTitle className="text-3xl">{history.length}</CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="border-slate-200 bg-white/80 dark:border-border/5 dark:bg-card/50 backdrop-blur-md">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                                    <Trophy className="h-6 w-6 text-green-500" />
                                </div>
                                <div>
                                    <CardDescription>Completed</CardDescription>
                                    <CardTitle className="text-3xl">{completedTests.length}</CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="border-slate-200 bg-white/80 dark:border-border/5 dark:bg-card/50 backdrop-blur-md">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                    <TrendingUp className="h-6 w-6 text-purple-500" />
                                </div>
                                <div>
                                    <CardDescription>Average Score</CardDescription>
                                    <CardTitle className="text-3xl">{avgScore.toFixed(1)}%</CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>
                </div>

                {/* Test History */}
                <Card className="border-slate-200 bg-white/80 dark:border-border/5 dark:bg-card/50 backdrop-blur-md">
                    <CardHeader>
                        <CardTitle className="text-2xl">Test History</CardTitle>
                        <CardDescription>Track your progress and review past tests</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-center py-12">
                                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                                <p className="mt-4 text-muted-foreground">Loading history...</p>
                            </div>
                        ) : history.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mx-auto mb-6">
                                    <BookOpen className="h-10 w-10 text-muted-foreground/50" />
                                </div>
                                <h4 className="text-lg font-medium mb-2">No tests yet</h4>
                                <p className="text-muted-foreground mb-6">
                                    Start your first AI-powered test to begin your learning journey!
                                </p>
                                <Button onClick={() => navigate('/mentee/ai-mentor/setup')}>
                                    Start First Test
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {Array.isArray(history) && history.map((test, index) => (
                                    <motion.div
                                        key={test.testId}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="group rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 dark:bg-card/50 dark:border-border/5 dark:hover:bg-card/80 dark:hover:border-border/10 p-6 transition-all cursor-pointer"
                                        onClick={() => {
                                            if (test.isCompleted) {
                                                navigate(`/mentee/ai-mentor/results/${test.testId}`);
                                            } else {
                                                navigate(`/mentee/ai-mentor/test/${test.testId}`);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold">{test.topic}</h3>
                                                    <Badge className={getDifficultyColor(test.difficulty)}>
                                                        {getDifficultyLabel(test.difficulty)}
                                                    </Badge>
                                                    <Badge variant="outline">{getModeLabel(test.mode)}</Badge>
                                                </div>

                                                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-4 w-4" />
                                                        {format(new Date(test.createdAt), 'MMM d, yyyy')}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-4 w-4" />
                                                        {test.duration} min
                                                    </span>
                                                </div>

                                                {test.isCompleted && typeof test.percentage === 'number' && (
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all"
                                                                style={{ width: `${test.percentage}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-lg font-bold text-purple-400">
                                                            {test.percentage.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                variant="ghost"
                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                {test.isCompleted ? 'View Results' : 'Continue Test'}
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
