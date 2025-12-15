import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Game constants
const GRID_SIZE = 20;
const SPEED = 100; // Increased speed
const SNAKE_TEXT = "RECONNECT";

interface Point {
    x: number;
    y: number;
}

const ABOUT_CONTENT = [
    // 3 Problems
    {
        title: "The Problem: Lack of Guidance",
        text: "Many talented individuals feel lost in their career journey, unsure of which path to take or how to advance."
    },
    {
        title: "The Problem: Limited Access",
        text: "Quality mentorship is often reserved for those with existing networks, leaving many without access to industry insights."
    },
    {
        title: "The Problem: Generic Advice",
        text: "Online resources provide generic advice that doesn't address specific individual challenges or goals."
    },
    // 3 Solutions
    {
        title: "Our Solution: Personalized Matching",
        text: "We use AI to match you with mentors who align with your specific goals, industry, and learning style."
    },
    {
        title: "Our Solution: Accessible Experts",
        text: "We bring industry leaders and experts directly to you, breaking down barriers to entry."
    },
    {
        title: "Our Solution: Real-time Feedback",
        text: "Get instant feedback on your resume, code, and mock interviews to improve faster."
    }
];

export default function AboutUs() {
    const navigate = useNavigate();
    const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
    const [food, setFood] = useState<Point>({ x: 15, y: 10 });
    const [direction, setDirection] = useState<Point>({ x: 1, y: 0 });
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [gameStarted, setGameStarted] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [currentInfoIndex, setCurrentInfoIndex] = useState(0);
    const [highScore, setHighScore] = useState(0);

    const [isExiting, setIsExiting] = useState(false);

    const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
    const directionRef = useRef<Point>({ x: 1, y: 0 });

    // Initialize game
    useEffect(() => {
        const savedHighScore = localStorage.getItem('snakeHighScore');
        if (savedHighScore) setHighScore(parseInt(savedHighScore));

        // Prevent scrolling with arrow keys
        const handleKeyDown = (e: KeyboardEvent) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const generateFood = useCallback((currentSnake: Point[]) => {
        let newFood;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * (window.innerWidth / GRID_SIZE)),
                y: Math.floor(Math.random() * (window.innerHeight / GRID_SIZE))
            };
            // Check if food spawns on snake
            const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
            if (!onSnake) break;
        }
        return newFood;
    }, []);

    const resetGame = () => {
        setSnake([{ x: 10, y: 10 }]);
        setFood(generateFood([{ x: 10, y: 10 }]));
        setDirection({ x: 1, y: 0 });
        directionRef.current = { x: 1, y: 0 };
        setGameOver(false);
        setScore(0);
        setGameStarted(true);
        setShowInfo(false);
        setCurrentInfoIndex(0);
        setIsExiting(false);
    };

    const handleKeyPress = useCallback((e: KeyboardEvent) => {
        if (!gameStarted && e.code === 'Space') {
            resetGame();
            return;
        }

        // Removed game over check for space since game never ends

        const currentDir = directionRef.current;

        switch (e.key) {
            case 'ArrowUp':
                if (currentDir.y === 0) directionRef.current = { x: 0, y: -1 };
                break;
            case 'ArrowDown':
                if (currentDir.y === 0) directionRef.current = { x: 0, y: 1 };
                break;
            case 'ArrowLeft':
                if (currentDir.x === 0) directionRef.current = { x: -1, y: 0 };
                break;
            case 'ArrowRight':
                if (currentDir.x === 0) directionRef.current = { x: 1, y: 0 };
                break;
        }
    }, [gameStarted]); // Removed gameOver dependency

    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [handleKeyPress]);

    const moveSnake = useCallback(() => {
        if (!gameStarted || showInfo || isExiting) return; // Stop moving if exiting

        setSnake(prevSnake => {
            const head = { ...prevSnake[0] };
            const dir = directionRef.current;

            head.x += dir.x;
            head.y += dir.y;

            // Wall collision check - Wrap around
            const maxX = Math.floor(window.innerWidth / GRID_SIZE);
            const maxY = Math.floor(window.innerHeight / GRID_SIZE);

            if (head.x < 0) head.x = maxX - 1;
            else if (head.x >= maxX) head.x = 0;

            if (head.y < 0) head.y = maxY - 1;
            else if (head.y >= maxY) head.y = 0;

            // Removed self collision check (No Game Over)

            const newSnake = [head, ...prevSnake];

            // Food collision
            if (Math.abs(head.x - food.x) < 2 && Math.abs(head.y - food.y) < 2) {
                setScore(s => {
                    const newScore = s + 1;
                    if (newScore > highScore) {
                        setHighScore(newScore);
                        localStorage.setItem('snakeHighScore', newScore.toString());
                    }
                    return newScore;
                });
                setFood(generateFood(newSnake));

                // Show info for each food item
                setShowInfo(true);
            } else {
                newSnake.pop();
            }

            return newSnake;
        });
    }, [gameStarted, showInfo, food, highScore, generateFood, isExiting]); // Removed gameOver dependency

    useEffect(() => {
        if (gameStarted && !showInfo && !isExiting) { // Removed !gameOver check
            gameLoopRef.current = setInterval(moveSnake, SPEED);
        } else {
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        }

        return () => {
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        };
    }, [gameStarted, showInfo, moveSnake, isExiting]); // Removed gameOver dependency

    const handleInfoClose = () => {
        setShowInfo(false);

        // Check if we've shown all content
        if (score >= ABOUT_CONTENT.length) {
            setIsExiting(true);
            setTimeout(() => {
                navigate('/');
            }, 2500); // Wait for animation
        } else {
            setCurrentInfoIndex(prev => (prev + 1) % ABOUT_CONTENT.length);
        }
    };

    const getSnakeChar = (index: number) => {
        return SNAKE_TEXT[index % SNAKE_TEXT.length];
    };

    return (
        <div className="fixed inset-0 bg-black font-mono overflow-hidden select-none text-white">
            {/* Exit Animation Overlay */}
            <AnimatePresence>
                {isExiting && (
                    <motion.div
                        className="absolute inset-0 z-50 bg-black flex items-center justify-center overflow-hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {/* Glitch Effect Container */}
                        <motion.div
                            className="relative w-full h-full"
                            initial={{ scale: 1, rotate: 0, filter: "hue-rotate(0deg)" }}
                            animate={{
                                scale: [1, 1.2, 0.1, 50, 0],
                                rotate: [0, -5, 5, -180, 720],
                                filter: ["hue-rotate(0deg)", "hue-rotate(90deg)", "hue-rotate(180deg)", "invert(100%)", "invert(0%)"]
                            }}
                            transition={{ duration: 2.5, ease: "easeInOut", times: [0, 0.2, 0.4, 0.8, 1] }}
                        >
                            {/* Replicating the game view for the glitch effect */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <h1 className="text-9xl font-bold text-white tracking-tighter animate-pulse">
                                    RECONNECTING...
                                </h1>
                            </div>

                            {/* Random Glitch Bars */}
                            {[...Array(20)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="absolute bg-white"
                                    style={{
                                        left: `${Math.random() * 100}%`,
                                        top: `${Math.random() * 100}%`,
                                        width: `${Math.random() * 300}px`,
                                        height: `${Math.random() * 50}px`,
                                    }}
                                    animate={{
                                        x: [0, Math.random() * 100 - 50, 0],
                                        opacity: [0, 1, 0]
                                    }}
                                    transition={{
                                        duration: 0.2,
                                        repeat: Infinity,
                                        repeatDelay: Math.random() * 0.5
                                    }}
                                />
                            ))}
                        </motion.div>

                        {/* CRT Shutdown Line */}
                        <motion.div
                            className="absolute inset-0 bg-white"
                            initial={{ scaleY: 0, opacity: 0 }}
                            animate={{
                                scaleY: [0, 0.02, 0.002, 0],
                                scaleX: [1, 1, 0.5, 0],
                                opacity: [0, 1, 1, 0]
                            }}
                            transition={{ duration: 0.5, delay: 2 }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Retro Grid Background */}
            <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
                    backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`
                }}
            />

            {/* UI Header */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-black/80 backdrop-blur-sm border-b border-white/20">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/')}
                    className="text-white hover:bg-white/10 font-bold text-lg"
                >
                    <ArrowLeft className="mr-2 h-6 w-6" />
                    Back
                </Button>

                <div className="flex gap-8 text-white font-bold text-xl">
                    <div className="flex items-center gap-2">
                        <span>SCORE:</span>
                        <span className="font-mono text-2xl">{score.toString().padStart(2, '0')}/{ABOUT_CONTENT.length}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Trophy className="h-6 w-6 text-yellow-500" />
                        <span className="font-mono text-2xl">{highScore.toString().padStart(2, '0')}</span>
                    </div>
                </div>
            </div>

            {/* Game Area */}
            <div className="relative w-full h-full">
                {/* Snake */}
                {snake.map((segment, i) => (
                    <div
                        key={i}
                        className="absolute flex items-center justify-center font-bold text-xs"
                        style={{
                            left: segment.x * GRID_SIZE,
                            top: segment.y * GRID_SIZE,
                            width: GRID_SIZE,
                            height: GRID_SIZE,
                            backgroundColor: i === 0 ? '#ef4444' : '#ffffff', // Red head, white body
                            color: i === 0 ? '#ffffff' : '#000000',
                            borderRadius: '2px',
                            zIndex: 10
                        }}
                    >
                        {getSnakeChar(i)}
                    </div>
                ))}

                {/* Food */}
                <div
                    className="absolute bg-white animate-pulse rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                    style={{
                        left: food.x * GRID_SIZE,
                        top: food.y * GRID_SIZE,
                        width: GRID_SIZE - 4,
                        height: GRID_SIZE - 4,
                        margin: '2px'
                    }}
                />
            </div>

            {/* Start Screen */}
            {!gameStarted && !gameOver && !isExiting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-20">
                    <div className="text-center space-y-8 border-2 border-white p-12 bg-black shadow-[0_0_20px_rgba(255,255,255,0.2)] max-w-2xl">
                        <h1 className="text-6xl font-bold text-white mb-4 tracking-tighter">ABOUT US</h1>
                        <p className="text-xl text-gray-300">
                            Navigate the snake to discover the problems we solve and how we solve them.
                        </p>
                        <div className="animate-pulse mt-8">
                            <Button
                                onClick={resetGame}
                                className="bg-white text-black hover:bg-gray-200 text-2xl px-12 py-8 h-auto font-bold tracking-widest"
                            >
                                PRESS SPACE TO START
                            </Button>
                        </div>
                        <div className="text-gray-500 font-bold mt-8 flex items-center justify-center gap-2">
                            <span>Use Arrow Keys to Move</span>
                        </div>
                    </div>
                </div>
            )}



            {/* Info Modal */}
            <AnimatePresence>
                {showInfo && !isExiting && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="absolute inset-0 flex items-center justify-center bg-black/80 z-30 p-4 backdrop-blur-sm"
                        onClick={handleInfoClose}
                    >
                        <div
                            className="bg-black border-2 border-white p-1 max-w-2xl w-full shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="border border-white/20 p-8 bg-black">
                                <h3 className="text-3xl font-bold text-white mb-6 border-b border-white/20 pb-4">
                                    {ABOUT_CONTENT[currentInfoIndex].title}
                                </h3>
                                <p className="text-xl text-gray-300 leading-relaxed mb-8">
                                    {ABOUT_CONTENT[currentInfoIndex].text}
                                </p>
                                <Button
                                    onClick={handleInfoClose}
                                    className="w-full bg-white text-black hover:bg-gray-200 text-xl font-bold py-6 h-auto"
                                >
                                    {score >= ABOUT_CONTENT.length ? "FINISH & RECONNECT" : "CONTINUE"}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
