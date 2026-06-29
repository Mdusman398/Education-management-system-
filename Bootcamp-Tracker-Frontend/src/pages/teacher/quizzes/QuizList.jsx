import React, { useState } from 'react';
import { 
    Plus, 
    Search, 
    Filter, 
    MoreVertical, 
    Edit, 
    Trash2, 
    Eye,
    ClipboardList,
    Clock,
    Users,
    ChevronRight,
    ArrowRight,
    BarChart2,
    BookOpen
} from 'lucide-react';
import { useGetMyQuizzesQuery, useDeleteQuizMutation } from '../../../features/teacher/teacherApi';
import { useNavigate } from 'react-router-dom';
import LoadingScreen from '../../../components/common/LoadingScreen';
import { toast } from 'react-hot-toast';
import Breadcrumbs from '../../../components/common/Breadcrumbs';

const QuizList = () => {
    const navigate = useNavigate();
    const { data: response, isLoading, isError } = useGetMyQuizzesQuery();
    const [deleteQuiz] = useDeleteQuizMutation();
    const quizzes = response?.data || [];

    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 9;

    const totalPages = Math.ceil(quizzes.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentQuizzes = quizzes.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this assessment?')) {
            try {
                await deleteQuiz(id).unwrap();
                toast.success('Assessment removed successfully.');
            } catch (err) {
                toast.error(err?.data?.message || 'Failed to remove assessment.');
            }
        }
    };

    if (isLoading) return <LoadingScreen text="Loading assessments..." />;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans pb-24">
            <Breadcrumbs />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Assessments</h1>
                    <p className="text-slate-500 mt-1 text-sm">Manage and review all your published and draft quizzes.</p>
                </div>
                
                <button 
                    onClick={() => navigate('create')}
                    className="h-10 px-5 rounded-lg font-medium text-sm bg-blue-600 text-white shadow-sm hover:bg-blue-700 transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                    <Plus size={18} />
                    New Assessment
                </button>
            </div>

            {quizzes.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ClipboardList className="text-slate-400 w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 mb-1">No Assessments</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mb-6 text-sm">
                        You have not created any quizzes yet. Click the button below to build your first assessment.
                    </p>
                    <button 
                        onClick={() => navigate('create')}
                        className="text-blue-600 font-medium text-sm flex items-center gap-1.5 mx-auto hover:text-blue-700 transition-colors group"
                    >
                        Create Assessment 
                        <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {currentQuizzes.map((quiz) => (
                        <div key={quiz._id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col relative overflow-hidden group">

                            <div className="p-6 flex-1">
                                <div className="flex items-start justify-between mb-4 mt-1">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${
                                            quiz.status === 'published' ? 'bg-emerald-50' : 'bg-amber-50'
                                        }`}>
                                            <BookOpen size={20} className={quiz.status === 'published' ? 'text-emerald-600' : 'text-amber-600'} />
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2.5 py-1 rounded text-xs font-medium border ${
                                            quiz.status === 'published' 
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                        }`}>
                                            {quiz.status.charAt(0).toUpperCase() + quiz.status.slice(1)}
                                        </span>
                                    </div>
                                </div>

                                <h3 className="text-lg font-semibold text-slate-900 mb-1 leading-tight group-hover:text-blue-600 transition-colors line-clamp-1">{quiz.title}</h3>
                                <p className="text-slate-500 text-sm line-clamp-2 md:h-10 mb-6">
                                    {quiz.description || 'No description provided.'}
                                </p>

                                <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-100 text-sm">
                                    <div>
                                        <span className="text-xs font-medium text-slate-500 mb-1 block">Duration</span>
                                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                                            <Clock size={16} className="text-slate-400" /> {quiz.timeLimit} mins
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-xs font-medium text-slate-500 mb-1 block">Questions</span>
                                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                                            <ClipboardList size={16} className="text-slate-400" /> {quiz.questions?.length || 0}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-200">
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => navigate(`edit/${quiz._id}`)}
                                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Edit Assessment"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(quiz._id)}
                                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                        title="Delete Assessment"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                
                                {quiz.status === 'published' && (
                                    <button 
                                        className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
                                        title="View Analytical Results"
                                    >
                                        <BarChart2 size={16} /> Results
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
                    <p className="text-sm text-slate-500">
                        Showing <span className="font-medium text-slate-900">{startIndex + 1}</span> to <span className="font-medium text-slate-900">{Math.min(startIndex + ITEMS_PER_PAGE, quizzes.length)}</span> of <span className="font-medium text-slate-900">{quizzes.length}</span> assessments
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button 
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuizList;
