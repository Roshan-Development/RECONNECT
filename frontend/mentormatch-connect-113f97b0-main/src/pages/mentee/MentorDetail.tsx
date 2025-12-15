import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { AvailabilitySlot, Feedback, MentorListItem } from '@/types';
import { Calendar, Star, Target, TrendingUp, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/UserAvatar';

const navItems = [
  { label: 'Dashboard', path: '/mentee/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Browse Mentors', path: '/mentee/mentors', icon: <Users className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentee/sessions', icon: <Calendar className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentee/profile', icon: <Target className="h-4 w-4" /> },
];

export default function MentorDetail() {
  const { mentorId } = useParams<{ mentorId: string }>();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState<MentorListItem | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [reviews, setReviews] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mentorsData, slotsData, reviewsData] = await Promise.all([
          api.get<MentorListItem[]>('/mentees/mentors'),
          api.get<AvailabilitySlot[]>(`/mentees/mentors/${mentorId}/slots`),
          api.get<Feedback[]>(`/feedback/mentor/${mentorId}`),
        ]);
        const mentorData = mentorsData.find((m) => m.mentorId === mentorId);
        setMentor(mentorData || null);
        setSlots(slotsData.filter((s) => s.status === 'Available'));
        setReviews(reviewsData);
      } catch (error) {
        toast.error((error as Error).message || 'Failed to load mentor details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [mentorId]);

  const handleBook = async (slotId: string) => {
    setBooking(true);
    try {
      await api.post('/mentees/bookings', { mentorId, slotId });
      toast.success('Session booked successfully!');
      navigate('/mentee/sessions');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to book session');
    } finally {
      setBooking(false);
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

  if (!mentor) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Mentor not found</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <UserAvatar src={mentor.profileImageUrl} alt={mentor.name} size="xl" />
                <div>
                  <CardTitle className="text-3xl mb-2">{mentor.name}</CardTitle>
                  <p className="text-lg text-muted-foreground">{mentor.headline}</p>
                </div>
              </div>
              {mentor.totalRatings > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-warning/10 px-4 py-2">
                  <Star className="h-5 w-5 fill-warning text-warning" />
                  <span className="text-xl font-bold">{mentor.averageRating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">({mentor.totalRatings})</span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {mentor.skills.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3 pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="font-semibold">{mentor.company}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="font-semibold">{mentor.yearsExperience} years</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Price per Session</p>
                <p className="font-semibold text-lg">₹{mentor.pricePerSession}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Available Time Slots</CardTitle>
          </CardHeader>
          <CardContent>
            {slots.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No available slots at the moment</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {slots.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between border rounded-lg p-4">
                    <div>
                      <p className="font-medium">{new Date(slot.startTime).toLocaleDateString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {new Date(slot.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <Button size="sm" onClick={() => handleBook(slot.id)} disabled={booking}>
                      Book
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {reviews.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No reviews yet</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">{review.fromUserName}</p>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        <span className="font-semibold">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
