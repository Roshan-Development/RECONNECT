import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
    const { user } = useAuth();

    const getDashboardLink = () => {
        if (!user) return '/dashboard';
        if (user.role === 'Admin') return '/admin/dashboard';
        if (user.role === 'Mentor') return '/mentor/dashboard';
        return '/mentee/dashboard';
    };

    return (
        <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-6">
                <Link to="/" className="text-xl font-bold tracking-tight">
                    Reconnect
                </Link>
                <div className="flex gap-4">
                    {user ? (
                        <Button asChild className="px-6 text-sm font-medium !text-white dark:!text-black">
                            <Link to={getDashboardLink()}>Dashboard</Link>
                        </Button>
                    ) : (
                        <>
                            <Button variant="ghost" asChild className="text-sm font-medium">
                                <Link to="/about-us">About Us</Link>
                            </Button>
                            <Button variant="ghost" asChild className="text-sm font-medium">
                                <Link to="/login">Login</Link>
                            </Button>
                            <Button asChild className="px-6 text-sm font-medium">
                                <Link to="/signup/mentee">Get Started</Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
