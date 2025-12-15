export interface ResumeData {
    contact: {
        name: string;
        email: string;
        phone: string;
        linkedin: string;
        location: string;
        website?: string;
    };
    summary: string;
    experience: Array<{
        id: string;
        role: string;
        company: string;
        duration: string;
        location: string;
        description: string[];
    }>;
    education: Array<{
        id: string;
        degree: string;
        school: string;
        year: string;
        gpa?: string;
    }>;
    skills: string[];
    projects: Array<{
        id: string;
        name: string;
        description: string;
        technologies: string[];
        link?: string;
    }>;
    certifications?: Array<{
        name: string;
        issuer: string;
        year: string;
    }>;
}

export const initialResumeData: ResumeData = {
    contact: { name: '', email: '', phone: '', linkedin: '', location: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: []
};
