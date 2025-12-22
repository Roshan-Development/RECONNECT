import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Star, ArrowRight, TrendingUp, Users, BookOpen, Award, ChevronRight, Sparkles, Brain, Video, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FadeIn, StaggerChildren, StaggerItem } from '@/components/ui/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/UserAvatar';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  totalSessions: number;
  upcomingSessionsCount: number;
  activeMentors: number;
  hoursLearned: number;
  level: number;
  xp: number;
  nextMilestone: string;
  learningActivity: { name: string; hours: number }[];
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
  skills?: string[];
}

// Mock data for the chart
const activityData = [
  { name: 'Mon', hours: 2 },
  { name: 'Tue', hours: 3.5 },
  { name: 'Wed', hours: 1.5 },
  { name: 'Thu', hours: 4 },
  { name: 'Fri', hours: 3 },
  { name: 'Sat', hours: 5 },
  { name: 'Sun', hours: 4.5 },
];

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
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-primary animate-pulse" />
              </div>
            </div>
            <p className="text-muted-foreground font-medium animate-pulse">Preparing your dashboard...</p>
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
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      trend: '+12% this month'
    },
    {
      title: 'Upcoming',
      value: stats?.upcomingSessionsCount || 0,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      trend: 'Next: Today, 4PM'
    },
    {
      title: 'Active Mentors',
      value: stats?.activeMentors || 0,
      icon: Users,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      trend: '2 new connections'
    },
    {
      title: 'Hours Learned',
      value: stats?.hoursLearned || 0,
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      trend: 'Goal: 10h/week'
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background/50">
        {/* Decorative Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-4 lg:py-10 relative">
          <FadeIn className="space-y-6 lg:space-y-8">

            {/* Header Section - Mobile Optimized */}
            <header className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 lg:gap-6">
                <div className="space-y-1 lg:space-y-2">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-muted-foreground font-medium text-sm lg:text-base"
                  >
                    <span className="h-px w-6 lg:w-8 bg-primary/50" />
                    {greeting}
                  </motion.div>
                  <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    {user?.fullName?.split(' ')[0]}
                  </h1>
                  <p className="text-sm lg:text-base text-muted-foreground max-w-md">
                    You have <span className="text-foreground font-semibold">{stats?.upcomingSessionsCount || 0} sessions</span> coming up.
                  </p>
                </div>

                {/* Mobile: Horizontal scroll buttons, Desktop: Flex */}
                <div className="flex items-center gap-2 lg:gap-3 overflow-x-auto pb-2 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0 scrollbar-hide">
                  <Button
                    asChild
                    size="default"
                    className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg shadow-primary/20 transition-all active:scale-95 whitespace-nowrap flex-shrink-0 h-11 lg:h-10 touch-target"
                  >
                    <Link to="/mentee/mentors">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Find Mentor
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="default"
                    className="border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all active:scale-95 whitespace-nowrap flex-shrink-0 h-11 lg:h-10 touch-target"
                  >
                    <Link to="/mentee/sessions">
                      <Calendar className="mr-2 h-4 w-4" />
                      Sessions
                    </Link>
                  </Button>
                </div>
              </div>
            </header>

            {/* Stats Grid - Mobile Optimized */}
            <StaggerChildren
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4"
              staggerDelay={0.1}
            >
              {statsData.map((stat, index) => (
                <StaggerItem key={index}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className={`border-border/50 bg-card/40 backdrop-blur-md hover:bg-card/60 transition-colors overflow-hidden relative group mobile-card`}>
                      <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                      <CardContent className="p-4 lg:p-6 relative">
                        <div className="flex justify-between items-start mb-3 lg:mb-4">
                          <div className={`p-2 lg:p-3 rounded-xl lg:rounded-2xl ${stat.bgColor} ${stat.color} ring-1 ring-inset ${stat.borderColor}`}>
                            <stat.icon className="h-5 w-5 lg:h-6 lg:w-6" />
                          </div>
                          {index === 0 && (
                            <div className="hidden lg:flex items-center text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              +12%
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">{stat.value}</p>
                          <p className="text-xs lg:text-sm text-muted-foreground font-medium mt-0.5 lg:mt-1 truncate">{stat.title}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerChildren>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* Left Column (8 cols) */}
              <div className="lg:col-span-8 space-y-8">

                {/* Learning Activity Chart */}
                <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-lg font-semibold">Learning Activity</CardTitle>
                      <p className="text-sm text-muted-foreground">Your study hours over the last 7 days</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                      <Target className="h-5 w-5" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px] w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stats?.learningActivity || []}>
                          <defs>
                            <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                            dy={10}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                          />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ stroke: '#8b5cf6', strokeWidth: 1 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="hours"
                            stroke="#8b5cf6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorHours)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Upcoming Sessions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">Upcoming Sessions</h2>
                    <Button variant="link" asChild className="text-primary hover:text-primary/80 p-0 h-auto font-medium">
                      <Link to="/mentee/sessions" className="flex items-center">
                        View all <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>

                  {upcomingBookings && upcomingBookings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {upcomingBookings.map((booking, index) => (
                        <motion.div
                          key={booking.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Card className="border-border/50 bg-card/40 backdrop-blur-sm hover:bg-card/60 transition-all duration-300 group cursor-pointer hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                  <div className="relative">
                                    <UserAvatar
                                      src={booking.mentorProfileImage}
                                      alt={booking.mentorName}
                                      size="md"
                                      className="ring-2 ring-background"
                                    />
                                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background animate-pulse" />
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                      {booking.mentorName}
                                    </h4>
                                    <p className="text-xs text-muted-foreground">Mentorship Session</p>
                                  </div>
                                </div>
                                <div className="bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-full">
                                  Confirmed
                                </div>
                              </div>

                              <div className="space-y-2 mb-4">
                                <div className="flex items-center text-sm text-muted-foreground bg-muted/30 p-2 rounded-lg">
                                  <Calendar className="h-4 w-4 mr-2 text-primary/70" />
                                  {format(new Date(booking.startTime), 'EEEE, MMMM d')}
                                </div>
                                <div className="flex items-center text-sm text-muted-foreground bg-muted/30 p-2 rounded-lg">
                                  <Clock className="h-4 w-4 mr-2 text-primary/70" />
                                  {format(new Date(booking.startTime), 'h:mm a')} - {format(new Date(booking.endTime), 'h:mm a')}
                                </div>
                              </div>

                              <Button className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground transition-colors group-hover:shadow-md" asChild>
                                <Link to="/mentee/sessions">
                                  <Video className="h-4 w-4 mr-2" />
                                  Join Meeting
                                </Link>
                              </Button>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <Card className="border-dashed border-2 border-muted bg-muted/5">
                      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                          <Calendar className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="text-lg font-medium text-foreground">No sessions scheduled</h3>
                        <p className="text-muted-foreground max-w-xs mt-1 mb-6">
                          Connect with a mentor to start your learning journey.
                        </p>
                        <Button asChild>
                          <Link to="/mentee/mentors">Browse Mentors</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Right Column (4 cols) */}
              <div className="lg:col-span-4 space-y-8">

                {/* AI Mentor Hero Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden relative group hover:bg-card/60 transition-all duration-300">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <CardContent className="p-6 relative z-10">
                      <div className="flex items-start justify-between mb-6">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/10 group-hover:scale-110 transition-transform duration-300">
                          <Brain className="h-8 w-8 text-primary" />
                        </div>
                        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold border border-primary/20">
                          NEW
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold mb-2 text-foreground">AI Mock Tests</h3>
                      <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                        Master your skills with AI-generated assessments. Get instant feedback and track your progress.
                      </p>

                      <Button
                        asChild
                        className="w-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300"
                      >
                        <Link to="/mentee/ai-mentor">
                          Start Practice <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Recommended Mentors */}
                <Card className="border-border/50 bg-card/40 backdrop-blur-md">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold">Top Mentors</CardTitle>
                      <Link to="/mentee/mentors" className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors">
                        View All
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-4">
                    {recommendedMentors && recommendedMentors.length > 0 ? (
                      recommendedMentors.map((mentor, index) => (
                        <motion.div
                          key={mentor.mentorId}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + (index * 0.1) }}
                        >
                          <Link
                            to={`/mentee/mentors/${mentor.mentorId}`}
                            className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 group"
                          >
                            <div className="relative shrink-0">
                              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 flex items-center justify-center text-lg font-bold text-primary border border-primary/10 group-hover:border-primary/30 transition-colors">
                                {mentor.name.charAt(0)}
                              </div>
                              <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                                {mentor.name}
                              </h4>
                              <p className="text-xs text-muted-foreground truncate">
                                {mentor.headline}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                                  {mentor.company}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                  ★ {mentor.averageRating || '4.9'}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                          </Link>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No recommendations available.
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Quick Tip */}
                <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
                  <CardContent className="p-5 flex gap-4">
                    <div className="shrink-0 p-2 bg-emerald-500/20 rounded-lg h-fit">
                      <Zap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 text-sm mb-1">Pro Tip</h4>
                      <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 leading-relaxed">
                        Updating your profile skills helps us match you with the perfect mentors for your career goals.
                      </p>
                    </div>
                  </CardContent>
                </Card>

              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </DashboardLayout>
  );
}