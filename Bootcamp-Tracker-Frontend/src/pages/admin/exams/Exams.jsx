import React, { useState, useEffect } from 'react';
import { Plus, Calendar, FileText, Trash2, Award } from 'lucide-react';
import { 
    useGetClassesQuery, 
    useGetSubjectsQuery, 
    useGetExamsQuery, 
    useCreateExamMutation, 
    useDeleteExamMutation 
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import toast from 'react-hot-toast';

export default function Exams() {
    const [selectedClass, setSelectedClass] = useState('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    
    // Delete Confirmation State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [examToDelete, setExamToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        classId: '',
        subjectId: '',
        examType: 'quiz',
        date: new Date().toISOString().split('T')[0],
        totalMarks: '100'
    });

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: subjectsResponse, isLoading: isSubjectsLoading } = useGetSubjectsQuery();
    const { data: examsResponse, isLoading: isExamsLoading } = useGetExamsQuery(
        selectedClass === 'all' ? undefined : selectedClass
    );

    const [createExam, { isLoading: isCreating }] = useCreateExamMutation();
    const [deleteExam] = useDeleteExamMutation();

    const classes = classesResponse?.data || [];
    const subjects = subjectsResponse?.data || [];
    const exams = examsResponse?.data || [];

    useEffect(() => {
        if (classes.length > 0 && !formData.classId) {
            setFormData(prev => ({ ...prev, classId: classes[0]._id }));
        }
    }, [classes]);

    useEffect(() => {
        if (subjects.length > 0 && !formData.subjectId) {
            setFormData(prev => ({ ...prev, subjectId: subjects[0]._id }));
        }
    }, [subjects]);

    const handleCreateExam = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.classId || !formData.subjectId || !formData.totalMarks) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            await createExam({
                ...formData,
                totalMarks: Number(formData.totalMarks)
            }).unwrap();
            toast.success('Exam scheduled successfully');
            setIsAddModalOpen(false);
            setFormData(prev => ({ ...prev, name: '', totalMarks: '100' }));
        } catch (err) {
            toast.error(err.data?.message || 'Failed to schedule exam');
        }
    };

    const triggerDelete = (id) => {
        setExamToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!examToDelete) return;
        setIsDeleting(true);
        try {
            await deleteExam(examToDelete).unwrap();
            toast.success('Exam deleted successfully');
            setIsDeleteModalOpen(false);
            setExamToDelete(null);
        } catch (err) {
            toast.error(err.data?.message || 'Failed to delete exam');
        } finally {
            setIsDeleting(false);
        }
    };

    const getExamTypeBadge = (type) => {
        switch (type) {
            case 'quiz': return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700">Quiz</span>;
            case 'monthly_test': return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700">Monthly Test</span>;
            case 'mid_term': return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 font-bold">Mid Term</span>;
            case 'final_term': return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 font-bold">Final Term</span>;
            default: return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-700">Exam</span>;
        }
    };

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Exams Management</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Schedule exams, assign subjects, and track test dates.
                        </p>
                    </div>
                    <Button 
                        variant="solid" 
                        icon={<Plus size={18} />} 
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Schedule Exam
                    </Button>
                </div>

                {/* Filter Section */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8">
                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Filter by Class</label>
                        <select
                            className="w-full md:w-80 px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            disabled={isClassesLoading}
                        >
                            <option value="all">All Classes</option>
                            {classes.map(c => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Exams List */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                    {isExamsLoading ? (
                        <div className="py-20">
                            <LoadingScreen variant="contained" text="Loading scheduled exams..." />
                        </div>
                    ) : exams.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Name</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Class</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Type</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Date</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Total Marks</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                    {exams.map((exam) => (
                                        <tr key={exam._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-900">
                                                {exam.name}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-600">
                                                {exam.classId?.name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 font-medium">
                                                {exam.subjectId?.name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getExamTypeBadge(exam.examType)}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-700 flex items-center gap-1.5 mt-2">
                                                <Calendar size={14} className="text-slate-400" />
                                                {new Date(exam.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-800">
                                                {exam.totalMarks}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => triggerDelete(exam._id)}
                                                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all"
                                                        title="Cancel Exam"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-20 text-center">
                            <Award className="mx-auto text-slate-300 mb-3" size={48} />
                            <h3 className="text-base font-bold text-[#0f172a]">No exams scheduled</h3>
                            <p className="text-sm text-slate-400 font-medium mt-1">Get started by scheduling your first exam.</p>
                        </div>
                    )}
                </div>

                {/* Add Exam Modal */}
                <Modal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Schedule New Exam"
                    size="md"
                >
                    <form onSubmit={handleCreateExam} className="p-6 space-y-4">
                        <Input
                            label="Exam Name"
                            placeholder="e.g. Second Monthly Evaluation"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Select
                                label="Target Class"
                                value={formData.classId}
                                onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                                options={classes.map(c => ({ value: c._id, label: c.name }))}
                                required
                            />
                            <Select
                                label="Exam Subject"
                                value={formData.subjectId}
                                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                                options={subjects.map(s => ({ value: s._id, label: s.name }))}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Select
                                label="Exam Type"
                                value={formData.examType}
                                onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                                options={[
                                    { value: 'quiz', label: 'Quiz' },
                                    { value: 'monthly_test', label: 'Monthly Test' },
                                    { value: 'mid_term', label: 'Mid Term Exam' },
                                    { value: 'final_term', label: 'Final Term Exam' }
                                ]}
                                required
                            />
                            <Input
                                label="Exam Date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </div>

                        <Input
                            label="Total Marks"
                            type="number"
                            placeholder="100"
                            value={formData.totalMarks}
                            onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                            required
                        />

                        <div className="flex items-center justify-end gap-3 pt-4 mt-6 border-t border-[var(--color-border)]">
                            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                            <Button variant="solid" type="submit" disabled={isCreating}>Schedule Exam</Button>
                        </div>
                    </form>
                </Modal>

                {/* Delete Confirmation Modal */}
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => {
                        setIsDeleteModalOpen(false);
                        setExamToDelete(null);
                    }}
                    onConfirm={confirmDelete}
                    isDeleting={isDeleting}
                    title="Cancel Scheduled Exam"
                    message="Are you sure you want to cancel and delete this exam? This will clear all records related to it."
                />
            </div>
        </AnimatedPage>
    );
}
