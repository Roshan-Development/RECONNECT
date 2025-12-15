import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { UserRole } from '@/types';
import { Sparkles, Zap, ShieldCheck } from 'lucide-react';

interface WelcomeAnimationProps {
    role: UserRole;
    name: string;
    onComplete: () => void;
}

export function WelcomeAnimation({ role, name, onComplete }: WelcomeAnimationProps) {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const timer1 = setTimeout(() => setStep(1), 500);
        const timer2 = setTimeout(() => setStep(2), 2500);
        const timer3 = setTimeout(() => onComplete(), 3500);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
            clearTimeout(timer3);
        };
    }, [onComplete]);

    const getRoleConfig = (role: UserRole) => {
        switch (role) {
            case 'Mentor':
                return {
                    icon: Zap,
                    color: 'text-emerald-400',
                    bgGradient: 'from-emerald-900/40 via-black to-black',
                    accentColor: '#34d399',
                    message: 'Inspire the Next Generation',
                };
            case 'Mentee':
                return {
                    icon: Sparkles,
                    color: 'text-blue-400',
                    bgGradient: 'from-blue-900/40 via-black to-black',
                    accentColor: '#60a5fa',
                    message: 'Your Journey Continues',
                };
            case 'Admin':
                return {
                    icon: ShieldCheck,
                    color: 'text-purple-400',
                    bgGradient: 'from-purple-900/40 via-black to-black',
                    accentColor: '#c084fc',
                    message: 'System Control Active',
                };
            default:
                return {
                    icon: Sparkles,
                    color: 'text-white',
                    bgGradient: 'from-gray-900 via-black to-black',
                    accentColor: '#ffffff',
                    message: 'Welcome Back',
                };
        }
    };

    const config = getRoleConfig(role);
    const Icon = config.icon;

    return (
        <motion.div
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-gradient-to-br ${config.bgGradient}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
        >
            {/* Background Particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute rounded-full bg-white/10"
                        initial={{
                            x: Math.random() * window.innerWidth,
                            y: Math.random() * window.innerHeight,
                            scale: Math.random() * 0.5 + 0.5,
                        }}
                        animate={{
                            y: [null, Math.random() * -100],
                            opacity: [0, 0.5, 0],
                        }}
                        transition={{
                            duration: Math.random() * 2 + 2,
                            repeat: Infinity,
                            ease: 'linear',
                            delay: Math.random() * 2,
                        }}
                        style={{
                            width: Math.random() * 4 + 2 + 'px',
                            height: Math.random() * 4 + 2 + 'px',
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 text-center">
                <AnimatePresence mode="wait">
                    {step >= 0 && (
                        <motion.div
                            initial={{ scale: 0, rotate: -180, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{
                                type: 'spring',
                                stiffness: 200,
                                damping: 20,
                                duration: 0.8,
                            }}
                            className="mb-8 inline-block"
                        >
                            <div
                                className={`p-6 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl`}
                                style={{ boxShadow: `0 0 50px -12px ${config.accentColor}` }}
                            >
                                <Icon className={`w-16 h-16 ${config.color}`} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="space-y-4 overflow-hidden">
                    {step >= 1 && (
                        <motion.h1
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="text-4xl md:text-6xl font-bold text-white tracking-tight"
                        >
                            Welcome back,{' '}
                            <span className={`text-transparent bg-clip-text bg-gradient-to-r ${config.color.replace('text-', 'from-')} to-white`}>
                                {name.split(' ')[0]}
                            </span>
                        </motion.h1>
                    )}

                    {step >= 1 && (
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="text-lg md:text-xl text-white/60 font-light tracking-wide uppercase"
                        >
                            {config.message}
                        </motion.p>
                    )}
                </div>

                {/* Loading Line */}
                {step >= 1 && (
                    <motion.div
                        className="mt-12 h-0.5 bg-white/10 w-64 mx-auto rounded-full overflow-hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <motion.div
                            className={`h-full ${config.color.replace('text-', 'bg-')}`}
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 2, ease: "easeInOut" }}
                        />
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
