import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Editor from '@monaco-editor/react';
import {
    Play, Send, CheckCircle2, XCircle, Terminal, Loader2,
    Maximize2, Minimize2, ChevronRight, Code2,
    Cpu, Sparkles, Trophy, Timer, AlertTriangle,
    FileCode, Layout, Settings, RefreshCw
} from 'lucide-react';
import { TestAttempt, aiMentorApi, TestCaseResult } from '../../api/aiMentorApi';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface ProgrammingTestProps {
    testAttempt: TestAttempt;
    onUpdateAttempt: (attempt: TestAttempt) => void;
}

export default function ProgrammingTest({ testAttempt, onUpdateAttempt }: ProgrammingTestProps) {
    const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('python');
    const [executing, setExecuting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [executionResult, setExecutionResult] = useState<{ allPassed: boolean; results: TestCaseResult[] } | null>(null);
    const [activeTab, setActiveTab] = useState('description');
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    // Mock timer for visual appeal
    const [timeLeft, setTimeLeft] = useState(3600); // 1 hour

    const currentProblem = testAttempt.programmingProblems[currentProblemIndex];
    const problemDetails = (currentProblem as any).problem;

    useEffect(() => {
        if (currentProblem) {
            setCode(currentProblem.latestCode || getStarterCode(language));
            setLanguage(currentProblem.selectedLanguage || 'python');
            setExecutionResult(currentProblem.testcaseResultsJson ? JSON.parse(currentProblem.testcaseResultsJson) : null);
        }
    }, [currentProblemIndex, testAttempt]);

    // Timer effect
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const triggerCelebration = () => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
            });
        }, 250);
    };

    const getStarterCode = (lang: string) => {
        switch (lang) {
            case 'python':
                return `def solution(input_data):
    # Write your code here
    # Read input and return output
    pass`;
            case 'java':
                return `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Read input
        String input = sc.nextLine();
        
        // Write your solution here
        
        // Print output
        System.out.println("output");
    }
}`;
            case 'cpp':
                return `#include <iostream>
#include <string>
using namespace std;

int main() {
    // Read input
    string input;
    getline(cin, input);
    
    // Write your solution here
    
    // Print output
    cout << "output" << endl;
    return 0;
}`;
            case 'csharp':
                return `using System;

class Program {
    static void Main(string[] args) {
        // Read input
        string input = Console.ReadLine();
        
        // Write your solution here
        
        // Print output
        Console.WriteLine("output");
    }
}`;
            case 'c':
                return `#include <stdio.h>
#include <string.h>

int main() {
    char input[1000];
    fgets(input, sizeof(input), stdin);
    
    // Write your solution here
    
    // Print output
    printf("output\\n");
    return 0;
}`;
            default:
                return '// Write your code here';
        }
    };

    const handleRunCode = async () => {
        setExecuting(true);
        setExecutionResult(null);
        setActiveTab('console');
        try {
            const result = await aiMentorApi.runCode({
                problemId: currentProblem.problemId,
                language,
                code
            });
            setExecutionResult(result);
            if (result.allPassed) toast.success('All test cases passed!');
            else toast.warning('Some test cases failed.');
        } catch (error) {
            toast.error('Execution failed');
            console.error(error);
        } finally {
            setExecuting(false);
        }
    };

    const handleLanguageChange = (newLang: string) => {
        const currentCode = code.trim();
        const currentStarterCode = getStarterCode(language).trim();

        if (currentCode === currentStarterCode || currentCode === '' || !currentProblem.latestCode) {
            setCode(getStarterCode(newLang));
        }
        setLanguage(newLang);
    };

    const handleSubmitCode = async () => {
        setSubmitting(true);
        try {
            const result = await aiMentorApi.submitCode({
                testAttemptId: testAttempt.id,
                problemId: currentProblem.problemId,
                language,
                code
            });

            if (result.passed) {
                triggerCelebration();
                toast.success('Problem Solved!', {
                    description: 'Great job! You crushed it! 🚀',
                    duration: 5000,
                });

                const updatedProblems = [...testAttempt.programmingProblems];
                updatedProblems[currentProblemIndex] = {
                    ...updatedProblems[currentProblemIndex],
                    finalVerdict: true,
                    latestCode: code,
                    selectedLanguage: language
                };
                onUpdateAttempt({ ...testAttempt, programmingProblems: updatedProblems });
            } else {
                toast.error('Solution Incorrect', { description: 'Check your logic and try again.' });
            }
        } catch (error) {
            toast.error('Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (!problemDetails) return (
        <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
                <p className="text-gray-400">Loading challenge...</p>
            </div>
        </div>
    );

    return (
        <div className={`flex flex-col h-[calc(100vh-140px)] bg-[#0a0a0f] text-white overflow-hidden rounded-xl border border-white/10 shadow-2xl ${isFullScreen ? 'fixed inset-0 z-50 h-screen rounded-none' : ''}`}>

            {/* Top Bar */}
            <div className="h-14 border-b border-white/10 bg-[#0f0f16] flex items-center justify-between px-4 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
                        <Code2 className="w-4 h-4 text-violet-400" />
                        <span className="text-sm font-medium text-violet-100">Programming Challenge</span>
                    </div>
                    <div className="h-4 w-[1px] bg-white/10" />
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span className="text-white font-medium">{currentProblemIndex + 1}</span>
                        <span>of</span>
                        <span>{testAttempt.programmingProblems.length}</span>
                        <span>Problems</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                        <Timer className="w-4 h-4 text-cyan-400" />
                        <span className="text-sm font-mono text-cyan-100">{formatTime(timeLeft)}</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsFullScreen(!isFullScreen)}
                        className="hover:bg-white/10 text-gray-400 hover:text-white"
                    >
                        {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar: Problem List */}
                <div className="w-64 border-r border-white/10 bg-[#0f0f16] flex flex-col shrink-0">
                    <div className="p-4 border-b border-white/10">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Problems</h3>
                    </div>
                    <ScrollArea className="flex-1">
                        <div className="p-2 space-y-1">
                            {testAttempt.programmingProblems.map((p, idx) => {
                                const pDetails = (p as any).problem;
                                const isActive = currentProblemIndex === idx;
                                return (
                                    <motion.button
                                        key={p.id}
                                        onClick={() => setCurrentProblemIndex(idx)}
                                        whileHover={{ x: 4 }}
                                        className={`w-full flex items-center justify-between p-3 rounded-lg text-sm transition-all ${isActive
                                                ? 'bg-violet-500/10 border border-violet-500/20 text-white'
                                                : 'text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <span className={`text-xs font-mono ${isActive ? 'text-violet-400' : 'text-gray-600'}`}>
                                                {(idx + 1).toString().padStart(2, '0')}
                                            </span>
                                            <span className="truncate font-medium">
                                                {pDetails?.title || `Problem ${idx + 1}`}
                                            </span>
                                        </div>
                                        {p.finalVerdict && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                            >
                                                <CheckCircle2 className="w-4 h-4 text-green-400" />
                                            </motion.div>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>

                {/* Middle: Problem Description */}
                <div className="w-[40%] border-r border-white/10 bg-[#0a0a0f] flex flex-col min-w-[300px]">
                    <div className="h-12 border-b border-white/10 flex items-center px-6 bg-[#0f0f16]/50 backdrop-blur">
                        <span className="text-sm font-medium text-gray-300">Problem Description</span>
                    </div>
                    <ScrollArea className="flex-1">
                        <div className="p-6 max-w-3xl mx-auto">
                            <div className="flex items-start justify-between mb-6">
                                <h1 className="text-2xl font-bold text-white leading-tight">
                                    {problemDetails.title}
                                </h1>
                                <Badge
                                    variant="outline"
                                    className={`${problemDetails.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            problemDetails.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                'bg-red-500/10 text-red-400 border-red-500/20'
                                        }`}
                                >
                                    {problemDetails.difficulty}
                                </Badge>
                            </div>

                            <div className="prose prose-invert prose-sm max-w-none">
                                <div className="text-gray-300 leading-relaxed whitespace-pre-wrap font-sans text-base">
                                    {problemDetails.statement}
                                </div>

                                <div className="mt-8 space-y-6">
                                    {problemDetails.examples?.map((ex: any, i: number) => (
                                        <div key={i} className="rounded-xl overflow-hidden border border-white/10 bg-[#12121a]">
                                            <div className="px-4 py-2 bg-white/5 border-b border-white/10 flex items-center gap-2">
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Example {i + 1}</span>
                                            </div>
                                            <div className="p-4 space-y-3 font-mono text-sm">
                                                <div>
                                                    <span className="text-gray-500 select-none">Input: </span>
                                                    <span className="text-cyan-300">{ex.input}</span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500 select-none">Output: </span>
                                                    <span className="text-green-300">{ex.output}</span>
                                                </div>
                                                {ex.explanation && (
                                                    <div className="pt-2 mt-2 border-t border-white/5 text-gray-400 font-sans text-sm">
                                                        <span className="text-gray-500 font-semibold">Explanation: </span>
                                                        {ex.explanation}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <AlertTriangle className="w-4 h-4" />
                                        Constraints
                                    </h3>
                                    <ul className="space-y-2">
                                        {problemDetails.constraints?.split('\n').map((c: string, i: number) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg border border-white/5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-1.5 shrink-0" />
                                                {c}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </ScrollArea>
                </div>

                {/* Right: Editor & Console */}
                <div className="flex-1 flex flex-col bg-[#0f0f16] min-w-[400px]">
                    {/* Editor Toolbar */}
                    <div className="h-12 border-b border-white/10 flex items-center justify-between px-4 bg-[#0f0f16]">
                        <div className="flex items-center gap-4">
                            <Select value={language} onValueChange={handleLanguageChange}>
                                <SelectTrigger className="w-[140px] h-8 bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white transition-colors">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1a1a24] border-white/10 text-gray-300">
                                    <SelectItem value="python">Python</SelectItem>
                                    <SelectItem value="java">Java</SelectItem>
                                    <SelectItem value="cpp">C++</SelectItem>
                                    <SelectItem value="csharp">C#</SelectItem>
                                    <SelectItem value="c">C</SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="h-4 w-[1px] bg-white/10" />

                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" className="h-8 text-gray-400 hover:text-white hover:bg-white/5" onClick={() => setCode(getStarterCode(language))}>
                                    <RefreshCw className="w-3.5 h-3.5 mr-2" />
                                    Reset
                                </Button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                variant="secondary"
                                className="h-8 bg-white/10 hover:bg-white/20 text-white border border-white/10"
                                onClick={handleRunCode}
                                disabled={executing}
                            >
                                {executing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Play className="w-3.5 h-3.5 mr-2 fill-current" />}
                                Run Code
                            </Button>
                            <Button
                                size="sm"
                                className="h-8 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white border-0 shadow-lg shadow-green-500/20"
                                onClick={handleSubmitCode}
                                disabled={submitting}
                            >
                                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Send className="w-3.5 h-3.5 mr-2" />}
                                Submit
                            </Button>
                        </div>
                    </div>

                    {/* Editor Area */}
                    <div className="flex-1 relative">
                        <Editor
                            height="100%"
                            language={language === 'c' || language === 'cpp' ? 'cpp' : language}
                            theme="vs-dark"
                            value={code}
                            onChange={(val) => setCode(val || '')}
                            options={{
                                minimap: { enabled: false },
                                fontSize: 14,
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                padding: { top: 20, bottom: 20 },
                                lineNumbers: 'on',
                                renderLineHighlight: 'all',
                                cursorBlinking: 'smooth',
                                smoothScrolling: true,
                            }}
                            className="bg-[#0f0f16]"
                        />
                    </div>

                    {/* Console / Results Panel */}
                    <div className="h-[35%] border-t border-white/10 flex flex-col bg-[#0a0a0f]">
                        <div className="flex items-center px-4 border-b border-white/10 bg-[#0f0f16]">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="h-10 bg-transparent p-0 gap-6">
                                    <TabsTrigger
                                        value="description"
                                        className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-violet-500 data-[state=active]:bg-transparent data-[state=active]:text-violet-400 px-0 text-gray-500 hover:text-gray-300 transition-colors"
                                    >
                                        Console
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="testcases"
                                        className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-violet-500 data-[state=active]:bg-transparent data-[state=active]:text-violet-400 px-0 text-gray-500 hover:text-gray-300 transition-colors"
                                    >
                                        Test Cases
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>

                        <ScrollArea className="flex-1 p-4">
                            {activeTab === 'description' && (
                                <div className="space-y-2 font-mono text-sm">
                                    {!executionResult ? (
                                        <div className="flex flex-col items-center justify-center h-32 text-gray-500 gap-3">
                                            <Terminal className="w-8 h-8 opacity-50" />
                                            <p>Run your code to see output here</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {executionResult.allPassed ? (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3"
                                                >
                                                    <div className="p-2 rounded-full bg-green-500/20">
                                                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-green-400">All Test Cases Passed!</h4>
                                                        <p className="text-green-500/70 text-xs">Great job! You can now submit your solution.</p>
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3"
                                                >
                                                    <div className="p-2 rounded-full bg-red-500/20">
                                                        <XCircle className="w-5 h-5 text-red-400" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-red-400">Some Test Cases Failed</h4>
                                                        <p className="text-red-500/70 text-xs">Check the details below and try again.</p>
                                                    </div>
                                                </motion.div>
                                            )}

                                            <div className="space-y-3">
                                                {executionResult.results.map((res, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        className={`rounded-lg border overflow-hidden ${res.passed
                                                                ? 'bg-green-500/5 border-green-500/10'
                                                                : 'bg-red-500/5 border-red-500/10'
                                                            }`}
                                                    >
                                                        <div className={`px-3 py-2 flex items-center justify-between text-xs font-medium border-b ${res.passed ? 'border-green-500/10 text-green-400' : 'border-red-500/10 text-red-400'
                                                            }`}>
                                                            <div className="flex items-center gap-2">
                                                                {res.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                                                Test Case {i + 1}
                                                            </div>
                                                            <span>{res.passed ? 'Passed' : 'Failed'}</span>
                                                        </div>
                                                        <div className="p-3 grid grid-cols-2 gap-4 text-xs">
                                                            <div>
                                                                <span className="text-gray-500 block mb-1">Input</span>
                                                                <div className="bg-[#0f0f16] p-2 rounded border border-white/5 text-gray-300 font-mono">
                                                                    {res.input}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-500 block mb-1">Expected Output</span>
                                                                <div className="bg-[#0f0f16] p-2 rounded border border-white/5 text-gray-300 font-mono">
                                                                    {res.expectedOutput}
                                                                </div>
                                                            </div>
                                                            {!res.passed && (
                                                                <div className="col-span-2">
                                                                    <span className="text-red-400/70 block mb-1">Your Output</span>
                                                                    <div className="bg-red-500/10 p-2 rounded border border-red-500/20 text-red-300 font-mono">
                                                                        {res.actualOutput || res.error || 'No output'}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'testcases' && (
                                <div className="space-y-4">
                                    {problemDetails.testCases?.map((tc: any, i: number) => (
                                        <div key={i} className="rounded-xl border border-white/10 bg-[#12121a] overflow-hidden">
                                            <div className="px-3 py-2 bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                                Test Case {i + 1}
                                            </div>
                                            <div className="p-3 grid gap-3 text-xs font-mono">
                                                <div>
                                                    <span className="text-gray-500 block mb-1">Input</span>
                                                    <div className="bg-[#0a0a0f] p-2 rounded border border-white/5 text-gray-300">
                                                        {tc.input}
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500 block mb-1">Expected Output</span>
                                                    <div className="bg-[#0a0a0f] p-2 rounded border border-white/5 text-gray-300">
                                                        {tc.expectedOutput}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </div>
                </div>
            </div>
        </div>
    );
}
