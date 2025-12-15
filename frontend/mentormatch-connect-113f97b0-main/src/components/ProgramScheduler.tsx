import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock, Link as LinkIcon, Plus, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ProgramSession } from '@/types';

interface ProgramSchedulerProps {
    enrollmentId: string;
    menteeName: string;
    programTitle: string;
}

export function ProgramScheduler({ enrollmentId, menteeName, programTitle }: ProgramSchedulerProps) {
    const [sessions, setSessions] = useState<ProgramSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingSession, setEditingSession] = useState<ProgramSession | null>(null);
    const [formData, setFormData] = useState({
        scheduledTime: '',
        durationMinutes: '60',
        meetingLink: '',
        notes: '',
        status: 'Scheduled'
    });
    const [submitting, setSubmitting] = useState(false);

    const fetchSessions = useCallback(async () => {
        try {
            const data = await api.get<ProgramSession[]>(`/enrollments/${enrollmentId}/sessions`);
            setSessions(data);
        } catch (error) {
            toast.error((error as Error).message || 'Failed to load sessions');
        } finally {
            setLoading(false);
        }
    }, [enrollmentId]);

    useEffect(() => {
        fetchSessions();
    }, [fetchSessions]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const payload = {
                scheduledTime: new Date(formData.scheduledTime).toISOString(),
                durationMinutes: parseInt(formData.durationMinutes),
                meetingLink: formData.meetingLink,
                notes: formData.notes,
                status: formData.status
            };

            if (editingSession) {
                await api.put(`/sessions/${editingSession.id}`, payload);
                toast.success('Session updated successfully');
            } else {
                await api.post(`/enrollments/${enrollmentId}/sessions`, payload);
                toast.success('Session scheduled successfully');
            }

            setIsDialogOpen(false);
            fetchSessions();
            resetForm();
        } catch (error) {
            toast.error((error as Error).message || 'Failed to save session');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (sessionId: string) => {
        if (!confirm('Are you sure you want to cancel this session?')) return;

        try {
            await api.delete(`/sessions/${sessionId}`);
            toast.success('Session cancelled');
            fetchSessions();
        } catch (error) {
            toast.error((error as Error).message || 'Failed to cancel session');
        }
    };

    const resetForm = () => {
        setEditingSession(null);
        setFormData({
            scheduledTime: '',
            durationMinutes: '60',
            meetingLink: '',
            notes: '',
            status: 'Scheduled'
        });
    };

    const openEditDialog = (session: ProgramSession) => {
        setEditingSession(session);
        setFormData({
            scheduledTime: new Date(session.scheduledTime).toISOString().slice(0, 16),
            durationMinutes: session.durationMinutes.toString(),
            meetingLink: session.meetingLink || '',
            notes: session.notes || '',
            status: session.status
        });
        setIsDialogOpen(true);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Session Schedule</h3>
                    <p className="text-sm text-muted-foreground">Manage sessions for {menteeName} - {programTitle}</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Schedule Session
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingSession ? 'Edit Session' : 'Schedule New Session'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="scheduledTime">Date & Time</Label>
                                <Input
                                    id="scheduledTime"
                                    type="datetime-local"
                                    value={formData.scheduledTime}
                                    onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="duration">Duration (minutes)</Label>
                                <Input
                                    id="duration"
                                    type="number"
                                    value={formData.durationMinutes}
                                    onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="meetingLink">Meeting Link</Label>
                                <Input
                                    id="meetingLink"
                                    placeholder="https://meet.google.com/..."
                                    value={formData.meetingLink}
                                    onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    placeholder="Agenda or topics to cover..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                            {editingSession && (
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) => setFormData({ ...formData, status: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Scheduled">Scheduled</SelectItem>
                                            <SelectItem value="Completed">Completed</SelectItem>
                                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                                            <SelectItem value="Missed">Missed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <DialogFooter>
                                <Button type="submit" disabled={submitting}>
                                    {submitting ? <LoadingSpinner size="sm" /> : (editingSession ? 'Update Session' : 'Schedule Session')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {sessions.length === 0 ? (
                    <Card className="bg-muted/50 border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                            <CalendarIcon className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                            <p className="text-muted-foreground">No sessions scheduled yet.</p>
                        </CardContent>
                    </Card>
                ) : (
                    sessions.map((session) => (
                        <Card key={session.id}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <CalendarIcon className="w-4 h-4 text-primary" />
                                        <span className="font-medium">
                                            {format(new Date(session.scheduledTime), 'PPP p')}
                                        </span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${session.status === 'Scheduled' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                                            session.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                                                'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                            }`}>
                                            {session.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {session.durationMinutes} mins
                                        </span>
                                        {session.meetingLink && (
                                            <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                                                <LinkIcon className="w-3 h-3" />
                                                Join Link
                                            </a>
                                        )}
                                    </div>
                                    {session.notes && (
                                        <p className="text-sm text-muted-foreground mt-1">{session.notes}</p>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(session)}>
                                        <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(session.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
