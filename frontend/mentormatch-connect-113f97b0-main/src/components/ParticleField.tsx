import { motion } from 'framer-motion';

interface ParticleFieldProps {
    color?: string;
    density?: number;
    speed?: number;
    className?: string;
}

export function ParticleField({
    color = '#ffffff',
    density = 50,
    speed = 20,
    className = ''
}: ParticleFieldProps) {
    const particles = Array.from({ length: density });

    return (
        <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
            {particles.map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full"
                    style={{
                        background: color,
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        opacity: Math.random() * 0.5 + 0.2,
                    }}
                    animate={{
                        y: [0, -500],
                        opacity: [0.7, 0],
                    }}
                    transition={{
                        duration: speed + Math.random() * 10,
                        repeat: Infinity,
                        delay: Math.random() * 5,
                        ease: 'linear',
                    }}
                />
            ))}
        </div>
    );
}
