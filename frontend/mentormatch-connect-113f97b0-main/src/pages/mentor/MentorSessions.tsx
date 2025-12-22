import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { Booking } from '@/types';
import { Calendar, Clock, ExternalLink, Star, TrendingUp, User } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/UserAvatar';

const navItems = [
  { label: 'Dashboard', path: '/mentor/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Availability', path: '/mentor/availability', icon: <Clock className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentor/sessions', icon: <Calendar className="h-4 w-4" /> },
  { label: 'Reviews', path: '/mentor/reviews', icon: <Star className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentor/profile', icon: <User className="h-4 w-4" /> },
];

export default function MentorSessions() {
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [past, setPast] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const [upcomingData, pastData] = await Promise.all([
          api.get<Booking[]>('/mentors/me/bookings/upcoming'),
          api.get<Booking[]>('/mentors/me/bookings/past'),
        ]);
        setUpcoming(upcomingData);
        setPast(pastData);
      } catch (error) {
        toast.error((error as Error).message || 'Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">My Sessions</h1>
          <p className="text-sm md:text-base text-muted-foreground">View and manage your mentorship sessions with mentees.</p>
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {upcoming.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground mb-4">No upcoming sessions</p>
                  <Button asChild>
                    <a href="/mentor/availability">Manage Availability</a>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              upcoming.map((session) => (
                <Card key={session.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={session.menteeProfileImage} alt={session.menteeName} size="md" />
                        <div>
                          <CardTitle>{session.menteeName}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            {new Date(session.startTime).toLocaleDateString()} at{' '}
                            {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <Badge>{session.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button
                        variant="outline"
                        onClick={() =>
                          setExpandedSessionId(expandedSessionId === session.id ? null : session.id)
                        }
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Join Meeting
                      </Button>

                      {expandedSessionId === session.id && (
                        <div className="space-y-2 rounded-md border p-3 text-sm text-muted-foreground">
                          <p>
                            Please join a few minutes early and ensure you have a quiet environment, stable internet,
                            and your notes ready.
                          </p>
                          <p>
                            Be respectful and keep the discussion focused on the mentee's goals and expectations.
                          </p>
                          <Button asChild size="sm">
                            <a href={session.meetingLink} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="mr-2 h-4 w-4" />
                              Open Meeting Link
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {past.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No past sessions</p>
                </CardContent>
              </Card>
            ) : (
              past.map((session) => (
                <Card key={session.id} className="transition-all duration-200 hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={session.menteeProfileImage} alt={session.menteeName} size="md" />
                        <div>
                          <CardTitle>{session.menteeName}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            {new Date(session.startTime).toLocaleDateString()} at{' '}
                            {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">{session.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Session completed. You can provide feedback to help your mentee grow.
                      </p>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="transition-all duration-200 hover:scale-105"
                      >
                        <a href={`/mentor/submit-feedback?bookingId=${session.id}`}>
                          <Star className="mr-2 h-4 w-4" />
                          Submit Feedback
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
