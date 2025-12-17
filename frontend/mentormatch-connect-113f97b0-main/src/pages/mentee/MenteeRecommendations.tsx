// pages/mentee/MenteeRecommendations.tsx
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, RefreshCw, Loader2, AlertCircle, ArrowLeft, SortAsc, ChevronRight, ArrowUpRight, Target, Brain, Zap, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FadeIn } from '@/components/ui/motion';
import { RecommendationCard } from '@/components/RecommendationCard';
import { api } from '@/lib/api';
import { MentorRecommendationDto } from '@/types/recommendation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SortOption = 'match' | 'experience' | 'price_low' | 'price_high';

export default function MenteeRecommendations() {
    const [limit] = useState(10);
    const [sortBy, setSortBy] = useState<SortOption>('match');
    const currentHour = new Date().getHours();
    const greeting = currentHour < 12 ? 'Morning' : currentHour < 18 ? 'Afternoon' : 'Evening';

    const { data: recommendations, isLoading, error, refetch, isRefetching } = useQuery<MentorRecommendationDto[]>({
        queryKey: ['mentor-recommendations', limit],
        queryFn: async () => {
            const res = await api.getRecommendedMentors(limit);
            return res;
        },
        staleTime: 1000 * 60 * 5,
    });

    const handleRefresh = () => {
        refetch();
    };

    const sortedRecommendations = useMemo(() => {
        if (!recommendations) return [];

        // Deduplicate recommendations based on mentorId
        const uniqueRecommendations = Array.from(
            new Map(recommendations.map(item => [item.mentorId, item])).values()
        );

        return uniqueRecommendations.sort((a, b) => {
            switch (sortBy) {
                case 'match':
                    return b.matchScore - a.matchScore;
                case 'experience':
                    return b.yearsExperience - a.yearsExperience;
                case 'price_low':
                    return a.pricePerSession - b.pricePerSession;
                case 'price_high':
                    return b.pricePerSession - a.pricePerSession;
                default:
                    return 0;
            }
        });
    }, [recommendations, sortBy]);

    // Pro Tips for the loader
    const proTips = [
        {
            icon: <Target className="w-5 h-5 text-zinc-400" />,
            title: "Define Clear Goals",
            text: "Mentors look for mentees with specific objectives. Update your profile to reflect exactly what you want to achieve."
        },
        {
            icon: <Sparkles className="w-5 h-5 text-zinc-400" />,
            title: "Highlight Your Skills",
            text: "Add all your relevant skills. Our AI uses them to find mentors who can help you level up in those specific areas."
        },
        {
            icon: <Brain className="w-5 h-5 text-zinc-400" />,
            title: "Be Authentic",
            text: "A genuine bio attracts the right mentors. Share your passion, your journey, and what drives you."
        },
        {
            icon: <Zap className="w-5 h-5 text-zinc-400" />,
            title: "Stay Active",
            text: "Regular engagement shows commitment. Active mentees are 3x more likely to find a long-term mentor."
        }
    ];

    const [currentTipIndex, setCurrentTipIndex] = useState(0);

    // Rotate tips every 3 seconds
    if (isLoading) {
        setTimeout(() => {
            setCurrentTipIndex((prev) => (prev + 1) % proTips.length);
        }, 3000);

        return (
            <div className="min-h-screen bg-black flex items-center justify-center overflow-hidden relative">
                <div className="relative z-10 max-w-md w-full px-6">
                    <div className="flex flex-col items-center text-center space-y-10">
                        {/* Minimalist Loader */}
                        <div className="relative w-20 h-20">
                            <div className="absolute inset-0 rounded-full border-2 border-zinc-900" />
                            <motion.div
                                className="absolute inset-0 rounded-full border-t-2 border-white"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white animate-pulse" />
                            </div>
                        </div>

                        {/* Text Content */}
                        <div className="space-y-8 w-full">
                            <div className="space-y-2">
                                <h3 className="text-xl font-medium text-white tracking-wide">
                                    Curating Your Matches
                                </h3>
                                <p className="text-sm text-zinc-500">
                                    Analyzing compatibility scores...
                                </p>
                            </div>

                            {/* Pro Tips Carousel */}
                            <div className="relative h-32 w-full">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={currentTipIndex}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.4 }}
                                        className="absolute inset-0"
                                    >
                                        <div className="bg-zinc-900/50 border border-white/5 backdrop-blur-md rounded-2xl p-6 flex items-start gap-4 text-left">
                                            <div className="p-2.5 rounded-xl bg-black border border-zinc-800 shrink-0">
                                                {proTips[currentTipIndex].icon}
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Pro Tip</span>
                                                </div>
                                                <h4 className="text-sm font-medium text-zinc-200">
                                                    {proTips[currentTipIndex].title}
                                                </h4>
                                                <p className="text-xs text-zinc-400 leading-relaxed">
                                                    {proTips[currentTipIndex].text}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6">
                <FadeIn className="max-w-md w-full text-center space-y-6">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-zinc-900 flex items-center justify-center border border-zinc-800">
                        <AlertCircle className="w-8 h-8 text-red-500" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-white">
                            Connection Issue
                        </h3>
                        <p className="text-zinc-500 text-sm leading-relaxed">
                            {error instanceof Error ? error.message : 'We couldn\'t retrieve your recommendations at this time.'}
                        </p>
                    </div>
                    <div className="flex gap-3 justify-center pt-2">
                        <Button
                            onClick={handleRefresh}
                            variant="outline"
                            className="border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300"
                        >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Retry
                        </Button>
                    </div>
                </FadeIn>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-zinc-200">
            <div className="relative container mx-auto px-6 md:px-8 lg:px-12 max-w-7xl pt-8 pb-24">
                <div className="space-y-12">

                    {/* Header Section */}
                    <FadeIn>
                        <div className="space-y-8">
                            {/* Navigation */}
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 -ml-2"
                                >
                                    <Link to="/mentee/dashboard">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        Back to Dashboard
                                    </Link>
                                </Button>
                            </motion.div>

                            {/* Hero Content */}
                            <div className="flex flex-col md:flex-row justify-between items-end gap-8 border-b border-zinc-900 pb-8">
                                <div className="space-y-4 max-w-2xl">
                                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                                        <span className="block text-lg font-medium text-zinc-500 mb-2 tracking-normal">
                                            Good {greeting},
                                        </span>
                                        Your Recommended Mentors
                                    </h1>
                                    <p className="text-lg text-zinc-400 font-light leading-relaxed">
                                        We've analyzed your profile and found <span className="text-white font-medium">{recommendations?.length || 0} mentors</span> who align with your career goals.
                                    </p>
                                </div>

                                <div className="flex gap-3">
                                    <Button
                                        onClick={handleRefresh}
                                        disabled={isRefetching}
                                        variant="outline"
                                        className="border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 h-11"
                                    >
                                        {isRefetching ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <RefreshCw className="mr-2 h-4 w-4" />
                                        )}
                                        Refresh
                                    </Button>
                                    <Button
                                        asChild
                                        className="bg-white hover:bg-zinc-200 text-black h-11 px-6 font-medium"
                                    >
                                        <Link to="/mentee/mentors">
                                            Browse All
                                            <ArrowUpRight className="ml-2 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </FadeIn>

                    {/* Recommendations Section */}
                    {recommendations && recommendations.length > 0 ? (
                        <div className="space-y-8">
                            {/* Filters Bar */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-zinc-500">
                                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                    Live Results
                                </div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                                        >
                                            <SortAsc className="w-4 h-4 mr-2" />
                                            <span className="font-medium">
                                                {sortBy === 'match' ? 'Best Match' :
                                                    sortBy === 'experience' ? 'Most Experience' :
                                                        sortBy === 'price_low' ? 'Lowest Price' : 'Highest Price'}
                                            </span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="bg-zinc-950 border-zinc-800 text-zinc-300 p-1 min-w-[180px]"
                                    >
                                        <DropdownMenuItem onClick={() => setSortBy('match')} className="focus:bg-zinc-900 focus:text-white cursor-pointer">
                                            Best Match
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setSortBy('experience')} className="focus:bg-zinc-900 focus:text-white cursor-pointer">
                                            Most Experience
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setSortBy('price_low')} className="focus:bg-zinc-900 focus:text-white cursor-pointer">
                                            Lowest Price
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setSortBy('price_high')} className="focus:bg-zinc-900 focus:text-white cursor-pointer">
                                            Highest Price
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            {/* Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                                {sortedRecommendations.map((mentor, index) => (
                                    <motion.div
                                        key={mentor.mentorId}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <RecommendationCard
                                            mentor={mentor}
                                            index={index}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        /* Empty State */
                        <FadeIn>
                            <div className="py-20 text-center space-y-6 max-w-lg mx-auto">
                                <div className="w-20 h-20 mx-auto rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                                    <Search className="w-8 h-8 text-zinc-600" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-semibold text-white">
                                        No Matches Found
                                    </h3>
                                    <p className="text-zinc-400">
                                        We couldn't find mentors matching your specific criteria. Try updating your profile or explore our full mentor community.
                                    </p>
                                </div>
                                <div className="flex gap-3 justify-center pt-4">
                                    <Button asChild variant="outline" className="border-zinc-800 bg-transparent hover:bg-zinc-900 text-zinc-300">
                                        <Link to="/mentee/profile">Update Profile</Link>
                                    </Button>
                                    <Button asChild className="bg-white hover:bg-zinc-200 text-black">
                                        <Link to="/mentee/mentors">Browse All</Link>
                                    </Button>
                                </div>
                            </div>
                        </FadeIn>
                    )}
                </div>
            </div>
        </div>
    );
}