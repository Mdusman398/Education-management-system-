import { useNavigate } from 'react-router-dom';
import {
    useGetAllUsersQuery,
    useDeleteUserMutation,
    useUpdateUserMutation
} from '../../../features/user/userApi';
import { toast } from 'react-hot-toast';
import React, { useState } from 'react';

import { Plus } from 'lucide-react';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import TeacherCard from './TeacherCard';
import TeacherFilters from './TeacherFilters';
import AddTeacherModal from './AddTeacherModal';
import EditTeacherModal from './EditTeacherModal';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import ResetPasswordModal from '../../../components/common/ResetPasswordModal';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import AnimatedPage from '../../../components/common/AnimatedPage';

const TeacherDirectory = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const { data: usersResponse, isLoading, error } = useGetAllUsersQuery({ role: 'teacher' });
    const [deleteUser] = useDeleteUserMutation();
    const [updateUser] = useUpdateUserMutation();

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const teachersList = usersResponse?.users || [];

    const filteredTeachers = teachersList.filter(teacher => {
        const matchesName = teacher.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesEmail = teacher.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSubject = teacher.subject?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
        const matchesQualification = teacher.qualification?.toLowerCase().includes(searchQuery.toLowerCase()) || false;

        return matchesName || matchesEmail || matchesSubject || matchesQualification;
    });

    const handleAddTeacher = () => {
        setIsAddModalOpen(false);
    };

    const handleEditTeacher = async (updatedTeacher) => {
        try {
            await updateUser({ id: selectedTeacher._id, ...updatedTeacher }).unwrap();
            toast.success('Teacher updated successfully');
            setIsEditModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update teacher');
        }
    };

    const openEditModal = (teacher) => {
        setSelectedTeacher(teacher);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (teacher) => {
        setSelectedTeacher(teacher);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedTeacher?._id) return;
        setIsDeleting(true);
        try {
            await deleteUser(selectedTeacher._id).unwrap();
            toast.success('Teacher deleted successfully');
            setIsDeleteModalOpen(false);
            setSelectedTeacher(null);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to delete teacher');
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) return <LoadingScreen variant="contained" text="Loading teachers..." />;
    if (error) return <div className="text-red-500 text-center py-10">Error loading teachers: {error?.data?.message || error.message}</div>;

    return (
        <AnimatedPage>
            <div className="max-w-[1400px] mx-auto min-h-full">
                {/* Breadcrumbs */}
                <Breadcrumbs />

                {/* Header Section */}
                <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
                    <div className="flex-1">
                        <h2 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">
                            Teacher Management
                        </h2>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1 font-medium max-w-xl">
                            Directory of all teachers, instructors, and staff registered in EduSphere.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="primary"
                            icon={<Plus size={18} />}
                            onClick={() => setIsAddModalOpen(true)}
                        >
                            Register Teacher
                        </Button>
                    </div>
                </header>

                {/* Search and Filters */}
                <TeacherFilters searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

                {/* Teacher Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredTeachers.map((teacher) => (
                        <TeacherCard
                            key={teacher._id}
                            {...teacher}
                            onEdit={() => openEditModal(teacher)}
                            onDelete={() => handleDeleteClick(teacher)}
                            onResetPassword={() => { setSelectedTeacher(teacher); setIsResetPasswordModalOpen(true); }}
                        />
                    ))}
                </div>

                {/* Modals */}
                <AddTeacherModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    onAdd={handleAddTeacher}
                />
                <EditTeacherModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={handleEditTeacher}
                    teacher={selectedTeacher}
                />

                {/* Reset Password Modal */}
                <ResetPasswordModal
                    isOpen={isResetPasswordModalOpen}
                    onClose={() => setIsResetPasswordModalOpen(false)}
                    user={selectedTeacher}
                />

                {/* Delete Confirmation Modal */}
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    itemName={selectedTeacher?.name}
                    isDeleting={isDeleting}
                    message="Are you sure you want to remove this teacher? Their access to the portal will be revoked."
                />
            </div>
        </AnimatedPage>
    );
};

export default TeacherDirectory;
