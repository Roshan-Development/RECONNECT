import { motion, AnimatePresence, HTMLMotionProps } from 'framer-motion';
import React from 'react';

interface MotionProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    delay?: number;
    duration?: number;
}

export const FadeIn = ({ children, delay = 0, duration = 0.25, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={{ duration, delay, ease: "easeOut" }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const SlideUp = ({ children, delay = 0, duration = 0.3, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }} // Apple-style ease
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const ScaleIn = ({ children, delay = 0, duration = 0.25, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const StaggerChildren = ({ children, delay = 0, staggerDelay = 0.1, className, ...props }: MotionProps & { staggerDelay?: number }) => (
    <motion.div
        initial="hidden"
        animate={props.whileInView ? undefined : "visible"}
        exit="hidden"
        variants={{
            visible: { transition: { staggerChildren: staggerDelay, delayChildren: delay } },
            hidden: {},
        }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const StaggerItem = ({ children, className, ...props }: HTMLMotionProps<"div">) => (
    <motion.div
        variants={{
            hidden: { opacity: 0, y: 10 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
        }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const RotateIn = ({ children, delay = 0, duration = 0.4, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, rotateY: -15, scale: 0.95 }}
        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
        exit={{ opacity: 0, rotateY: 15, scale: 0.95, transition: { duration: 0.2 } }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1000 }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const FlipIn = ({ children, delay = 0, duration = 0.4, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, rotateX: -45, transformPerspective: 1000 }}
        animate={{ opacity: 1, rotateX: 0, transformPerspective: 1000 }}
        exit={{ opacity: 0, rotateX: 45, transformPerspective: 1000, transition: { duration: 0.2 } }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const BlurIn = ({ children, delay = 0, duration = 0.4, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, filter: 'blur(8px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.2 } }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const BounceIn = ({ children, delay = 0, duration = 0.4, className, ...props }: MotionProps) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.3, transition: { duration: 0.2 } }}
        transition={{
            duration,
            delay,
            type: 'spring',
            stiffness: 300,
            damping: 20,
        }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

export const SlideIn = SlideUp;
