import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    duration: number;
    delay: number;
    opacity: number;
    color: string;
    blur: number;
    direction: 'up' | 'diagonal-right' | 'diagonal-left';
}

const colors = [
    'rgba(255, 255, 255, 0.6)',
    'rgba(99, 102, 241, 0.4)', // indigo
    'rgba(139, 92, 246, 0.4)', // purple
    'rgba(34, 211, 238, 0.4)', // cyan
];

const generateParticle = (id: number): Particle => {
    const size = Math.random() * 3 + 1; // 1-4px
    const direction = ['up', 'diagonal-right', 'diagonal-left'][Math.floor(Math.random() * 3)] as Particle['direction'];

    return {
        id,
        x: Math.random() * 100, // 0-100%
        y: Math.random() * 100 + 20, // Start below viewport
        size,
        duration: Math.random() * 15 + 10, // 10-25s
        delay: Math.random() * 5, // 0-5s
        opacity: Math.random() * 0.4 + 0.2, // 0.2-0.6
        color: colors[Math.floor(Math.random() * colors.length)],
        blur: Math.random() * 2, // 0-2px
        direction,
    };
};

export function MagicalBackground() {
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        // Generate particles
        const particleCount = window.innerWidth < 768 ? 20 : 40;
        const initialParticles = Array.from({ length: particleCount }, (_, i) => generateParticle(i));
        setParticles(initialParticles);
    }, []);

    const getAnimationPath = (particle: Particle) => {
        switch (particle.direction) {
            case 'up':
                return { x: [0, 0], y: [0, -150] };
            case 'diagonal-right':
                return { x: [0, 30], y: [0, -150] };
            case 'diagonal-left':
                return { x: [0, -30], y: [0, -150] };
        }
    };

    return (
        <>
            {/* Animated Gradient Overlays */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Main ambient glow */}
                <motion.div
                    className="absolute top-0 left-1/2 w-[800px] h-[800px] -translate-x-1/2 -translate-y-1/2"
                    style={{
                        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                        filter: 'blur(40px)',
                    }}
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />

                {/* Secondary glow - purple */}
                <motion.div
                    className="absolute bottom-0 right-0 w-[600px] h-[600px] translate-x-1/4 translate-y-1/4"
                    style={{
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)',
                        filter: 'blur(40px)',
                    }}
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 2,
                    }}
                />

                {/* Tertiary glow - cyan */}
                <motion.div
                    className="absolute top-1/2 left-0 w-[500px] h-[500px] -translate-x-1/2"
                    style={{
                        background: 'radial-gradient(circle, rgba(34, 211, 238, 0.1) 0%, transparent 70%)',
                        filter: 'blur(40px)',
                    }}
                    animate={{
                        scale: [1, 1.25, 1],
                        opacity: [0.2, 0.35, 0.2],
                    }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 4,
                    }}
                />

                {/* Subtle moving gradient overlay */}
                <motion.div
                    className="absolute inset-0"
                    style={{
                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, transparent 50%, rgba(139, 92, 246, 0.05) 100%)',
                    }}
                    animate={{
                        backgroundPosition: ['0% 0%', '100% 100%'],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            </div>

            {/* Floating Particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {particles.map((particle) => (
                    <motion.div
                        key={particle.id}
                        className="absolute rounded-full"
                        style={{
                            left: `${particle.x}%`,
                            top: `${particle.y}%`,
                            width: particle.size,
                            height: particle.size,
                            backgroundColor: particle.color,
                            filter: particle.blur > 0 ? `blur(${particle.blur}px)` : undefined,
                            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
                        }}
                        initial={{
                            opacity: 0,
                            y: 0,
                            x: 0,
                        }}
                        animate={{
                            ...getAnimationPath(particle),
                            opacity: [0, particle.opacity, particle.opacity, 0],
                        }}
                        transition={{
                            duration: particle.duration,
                            delay: particle.delay,
                            repeat: Infinity,
                            ease: 'linear',
                        }}
                    />
                ))}
            </div>
        </>
    );
}
