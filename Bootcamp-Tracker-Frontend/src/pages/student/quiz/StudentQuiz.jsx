import React, { useState, useEffect } from 'react';
import { 
    Clock, 
    HelpCircle, 
    ChevronLeft, 
    ChevronRight, 
    Flag, 
    BookOpen,
    Trophy,
    Play,
    Timer,
    CheckCircle,
    AlertCircle,
    ShieldAlert
} from 'lucide-react';
import { useRef } from 'react';
import { 
    useGetAvailableQuizzesQuery, 
    useGetQuizByIdQuery,
    // useSubmitQuizAttemptMutation
} from '../../../features/student/studentApi';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Breadcrumbs from '../../../components/common/Breadcrumbs';

const StudentQuiz = () => {
    const [status, setStatus] = useState('list'); // 'list', 'join', 'active', 'finished'
    const [selectedQuizId, setSelectedQuizId] = useState(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [violations, setViolations] = useState(0);
    const [showViolationWarning, setShowViolationWarning] = useState(false);
    const containerRef = useRef(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [answers, setAnswers] = useState({});
    const [flagged, setFlagged] = useState({});

    // Fetch available quizzes
    const { data: quizzesResponse, isLoading: quizzesLoading, isError } = useGetAvailableQuizzesQuery();
    const quizzes = quizzesResponse?.data || [];

    // Fetch selected quiz details (only when a quiz is selected)
    const { data: quizDetailResponse, isLoading: quizLoading } = useGetQuizByIdQuery(selectedQuizId, {
        skip: !selectedQuizId,
    });
    const quizData = quizDetailResponse?.data;

    // Quiz Submission Mutation
    // const [submitQuizAttempt] = useSubmitQuizAttemptMutation();

    const handleFinishQuiz = async () => {
        const timeSpent = quizData ? (quizData.timeLimit * 60) - timeLeft : 0;

        try {
            await submitQuizAttempt({
                quizId: selectedQuizId,
                answers: answers,
                timeSpent: timeSpent
            }).unwrap();
        } catch (err) {
            console.error("Failed to submit quiz attempt:", err);
        }

        setStatus('finished');
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(err => console.error(err));
        }
    };

    // Timer Logic
    useEffect(() => {
        let timer;
        if (status === 'active' && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (status === 'active' && timeLeft === 0) {
            setStatus('finished');
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(err => console.error(err));
            }
        }
        return () => clearInterval(timer);
    }, [status, timeLeft]);

    // Fullscreen and Exit Prevention Logic
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden' && status === 'active') {
                setViolations(prev => prev + 1);
                handleFinishQuiz();
            }
        };

        const handleBeforeUnload = (e) => {
            if (status === 'active') {
                e.preventDefault();
                e.returnValue = ''; 
            }
        };

        const handleContextMenu = (e) => {
            if (status === 'active') e.preventDefault();
        };

        const handleKeyDown = (e) => {
            if (status === 'active') {
                if (e.key === 'F5' || (e.ctrlKey && e.key === 'r')) {
                    e.preventDefault();
                }
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('beforeunload', handleBeforeUnload);
        document.addEventListener('contextmenu', handleContextMenu);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('beforeunload', handleBeforeUnload);
            document.removeEventListener('contextmenu', handleContextMenu);
            window.removeEventListener('keydown', handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    const enterFullscreen = () => {
        const element = containerRef.current || document.documentElement;
        if (element.requestFullscreen) {
            element.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAnswer = (questionId, optionId) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    };

    const toggleFlag = (questionId) => {
        setFlagged(prev => ({ ...prev, [questionId]: !prev[questionId] }));
    };

    const handleSelectQuiz = (quizId) => {
        setSelectedQuizId(quizId);
        setStatus('join');
        setAnswers({});
        setFlagged({});
        setCurrentQuestionIndex(0);
    };

    const handleStartQuiz = () => {
        if (quizData) {
            setTimeLeft(quizData.timeLimit * 60);
            setStatus('active');
            enterFullscreen();
        }
    };

    // Handle start quiz


    // ── LIST VIEW ──
    if (status === 'list') {
        if (quizzesLoading) return <LoadingScreen variant="contained" text="Loading assessments..." />;

        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
                <Breadcrumbs />
                
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
                        <Trophy size={24} className="text-blue-600" />
                        Assessments
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Select an active quiz to begin your evaluation.</p>
                </div>

                {isError && (
                    <div className="bg-rose-50 text-rose-700 p-4 rounded-lg flex items-center gap-3 mb-6 border border-rose-200">
                        <AlertCircle size={20} />
                        <p className="text-sm">Failed to retrieve assessments. Please refresh the page.</p>
                    </div>
                )}

                {quizzes.length === 0 && !isError ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-sm">
                        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BookOpen size={24} className="text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">No Assessments</h3>
                        <p className="text-slate-500 text-sm mt-1">There are currently no quizzes assigned to you.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.map((quiz) => (
                            <div 
                                key={quiz._id}
                                onClick={() => !quiz.isAttempted && handleSelectQuiz(quiz._id)}
                                className={`bg-white rounded-xl p-6 border transition-all ${
                                    quiz.isAttempted 
                                    ? 'border-slate-200 opacity-60 bg-slate-50 cursor-default' 
                                    : 'border-slate-200 hover:border-blue-400 shadow-sm hover:shadow cursor-pointer'
                                }`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2.5 rounded-lg border ${
                                            quiz.isAttempted ? 'bg-slate-100 border-slate-200' : 'bg-blue-50 border-blue-100'
                                        }`}>
                                            <BookOpen size={20} className={quiz.isAttempted ? 'text-slate-400' : 'text-blue-600'} />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-medium text-slate-900 leading-tight">{quiz.title}</h3>
                                            <p className="text-xs font-medium text-slate-500 mt-0.5">{quiz.subject}</p>
                                        </div>
                                    </div>
                                    {quiz.isAttempted && (
                                        <div className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded text-xs font-medium border border-slate-200 flex items-center gap-1">
                                            <CheckCircle size={14} /> Submitted
                                        </div>
                                    )}
                                </div>
                                
                                {quiz.description && (
                                    <p className="text-sm text-slate-600 mb-6 line-clamp-2">{quiz.description}</p>
                                )}

                                <div className="flex items-center gap-4 text-slate-500 text-sm mb-6 border-t border-slate-100 pt-4">
                                    <div className="flex items-center gap-1.5">
                                        <Clock size={16} />
                                        <span>{quiz.timeLimit} mins</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <HelpCircle size={16} />
                                        <span>{quiz.questions?.length || 0} questions</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-auto">
                                    <span className="text-xs text-slate-500">Instructor: {quiz.createdBy?.name || 'Assigned'}</span>
                                    {!quiz.isAttempted && (
                                        <span className="text-sm font-medium text-blue-600 flex items-center gap-1 hover:text-blue-700">
                                            Begin <ChevronRight size={16} />
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // ── JOIN VIEW ──
    if (status === 'join') {
        if (quizLoading || !quizData) return <LoadingScreen variant="contained" text="Preparing details..." />;

        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-white w-full max-w-md rounded-xl border border-slate-200 shadow-lg p-8 relative">
                    <button 
                        onClick={() => { setStatus('list'); setSelectedQuizId(null); }}
                        className="absolute top-6 left-6 text-slate-400 hover:text-slate-600"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    
                    <div className="text-center mb-8 pt-6">
                        <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Timer className="text-blue-600 w-8 h-8" />
                        </div>
                        <h1 className="text-2xl font-semibold text-slate-900">{quizData.title}</h1>
                        <p className="text-sm text-slate-500 mt-1">{quizData.subject}</p>
                    </div>
                    
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-8 space-y-4 text-sm text-slate-700">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500 font-medium">Time Limit</span>
                            <span className="font-semibold">{quizData.timeLimit} Minutes</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500 font-medium">Questions</span>
                            <span className="font-semibold">{quizData.questions?.length || 0} Items</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500 font-medium">Instructor</span>
                            <span className="font-semibold">{quizData.createdBy?.name || 'Assigned'}</span>
                        </div>
                    </div>

                    <button 
                        onClick={handleStartQuiz}
                        className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium shadow-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                        <Play size={18} fill="currentColor" />
                        Start Assessment
                    </button>
                    
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-xs text-center flex items-center gap-2 justify-center">
                        <AlertCircle size={14} /> Attention: Timer starts immediately
                    </div>
                </div>
            </div>
        );
    }

    // ── ACTIVE / FINISHED ──
    if (!quizData || !quizData.questions || quizData.questions.length === 0) {
        return <LoadingScreen variant="contained" text="Loading questions..." />;
    }

    const currentQuestion = quizData.questions[currentQuestionIndex];

    if (status === 'finished') {
        const answeredCount = Object.keys(answers).length;
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-white w-full max-w-sm rounded-xl border border-slate-200 shadow-lg p-10 text-center">
                    <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="text-emerald-500 w-8 h-8" />
                    </div>
                    <h1 className="text-xl font-semibold text-slate-900 mb-2">Assessment Submitted</h1>
                    <p className="text-slate-500 text-sm mb-8 border-b border-slate-100 pb-8">
                        You responded to {answeredCount} of {quizData.questions.length} questions.
                    </p>
                    <button 
                        onClick={() => { setStatus('list'); setSelectedQuizId(null); }}
                        className="w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium text-sm hover:bg-slate-800 transition-colors"
                    >
                        Return to List
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="min-h-screen bg-slate-50 flex flex-col font-sans">
            {status === 'active' && (
                <style>
                    {`
                        aside, nav, header, .sidebar, .navbar { display: none !important; }
                        main { padding: 0 !important; margin: 0 !important; max-width: 100vw !important; width: 100% !important; }
                        #root > div { height: 100vh !important; overflow: hidden !important; }
                    `}
                </style>
            )}

            {/* Sub-modals for active quiz logic */}
            {status === 'active' && !isFullscreen && (
                <div className="fixed inset-0 z-[9999] bg-slate-900/80 flex items-center justify-center p-6">
                    <div className="bg-white max-w-sm w-full rounded-xl p-8 text-center shadow-xl">
                        <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
                            <AlertCircle className="text-rose-600 w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-900 mb-2">Fullscreen Required</h2>
                        <p className="text-slate-500 text-sm mb-6">
                            This assessment must be taken in fullscreen mode to ensure testing integrity.
                        </p>
                        <button 
                            onClick={enterFullscreen}
                            className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 hover:bg-blue-700"
                        >
                            <Play size={16} /> Re-enter Fullscreen
                        </button>
                    </div>
                </div>
            )}

            {status === 'active' && showViolationWarning && (
                <div className="fixed inset-0 z-[10000] bg-rose-600/95 flex items-center justify-center p-6">
                    <div className="bg-white max-w-md w-full rounded-xl p-8 shadow-2xl">
                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
                                <ShieldAlert className="text-rose-600 w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900 leading-tight">Integrity Violation</h2>
                                <p className="text-sm font-medium text-rose-600 mt-0.5">{violations} warnings recorded</p>
                            </div>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6">
                            Focus must remain on the assessment window. Exiting fullscreen or shifting focus constitutes an integrity violation and has been logged.
                        </p>
                        <button 
                            onClick={() => setShowViolationWarning(false)}
                            className="w-full py-3 bg-rose-600 text-white rounded-lg font-medium text-sm hover:bg-rose-700"
                        >
                            Acknowledge
                        </button>
                    </div>
                </div>
            )}

            {/* Quiz Navigation Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-50">
                <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-800">{quizData.title}</span>
                    <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-100 rounded border border-slate-200">{quizData.subject}</span>
                </div>
                
                <div className="bg-rose-50 text-rose-700 px-4 py-1.5 rounded-full flex items-center gap-2 text-sm font-medium border border-rose-200 shadow-sm">
                    <Clock size={16} />
                    {formatTime(timeLeft)}
                </div>
            </header>

            {/* Main Quiz Area */}
            <main className="flex-1 flex flex-col justify-center pb-32 px-6 overflow-y-auto">
                <div className="w-full max-w-4xl mx-auto">
                    <div className="mb-8 flex items-end justify-between border-b border-slate-200 pb-6">
                        <h2 className="text-2xl font-semibold text-slate-800 flex gap-4">
                            <span className="text-slate-300">Q{currentQuestionIndex + 1}.</span> 
                            {currentQuestion.text}
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {currentQuestion.type === 'short-answer' ? (
                            <div className="py-4">
                                <input 
                                    type="text" 
                                    className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-lg transition-all shadow-sm"
                                    value={answers[currentQuestion._id || currentQuestionIndex] || ''} 
                                    onChange={(e) => handleAnswer(currentQuestion._id || currentQuestionIndex, e.target.value)}
                                    placeholder="Type your answer here..."
                                    autoFocus
                                />
                            </div>
                        ) : currentQuestion.type === 'paragraph' ? (
                            <div className="py-4">
                                <textarea 
                                    className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-lg transition-all shadow-sm min-h-[220px]"
                                    value={answers[currentQuestion._id || currentQuestionIndex] || ''} 
                                    onChange={(e) => handleAnswer(currentQuestion._id || currentQuestionIndex, e.target.value)}
                                    placeholder="Type your detailed answer here..."
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {currentQuestion.options?.map((opt, idx) => {
                                    const isSelected = answers[currentQuestion._id || currentQuestionIndex] === (opt._id || idx);
                                    return (
                                        <button
                                            key={opt._id || idx}
                                            onClick={() => handleAnswer(currentQuestion._id || currentQuestionIndex, opt._id || idx)}
                                            className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 text-left transition-all ${
                                                isSelected
                                                ? 'bg-blue-50 border-blue-500 ring-4 ring-blue-100'
                                                : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold shrink-0 ${
                                                isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className={`text-lg ${isSelected ? 'text-slate-900 font-semibold' : 'text-slate-700 font-medium'}`}>
                                                {opt.text}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Quiz Footer */}
            <footer className="fixed bottom-0 w-full bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-between z-50">
                <div className="flex items-center gap-6 max-w-4xl mx-auto w-full">
                    <button 
                        disabled={currentQuestionIndex === 0}
                        onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                        className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40 transition-colors"
                    >
                        <ChevronLeft size={18} /> Previous
                    </button>

                    <div className="flex-1 flex justify-center">
                        <span className="text-sm font-medium text-slate-500">
                            {currentQuestionIndex + 1} of {quizData.questions.length}
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => toggleFlag(currentQuestion._id || currentQuestionIndex)}
                            className={`p-2 rounded hover:bg-slate-100 transition-colors ${flagged[currentQuestion._id || currentQuestionIndex] ? 'text-amber-500' : 'text-slate-400'}`}
                            title="Flag for review"
                        >
                            <Flag size={20} fill={flagged[currentQuestion._id || currentQuestionIndex] ? "currentColor" : "none"} />
                        </button>
                        
                        <button 
                            onClick={() => {
                                if (currentQuestionIndex < quizData.questions.length - 1) {
                                    setCurrentQuestionIndex(prev => prev + 1);
                                } else {
                                    handleFinishQuiz();
                                }
                            }}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                            {currentQuestionIndex < quizData.questions.length - 1 ? (
                                <>Next <ChevronRight size={18} /></>
                            ) : (
                                <>Submit <CheckCircle size={18} /></>
                            )}
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default StudentQuiz;
