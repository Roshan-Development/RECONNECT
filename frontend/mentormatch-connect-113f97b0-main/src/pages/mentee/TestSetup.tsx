import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { aiMentorApi, TestMode, TestDifficulty } from '../../api/aiMentorApi';
import { BookOpen, Clock, Code, List, ArrowRight, Loader2, ArrowLeft, BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function TestSetup() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        mode: TestMode.Programming,
        difficulty: TestDifficulty.Medium,
        subject: 'Java', // Default subject for MCQs
    });

    const subjects = [
        'CN', 'OS', 'DBMS', 'OOPS'
    ];

    const modes = [
        { value: TestMode.Programming, label: 'Programming Challenge', icon: Code, desc: 'Solve LeetCode-style problems. 60 mins.' },
        { value: TestMode.MCQ, label: 'MCQ Assessment', icon: List, desc: 'Test your knowledge with MCQs. 60 mins.' },
    ];

    const difficulties = [
        { value: TestDifficulty.Easy, label: 'Easy', color: 'text-green-500 bg-green-500/10 border-green-500/20' },
        { value: TestDifficulty.Medium, label: 'Medium', color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
        { value: TestDifficulty.Hard, label: 'Hard', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
    ];

    const handleStartTest = async () => {
        setLoading(true);

        try {
            const response = await aiMentorApi.startTest({
                mode: formData.mode,
                difficulty: formData.difficulty,
                subject: formData.mode === TestMode.MCQ ? formData.subject : undefined
            });
            navigate(`/mentee/ai-mentor/test/${response.id}`);
        } catch (error) {
            toast.error('Failed to start test. Please try again.');
            console.error(error);
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Button
                        variant="ghost"
                        className="mb-4"
                        onClick={() => navigate('/mentee/ai-mentor')}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to AI Mentor
                    </Button>

                    <h1 className="text-4xl font-bold mb-2">New Assessment</h1>
                    <p className="text-muted-foreground text-lg">
                        Challenge yourself with our premium AI-powered testing platform.
                    </p>
                </motion.div>

                {/* Setup Form */}
                <Card className="border-border/5 bg-card/50 backdrop-blur-md">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-2">
                            <BrainCircuit className="h-6 w-6 text-primary" />
                            Test Configuration
                        </CardTitle>
                        <CardDescription>Customize your assessment experience</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">

                        {/* Test Mode */}
                        <div className="space-y-3">
                            <Label className="text-base font-semibold">📝 Select Mode</Label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {modes.map((mode) => {
                                    const Icon = mode.icon;
                                    const isActive = formData.mode === mode.value;
                                    return (
                                        <Card
                                            key={mode.value}
                                            className={`cursor-pointer transition-all ${isActive
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                                                : 'border-border/5 hover:border-border/10 hover:bg-card/80'
                                                }`}
                                            onClick={() => setFormData({ ...formData, mode: mode.value })}
                                        >
                                            <CardContent className="p-6 flex items-start gap-4">
                                                <div className={`p-3 rounded-lg ${isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                                    <Icon className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-lg mb-1">{mode.label}</h3>
                                                    <p className="text-sm text-muted-foreground">{mode.desc}</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Subject Selection (Only for MCQ) */}
                        {formData.mode === TestMode.MCQ && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="space-y-3"
                            >
                                <Label htmlFor="subject" className="text-base font-semibold">
                                    📚 Select Subject
                                </Label>
                                <Select
                                    value={formData.subject}
                                    onValueChange={(value) => setFormData({ ...formData, subject: value })}
                                >
                                    <SelectTrigger className="h-12">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {subjects.map((subject) => (
                                            <SelectItem key={subject} value={subject}>
                                                {subject}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </motion.div>
                        )}

                        {/* Difficulty Level */}
                        <div className="space-y-3">
                            <Label className="text-base font-semibold">📊 Difficulty Level</Label>
                            <div className="grid grid-cols-3 gap-3">
                                {difficulties.map((diff) => (
                                    <Button
                                        key={diff.value}
                                        variant={formData.difficulty === diff.value ? 'default' : 'outline'}
                                        className={`h-14 text-lg ${formData.difficulty === diff.value
                                            ? `${diff.color} border ring-1 ring-offset-1`
                                            : ''
                                            }`}
                                        onClick={() => setFormData({ ...formData, difficulty: diff.value })}
                                    >
                                        {diff.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Info Banner */}
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 flex items-start gap-3">
                            <Clock className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="font-semibold text-blue-500">Time Limit: 60 Minutes</h4>
                                <p className="text-sm text-blue-200/70">
                                    The test will automatically submit when the timer expires. Make sure to save your progress frequently.
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="outline"
                                className="flex-1 h-12"
                                onClick={() => navigate('/mentee/ai-mentor')}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                className="flex-1 h-12 bg-primary hover:bg-primary/90 text-primary-foreground text-lg"
                                onClick={handleStartTest}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Preparing Test...
                                    </>
                                ) : (
                                    <>
                                        <BookOpen className="mr-2 h-5 w-5" />
                                        Start Assessment
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
