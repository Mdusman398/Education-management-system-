import React, { useState } from 'react';
import { Layers, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import {
    useGetClassesQuery,
    useCreateClassMutation,
    useUpdateClassMutation,
    useDeleteClassMutation
} from '../../../features/api/schoolApi';
import { toast } from 'react-hot-toast';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import Modal from '../../../components/common/Modal';
import LoadingScreen from '../../../components/common/LoadingScreen';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import AnimatedPage from '../../../components/common/AnimatedPage';

const Classes = () => {
    const { data: classesResponse, isLoading, error } = useGetClassesQuery();
    const [createClass, { isLoading: isCreating }] = useCreateClassMutation();
    const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();
    const [deleteClass, { isLoading: isDeleting }] = useDeleteClassMutation();

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [selectedClass, setSelectedClass] = useState(null);
    const [formData, setFormData] = useState({ name: '', sections: '' });

    const classesList = classesResponse?.data || [];

    const handleOpenAdd = () => {
        setFormData({ name: '', sections: '' });
        setIsAddModalOpen(true);
    };

    const handleOpenEdit = (cls) => {
        setSelectedClass(cls);
        setFormData({
            name: cls.name,
            sections: cls.sections ? cls.sections.join(', ') : ''
        });
        setIsEditModalOpen(true);
    };

    const handleOpenDelete = (cls) => {
        setSelectedClass(cls);
        setIsDeleteModalOpen(true);
    };

    const handleSubmitAdd = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return toast.error('Class name is required');
        
        // Parse sections: split by comma, trim whitespace, filter empty
        const parsedSections = formData.sections
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        try {
            await createClass({ name: formData.name, sections: parsedSections }).unwrap();
            toast.success('Class created successfully');
            setIsAddModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to create class');
        }
    };

    const handleSubmitEdit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return toast.error('Class name is required');
        
        const parsedSections = formData.sections
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        try {
            await updateClass({
                id: selectedClass._id,
                name: formData.name,
                sections: parsedSections
            }).unwrap();
            toast.success('Class updated successfully');
            setIsEditModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update class');
        }
    };

    const handleConfirmDelete = async () => {
        try {
            await deleteClass(selectedClass._id).unwrap();
            toast.success('Class deleted successfully');
            setIsDeleteModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to delete class');
        }
    };

    if (isLoading) return <LoadingScreen variant="contained" text="Loading classes..." />;
    if (error) return <div className="text-red-500 text-center py-10">Error loading classes: {error?.data?.message || error.message}</div>;

    return (
        <AnimatedPage>
            <div className="max-w-[1400px] mx-auto min-h-full">
                <Breadcrumbs />
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">Class Management</h2>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">Configure classes and sections for EduSphere</p>
                    </div>
                    <Button
                        variant="primary"
                        icon={<Plus size={18} />}
                        onClick={handleOpenAdd}
                    >
                        Add New Class
                    </Button>
                </div>

                {/* Table Layout */}
                <div className="bg-white rounded-xl border border-[var(--color-border)] shadow-premium overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Class Name</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Sections</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)]">
                                {classesList.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-10 text-center text-[var(--color-text-muted)]">
                                            No classes found. Click 'Add New Class' to create one.
                                        </td>
                                    </tr>
                                ) : (
                                    classesList.map((cls) => (
                                        <tr key={cls._id} className="hover:bg-[var(--color-surface-alt)] transition-colors">
                                            <td className="px-6 py-4 font-semibold text-[var(--color-text-main)]">
                                                {cls.name}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {cls.sections && cls.sections.length > 0 ? (
                                                        cls.sections.map((section, idx) => (
                                                            <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                                                                Section {section}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-[var(--color-text-light)]">No sections defined</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => handleOpenEdit(cls)}
                                                        className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-primary transition-all"
                                                        title="Edit Class"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenDelete(cls)}
                                                        className="p-1.5 hover:bg-rose-50 rounded text-slate-600 hover:text-rose-600 transition-all"
                                                        title="Delete Class"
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

                {/* Add Class Modal */}
                <Modal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Add New Class"
                    icon={<Layers size={22} />}
                >
                    <form className="p-6 space-y-6" onSubmit={handleSubmitAdd}>
                        <Input
                            label="Class Name"
                            autoFocus
                            placeholder="e.g. Class 10"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <Input
                            label="Sections (Comma Separated)"
                            placeholder="e.g. A, B, C"
                            value={formData.sections}
                            onChange={(e) => setFormData({ ...formData, sections: e.target.value })}
                            helperText="Enter sections separated by commas. E.g. A, B, C"
                        />
                        
                        <div className="flex items-start gap-2 text-[11px] text-[var(--color-text-muted)] font-medium bg-[var(--color-surface-alt)] rounded-lg p-3">
                            <CheckCircle2 size={14} className="text-[var(--color-primary)] shrink-0 mt-0.5" />
                            Creating a class will allow you to assign subjects, students, and schedules to it.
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
                                {isCreating ? 'Creating...' : 'Create Class'}
                            </Button>
                        </div>
                    </form>
                </Modal>

                {/* Edit Class Modal */}
                <Modal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    title="Edit Class"
                    icon={<Layers size={22} />}
                >
                    <form className="p-6 space-y-6" onSubmit={handleSubmitEdit}>
                        <Input
                            label="Class Name"
                            autoFocus
                            placeholder="e.g. Class 10"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <Input
                            label="Sections (Comma Separated)"
                            placeholder="e.g. A, B, C"
                            value={formData.sections}
                            onChange={(e) => setFormData({ ...formData, sections: e.target.value })}
                            helperText="Enter sections separated by commas. E.g. A, B, C"
                        />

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
                    itemName={selectedClass?.name}
                    isDeleting={isDeleting}
                    message="Are you sure you want to remove this class? All linked timetables and subject mappings might be affected."
                />
            </div>
        </AnimatedPage>
    );
};

export default Classes;
