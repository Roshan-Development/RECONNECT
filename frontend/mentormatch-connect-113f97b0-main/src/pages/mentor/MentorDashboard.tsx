import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Users, DollarSign, ArrowRight, Trophy, Star, TrendingUp, Target, BarChart3, Video, Briefcase, Award, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FadeIn, StaggerChildren, StaggerItem } from '@/components/ui/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/UserAvatar';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from 'recharts';

interface DashboardStats {
  totalEarnings: number;
  activeMentees: number;
  upcomingSessionsCount: number;
  hoursMentored: number;
  level: number;
  xp: number;
  nextMilestone: string;
  earningsHistory: { month: string; amount: number }[];
  satisfactionDistribution: { rating: string; count: number; fill: string }[];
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
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-primary animate-pulse" />
              </div>
            </div>
            <p className="text-muted-foreground font-medium animate-pulse">Loading mentor dashboard...</p>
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
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      trend: '+15% vs last month'
    },
    {
      title: 'Active Mentees',
      value: stats?.activeMentees || 0,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      trend: '3 pending requests'
    },
    {
      title: 'Upcoming Sessions',
      value: stats?.upcomingSessionsCount || 0,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      trend: 'Next: Today, 2PM'
    },
    {
      title: 'Hours Mentored',
      value: stats?.hoursMentored || 0,
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      trend: 'Top 5% on platform'
    },
  ];

  const xpProgress = Math.min((stats?.xp || 0) / 10, 100);

  const quickActions = [
    {
      title: 'Update Availability',
      description: 'Manage your calendar slots',
      icon: Calendar,
      href: '/mentor/availability',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Edit Profile',
      description: 'Update skills & bio',
      icon: Target,
      href: '/mentor/profile',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'View Analytics',
      description: 'Detailed performance insights',
      icon: BarChart3,
      href: '/mentor/analytics',
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Earnings',
      description: 'Payout history & settings',
      icon: DollarSign,
      href: '/mentor/earnings',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background/50">
        {/* Decorative Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-8 lg:py-10 relative">
          <FadeIn className="space-y-8">

            {/* Header Section */}
            <header className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="space-y-2">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-muted-foreground font-medium"
                  >
                    <span className="h-px w-8 bg-primary/50" />
                    {greeting}
                  </motion.div>
                  <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    {user?.fullName?.split(' ')[0]}
                  </h1>
                  <p className="text-muted-foreground max-w-md">
                    You're making a difference! You have <span className="text-foreground font-semibold">{stats?.activeMentees || 0} active mentees</span> looking up to you.
                  </p>
                </div>

                <div className="flex items-center gap-2 md:gap-3">
                  <Button
                    asChild
                    size="default"
                    className="text-xs md:text-sm bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg shadow-purple-500/20 transition-all duration-300 hover:scale-105"
                  >
                    <Link to="/mentor/availability">
                      <Calendar className="mr-2 h-4 w-4" />
                      Availability
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="default"
                    className="text-xs md:text-sm border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all duration-300"
                  >
                    <Link to="/mentor/sessions">
                      <Clock className="mr-2 h-4 w-4" />
                      Sessions
                    </Link>
                  </Button>
                </div>
              </div>
            </header>

            {/* Mentor Status Card - "Membership Card" Style */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden relative shadow-2xl shadow-slate-900/20">
                {/* Metallic Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent opacity-50 pointer-events-none" />
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

                <CardContent className="p-6 lg:p-8 relative z-10">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-12">

                    {/* Rank & Badge */}
                    <div className="flex items-center gap-5">
                      <div className="relative shrink-0">
                        <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 border border-white/10">
                          <Trophy className="h-10 w-10 text-white drop-shadow-md" />
                        </div>
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider shadow-sm whitespace-nowrap">
                          Level {stats?.level || 1}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">Current Rank</p>
                        <h3 className="text-2xl font-bold text-white tracking-tight">Expert Mentor</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex bg-slate-800/50 rounded-lg p-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-amber-400">4.9 Rating</span>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden lg:block w-px h-20 bg-gradient-to-b from-transparent via-slate-600 to-transparent" />

                    {/* Progress Stats */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-300 font-medium">Progress to Master</span>
                          <span className="font-bold text-white">{stats?.xp || 0} <span className="text-slate-500 font-normal">/ 1,000 XP</span></span>
                        </div>
                        <div className="h-2.5 bg-slate-700/50 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${xpProgress}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                          />
                        </div>
                        <p className="text-xs text-slate-400">
                          Next milestone: <span className="text-white font-medium">{stats?.nextMilestone || 'Master Mentor'}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-8">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">{stats?.hoursMentored || 0}h</p>
                          <p className="text-xs text-slate-400 mt-1">Total Hours</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-emerald-400">Top 10%</p>
                          <p className="text-xs text-slate-400 mt-1">Performance</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Stats Grid */}
            <StaggerChildren
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
              staggerDelay={0.1}
            >
              {statsData.map((stat, index) => (
                <StaggerItem key={index}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className={`border-border/50 bg-card/40 backdrop-blur-md hover:bg-card/60 transition-colors overflow-hidden relative group`}>
                      <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                      <CardContent className="p-6 relative">
                        <div className="flex justify-between items-start mb-4">
                          <div className={`p-3 rounded-2xl ${stat.bgColor} ${stat.color} ring-1 ring-inset ${stat.borderColor}`}>
                            <stat.icon className="h-6 w-6" />
                          </div>
                          {index === 0 && (
                            <div className="flex items-center text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              +15%
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-3xl font-bold text-foreground tracking-tight">{stat.value}</p>
                          <p className="text-sm text-muted-foreground font-medium mt-1">{stat.title}</p>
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

                {/* Earnings Chart */}
                <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-lg font-semibold">Earnings Overview</CardTitle>
                      <p className="text-sm text-muted-foreground">Monthly revenue for the last 6 months</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                      <DollarSign className="h-5 w-5" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats?.earningsHistory || []}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                            dy={10}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                            tickFormatter={(value) => `₹${value / 1000}k`}
                          />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ stroke: '#10b981', strokeWidth: 1 }}
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Earnings']}
                          />
                          <Line
                            type="monotone"
                            dataKey="amount"
                            stroke="#10b981"
                            strokeWidth={3}
                            dot={{ fill: '#10b981', strokeWidth: 2, r: 4, stroke: '#fff' }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Upcoming Sessions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">Upcoming Sessions</h2>
                    <Button variant="link" asChild className="text-primary hover:text-primary/80 p-0 h-auto font-medium">
                      <Link to="/mentor/sessions" className="flex items-center">
                        View all <ArrowRight className="ml-1 h-4 w-4" />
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
                                      src={booking.menteeProfileImage}
                                      alt={booking.menteeName}
                                      size="md"
                                      className="ring-2 ring-background"
                                    />
                                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background animate-pulse" />
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                      {booking.menteeName}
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
                                <Link to="/mentor/sessions">
                                  <Video className="h-4 w-4 mr-2" />
                                  Start Meeting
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
                          Add availability to your calendar to start accepting bookings.
                        </p>
                        <Button asChild>
                          <Link to="/mentor/availability">Add Availability</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Right Column (4 cols) */}
              <div className="lg:col-span-4 space-y-8">

                {/* Quick Actions */}
                <Card className="border-border/50 bg-card/40 backdrop-blur-md">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    {quickActions.map((action, index) => (
                      <motion.div
                        key={action.title}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Link
                          to={action.href}
                          className="group flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-border/50"
                        >
                          <div className={`h-12 w-12 rounded-xl ${action.bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                            <action.icon className={`h-6 w-6 ${action.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                              {action.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {action.description}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0" />
                        </Link>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>

                {/* Satisfaction Chart */}
                <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">Satisfaction Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[200px] w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart
                          innerRadius="30%"
                          outerRadius="100%"
                          data={stats?.satisfactionDistribution || []}
                          startAngle={180}
                          endAngle={0}
                        >
                          <RadialBar
                            label={{ position: 'insideStart', fill: '#fff' }}
                            background
                            dataKey="count"
                          />
                          <Legend
                            iconSize={10}
                            layout="vertical"
                            verticalAlign="middle"
                            wrapperStyle={{
                              top: '50%',
                              right: 0,
                              transform: 'translate(0, -50%)',
                              lineHeight: '24px'
                            }}
                          />
                          <Tooltip />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute bottom-0 left-0 w-full text-center pb-4">
                        <div className="text-3xl font-bold text-foreground">4.9</div>
                        <div className="text-xs text-muted-foreground">Average Rating</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Pro Tip */}
                <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
                  <CardContent className="p-5 flex gap-4">
                    <div className="shrink-0 p-2 bg-amber-500/20 rounded-lg h-fit">
                      <Zap className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-amber-700 dark:text-amber-300 text-sm mb-1">Boost Your Reach</h4>
                      <p className="text-xs text-amber-600/80 dark:text-amber-400/80 leading-relaxed">
                        Mentors who update their availability weekly get 3x more booking requests.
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