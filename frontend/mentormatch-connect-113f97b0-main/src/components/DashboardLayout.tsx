import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { MobileBackButton } from '@/components/ui/MobileBackButton';
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  CheckSquare,
  Search,
  Sparkles,
  Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ModeToggle } from '@/components/mode-toggle';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Check if we're on a sub-page (not the main dashboard)
  const isSubPage = () => {
    const dashboardPaths = ['/mentee/dashboard', '/mentor/dashboard', '/admin/dashboard'];
    return !dashboardPaths.includes(location.pathname);
  };

  // Get current page title for mobile header
  const getPageTitle = () => {
    const path = location.pathname;
    const titles: Record<string, string> = {
      '/mentee/dashboard': 'Dashboard',
      '/mentee/recommendations': 'Recommended For You',
      '/mentee/mentors': 'Find Mentors',
      '/mentee/sessions': 'My Sessions',
      '/mentee/ai-mentor': 'AI Mentor',
      '/mentee/feedback-received': 'Feedback',
      '/mentee/notifications': 'Notifications',
      '/mentee/profile': 'Profile',
      '/mentor/dashboard': 'Dashboard',
      '/mentor/sessions': 'Sessions',
      '/mentor/availability': 'Availability',
      '/mentor/notifications': 'Notifications',
      '/mentor/profile': 'Profile',
      '/admin/dashboard': 'Admin Dashboard',
      '/admin/users': 'Users',
      '/admin/pending-mentors': 'Pending Mentors',
      '/admin/bookings': 'Bookings',
      '/admin/feedback': 'Feedback',
    };
    return titles[path] || 'Dashboard';
  };

  const menteeLinks = [
    { href: '/mentee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/mentee/recommendations', label: 'Recommended For You', icon: Sparkles },
    { href: '/mentee/mentors', label: 'Find Mentors', icon: Search },
    { href: '/mentee/sessions', label: 'My Sessions', icon: Calendar },
    { href: '/mentee/ai-mentor', label: 'AI Mentor', icon: Brain },
    { href: '/mentee/feedback-received', label: 'Feedback Received', icon: MessageSquare },
    { href: '/mentee/notifications', label: 'Notifications', icon: Bell },
    { href: '/mentee/profile', label: 'Profile', icon: User },
  ];

  const mentorLinks = [
    { href: '/mentor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/mentor/sessions', label: 'Sessions', icon: Calendar },
    { href: '/mentor/availability', label: 'Availability', icon: CheckSquare },
    { href: '/mentor/notifications', label: 'Notifications', icon: Bell },
    { href: '/mentor/profile', label: 'Profile', icon: User },
  ];

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/pending-mentors', label: 'Pending Mentors', icon: User },
    { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
    { href: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
  ];

  const links = user?.role === 'Mentee' ? menteeLinks : user?.role === 'Mentor' ? mentorLinks : adminLinks;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Mobile Header */}
      <header className="mobile-header lg:hidden">
        <div className="flex items-center gap-2">
          {isSubPage() ? (
            <MobileBackButton variant="minimal" />
          ) : (
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">R</span>
            </div>
          )}
          <span className="font-semibold text-base truncate max-w-[180px]">
            {isSubPage() ? getPageTitle() : 'Reconnect'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ModeToggle />
          {/* Mobile Logout Button */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 right-0 z-50 w-72 bg-background border-l border-border lg:hidden"
            >
              <div className="flex h-full flex-col">
                {/* Sidebar Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <span className="font-semibold">Menu</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                  {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        to={link.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all active:scale-95",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                        onClick={() => setIsSidebarOpen(false)}
                      >
                        <div className="relative">
                          <Icon className="h-5 w-5" />
                          {link.label === 'Notifications' && unreadCount > 0 && (
                            <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                              {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                          )}
                        </div>
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* User Section */}
                <div className="p-4 border-t border-border">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">{user?.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 border-r border-border/40 bg-sidebar-background/80 backdrop-blur-xl">
          <div className="flex h-full flex-col">
            <div className="flex h-20 items-center px-8">
              <Link to="/" className="flex items-center gap-3 font-semibold">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                  <span className="text-primary-foreground font-bold text-xl">R</span>
                </div>
                <span className="text-xl tracking-tight">Reconnect</span>
              </Link>
            </div>

            <div className="px-4 py-2">
              <div className="mb-4 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                Menu
              </div>
              <nav className="space-y-1">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      to={link.href}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <div className="relative">
                        <Icon className={cn("h-5 w-5 transition-colors", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                        {link.label === 'Notifications' && unreadCount > 0 && (
                          <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </div>
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-auto p-4">
              <div className="rounded-2xl bg-secondary/50 p-4 border border-border/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="truncate text-sm font-medium">{user?.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <ModeToggle />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 justify-start gap-2 rounded-lg hover:bg-background hover:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-background/50">
          <div className="container mx-auto max-w-7xl p-4 lg:p-10 pb-mobile-nav lg:pb-10">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
