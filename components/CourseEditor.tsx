import React, { useState } from 'react';
import { Course, Module, Lesson } from '../types';
// FIX: Imported SparklesIcon to be used in the WelcomeScreen component.
import { DragHandleIcon, PlusIcon, EditIcon, DeleteIcon, ExportIcon, SunIcon, MoonIcon, ContrastIcon, SparklesIcon } from './shared/Icons';

type Theme = 'theme-gray-black' | 'theme-gray-white' | 'theme-black-white';

const ThemeSwitcher: React.FC<{ currentTheme: Theme; onSetTheme: (theme: Theme) => void }> = ({ currentTheme, onSetTheme }) => {
    const themes: { name: Theme, icon: React.FC<any> }[] = [
        { name: 'theme-gray-black', icon: MoonIcon },
        { name: 'theme-gray-white', icon: SunIcon },
        { name: 'theme-black-white', icon: ContrastIcon },
    ];
    return (
        <div className="flex items-center gap-2 p-1 bg-surface-2 rounded-full border border-border">
            {themes.map(({ name, icon: Icon }) => (
                <button
                    key={name}
                    onClick={() => onSetTheme(name)}
                    className={`p-2 rounded-full transition-colors ${currentTheme === name ? 'bg-primary text-primary-foreground' : 'text-secondary hover:text-foreground'}`}
                    aria-label={`Switch to ${name.replace('theme-', '')} theme`}
                >
                    <Icon className="w-5 h-5" />
                </button>
            ))}
        </div>
    );
};

export const CourseEditor: React.FC<{
    course: Course;
    onNewCourse: () => void;
    onViewHistory: () => void;
    currentTheme: Theme;
    onSetTheme: (theme: Theme) => void;
}> = ({ course, onNewCourse, onViewHistory, currentTheme, onSetTheme }) => {
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(course.curriculum[0]?.lessons[0] || null);

    return (
        <div className="flex h-screen bg-background text-foreground font-sans animate-fade-in">
            {/* Sidebar */}
            <aside className="w-80 h-screen flex flex-col bg-surface-1 border-r border-border">
                <header className="p-4 border-b border-border flex-shrink-0">
                    <h1 className="text-xl font-bold font-heading truncate" title={course.overview.title}>{course.overview.title}</h1>
                    <p className="text-xs text-secondary truncate">{course.overview.tagline}</p>
                </header>
                <nav className="flex-grow overflow-y-auto p-4 space-y-4">
                    {course.curriculum.map((module) => (
                        <ModuleView key={module.id} module={module} selectedLesson={selectedLesson} onSelectLesson={setSelectedLesson} />
                    ))}
                </nav>
                <footer className="p-4 border-t border-border flex-shrink-0 flex items-center justify-between">
                     <button onClick={onNewCourse} className="text-sm text-secondary hover:text-foreground transition-colors">New Course</button>
                     <ThemeSwitcher currentTheme={currentTheme} onSetTheme={onSetTheme} />
                </footer>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen">
                <header className="p-4 border-b border-border flex-shrink-0 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold font-heading">{selectedLesson?.title || "Welcome to your Course"}</h2>
                        {selectedLesson && <p className="text-sm text-secondary">Module: {course.curriculum.find(m => m.lessons.some(l => l.id === selectedLesson.id))?.title}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={onViewHistory} className="px-4 py-2 text-sm bg-surface-2 hover:bg-surface-2/80 text-secondary rounded-lg border border-border transition-all">
                            History
                        </button>
                        <button className="px-4 py-2 text-sm bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 flex items-center gap-2 transition-all">
                            <ExportIcon className="w-4 h-4" />
                            Export Course
                        </button>
                    </div>
                </header>
                <div className="flex-grow overflow-y-auto p-8">
                    {selectedLesson ? <LessonContent lesson={selectedLesson} /> : <WelcomeScreen />}
                </div>
            </main>
        </div>
    );
};

const ModuleView: React.FC<{ module: Module; selectedLesson: Lesson | null; onSelectLesson: (lesson: Lesson) => void; }> = ({ module, selectedLesson, onSelectLesson }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-2 rounded-md hover:bg-surface-2 transition-colors">
                <h3 className="font-semibold text-sm text-left">{module.title}</h3>
                <span className={`transform transition-transform ${isOpen ? 'rotate-90' : ''}`}>›</span>
            </button>
            {isOpen && (
                <ul className="mt-2 ml-2 pl-3 border-l border-border space-y-1">
                    {module.lessons.map(lesson => (
                        <li key={lesson.id}>
                            <button
                                onClick={() => onSelectLesson(lesson)}
                                className={`w-full text-left px-2 py-1.5 text-sm rounded transition-colors ${selectedLesson?.id === lesson.id ? 'bg-primary/20 text-primary font-semibold' : 'text-secondary hover:bg-surface-2 hover:text-foreground'}`}
                            >
                                {lesson.title}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const LessonContent: React.FC<{ lesson: Lesson }> = ({ lesson }) => (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in-up">
        <ContentCard title="Learning Objectives">
            <ul className="list-disc list-inside space-y-2 text-secondary">
                {lesson.learningObjectives.map((obj, i) => <li key={i}>{obj}</li>)}
            </ul>
        </ContentCard>

        <ContentCard title="Lesson Script">
            <div className="prose prose-invert max-w-none text-secondary whitespace-pre-wrap leading-relaxed">
                {lesson.script}
            </div>
        </ContentCard>

        <ContentCard title="Slide Deck">
            <ol className="list-decimal list-inside space-y-3 text-secondary">
                {lesson.slideDeckOutline.map(slide => (
                    <li key={slide.id}><span className="font-semibold text-foreground">Slide {slide.slide}:</span> {slide.text}</li>
                ))}
            </ol>
        </ContentCard>

        {lesson.quiz.length > 0 && (
             <ContentCard title="Quiz">
                <div className="space-y-4">
                    {lesson.quiz.map((q, i) => (
                        <div key={q.id} className="p-4 bg-surface-1 border border-border rounded-lg">
                            <p className="font-semibold text-foreground">Q{i+1}: {q.question}</p>
                            <p className="text-sm text-green-400 mt-1">Answer: {q.correctAnswer}</p>
                            <p className="text-xs text-secondary italic mt-1">{q.explanation}</p>
                        </div>
                    ))}
                </div>
            </ContentCard>
        )}
    </div>
);

const ContentCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-surface-1 border border-border rounded-lg">
        <header className="p-4 border-b border-border flex justify-between items-center">
            <h3 className="text-lg font-semibold font-heading">{title}</h3>
            <div className="flex items-center gap-2">
                <button className="p-1.5 text-secondary hover:text-foreground hover:bg-surface-2 rounded-md transition-colors"><EditIcon className="w-4 h-4" /></button>
                <button className="p-1.5 text-secondary hover:text-foreground hover:bg-surface-2 rounded-md transition-colors"><DeleteIcon className="w-4 h-4" /></button>
            </div>
        </header>
        <div className="p-6">{children}</div>
    </div>
);

const WelcomeScreen: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="w-24 h-24 bg-surface-1 rounded-2xl flex items-center justify-center mb-6 border border-border">
            <SparklesIcon className="w-12 h-12 text-primary" />
        </div>
        <h2 className="text-3xl font-bold font-heading text-foreground">Course Loaded Successfully</h2>
        <p className="text-secondary mt-2 max-w-md">Select a lesson from the sidebar to view its content, or use the controls to edit, manage, and export your course.</p>
    </div>
);