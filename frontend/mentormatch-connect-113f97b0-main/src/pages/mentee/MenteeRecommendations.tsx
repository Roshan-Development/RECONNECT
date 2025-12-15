// pages/mentee/MenteeRecommendations.tsx
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, RefreshCw, Loader2, AlertCircle, ArrowLeft, Info, Filter, SortAsc, ChevronRight, TrendingUp, Award, Star, Zap, Target, Brain, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FadeIn, SlideIn } from '@/components/ui/motion';
import { RecommendationCard } from '@/components/RecommendationCard';
import { api } from '@/lib/api';
import { MentorRecommendationDto } from '@/types/recommendation';
import { motion } from 'framer-motion';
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

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-background via-background/98 to-background/95">
                <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-16 max-w-[1400px] pt-8 md:pt-12 lg:pt-16">
                    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-10">
                        <motion.div
                            className="relative"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-blue-500/30 blur-2xl rounded-full animate-pulse" />
                            <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center backdrop-blur-sm border border-border/10">
                                <Brain className="w-12 h-12 text-purple-400" />
                            </div>
                        </motion.div>
                        <div className="text-center space-y-4 max-w-md">
                            <h3 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 text-transparent bg-clip-text">
                                AI Matching in Progress
                            </h3>
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                Our advanced algorithm is analyzing mentor profiles to find your perfect matches...
                            </p>
                            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span>Analyzing compatibility scores</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-background via-background/98 to-background/95">
                <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-16 max-w-[1400px] pt-8 md:pt-12 lg:pt-16">
                    <FadeIn className="max-w-2xl mx-auto mt-32">
                        <div className="relative overflow-hidden rounded-3xl bg-red-500/5 border border-red-500/20 backdrop-blur-sm">
                            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
                            <div className="relative p-12 md:p-16 text-center">
                                <div className="flex justify-center mb-8">
                                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-red-600/20 to-orange-600/20 flex items-center justify-center border border-red-500/20">
                                        <AlertCircle className="w-12 h-12 text-red-400" />
                                    </div>
                                </div>
                                <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                                    Connection Issue
                                </h3>
                                <p className="text-muted-foreground mb-12 text-lg px-6 leading-relaxed">
                                    {error instanceof Error ? error.message : 'We couldn\'t retrieve your recommendations at this time.'}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button
                                        onClick={handleRefresh}
                                        size="lg"
                                        className="bg-red-600/10 hover:bg-red-600/20 border border-red-600/30 text-red-400 px-8 py-6 text-base font-medium"
                                    >
                                        <RefreshCw className="mr-3 h-5 w-5" />
                                        Retry Connection
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-card/5 hover:bg-card/10 border border-border/10 px-8 py-6 text-base font-medium"
                                    >
                                        <Link to="/mentee/mentors">Browse All Mentors</Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-background via-background/98 to-background/95">
            <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-16 max-w-[1400px] pt-8 md:pt-12 lg:pt-16">
                <div className="space-y-10 md:space-y-12 lg:space-y-16 pb-24">

                    {/* Professional Hero Section */}
                    <FadeIn>
                        <div className="space-y-10">
                            {/* Header with Back Button */}
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-4"
                            >
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-card/5 text-muted-foreground hover:text-foreground transition-all"
                                >
                                    <Link to="/mentee/dashboard">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        Back to Dashboard
                                    </Link>
                                </Button>
                            </motion.div>

                            {/* Main Hero Content */}
                            <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-transparent dark:from-slate-900/50 dark:via-slate-900/30 dark:to-transparent border border-border/5 backdrop-blur-xl">
                                {/* Background Elements */}
                                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
                                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-purple-600/10 to-blue-600/10 rounded-full blur-[120px]" />
                                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-600/10 to-purple-600/10 rounded-full blur-[120px]" />

                                <div className="relative p-12 md:p-16 lg:p-20">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                                        {/* Left Content */}
                                        <div className="space-y-8">
                                            <div className="space-y-6">
                                                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                                                    <span className="text-muted-foreground block text-2xl md:text-3xl font-normal mb-4">
                                                        Good {greeting},
                                                    </span>
                                                    <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/80 text-transparent bg-clip-text">
                                                        Your Recommended
                                                    </span>
                                                    <br />
                                                    <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 text-transparent bg-clip-text animate-gradient">
                                                        Mentors
                                                    </span>
                                                </h1>

                                                <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                                                    We've found {recommendations?.length || 0} mentors matching your profile and goals.
                                                </p>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                                <Button
                                                    onClick={handleRefresh}
                                                    disabled={isRefetching}
                                                    size="lg"
                                                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg px-8 py-6 text-base font-medium transition-all"
                                                >
                                                    {isRefetching ? (
                                                        <>
                                                            <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                                            Refreshing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <RefreshCw className="mr-3 h-5 w-5" />
                                                            Refresh Matches
                                                        </>
                                                    )}
                                                </Button>
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="lg"
                                                    className="border-border/10 bg-card/5 hover:bg-card/10 backdrop-blur-md px-8 py-6 text-base font-medium"
                                                >
                                                    <Link to="/mentee/mentors">
                                                        Browse All
                                                        <ArrowUpRight className="ml-2 h-5 w-5" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </FadeIn>

                    {/* Recommendations Section */}
                    {recommendations && recommendations.length > 0 ? (
                        <div className="space-y-10">
                            {/* Section Header with Filters */}
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="space-y-2"
                                >
                                    <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                                        Curated For You
                                    </h2>
                                    <p className="text-lg text-muted-foreground">
                                        Top {recommendations.length} mentors matching your career objectives
                                    </p>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center gap-4"
                                >
                                    <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-sm font-medium text-green-400">Live Results</span>
                                    </div>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="border-border/10 bg-card/5 hover:bg-card/10 backdrop-blur-md px-6 py-3"
                                            >
                                                <SortAsc className="w-4 h-4 mr-3" />
                                                <span className="font-medium">
                                                    {sortBy === 'match' ? 'Best Match' :
                                                        sortBy === 'experience' ? 'Most Experience' :
                                                            sortBy === 'price_low' ? 'Lowest Price' : 'Highest Price'}
                                                </span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="bg-popover/95 backdrop-blur-xl border-border/10 text-popover-foreground p-2 rounded-xl min-w-[200px]"
                                        >
                                            <DropdownMenuItem
                                                onClick={() => setSortBy('match')}
                                                className="hover:bg-card/10 cursor-pointer rounded-lg py-3 px-4 transition-colors"
                                            >
                                                <Target className="w-4 h-4 mr-3 text-purple-400" />
                                                Best Match
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => setSortBy('experience')}
                                                className="hover:bg-card/10 cursor-pointer rounded-lg py-3 px-4 transition-colors"
                                            >
                                                <Award className="w-4 h-4 mr-3 text-blue-400" />
                                                Most Experience
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => setSortBy('price_low')}
                                                className="hover:bg-card/10 cursor-pointer rounded-lg py-3 px-4 transition-colors"
                                            >
                                                <TrendingUp className="w-4 h-4 mr-3 text-green-400" />
                                                Lowest Price First
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => setSortBy('price_high')}
                                                className="hover:bg-card/10 cursor-pointer rounded-lg py-3 px-4 transition-colors"
                                            >
                                                <Sparkles className="w-4 h-4 mr-3 text-yellow-400" />
                                                Premium Mentors
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </motion.div>
                            </div>

                            {/* Recommendations Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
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
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/50 to-transparent border border-border/5 backdrop-blur-sm max-w-3xl mx-auto">
                                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
                                <div className="relative p-16 md:p-20 text-center">
                                    <div className="flex justify-center mb-10">
                                        <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 flex items-center justify-center border border-border/5 shadow-2xl">
                                            <Sparkles className="w-14 h-14 text-gray-500" />
                                        </div>
                                    </div>
                                    <h3 className="text-4xl font-bold text-foreground mb-4">
                                        No Matches Found
                                    </h3>
                                    <p className="text-muted-foreground mb-12 text-lg max-w-lg mx-auto leading-relaxed">
                                        We couldn't find mentors matching your specific criteria. Try updating your profile or explore our full mentor community.
                                    </p>
                                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                        <Button
                                            asChild
                                            size="lg"
                                            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-xl shadow-purple-600/25 px-8 py-6 text-base font-medium"
                                        >
                                            <Link to="/mentee/profile">
                                                Update Profile
                                                <ChevronRight className="ml-2 h-5 w-5" />
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="lg"
                                            className="border-border/10 bg-card/5 hover:bg-card/10 backdrop-blur-md px-8 py-6 text-base font-medium"
                                        >
                                            <Link to="/mentee/mentors">
                                                Browse All Mentors
                                                <ArrowUpRight className="ml-2 h-5 w-5" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </FadeIn>
                    )}
                </div>
            </div>
        </div>
    );
}