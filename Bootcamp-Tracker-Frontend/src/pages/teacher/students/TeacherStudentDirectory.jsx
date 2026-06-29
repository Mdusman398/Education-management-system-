import React, { useState } from 'react';
import { Upload, Plus, ChevronRight, ChevronLeft, Search, BarChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGetTeacherStudentsQuery } from '../../../features/teacher/teacherApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import LoadingScreen from '../../../components/common/LoadingScreen';
import BulkUploadModal from '../../admin/students/BulkUploadModal';
import AddStudentModal from '../../admin/students/AddStudentModal';

const TeacherStudentDirectory = () => {
    const navigate = useNavigate();
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const { data: response, isLoading, error } = useGetTeacherStudentsQuery();
    const students = response?.data || [];

    const filteredStudents = students.filter(student => {
        return student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               student?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               student?.rollNo?.toString().includes(searchTerm);
    });

    const statusLabels = {
        'enrolled': 'Active',
        'completed': 'Graduated',
        'dropout': 'Dropped Out',
        'suspended': 'Suspended'
    };

    const statusColors = {
        'enrolled': 'bg-green-100 text-green-800',
        'completed': 'bg-blue-100 text-blue-800',
        'dropout': 'bg-red-100 text-red-800',
        'suspended': 'bg-amber-100 text-amber-800'
    };

    if (isLoading) return <LoadingScreen variant="contained" text="Loading students..." />;
    if (error) return <div className="text-red-500 text-center py-10">Error loading students: {error?.data?.message || 'Failed to fetch directory'}</div>;

    return (
        <div className="max-w-[1400px] mx-auto min-h-full font-sans">
            <Breadcrumbs />
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 mt-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Student Directory</h2>
                    <p className="text-sm text-slate-500 font-medium mt-1">Manage and review all students enrolled in your assigned bootcamps.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        icon={<Upload size={18} />}
                        onClick={() => setIsBulkModalOpen(true)}
                    >
                        Bulk Upload CSV
                    </Button>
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
            <div className="mb-8 p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                <Input
                    className="w-full"
                    label="Search Students"
                    placeholder="Search by student name, email, or roll no..."
                    icon={<Search size={18} />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="mb-10 bg-white border border-slate-200 rounded-xl shadow-sm overflow-visible">
                <div className="overflow-x-auto scrollbar-hide min-h-[350px]">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                <th className="px-4 py-3.5">Student Name</th>
                                <th className="px-4 py-3.5">Email</th>
                                <th className="px-4 py-3.5">Enrolled Bootcamp</th>
                                <th className="px-4 py-3.5">Domain</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-4 py-3.5">Joined Date</th>
                                <th className="px-4 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 min-h-[150px]">
                            {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                                <tr key={student._id} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => navigate(`/teacher/students/${student._id}`)}>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                                <span className="text-[10px] font-bold text-slate-400">
                                                    {student.name ? student.name.substring(0, 2).toUpperCase() : 'NA'}
                                                </span>
                                            </div>
                                            <span className="text-sm font-semibold text-slate-900 truncate max-w-[150px]">{student.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600 font-medium truncate max-w-[180px]">{student.email}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600 font-medium truncate max-w-[200px]">{student.studentBootcampId?.name || 'Unassigned'}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600 font-medium">{student.domainId?.name || 'No Domain'}</td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${statusColors[student.studentStatus] || 'bg-slate-100 text-slate-800'}`}>
                                            {statusLabels[student.studentStatus] || student.studentStatus}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600 font-medium whitespace-nowrap">{new Date(student.createdAt).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 text-right">
                                        <button 
                                            className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                            title="View Performance"
                                        >
                                            <BarChart size={18} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" className="px-4 py-16 text-center">
                                        <p className="text-slate-500 font-medium">No students found matching your search.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500 tracking-tight">
                        Showing <span className="font-extrabold text-slate-900">{filteredStudents.length > 0 ? `1-${filteredStudents.length}` : '0'}</span> of <span className="font-extrabold text-slate-900">{students.length}</span> students
                    </p>
                    <div className="flex items-center gap-2 opacity-0 pointer-events-none">
                        {/* Pagination hidden for Teacher client-side filter until full backend config */}
                        <button className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-400 hover:bg-white transition-all disabled:opacity-50" disabled>
                            <ChevronLeft size={18} />
                        </button>
                        <button className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-700 hover:bg-white transition-all">
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <BulkUploadModal
                isOpen={isBulkModalOpen}
                onClose={() => setIsBulkModalOpen(false)}
            />
            <AddStudentModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </div>
    );
};

export default TeacherStudentDirectory;
