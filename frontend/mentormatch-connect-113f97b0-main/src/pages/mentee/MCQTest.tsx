import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle, Flag, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import { TestAttempt, MCQAnswerAttempt, aiMentorApi, MCQQuestion } from '../../api/aiMentorApi';
import { toast } from 'sonner';

interface MCQTestProps {
    testAttempt: TestAttempt;
    onUpdateAttempt: (attempt: TestAttempt) => void;
}

export default function MCQTest({ testAttempt, onUpdateAttempt }: MCQTestProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Map<number, string>>(new Map());
    const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());

    // Initialize state from attempt data
    useEffect(() => {
        const initialAnswers = new Map();
        const initialMarked = new Set<number>();

        testAttempt.mcqAnswers.forEach(ans => {
            if (ans.selectedOption) initialAnswers.set(ans.questionIndex, ans.selectedOption);
            if (ans.markedForReview) initialMarked.add(ans.questionIndex);
        });

        setAnswers(initialAnswers);
        setMarkedForReview(initialMarked);
    }, [testAttempt]);

    // Guard against empty mcqAnswers
    if (!testAttempt.mcqAnswers || testAttempt.mcqAnswers.length === 0) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-140px)]">
                <div className="text-center">
                    <div className="text-muted-foreground text-lg">No questions available</div>
                    <p className="text-sm text-muted-foreground mt-2">Please start a new MCQ test</p>
                </div>
            </div>
        );
    }

    const currentAnswer = testAttempt.mcqAnswers[currentQuestionIndex];
    if (!currentAnswer || !currentAnswer.questionDataJson) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-140px)]">
                <div className="text-center">
                    <div className="text-muted-foreground text-lg">Loading question...</div>
                </div>
            </div>
        );
    }

    let questionData: MCQQuestion;
    try {
        const parsed = JSON.parse(currentAnswer.questionDataJson);
        // Handle both PascalCase (from C# default) and camelCase (from explicit serialization)
        questionData = {
            questionText: parsed.questionText || parsed.QuestionText || '',
            options: parsed.options || parsed.Options || [],
            correctOption: parsed.correctOption || parsed.CorrectOption || '',
            explanation: parsed.explanation || parsed.Explanation || ''
        };
    } catch {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-140px)]">
                <div className="text-center">
                    <div className="text-muted-foreground text-lg">Error loading question data</div>
                </div>
            </div>
        );
    }

    // Ensure options is always an array
    if (!questionData.options || !Array.isArray(questionData.options)) {
        questionData.options = [];
    }

    const handleAnswerSelect = async (option: string) => {
        const newAnswers = new Map(answers);
        newAnswers.set(currentQuestionIndex, option);
        setAnswers(newAnswers);

        // Optimistic update
        const updatedAnswers = [...testAttempt.mcqAnswers];
        updatedAnswers[currentQuestionIndex] = {
            ...updatedAnswers[currentQuestionIndex],
            selectedOption: option
        };
        onUpdateAttempt({ ...testAttempt, mcqAnswers: updatedAnswers });

        // API Call
        try {
            await aiMentorApi.saveMCQ({
                testAttemptId: testAttempt.id,
                questionIndex: currentQuestionIndex,
                selectedOption: option,
                markedForReview: markedForReview.has(currentQuestionIndex)
            });
        } catch (error) {
            console.error("Failed to save answer", error);
        }
    };

    const toggleReview = async () => {
        const newMarked = new Set(markedForReview);
        if (newMarked.has(currentQuestionIndex)) {
            newMarked.delete(currentQuestionIndex);
        } else {
            newMarked.add(currentQuestionIndex);
        }
        setMarkedForReview(newMarked);

        // Optimistic update
        const updatedAnswers = [...testAttempt.mcqAnswers];
        updatedAnswers[currentQuestionIndex] = {
            ...updatedAnswers[currentQuestionIndex],
            markedForReview: newMarked.has(currentQuestionIndex)
        };
        onUpdateAttempt({ ...testAttempt, mcqAnswers: updatedAnswers });

        // API Call
        try {
            await aiMentorApi.saveMCQ({
                testAttemptId: testAttempt.id,
                questionIndex: currentQuestionIndex,
                selectedOption: answers.get(currentQuestionIndex) || '',
                markedForReview: newMarked.has(currentQuestionIndex)
            });
        } catch (error) {
            console.error("Failed to save review status", error);
        }
    };

    return (
        <div className="flex h-[calc(100vh-140px)] gap-6">
            {/* Left Panel: Question */}
            <div className="flex-1 flex flex-col">
                <Card className="flex-1 flex flex-col shadow-lg border-border/50">
                    <CardHeader className="border-b bg-muted/10 pb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Badge variant="outline" className="text-sm px-3 py-1">
                                    Question {currentQuestionIndex + 1}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                    of {testAttempt.mcqAnswers.length}
                                </span>
                            </div>
                            <Button
                                variant={markedForReview.has(currentQuestionIndex) ? "default" : "ghost"}
                                size="sm"
                                onClick={toggleReview}
                                className={markedForReview.has(currentQuestionIndex) ? "bg-yellow-500 hover:bg-yellow-600 text-white" : "text-muted-foreground"}
                            >
                                <Bookmark className={`h-4 w-4 mr-2 ${markedForReview.has(currentQuestionIndex) ? "fill-current" : ""}`} />
                                {markedForReview.has(currentQuestionIndex) ? "Marked for Review" : "Mark for Review"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 p-8 overflow-y-auto">
                        <div className="max-w-3xl mx-auto space-y-8">
                            <h2 className="text-xl font-medium leading-relaxed">
                                {questionData.questionText}
                            </h2>

                            <RadioGroup
                                value={answers.get(currentQuestionIndex) || ''}
                                onValueChange={handleAnswerSelect}
                                className="space-y-4"
                            >
                                {questionData.options.map((option, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex items-center space-x-3 rounded-xl border p-4 transition-all cursor-pointer ${answers.get(currentQuestionIndex) === option
                                            ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                                            : 'border-border/40 hover:bg-muted/30'
                                            }`}
                                        onClick={() => handleAnswerSelect(option)}
                                    >
                                        <RadioGroupItem value={option} id={`opt-${idx}`} />
                                        <Label htmlFor={`opt-${idx}`} className="flex-1 cursor-pointer text-base font-normal">
                                            {option}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                    </CardContent>
                    <div className="p-4 border-t bg-muted/10 flex items-center justify-between">
                        <Button
                            variant="outline"
                            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                            disabled={currentQuestionIndex === 0}
                        >
                            <ChevronLeft className="mr-2 h-4 w-4" />
                            Previous
                        </Button>
                        <Button
                            onClick={() => setCurrentQuestionIndex(prev => Math.min(testAttempt.mcqAnswers.length - 1, prev + 1))}
                            disabled={currentQuestionIndex === testAttempt.mcqAnswers.length - 1}
                        >
                            Next
                            <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Right Panel: Navigation Palette */}
            <div className="w-[300px] flex flex-col gap-4">
                <Card className="h-full flex flex-col border-border/50 shadow-lg">
                    <CardHeader className="border-b bg-muted/10 py-3">
                        <CardTitle className="text-base">Question Palette</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-4 overflow-y-auto">
                        <div className="grid grid-cols-5 gap-2">
                            {testAttempt.mcqAnswers.map((ans, idx) => {
                                const isAnswered = !!ans.selectedOption;
                                const isMarked = ans.markedForReview;
                                const isCurrent = currentQuestionIndex === idx;

                                let variant = "outline";
                                let className = "h-10 w-10 p-0 text-xs font-medium transition-all ";

                                if (isCurrent) {
                                    className += "ring-2 ring-primary ring-offset-2 ";
                                }

                                if (isMarked) {
                                    className += "bg-yellow-500/20 text-yellow-600 border-yellow-500/50 hover:bg-yellow-500/30";
                                } else if (isAnswered) {
                                    className += "bg-green-500/20 text-green-600 border-green-500/50 hover:bg-green-500/30";
                                } else {
                                    className += "text-muted-foreground hover:bg-muted";
                                }

                                return (
                                    <Button
                                        key={ans.id}
                                        variant="outline"
                                        className={className}
                                        onClick={() => setCurrentQuestionIndex(idx)}
                                    >
                                        {idx + 1}
                                        {isMarked && <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-yellow-500 rounded-full" />}
                                    </Button>
                                );
                            })}
                        </div>

                        <div className="mt-6 space-y-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                                <span>Answered</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                <span>Marked for Review</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full border border-border" />
                                <span>Not Visited</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
