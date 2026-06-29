import React from 'react';
import AnimatedPage from './AnimatedPage';

export default function Placeholder({ title }) {
    return (
        <AnimatedPage>
            <div className="flex items-center justify-center h-full w-full bg-[var(--color-background)]">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-[var(--color-text-main)] mb-2">{title}</h1>
                    <p className="text-[var(--color-text-muted)]">This module is under construction.</p>
                </div>
            </div>
        </AnimatedPage>
    );
}
