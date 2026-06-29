import React, { useState } from 'react';
import StudentRow from './StudentRow';
import EditStudentModal from './EditStudentModal';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import ResetPasswordModal from '../../../components/common/ResetPasswordModal';

const StudentTable = ({ students, onUpdate, onDelete }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleEdit = (student) => {
        setSelectedStudent(student);
        setIsEditModalOpen(true);
    };

    const handleUpdate = (updatedStudent) => {
        onUpdate({ ...updatedStudent, _id: selectedStudent._id });
        setIsEditModalOpen(false);
    };

    const handleDeleteClick = (student) => {
        setSelectedStudent(student);
        setIsDeleteModalOpen(true);
    };

    const handleResetPassword = (student) => {
        setSelectedStudent(student);
        setIsResetPasswordModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        await onDelete(selectedStudent._id);
        setIsDeleteModalOpen(false);
        setIsDeleting(false);
        setSelectedStudent(null);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-premium overflow-visible">
            <div className="overflow-x-auto scrollbar-hide min-h-[350px]">
                <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            <th className="px-4 py-3.5">Student Name / Adm No</th>
                            <th className="px-4 py-3.5">Email / Phone</th>
                            <th className="px-4 py-3.5">Father's Name</th>
                            <th className="px-4 py-3.5">Class</th>
                            <th className="px-4 py-3.5">Section</th>
                            <th className="px-4 py-3.5">Gender / DOB</th>
                            <th className="px-4 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 min-h-[150px]">
                        {students.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-4 py-10 text-center text-slate-400 text-sm">
                                    No students found matching your filters.
                                </td>
                            </tr>
                        ) : (
                            students.map((student) => (
                                <StudentRow
                                    key={student._id}
                                    {...student}
                                    onEdit={() => handleEdit(student)}
                                    onDelete={() => handleDeleteClick(student)}
                                    onResetPassword={() => handleResetPassword(student)}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500 tracking-tight">
                    Showing <span className="font-extrabold text-slate-900">{students.length}</span> students
                </p>
            </div>

            <ResetPasswordModal
                isOpen={isResetPasswordModalOpen}
                onClose={() => setIsResetPasswordModalOpen(false)}
                user={selectedStudent}
            />

            {/* Edit Modal */}
            <EditStudentModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSave={handleUpdate}
                student={selectedStudent}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                itemName={selectedStudent?.name}
                isDeleting={isDeleting}
                message="Are you sure you want to delete this student? All academic records, attendance logs, and fee transactions will be permanently lost."
            />
        </div>
    );
};

export default StudentTable;
