import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import {
    LayoutDashboard,
    Search,
    Bell,
    User,
    Brain,
    Calendar,
    CheckSquare,
    Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface NavItem {
    href: string;
    label: string;
    icon: React.ElementType;
}

export function MobileBottomNav() {
    const { user } = useAuth();
    const { unreadCount } = useNotifications();
    const location = useLocation();

    const menteeNavItems: NavItem[] = [
        { href: '/mentee/dashboard', label: 'Home', icon: LayoutDashboard },
        { href: '/mentee/mentors', label: 'Explore', icon: Search },
        { href: '/mentee/ai-mentor', label: 'AI', icon: Brain },
        { href: '/mentee/notifications', label: 'Alerts', icon: Bell },
        { href: '/mentee/profile', label: 'Profile', icon: User },
    ];

    const mentorNavItems: NavItem[] = [
        { href: '/mentor/dashboard', label: 'Home', icon: LayoutDashboard },
        { href: '/mentor/sessions', label: 'Sessions', icon: Calendar },
        { href: '/mentor/availability', label: 'Schedule', icon: CheckSquare },
        { href: '/mentor/notifications', label: 'Alerts', icon: Bell },
        { href: '/mentor/profile', label: 'Profile', icon: User },
    ];

    const adminNavItems: NavItem[] = [
        { href: '/admin/dashboard', label: 'Home', icon: LayoutDashboard },
        { href: '/admin/users', label: 'Users', icon: Users },
        { href: '/admin/pending-mentors', label: 'Pending', icon: User },
        { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
    ];

    const navItems = user?.role === 'Mentee'
        ? menteeNavItems
        : user?.role === 'Mentor'
            ? mentorNavItems
            : adminNavItems;

    const isActive = (href: string) => location.pathname === href;

    return (
        <nav className="mobile-bottom-nav lg:hidden">
            {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const isNotifications = item.label === 'Alerts';

                return (
                    <Link
                        key={item.href}
                        to={item.href}
                        className={cn(
                            "mobile-bottom-nav-item",
                            active && "active"
                        )}
                    >
                        <div className="relative">
                            <motion.div
                                whileTap={{ scale: 0.9 }}
                                transition={{ duration: 0.1 }}
                            >
                                <Icon className={cn(
                                    "icon",
                                    active ? "text-primary" : "text-muted-foreground"
                                )} />
                            </motion.div>

                            {/* Notification badge */}
                            {isNotifications && unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}

                            {/* Active indicator dot */}
                            {active && (
                                <motion.div
                                    layoutId="activeIndicator"
                                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary"
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}
                        </div>
                        <span className={cn(
                            "label",
                            active ? "text-primary font-semibold" : "text-muted-foreground"
                        )}>
                            {item.label}
                        </span>
                    </Link>
                );
            })}
        </nav>
    );
}

export default MobileBottomNav;
