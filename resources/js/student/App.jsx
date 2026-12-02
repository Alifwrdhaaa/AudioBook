import React, { useCallback, useEffect, useState } from 'react';
import { AudioEngineProvider } from './context/AudioEngineContext';
import TopNavbar from './components/TopNavbar';
import StickyAudioPlayer from './components/StickyAudioPlayer';
import ModuleHubView from './views/ModuleHubView';
import ModuleJourneyView from './views/ModuleJourneyView';
import LeaderboardView from './views/LeaderboardView';

function parseLocation(routeContext) {
    const pathname = window.location.pathname;
    const searchParams = new URLSearchParams(window.location.search);

    if (pathname.startsWith('/student/leaderboard')) {
        return { view: 'leaderboard' };
    }

    const moduleMatch = pathname.match(/^\/student\/modules\/([^/?#]+)/);
    if (moduleMatch) {
        return {
            view: 'module',
            slug: decodeURIComponent(moduleMatch[1]),
            stage: searchParams.get('stage') || routeContext?.stage || 'home',
            materialId: routeContext?.materialId || null,
            quizId: routeContext?.quizId || null,
        };
    }

    if (
        (pathname.startsWith('/student/materials/') ||
            pathname.startsWith('/student/quizzes/') ||
            pathname.startsWith('/student/subjects/')) &&
        routeContext?.moduleSlug
    ) {
        return {
            view: 'module',
            slug: routeContext.moduleSlug,
            stage: routeContext.stage || 'home',
            materialId: routeContext.materialId || null,
            quizId: routeContext.quizId || null,
        };
    }

    return {
        view: 'dashboard',
        day: searchParams.get('day') || routeContext?.day || null,
    };
}

export default function App({ initialData }) {
    const [student, setStudent] = useState(initialData?.student || null);
    const [currentPath, setCurrentPath] = useState(() => window.location.pathname + window.location.search);
    const [routeState, setRouteState] = useState(() => parseLocation(initialData?.routeContext));

    const navigate = useCallback((toPath) => {
        if (toPath !== window.location.pathname + window.location.search) {
            window.history.pushState({}, '', toPath);
        }
        setCurrentPath(toPath);
        setRouteState(parseLocation({}));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    useEffect(() => {
        const onPopState = () => {
            setCurrentPath(window.location.pathname + window.location.search);
            setRouteState(parseLocation({}));
        };
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, []);

    return (
        <AudioEngineProvider>
            <div className="min-h-screen flex flex-col bg-sb-paper text-sb-ink">
                <TopNavbar
                    student={student}
                    currentPath={currentPath}
                    onNavigate={navigate}
                    csrfToken={initialData?.csrfToken || ''}
                    logoutUrl={initialData?.logoutUrl || '/student/logout'}
                />

                <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-44 md:pb-28">
                    {routeState.view === 'leaderboard' && <LeaderboardView onNavigate={navigate} />}

                    {routeState.view === 'module' && (
                        <ModuleJourneyView
                            key={routeState.slug}
                            slug={routeState.slug}
                            initialStage={routeState.stage}
                            initialMaterialId={routeState.materialId}
                            initialQuizId={routeState.quizId}
                            onNavigate={navigate}
                            onStudentSync={setStudent}
                        />
                    )}

                    {routeState.view === 'dashboard' && (
                        <ModuleHubView
                            initialDay={routeState.day}
                            onNavigate={navigate}
                            onStudentSync={setStudent}
                        />
                    )}
                </main>

                <StickyAudioPlayer />
            </div>
        </AudioEngineProvider>
    );
}

