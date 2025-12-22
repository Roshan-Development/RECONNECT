import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Header() {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);

    const getDashboardLink = () => {
        if (!user) return '/dashboard';
        if (user.role === 'Admin') return '/admin/dashboard';
        if (user.role === 'Mentor') return '/mentor/dashboard';
        return '/mentee/dashboard';
    };

    const NavLinks = ({ mobile = false }) => (
        <>
            {user ? (
                <Button asChild className={`font-medium !text-white dark:!text-black ${mobile ? 'w-full' : 'px-6 text-sm'}`}>
                    <Link to={getDashboardLink()} onClick={() => mobile && setOpen(false)}>Dashboard</Link>
                </Button>
            ) : (
                <>
                    <Button variant="ghost" asChild className={`font-medium ${mobile ? 'w-full justify-start' : 'text-sm'}`}>
                        <Link to="/about-us" onClick={() => mobile && setOpen(false)}>About Us</Link>
                    </Button>
                    <Button variant="ghost" asChild className={`font-medium ${mobile ? 'w-full justify-start' : 'text-sm'}`}>
                        <Link to="/login" onClick={() => mobile && setOpen(false)}>Login</Link>
                    </Button>
                    <Button asChild className={`font-medium ${mobile ? 'w-full' : 'px-6 text-sm'}`}>
                        <Link to="/signup/mentee" onClick={() => mobile && setOpen(false)}>Get Started</Link>
                    </Button>
                </>
            )}
        </>
    );

    return (
        <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                <Link to="/" className="text-xl font-bold tracking-tight">
                    Reconnect
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex gap-4">
                    <NavLinks />
                </div>

                {/* Mobile Navigation */}
                <div className="md:hidden">
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="-mr-2">
                                <Menu className="h-6 w-6" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[80%] sm:w-[300px] pt-10">
                            <div className="flex flex-col gap-4 mt-6">
                                <NavLinks mobile />
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
