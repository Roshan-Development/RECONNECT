import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { api } from '@/lib/api';
import { Booking, PlatformStats } from '@/types';
import {
  CheckCircle,
  Clock,
  Shield,
  Users,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { FadeIn, SlideUp, StaggerChildren, StaggerItem } from '@/components/ui/motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { format, subDays, isSameDay } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, bookingsData] = await Promise.all([
          api.get<PlatformStats>('/admin/users'),
          api.get<Booking[]>('/admin/bookings')
        ]);
        setStats(statsData);
        setBookings(bookingsData);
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

  // Process data for charts
  const processBookingTrends = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'MMM dd'),
        fullDate: date,
        count: 0
      };
    });

    bookings.forEach(booking => {
      const bookingDate = new Date(booking.createdAt);
      const dayStat = last7Days.find(day => isSameDay(day.fullDate, bookingDate));
      if (dayStat) {
        dayStat.count++;
      }
    });

    return last7Days;
  };

  const processBookingStatus = () => {
    const statusCounts = {
      Completed: 0,
      Upcoming: 0,
      Cancelled: 0
    };

    bookings.forEach(booking => {
      if (booking.status === 'Completed') statusCounts.Completed++;
      else if (booking.status === 'Upcoming') statusCounts.Upcoming++;
      else if (booking.status === 'Cancelled') statusCounts.Cancelled++;
    });

    return [
      { name: 'Completed', value: statusCounts.Completed, color: '#22c55e' }, // green-500
      { name: 'Upcoming', value: statusCounts.Upcoming, color: '#3b82f6' }, // blue-500
      { name: 'Cancelled', value: statusCounts.Cancelled, color: '#ef4444' }  // red-500
    ];
  };

  const trendData = processBookingTrends();
  const statusData = processBookingStatus();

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
      <FadeIn className="space-y-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
            <p className="text-muted-foreground">Monitor platform health and manage requests.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/admin/users">
                <Users className="mr-2 h-4 w-4" />
                Manage Users
              </Link>
            </Button>
            <Button asChild className="rounded-full shadow-lg shadow-primary/20">
              <Link to="/admin/pending-mentors">
                <Clock className="mr-2 h-4 w-4" />
                Pending Approvals
              </Link>
            </Button>
          </div>
        </div>

        <StaggerChildren className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" staggerDelay={0.1}>
          <StaggerItem>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Mentees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalMentees}</div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
                  Active learners
                </p>
              </CardContent>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Mentors</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalMentors}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.activeMentors} active, {stats?.pendingMentors} pending
                </p>
              </CardContent>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalBookings}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  All time sessions
                </p>
              </CardContent>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.totalBookings ? Math.round((stats.completedBookings / stats.totalBookings) * 100) : 0}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.completedBookings} completed sessions
                </p>
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerChildren>

        {/* Analytics Section */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Trend Chart */}
          <Card className="col-span-4 lg:col-span-4">
            <CardHeader>
              <CardTitle>Booking Trends</CardTitle>
              <CardDescription>
                Number of new bookings over the last 7 days.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#8884d8"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorCount)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card className="col-span-3 lg:col-span-3">
            <CardHeader>
              <CardTitle>Session Status</CardTitle>
              <CardDescription>
                Distribution of booking statuses.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Platform Health</CardTitle>
              <CardDescription>
                Key performance indicators and system status.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Mentor Approval Rate</span>
                  <span className="font-medium">
                    {stats?.totalMentors ? Math.round((stats.activeMentors / stats.totalMentors) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: `${stats?.totalMentors ? (stats.activeMentors / stats.totalMentors) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Session Completion Rate</span>
                  <span className="font-medium">
                    {stats?.totalBookings ? Math.round((stats.completedBookings / stats.totalBookings) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all duration-500 ease-out"
                    style={{ width: `${stats?.totalBookings ? (stats.completedBookings / stats.totalBookings) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-xl bg-secondary/50 p-4 border border-border/50">
                  <div className="text-sm font-medium text-muted-foreground mb-2">System Status</div>
                  <div className="flex items-center text-green-500 font-medium">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Operational
                  </div>
                </div>
                <div className="rounded-xl bg-secondary/50 p-4 border border-border/50">
                  <div className="text-sm font-medium text-muted-foreground mb-2">Last Backup</div>
                  <div className="flex items-center text-muted-foreground">
                    <Clock className="mr-2 h-4 w-4" />
                    2 hours ago
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="col-span-3 space-y-4">
            {stats && stats.pendingMentors > 0 && (
              <SlideUp delay={0.2}>
                <Card className="border-orange-500/20 bg-orange-500/5 backdrop-blur-xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-orange-500">
                      <AlertCircle className="h-5 w-5" />
                      Action Required
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      You have <span className="font-bold text-foreground">{stats.pendingMentors}</span> mentor application{stats.pendingMentors !== 1 ? 's' : ''} waiting for review.
                    </p>
                    <Button asChild className="w-full rounded-full bg-orange-500 hover:bg-orange-600 text-white border-0">
                      <Link to="/admin/pending-mentors">
                        Review Applications
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </SlideUp>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="ghost" className="w-full justify-between rounded-xl hover:bg-accent h-auto py-4" asChild>
                  <Link to="/admin/bookings">
                    <span className="flex items-center">
                      <Clock className="mr-3 h-4 w-4 text-muted-foreground" />
                      View All Bookings
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </Button>
                <Button variant="ghost" className="w-full justify-between rounded-xl hover:bg-accent h-auto py-4" asChild>
                  <Link to="/admin/feedback">
                    <span className="flex items-center">
                      <TrendingUp className="mr-3 h-4 w-4 text-muted-foreground" />
                      View Feedback
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </FadeIn>
    </DashboardLayout>
  );
}
