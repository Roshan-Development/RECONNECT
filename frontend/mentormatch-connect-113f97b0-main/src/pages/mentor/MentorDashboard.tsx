import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Users, DollarSign, ArrowRight, Trophy, Star, TrendingUp, Target, BarChart3, Video } from 'lucide-react';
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
  totalEarnings: number;
  activeMentees: number;
  upcomingSessionsCount: number;
  hoursMentored: number;
  level: number;
  xp: number;
  nextMilestone: string;
}

interface Booking {
  id: string;
  menteeName: string;
  menteeProfileImage?: string;
  startTime: string;
  endTime: string;
  meetingLink?: string;
}

export default function MentorDashboard() {
  const { user } = useAuth();
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['mentor-stats'],
    queryFn: async () => {
      const res = await api.get<DashboardStats>('/mentors/dashboard/stats');
      return res;
    }
  });

  const { data: upcomingBookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ['mentor-upcoming-bookings'],
    queryFn: async () => {
      const res = await api.get<Booking[]>('/mentors/me/bookings/upcoming');
      return res;
    }
  });

  if (statsLoading || bookingsLoading) {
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
      title: 'Total Earnings',
      value: `₹${stats?.totalEarnings?.toLocaleString() || 0}`,
      icon: DollarSign,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/8',
    },
    {
      title: 'Active Mentees',
      value: stats?.activeMentees || 0,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/8',
    },
    {
      title: 'Upcoming Sessions',
      value: stats?.upcomingSessionsCount || 0,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/8',
    },
    {
      title: 'Hours Mentored',
      value: stats?.hoursMentored || 0,
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/8',
    },
  ];

  const xpProgress = Math.min((stats?.xp || 0) / 10, 100);

  const quickActions = [
    {
      title: 'Update Availability',
      description: 'Open new slots',
      icon: Calendar,
      href: '/mentor/availability',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/8',
    },
    {
      title: 'Edit Profile',
      description: 'Update expertise',
      icon: Target,
      href: '/mentor/profile',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/8',
    },
    {
      title: 'View Analytics',
      description: 'Track impact',
      icon: BarChart3,
      href: '/mentor/analytics',
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/8',
    },
    {
      title: 'Earnings',
      description: 'Payment details',
      icon: DollarSign,
      href: '/mentor/earnings',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/8',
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
                    className="bg-purple-600 hover:bg-purple-700 shadow-sm"
                  >
                    <Link to="/mentor/availability">
                      <Calendar className="mr-2 h-4 w-4" />
                      Availability
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-border/50"
                  >
                    <Link to="/mentor/sessions">
                      <Clock className="mr-2 h-4 w-4" />
                      Sessions
                    </Link>
                  </Button>
                </div>
              </div>
            </header>

            {/* Mentor Status Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-border/40 bg-card/50 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-6 lg:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
                    {/* Rank Badge */}
                    <div className="flex items-center gap-4">
                      <div className="relative shrink-0">
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 flex items-center justify-center border border-border/30">
                          <Trophy className="h-7 w-7 text-amber-500" />
                        </div>
                        <span className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                          {stats?.level || 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Rank</p>
                        <h3 className="text-lg font-semibold text-foreground mt-0.5">Expert Mentor</h3>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${i < 4 ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">4.9</span>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden lg:block w-px h-12 bg-border/50" />

                    {/* Progress Bar */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress to Master</span>
                        <span className="font-medium text-foreground">{stats?.xp || 0} / 1,000 XP</span>
                      </div>
                      <Progress value={xpProgress} className="h-2 bg-muted/50" />
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Active this month
                        </span>
                        <span className="flex items-center gap-1.5">
                          <TrendingUp className="h-3 w-3 text-emerald-500" />
                          Top 10% mentor
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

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
                      <Link to="/mentor/sessions">
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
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
                              src={booking.menteeProfileImage}
                              alt={booking.menteeName}
                              size="lg"
                            />
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">
                              {booking.menteeName}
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
                            <Link to="/mentor/sessions">
                              <Video className="h-4 w-4 mr-1.5" />
                              Start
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
                      <p className="text-sm text-muted-foreground mb-4">Add availability to start accepting bookings</p>
                      <Button size="sm" asChild>
                        <Link to="/mentor/availability">
                          Add Availability
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="lg:col-span-2 border-border/40 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  {quickActions.map((action, index) => (
                    <motion.div
                      key={action.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={action.href}
                        className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors"
                      >
                        <div className={`h-10 w-10 rounded-xl ${action.bgColor} flex items-center justify-center shrink-0`}>
                          <action.icon className={`h-5 w-5 ${action.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                            {action.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </Link>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Performance Summary */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6 lg:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h3 className="text-lg font-semibold text-foreground">Performance Summary</h3>
                    <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground w-fit">
                      <Link to="/mentor/analytics">
                        View Details
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-6 lg:gap-8">
                    <div className="text-center">
                      <p className="text-3xl lg:text-4xl font-semibold text-foreground">
                        {stats?.activeMentees || 0}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">Active Mentees</p>
                    </div>
                    <div className="text-center border-x border-border/40">
                      <p className="text-3xl lg:text-4xl font-semibold text-foreground">
                        {stats?.hoursMentored || 0}h
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">Hours Mentored</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl lg:text-4xl font-semibold text-foreground">
                        98%
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">Satisfaction</p>
                    </div>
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