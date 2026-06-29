import React, { useState, useEffect } from 'react';
import { Calendar, Users, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { useGetClassesQuery, useGetStudentsQuery, useGetAttendanceQuery, useMarkAttendanceMutation } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import toast from 'react-hot-toast';

export default function Attendance() {
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: studentsResponse, isLoading: isStudentsLoading } = useGetStudentsQuery(selectedClass, {
        skip: !selectedClass
    });
    const { data: attendanceResponse, isLoading: isAttendanceLoading, refetch: refetchAttendance } = useGetAttendanceQuery(
        { date: selectedDate, classId: selectedClass },
        { skip: !selectedClass || !selectedDate }
    );

    const [markAttendance, { isLoading: isSubmitting }] = useMarkAttendanceMutation();

    const classes = classesResponse?.data || [];
    const students = studentsResponse?.data || [];
    const attendanceRecords = attendanceResponse?.data || [];

    // Automatically select first class if none selected
    useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass(classes[0]._id);
        }
    }, [classes]);

    const handleStatusChange = async (studentId, status) => {
        try {
            await markAttendance({
                user: studentId,
                role: 'student',
                classId: selectedClass,
                date: selectedDate,
                status
            }).unwrap();
            toast.success('Attendance updated');
            refetchAttendance();
        } catch (err) {
            toast.error(err.data?.message || 'Failed to update attendance');
        }
    };

    // Get attendance status for a student
    const getStudentStatus = (studentId) => {
        const record = attendanceRecords.find(r => r.user?._id === studentId || r.user === studentId);
        return record ? record.status : null;
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'present': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'absent': return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'leave': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'late': return 'bg-blue-50 text-blue-700 border-blue-200';
            default: return 'bg-slate-50 text-slate-400 border-slate-200';
        }
    };

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Student Attendance</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Filter by class and date to take or update attendance records.
                        </p>
                    </div>
                </div>

                {/* Filter Section */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Select Class</label>
                        <select
                            className="w-full px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            disabled={isClassesLoading}
                        >
                            {isClassesLoading ? (
                                <option>Loading classes...</option>
                            ) : classes.length > 0 ? (
                                classes.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))
                            ) : (
                                <option>No classes found</option>
                            )}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Select Date</label>
                        <input
                            type="date"
                            className="w-full px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)]"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                </div>

                {/* Attendance Sheet */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between bg-slate-50/50">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                            <Users size={18} className="text-indigo-600" />
                            Attendance Roster
                        </h2>
                        <span className="text-xs font-bold text-slate-500 uppercase">
                            Date: {new Date(selectedDate).toLocaleDateString()}
                        </span>
                    </div>

                    {isStudentsLoading || isAttendanceLoading ? (
                        <div className="py-20">
                            <LoadingScreen variant="contained" text="Loading student list..." />
                        </div>
                    ) : students.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Admission No</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Current Status</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Mark Attendance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                    {students.map((student) => {
                                        const currentStatus = getStudentStatus(student._id);
                                        return (
                                            <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-slate-700">
                                                    {student.admissionNumber || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#0f172a]">
                                                    {student.name}
                                                </td>
                                                <td className="px-6 py-4 text-slate-500 capitalize">
                                                    {student.gender || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${getStatusStyle(currentStatus)}`}>
                                                        {currentStatus || 'Not Marked'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => handleStatusChange(student._id, 'present')}
                                                            className={`p-2 rounded-xl border transition-all flex items-center gap-1 font-bold text-xs ${
                                                                currentStatus === 'present'
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-400 scale-105'
                                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                                                            }`}
                                                            title="Present"
                                                        >
                                                            <CheckCircle size={16} />
                                                            <span>P</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(student._id, 'absent')}
                                                            className={`p-2 rounded-xl border transition-all flex items-center gap-1 font-bold text-xs ${
                                                                currentStatus === 'absent'
                                                                    ? 'bg-rose-50 text-rose-700 border-rose-400 scale-105'
                                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700'
                                                            }`}
                                                            title="Absent"
                                                        >
                                                            <XCircle size={16} />
                                                            <span>A</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(student._id, 'leave')}
                                                            className={`p-2 rounded-xl border transition-all flex items-center gap-1 font-bold text-xs ${
                                                                currentStatus === 'leave'
                                                                    ? 'bg-amber-50 text-amber-700 border-amber-400 scale-105'
                                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-amber-50 hover:text-amber-700'
                                                            }`}
                                                            title="Leave"
                                                        >
                                                            <AlertCircle size={16} />
                                                            <span>L</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(student._id, 'late')}
                                                            className={`p-2 rounded-xl border transition-all flex items-center gap-1 font-bold text-xs ${
                                                                currentStatus === 'late'
                                                                    ? 'bg-blue-50 text-blue-700 border-blue-400 scale-105'
                                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-blue-700'
                                                            }`}
                                                            title="Late"
                                                        >
                                                            <Clock size={16} />
                                                            <span>T</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-20 text-center">
                            <Users className="mx-auto text-slate-300 mb-3" size={48} />
                            <h3 className="text-base font-bold text-[#0f172a]">No students found</h3>
                            <p className="text-sm text-slate-400 font-medium mt-1">Please ensure students are assigned to the selected class.</p>
                        </div>
                    )}
                </div>
            </div>
        </AnimatedPage>
    );
}
