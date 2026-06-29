import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
    ChevronDown, 
    Plus, 
    Trash2, 
    Copy, 
    Image as ImageIcon,
    Save,
    CheckCircle2,
    Globe,
    Zap,
    Move
} from 'lucide-react';
import { useCreateQuizMutation, usePublishQuizMutation } from '../../../features/teacher/teacherApi';
import { useGetAllBootcampsQuery } from '../../../features/bootcamp/bootcampApi';
import { useGetAllDomainsQuery } from '../../../features/domain/domainApi';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';

const CreateQuiz = () => {
    const navigate = useNavigate();
    const { quizId } = useParams();
    const isEditMode = !!quizId;
    const { user } = useSelector(state => state.auth);
    const [createQuiz, { isLoading: isCreating }] = useCreateQuizMutation();
    const [publishQuiz, { isLoading: isPublishing }] = usePublishQuizMutation();

    const [quizData, setQuizData] = useState({
        title: '',
        description: '',
        timeLimit: '',
        settings: {
            shuffle: true,
            public: false,
            immediateResults: true
        },
        thumbnail: null,
        bootcampId: user?.teacherBootcampIds?.[0] || '',
        domainId: user?.teacherDomainIds?.[0] || ''
    });

    const isAdmin = user?.role === 'admin';
    const { data: bootcampsData } = useGetAllBootcampsQuery({});
    const { data: domainsData } = useGetAllDomainsQuery({});

    const bootcamps = isAdmin 
        ? (bootcampsData?.data || []) 
        : (bootcampsData?.data?.filter(b => user?.teacherBootcampIds?.includes(b._id)) || []);
    const domains = isAdmin 
        ? (domainsData?.data || []) 
        : (domainsData?.data?.filter(d => user?.teacherDomainIds?.includes(d._id)) || []);

    const [questions, setQuestions] = useState([
        {
            id: 1,
            type: 'multiple-choice',
            text: 'What is the basic unit of a chemical element?',
            options: [
                { id: 'a1', text: 'Atom', isCorrect: true },
                { id: 'a2', text: 'Molecule', isCorrect: false },
                { id: 'a3', text: 'Proton', isCorrect: false },
                { id: 'a4', text: 'Electron', isCorrect: false }
            ]
        }
    ]);

    const questionTypes = [
        { id: 'short-answer', label: 'Short answer' },
        { id: 'paragraph', label: 'Paragraph' },
        { id: 'multiple-choice', label: 'Multiple choice' },
        { id: 'checkboxes', label: 'Checkboxes' }
    ];

    const handleAddQuestion = () => {
        const newId = questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1;
        setQuestions([...questions, { id: newId, type: 'multiple-choice', text: '', options: [] }]);
    };

    const handleTypeChange = (questionId, newType) => {
        setQuestions(questions.map(q => q.id === questionId ? { ...q, type: newType } : q));
    };

    const handleAddOption = (questionId) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newOptionId = `opt-${Date.now()}`;
                return { ...q, options: [...q.options, { id: newOptionId, text: '', isCorrect: false }] };
            }
            return q;
        }));
    };

    const handleOptionChange = (questionId, optionId, text) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                return {
                    ...q,
                    options: q.options.map(o => o.id === optionId ? { ...o, text } : o)
                };
            }
            return q;
        }));
    };

    const handleSetCorrect = (questionId, optionId) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                return {
                    ...q,
                    options: q.options.map(o => ({ ...o, isCorrect: o.id === optionId }))
                };
            }
            return q;
        }));
    };

    const handleDeleteQuestion = (id) => {
        setQuestions(questions.filter(q => q.id !== id));
    };

    const handleDuplicateQuestion = (question) => {
        const newId = Math.max(...questions.map(q => q.id)) + 1;
        const index = questions.findIndex(q => q.id === question.id);
        const newQuestions = [...questions];
        newQuestions.splice(index + 1, 0, { ...question, id: newId });
        setQuestions(newQuestions);
    };

    const handleSaveDraft = async () => {
        try {
            await createQuiz({
                title: quizData.title,
                timeLimit: Number(quizData.timeLimit),
                description: quizData.description,
                settings: quizData.settings,
                questions,
                bootcampId: quizData.bootcampId,
                domainId: quizData.domainId,
                status: 'draft',
            }).unwrap();
            toast.success('Quiz saved as draft');
            navigate(-1);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save quiz');
        }
    };

    const handlePublish = async () => {
        try {
            await createQuiz({
                title: quizData.title,
                timeLimit: Number(quizData.timeLimit),
                description: quizData.description,
                settings: quizData.settings,
                questions,
                bootcampId: quizData.bootcampId,
                domainId: quizData.domainId,
                status: 'published',
            }).unwrap();
            toast.success('Quiz published successfully');
            navigate(-1);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to publish quiz');
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans pb-24">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Create Assessment</h1>
                    <p className="text-slate-500 mt-1 text-sm">Design and configure a new quiz for your students.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        disabled={isCreating}
                        onClick={handleSaveDraft}
                        className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <Save size={16} />
                        {isCreating ? 'Saving...' : 'Save Draft'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Quiz Title</label>
                            <input 
                                type="text" 
                                value={quizData.title}
                                onChange={(e) => setQuizData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="E.g., Midterm Evaluation"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Bootcamp</label>
                                <div className="relative">
                                    <select 
                                        value={quizData.bootcampId}
                                        onChange={(e) => setQuizData(prev => ({ ...prev, bootcampId: e.target.value }))}
                                        className="w-full appearance-none px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white"
                                    >
                                        <option value="">Select Bootcamp</option>
                                        {bootcamps.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Domain</label>
                                <div className="relative">
                                    <select 
                                        value={quizData.domainId}
                                        onChange={(e) => setQuizData(prev => ({ ...prev, domainId: e.target.value }))}
                                        className="w-full appearance-none px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white"
                                    >
                                        <option value="">Select Domain</option>
                                        {domains.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                            <textarea 
                                rows="3"
                                value={quizData.description}
                                onChange={(e) => setQuizData(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Overview and instructions for students..."
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm resize-none transition-colors"
                            />
                        </div>
                    </div>

                    {/* Questions Builder */}
                    <div className="space-y-4 pt-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-medium text-slate-900">Questions</h2>
                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium border border-slate-200">
                                {questions.length} Total
                            </span>
                        </div>

                        {questions.map((question, qIdx) => (
                            <div key={question.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex gap-4">
                                <div className="pt-2">
                                    <span className="text-sm font-semibold text-slate-400">{qIdx + 1}.</span>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-start gap-4">
                                        <input 
                                            type="text" 
                                            value={question.text}
                                            onChange={(e) => {
                                                const newQuestions = [...questions];
                                                newQuestions[qIdx].text = e.target.value;
                                                setQuestions(newQuestions);
                                            }}
                                            placeholder="Question text"
                                            className="flex-1 px-4 py-2 border border-transparent hover:border-slate-200 focus:border-blue-500 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50 focus:bg-white transition-all text-sm font-medium text-slate-900 placeholder:text-slate-400"
                                        />
                                        <div className="relative w-48 shrink-0">
                                            <select 
                                                value={question.type}
                                                onChange={(e) => handleTypeChange(question.id, e.target.value)}
                                                className="w-full appearance-none px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white text-slate-700"
                                            >
                                                {questionTypes.map(type => (
                                                    <option key={type.id} value={type.id}>{type.label}</option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {(question.type === 'multiple-choice' || question.type === 'checkboxes') && (
                                        <div className="space-y-2 mt-4 pl-2">
                                            {question.options.map((option) => (
                                                <div key={option.id} className="flex items-center gap-3">
                                                    <button 
                                                        onClick={() => handleSetCorrect(question.id, option.id)}
                                                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                                            option.isCorrect 
                                                            ? 'border-emerald-500 bg-emerald-500 text-white' 
                                                            : 'border-slate-300 hover:border-emerald-500 focus:ring-2 focus:ring-emerald-200'
                                                        }`}
                                                    >
                                                        {option.isCorrect && <CheckCircle2 size={12} strokeWidth={3} />}
                                                    </button>
                                                    
                                                    <input 
                                                        type="text" 
                                                        value={option.text}
                                                        onChange={(e) => handleOptionChange(question.id, option.id, e.target.value)}
                                                        className={`flex-1 px-3 py-1.5 border-b focus:border-blue-500 outline-none text-sm transition-colors ${
                                                            option.isCorrect ? 'border-slate-300 bg-emerald-50/30' : 'border-transparent hover:border-slate-200 bg-transparent'
                                                        }`}
                                                        placeholder="Option..."
                                                    />
                                                </div>
                                            ))}
                                            <div className="pt-2 pl-8">
                                                <button 
                                                    onClick={() => handleAddOption(question.id)}
                                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                                >
                                                    <Plus size={14} /> Add Option
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 mt-4">
                                        <button 
                                            onClick={() => handleDuplicateQuestion(question)}
                                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                                            title="Duplicate"
                                        >
                                            <Copy size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteQuestion(question.id)}
                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button 
                            onClick={handleAddQuestion}
                            className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-slate-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium"
                        >
                            <Plus size={18} /> Add Question
                        </button>
                    </div>
                </div>

                {/* Sidebar Settings */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-8">
                        <h3 className="text-sm font-medium text-slate-900 mb-6">Configuration</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Time Limit</label>
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="number" 
                                        value={quizData.timeLimit}
                                        onChange={(e) => setQuizData(prev => ({ ...prev, timeLimit: e.target.value }))}
                                        className="w-24 px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                                        placeholder="Min"
                                    />
                                    <span className="text-sm text-slate-500">Minutes</span>
                                </div>
                            </div>
                            
                            <hr className="border-slate-100 my-4" />

                            <label className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                                    <Move size={16} className="text-slate-400 group-hover:text-blue-500" /> Shuffle Options
                                </div>
                                <div className="relative inline-flex items-center">
                                    <input type="checkbox" defaultChecked className="sr-only peer" />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                </div>
                            </label>

                            <label className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                                    <Globe size={16} className="text-slate-400 group-hover:text-blue-500" /> Public Access
                                </div>
                                <div className="relative inline-flex items-center">
                                    <input type="checkbox" className="sr-only peer" />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                </div>
                            </label>

                            <label className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                                    <Zap size={16} className="text-slate-400 group-hover:text-blue-500" /> Instant Results
                                </div>
                                <div className="relative inline-flex items-center">
                                    <input type="checkbox" defaultChecked className="sr-only peer" />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-4 shadow-lg z-50 flex items-center justify-center">
                <div className="w-full max-w-5xl flex items-center justify-between">
                    <div className="text-sm text-slate-500 font-medium">
                        Unsaved changes <span className="mx-2 text-slate-300">|</span> {questions.filter(q => q.text).length} Questions
                    </div>
                    <button 
                        disabled={isPublishing || isCreating}
                        onClick={handlePublish}
                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium shadow-sm hover:bg-blue-700 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2"
                    >
                        {isPublishing ? 'Publishing...' : 'Publish Assessment'} <CheckCircle2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateQuiz;
