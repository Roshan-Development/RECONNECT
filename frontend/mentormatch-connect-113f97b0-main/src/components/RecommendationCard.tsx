// components/RecommendationCard.tsx
import { Link } from 'react-router-dom';
import { Sparkles, Building2, Briefcase, DollarSign, ArrowRight, Star, IndianRupee } from 'lucide-react';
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
        if (score >= 90) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
        if (score >= 75) return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
        if (score >= 60) return 'text-purple-400 border-purple-500/30 bg-purple-500/10';
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    };

    const getMatchGradient = (score: number) => {
        if (score >= 90) return 'from-emerald-500 to-teal-500';
        if (score >= 75) return 'from-blue-500 to-indigo-500';
        if (score >= 60) return 'from-purple-500 to-pink-500';
        return 'from-amber-500 to-orange-500';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5, ease: "easeOut" }}
            className="group relative h-full"
        >
            {/* Hover Glow Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-[2rem] opacity-0 group-hover:opacity-30 blur-xl transition duration-500" />

            <div className="relative h-full flex flex-col bg-card border border-border/10 rounded-[1.75rem] overflow-hidden hover:border-border/20 transition-colors duration-300 shadow-xl shadow-slate-200/50 dark:shadow-none">
                {/* Top Section with Background */}
                <div className="relative p-6 pb-8 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-card/5 dark:to-transparent">
                    <div className="flex justify-between items-start">
                        {/* Profile Image */}
                        <div className="relative">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-border/10 shadow-2xl group-hover:scale-105 transition-transform duration-300 bg-muted">
                                {mentor.profileImageUrl ? (
                                    <img
                                        src={getProfileImageUrl(mentor.profileImageUrl)}
                                        alt={mentor.mentorName}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Fallback if image fails to load
                                            e.currentTarget.style.display = 'none';
                                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                        }}
                                    />
                                ) : null}
                                <div className={`w-full h-full bg-gradient-to-br ${getMatchGradient(mentor.matchScore)} flex items-center justify-center text-white text-2xl font-bold ${mentor.profileImageUrl ? 'hidden' : ''}`}>
                                    {mentor.mentorName.charAt(0)}
                                </div>
                            </div>
                            {/* Match Score Badge */}
                            <div className="absolute -bottom-3 -right-3 bg-card p-1 rounded-full">
                                <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-full border-2 ${getMatchColor(mentor.matchScore).split(' ')[1]} bg-card shadow-lg`}>
                                    <span className={`text-[10px] font-bold ${getMatchColor(mentor.matchScore).split(' ')[0]}`}>{mentor.matchScore}%</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <Button size="icon" variant="ghost" className="rounded-full hover:bg-card/10 text-muted-foreground hover:text-foreground">
                            <Star className="w-5 h-5" />
                        </Button>
                    </div>

                    <div className="mt-4">
                        <h3 className="text-xl font-bold text-foreground group-hover:text-purple-400 transition-colors">
                            {mentor.mentorName}
                        </h3>
                        <p className="text-muted-foreground font-medium">{mentor.headline}</p>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-6 pt-0 space-y-6">
                    {/* Stats */}
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-b border-border/5 pb-6">
                        <div className="flex items-center gap-2 bg-card/5 px-3 py-1.5 rounded-lg">
                            <Building2 className="w-4 h-4 text-purple-400" />
                            {mentor.company}
                        </div>
                        <div className="flex items-center gap-2 bg-card/5 px-3 py-1.5 rounded-lg">
                            <Briefcase className="w-4 h-4 text-blue-400" />
                            {mentor.yearsExperience} Yrs Exp
                        </div>
                        <div className="flex items-center gap-2 bg-card/5 px-3 py-1.5 rounded-lg">
                            <IndianRupee className="w-4 h-4 text-green-400" />
                            ₹{mentor.pricePerSession}/hr
                        </div>
                    </div>

                    {/* AI Insight */}
                    <div className="bg-gradient-to-r from-purple-500/5 to-blue-500/5 border border-purple-500/10 rounded-xl p-4 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-purple-500 to-blue-500" />
                        <div className="flex gap-3">
                            <Sparkles className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                <span className="font-semibold text-purple-300 block mb-1">Why this match?</span>
                                {mentor.matchReason}
                            </p>
                        </div>
                    </div>

                    {/* Expertise Pills */}
                    <div className="flex flex-wrap gap-2">
                        {mentor.expertise.split(',').slice(0, 4).map((skill, idx) => (
                            <span
                                key={idx}
                                className="px-2.5 py-1 text-xs font-medium text-muted-foreground bg-card/5 border border-border/5 rounded-md"
                            >
                                {skill.trim()}
                            </span>
                        ))}
                        {mentor.expertise.split(',').length > 4 && (
                            <span className="px-2.5 py-1 text-xs font-medium text-muted-foreground bg-transparent border border-border/5 rounded-md">
                                +{mentor.expertise.split(',').length - 4} more
                            </span>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 pt-0 mt-auto grid grid-cols-2 gap-3">
                    <Button asChild variant="outline" className="border-border/10 hover:bg-card/5 hover:text-foreground hover:border-border/20 h-11">
                        <Link to={`/mentee/mentors/${mentor.mentorId}`}>
                            View Profile
                        </Link>
                    </Button>
                    <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 h-11 font-semibold">
                        <Link to={`/mentee/mentors/${mentor.mentorId}`} className="flex items-center gap-2">
                            Book Now
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}
