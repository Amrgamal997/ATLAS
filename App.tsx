import React, { useState, useEffect } from 'react';
import { Course, CourseVersion, CourseConfig } from './types';
import { CourseWizard } from './components/CourseWizard';
import { CourseEditor } from './components/CourseEditor';
import { CourseHistoryView } from './components/CourseHistoryView';
import { LoaderIcon, SparklesIcon } from './components/shared/Icons';
import { generateCourse } from './services/geminiService';

type AppState = 'wizard' | 'generating' | 'editor' | 'history';
type Theme = 'theme-gray-black' | 'theme-gray-white' | 'theme-black-white';

const LoadingScreen: React.FC<{ message: string }> = ({ message }) => (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 text-center animate-fade-in">
        <SparklesIcon className="w-16 h-16 text-primary mb-6 animate-pulse" style={{ animationDuration: '2s' }}/>
        <h2 className="text-3xl font-bold font-heading text-foreground mb-2">Generating Your Course...</h2>
        <p className="text-secondary text-lg mb-8 max-w-md">The AI is crafting your lessons, quizzes, and materials. This may take a few moments.</p>
        <div className="flex items-center text-primary">
             <LoaderIcon className="w-6 h-6 mr-3" />
            <p className="font-semibold">{message}</p>
        </div>
    </div>
);

function App() {
    const [appState, setAppState] = useState<AppState>('wizard');
    const [course, setCourse] = useState<Course | null>(null);
    const [history, setHistory] = useState<CourseVersion[]>([]);
    const [generationMessage, setGenerationMessage] = useState('');
    const [theme, setTheme] = useState<Theme>('theme-gray-black');

    useEffect(() => {
        document.body.className = '';
        document.body.classList.add(theme);
    }, [theme]);

    const handleConfigSubmit = async (config: CourseConfig) => {
        setAppState('generating');
        setGenerationMessage('Warming up the AI engine...');
        try {
            const generatedCourse = await generateCourse(config);
            setCourse(generatedCourse);
            const newHistoryEntry: CourseVersion = {
                version: 1,
                timestamp: new Date().toLocaleString(),
                author: 'AI Generator v1.0',
                changesSummary: 'Initial course generation.',
                courseData: generatedCourse,
            };
            setHistory([newHistoryEntry]);
            setAppState('editor');
        } catch (error) {
            console.error(error);
            // Handle error state appropriately, maybe show an error message
            setAppState('wizard');
        }
    };
    
    const handleNewCourse = () => {
        setCourse(null);
        setHistory([]);
        setAppState('wizard');
    };

    const renderView = () => {
        switch (appState) {
            case 'wizard':
                return <CourseWizard onConfigSubmit={handleConfigSubmit} />;
            case 'generating':
                return (
                    <>
                        <div className="opacity-20 blur-sm">
                           <CourseWizard onConfigSubmit={handleConfigSubmit} />
                        </div>
                        <LoadingScreen message={generationMessage}/>
                    </>
                );
            case 'editor':
                return course ? (
                    <CourseEditor 
                        course={course} 
                        onNewCourse={handleNewCourse} 
                        onViewHistory={() => setAppState('history')}
                        currentTheme={theme}
                        onSetTheme={setTheme}
                    />
                 ) : null;
            case 'history':
                return <CourseHistoryView history={history} onBack={() => setAppState('editor')} />;
            default:
                return null;
        }
    }

    return (
        <main className="min-h-screen transition-colors duration-500">
            {renderView()}
        </main>
    );
}

export default App;
