import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import StudentFilters from './StudentFilters';
import StudentTable from './StudentTable';
import AddStudentModal from './AddStudentModal';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import {
    useGetAllUsersQuery,
    useDeleteUserMutation,
    useUpdateUserMutation
} from '../../../features/user/userApi';
import { toast } from 'react-hot-toast';
import LoadingScreen from '../../../components/common/LoadingScreen';
import AnimatedPage from '../../../components/common/AnimatedPage';

const StudentDirectory = () => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const [filters, setFilters] = useState({
        classId: '',
        sectionId: '',
        search: '',
        studentStatus: ''
    });

    const { data: usersResponse, isLoading, error } = useGetAllUsersQuery({
        role: 'student',
        ...filters
    });

    const [deleteUser] = useDeleteUserMutation();
    const [updateUser] = useUpdateUserMutation();

    const studentsList = usersResponse?.users || [];

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleUpdateStudent = async (updatedStudent) => {
        try {
            await updateUser({ id: updatedStudent._id, ...updatedStudent }).unwrap();
            toast.success('Student updated successfully');
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update student');
        }
    };

    const handleDeleteStudent = async (id) => {
        try {
            await deleteUser(id).unwrap();
            toast.success('Student deleted successfully');
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to delete student');
        }
    };

    if (isLoading) return <LoadingScreen variant="contained" text="Loading students..." />;
    if (error) return <div className="text-red-500 text-center py-10">Error loading students: {error?.data?.message || error.message}</div>;

    return (
        <AnimatedPage>
            <div className="max-w-[1400px] mx-auto min-h-full">
                <Breadcrumbs />
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">Student Directory</h2>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">Manage and view all enrolled students in EduSphere</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="primary"
                            icon={<Plus size={18} />}
                            onClick={() => setIsAddModalOpen(true)}
                        >
                            Register Student
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-8">
                    <StudentFilters filters={filters} onFilterChange={handleFilterChange} />
                </div>

                {/* Table */}
                <div className="mb-10">
                    <StudentTable
                        students={studentsList}
                        onUpdate={handleUpdateStudent}
                        onDelete={handleDeleteStudent}
                    />
                </div>

                {/* Modals */}
                <AddStudentModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                />
            </div>
        </AnimatedPage>
    );
};

export default StudentDirectory;
