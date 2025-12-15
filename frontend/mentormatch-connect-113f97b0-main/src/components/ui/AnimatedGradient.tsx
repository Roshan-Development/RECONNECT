import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedGradientProps {
    children: ReactNode;
    className?: string;
    speed?: number;
}

export function AnimatedGradient({ children, className, speed = 8 }: AnimatedGradientProps) {
    return (
        <div className={`relative ${className}`}>
            <motion.div
                className="absolute inset-0 opacity-50"
                style={{
                    background: 'linear-gradient(-45deg, #8b5cf6, #6366f1, #ec4899, #f59e0b)',
                    backgroundSize: '400% 400%',
                }}
                animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                    duration: speed,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />
            <div className="relative">{children}</div>
        </div>
    );
}

interface GradientTextProps {
    children: ReactNode;
    className?: string;
}

export function GradientText({ children, className }: GradientTextProps) {
    return (
        <motion.span
            className={`bg-clip-text text-transparent bg-gradient-to-r ${className}`}
            style={{
                backgroundSize: '200% auto',
            }}
            animate={{
                backgroundPosition: ['0% center', '200% center'],
            }}
            transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
            }}
        >
            {children}
        </motion.span>
    );
}
