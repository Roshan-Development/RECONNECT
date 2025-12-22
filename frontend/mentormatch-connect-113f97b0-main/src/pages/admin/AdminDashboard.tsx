import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { api } from '@/lib/api';
import { Booking } from '@/types';
import {
  CheckCircle,
  Clock,
  Shield,
  Users,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  AlertCircle,
  Activity,
  Calendar,
  BarChart3
} from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { FadeIn, SlideUp, StaggerChildren, StaggerItem } from '@/components/ui/motion';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface PlatformStats {
  totalMentees: number;
  totalMentors: number;
  activeMentors: number;
  pendingMentors: number;
  rejectedMentors: number;
  totalBookings: number;
  completedBookings: number;
  userGrowth: { month: string; mentees: number; mentors: number }[];
  bookingTrends: { month: string; completed: number; cancelled: number }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await api.get<PlatformStats>('/admin/users');
        setStats(statsData);
      } catch (error) {
        if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error('Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="h-6 w-6 text-primary animate-pulse" />
              </div>
            </div>
            <p className="text-muted-foreground font-medium animate-pulse">Loading admin dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statsCards = [
    {
      title: 'Total Users',
      value: (stats?.totalMentees || 0) + (stats?.totalMentors || 0),
      subValue: `${stats?.totalMentees} mentees, ${stats?.totalMentors} mentors`,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
    },
    {
      title: 'Active Mentors',
      value: stats?.activeMentors || 0,
      subValue: `${stats?.pendingMentors} pending approval`,
      icon: Shield,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
    },
    {
      title: 'Total Bookings',
      value: stats?.totalBookings || 0,
      subValue: `${stats?.completedBookings} completed sessions`,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
    },
    {
      title: 'Completion Rate',
      value: `${stats?.totalBookings ? Math.round((stats.completedBookings / stats.totalBookings) * 100) : 0}%`,
      subValue: 'Session success rate',
      icon: CheckCircle,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background/50">
        {/* Decorative Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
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
                    Admin Portal
                  </motion.div>
                  <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    Platform Overview
                  </h1>
                  <p className="text-muted-foreground max-w-md">
                    Monitor system health, manage users, and track growth metrics in real-time.
                  </p>
                </div>

                <div className="flex items-center gap-2 md:gap-3">
                  <Button
                    asChild
                    size="default"
                    className="text-xs md:text-sm bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/20 transition-all duration-300 hover:scale-105"
                  >
                    <Link to="/admin/pending-mentors">
                      <Clock className="mr-2 h-4 w-4" />
                      Pending Approvals
                      {stats && stats.pendingMentors > 0 && (
                        <span className="ml-2 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                          {stats.pendingMentors}
                        </span>
                      )}
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="default"
                    className="text-xs md:text-sm border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all duration-300"
                  >
                    <Link to="/admin/users">
                      <Users className="mr-2 h-4 w-4" />
                      Manage Users
                    </Link>
                  </Button>
                </div>
              </div>
            </header>

            {/* Stats Grid */}
            <StaggerChildren
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
              staggerDelay={0.1}
            >
              {statsCards.map((stat, index) => (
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
                        </div>
                        <div>
                          <p className="text-3xl font-bold text-foreground tracking-tight">{stat.value}</p>
                          <p className="text-sm text-muted-foreground font-medium mt-1">{stat.title}</p>
                          <p className="text-xs text-muted-foreground/70 mt-2">{stat.subValue}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerChildren>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* User Growth Chart */}
              <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    User Growth
                  </CardTitle>
                  <CardDescription>New mentees and mentors over the last 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats?.userGrowth || []}>
                        <defs>
                          <linearGradient id="colorMentees" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorMentors" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="mentees"
                          name="New Mentees"
                          stroke="#3b82f6"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorMentees)"
                        />
                        <Area
                          type="monotone"
                          dataKey="mentors"
                          name="New Mentors"
                          stroke="#10b981"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorMentors)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Trends Chart */}
              <Card className="border-border/50 bg-card/40 backdrop-blur-md overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Booking Trends
                  </CardTitle>
                  <CardDescription>Completed vs Cancelled sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats?.bookingTrends || []}>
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
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px', color: '#fff' }}
                          itemStyle={{ color: '#fff' }}
                          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        />
                        <Legend />
                        <Bar dataKey="completed" name="Completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="cancelled" name="Cancelled" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* Quick Actions & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Pending Approvals Alert */}
              {stats && stats.pendingMentors > 0 && (
                <SlideUp delay={0.2} className="lg:col-span-2">
                  <Card className="border-orange-500/20 bg-orange-500/5 backdrop-blur-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <CardHeader className="pb-2 relative z-10">
                      <CardTitle className="flex items-center gap-2 text-orange-500">
                        <AlertCircle className="h-5 w-5" />
                        Action Required
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <p className="text-muted-foreground">
                          You have <span className="font-bold text-foreground">{stats.pendingMentors}</span> mentor application{stats.pendingMentors !== 1 ? 's' : ''} waiting for review.
                        </p>
                        <Button asChild className="rounded-full bg-orange-500 hover:bg-orange-600 text-white border-0 shadow-lg shadow-orange-500/20">
                          <Link to="/admin/pending-mentors">
                            Review Applications
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </SlideUp>
              )}

              {/* Quick Links */}
              <Card className="border-border/50 bg-card/40 backdrop-blur-md lg:col-span-1">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="ghost" className="w-full justify-between rounded-xl hover:bg-accent h-auto py-3" asChild>
                    <Link to="/admin/bookings">
                      <span className="flex items-center">
                        <Clock className="mr-3 h-4 w-4 text-muted-foreground" />
                        All Bookings
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-between rounded-xl hover:bg-accent h-auto py-3" asChild>
                    <Link to="/admin/feedback">
                      <span className="flex items-center">
                        <TrendingUp className="mr-3 h-4 w-4 text-muted-foreground" />
                        Feedback
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>

            </div>
          </FadeIn>
        </div>
      </div>
    </DashboardLayout>
  );
}
