import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { aiMentorApi, TestAttempt, TestMode } from '../../api/aiMentorApi';
import { Clock, Send, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import ProgrammingTest from './ProgrammingTest';
import MCQTest from './MCQTest';

export default function TestScreen() {
    const { testId } = useParams<{ testId: string }>();
    const navigate = useNavigate();

    const [testAttempt, setTestAttempt] = useState<TestAttempt | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeRemaining, setTimeRemaining] = useState(3600); // 60 mins default
    const [submitting, setSubmitting] = useState(false);
    const [showSubmitDialog, setShowSubmitDialog] = useState(false);

    useEffect(() => {
        loadTest();
    }, [testId]);

    useEffect(() => {
        if (!testAttempt || timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining, testAttempt]);

    const loadTest = async () => {
        if (!testId) return;
        try {
            const data = await aiMentorApi.getTest(testId);
            setTestAttempt(data);

            // Calculate remaining time based on startedAt and duration
            const startedAt = new Date(data.startedAt).getTime();
            const now = new Date().getTime();
            const elapsedSeconds = Math.floor((now - startedAt) / 1000);
            const remaining = Math.max(0, data.durationSeconds - elapsedSeconds);
            setTimeRemaining(remaining);

            setLoading(false);
        } catch (error) {
            toast.error('Failed to load test');
            navigate('/mentee/ai-mentor');
        }
    };

    const handleSubmit = async () => {
        if (!testAttempt || submitting) return;
        setSubmitting(true);
        try {
            await aiMentorApi.submitTest(testAttempt.id);
            navigate(`/mentee/ai-mentor/results/${testAttempt.id}`);
        } catch (error) {
            toast.error('Failed to submit test');
            setSubmitting(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex h-[80vh] items-center justify-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    if (!testAttempt) return null;

    // Calculate progress
    let progress = 0;
    let completedCount = 0;
    let totalCount = 0;

    if (testAttempt.mode === TestMode.Programming) {
        totalCount = testAttempt.programmingProblems.length;
        completedCount = testAttempt.programmingProblems.filter(p => p.finalVerdict).length;
    } else {
        totalCount = testAttempt.mcqAnswers.length;
        completedCount = testAttempt.mcqAnswers.filter(a => a.selectedOption).length;
    }
    progress = (completedCount / totalCount) * 100;

    return (
        <DashboardLayout>
            <div className="max-w-[1600px] mx-auto space-y-4">
                {/* Header Bar */}
                <Card className="border-border/5 bg-card/50 backdrop-blur-md sticky top-4 z-40 shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div>
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    {testAttempt.mode === TestMode.Programming ? 'Programming Challenge' : `${testAttempt.subject} Assessment`}
                                    <Badge variant="outline" className="ml-2">{testAttempt.difficulty}</Badge>
                                </h2>
                            </div>
                            <div className="h-8 w-px bg-border/20" />
                            <div className="flex flex-col gap-1 w-48">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Progress</span>
                                    <span>{completedCount}/{totalCount}</span>
                                </div>
                                <Progress value={progress} className="h-2" />
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <Badge
                                variant={timeRemaining < 300 ? 'destructive' : 'secondary'}
                                className={`text-lg px-4 py-1.5 font-mono ${timeRemaining < 300 ? 'animate-pulse' : ''}`}
                            >
                                <Clock className="mr-2 h-4 w-4" />
                                {formatTime(timeRemaining)}
                            </Badge>

                            <Button
                                onClick={() => setShowSubmitDialog(true)}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md"
                            >
                                <Send className="mr-2 h-4 w-4" />
                                Submit Test
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Test Content */}
                <div className="min-h-[calc(100vh-140px)]">
                    {testAttempt.mode === TestMode.Programming ? (
                        <ProgrammingTest
                            testAttempt={testAttempt}
                            onUpdateAttempt={setTestAttempt}
                        />
                    ) : (
                        <MCQTest
                            testAttempt={testAttempt}
                            onUpdateAttempt={setTestAttempt}
                        />
                    )}
                </div>
            </div>

            {/* Submit Confirmation Dialog */}
            <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Submit Assessment?</AlertDialogTitle>
                        <AlertDialogDescription className="space-y-2">
                            <p>Are you sure you want to submit your test? You won't be able to change your answers after submitting.</p>
                            <div className="flex items-center gap-2 text-sm font-medium p-3 bg-muted rounded-md">
                                <AlertCircle className="h-4 w-4 text-yellow-500" />
                                You have answered {completedCount} out of {totalCount} questions.
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Keep Working</AlertDialogCancel>
                        <AlertDialogAction onClick={handleSubmit} disabled={submitting} className="bg-green-600 hover:bg-green-700">
                            {submitting ? 'Submitting...' : 'Yes, Submit'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DashboardLayout>
    );
}
