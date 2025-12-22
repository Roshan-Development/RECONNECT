import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { Star } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { Booking } from '@/types';

export default function SubmitMentorFeedback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get('bookingId');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) {
        toast.error('No booking ID provided');
        navigate('/mentor/sessions');
        return;
      }

      try {
        const [pastBookings] = await Promise.all([
          api.get<Booking[]>('/mentors/me/bookings/past'),
        ]);

        const targetBooking = pastBookings.find(b => b.id === bookingId);

        if (!targetBooking) {
          toast.error('Booking not found');
          navigate('/mentor/sessions');
          return;
        }

        setBooking(targetBooking);
      } catch (error) {
        toast.error((error as Error).message || 'Failed to load booking');
        navigate('/mentor/sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please provide a comment');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/feedback/mentor-to-mentee', {
        bookingId,
        rating,
        comment: comment.trim(),
      });

      toast.success('Feedback submitted successfully!');
      navigate('/mentor/sessions');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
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

  if (!booking) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Submit Feedback</h1>
          <p className="text-muted-foreground">
            Share your feedback about {booking.menteeName}
          </p>
        </div>

        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Mentee:</span> {booking.menteeName}
              </p>
              <p>
                <span className="font-medium">Date:</span>{' '}
                {new Date(booking.startTime).toLocaleDateString()}
              </p>
              <p>
                <span className="font-medium">Time:</span>{' '}
                {new Date(booking.startTime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="transition-all duration-300 hover:shadow-lg">
            <CardHeader>
              <CardTitle>Your Feedback</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>
                  Rating (Optional) <span className="text-muted-foreground text-sm">- How prepared and engaged was the mentee?</span>
                </Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-all duration-200 hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${star <= (hoverRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted-foreground'
                          }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">
                  Comment <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your insights about this mentee's progress, areas to work on, and any advice for their journey..."
                  rows={6}
                  required
                  className="resize-none"
                />
                <p className="text-sm text-muted-foreground">
                  Your feedback will help the mentee understand their strengths and growth areas.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/mentor/sessions')}
              className="flex-1 transition-all duration-200 hover:scale-105"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 transition-all duration-200 hover:scale-105"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
