import React, { useState } from 'react';
import { 
    Search, 
    Calendar, 
    Upload, 
    ChevronDown, 
    Filter,
    CheckCircle2,
    Clock,
    XCircle,
    User,
    Loader2,
    RefreshCw,
    ArrowRight
} from 'lucide-react';
import { useGetTodayAttendanceQuery, useMarkAttendanceManualMutation } from '../../../features/teacher/teacherApi';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import Breadcrumbs from '../../../components/common/Breadcrumbs';

const Attendance = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const itemsPerPage = 10;
    
    // API Hooks
    const { data: response, isLoading, isError, isFetching, refetch } = useGetTodayAttendanceQuery(selectedDate, {
        pollingInterval: 30000 
    });
    const [markAttendance, { isLoading: isMarking }] = useMarkAttendanceManualMutation();

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <p className="font-medium text-slate-500 text-sm">Loading attendance data...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <XCircle size={32} className="text-rose-500" />
                <h3 className="text-lg font-medium text-slate-900">Failed to load data</h3>
                <p className="text-slate-500 text-sm">Could not fetch attendance data for {format(new Date(selectedDate), 'MMM dd, yyyy')}.</p>
            </div>
        );
    }

    const summary = response?.data?.summary || { total: 0, present: 0, late: 0, absent: 0, notCheckedIn: 0 };
    const checkedIn = response?.data?.checkedIn || [];
    const notCheckedIn = response?.data?.notCheckedIn || [];

    const attendanceData = [
        ...checkedIn.map(record => ({
            id: record.user?.rollNo || record.user?._id?.substring(0,6),
            realId: record.user?._id,
            name: record.user?.name || 'Unknown User',
            role: record.user?.role?.charAt(0).toUpperCase() + record.user?.role?.slice(1) || 'Student',
            checkInTime: record.checkIn ? format(new Date(record.checkIn), 'hh:mm a') : 'Manual Mark',
            checkOutTime: record.checkOut ? format(new Date(record.checkOut), 'hh:mm a') : '-',
            status: record.status,
            lateDuration: record.lateMinutes ? `${record.lateMinutes}m` : null,
            avatar: null
        })),
        ...notCheckedIn.map(record => ({
            id: record.student?.rollNo || record.student?._id?.substring(0,6),
            realId: record.student?._id,
            name: record.user?.name || 'Unknown User',
            role: record.user?.role?.charAt(0).toUpperCase() + record.user?.role?.slice(1) || 'Student',
            checkInTime: 'No record',
            checkOutTime: '-',
            status: null, 
            lateDuration: null,
            avatar: null
        }))
    ];

    const filteredData = attendanceData.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        student.id.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
    };

    const stats = [
        { label: 'Total Students', value: summary.total, subtext: 'Enrolled', color: 'text-slate-900' },
        { label: 'Present', value: summary.present, subtext: `${summary.total ? Math.round((summary.present/summary.total)*100) : 0}%`, color: 'text-emerald-600' },
        { label: 'Late', value: summary.late, subtext: `${summary.total ? Math.round((summary.late/summary.total)*100) : 0}%`, color: 'text-amber-600' },
        { label: 'Absent', value: summary.absent, subtext: `${summary.total ? Math.round((summary.absent/summary.total)*100) : 0}%`, color: 'text-rose-600' },
    ];

    const handleStatusChange = async (studentId, newStatus) => {
        try {
            await markAttendance({
                studentId,
                status: newStatus,
                date: selectedDate
            }).unwrap();
            toast.success('Attendance updated');
        } catch (error) {
            toast.error(error?.data?.message || 'Update failed');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
            <Breadcrumbs />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 mt-2">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Attendance Dashboard</h1>
                    <p className="text-slate-500 mt-1 text-sm italic">
                        Reviewing records for {format(new Date(selectedDate), 'MMMM dd, yyyy')}
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 shadow-sm flex items-center gap-2 text-sm font-medium text-slate-700 transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500">
                        <Calendar size={16} className="text-blue-600" />
                        <input 
                            type="date" 
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            max={format(new Date(), 'yyyy-MM-dd')}
                            className="bg-transparent border-none outline-none text-slate-700 cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                            <span className={`text-2xl font-semibold ${stat.color}`}>{stat.value}</span>
                            <span className="text-slate-400 text-xs font-medium bg-slate-100 px-2 py-0.5 rounded-md">{stat.subtext}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
                    <div className="w-full sm:w-96 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search students..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-sm text-slate-900 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm font-medium">
                        {isFetching && <Loader2 size={14} className="animate-spin text-blue-600" />}
                        <button onClick={refetch} className="text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1.5">
                            <RefreshCw size={14} /> Refresh
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Student Profile</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Roll No</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Check-in Time</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Check-out Time</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {paginatedData.map((student) => (
                                <tr key={student.realId} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                                <User size={16} />
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-900">{student.name}</div>
                                                <div className="text-xs text-slate-500">{student.role}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                                        #{student.id}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${student.checkInTime === 'No record' ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-700'}`}>
                                            {student.checkInTime}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${student.checkOutTime === '-' ? 'bg-slate-100 text-slate-500' : 'bg-green-50 text-green-700'}`}>
                                            {student.checkOutTime}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <button 
                                                onClick={() => handleStatusChange(student.realId, 'present')}
                                                disabled={isMarking}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                                                    student.status === 'present' 
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                                    : 'text-slate-600 border-transparent hover:bg-slate-100'
                                                }`}
                                            >
                                                Present
                                            </button>
                                            
                                            <button 
                                                onClick={() => handleStatusChange(student.realId, 'late')}
                                                disabled={isMarking}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border flex items-center gap-1 ${
                                                    student.status === 'late' 
                                                    ? 'bg-amber-50 text-amber-700 border-amber-200' 
                                                    : 'text-slate-600 border-transparent hover:bg-slate-100'
                                                }`}
                                            >
                                                Late
                                                {student.status === 'late' && student.lateDuration && (
                                                    <span className="opacity-75">({student.lateDuration})</span>
                                                )}
                                            </button>
                                            
                                            <button 
                                                onClick={() => handleStatusChange(student.realId, 'absent')}
                                                disabled={isMarking}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                                                    student.status === 'absent' 
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200' 
                                                    : 'text-slate-600 border-transparent hover:bg-slate-100'
                                                }`}
                                            >
                                                Absent
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-white text-sm">
                    <div className="text-slate-500">
                        Showing <span className="font-medium text-slate-900">{startIndex + 1}</span> to <span className="font-medium text-slate-900">{Math.min(startIndex + itemsPerPage, filteredData.length)}</span> of <span className="font-medium text-slate-900">{filteredData.length}</span> results
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 border border-slate-300 rounded-md text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button 
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 border border-slate-300 rounded-md text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
