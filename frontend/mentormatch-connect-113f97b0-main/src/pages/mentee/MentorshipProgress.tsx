import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { api } from '@/lib/api';
import { ProgramEnrollment } from '@/types';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { CheckCircle, Clock, BookOpen, Trophy, User } from 'lucide-react';
import { format } from 'date-fns';

import { ProgramSession } from '@/types';
import { Calendar as CalendarIcon, Link as LinkIcon } from 'lucide-react';

export default function MentorshipProgress() {
    const [enrollments, setEnrollments] = useState<ProgramEnrollment[]>([]);
    const [sessions, setSessions] = useState<Record<string, ProgramSession[]>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEnrollments();
    }, []);

    const fetchEnrollments = async () => {
        try {
            const data = await api.get<ProgramEnrollment[]>('/enrollments/my');
            setEnrollments(data);

            // Fetch sessions for each enrollment
            const sessionsData: Record<string, ProgramSession[]> = {};
            await Promise.all(data.map(async (enrollment) => {
                try {
                    const enrollmentSessions = await api.get<ProgramSession[]>(`/enrollments/${enrollment.id}/sessions`);
                    sessionsData[enrollment.id] = enrollmentSessions;
                } catch (e) {
                    console.error(`Failed to fetch sessions for enrollment ${enrollment.id}`, e);
                }
            }));
            setSessions(sessionsData);
        } catch (error) {
            toast.error((error as Error).message || 'Failed to load enrollments');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkSessionComplete = async (enrollmentId: string) => {
        try {
            const updatedEnrollment = await api.post<ProgramEnrollment>(`/enrollments/${enrollmentId}/progress`, {});
            setEnrollments(enrollments.map(e => e.id === enrollmentId ? updatedEnrollment : e));
            toast.success('Session marked as complete!');
        } catch (error) {
            toast.error((error as Error).message || 'Failed to update progress');
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-8 max-w-5xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Mentorships</h1>
                    <p className="text-muted-foreground mt-2">Track your progress and manage your active mentorship programs.</p>
                </div>

                <div className="grid gap-6">
                    {enrollments.length === 0 ? (
                        <Card className="border-dashed">
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <BookOpen className="w-12 h-12 text-muted-foreground/50 mb-4" />
                                <h3 className="text-lg font-semibold">No Active Mentorships</h3>
                                <p className="text-muted-foreground mt-2 mb-6">
                                    You haven't enrolled in any mentorship programs yet.
                                </p>
                                <Button asChild>
                                    <a href="/mentee/mentors">Browse Programs</a>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        enrollments.map((enrollment) => (
                            <Card key={enrollment.id} className="overflow-hidden border-border/50 bg-card/50 hover:border-primary/20 transition-all">
                                <CardHeader className="pb-4 border-b border-border/50 bg-muted/20">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CardTitle>{enrollment.programTitle}</CardTitle>
                                                <Badge variant={enrollment.status === 'Completed' ? 'default' : 'secondary'} className={enrollment.status === 'Completed' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                                                    {enrollment.status}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <User className="w-4 h-4" />
                                                <span>Mentor: {enrollment.mentorName}</span>
                                                <span className="text-border">|</span>
                                                <Clock className="w-4 h-4" />
                                                <span>Started {format(new Date(enrollment.startDate), 'MMM d, yyyy')}</span>
                                            </div>
                                        </div>
                                        {enrollment.status === 'Completed' && (
                                            <div className="flex items-center gap-2 text-emerald-500 font-medium">
                                                <Trophy className="w-5 h-5" />
                                                <span>Program Completed!</span>
                                            </div>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="font-medium">Progress</span>
                                                <span className="text-muted-foreground">
                                                    {enrollment.sessionsCompleted} of {enrollment.totalSessions} sessions completed
                                                </span>
                                            </div>
                                            <Progress value={(enrollment.sessionsCompleted / enrollment.totalSessions) * 100} className="h-3" />
                                        </div>

                                        {/* Sessions List */}
                                        <div className="space-y-3 pt-4 border-t border-border/50">
                                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                                <CalendarIcon className="w-4 h-4 text-primary" />
                                                Upcoming Sessions
                                            </h4>
                                            {sessions[enrollment.id]?.filter(s => s.status === 'Scheduled').length === 0 ? (
                                                <p className="text-sm text-muted-foreground italic">No upcoming sessions scheduled.</p>
                                            ) : (
                                                <div className="grid gap-3">
                                                    {sessions[enrollment.id]?.filter(s => s.status === 'Scheduled').map(session => (
                                                        <div key={session.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/50">
                                                            <div className="space-y-1">
                                                                <p className="font-medium text-sm">
                                                                    {format(new Date(session.scheduledTime), 'PPP p')}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Duration: {session.durationMinutes} mins
                                                                </p>
                                                            </div>
                                                            {session.meetingLink && (
                                                                <Button size="sm" variant="outline" asChild className="gap-2">
                                                                    <a href={session.meetingLink} target="_blank" rel="noopener noreferrer">
                                                                        <LinkIcon className="w-3 h-3" />
                                                                        Join
                                                                    </a>
                                                                </Button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {enrollment.status === 'Active' && (
                                            <div className="flex justify-end pt-2">
                                                <Button
                                                    onClick={() => handleMarkSessionComplete(enrollment.id)}
                                                    disabled={enrollment.sessionsCompleted >= enrollment.totalSessions}
                                                    className="gap-2"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                    Mark Session Complete
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
