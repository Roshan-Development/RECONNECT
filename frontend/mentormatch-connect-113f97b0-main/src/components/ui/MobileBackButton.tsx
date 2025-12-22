import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MobileBackButtonProps {
    className?: string;
    fallbackPath?: string;
    label?: string;
    variant?: 'default' | 'ghost' | 'minimal';
}

/**
 * MobileBackButton - A reusable back navigation component for mobile views.
 * Appears only on mobile screens (below lg breakpoint) and provides in-app navigation
 * since device back buttons don't work reliably in WebView/PWA contexts.
 */
export function MobileBackButton({
    className,
    fallbackPath = '/',
    label,
    variant = 'ghost'
}: MobileBackButtonProps) {
    const navigate = useNavigate();
    const location = useLocation();

    const handleBack = () => {
        // Check if there's history to go back to
        if (window.history.length > 2) {
            navigate(-1);
        } else {
            // Fallback to specified path or determine based on current route
            const path = location.pathname;

            // Smart fallback based on current route
            if (path.startsWith('/mentee/')) {
                navigate('/mentee/dashboard');
            } else if (path.startsWith('/mentor/')) {
                navigate('/mentor/dashboard');
            } else if (path.startsWith('/admin/')) {
                navigate('/admin/dashboard');
            } else {
                navigate(fallbackPath);
            }
        }
    };

    const buttonStyles = {
        default: "bg-secondary/80 hover:bg-secondary text-foreground shadow-sm",
        ghost: "hover:bg-secondary/50",
        minimal: "p-0 h-auto hover:bg-transparent"
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className={cn(
                "lg:hidden flex items-center gap-1 rounded-full transition-all duration-200 active:scale-95",
                buttonStyles[variant],
                className
            )}
            aria-label="Go back"
        >
            <ChevronLeft className="h-5 w-5" />
            {label && <span className="text-sm font-medium">{label}</span>}
        </Button>
    );
}

/**
 * MobilePageHeader - A complete mobile header with back button and title.
 * Use this at the top of pages that need mobile navigation.
 */
interface MobilePageHeaderProps {
    title: string;
    subtitle?: string;
    rightAction?: React.ReactNode;
    showBackButton?: boolean;
    className?: string;
}

export function MobilePageHeader({
    title,
    subtitle,
    rightAction,
    showBackButton = true,
    className
}: MobilePageHeaderProps) {
    return (
        <div className={cn(
            "lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-background/95 backdrop-blur-lg border-b border-border/50",
            className
        )}>
            <div className="flex items-center gap-3">
                {showBackButton && <MobileBackButton variant="minimal" />}
                <div className="flex flex-col">
                    <h1 className="text-lg font-semibold text-foreground leading-tight">{title}</h1>
                    {subtitle && (
                        <p className="text-xs text-muted-foreground">{subtitle}</p>
                    )}
                </div>
            </div>
            {rightAction && (
                <div className="flex items-center gap-2">
                    {rightAction}
                </div>
            )}
        </div>
    );
}

export default MobileBackButton;
