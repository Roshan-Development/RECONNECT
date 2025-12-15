import React from 'react';
import { motion } from 'framer-motion';
import { Copy, Terminal, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { CodingChallengeDetails } from '@/api/aiMentorApi';

interface CodingQuestionDisplayProps {
    details?: CodingChallengeDetails;
    questionText: string;
}

const CodingQuestionDisplay: React.FC<CodingQuestionDisplayProps> = ({ details, questionText }) => {
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard');
    };

    if (!details) {
        return (
            <div className="space-y-4">
                <h3 className="text-xl font-semibold text-foreground">{questionText}</h3>
                <div className="p-4 rounded-lg bg-card/5 border border-border/10 text-muted-foreground">
                    <p>No detailed description available for this problem.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="space-y-2">
                <h3 className="text-2xl font-bold text-foreground tracking-tight">{questionText}</h3>
                <div className="flex gap-2">
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                        Coding Challenge
                    </Badge>
                </div>
            </div>

            <ScrollArea className="flex-1 pr-4">
                <div className="space-y-6 pb-4">
                    {/* Description */}
                    <div className="prose prose-invert max-w-none">
                        <p className="text-muted-foreground leading-relaxed text-lg">
                            {details.description}
                        </p>
                    </div>

                    {/* Input/Output Format */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4 bg-card/20 border-border/10 backdrop-blur-sm">
                            <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-2">
                                <Terminal className="w-4 h-4" /> Input Format
                            </h4>
                            <p className="text-foreground/90 font-mono text-sm">{details.inputFormat}</p>
                        </Card>
                        <Card className="p-4 bg-card/20 border-border/10 backdrop-blur-sm">
                            <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-2">
                                <Terminal className="w-4 h-4" /> Output Format
                            </h4>
                            <p className="text-foreground/90 font-mono text-sm">{details.outputFormat}</p>
                        </Card>
                    </div>

                    {/* Constraints */}
                    {details.constraints && (
                        <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                            <h4 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" /> Constraints
                            </h4>
                            <code className="text-amber-200/90 text-sm font-mono block">
                                {details.constraints}
                            </code>
                        </div>
                    )}

                    {/* Examples */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-foreground">Examples</h4>
                        {details.examples.map((example, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="rounded-xl overflow-hidden border border-border/10 bg-card/5"
                            >
                                <div className="bg-card/5 px-4 py-2 border-b border-border/5 flex justify-between items-center">
                                    <span className="text-sm font-medium text-muted-foreground">Example {index + 1}</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-muted-foreground uppercase font-semibold">Input</span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                                    onClick={() => copyToClipboard(example.input)}
                                                >
                                                    <Copy className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <div className="bg-card/40 rounded p-3 font-mono text-sm text-muted-foreground border border-border/5">
                                                {example.input}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-muted-foreground uppercase font-semibold">Output</span>
                                            </div>
                                            <div className="bg-card/40 rounded p-3 font-mono text-sm text-muted-foreground border border-border/5">
                                                {example.output}
                                            </div>
                                        </div>
                                    </div>
                                    {example.explanation && (
                                        <div className="pt-2 border-t border-border/5">
                                            <p className="text-sm text-muted-foreground">
                                                <span className="text-blue-400 font-medium">Explanation: </span>
                                                {example.explanation}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
};

export default CodingQuestionDisplay;
