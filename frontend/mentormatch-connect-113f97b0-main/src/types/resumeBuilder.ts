// types/resumeBuilder.ts
export interface ContactInfo {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedIn: string;
    gitHub: string;
    portfolio: string;
}

export interface AcademicInfo {
    degree: string;
    college: string;
    year: string;
    score: string;
    highlights: string[];
}

export interface ExperienceEntry {
    role: string;
    company: string;
    duration: string;
    bullets: string[];
}

export interface ProjectEntry {
    name: string;
    tech: string[];
    bullets: string[];
}

export interface CodingProfile {
    platform: string;
    username: string;
    stat: string;
}

export interface CustomSection {
    title: string;
    items: string[];
}

export interface ResumeData {
    contact: ContactInfo;
    academics: AcademicInfo;
    experience: ExperienceEntry[];
    projects: ProjectEntry[];
    codingProfiles: CodingProfile[];
    achievements: string[];
    customSections: CustomSection[];
}

export interface EnhancementFieldRequest {
    fieldText: string;
    targetRole: string;
}

export interface EnhanceFieldResponse {
    enhancedText: string;
}

export interface GenerateResumeRequest {
    resumeData: ResumeData;
}

export interface GenerateResumeResponse {
    resumeText: string;
}
