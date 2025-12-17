// components/RecommendationCard.tsx
import { Link } from 'react-router-dom';
import { Sparkles, Building2, Briefcase, ArrowRight, Star, IndianRupee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MentorRecommendationDto } from '@/types/recommendation';
import { motion } from 'framer-motion';
import { getProfileImageUrl } from '@/lib/utils';

interface RecommendationCardProps {
    mentor: MentorRecommendationDto;
    index: number;
}

export function RecommendationCard({ mentor, index }: RecommendationCardProps) {
    const getMatchColor = (score: number) => {
        if (score >= 90) return 'text-emerald-400';
        if (score >= 75) return 'text-blue-400';
        if (score >= 60) return 'text-purple-400';
        return 'text-amber-400';
    };

    const getMatchRing = (score: number) => {
        if (score >= 90) return 'border-emerald-500/50';
        if (score >= 75) return 'border-blue-500/50';
        if (score >= 60) return 'border-purple-500/50';
        return 'border-amber-500/50';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5, ease: "easeOut" }}
            className="group relative h-full"
        >
            {/* Hover Glow Effect */}
            <div className="absolute -inset-px bg-gradient-to-b from-zinc-700 to-zinc-800 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500 blur-sm" />

            <div className="relative h-full flex flex-col bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors duration-300">
                {/* Top Section */}
                <div className="p-6 pb-0">
                    <div className="flex justify-between items-start gap-4">
                        {/* Profile Image & Info */}
                        <div className="flex gap-4">
                            <div className="relative shrink-0">
                                <div className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${getMatchRing(mentor.matchScore)} shadow-lg bg-black`}>
                                    {mentor.profileImageUrl ? (
                                        <img
                                            src={getProfileImageUrl(mentor.profileImageUrl)}
                                            alt={mentor.mentorName}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                            }}
                                        />
                                    ) : null}
                                    <div className={`w-full h-full flex items-center justify-center text-zinc-400 text-xl font-bold bg-black ${mentor.profileImageUrl ? 'hidden' : ''}`}>
                                        {mentor.mentorName.charAt(0)}
                                    </div>
                                </div>
                                {/* Match Score Badge */}
                                <div className="absolute -bottom-2 -right-2 bg-black border border-zinc-800 px-1.5 py-0.5 rounded-md shadow-sm">
                                    <span className={`text-[10px] font-bold ${getMatchColor(mentor.matchScore)}`}>
                                        {mentor.matchScore}%
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <h3 className="text-lg font-semibold text-zinc-200 group-hover:text-white transition-colors line-clamp-1">
                                    {mentor.mentorName}
                                </h3>
                                <p className="text-sm text-zinc-400 font-medium line-clamp-1">{mentor.headline}</p>
                                <div className="flex items-center gap-3 text-xs text-zinc-500">
                                    <div className="flex items-center gap-1">
                                        <Building2 className="w-3 h-3" />
                                        <span className="truncate max-w-[100px]">{mentor.company}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Briefcase className="w-3 h-3" />
                                        <span>{mentor.yearsExperience}y</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300">
                            <Star className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-6 space-y-5">
                    {/* AI Insight */}
                    <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-xl p-3.5">
                        <div className="flex gap-3">
                            <Sparkles className="w-4 h-4 text-zinc-400 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                <span className="font-medium text-zinc-300 block mb-0.5">Why this match?</span>
                                {mentor.matchReason}
                            </p>
                        </div>
                    </div>

                    {/* Expertise Pills */}
                    <div className="flex flex-wrap gap-1.5">
                        {mentor.expertise.split(',').slice(0, 3).map((skill, idx) => (
                            <span
                                key={idx}
                                className="px-2 py-1 text-[10px] font-medium text-zinc-400 bg-zinc-800/50 border border-zinc-700/50 rounded-md"
                            >
                                {skill.trim()}
                            </span>
                        ))}
                        {mentor.expertise.split(',').length > 3 && (
                            <span className="px-2 py-1 text-[10px] font-medium text-zinc-500 bg-transparent border border-zinc-800 rounded-md">
                                +{mentor.expertise.split(',').length - 3}
                            </span>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 pt-0 mt-auto grid grid-cols-2 gap-3">
                    <Button asChild variant="outline" className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300 h-10 text-sm">
                        <Link to={`/mentee/mentors/${mentor.mentorId}`}>
                            View Profile
                        </Link>
                    </Button>
                    <Button asChild className="bg-white hover:bg-zinc-200 text-black h-10 text-sm font-medium">
                        <Link to={`/mentee/mentors/${mentor.mentorId}`} className="flex items-center justify-center gap-2">
                            Book Now
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}
