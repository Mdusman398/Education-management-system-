import React, { useState } from 'react';
import { BookOpen, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import {
    useGetSubjectsQuery,
    useCreateSubjectMutation,
    useUpdateSubjectMutation,
    useDeleteSubjectMutation,
    useGetClassesQuery,
    useGetTeachersQuery
} from '../../../features/api/schoolApi';
import { toast } from 'react-hot-toast';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import Modal from '../../../components/common/Modal';
import LoadingScreen from '../../../components/common/LoadingScreen';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import AnimatedPage from '../../../components/common/AnimatedPage';

const Subjects = () => {
    const { data: subjectsResponse, isLoading: isLoadingSubjects, error: errorSubjects } = useGetSubjectsQuery();
    const { data: classesResponse, isLoading: isLoadingClasses } = useGetClassesQuery();
    const { data: teachersResponse, isLoading: isLoadingTeachers } = useGetTeachersQuery();

    const [createSubject, { isLoading: isCreating }] = useCreateSubjectMutation();
    const [updateSubject, { isLoading: isUpdating }] = useUpdateSubjectMutation();
    const [deleteSubject, { isLoading: isDeleting }] = useDeleteSubjectMutation();

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [selectedSubject, setSelectedSubject] = useState(null);
    const [formData, setFormData] = useState({ name: '', code: '', classId: '', teacherId: '' });

    const subjectsList = subjectsResponse?.data || [];
    const classesList = classesResponse?.data || [];
    const teachersList = teachersResponse?.data || [];

    const handleOpenAdd = () => {
        setFormData({ name: '', code: '', classId: '', teacherId: '' });
        setIsAddModalOpen(true);
    };

    const handleOpenEdit = (sub) => {
        setSelectedSubject(sub);
        setFormData({
            name: sub.name,
            code: sub.code || '',
            classId: sub.classId?._id || sub.classId || '',
            teacherId: sub.teacherId?._id || sub.teacherId || ''
        });
        setIsEditModalOpen(true);
    };

    const handleOpenDelete = (sub) => {
        setSelectedSubject(sub);
        setIsDeleteModalOpen(true);
    };

    const handleSubmitAdd = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return toast.error('Subject name is required');
        if (!formData.classId) return toast.error('Class is required');

        try {
            await createSubject({
                name: formData.name,
                code: formData.code,
                classId: formData.classId,
                teacherId: formData.teacherId || undefined
            }).unwrap();
            toast.success('Subject created successfully');
            setIsAddModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to create subject');
        }
    };

    const handleSubmitEdit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return toast.error('Subject name is required');
        if (!formData.classId) return toast.error('Class is required');

        try {
            await updateSubject({
                id: selectedSubject._id,
                name: formData.name,
                code: formData.code,
                classId: formData.classId,
                teacherId: formData.teacherId || null
            }).unwrap();
            toast.success('Subject updated successfully');
            setIsEditModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update subject');
        }
    };

    const handleConfirmDelete = async () => {
        try {
            await deleteSubject(selectedSubject._id).unwrap();
            toast.success('Subject deleted successfully');
            setIsDeleteModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to delete subject');
        }
    };

    const isLoading = isLoadingSubjects || isLoadingClasses || isLoadingTeachers;

    if (isLoading) return <LoadingScreen variant="contained" text="Loading subjects..." />;
    if (errorSubjects) return <div className="text-red-500 text-center py-10">Error loading subjects: {errorSubjects?.data?.message || errorSubjects.message}</div>;

    return (
        <AnimatedPage>
            <div className="max-w-[1400px] mx-auto min-h-full">
                <Breadcrumbs />
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">Subject Management</h2>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">Configure subjects, syllabus codes, class links, and teachers</p>
                    </div>
                    <Button
                        variant="primary"
                        icon={<Plus size={18} />}
                        onClick={handleOpenAdd}
                    >
                        Add New Subject
                    </Button>
                </div>

                {/* Table Layout */}
                <div className="bg-white rounded-xl border border-[var(--color-border)] shadow-premium overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Subject Code</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Subject Name</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Assigned Class</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Teacher</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)]">
                                {subjectsList.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-10 text-center text-[var(--color-text-muted)]">
                                            No subjects found. Click 'Add New Subject' to create one.
                                        </td>
                                    </tr>
                                ) : (
                                    subjectsList.map((sub) => (
                                        <tr key={sub._id} className="hover:bg-[var(--color-surface-alt)] transition-colors">
                                            <td className="px-6 py-4 font-mono text-sm text-[var(--color-text-main)] font-semibold">
                                                {sub.code || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-[var(--color-text-main)]">
                                                {sub.name}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                                                    {sub.classId?.name || 'Unassigned'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-[var(--color-text-main)] font-medium">
                                                {sub.teacherId?.name || <span className="text-[var(--color-text-light)]">Not Assigned</span>}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => handleOpenEdit(sub)}
                                                        className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-primary transition-all"
                                                        title="Edit Subject"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenDelete(sub)}
                                                        className="p-1.5 hover:bg-rose-50 rounded text-slate-600 hover:text-rose-600 transition-all"
                                                        title="Delete Subject"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add Subject Modal */}
                <Modal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Add New Subject"
                    icon={<BookOpen size={22} />}
                >
                    <form className="p-6 space-y-6" onSubmit={handleSubmitAdd}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Input
                                label="Subject Name"
                                autoFocus
                                placeholder="e.g. Mathematics"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            <Input
                                label="Subject Code"
                                placeholder="e.g. MATH-101"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Select
                                label="Assign Class"
                                required
                                placeholder="Select Class"
                                value={formData.classId}
                                onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                                options={classesList.map(c => ({ value: c._id, label: c.name }))}
                            />
                            <Select
                                label="Assign Teacher (Optional)"
                                placeholder="Select Teacher"
                                value={formData.teacherId}
                                onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                                options={teachersList.map(t => ({ value: t._id, label: t.name }))}
                            />
                        </div>
                        
                        <div className="flex items-start gap-2 text-[11px] text-[var(--color-text-muted)] font-medium bg-[var(--color-surface-alt)] rounded-lg p-3">
                            <CheckCircle2 size={14} className="text-[var(--color-primary)] shrink-0 mt-0.5" />
                            Creating a subject maps it to a specific class level and optionally designates a lead teacher.
                        </div>

                        <div className="flex gap-3 pt-6 border-t border-[var(--color-border)] mt-6">
                            <Button
                                variant="secondary"
                                onClick={() => setIsAddModalOpen(false)}
                                className="flex-1"
                                disabled={isCreating}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                type="submit"
                                className="flex-1"
                                disabled={isCreating}
                            >
                                {isCreating ? 'Creating...' : 'Create Subject'}
                            </Button>
                        </div>
                    </form>
                </Modal>

                {/* Edit Subject Modal */}
                <Modal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    title="Edit Subject"
                    icon={<BookOpen size={22} />}
                >
                    <form className="p-6 space-y-6" onSubmit={handleSubmitEdit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Input
                                label="Subject Name"
                                autoFocus
                                placeholder="e.g. Mathematics"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            <Input
                                label="Subject Code"
                                placeholder="e.g. MATH-101"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Select
                                label="Assign Class"
                                required
                                placeholder="Select Class"
                                value={formData.classId}
                                onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                                options={classesList.map(c => ({ value: c._id, label: c.name }))}
                            />
                            <Select
                                label="Assign Teacher (Optional)"
                                placeholder="Select Teacher"
                                value={formData.teacherId}
                                onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                                options={teachersList.map(t => ({ value: t._id, label: t.name }))}
                            />
                        </div>

                        <div className="flex gap-3 pt-6 border-t border-[var(--color-border)] mt-6">
                            <Button
                                variant="secondary"
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1"
                                disabled={isUpdating}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                type="submit"
                                className="flex-1"
                                disabled={isUpdating}
                            >
                                {isUpdating ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </Modal>

                {/* Delete Confirmation Modal */}
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    itemName={selectedSubject?.name}
                    isDeleting={isDeleting}
                    message="Are you sure you want to remove this subject? It will be removed from all class mappings and schedules."
                />
            </div>
        </AnimatedPage>
    );
};

export default Subjects;
