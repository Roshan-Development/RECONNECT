import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Editor from '@monaco-editor/react';
import { Play, Send, CheckCircle, XCircle, Terminal, Loader2, AlertCircle, Maximize2, Minimize2 } from 'lucide-react';
import { TestAttempt, ProgrammingProblemAttempt, aiMentorApi, TestCaseResult } from '../../api/aiMentorApi';
import { toast } from 'sonner';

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

    const currentProblem = testAttempt.programmingProblems[currentProblemIndex];
    // We need to fetch problem details. In a real app, we might fetch all at once or lazy load.
    // For now, let's assume we have basic details but might need to fetch full statement if not present.
    // However, the API returns ProgrammingProblemAttempt which has ProblemId. 
    // We need the actual problem content. 
    // The current API structure for TestAttempt includes ProgrammingProblemAttempt but not the full Problem object.
    // I should probably update the backend to include Problem details in the TestAttempt response or fetch them separately.
    // Let's assume for now we fetch problem details or they are included. 
    // Actually, looking at the backend `TestAttempt` model, it has `ProgrammingProblems` list.
    // But `ProgrammingAttemptProblem` only has `ProblemId`.
    // I need to update the backend `GetTest` to include the Problem details (Title, Statement, etc.)
    // OR I can fetch problem details by ID.
    // Let's add a `problem` property to the frontend interface for now and assume I'll fix the backend to return it or I'll fetch it.

    // Wait, I can't easily change the backend response structure without migration if I want to store it, 
    // but I can include it as a navigation property or DTO.
    // Let's assume the backend `GetTest` returns a DTO that includes the problem details.
    // I will update the backend controller to populate this.

    // For now, let's mock the problem details if missing or fetch them.
    // Actually, I'll update the backend controller to include Problem details in the response.

    // Let's proceed assuming `currentProblem` has a `problem` property with details.
    // I will cast it for now.
    const problemDetails = (currentProblem as any).problem;

    useEffect(() => {
        if (currentProblem) {
            setCode(currentProblem.latestCode || getStarterCode(language));
            setLanguage(currentProblem.selectedLanguage || 'python');
            setExecutionResult(currentProblem.testcaseResultsJson ? JSON.parse(currentProblem.testcaseResultsJson) : null);
        }
    }, [currentProblemIndex, testAttempt]);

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
    printf("output\n");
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

        // If the user hasn't written any custom code (still on starter code), switch to new language's starter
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
                toast.success('Problem Solved!', { description: 'Great job!' });
                // Update local state to reflect success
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

    if (!problemDetails) return <div className="p-8 text-center">Loading problem...</div>;

    return (
        <div className={`flex h-[calc(100vh-140px)] gap-4 ${isFullScreen ? 'fixed inset-0 z-50 bg-background p-4' : ''}`}>
            {/* Left Panel: Problem List & Description */}
            <div className="w-1/3 flex flex-col gap-4">
                {/* Problem List */}
                <Card className="shrink-0">
                    <CardContent className="p-0">
                        <ScrollArea className="h-[150px]">
                            <div className="flex flex-col">
                                {testAttempt.programmingProblems.map((p, idx) => {
                                    const pDetails = (p as any).problem;
                                    return (
                                        <button
                                            key={p.id}
                                            onClick={() => setCurrentProblemIndex(idx)}
                                            className={`flex items-center justify-between p-3 text-sm text-left hover:bg-muted/50 transition-colors border-b last:border-0 ${currentProblemIndex === idx ? 'bg-muted font-medium' : ''
                                                }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-muted-foreground">{idx + 1}.</span>
                                                <span className="truncate max-w-[150px]">{pDetails?.title || 'Problem ' + (idx + 1)}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={pDetails?.difficulty === 'Easy' ? 'secondary' : pDetails?.difficulty === 'Medium' ? 'default' : 'destructive'} className="text-[10px] h-5">
                                                    {pDetails?.difficulty}
                                                </Badge>
                                                {p.finalVerdict && <CheckCircle className="h-4 w-4 text-green-500" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Problem Description */}
                <Card className="flex-1 overflow-hidden flex flex-col">
                    <CardHeader className="py-3 px-4 border-b bg-muted/20">
                        <CardTitle className="text-lg flex items-center justify-between">
                            {problemDetails.title}
                        </CardTitle>
                    </CardHeader>
                    <ScrollArea className="flex-1 p-4">
                        <div className="prose prose-invert prose-sm max-w-none">
                            <div className="whitespace-pre-wrap font-sans">{problemDetails.statement}</div>

                            <h4 className="mt-4 font-semibold">Examples:</h4>
                            {problemDetails.examples?.map((ex: any, i: number) => (
                                <div key={i} className="bg-muted/50 p-3 rounded-md my-2 text-xs font-mono">
                                    <div className="mb-1"><span className="text-muted-foreground">Input:</span> {ex.input}</div>
                                    <div className="mb-1"><span className="text-muted-foreground">Output:</span> {ex.output}</div>
                                    {ex.explanation && <div><span className="text-muted-foreground">Explanation:</span> {ex.explanation}</div>}
                                </div>
                            ))}

                            <h4 className="mt-4 font-semibold">Constraints:</h4>
                            <ul className="list-disc pl-4 text-xs text-muted-foreground">
                                {problemDetails.constraints?.split('\n').map((c: string, i: number) => (
                                    <li key={i}>{c}</li>
                                ))}
                            </ul>
                        </div>
                    </ScrollArea>
                </Card>
            </div>

            {/* Right Panel: Editor & Console */}
            <div className="flex-1 flex flex-col gap-4">
                <Card className="flex-1 flex flex-col overflow-hidden border-border/50 shadow-lg">
                    {/* Editor Toolbar */}
                    <div className="flex items-center justify-between p-2 border-b bg-muted/20">
                        <div className="flex items-center gap-2">
                            <Select value={language} onValueChange={handleLanguageChange}>
                                <SelectTrigger className="w-[120px] h-8 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="python">Python</SelectItem>
                                    <SelectItem value="java">Java</SelectItem>
                                    <SelectItem value="cpp">C++</SelectItem>
                                    <SelectItem value="csharp">C#</SelectItem>
                                    <SelectItem value="c">C</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsFullScreen(!isFullScreen)}>
                                {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>

                    {/* Editor */}
                    <div className="flex-1 min-h-[300px]">
                        <Editor
                            height="100%"
                            language={language === 'c' || language === 'cpp' ? 'cpp' : language}
                            theme="vs-dark"
                            value={code}
                            onChange={(val) => setCode(val || '')}
                            options={{
                                minimap: { enabled: false },
                                fontSize: 14,
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                padding: { top: 16, bottom: 16 },
                            }}
                        />
                    </div>

                    {/* Console / Results */}
                    <div className="h-[200px] border-t flex flex-col bg-background">
                        <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/10">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-8">
                                <TabsList className="h-8">
                                    <TabsTrigger value="console" className="text-xs h-7 px-3">Console</TabsTrigger>
                                    <TabsTrigger value="testcases" className="text-xs h-7 px-3">Test Cases</TabsTrigger>
                                </TabsList>
                            </Tabs>
                            <div className="flex items-center gap-2">
                                <Button size="sm" variant="secondary" className="h-8 text-xs" onClick={handleRunCode} disabled={executing}>
                                    {executing ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Play className="h-3 w-3 mr-1" />}
                                    Run
                                </Button>
                                <Button size="sm" className="h-8 text-xs bg-green-600 hover:bg-green-700" onClick={handleSubmitCode} disabled={submitting}>
                                    {submitting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Send className="h-3 w-3 mr-1" />}
                                    Submit
                                </Button>
                            </div>
                        </div>
                        <ScrollArea className="flex-1 p-4 font-mono text-sm">
                            {activeTab === 'console' && (
                                <div className="space-y-2">
                                    {!executionResult ? (
                                        <div className="text-muted-foreground flex items-center gap-2">
                                            <Terminal className="h-4 w-4" />
                                            Run your code to see output here.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {executionResult.results.map((res, i) => (
                                                <div key={i} className={`p-3 rounded border ${res.passed ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                                                    <div className="flex items-center gap-2 mb-2 font-semibold">
                                                        {res.passed ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                                                        Test Case {i + 1}
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                                        <div>
                                                            <span className="text-muted-foreground">Input:</span>
                                                            <div className="bg-muted p-1 rounded mt-1">{res.input}</div>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">Expected:</span>
                                                            <div className="bg-muted p-1 rounded mt-1">{res.expectedOutput}</div>
                                                        </div>
                                                        <div className="col-span-2">
                                                            <span className="text-muted-foreground">Output:</span>
                                                            <div className={`p-1 rounded mt-1 ${res.passed ? 'bg-muted' : 'bg-red-500/10 text-red-400'}`}>
                                                                {res.actualOutput || res.error || 'No output'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {executionResult.allPassed && (
                                                <div className="text-green-500 font-semibold flex items-center gap-2">
                                                    <CheckCircle className="h-5 w-5" />
                                                    All test cases passed!
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'testcases' && (
                                <div className="space-y-4">
                                    {problemDetails.testCases?.map((tc: any, i: number) => (
                                        <div key={i} className="p-3 border rounded bg-muted/20">
                                            <div className="font-semibold mb-2 text-xs text-muted-foreground">Case {i + 1}</div>
                                            <div className="grid gap-2 text-xs">
                                                <div>
                                                    <span className="text-muted-foreground">Input:</span>
                                                    <pre className="mt-1">{tc.input}</pre>
                                                </div>
                                                <div>
                                                    <span className="text-muted-foreground">Expected Output:</span>
                                                    <pre className="mt-1">{tc.expectedOutput}</pre>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </div>
                </Card>
            </div>
        </div>
    );
}
