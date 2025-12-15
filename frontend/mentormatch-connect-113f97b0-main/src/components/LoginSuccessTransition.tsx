import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';

interface LoginSuccessTransitionProps {
    userName: string;
    role: 'Mentee' | 'Mentor' | 'Admin';
    onComplete: () => void;
}

const roleColors = {
    Mentee: {
        primary: '#06b6d4', // cyan
        secondary: '#3b82f6', // blue
        gradient: 'from-cyan-500 to-blue-500',
    },
    Mentor: {
        primary: '#8b5cf6', // violet
        secondary: '#6366f1', // indigo
        gradient: 'from-violet-500 to-indigo-500',
    },
    Admin: {
        primary: '#f59e0b', // amber
        secondary: '#eab308', // yellow
        gradient: 'from-amber-500 to-yellow-500',
    },
};

export function LoginSuccessTransition({ userName, role, onComplete }: LoginSuccessTransitionProps) {
    const colors = roleColors[role];
    const particles = Array.from({ length: 30 });

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Particle Burst */}
            <div className="absolute inset-0 overflow-hidden">
                {particles.map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-2 h-2 rounded-full"
                        style={{
                            background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
                            left: '50%',
                            top: '50%',
                        }}
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{
                            x: (Math.random() - 0.5) * 800,
                            y: (Math.random() - 0.5) * 800,
                            scale: [0, 1, 0],
                            opacity: [1, 1, 0],
                        }}
                        transition={{
                            duration: 1.5,
                            delay: i * 0.02,
                            ease: 'easeOut',
                        }}
                    />
                ))}
            </div>

            {/* Success Message */}
            <motion.div
                className="relative z-10 text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
            >
                {/* Success Icon */}
                <motion.div
                    className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br ${colors.gradient} mb-6`}
                    initial={{ rotate: 0, scale: 0 }}
                    animate={{ rotate: 360, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.6, ease: 'backOut' }}
                >
                    <Check className="w-12 h-12 text-white" strokeWidth={3} />
                </motion.div>

                {/* Welcome Message */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                >
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                        <Sparkles className={`w-6 h-6 text-${role === 'Mentee' ? 'cyan' : role === 'Mentor' ? 'violet' : 'amber'}-400`} />
                        Welcome back!
                        <Sparkles className={`w-6 h-6 text-${role === 'Mentee' ? 'cyan' : role === 'Mentor' ? 'violet' : 'amber'}-400`} />
                    </h2>
                    <p className={`text-xl bg-gradient-to-r ${colors.gradient} bg-clip-text text-transparent font-semibold`}>
                        {userName}
                    </p>
                </motion.div>

                {/* Loading Indicator */}
                <motion.div
                    className="mt-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <div className="flex gap-2 justify-center">
                        {[0, 1, 2].map((i) => (
                            <motion.div
                                key={i}
                                className={`w-2 h-2 rounded-full bg-gradient-to-r ${colors.gradient}`}
                                animate={{
                                    scale: [1, 1.5, 1],
                                    opacity: [0.5, 1, 0.5],
                                }}
                                transition={{
                                    duration: 1,
                                    repeat: Infinity,
                                    delay: i * 0.2,
                                }}
                            />
                        ))}
                    </div>
                </motion.div>
            </motion.div>

            {/* Auto-complete after animation */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0 }}
                transition={{ delay: 1.8 }}
                onAnimationComplete={onComplete}
            />
        </motion.div>
    );
}
