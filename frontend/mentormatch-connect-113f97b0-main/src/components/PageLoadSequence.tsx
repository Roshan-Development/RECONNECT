import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface PageLoadSequenceProps {
    children: ReactNode;
}

// Apple-style easing
const smoothEase = [0.25, 0.46, 0.45, 0.94] as const;
const dramaticEase = [0.16, 1, 0.3, 1] as const;

export function PageLoadSequence({ children }: PageLoadSequenceProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: 0.8,
                ease: smoothEase,
            }}
        >
            {children}
        </motion.div>
    );
}

// Individual element wrappers for staggered entrance
export function HeroTitle({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 30,
                filter: 'blur(10px)',
            }}
            animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
            }}
            transition={{
                duration: 1,
                delay: 0.3,
                ease: dramaticEase,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function HeroSubtitle({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 20,
                filter: 'blur(8px)',
            }}
            animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
            }}
            transition={{
                duration: 0.8,
                delay: 0.6,
                ease: dramaticEase,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function HeroButtons({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{
                opacity: 0,
                y: 20,
                scale: 0.9,
            }}
            animate={{
                opacity: 1,
                y: 0,
                scale: 1,
            }}
            transition={{
                duration: 0.6,
                delay: 0.9,
                ease: smoothEase,
                type: 'spring',
                stiffness: 200,
                damping: 20,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
