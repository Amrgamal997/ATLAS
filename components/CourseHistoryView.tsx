import React from 'react';
import { CourseVersion } from '../types';

export const CourseHistoryView: React.FC<{ history: CourseVersion[]; onBack: () => void }> = ({ history, onBack }) => {
    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8 animate-fade-in-up">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold font-heading text-foreground">Course History</h1>
                <button onClick={onBack} className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-foreground rounded-lg border border-border transition-colors">
                    Back to Editor
                </button>
            </div>

            <div className="bg-surface-1 border border-border rounded-2xl p-6 md:p-8">
                {history.length > 0 ? (
                    <ul className="space-y-4">
                        {history.slice().reverse().map((version) => (
                            <li key={version.version} className="bg-surface-2 border border-border p-4 rounded-lg hover:border-primary/50 transition-colors animate-fade-in-up" style={{ animationDelay: `${(history.length - version.version) * 100}ms`}}>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h2 className="text-xl font-semibold text-primary">Version {version.version}</h2>
                                        <p className="text-sm text-secondary">{version.timestamp} by {version.author}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="px-3 py-1 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors">Restore</button>
                                        <button className="px-3 py-1 bg-surface-1 text-secondary text-sm rounded-md hover:bg-surface-1/80 border border-border transition-colors">View Changes</button>
                                    </div>
                                </div>
                                <p className="mt-2 text-secondary italic">"{version.changesSummary}"</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-secondary">No history available for this course.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
