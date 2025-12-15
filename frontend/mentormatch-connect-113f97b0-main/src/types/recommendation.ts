// types/recommendation.ts
export interface MentorRecommendationDto {
    mentorId: string;
    mentorName: string;
    headline: string;
    company: string;
    expertise: string;
    profileImageUrl?: string;
    yearsExperience: number;
    pricePerSession: number;
    matchScore: number;  // 0-100
    matchReason: string;  // AI-generated explanation
    bio?: string;
}
