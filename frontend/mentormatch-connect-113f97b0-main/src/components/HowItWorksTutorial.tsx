import { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, PlayCircle, Users, Search, Calendar, MessageSquare, Star, TrendingUp, CheckCircle, Clock, DollarSign, BookOpen, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MagneticElement } from '@/components/ui/MagneticElement';
import { Link } from 'react-router-dom';

interface TutorialStep {
    title: string;
    description: string;
    details: string;
    icon: React.ElementType;
    color: string;
}

interface TutorialPath {
    role: 'mentee' | 'mentor';
    title: string;
    subtitle: string;
    steps: TutorialStep[];
}

const tutorialPaths: TutorialPath[] = [
    {
        role: 'mentee',
        title: 'Start Your Learning Journey',
        subtitle: 'Learn from the best in just 6 simple steps',
        steps: [
            {
                title: 'Browse Mentors',
                description: 'Explore our curated list of expert mentors',
                details: 'Use filters to search by expertise, company, experience level, and more. Find the perfect mentor who matches your learning goals.',
                icon: Search,
                color: 'from-cyan-500 to-blue-500',
            },
            {
                title: 'View Profiles',
                description: 'Check qualifications, reviews, and availability',
                details: 'Read detailed profiles, see credentials, check ratings from other mentees, and review available time slots.',
                icon: Users,
                color: 'from-blue-500 to-indigo-500',
            },
            {
                title: 'Book a Session',
                description: 'Choose a time slot and make secure payment',
                details: 'Select a convenient time from the mentor\'s calendar. Make a secure payment through our platform. Get instant confirmation.',
                icon: Calendar,
                color: 'from-indigo-500 to-purple-500',
            },
            {
                title: 'Join Your Session',
                description: 'Connect with your mentor at the scheduled time',
                details: 'Receive a reminder before your session. Join the video call directly from your dashboard. Have a productive 1-on-1 conversation.',
                icon: MessageSquare,
                color: 'from-purple-500 to-pink-500',
            },
            {
                title: 'Give Feedback',
                description: 'Rate your experience and help the community',
                details: 'After each session, share your feedback. Rate your mentor and write a review. Help others make informed decisions.',
                icon: Star,
                color: 'from-pink-500 to-rose-500',
            },
            {
                title: 'Track Your Progress',
                description: 'Monitor your growth and session history',
                details: 'View all your past sessions, track skills learned, and see your progress over time. Download session notes and resources.',
                icon: TrendingUp,
                color: 'from-rose-500 to-orange-500',
            },
        ],
    },
    {
        role: 'mentor',
        title: 'Share Your Expertise',
        subtitle: 'Start mentoring and earn in 6 simple steps',
        steps: [
            {
                title: 'Apply to Mentor',
                description: 'Submit your profile with expertise details',
                details: 'Fill out a simple application form. Share your background, expertise, and what you can teach. Upload credentials and certifications.',
                icon: BookOpen,
                color: 'from-violet-500 to-purple-500',
            },
            {
                title: 'Get Verified',
                description: 'Our team reviews and approves your profile',
                details: 'We verify your credentials and expertise. This ensures quality for all mentees. Usually takes 1-2 business days.',
                icon: CheckCircle,
                color: 'from-purple-500 to-indigo-500',
            },
            {
                title: 'Set Your Availability',
                description: 'Create time slots that work for you',
                details: 'Choose your available hours and days. Set your hourly rate. Update your calendar anytime. You have full control over your schedule.',
                icon: Clock,
                color: 'from-indigo-500 to-blue-500',
            },
            {
                title: 'Receive Bookings',
                description: 'Get notified when mentees book sessions',
                details: 'Receive instant notifications for new bookings. Review booking details and mentee information. Prepare for your sessions.',
                icon: Calendar,
                color: 'from-blue-500 to-cyan-500',
            },
            {
                title: 'Conduct Sessions',
                description: 'Share your knowledge and guide mentees',
                details: 'Join video calls at scheduled times. Share your screen, provide guidance, and answer questions. Make a real impact on someone\'s career.',
                icon: Users,
                color: 'from-cyan-500 to-teal-500',
            },
            {
                title: 'Earn & Grow',
                description: 'Get paid and build your reputation',
                details: 'Receive payments automatically after sessions. Build your reputation with positive reviews. Grow your mentee base and earn more.',
                icon: Award,
                color: 'from-teal-500 to-green-500',
            },
        ],
    },
];

// Animated particles for background
const FloatingParticles = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full"
                    initial={{
                        x: Math.random() * 100 + '%',
                        y: Math.random() * 100 + '%',
                        opacity: Math.random() * 0.5,
                    }}
                    animate={{
                        y: [null, Math.random() * -100 - 20 + '%'],
                        opacity: [null, 0],
                    }}
                    transition={{
                        duration: Math.random() * 3 + 2,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: Math.random() * 2,
                    }}
                />
            ))}
        </div>
    );
};

// 3D Card with tilt effect
interface TiltCardProps {
    children: React.ReactNode;
    onClick?: () => void;
    gradient: string;
}

const TiltCard = ({ children, onClick, gradient }: TiltCardProps) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    const springConfig = { stiffness: 300, damping: 20 };
    const rotateXSpring = useSpring(rotateX, springConfig);
    const rotateYSpring = useSpring(rotateY, springConfig);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        x.set(e.clientX - centerX);
        y.set(e.clientY - centerY);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
            style={{
                rotateX: rotateXSpring,
                rotateY: rotateYSpring,
                transformStyle: 'preserve-3d',
            }}
            whileHover={{ scale: 1.05, z: 50 }}
            whileTap={{ scale: 0.95 }}
            className={`relative cursor-pointer p-8 rounded-2xl bg-gradient-to-br ${gradient} border-2 border-opacity-20 hover:border-opacity-40 transition-all duration-300 group overflow-hidden`}
        >
            {/* Shine effect */}
            <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.6 }}
            />
            <div style={{ transform: 'translateZ(20px)' }}>{children}</div>
        </motion.div>
    );
};

interface HowItWorksTutorialProps {
    open: boolean;
    onClose: () => void;
}

export function HowItWorksTutorial({ open, onClose }: HowItWorksTutorialProps) {
    const [selectedRole, setSelectedRole] = useState<'mentee' | 'mentor' | null>(null);
    const [currentStep, setCurrentStep] = useState(0);
    const [direction, setDirection] = useState(0);

    const currentPath = tutorialPaths.find((p) => p.role === selectedRole);

    const handleNext = () => {
        if (currentPath && currentStep < currentPath.steps.length - 1) {
            setDirection(1);
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setDirection(-1);
            setCurrentStep(currentStep - 1);
        }
    };

    const handleClose = () => {
        setSelectedRole(null);
        setCurrentStep(0);
        onClose();
    };

    const handleRoleSelect = (role: 'mentee' | 'mentor') => {
        setSelectedRole(role);
        setCurrentStep(0);
    };

    const handleBack = () => {
        setSelectedRole(null);
        setCurrentStep(0);
    };

    // Swipe gesture support
    const handleDragEnd = (_e: unknown, { offset, velocity }: { offset: { x: number; y: number }; velocity: { x: number; y: number } }) => {
        const swipe = Math.abs(offset.x) * velocity.x;
        if (swipe < -10000) {
            handleNext();
        } else if (swipe > 10000) {
            handlePrevious();
        }
    };

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0,
            scale: 0.8,
            rotateY: direction > 0 ? 45 : -45,
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
            rotateY: 0,
        },
        exit: (direction: number) => ({
            x: direction > 0 ? -300 : 300,
            opacity: 0,
            scale: 0.8,
            rotateY: direction > 0 ? -45 : 45,
        }),
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-xl p-4"
                    onClick={handleClose}
                >
                    <FloatingParticles />

                    <motion.div
                        initial={{ scale: 0.5, opacity: 0, rotateX: -15 }}
                        animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                        exit={{ scale: 0.5, opacity: 0, rotateX: 15 }}
                        transition={{
                            type: 'spring',
                            duration: 0.7,
                            stiffness: 200,
                            damping: 25
                        }}
                        className="relative w-full max-w-3xl bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-border/20 rounded-3xl shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Animated gradient border */}
                        <div className="absolute inset-0 rounded-3xl p-[1px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-50 animate-[spin_3s_linear_infinite]" style={{ maskImage: 'linear-gradient(black, black) content-box, linear-gradient(black, black)', maskComposite: 'exclude' }} />

                        {/* Close Button */}
                        <motion.button
                            onClick={handleClose}
                            whileHover={{ scale: 1.1, rotate: 90 }}
                            whileTap={{ scale: 0.9 }}
                            className="absolute top-6 right-6 z-10 p-2 rounded-full bg-card/5 hover:bg-card/10 transition-colors backdrop-blur-sm border border-border/10"
                        >
                            <X className="h-5 w-5 text-foreground" />
                        </motion.button>

                        {/* Role Selection */}
                        {!selectedRole && (
                            <div className="p-12 text-center">
                                <motion.div
                                    initial={{ y: 30, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                                >
                                    <motion.div
                                        animate={{
                                            rotate: [0, 360],
                                            scale: [1, 1.1, 1]
                                        }}
                                        transition={{
                                            duration: 4,
                                            repeat: Infinity,
                                            ease: 'easeInOut'
                                        }}
                                    >
                                        <PlayCircle className="h-16 w-16 text-indigo-400 mx-auto mb-6 drop-shadow-[0_0_20px_rgba(99,102,241,0.5)]" />
                                    </motion.div>

                                    <motion.h2
                                        className="text-4xl font-bold text-foreground mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground via-indigo-200 to-foreground"
                                        animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                                        transition={{ duration: 3, repeat: Infinity }}
                                    >
                                        How It Works
                                    </motion.h2>

                                    <motion.p
                                        className="text-xl text-muted-foreground mb-12"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                    >
                                        Choose your path to get started
                                    </motion.p>
                                </motion.div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <motion.div
                                        initial={{ x: -50, opacity: 0, rotateY: -30 }}
                                        animate={{ x: 0, opacity: 1, rotateY: 0 }}
                                        transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
                                    >
                                        <TiltCard onClick={() => handleRoleSelect('mentee')} gradient="from-cyan-500/10 to-blue-500/10">
                                            <motion.div
                                                whileHover={{ y: -5 }}
                                                transition={{ type: 'spring', stiffness: 400 }}
                                            >
                                                <Users className="h-12 w-12 text-cyan-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                                                <h3 className="text-2xl font-bold text-foreground mb-2">I'm a Mentee</h3>
                                                <p className="text-muted-foreground">I want to learn from experts</p>
                                            </motion.div>
                                        </TiltCard>
                                    </motion.div>

                                    <motion.div
                                        initial={{ x: 50, opacity: 0, rotateY: 30 }}
                                        animate={{ x: 0, opacity: 1, rotateY: 0 }}
                                        transition={{ delay: 0.4, type: 'spring', stiffness: 100 }}
                                    >
                                        <TiltCard onClick={() => handleRoleSelect('mentor')} gradient="from-violet-500/10 to-indigo-500/10">
                                            <motion.div
                                                whileHover={{ y: -5 }}
                                                transition={{ type: 'spring', stiffness: 400 }}
                                            >
                                                <Award className="h-12 w-12 text-violet-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
                                                <h3 className="text-2xl font-bold text-foreground mb-2">I'm a Mentor</h3>
                                                <p className="text-muted-foreground">I want to share my expertise</p>
                                            </motion.div>
                                        </TiltCard>
                                    </motion.div>
                                </div>
                            </div>
                        )}

                        {/* Tutorial Steps */}
                        {selectedRole && currentPath && (
                            <div className="p-12">
                                {/* Header */}
                                <motion.div
                                    className="text-center mb-8"
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <motion.button
                                        onClick={handleBack}
                                        whileHover={{ scale: 1.1, x: -5 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="absolute top-6 left-6 p-2 rounded-full bg-card/5 hover:bg-card/10 transition-colors backdrop-blur-sm border border-border/10"
                                    >
                                        <ChevronLeft className="h-5 w-5 text-foreground" />
                                    </motion.button>

                                    <motion.h2
                                        className="text-3xl font-bold text-foreground mb-2"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        {currentPath.title}
                                    </motion.h2>
                                    <motion.p
                                        className="text-muted-foreground"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        {currentPath.subtitle}
                                    </motion.p>
                                </motion.div>

                                {/* Progress Dots with connecting line */}
                                <div className="relative flex justify-center gap-2 mb-8">
                                    {/* Connecting line */}
                                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-card/10" style={{ transform: 'translateY(-50%)' }} />
                                    <motion.div
                                        className={`absolute top-1/2 left-0 h-0.5 bg-gradient-to-r ${currentPath.steps[currentStep].color}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(currentStep / (currentPath.steps.length - 1)) * 100}%` }}
                                        transition={{ duration: 0.5, ease: 'easeInOut' }}
                                        style={{ transform: 'translateY(-50%)' }}
                                    />

                                    {currentPath.steps.map((_, index) => (
                                        <motion.button
                                            key={index}
                                            onClick={() => {
                                                setDirection(index > currentStep ? 1 : -1);
                                                setCurrentStep(index);
                                            }}
                                            className="relative z-10"
                                            whileHover={{ scale: 1.2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <motion.div
                                                className={`rounded-full transition-all duration-300 ${index === currentStep
                                                    ? 'w-3 h-3 bg-gradient-to-r shadow-lg'
                                                    : index < currentStep
                                                        ? 'w-2.5 h-2.5 bg-gradient-to-r'
                                                        : 'w-2.5 h-2.5 bg-card/20'
                                                    } ${currentPath.steps[index].color}`}
                                                animate={index === currentStep ? {
                                                    scale: [1, 1.3, 1],
                                                    boxShadow: [
                                                        '0 0 0px rgba(99,102,241,0)',
                                                        '0 0 20px rgba(99,102,241,0.8)',
                                                        '0 0 0px rgba(99,102,241,0)'
                                                    ]
                                                } : {}}
                                                transition={{
                                                    duration: 2,
                                                    repeat: index === currentStep ? Infinity : 0
                                                }}
                                            />
                                        </motion.button>
                                    ))}
                                </div>

                                {/* Step Content */}
                                <div className="relative h-96 mb-8" style={{ perspective: '1000px' }}>
                                    <AnimatePresence mode="wait" custom={direction}>
                                        <motion.div
                                            key={currentStep}
                                            custom={direction}
                                            variants={variants}
                                            initial="enter"
                                            animate="center"
                                            exit="exit"
                                            transition={{
                                                x: { type: 'spring', stiffness: 300, damping: 30 },
                                                opacity: { duration: 0.3 },
                                                scale: { duration: 0.3 },
                                                rotateY: { duration: 0.4 }
                                            }}
                                            drag="x"
                                            dragConstraints={{ left: 0, right: 0 }}
                                            dragElastic={0.2}
                                            onDragEnd={handleDragEnd}
                                            className="absolute inset-0 text-center cursor-grab active:cursor-grabbing"
                                            style={{ transformStyle: 'preserve-3d' }}
                                        >
                                            <motion.div
                                                initial={{ scale: 0, rotate: -180 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                transition={{
                                                    type: 'spring',
                                                    delay: 0.2,
                                                    stiffness: 200,
                                                    damping: 15
                                                }}
                                                className={`inline-flex p-6 rounded-3xl bg-gradient-to-br ${currentPath.steps[currentStep].color} mb-6 relative`}
                                                whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                                            >
                                                {/* Pulsing glow */}
                                                <motion.div
                                                    className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${currentPath.steps[currentStep].color} blur-xl`}
                                                    animate={{
                                                        opacity: [0.5, 0.8, 0.5],
                                                        scale: [1, 1.2, 1]
                                                    }}
                                                    transition={{
                                                        duration: 2,
                                                        repeat: Infinity,
                                                        ease: 'easeInOut'
                                                    }}
                                                />

                                                {(() => {
                                                    const Icon = currentPath.steps[currentStep].icon;
                                                    return (
                                                        <motion.div
                                                            animate={{ rotate: [0, 10, -10, 0] }}
                                                            transition={{ duration: 3, repeat: Infinity }}
                                                        >
                                                            <Icon className="h-16 w-16 text-foreground relative z-10" />
                                                        </motion.div>
                                                    );
                                                })()}
                                            </motion.div>

                                            <motion.h3
                                                className="text-2xl font-bold text-foreground mb-3"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.3 }}
                                            >
                                                Step {currentStep + 1}: {currentPath.steps[currentStep].title}
                                            </motion.h3>

                                            <motion.p
                                                className="text-lg text-muted-foreground mb-4"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.4 }}
                                            >
                                                {currentPath.steps[currentStep].description}
                                            </motion.p>

                                            <motion.p
                                                className="text-base text-muted-foreground max-w-2xl mx-auto"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.5 }}
                                            >
                                                {currentPath.steps[currentStep].details}
                                            </motion.p>
                                        </motion.div>
                                    </AnimatePresence>
                                </div>

                                {/* Navigation */}
                                <div className="flex justify-between items-center">
                                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                        <Button
                                            variant="outline"
                                            onClick={handlePrevious}
                                            disabled={currentStep === 0}
                                            className="border-border/20 bg-card/5 hover:bg-card/10 disabled:opacity-30 backdrop-blur-sm relative overflow-hidden group"
                                        >
                                            <motion.div
                                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                                                initial={{ x: '-100%' }}
                                                whileHover={{ x: '100%' }}
                                                transition={{ duration: 0.6 }}
                                            />
                                            <ChevronLeft className="h-5 w-5 mr-2" />
                                            Previous
                                        </Button>
                                    </motion.div>

                                    {currentStep < currentPath.steps.length - 1 ? (
                                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                            <Button
                                                onClick={handleNext}
                                                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 relative overflow-hidden group"
                                            >
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                                    initial={{ x: '-100%' }}
                                                    whileHover={{ x: '100%' }}
                                                    transition={{ duration: 0.6 }}
                                                />
                                                Next
                                                <ChevronRight className="h-5 w-5 ml-2" />
                                            </Button>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            animate={{
                                                boxShadow: [
                                                    '0 0 0px rgba(99,102,241,0.5)',
                                                    '0 0 20px rgba(99,102,241,0.8)',
                                                    '0 0 0px rgba(99,102,241,0.5)'
                                                ]
                                            }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                        >
                                            <Button
                                                asChild
                                                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 relative overflow-hidden group"
                                            >
                                                <Link to={selectedRole === 'mentee' ? '/signup/mentee' : '/signup/mentor'}>
                                                    <motion.div
                                                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                                        animate={{ x: ['-100%', '100%'] }}
                                                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                                    />
                                                    Get Started
                                                    <ChevronRight className="h-5 w-5 ml-2" />
                                                </Link>
                                            </Button>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
