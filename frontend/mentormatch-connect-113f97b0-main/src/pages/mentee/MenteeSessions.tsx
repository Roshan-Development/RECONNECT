import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { Booking } from '@/types';
import { Calendar, ExternalLink, MessageSquare, Target, TrendingUp, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/UserAvatar';

const navItems = [
  { label: 'Dashboard', path: '/mentee/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Browse Mentors', path: '/mentee/mentors', icon: <Users className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentee/sessions', icon: <Calendar className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentee/profile', icon: <Target className="h-4 w-4" /> },
];

export default function MenteeSessions() {
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [past, setPast] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const [upcomingData, pastData] = await Promise.all([
          api.get<Booking[]>('/mentees/bookings/upcoming'),
          api.get<Booking[]>('/mentees/bookings/past'),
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
          <h1 className="text-3xl font-bold">My Sessions</h1>
          <p className="text-muted-foreground">Manage your upcoming and past mentorship sessions</p>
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
                    <Link to="/mentee/mentors">Browse Mentors</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              upcoming.map((session) => (
                <Card key={session.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={session.mentorProfileImage} alt={session.mentorName} size="md" />
                        <div>
                          <CardTitle>{session.mentorName}</CardTitle>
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
                          setExpandedSessionId(
                            expandedSessionId === session.id ? null : session.id
                          )
                        }
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Join Meeting
                      </Button>

                      {expandedSessionId === session.id && (
                        <div className="space-y-2 rounded-md border p-3 text-sm text-muted-foreground">
                          <p>
                            Please join a few minutes before the scheduled time and ensure you have a stable
                            internet connection, microphone and camera ready.
                          </p>
                          <p>
                            Be respectful and prepared with your questions. If you face any issues with the link,
                            try refreshing this page.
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
                <Card key={session.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={session.mentorProfileImage} alt={session.mentorName} size="md" />
                        <div>
                          <CardTitle>{session.mentorName}</CardTitle>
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
                    <Button variant="outline" asChild>
                      <Link to={`/mentee/feedback/${session.id}`}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Give Feedback
                      </Link>
                    </Button>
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
