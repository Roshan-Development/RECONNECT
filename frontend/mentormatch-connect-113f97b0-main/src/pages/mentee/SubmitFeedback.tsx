import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { Calendar, Star, Target, TrendingUp, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', path: '/mentee/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Browse Mentors', path: '/mentee/mentors', icon: <Users className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentee/sessions', icon: <Calendar className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentee/profile', icon: <Target className="h-4 w-4" /> },
];

export default function SubmitFeedback() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/feedback/mentee-to-mentor', { bookingId, rating, comment });
      toast.success('Feedback submitted successfully!');
      navigate('/mentee/sessions');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Submit Feedback</h1>
          <p className="text-muted-foreground">Rate your mentor and share your experience</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Session Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          'h-8 w-8 transition-colors',
                          star <= rating ? 'fill-warning text-warning' : 'text-muted'
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Your Feedback</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this mentor..."
                  rows={5}
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? <LoadingSpinner size="sm" /> : 'Submit Feedback'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/mentee/sessions')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
