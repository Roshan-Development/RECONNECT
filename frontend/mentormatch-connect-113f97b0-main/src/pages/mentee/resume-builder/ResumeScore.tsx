import React, { useMemo } from 'react';
import { ResumeData } from './types';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ResumeScoreProps {
    data: ResumeData;
}

export const ResumeScore: React.FC<ResumeScoreProps> = ({ data }) => {
    const score = useMemo(() => {
        let s = 0;
        const checks = {
            contact: !!(data.contact.name && data.contact.email && data.contact.phone),
            summary: data.summary.length > 50,
            experience: data.experience.length > 0,
            education: data.education.length > 0,
            skills: data.skills.length >= 5,
            projects: data.projects.length > 0,
            actions: data.experience.some(e => e.description.some(d => /^(Led|Built|Created|Managed|Developed|Designed|Implemented)/i.test(d)))
        };

        if (checks.contact) s += 10;
        if (checks.summary) s += 15;
        if (checks.experience) s += 25;
        if (checks.education) s += 10;
        if (checks.skills) s += 15;
        if (checks.projects) s += 15;
        if (checks.actions) s += 10;

        return { total: Math.min(100, s), checks };
    }, [data]);

    const getColor = (s: number) => {
        if (s >= 80) return 'bg-green-500';
        if (s >= 50) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <div className="mb-6 p-4 bg-card border border-border/10 rounded-xl shadow-sm">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Resume Score</h3>
                <span className={`text-lg font-bold ${score.total >= 80 ? 'text-green-500' : score.total >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {score.total}/100
                </span>
            </div>
            <Progress value={score.total} className={`h-2 ${getColor(score.total)}`} />

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {Object.entries(score.checks).map(([key, passed]) => (
                    <div key={key} className="flex items-center gap-2">
                        {passed ? (
                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                        ) : (
                            <AlertCircle className="w-3 h-3 text-red-500" />
                        )}
                        <span className="capitalize text-muted-foreground">{key}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
