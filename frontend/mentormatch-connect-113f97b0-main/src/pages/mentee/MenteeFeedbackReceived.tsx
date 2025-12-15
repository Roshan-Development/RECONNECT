import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { Feedback } from '@/types';
import { MessageCircle, Star } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export default function MenteeFeedbackReceived() {
    const { user } = useAuth();
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeedback = async () => {
            if (!user) return;

            try {
                const data = await api.get<Feedback[]>(`/feedback/mentee/${user.userId}`);
                setFeedback(data);
            } catch (error) {
                toast.error((error as Error).message || 'Failed to load feedback');
            } finally {
                setLoading(false);
            }
        };

        fetchFeedback();
    }, [user]);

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
            <div className="space-y-6 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold">Feedback Received</h1>
                    <p className="text-muted-foreground">
                        View feedback from mentors about your sessions
                    </p>
                </div>

                {feedback.length === 0 ? (
                    <Card className="transition-all duration-300 hover:shadow-lg">
                        <CardContent className="py-12 text-center">
                            <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">
                                No feedback received yet. Complete sessions with mentors to receive feedback.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {feedback.map((item) => (
                            <Card
                                key={item.id}
                                className="transition-all duration-300 hover:shadow-lg hover:scale-[1.01]"
                            >
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                                <MessageCircle className="h-4 w-4" />
                                                Feedback from {item.fromUserName}
                                            </CardTitle>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(item.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                        {item.rating && (
                                            <Badge className="flex items-center gap-1">
                                                <Star className="h-3 w-3 fill-primary text-primary" />
                                                {item.rating}/5
                                            </Badge>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="bg-muted/50 p-4 rounded-lg">
                                            <p className="text-sm whitespace-pre-line leading-relaxed">
                                                {item.comment}
                                            </p>
                                        </div>
                                        {item.rating && (
                                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                <span>Rating:</span>
                                                <div className="flex gap-0.5">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star
                                                            key={star}
                                                            className={`h-4 w-4 ${star <= item.rating!
                                                                ? 'fill-yellow-400 text-yellow-400'
                                                                : 'text-muted-foreground'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
