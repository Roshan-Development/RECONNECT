import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Star, ArrowRight, TrendingUp, Users, BookOpen, Award, ChevronRight, Sparkles, Brain, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FadeIn, StaggerChildren, StaggerItem } from '@/components/ui/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/UserAvatar';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';

interface DashboardStats {
  totalSessions: number;
  upcomingSessionsCount: number;
  activeMentors: number;
  hoursLearned: number;
  level: number;
  xp: number;
  nextMilestone: string;
}

interface Booking {
  id: string;
  mentorName: string;
  mentorProfileImage?: string;
  startTime: string;
  endTime: string;
  meetingLink?: string;
}

interface Mentor {
  mentorId: string;
  name: string;
  headline: string;
  company: string;
  averageRating: number;
}

export default function MenteeDashboard() {
  const { user } = useAuth();
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['mentee-stats'],
    queryFn: async () => {
      const res = await api.get<DashboardStats>('/mentees/dashboard/stats');
      return res;
    }
  });

  const { data: upcomingBookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ['mentee-upcoming-bookings'],
    queryFn: async () => {
      const res = await api.get<Booking[]>('/mentees/bookings/upcoming');
      return res;
    }
  });

  const { data: recommendedMentors, isLoading: mentorsLoading } = useQuery<Mentor[]>({
    queryKey: ['recommended-mentors'],
    queryFn: async () => {
      const res = await api.get<Mentor[]>('/mentees/mentors');
      return res.slice(0, 3);
    }
  });

  if (statsLoading || bookingsLoading || mentorsLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-muted animate-pulse mx-auto" />
                <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statsData = [
    {
      title: 'Sessions Completed',
      value: stats?.totalSessions || 0,
      icon: BookOpen,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/8',
    },
    {
      title: 'Upcoming',
      value: stats?.upcomingSessionsCount || 0,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/8',
    },
    {
      title: 'Active Mentors',
      value: stats?.activeMentors || 0,
      icon: Users,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/8',
    },
    {
      title: 'Hours Learned',
      value: stats?.hoursLearned || 0,
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/8',
    },
  ];


  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-8 lg:py-12">
          <FadeIn className="space-y-8 lg:space-y-10">

            {/* Header Section */}
            <header className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-sm font-medium tracking-wide">
                    {greeting}
                  </p>
                  <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-foreground">
                    {user?.fullName?.split(' ')[0]}
                  </h1>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    asChild
                    className="bg-primary hover:bg-primary/90 shadow-sm"
                  >
                    <Link to="/mentee/mentors">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Find Mentor
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-border/50"
                  >
                    <Link to="/mentee/sessions">
                      <Calendar className="mr-2 h-4 w-4" />
                      Sessions
                    </Link>
                  </Button>
                </div>
              </div>
            </header>


            {/* Stats Grid */}
            <StaggerChildren
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              staggerDelay={0.05}
              viewport={{ once: true }}
              whileInView="visible"
            >
              {statsData.map((stat, index) => (
                <StaggerItem key={index}>
                  <Card className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-colors">
                    <CardContent className="p-5">
                      <div className={`inline-flex p-2.5 rounded-xl ${stat.bgColor} mb-3`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{stat.title}</p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerChildren>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

              {/* Upcoming Sessions */}
              <Card className="lg:col-span-3 border-border/40 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">Upcoming Sessions</CardTitle>
                    <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground -mr-2">
                      <Link to="/mentee/sessions">
                        View all
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {upcomingBookings && upcomingBookings.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingBookings.map((booking, index) => (
                        <motion.div
                          key={booking.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="group flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                        >
                          <div className="relative shrink-0">
                            <UserAvatar
                              src={booking.mentorProfileImage}
                              alt={booking.mentorName}
                              size="lg"
                            />
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">
                              {booking.mentorName}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {format(new Date(booking.startTime), 'MMM d')}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {format(new Date(booking.startTime), 'h:mm a')}
                              </span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            asChild
                          >
                            <Link to="/mentee/sessions">
                              <Video className="h-4 w-4 mr-1.5" />
                              Join
                            </Link>
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                        <Calendar className="h-6 w-6 text-muted-foreground/60" />
                      </div>
                      <p className="text-sm font-medium text-foreground mb-1">No sessions scheduled</p>
                      <p className="text-sm text-muted-foreground mb-4">Book a session with a mentor to get started</p>
                      <Button size="sm" asChild>
                        <Link to="/mentee/mentors">
                          Browse Mentors
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommended Mentors */}
              <Card className="lg:col-span-2 border-border/40 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg font-semibold">Recommended</CardTitle>
                      <span className="px-1.5 py-0.5 text-[10px] font-medium bg-purple-500/10 text-purple-500 rounded">AI</span>
                    </div>
                    <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground -mr-2">
                      <Link to="/mentee/mentors">
                        See all
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {recommendedMentors && recommendedMentors.length > 0 ? (
                    <div className="space-y-3">
                      {recommendedMentors.map((mentor, index) => (
                        <motion.div
                          key={mentor.mentorId}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Link
                            to={`/mentee/mentors/${mentor.mentorId}`}
                            className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors"
                          >
                            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 flex items-center justify-center text-sm font-semibold text-foreground border border-border/30 shrink-0">
                              {mentor.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-foreground truncate text-sm group-hover:text-primary transition-colors">
                                {mentor.name}
                              </h4>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {mentor.headline}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                                <span className="text-xs text-muted-foreground">
                                  {mentor.averageRating || '4.8'}
                                </span>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                        <Users className="h-5 w-5 text-muted-foreground/60" />
                      </div>
                      <p className="text-sm text-muted-foreground">No recommendations yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* AI Mentor Feature */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border/40 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-purple-500/5 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-6 lg:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center border border-purple-500/20 shrink-0">
                        <Brain className="h-6 w-6 text-purple-500" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">AI Mock Tests</h3>
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full">NEW</span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                          Practice with AI-generated assessments. Get instant feedback and track your progress across 20+ topics.
                        </p>
                      </div>
                    </div>
                    <Button
                      asChild
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-sm shrink-0"
                    >
                      <Link to="/mentee/ai-mentor">
                        <Brain className="mr-2 h-4 w-4" />
                        Start Practice
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

          </FadeIn>
        </div>
      </div>
    </DashboardLayout>
  );
}