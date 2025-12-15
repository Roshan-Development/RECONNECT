import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Briefcase,
    Building2,
    Calendar,
    Clock,
    FileText,
    Loader2,
    Target,
    Sparkles,
    CheckCircle2,
    BookOpen,
    Trophy,
    ArrowRight,
    Download,
    ExternalLink,
    Lightbulb,
    ArrowLeft,
    Brain,
    FileSpreadsheet,
    Upload,
    Zap,
    Layout,
    Github,
    Users,
    Rocket,
    Star,
    TrendingUp,
    Award,
    ChevronRight,
    Play,
    Flame,
    GraduationCap,
    Code2,
    CircleDot,
    MapPin
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import aiMentorApi, { CareerRoadmapResponse } from '@/api/aiMentorApi';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

// Animated gradient background component
const AnimatedBackground = () => (
    <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[#0a0a0f]" />
        <div className="absolute top-0 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-violet-600/20 via-purple-600/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-0 -right-40 w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 via-blue-600/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-indigo-500/5 to-transparent rounded-full" />
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
    </div>
);

// Premium loading animation
const LoadingOrbit = () => (
    <div className="relative w-32 h-32">
        {/* Outer ring */}
        <motion.div
            className="absolute inset-0 rounded-full border-2 border-violet-500/20"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        {/* Middle ring */}
        <motion.div
            className="absolute inset-4 rounded-full border-2 border-cyan-500/30"
            animate={{ rotate: -360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        {/* Inner ring */}
        <motion.div
            className="absolute inset-8 rounded-full border-2 border-violet-400/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
        {/* Center glow */}
        <div className="absolute inset-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 animate-pulse" />
        {/* Orbiting dots */}
        {[0, 1, 2].map((i) => (
            <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400"
                style={{ top: '50%', left: '50%' }}
                animate={{
                    x: [0, Math.cos(i * 2.094) * 50, 0],
                    y: [0, Math.sin(i * 2.094) * 50, 0],
                }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
            />
        ))}
    </div>
);

// Progress ring component
const ProgressRing = ({ progress, size = 120, strokeWidth = 8 }: { progress: number; size?: number; strokeWidth?: number }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(139, 92, 246, 0.1)"
                    strokeWidth={strokeWidth}
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="url(#progressGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                />
                <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#06B6D4" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    {progress}%
                </span>
            </div>
        </div>
    );
};

// Glowing card wrapper
const GlowCard = ({ children, className = "", glowColor = "violet" }: { children: React.ReactNode; className?: string; glowColor?: string }) => (
    <motion.div
        className={`relative group ${className}`}
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ duration: 0.3 }}
    >
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${glowColor === 'cyan' ? 'from-cyan-500 to-blue-500' : glowColor === 'gold' ? 'from-amber-500 to-orange-500' : 'from-violet-500 to-purple-500'} rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`} />
        <div className="relative bg-[#12121a]/80 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden">
            {children}
        </div>
    </motion.div>
);

// Milestone badge component
const MilestoneBadge = ({ icon: Icon, label, achieved = false }: { icon: React.ElementType; label: string; achieved?: boolean }) => (
    <motion.div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${achieved
            ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/30'
            : 'bg-white/5 text-gray-500 border border-white/5'
            }`}
        whileHover={{ scale: 1.05 }}
    >
        <Icon className="w-3.5 h-3.5" />
        {label}
    </motion.div>
);

// Helper function to format text into bullet points
const formatTextToPoints = (text: string): string[] => {
    if (!text) return [];

    // Split by common patterns: numbered items (1. 2. etc), ** markers, or new lines
    const patterns = [
        /\d+\.\s*\*\*[^*]+\*\*:?\s*/g,  // "1. **Topic**:" pattern
        /\*\*[^*]+\*\*:?\s*/g,           // "**Topic**:" pattern
        /\d+\.\s+/g,                      // "1. " pattern
    ];

    // Try to extract meaningful sections
    let points: string[] = [];

    // First, try splitting by numbered items with bold headers
    const numberedBoldPattern = /(\d+\.\s*\*\*[^*]+\*\*:?[^0-9]*?)(?=\d+\.\s*\*\*|$)/g;
    const numberedBoldMatches = text.match(numberedBoldPattern);

    if (numberedBoldMatches && numberedBoldMatches.length > 1) {
        points = numberedBoldMatches.map(match => {
            // Clean up the text
            return match
                .replace(/^\d+\.\s*/, '')                    // Remove leading number
                .replace(/\*\*([^*]+)\*\*/g, '$1')           // Remove ** markers but keep text
                .replace(/:\s*/, ': ')                        // Clean up colons
                .trim();
        }).filter(p => p.length > 10);                        // Filter out too short items
    }

    // If that didn't work, try splitting by just numbers
    if (points.length < 2) {
        const numberedPattern = /(\d+\.\s+[^0-9]+?)(?=\d+\.|$)/g;
        const numberedMatches = text.match(numberedPattern);

        if (numberedMatches && numberedMatches.length > 1) {
            points = numberedMatches.map(match =>
                match.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim()
            ).filter(p => p.length > 10);
        }
    }

    // If still no luck, split by sentences and group
    if (points.length < 2) {
        const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.length > 20);
        if (sentences.length > 3) {
            // Group every 2-3 sentences as a point
            for (let i = 0; i < sentences.length; i += 2) {
                const group = sentences.slice(i, Math.min(i + 2, sentences.length)).join(' ');
                if (group.length > 20) {
                    points.push(group.replace(/\*\*/g, '').trim());
                }
            }
        }
    }

    // Fallback: return original text cleaned up
    if (points.length < 2) {
        return [text.replace(/\*\*/g, '').trim()];
    }

    return points.slice(0, 8); // Limit to 8 points max
};

const loadingMessages = [
    { text: "Analyzing market trends...", icon: TrendingUp },
    { text: "Mapping skill requirements...", icon: Brain },
    { text: "Building your personalized path...", icon: Rocket },
    { text: "Optimizing for success...", icon: Star }
];

const CareerRoadmap = () => {
    const { toast } = useToast();
    const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [isParsingResume, setIsParsingResume] = useState(false);

    const [loadingPhase, setLoadingPhase] = useState(0);



    useEffect(() => {
        if (step === 'loading') {
            const interval = setInterval(() => {
                setLoadingPhase(prev => (prev + 1) % loadingMessages.length);
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [step]);

    // Background data extracted from resume (not shown to user)
    const [backgroundContext, setBackgroundContext] = useState({
        currentRole: '',
        skills: [] as string[],
        industry: '',
        skillLevel: ''
    });

    // Explicit 4 fields requested by user
    const [formData, setFormData] = useState({
        targetRole: '',
        targetCompany: '',
        timeframeMonths: 6,
        hoursPerWeek: 10
    });

    const [roadmap, setRoadmap] = useState<CareerRoadmapResponse | null>(null);

    const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setResumeFile(file);
            setIsParsingResume(true);
            try {
                const profile = await aiMentorApi.parseResume(file);
                setBackgroundContext({
                    currentRole: profile.currentRole,
                    skills: profile.skills,
                    industry: profile.industry,
                    skillLevel: profile.skillLevel
                });
                toast({
                    title: "✨ Resume Analyzed",
                    description: "Background context extracted successfully.",
                });
            } catch (error) {
                console.error("Resume parsing failed:", error);
                toast({
                    title: "Parsing Failed",
                    description: "Could not parse resume. Proceeding without background context.",
                    variant: "destructive"
                });
            } finally {
                setIsParsingResume(false);
            }
        }
    };

    const handleGenerate = async () => {
        if (!formData.targetRole || !formData.targetCompany) {
            toast({
                title: "Missing fields",
                description: "Please fill in Target Role and Target Company.",
                variant: "destructive"
            });
            return;
        }

        setStep('loading');
        try {
            const response = await aiMentorApi.generateRoadmap({
                ...formData,
                currentRole: backgroundContext.currentRole || 'Student',
                skills: backgroundContext.skills || [],
                industrySector: backgroundContext.industry || 'Technology',
                currentSkillLevel: backgroundContext.skillLevel || 'Beginner',
                targetSalary: 'Market Standard',
                careerGoal: `Become a ${formData.targetRole} at ${formData.targetCompany}`,
                preferredLearningStyle: 'Mixed'
            });
            setRoadmap(response);
            setStep('result');
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to generate roadmap. Please try again.",
                variant: "destructive"
            });
            setStep('input');
        }
    };

    const exportToPDF = () => {
        if (!roadmap) return;
        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text("AI Career Roadmap", 20, 20);
        doc.setFontSize(12);
        doc.text(`Target Role: ${formData.targetRole}`, 20, 30);
        doc.text(`Target Company: ${formData.targetCompany}`, 20, 38);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 46);

        doc.setFontSize(16);
        doc.text("Executive Summary", 20, 60);
        doc.setFontSize(10);
        const splitSummary = doc.splitTextToSize(roadmap.overview, 170);
        doc.text(splitSummary, 20, 70);

        let yPos = 70 + (splitSummary.length * 5) + 10;

        doc.setFontSize(16);
        doc.text("Weekly Schedule", 20, yPos);
        yPos += 10;

        roadmap.weeklySchedule.forEach((week) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(12);
            doc.text(`${week.week}: ${week.focus}`, 20, yPos);
            yPos += 7;
            doc.setFontSize(10);
            doc.text(`Tasks: ${week.tasks}`, 25, yPos);
            yPos += 10;

            if (week.dailyBreakdown && week.dailyBreakdown.length > 0) {
                week.dailyBreakdown.forEach(day => {
                    if (yPos > 280) {
                        doc.addPage();
                        yPos = 20;
                    }
                    doc.setFontSize(9);
                    doc.text(`  - ${day.day}: ${day.activity}`, 30, yPos);
                    yPos += 6;
                });
                yPos += 5;
            }
        });

        doc.save("career-roadmap.pdf");
        toast({ title: "PDF Downloaded", description: "Your roadmap has been saved." });
    };

    const exportToExcel = () => {
        if (!roadmap) return;
        const wb = XLSX.utils.book_new();
        const scheduleData = roadmap.weeklySchedule.map(w => ({
            Week: w.week,
            Focus: w.focus,
            Tasks: w.tasks,
            Resources: w.resources.join(", ")
        }));
        const wsSchedule = XLSX.utils.json_to_sheet(scheduleData);
        XLSX.utils.book_append_sheet(wb, wsSchedule, "Schedule");
        XLSX.writeFile(wb, "career-roadmap.xlsx");
        toast({ title: "Excel Downloaded", description: "Your roadmap has been saved." });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">
            <AnimatedBackground />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
                {/* Premium Header */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12"
                >
                    <div className="flex items-center gap-4">
                        <Link to="/mentee/ai-mentor">
                            <motion.button
                                whileHover={{ scale: 1.1, x: -4 }}
                                whileTap={{ scale: 0.95 }}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </motion.button>
                        </Link>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500">
                                    <Brain className="w-6 h-6 text-white" />
                                </div>
                                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                    AI Career Roadmap
                                </h1>
                                <span className="px-3 py-1 text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-white shadow-lg shadow-orange-500/25">
                                    PRO
                                </span>
                            </div>
                            <p className="text-gray-400 text-sm md:text-base">
                                Your personalized path to career excellence
                            </p>
                        </div>
                    </div>

                    {step === 'result' && (
                        <div className="flex gap-3">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={exportToPDF}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
                            >
                                <FileText className="w-4 h-4" />
                                Export PDF
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={exportToExcel}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium"
                            >
                                <FileSpreadsheet className="w-4 h-4" />
                                Export Excel
                            </motion.button>
                        </div>
                    )}
                </motion.header>

                {/* Input Step */}
                <AnimatePresence mode="wait">
                    {step === 'input' && (
                        <motion.div
                            key="input"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="max-w-4xl mx-auto space-y-8"
                        >
                            {/* Hero Section */}
                            <motion.div variants={itemVariants} className="text-center mb-12">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", delay: 0.2 }}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500/10 to-cyan-500/10 border border-violet-500/20 mb-6"
                                >
                                    <Sparkles className="w-4 h-4 text-violet-400" />
                                    <span className="text-sm text-gray-300">Powered by Advanced AI</span>
                                </motion.div>
                                <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                                    Build Your Dream Career
                                </h2>
                                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                                    Get a personalized, week-by-week action plan tailored to your goals, skills, and timeline.
                                </p>
                            </motion.div>

                            {/* Resume Upload Card */}
                            <motion.div variants={itemVariants}>
                                <GlowCard>
                                    <div className="p-6 md:p-8">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/20">
                                                <FileText className="w-5 h-5 text-violet-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-white">Upload Resume</h3>
                                                <p className="text-sm text-gray-400">Optional • Enhances personalization</p>
                                            </div>
                                            <Badge className="ml-auto bg-violet-500/10 text-violet-300 border-violet-500/20">
                                                Recommended
                                            </Badge>
                                        </div>

                                        {isParsingResume ? (
                                            <div className="flex items-center justify-center gap-4 py-8">
                                                <div className="relative">
                                                    <div className="w-10 h-10 border-2 border-violet-500/20 rounded-full" />
                                                    <motion.div
                                                        className="absolute inset-0 w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full"
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                    />
                                                </div>
                                                <p className="text-gray-400">Extracting insights from your resume...</p>
                                            </div>
                                        ) : resumeFile ? (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-green-500/20">
                                                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-white">{resumeFile.name}</p>
                                                        <p className="text-xs text-green-400">Context extracted successfully</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        setResumeFile(null);
                                                        setBackgroundContext({ currentRole: '', skills: [], industry: '', skillLevel: '' });
                                                    }}
                                                    className="px-3 py-1.5 text-sm rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                                >
                                                    Change
                                                </button>
                                            </motion.div>
                                        ) : (
                                            <label
                                                htmlFor="resume-upload"
                                                className="cursor-pointer block"
                                            >
                                                <motion.div
                                                    whileHover={{ scale: 1.01 }}
                                                    className="flex flex-col items-center gap-4 p-8 rounded-xl border-2 border-dashed border-white/10 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
                                                >
                                                    <div className="p-4 rounded-full bg-gradient-to-br from-violet-500/10 to-cyan-500/10">
                                                        <Upload className="w-8 h-8 text-gray-400" />
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="font-medium text-gray-300">Drop your resume here or click to upload</p>
                                                        <p className="text-sm text-gray-500 mt-1">PDF format • Max 10MB</p>
                                                    </div>
                                                </motion.div>
                                                <input
                                                    id="resume-upload"
                                                    type="file"
                                                    accept=".pdf"
                                                    className="hidden"
                                                    onChange={handleResumeUpload}
                                                />
                                            </label>
                                        )}
                                    </div>
                                </GlowCard>
                            </motion.div>

                            {/* Goal Form Card */}
                            <motion.div variants={itemVariants}>
                                <GlowCard glowColor="cyan">
                                    <div className="p-6 md:p-8">
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                                                <Target className="w-5 h-5 text-cyan-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-white">Define Your Goal</h3>
                                                <p className="text-sm text-gray-400">Tell us where you want to be</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label className="text-gray-300 text-sm font-medium">Target Role</Label>
                                                <Input
                                                    placeholder="e.g. Senior Software Engineer"
                                                    value={formData.targetRole}
                                                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                                                    className="bg-white/5 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-12 rounded-xl text-white placeholder:text-gray-500"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-gray-300 text-sm font-medium">Target Company</Label>
                                                <Input
                                                    placeholder="e.g. Google, Microsoft, Amazon"
                                                    value={formData.targetCompany}
                                                    onChange={(e) => setFormData({ ...formData, targetCompany: e.target.value })}
                                                    className="bg-white/5 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-12 rounded-xl text-white placeholder:text-gray-500"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-gray-300 text-sm font-medium">Timeline (Months)</Label>
                                                <Input
                                                    type="number"
                                                    value={formData.timeframeMonths}
                                                    onChange={(e) => setFormData({ ...formData, timeframeMonths: parseInt(e.target.value) || 0 })}
                                                    className="bg-white/5 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-12 rounded-xl text-white"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-gray-300 text-sm font-medium">Hours per Week</Label>
                                                <Input
                                                    type="number"
                                                    value={formData.hoursPerWeek}
                                                    onChange={(e) => setFormData({ ...formData, hoursPerWeek: parseInt(e.target.value) || 0 })}
                                                    className="bg-white/5 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-12 rounded-xl text-white"
                                                />
                                            </div>
                                        </div>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={handleGenerate}
                                            className="w-full mt-8 relative group"
                                        >
                                            <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-xl blur opacity-60 group-hover:opacity-100 transition duration-500" />
                                            <div className="relative flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-xl font-semibold text-lg">
                                                <Sparkles className="w-5 h-5" />
                                                Generate Your Roadmap
                                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </motion.button>
                                    </div>
                                </GlowCard>
                            </motion.div>

                            {/* Feature Pills */}
                            <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-3">
                                {[
                                    { icon: Brain, text: "AI-Powered Analysis" },
                                    { icon: Calendar, text: "Week-by-Week Plan" },
                                    { icon: Target, text: "Personalized Goals" },
                                    { icon: Trophy, text: "Industry Insights" }
                                ].map((feature, i) => (
                                    <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-400">
                                        <feature.icon className="w-4 h-4" />
                                        {feature.text}
                                    </div>
                                ))}
                            </motion.div>
                        </motion.div>
                    )}

                    {/* Loading Step */}
                    {step === 'loading' && (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex flex-col items-center justify-center py-24 space-y-8"
                        >
                            <LoadingOrbit />

                            <div className="text-center space-y-4">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={loadingPhase}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="flex items-center justify-center gap-3"
                                    >
                                        {React.createElement(loadingMessages[loadingPhase].icon, {
                                            className: "w-5 h-5 text-violet-400"
                                        })}
                                        <span className="text-lg text-gray-300">{loadingMessages[loadingPhase].text}</span>
                                    </motion.div>
                                </AnimatePresence>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    Creating your personalized career blueprint based on market data and industry trends...
                                </p>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-violet-500 to-cyan-500"
                                    initial={{ width: "0%" }}
                                    animate={{ width: "100%" }}
                                    transition={{ duration: 10, ease: "linear" }}
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* Result Step */}
                    {step === 'result' && roadmap && (
                        <motion.div
                            key="result"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="space-y-8"
                        >
                            {/* Success Banner */}
                            <motion.div
                                variants={itemVariants}
                                className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600/20 via-purple-600/20 to-cyan-600/20 border border-white/10 p-6 md:p-8"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-500/20 to-transparent rounded-full blur-3xl" />
                                <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 text-green-400 mb-2">
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span className="text-sm font-medium">Roadmap Generated</span>
                                        </div>
                                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                                            Your Path to {formData.targetRole}
                                        </h2>
                                        <p className="text-gray-400">
                                            at <span className="text-cyan-400 font-medium">{formData.targetCompany}</span> •{' '}
                                            {formData.timeframeMonths} months • {formData.hoursPerWeek} hrs/week
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <ProgressRing progress={0} />
                                        <div className="text-left">
                                            <p className="text-xs text-gray-500 uppercase tracking-wider">Progress</p>
                                            <p className="text-sm text-gray-400">Start your journey</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Milestone Badges */}
                                <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-white/10">
                                    <MilestoneBadge icon={BookOpen} label="Skills Assessment" />
                                    <MilestoneBadge icon={Code2} label="First Project" />
                                    <MilestoneBadge icon={Github} label="Open Source" />
                                    <MilestoneBadge icon={Users} label="Community" />
                                    <MilestoneBadge icon={Award} label="Certification" />
                                    <MilestoneBadge icon={Briefcase} label="Interview Ready" />
                                </div>
                            </motion.div>

                            {/* Overview Cards */}
                            <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6">
                                <GlowCard className="md:col-span-2">
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 rounded-lg bg-violet-500/20">
                                                <Target className="w-5 h-5 text-violet-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold">Executive Summary</h3>
                                        </div>
                                        <p className="text-gray-300 leading-relaxed mb-6">{roadmap.overview}</p>
                                        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                                            <div className="flex items-center gap-2 text-amber-400 mb-2">
                                                <Zap className="w-4 h-4" />
                                                <span className="text-sm font-semibold">Strategic Focus</span>
                                            </div>
                                            <p className="text-gray-400 text-sm">{roadmap.summary}</p>
                                        </div>
                                    </div>
                                </GlowCard>

                                <div className="space-y-6">
                                    <GlowCard glowColor="cyan">
                                        <div className="p-5 max-h-80 overflow-y-auto">
                                            <div className="flex items-center gap-2 text-cyan-400 mb-4">
                                                <GraduationCap className="w-4 h-4" />
                                                <span className="text-xs font-semibold uppercase tracking-wider">Interview Prep</span>
                                            </div>
                                            <ul className="space-y-3">
                                                {formatTextToPoints(roadmap.interviewPrep).map((point, idx) => (
                                                    <li key={idx} className="flex items-start gap-3">
                                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                                                        <span className="text-sm text-gray-300 leading-relaxed">{point}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </GlowCard>
                                    <GlowCard glowColor="gold">
                                        <div className="p-5 max-h-80 overflow-y-auto">
                                            <div className="flex items-center gap-2 text-amber-400 mb-4">
                                                <TrendingUp className="w-4 h-4" />
                                                <span className="text-xs font-semibold uppercase tracking-wider">Salary Strategy</span>
                                            </div>
                                            <ul className="space-y-3">
                                                {formatTextToPoints(roadmap.salaryStrategy).map((point, idx) => (
                                                    <li key={idx} className="flex items-start gap-3">
                                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                                        <span className="text-sm text-gray-300 leading-relaxed">{point}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </GlowCard>
                                </div>
                            </motion.div>

                            {/* Premium Tabs */}
                            <motion.div variants={itemVariants}>
                                <Tabs defaultValue="schedule" className="w-full">
                                    <div className="flex justify-center mb-8">
                                        <TabsList className="inline-flex p-1.5 rounded-2xl bg-white/5 border border-white/10 gap-1">
                                            {[
                                                { value: "schedule", icon: Calendar, label: "Schedule" },
                                                { value: "projects", icon: Layout, label: "Projects" },
                                                { value: "opensource", icon: Github, label: "Open Source" },
                                                { value: "community", icon: Users, label: "Community" },
                                                { value: "certs", icon: Award, label: "Certifications" }
                                            ].map((tab) => (
                                                <TabsTrigger
                                                    key={tab.value}
                                                    value={tab.value}
                                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white transition-all"
                                                >
                                                    <tab.icon className="w-4 h-4" />
                                                    <span className="hidden sm:inline">{tab.label}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </div>

                                    <TabsContent value="schedule" className="mt-0">
                                        <div className="space-y-6">
                                            {roadmap.weeklySchedule.map((week, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: i * 0.1 }}
                                                >
                                                    <GlowCard>
                                                        <div className="p-6">
                                                            {/* Week Header */}
                                                            <div className="flex items-start justify-between mb-6">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="relative">
                                                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                                                                            <span className="text-lg font-bold text-white">
                                                                                {week.week.toString().replace(/\D/g, '') || i + 1}
                                                                            </span>
                                                                        </div>
                                                                        {i < roadmap.weeklySchedule.length - 1 && (
                                                                            <div className="absolute top-full left-1/2 w-0.5 h-6 bg-gradient-to-b from-violet-500/50 to-transparent -translate-x-1/2 hidden md:block" />
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
                                                                            {week.week.toString().startsWith('Week') ? week.week : `Week ${week.week}`}
                                                                        </p>
                                                                        <h4 className="text-xl font-bold text-white">{week.focus}</h4>
                                                                    </div>
                                                                </div>

                                                            </div>

                                                            {/* Context Box */}
                                                            {week.context && (
                                                                <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                                                                    <div className="flex items-center gap-2 text-amber-400 mb-2">
                                                                        <Lightbulb className="w-4 h-4" />
                                                                        <span className="text-xs font-semibold uppercase tracking-wider">Why This Matters</span>
                                                                    </div>
                                                                    <p className="text-sm text-gray-300 italic">"{week.context}"</p>
                                                                </div>
                                                            )}

                                                            {/* Tasks */}
                                                            <div className="flex items-start gap-3 mb-6">
                                                                <div className="p-1.5 rounded-lg bg-green-500/20 mt-0.5">
                                                                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                                                                </div>
                                                                <p className="text-gray-300">{week.tasks}</p>
                                                            </div>

                                                            {/* Daily Breakdown */}
                                                            {/* Daily Breakdown */}
                                                            {week.dailyBreakdown && week.dailyBreakdown.length > 0 && (
                                                                <div className="overflow-hidden">
                                                                    <div className="pt-6 border-t border-white/10">
                                                                        <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Daily Breakdown</h5>
                                                                        <div className="relative pl-6 border-l-2 border-violet-500/20 space-y-6">
                                                                            {week.dailyBreakdown.map((day, dayIndex) => (
                                                                                <motion.div
                                                                                    key={dayIndex}
                                                                                    initial={{ opacity: 0, x: -10 }}
                                                                                    animate={{ opacity: 1, x: 0 }}
                                                                                    transition={{ delay: dayIndex * 0.05 }}
                                                                                    className="relative"
                                                                                >
                                                                                    {/* Timeline Dot */}
                                                                                    <div className={`absolute -left-[25px] top-0 w-3 h-3 rounded-full border-2 border-[#12121a] ${day.activityType === 'Learn' ? 'bg-blue-500' :
                                                                                        day.activityType === 'Practice' ? 'bg-green-500' :
                                                                                            day.activityType === 'Build' ? 'bg-purple-500' : 'bg-gray-500'
                                                                                        }`}
                                                                                    />

                                                                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                                                                        <span className="text-sm font-semibold text-white">
                                                                                            {day.day.toString().startsWith('Day') ? day.day : `Day ${day.day}`}
                                                                                        </span>
                                                                                        {day.activityType && (
                                                                                            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${day.activityType === 'Learn' ? 'bg-blue-500/20 text-blue-300' :
                                                                                                day.activityType === 'Practice' ? 'bg-green-500/20 text-green-300' :
                                                                                                    day.activityType === 'Build' ? 'bg-purple-500/20 text-purple-300' : 'bg-gray-500/20 text-gray-300'
                                                                                                }`}>
                                                                                                {day.activityType}
                                                                                            </span>
                                                                                        )}
                                                                                    </div>

                                                                                    <p className="text-sm text-gray-400 mb-3">{day.activity}</p>

                                                                                    {day.resources && day.resources.length > 0 && (
                                                                                        <div className="flex flex-wrap gap-2">
                                                                                            {day.resources.map((res, rIndex) => (
                                                                                                <a
                                                                                                    key={rIndex}
                                                                                                    href={res.includes('http') ? res : `https://www.google.com/search?q=${encodeURIComponent(res)}`}
                                                                                                    target="_blank"
                                                                                                    rel="noopener noreferrer"
                                                                                                    className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-1 rounded-lg border border-cyan-500/20 transition-colors max-w-[200px]"
                                                                                                >
                                                                                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                                                                                    <span className="truncate">{res.replace(/^https?:\/\/(www\.)?/, '')}</span>
                                                                                                </a>
                                                                                            ))}
                                                                                        </div>
                                                                                    )}
                                                                                </motion.div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Weekly Resources */}
                                                            {week.resources.length > 0 && (
                                                                <div className="mt-6 pt-6 border-t border-white/10">
                                                                    <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Weekly Resources</h5>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {week.resources.map((res, j) => (
                                                                            <Badge key={j} variant="outline" className="bg-white/5 border-white/10 text-gray-300">
                                                                                {res}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </GlowCard>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="projects" className="mt-0">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            {roadmap.projects.map((project, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.1 }}
                                                >
                                                    <GlowCard className="h-full">
                                                        <div className="p-6 h-full flex flex-col">
                                                            <div className="flex items-center gap-3 mb-4">
                                                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20">
                                                                    <Layout className="w-5 h-5 text-blue-400" />
                                                                </div>
                                                                <h4 className="text-lg font-semibold text-white">{project.title}</h4>
                                                            </div>
                                                            <p className="text-gray-400 text-sm mb-6 flex-1">{project.description}</p>
                                                            <div>
                                                                <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Tech Stack</h5>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {project.resources.map((res, j) => (
                                                                        <Badge key={j} className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/20 text-blue-300">
                                                                            {res}
                                                                        </Badge>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </GlowCard>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="opensource" className="mt-0">
                                        <GlowCard>
                                            <div className="p-6 md:p-8">
                                                <div className="flex items-center gap-4 mb-6">
                                                    <div className="p-3 rounded-xl bg-gradient-to-br from-gray-500/20 to-slate-500/20 border border-gray-500/20">
                                                        <Github className="w-6 h-6 text-gray-300" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-semibold text-white">Open Source Contribution Guide</h3>
                                                        <p className="text-gray-400 text-sm">{roadmap.openSourceGuide.description}</p>
                                                    </div>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-8">
                                                    <div>
                                                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Beginner Friendly Repos</h4>
                                                        <div className="flex flex-wrap gap-2">
                                                            {roadmap.openSourceGuide.beginnerFriendlyRepos.map((repo, i) => (
                                                                <Badge key={i} className="bg-violet-500/10 border-violet-500/20 text-violet-300 px-3 py-1.5">
                                                                    {repo}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">How to Contribute</h4>
                                                        <div className="space-y-3">
                                                            {roadmap.openSourceGuide.contributionSteps.map((step, i) => (
                                                                <div key={i} className="flex items-start gap-3">
                                                                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                                                        {i + 1}
                                                                    </div>
                                                                    <p className="text-gray-300 text-sm">{step}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </GlowCard>
                                    </TabsContent>

                                    <TabsContent value="community" className="mt-0">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            {roadmap.communityLinks.map((link, i) => (
                                                <motion.a
                                                    key={i}
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.1 }}
                                                >
                                                    <GlowCard className="h-full cursor-pointer">
                                                        <div className="p-6 flex items-start gap-4">
                                                            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/20">
                                                                <Users className="w-5 h-5 text-violet-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <h4 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                                                                    {link.name}
                                                                    <ExternalLink className="w-4 h-4 text-gray-500" />
                                                                </h4>
                                                                <p className="text-gray-400 text-sm">{link.description}</p>
                                                            </div>
                                                        </div>
                                                    </GlowCard>
                                                </motion.a>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="certs" className="mt-0">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            {roadmap.certificationPath.map((cert, i) => (
                                                <motion.a
                                                    key={i}
                                                    href={cert.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.1 }}
                                                >
                                                    <GlowCard glowColor="gold" className="h-full cursor-pointer">
                                                        <div className="p-6">
                                                            <div className="flex items-start justify-between mb-4">
                                                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20">
                                                                    <Award className="w-5 h-5 text-amber-400" />
                                                                </div>
                                                                <Badge className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-300">
                                                                    {cert.estimatedCost}
                                                                </Badge>
                                                            </div>
                                                            <h4 className="text-lg font-semibold text-white mb-1">{cert.name}</h4>
                                                            <p className="text-gray-400 text-sm flex items-center gap-1">
                                                                {cert.provider}
                                                                <ExternalLink className="w-3 h-3" />
                                                            </p>
                                                        </div>
                                                    </GlowCard>
                                                </motion.a>
                                            ))}
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </motion.div>

                            {/* CTA Section */}
                            <motion.div variants={itemVariants} className="text-center py-8">
                                <p className="text-gray-400 mb-4">Ready to start your journey?</p>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setStep('input')}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-medium"
                                >
                                    <Rocket className="w-4 h-4" />
                                    Generate New Roadmap
                                </motion.button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default CareerRoadmap;