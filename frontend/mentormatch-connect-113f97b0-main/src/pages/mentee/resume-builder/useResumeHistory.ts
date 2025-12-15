import { useState, useCallback } from 'react';
import { ResumeData } from './types';

export const useResumeHistory = (initialState: ResumeData) => {
    const [history, setHistory] = useState<ResumeData[]>([initialState]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const pushState = useCallback((newState: ResumeData) => {
        setHistory(prev => {
            const newHistory = prev.slice(0, currentIndex + 1);
            return [...newHistory, newState];
        });
        setCurrentIndex(prev => prev + 1);
    }, [currentIndex]);

    const undo = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    }, [currentIndex]);

    const redo = useCallback(() => {
        if (currentIndex < history.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    }, [currentIndex, history.length]);

    return {
        state: history[currentIndex],
        pushState,
        undo,
        redo,
        canUndo: currentIndex > 0,
        canRedo: currentIndex < history.length - 1
    };
};
