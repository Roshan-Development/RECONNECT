import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface PremiumLoaderProps {
    text?: string;
    isVisible: boolean;
}

export const PremiumLoader: React.FC<PremiumLoaderProps> = ({ text = "Processing...", isVisible }) => {
    if (!isVisible) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
            <div className="relative flex flex-col items-center justify-center">
                {/* Outer Ring */}
                <motion.div
                    className="absolute w-32 h-32 rounded-full border-2 border-purple-500/20"
                    animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Rotating Gradient Ring */}
                <motion.div
                    className="w-24 h-24 rounded-full border-t-2 border-l-2 border-purple-500"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />

                {/* Inner Pulsing Core */}
                <motion.div
                    className="absolute w-16 h-16 bg-purple-500/10 rounded-full blur-xl"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Center Icon */}
                <div className="absolute">
                    <Sparkles className="w-8 h-8 text-purple-400 animate-pulse" />
                </div>

                {/* Text */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-8 text-center space-y-2"
                >
                    <h3 className="text-xl font-semibold text-white tracking-wide">
                        {text}
                    </h3>
                    <p className="text-sm text-purple-200/60 animate-pulse">
                        AI is working its magic...
                    </p>
                </motion.div>
            </div>
        </motion.div>
    );
};
