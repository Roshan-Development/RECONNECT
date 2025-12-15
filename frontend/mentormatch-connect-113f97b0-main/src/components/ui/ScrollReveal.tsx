import { motion, useInView, Variant } from 'framer-motion';
import { useRef, ReactNode } from 'react';

type RevealType = 'fade' | 'slide' | 'scale' | 'rotate' | 'flip3D' | 'blur';
type Direction = 'up' | 'down' | 'left' | 'right';

interface ScrollRevealProps {
    children: ReactNode;
    type?: RevealType;
    direction?: Direction;
    delay?: number;
    duration?: number;
    className?: string;
    once?: boolean;
    threshold?: number;
}

export function ScrollReveal({
    children,
    type = 'fade',
    direction = 'up',
    delay = 0,
    duration = 0.6,
    className,
    once = true,
    threshold = 0.1,
}: ScrollRevealProps) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once, amount: threshold });

    const getVariants = (): { hidden: Variant; visible: Variant } => {
        const directionMap = {
            up: { y: 40 },
            down: { y: -40 },
            left: { x: 40 },
            right: { x: -40 },
        };

        switch (type) {
            case 'fade':
                return {
                    hidden: { opacity: 0 },
                    visible: { opacity: 1 },
                };

            case 'slide':
                return {
                    hidden: { opacity: 0, ...directionMap[direction] },
                    visible: { opacity: 1, x: 0, y: 0 },
                };

            case 'scale':
                return {
                    hidden: { opacity: 0, scale: 0.8 },
                    visible: { opacity: 1, scale: 1 },
                };

            case 'rotate':
                return {
                    hidden: { opacity: 0, rotateY: -25, scale: 0.9 },
                    visible: { opacity: 1, rotateY: 0, scale: 1 },
                };

            case 'flip3D':
                return {
                    hidden: { opacity: 0, rotateX: -90, transformPerspective: 1000 },
                    visible: { opacity: 1, rotateX: 0, transformPerspective: 1000 },
                };

            case 'blur':
                return {
                    hidden: { opacity: 0, filter: 'blur(10px)' },
                    visible: { opacity: 1, filter: 'blur(0px)' },
                };

            default:
                return {
                    hidden: { opacity: 0 },
                    visible: { opacity: 1 },
                };
        }
    };

    return (
        <motion.div
            ref={ref}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={getVariants()}
            transition={{
                duration,
                delay,
                ease: [0.22, 1, 0.36, 1], // Custom easing for premium feel
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
