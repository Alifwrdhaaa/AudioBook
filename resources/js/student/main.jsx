import '../bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootEl = document.getElementById('student-app');
const contextEl = document.getElementById('student-initial-context');

let initialData = {};
if (contextEl && contextEl.textContent) {
    try {
        initialData = JSON.parse(contextEl.textContent);
    } catch {
        initialData = {};
    }
}

if (rootEl) {
    createRoot(rootEl).render(
        <React.StrictMode>
            <App initialData={initialData} />
        </React.StrictMode>
    );
}

