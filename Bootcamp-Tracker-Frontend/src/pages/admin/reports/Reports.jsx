import React, { useState } from 'react';
import { 
    Users, 
    UserCheck, 
    Award, 
    DollarSign, 
    Layers, 
    TrendingUp, 
    AlertCircle, 
    CheckCircle,
    BookOpen
} from 'lucide-react';
import { 
    useGetClassesQuery, 
    useGetStudentsQuery, 
    useGetTeachersQuery, 
    useGetExamsQuery, 
    useGetFeesQuery 
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

export default function Reports() {
    const [activeTab, setActiveTab] = useState('overview');

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: studentsResponse, isLoading: isStudentsLoading } = useGetStudentsQuery(undefined);
    const { data: teachersResponse, isLoading: isTeachersLoading } = useGetTeachersQuery();
    const { data: examsResponse, isLoading: isExamsLoading } = useGetExamsQuery(undefined);
    const { data: feesResponse, isLoading: isFeesLoading } = useGetFeesQuery(undefined);

    const classes = classesResponse?.data || [];
    const students = studentsResponse?.data || [];
    const teachers = teachersResponse?.data || [];
    const exams = examsResponse?.data || [];
    const fees = feesResponse?.data || [];

    const isGlobalLoading = isClassesLoading || isStudentsLoading || isTeachersLoading || isExamsLoading || isFeesLoading;

    // Financial calculations
    const totalAmount = fees.reduce((sum, f) => sum + f.amount, 0);
    const totalCollected = fees.reduce((sum, f) => sum + (f.paidAmount || 0), 0);
    const totalPending = totalAmount - totalCollected;
    const collectionRate = totalAmount > 0 ? ((totalCollected / totalAmount) * 100).toFixed(1) : '0.0';

    const kpis = [
        {
            icon: <Users size={20} />,
            iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
            label: 'Total Students',
            value: students.length,
            desc: 'Enrolled in academic terms'
        },
        {
            icon: <UserCheck size={20} />,
            iconBg: 'bg-teal-50 text-teal-600 border-teal-100',
            label: 'Total Teachers',
            value: teachers.length,
            desc: 'Active teaching staff'
        },
        {
            icon: <Layers size={20} />,
            iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
            label: 'Total Classes',
            value: classes.length,
            desc: 'Course divisions'
        },
        {
            icon: <DollarSign size={20} />,
            iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            label: 'Fee Collection Rate',
            value: `${collectionRate}%`,
            desc: `$${totalCollected.toLocaleString()} of $${totalAmount.toLocaleString()}`
        }
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'students':
                return (
                    <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#e2e8f0] bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 text-base">Student Roll Call</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Admission No</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Father's Name</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Class</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Joining Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                    {students.length > 0 ? students.map((s) => (
                                        <tr key={s._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-700">{s.admissionNumber || 'N/A'}</td>
                                            <td className="px-6 py-4 font-semibold text-[#0f172a]">{s.name}</td>
                                            <td className="px-6 py-4 text-slate-600 font-medium">{s.fatherName || 'N/A'}</td>
                                            <td className="px-6 py-4 text-slate-600 font-semibold">{s.classId?.name || 'Unassigned'}</td>
                                            <td className="px-6 py-4 text-slate-500 capitalize">{s.gender || 'N/A'}</td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {s.joiningDate ? new Date(s.joiningDate).toLocaleDateString() : 'N/A'}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-8 text-center text-slate-400">No students recorded in the system.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'finance':
                return (
                    <div className="space-y-6">
                        {/* Finance cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm">
                                <span className="text-xs font-bold text-slate-500 uppercase block">Total Generated Invoices</span>
                                <span className="text-2xl font-extrabold text-slate-900 mt-1 block">${totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm">
                                <span className="text-xs font-bold text-emerald-600 uppercase block">Total Cash Collected</span>
                                <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">${totalCollected.toLocaleString()}</span>
                            </div>
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm">
                                <span className="text-xs font-bold text-rose-600 uppercase block">Pending Collections</span>
                                <span className="text-2xl font-extrabold text-rose-700 mt-1 block">${totalPending.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Recent Transactions list */}
                        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-[#e2e8f0] bg-slate-50/50">
                                <h3 className="font-bold text-slate-800 text-base">Fee Invoice Registers</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Fee Type</th>
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Billed Amount</th>
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Paid Amount</th>
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Billing Date</th>
                                            <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                        {fees.length > 0 ? fees.map((fee) => (
                                            <tr key={fee._id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-semibold text-[#0f172a]">{fee.studentId?.name || 'Unknown Student'}</td>
                                                <td className="px-6 py-4 text-slate-600 font-medium capitalize">{fee.feeType}</td>
                                                <td className="px-6 py-4 font-bold text-slate-900">${fee.amount}</td>
                                                <td className="px-6 py-4 font-bold text-emerald-600">${fee.paidAmount || 0}</td>
                                                <td className="px-6 py-4 text-slate-500">{fee.month} {fee.year}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                                                        fee.status === 'paid' ? 'bg-emerald-50 text-emerald-700' :
                                                        fee.status === 'partially_paid' ? 'bg-amber-50 text-amber-700' :
                                                        'bg-rose-50 text-rose-700'
                                                    }`}>
                                                        {fee.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-slate-400">No finance logs found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );

            case 'academics':
                return (
                    <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#e2e8f0] bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 text-base">Examination Schedule Metrics</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Name</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Target Class</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Subject</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Date</th>
                                        <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Total Marks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                    {exams.length > 0 ? exams.map((e) => (
                                        <tr key={e._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-900">{e.name}</td>
                                            <td className="px-6 py-4 font-semibold text-slate-600">{e.classId?.name || 'N/A'}</td>
                                            <td className="px-6 py-4 text-slate-600 font-medium">{e.subjectId?.name || 'N/A'}</td>
                                            <td className="px-6 py-4 capitalize">{e.examType.replace('_', ' ')}</td>
                                            <td className="px-6 py-4 text-slate-500">{new Date(e.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 font-bold text-slate-800">{e.totalMarks}</td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-8 text-center text-slate-400">No exams registered.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'overview':
            default:
                return (
                    <div className="space-y-8">
                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {kpis.map((kpi, idx) => (
                                <div key={idx} className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[140px]">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                                            {kpi.label}
                                        </span>
                                        <div className={`p-2 rounded-xl border ${kpi.iconBg}`}>
                                            {kpi.icon}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                                            {kpi.value}
                                        </span>
                                        <span className="text-[11px] text-slate-400 font-semibold mt-1.5 block">
                                            {kpi.desc}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary tables / details */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Class enrolment levels */}
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm">
                                <h3 className="font-extrabold text-slate-800 text-base mb-4 flex items-center gap-1.5"><Layers size={18} className="text-indigo-600" /> Class Enrollment Levels</h3>
                                <div className="space-y-4">
                                    {classes.length > 0 ? classes.map((c) => {
                                        const enrolledCount = students.filter(s => s.classId?._id === c._id || s.classId === c._id).length;
                                        const percentage = students.length > 0 ? ((enrolledCount / students.length) * 100).toFixed(1) : 0;
                                        return (
                                            <div key={c._id} className="space-y-2">
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="text-slate-700">{c.name}</span>
                                                    <span className="text-slate-500">{enrolledCount} students ({percentage}%)</span>
                                                </div>
                                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${percentage}%` }} />
                                                </div>
                                            </div>
                                        );
                                    }) : (
                                        <p className="text-xs text-slate-400 italic">No course divisions registered.</p>
                                    )}
                                </div>
                            </div>

                            {/* Active Teachers Subjects */}
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm">
                                <h3 className="font-extrabold text-slate-800 text-base mb-4 flex items-center gap-1.5"><BookOpen size={18} className="text-teal-600" /> Subject Instructors</h3>
                                <div className="space-y-3 max-h-72 overflow-y-auto">
                                    {teachers.length > 0 ? teachers.map((t, idx) => (
                                        <div key={t._id || idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-[#0f172a]">{t.name}</span>
                                                <span className="text-xs text-slate-400 mt-0.5">{t.email}</span>
                                            </div>
                                            <span className="px-2.5 py-1 bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold rounded-lg capitalize">
                                                {t.subject || 'Staff'}
                                            </span>
                                        </div>
                                    )) : (
                                        <p className="text-xs text-slate-400 italic">No teaching faculty assigned.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 mt-6">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Reports & Analytics</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Analyze student enrollments, academic examinations, and billing cycles.
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-6 border-b border-[#e2e8f0] mb-8 overflow-x-auto scrollbar-none">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                            activeTab === 'overview'
                                ? 'text-indigo-600 border-indigo-600'
                                : 'text-slate-400 border-transparent hover:text-slate-600'
                        }`}
                    >
                        General Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                            activeTab === 'students'
                                ? 'text-indigo-600 border-indigo-600'
                                : 'text-slate-400 border-transparent hover:text-slate-600'
                        }`}
                    >
                        Student Directory
                    </button>
                    <button
                        onClick={() => setActiveTab('finance')}
                        className={`py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                            activeTab === 'finance'
                                ? 'text-indigo-600 border-indigo-600'
                                : 'text-slate-400 border-transparent hover:text-slate-600'
                        }`}
                    >
                        Finance Roster
                    </button>
                    <button
                        onClick={() => setActiveTab('academics')}
                        className={`py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                            activeTab === 'academics'
                                ? 'text-indigo-600 border-indigo-600'
                                : 'text-slate-400 border-transparent hover:text-slate-600'
                        }`}
                    >
                        Academic Exams
                    </button>
                </div>

                {isGlobalLoading ? (
                    <div className="py-20">
                        <LoadingScreen variant="contained" text="Gathering summary reports..." />
                    </div>
                ) : (
                    <div className="pb-10">
                        {renderContent()}
                    </div>
                )}
            </div>
        </AnimatedPage>
    );
}