export enum AudienceLevel {
    BEGINNER = 'Beginner',
    INTERMEDIATE = 'Intermediate',
    ADVANCED = 'Advanced',
}

export enum TeachingStyle {
    LECTURE = 'Lecture',
    HANDS_ON = 'Hands-on project',
    CASE_STUDY = 'Case-study',
    BOOTCAMP = 'Bootcamp',
}

export enum MediaMix {
    VIDEO_SLIDES_QUIZZES = 'Video + Slides + Quizzes + Assignments',
    TEXT_PDF_ONLY = 'Text + PDFs only',
}

export enum VoiceStyle {
    FORMAL = 'Formal',
    CONVERSATIONAL = 'Conversational',
    MOTIVATIONAL = 'Motivational',
}

export interface CourseConfig {
    title: string;
    goal: string;
    audience: {
        description: string;
        level: AudienceLevel;
    };
    estimatedLength: string;
    sources: {
        google: boolean;
        youtube: boolean;
        academic: boolean;
        userUploaded: boolean;
    };
    tone: {
        teachingStyle: TeachingStyle;
        mediaMix: MediaMix;
        voiceStyle: VoiceStyle;
    };
    curriculum: {
        lessonCount: number;
        mandatoryTopics: string;
        excludedTopics: string;
        assessments: boolean;
        downloadables: boolean;
    };
    monetization: {
        price: string;
        keywords: string;
    };
}

export interface CourseOverview {
    title: string;
    tagline: string;
    learningOutcomes: string[];
    estimatedCompletionTime: string;
}

export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

export interface Lesson {
    id: string;
    title: string;
    learningObjectives: string[];
    script: string;
    slideDeckOutline: { id: string, slide: number; text: string }[];
    visualPrompts: string[];
    thumbnailCopy: string;
    summary: string;
    quiz: QuizQuestion[];
}

export interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
}

export interface Project {
    title: string;
    brief: string;
    deliverables: string[];
    rubric: string;
}

export interface StudentMaterials {
    handouts: { title: string; content: string }[];
    cheatSheets: { title: string; content: string }[];
}

export interface VideoProductionPack {
    shotList: string[];
    bRollSuggestions: string[];
    onScreenText: string[];
}

export interface SalesAssets {
    salesPageCopy: string;
    promoScript: string;
    socialPosts: { platform: string; content: string }[];
    thumbnailImagePrompts: string[];
}

export interface Citation {
    uri: string;
    title: string;
}

export interface Course {
    overview: CourseOverview;
    curriculum: Module[];
    project?: Project;
    studentMaterials: StudentMaterials;
    videoProductionPack: VideoProductionPack;
    salesAssets: SalesAssets;
    citations: Citation[];
}

export interface CourseVersion {
    version: number;
    timestamp: string;
    author: string;
    changesSummary: string;
    courseData: Course;
}