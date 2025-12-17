import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { aiMentorApi, ResumeAnalysisResponse } from '@/api/aiMentorApi';
import { Upload, FileText, CheckCircle, AlertTriangle, XCircle, ArrowRight, Loader2, Sparkles, Target, Lightbulb, GraduationCap, Briefcase, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const PRO_TIPS = [
    {
        icon: <Target className="w-6 h-6 text-blue-400" />,
        title: "Tailor to the Role",
        text: "Customize your resume for every application. Match keywords from the job description."
    },
    {
        icon: <Briefcase className="w-6 h-6 text-purple-400" />,
        title: "Quantify Impact",
        text: "Use numbers! 'Increased sales by 20%' is far better than 'Responsible for sales'."
    },
    {
        icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
        title: "Action Verbs",
        text: "Start bullet points with strong verbs like 'Led', 'Developed', 'Optimized', or 'Created'."
    },
    {
        icon: <GraduationCap className="w-6 h-6 text-amber-400" />,
        title: "Keep it Clean",
        text: "Use a clean, professional layout. Avoid excessive graphics that might confuse ATS."
    }
];

export default function ResumeAnalyzer() {
    const navigate = useNavigate();
    const [file, setFile] = useState<File | null>(null);
    const [targetRole, setTargetRole] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<ResumeAnalysisResponse | null>(null);
    const [currentTipIndex, setCurrentTipIndex] = useState(0);

    // Rotate tips during analysis
    useEffect(() => {
        if (!analyzing) return;
        const interval = setInterval(() => {
            setCurrentTipIndex((prev) => (prev + 1) % PRO_TIPS.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [analyzing]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type === 'application/pdf') {
            setFile(droppedFile);
        } else {
            toast.error('Please upload a PDF file');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type === 'application/pdf') {
                setFile(selectedFile);
            } else {
                toast.error('Please upload a PDF file');
            }
        }
    };

    const handleAnalyze = async () => {
        if (!file || !targetRole) return;

        setAnalyzing(true);
        setResult(null);

        // Minimum loading time of 6 seconds to show at least 2 tips
        const minLoadingTime = new Promise(resolve => setTimeout(resolve, 6000));

        try {
            const [data] = await Promise.all([
                aiMentorApi.analyzeResume(file, targetRole),
                minLoadingTime
            ]);

            if (data.score === 0) {
                throw new Error("Analysis inconclusive. Please ensure the PDF contains readable text.");
            }

            setResult(data);
            toast.success('Resume analysis complete!');
        } catch (error) {
            console.error("Analysis error:", error);
            toast.error((error as Error).message || 'Failed to analyze resume');
            setResult(null);
        } finally {
            setAnalyzing(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-rose-400';
    };

    const getScoreGradient = (score: number) => {
        if (score >= 80) return 'from-emerald-400 to-teal-500';
        if (score >= 60) return 'from-amber-400 to-orange-500';
        return 'from-rose-500 to-red-600';
    };

    if (analyzing) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
                <div className="max-w-2xl w-full">
                    <div className="flex flex-col items-center gap-8">
                        {/* Premium Loader */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full animate-pulse" />
                            <div className="relative h-32 w-32">
                                <svg className="animate-spin-slow w-full h-full" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" className="text-slate-800" />
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="url(#loaderGradient)" strokeWidth="4" strokeDasharray="283" strokeDashoffset="75" strokeLinecap="round" className="animate-[spin_3s_linear_infinite]" />
                                    <defs>
                                        <linearGradient id="loaderGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#60a5fa" />
                                            <stop offset="50%" stopColor="#a855f7" />
                                            <stop offset="100%" stopColor="#ec4899" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Sparkles className="w-10 h-10 text-blue-400 animate-pulse" />
                                </div>
                            </div>
                        </div>

                        {/* Pro Tips Carousel */}
                        <div className="w-full bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

                            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-6 flex items-center justify-center gap-2">
                                <Lightbulb className="w-4 h-4" />
                                AI Analysis in Progress
                            </h3>

                            <div className="h-32 relative">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={currentTipIndex}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.5 }}
                                        className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                                    >
                                        <div className="p-3 rounded-full bg-slate-800/50 mb-2">
                                            {PRO_TIPS[currentTipIndex].icon}
                                        </div>
                                        <h4 className="text-xl font-bold text-slate-100">
                                            {PRO_TIPS[currentTipIndex].title}
                                        </h4>
                                        <p className="text-slate-400 max-w-md mx-auto">
                                            {PRO_TIPS[currentTipIndex].text}
                                        </p>
                                    </motion.div>
                                </AnimatePresence>
                            </div>

                            <div className="flex justify-center gap-2 mt-6">
                                {PRO_TIPS.map((_, idx) => (
                                    <div
                                        key={idx}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentTipIndex ? 'w-8 bg-blue-500' : 'w-2 bg-slate-800'
                                            }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-4xl font-bold tracking-tight">
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
                                AI Resume Analyzer
                            </span>
                        </h1>
                        <p className="text-slate-400 mt-2 text-lg">
                            Get professional, AI-powered feedback to land your dream job.
                        </p>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Button
                            variant="outline"
                            onClick={() => navigate('/mentee/ai-mentor')}
                            className="border-slate-800 hover:bg-slate-800/50 text-slate-300"
                        >
                            Back to AI Mentor
                        </Button>
                    </motion.div>
                </div>

                <AnimatePresence mode="wait">
                    {!result ? (
                        <motion.div
                            key="upload-form"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.4 }}
                        >
                            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl shadow-2xl overflow-hidden relative group">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                                <CardContent className="p-8 md:p-12 space-y-10 relative z-10">
                                    {/* Role Input */}
                                    <div className="space-y-4">
                                        <Label htmlFor="role" className="text-xl font-semibold text-slate-200">Target Role</Label>
                                        <div className="relative group/input">
                                            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg opacity-30 group-hover/input:opacity-70 blur transition duration-500" />
                                            <div className="relative flex items-center">
                                                <Target className="absolute left-4 h-6 w-6 text-slate-500 group-focus-within/input:text-blue-400 transition-colors" />
                                                <Input
                                                    id="role"
                                                    placeholder="e.g. Senior Full Stack Developer"
                                                    className="pl-12 h-16 text-xl bg-slate-950/80 border-slate-800 focus:ring-0 focus:border-transparent placeholder:text-slate-600 rounded-lg text-slate-200"
                                                    value={targetRole}
                                                    onChange={(e) => setTargetRole(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* File Upload */}
                                    <div className="space-y-4">
                                        <Label className="text-xl font-semibold text-slate-200">Upload Resume</Label>
                                        <motion.div
                                            whileHover={{ scale: 1.01 }}
                                            whileTap={{ scale: 0.99 }}
                                            className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer overflow-hidden ${isDragging
                                                ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
                                                : file
                                                    ? 'border-emerald-500/50 bg-emerald-500/5'
                                                    : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/30'
                                                }`}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            onClick={() => document.getElementById('file-upload')?.click()}
                                        >
                                            <input
                                                id="file-upload"
                                                type="file"
                                                accept=".pdf"
                                                className="hidden"
                                                onChange={handleFileChange}
                                            />

                                            <AnimatePresence mode="wait">
                                                {file ? (
                                                    <motion.div
                                                        key="file-selected"
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -10 }}
                                                        className="flex flex-col items-center gap-4"
                                                    >
                                                        <div className="h-20 w-20 rounded-full bg-emerald-500/20 flex items-center justify-center ring-4 ring-emerald-500/10">
                                                            <FileText className="h-10 w-10 text-emerald-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-medium text-emerald-400">{file.name}</p>
                                                            <p className="text-sm text-slate-400 mt-1">
                                                                {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                                                            </p>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setFile(null);
                                                            }}
                                                            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                                                        >
                                                            Remove File
                                                        </Button>
                                                    </motion.div>
                                                ) : (
                                                    <motion.div
                                                        key="upload-prompt"
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -10 }}
                                                        className="flex flex-col items-center gap-6"
                                                    >
                                                        <div className="h-24 w-24 rounded-full bg-slate-800/50 flex items-center justify-center ring-8 ring-slate-800/30 group-hover:bg-slate-800 transition-colors duration-500">
                                                            <Upload className="h-10 w-10 text-slate-400 group-hover:scale-110 transition-transform duration-500" />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-medium text-slate-200">Drag & drop your resume</p>
                                                            <p className="text-base text-slate-500 mt-2">
                                                                Supports PDF up to 10MB
                                                            </p>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    </div>

                                    <Button
                                        className="w-full h-16 text-xl font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/25 transition-all duration-300 rounded-xl"
                                        disabled={!file || !targetRole}
                                        onClick={handleAnalyze}
                                    >
                                        <div className="flex items-center gap-2 group">
                                            <span>Analyze Resume</span>
                                            <Sparkles className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                                        </div>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="space-y-8"
                        >
                            {/* Score Section */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="lg:col-span-1"
                                >
                                    <Card className="h-full border-slate-800 bg-slate-900/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-b from-slate-800/20 to-transparent opacity-50" />
                                        <CardContent className="p-8 flex flex-col items-center justify-center h-full min-h-[350px] relative z-10">
                                            <div className="relative h-64 w-64 flex items-center justify-center">
                                                {/* Outer Glow */}
                                                <div className={`absolute inset-0 rounded-full blur-3xl opacity-20 bg-gradient-to-r ${getScoreGradient(result.score)}`} />

                                                <svg className="h-full w-full transform -rotate-90 drop-shadow-2xl">
                                                    {/* Background Circle */}
                                                    <circle
                                                        cx="128"
                                                        cy="128"
                                                        r="110"
                                                        stroke="currentColor"
                                                        strokeWidth="16"
                                                        fill="transparent"
                                                        className="text-slate-800"
                                                    />
                                                    {/* Progress Circle */}
                                                    <motion.circle
                                                        initial={{ strokeDashoffset: 2 * Math.PI * 110 }}
                                                        animate={{ strokeDashoffset: 2 * Math.PI * 110 * (1 - result.score / 100) }}
                                                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                                                        cx="128"
                                                        cy="128"
                                                        r="110"
                                                        stroke="url(#scoreGradient)"
                                                        strokeWidth="16"
                                                        fill="transparent"
                                                        strokeDasharray={2 * Math.PI * 110}
                                                        strokeLinecap="round"
                                                    />
                                                    <defs>
                                                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                            <stop offset="0%" stopColor={result.score >= 80 ? '#34d399' : result.score >= 60 ? '#fbbf24' : '#f43f5e'} />
                                                            <stop offset="100%" stopColor={result.score >= 80 ? '#10b981' : result.score >= 60 ? '#f59e0b' : '#e11d48'} />
                                                        </linearGradient>
                                                    </defs>
                                                </svg>
                                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                    <motion.span
                                                        initial={{ opacity: 0, scale: 0.5 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: 1, duration: 0.5 }}
                                                        className={`text-7xl font-bold tracking-tighter ${getScoreColor(result.score)}`}
                                                    >
                                                        {result.score}
                                                    </motion.span>
                                                    <span className="text-sm font-medium text-slate-500 uppercase tracking-widest mt-2">
                                                        Match Score
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="lg:col-span-2"
                                >
                                    <Card className="h-full border-slate-800 bg-slate-900/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                                                Executive Summary
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="prose prose-invert max-w-none">
                                                <p className="text-lg leading-relaxed text-slate-300 font-light">
                                                    {result.summary}
                                                </p>
                                            </div>

                                            <div className="mt-8 grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
                                                    <div className="text-sm text-slate-400 mb-1">Target Role</div>
                                                    <div className="text-lg font-medium text-slate-200">{targetRole}</div>
                                                </div>
                                                <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
                                                    <div className="text-sm text-slate-400 mb-1">File Analyzed</div>
                                                    <div className="text-lg font-medium text-slate-200 truncate">{file?.name}</div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Strengths */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 }}
                                >
                                    <Card className="h-full border-emerald-500/20 bg-emerald-950/10 backdrop-blur-xl">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-3 text-emerald-400 text-xl">
                                                <div className="p-2 rounded-lg bg-emerald-500/10">
                                                    <CheckCircle className="h-6 w-6" />
                                                </div>
                                                Key Strengths
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-4">
                                                {result.strengths.map((item, i) => (
                                                    <motion.li
                                                        key={i}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.8 + (i * 0.1) }}
                                                        className="flex items-start gap-4 group"
                                                    >
                                                        <span className="mt-2 h-2 w-2 rounded-full bg-emerald-500 shrink-0 group-hover:scale-150 transition-transform" />
                                                        <span className="text-slate-300 text-lg">{item}</span>
                                                    </motion.li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                </motion.div>

                                {/* Weaknesses */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7 }}
                                >
                                    <Card className="h-full border-rose-500/20 bg-rose-950/10 backdrop-blur-xl">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-3 text-rose-400 text-xl">
                                                <div className="p-2 rounded-lg bg-rose-500/10">
                                                    <XCircle className="h-6 w-6" />
                                                </div>
                                                Areas for Improvement
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-4">
                                                {result.weaknesses.map((item, i) => (
                                                    <motion.li
                                                        key={i}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.9 + (i * 0.1) }}
                                                        className="flex items-start gap-4 group"
                                                    >
                                                        <span className="mt-2 h-2 w-2 rounded-full bg-rose-500 shrink-0 group-hover:scale-150 transition-transform" />
                                                        <span className="text-slate-300 text-lg">{item}</span>
                                                    </motion.li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </div>

                            {/* Suggestions */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                            >
                                <Card className="border-blue-500/20 bg-blue-950/10 backdrop-blur-xl overflow-hidden">
                                    <div className="absolute top-0 right-0 p-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-3 text-blue-400 text-xl relative z-10">
                                            <div className="p-2 rounded-lg bg-blue-500/10">
                                                <AlertTriangle className="h-6 w-6" />
                                            </div>
                                            Actionable Suggestions
                                        </CardTitle>
                                        <CardDescription className="text-base relative z-10 text-slate-400">
                                            Specific steps you can take to improve your resume for this role.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="relative z-10">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {result.improvementSuggestions.map((item, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: 1 + (i * 0.1) }}
                                                    className="p-6 rounded-xl bg-slate-800/30 border border-slate-700/50 flex items-start gap-4 hover:bg-slate-800/50 transition-colors group"
                                                >
                                                    <div className="mt-1 h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 text-blue-400 text-sm font-bold group-hover:bg-blue-500 group-hover:text-white transition-all">
                                                        {i + 1}
                                                    </div>
                                                    <p className="text-slate-300 text-base leading-relaxed">{item}</p>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.5 }}
                                className="flex justify-center pt-8"
                            >
                                <Button
                                    size="lg"
                                    onClick={() => {
                                        setResult(null);
                                        setFile(null);
                                    }}
                                    className="h-14 px-8 text-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-full hover:scale-105 transition-all duration-300"
                                >
                                    Analyze Another Resume
                                </Button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}
