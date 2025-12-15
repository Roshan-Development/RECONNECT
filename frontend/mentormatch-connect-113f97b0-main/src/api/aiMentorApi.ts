import axios from 'axios';
import { API_BASE_URL } from '@/lib/api';

const API_URL = API_BASE_URL;

const getAuthHeader = () => {
    const token = localStorage.getItem('auth_token');
    return { Authorization: `Bearer ${token}` };
};

// --- Test Platform Types ---

export enum TestMode {
    Programming = 'Programming',
    MCQ = 'MCQ'
}

export enum TestDifficulty {
    Easy = 'Easy',
    Medium = 'Medium',
    Hard = 'Hard'
}

export interface StartTestRequest {
    mode: TestMode;
    difficulty: TestDifficulty;
    subject?: string;
}

export interface TestAttempt {
    id: string;
    userId: string;
    mode: TestMode;
    difficulty: TestDifficulty;
    subject?: string;
    startedAt: string;
    endedAt?: string;
    durationSeconds: number;
    status: string;
    totalScore: number;
    maxScore: number;
    programmingProblems: ProgrammingProblemAttempt[];
    mcqAnswers: MCQAnswerAttempt[];
}

export interface TestHistoryItem {
    testId: string;
    topic: string;
    mode: number;
    difficulty: number;
    createdAt: string;
    duration: number;
    isCompleted: boolean;
    percentage?: number;
    score?: number;
    maxScore?: number;
}

export interface ProgrammingProblemAttempt {
    id: string;
    problemId: string;
    selectedLanguage?: string;
    latestCode?: string;
    finalVerdict: boolean;
    testcaseResultsJson?: string;
    complexityTime?: string;
    complexitySpace?: string;
    complexityExplanation?: string;
}

export interface MCQAnswerAttempt {
    id: string;
    questionIndex: number;
    questionDataJson: string; // Serialized MCQQuestion
    selectedOption?: string;
    correctOption: string;
    isCorrect: boolean;
    markedForReview: boolean;
}

export interface MCQQuestion {
    questionText: string;
    options: string[];
    correctOption: string;
    explanation: string;
}

export interface RunCodeRequest {
    problemId: string;
    language: string;
    code: string;
}

export interface SubmitCodeRequest {
    testAttemptId: string;
    problemId: string;
    language: string;
    code: string;
}

export interface SaveMCQRequest {
    testAttemptId: string;
    questionIndex: number;
    selectedOption: string;
    markedForReview: boolean;
}

export interface CodeExecutionResult {
    allPassed: boolean;
    results: TestCaseResult[];
}

export interface TestCaseResult {
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    error?: string;
}

export interface SubmitCodeResult {
    passed: boolean;
    complexity?: string;
}

// --- Resume & Roadmap Types ---

export interface ResumeProfile {
    contact: {
        name: string;
        email: string;
        phone: string;
        linkedin: string;
        location: string;
    };
    summary: string;
    currentRole?: string;
    industry?: string;
    skillLevel?: string;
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
    }>;
    skills: string[];
    projects: Array<{
        id: string;
        name: string;
        description: string;
        technologies: string[];
    }>;
}

export interface GenerateRoadmapRequest {
    currentRole: string;
    targetRole: string;
    skills: string[];
    careerGoal: string;
    targetCompany: string;
    industrySector: string;
    targetSalary: string;
    timeframeMonths: number;
    hoursPerWeek: number;
    preferredLearningStyle: string;
    currentSkillLevel: string;
}

export interface CareerRoadmapResponse {
    overview: string;
    goalBreakdown: GoalBreakdownItem[];
    weeklySchedule: WeeklyScheduleItem[];
    projects: ProjectItem[];
    learningResources: LearningResourceItem[];
    interviewPrep: string;
    salaryStrategy: string;
    timeline: TimelineItem[];
    summary: string;
    openSourceGuide: OpenSourceGuideItem;
    communityLinks: CommunityLinkItem[];
    certificationPath: CertificationPathItem[];
}

export interface GoalBreakdownItem {
    timeframe: string;
    focus: string;
    activities: string;
    resources: string[];
}

export interface WeeklyScheduleItem {
    week: string;
    focus: string;
    tasks: string;
    context?: string;
    dailyBreakdown?: DailyBreakdownItem[];
    resources: string[];
}

export interface DailyBreakdownItem {
    day: string;
    activity: string;
    activityType?: string;
    resources: string[];
}

export interface ProjectItem {
    title: string;
    description: string;
    resources: string[];
}

export interface LearningResourceItem {
    label: string;
    url: string;
}

export interface TimelineItem {
    milestone: string;
    date: string;
}

export interface OpenSourceGuideItem {
    description: string;
    beginnerFriendlyRepos: string[];
    contributionSteps: string[];
}

export interface CommunityLinkItem {
    name: string;
    url: string;
    description: string;
}

export interface CertificationPathItem {
    name: string;
    provider: string;
    estimatedCost: string;
    url: string;
}

export interface ResumeAnalysisResponse {
    score: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    improvementSuggestions: string[];
}

export const aiMentorApi = {
    // --- Test Platform Methods ---
    startTest: async (request: StartTestRequest): Promise<TestAttempt> => {
        const response = await axios.post(`${API_URL}/test/start`, request, { headers: getAuthHeader() });
        return response.data;
    },

    submitTest: async (testAttemptId: string): Promise<TestAttempt> => {
        const response = await axios.post(`${API_URL}/test/submit`, { testAttemptId }, { headers: getAuthHeader() });
        return response.data;
    },

    getTest: async (id: string): Promise<TestAttempt> => {
        const response = await axios.get(`${API_URL}/test/${id}`, { headers: getAuthHeader() });
        return response.data;
    },

    runCode: async (request: RunCodeRequest): Promise<CodeExecutionResult> => {
        const response = await axios.post(`${API_URL}/test/run-code`, request, { headers: getAuthHeader() });
        return response.data;
    },

    submitCode: async (request: SubmitCodeRequest): Promise<SubmitCodeResult> => {
        const response = await axios.post(`${API_URL}/test/submit-code`, request, { headers: getAuthHeader() });
        return response.data;
    },

    saveMCQ: async (request: SaveMCQRequest): Promise<void> => {
        await axios.post(`${API_URL}/test/save-mcq`, request, { headers: getAuthHeader() });
    },

    getHistory: async (): Promise<TestAttempt[]> => {
        const response = await axios.get(`${API_URL}/test/history`, { headers: getAuthHeader() });
        return response.data;
    },

    getTestHistory: async (): Promise<TestHistoryItem[]> => {
        const response = await axios.get(`${API_URL}/test/history`, { headers: getAuthHeader() });
        return response.data;
    },

    // --- Resume & Roadmap Methods ---

    generateRoadmap: async (request: GenerateRoadmapRequest): Promise<CareerRoadmapResponse> => {
        const response = await axios.post(`${API_URL}/aimentor/generate-roadmap`, request, { headers: getAuthHeader() });
        return response.data;
    },

    parseResume: async (file: File): Promise<ResumeProfile> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post(`${API_URL}/resume/parse`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeader()
            }
        });
        return response.data;
    },

    parseResumeStructured: async (file: File): Promise<unknown> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post(`${API_URL}/resume/parse-structured`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeader()
            }
        });
        return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    },

    enhanceResumeSection: async (content: string, instruction: string, targetRole: string): Promise<string> => {
        const response = await axios.post(`${API_URL}/resume/enhance`, {
            content,
            instruction,
            targetRole
        }, { headers: getAuthHeader() });
        return response.data.enhancedContent;
    },

    analyzeResume: async (file: File, targetRole: string): Promise<ResumeAnalysisResponse> => {
        const formData = new FormData();
        formData.append('resume', file);
        formData.append('targetRole', targetRole);

        const response = await axios.post(`${API_URL}/resume/analyze`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeader()
            }
        });
        return response.data;
    }
};

export default aiMentorApi;
