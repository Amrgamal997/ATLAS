// FIX: Corrected the import statement for React.
import React from 'react';
import { CourseConfig, AudienceLevel, TeachingStyle, MediaMix, VoiceStyle } from '../types';
import { SparklesIcon, ChevronRightIcon } from './shared/Icons';

const initialConfig: CourseConfig = {
    title: '',
    goal: '',
    audience: { description: 'Beginners in the field', level: AudienceLevel.BEGINNER },
    estimatedLength: '3 hours',
    sources: { google: true, youtube: true, academic: false, userUploaded: false },
    tone: { teachingStyle: TeachingStyle.HANDS_ON, mediaMix: MediaMix.VIDEO_SLIDES_QUIZZES, voiceStyle: VoiceStyle.CONVERSATIONAL },
    curriculum: { lessonCount: 10, mandatoryTopics: '', excludedTopics: '', assessments: true, downloadables: true },
    monetization: { price: '$49', keywords: '' }
};

const STEPS = ['Brief', 'Source & Tone', 'Curriculum', 'Review'];

export const CourseWizard: React.FC<{ onConfigSubmit: (config: CourseConfig) => void }> = ({ onConfigSubmit }) => {
    const [step, setStep] = React.useState(0);
    const [config, setConfig] = React.useState<CourseConfig>(initialConfig);
    const [error, setError] = React.useState<string | null>(null);

    const updateConfig = React.useCallback(<K extends keyof CourseConfig>(key: K, value: CourseConfig[K]) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    }, []);
    
    const updateNestedConfig = React.useCallback(<K extends keyof CourseConfig, SK extends keyof CourseConfig[K]>(key: K, subkey: SK, value: CourseConfig[K][SK]) => {
        setConfig(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [subkey]: value
            }
        }));
    }, []);

    const handleNext = () => {
        if (step === 0 && !config.goal.trim()) {
            setError("The main course goal is required to proceed.");
            return;
        }
        setError(null);
        if (step < STEPS.length - 1) {
            setStep(s => s + 1);
        } else {
            onConfigSubmit(config);
        }
    };

    const renderStepContent = () => {
        switch (step) {
            case 0: return <StepBrief config={config} updateConfig={updateConfig} updateNestedConfig={updateNestedConfig} />;
            case 1: return <StepSourceTone config={config} updateNestedConfig={updateNestedConfig} />;
            case 2: return <StepCurriculum config={config} updateNestedConfig={updateNestedConfig} />;
            case 3: return <StepReview config={config} />;
            default: return null;
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-4 md:p-8 animate-fade-in-up">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-heading text-foreground">Create Your Course</h1>
                <p className="text-secondary mt-2">Let's define the blueprint for your AI-powered course.</p>
            </div>

            <div className="bg-surface-1 border border-border rounded-2xl p-6 md:p-10 shadow-xl">
                <WizardProgress currentStep={step} />
                <div className="mt-10 min-h-[300px]">
                    {renderStepContent()}
                </div>
            </div>
            
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mt-6 text-center" role="alert">
                    {error}
                </div>
            )}

            <div className="flex justify-between mt-8">
                <button
                    onClick={() => setStep(s => Math.max(0, s - 1))}
                    disabled={step === 0}
                    className="px-6 py-2 bg-surface-2 hover:bg-surface-2/80 text-secondary rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    Back
                </button>
                <button
                    onClick={handleNext}
                    className="px-8 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 focus:ring-4 focus:ring-primary/30 flex items-center gap-2 transition-all transform hover:scale-105"
                >
                    {step === STEPS.length - 1 ? <SparklesIcon className="w-5 h-5"/> : null}
                    {step === STEPS.length - 1 ? 'Generate Course' : 'Next Step'}
                    {step < STEPS.length - 1 ? <ChevronRightIcon className="w-4 h-4" /> : null}
                </button>
            </div>
        </div>
    );
};

const WizardProgress: React.FC<{ currentStep: number }> = ({ currentStep }) => (
    <div className="flex items-center justify-between">
        {STEPS.map((name, index) => (
            <React.Fragment key={name}>
                <div className="flex flex-col items-center text-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${currentStep >= index ? 'bg-primary border-primary text-primary-foreground' : 'bg-surface-2 border-border text-secondary'}`}>
                        {currentStep > index ? '✔' : index + 1}
                    </div>
                    <p className={`mt-2 text-xs font-medium transition-colors ${currentStep >= index ? 'text-primary' : 'text-secondary'}`}>{name}</p>
                </div>
                {index < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-4 transition-colors ${currentStep > index ? 'bg-primary' : 'bg-border'}`} />}
            </React.Fragment>
        ))}
    </div>
);

const FormItem: React.FC<{ label: string; children: React.ReactNode; htmlFor?: string }> = ({ label, children, htmlFor }) => (
    <div>
        <label htmlFor={htmlFor} className="block text-sm font-medium text-secondary mb-2">{label}</label>
        {children}
    </div>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full px-4 py-2 bg-surface-2 border border-border rounded-lg text-foreground placeholder:text-secondary/50 focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className="w-full px-4 py-2 bg-surface-2 border border-border rounded-lg text-foreground placeholder:text-secondary/50 focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2 bg-surface-2 border border-border rounded-lg text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
);

const Checkbox: React.FC<{ label: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-3 p-3 bg-surface-2 border border-border rounded-lg hover:border-primary/50 cursor-pointer transition-colors">
        <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-border bg-surface-1 text-primary focus:ring-primary" />
        <span className="text-secondary">{label}</span>
    </label>
);

const StepBrief: React.FC<{ config: CourseConfig, updateConfig: Function, updateNestedConfig: Function }> = ({ config, updateConfig, updateNestedConfig }) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <FormItem label="Course Title (optional, AI can generate one)" htmlFor="title">
                <Input type="text" id="title" value={config.title} onChange={(e) => updateConfig('title', e.target.value)} placeholder="e.g., Introduction to React for Beginners" />
            </FormItem>
            <FormItem label="What will a student be able to DO after this course? (Required)" htmlFor="goal">
                <TextArea id="goal" value={config.goal} onChange={(e) => updateConfig('goal', e.target.value)} rows={3} placeholder="e.g., Build and deploy a complete web application using the MERN stack." required />
            </FormItem>
            <FormItem label="Target Audience Description" htmlFor="audienceDesc">
                <Input type="text" id="audienceDesc" value={config.audience.description} onChange={(e) => updateNestedConfig('audience', 'description', e.target.value)} placeholder="e.g., Aspiring web developers with basic HTML/CSS knowledge." />
            </FormItem>
            <FormItem label="Audience Skill Level" htmlFor="audienceLevel">
                <Select id="audienceLevel" value={config.audience.level} onChange={(e) => updateNestedConfig('audience', 'level', e.target.value)}>
                    {Object.values(AudienceLevel).map(level => <option key={level} value={level}>{level}</option>)}
                </Select>
            </FormItem>
        </div>
    );
};

const StepSourceTone: React.FC<{ config: CourseConfig, updateNestedConfig: Function }> = ({ config, updateNestedConfig }) => {
    return (
        <div className="space-y-8 animate-fade-in">
             <div>
                <h3 className="text-lg font-semibold text-foreground mb-3">Source Selection</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Checkbox label="Google Web & Blogs" checked={config.sources.google} onChange={e => updateNestedConfig('sources', 'google', e.target.checked)} />
                    <Checkbox label="YouTube Transcripts" checked={config.sources.youtube} onChange={e => updateNestedConfig('sources', 'youtube', e.target.checked)} />
                    <Checkbox label="Academic / Whitepapers" checked={config.sources.academic} onChange={e => updateNestedConfig('sources', 'academic', e.target.checked)} />
                    <Checkbox label="User-Uploaded Only" checked={config.sources.userUploaded} onChange={e => updateNestedConfig('sources', 'userUploaded', e.target.checked)} />
                </div>
            </div>
             <div>
                <h3 className="text-lg font-semibold text-foreground mb-3">Tone & Format</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormItem label="Teaching Style" htmlFor="teachingStyle">
                        <Select id="teachingStyle" value={config.tone.teachingStyle} onChange={e => updateNestedConfig('tone', 'teachingStyle', e.target.value)}>
                            {Object.values(TeachingStyle).map(style => <option key={style} value={style}>{style}</option>)}
                        </Select>
                    </FormItem>
                    <FormItem label="Voice Style" htmlFor="voiceStyle">
                        <Select id="voiceStyle" value={config.tone.voiceStyle} onChange={e => updateNestedConfig('tone', 'voiceStyle', e.target.value)}>
                            {Object.values(VoiceStyle).map(style => <option key={style} value={style}>{style}</option>)}
                        </Select>
                    </FormItem>
                </div>
            </div>
        </div>
    );
};

const StepCurriculum: React.FC<{ config: CourseConfig, updateNestedConfig: Function }> = ({ config, updateNestedConfig }) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <FormItem label="Number of Lessons" htmlFor="lessonCount">
                <Input type="number" id="lessonCount" value={config.curriculum.lessonCount} onChange={e => updateNestedConfig('curriculum', 'lessonCount', parseInt(e.target.value, 10))} min="1" />
            </FormItem>
            <FormItem label="Mandatory Topics (comma-separated)" htmlFor="mandatoryTopics">
                <Input type="text" id="mandatoryTopics" value={config.curriculum.mandatoryTopics} onChange={e => updateNestedConfig('curriculum', 'mandatoryTopics', e.target.value)} placeholder="e.g., State Management, API Integration" />
            </FormItem>
            <FormItem label="Excluded Topics (comma-separated)" htmlFor="excludedTopics">
                <Input type="text" id="excludedTopics" value={config.curriculum.excludedTopics} onChange={e => updateNestedConfig('curriculum', 'excludedTopics', e.target.value)} placeholder="e.g., Class Components, jQuery" />
            </FormItem>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <Checkbox label="Include Assessments" checked={config.curriculum.assessments} onChange={e => updateNestedConfig('curriculum', 'assessments', e.target.checked)} />
                <Checkbox label="Add Downloadable Assets" checked={config.curriculum.downloadables} onChange={e => updateNestedConfig('curriculum', 'downloadables', e.target.checked)} />
            </div>
        </div>
    );
};

const StepReview: React.FC<{ config: CourseConfig }> = ({ config }) => {
    return (
        <div className="animate-fade-in space-y-6">
            <h2 className="text-2xl font-bold font-heading text-foreground text-center">Review & Generate</h2>
            <p className="text-secondary text-center mb-6">Confirm your course configuration below. When you're ready, the AI will begin crafting your content.</p>
            <div className="space-y-3 text-sm bg-surface-2 p-6 rounded-lg border border-border">
                <p><strong className="text-foreground">Goal:</strong> {config.goal}</p>
                <p><strong className="text-foreground">Audience:</strong> {config.audience.description} ({config.audience.level})</p>
                <p><strong className="text-foreground">Lessons:</strong> ~{config.curriculum.lessonCount} lessons</p>
                <p><strong className="text-foreground">Sources:</strong> {Object.entries(config.sources).filter(([,v]) => v).map(([k]) => k).join(', ') || 'None'}</p>
                <p><strong className="text-foreground">Style:</strong> {config.tone.teachingStyle}, {config.tone.voiceStyle}</p>
            </div>
        </div>
    );
};

export default CourseWizard;