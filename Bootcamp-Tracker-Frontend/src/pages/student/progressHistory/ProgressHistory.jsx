import React, { useState } from "react";
import {
    History,
    Search,
    Calendar,
    CheckCircle2,
    Clock,
    AlertCircle,
    Download,
    ChevronRight,
    MessageSquare
} from "lucide-react";
import Breadcrumbs from "../../../components/common/Breadcrumbs";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import StatCard from "../../../components/common/StatCard";
import LoadingScreen from "../../../components/common/LoadingScreen";

import { useGetStudentProgressQuery } from "../../../features/progress/progressApi";
import { useGetStudentStatsQuery } from "../../../features/student/studentApi";
import { useGetAllSubmissionsQuery } from "../../../features/submission/submissionApi";
import { useGetMyAttendanceHistoryQuery } from "../../../features/user/userApi";
import { useNavigate } from "react-router-dom";

export default function ProgressHistory() {
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate(); // Initialize navigate

    const { data: progressResponse, isLoading: progressLoading } = useGetStudentProgressQuery(undefined, { 
        pollingInterval: 30000,
        refetchOnFocus: false
    });
    const { data: statsResponse, isLoading: statsLoading } = useGetStudentStatsQuery(undefined, { 
        pollingInterval: 30000,
        refetchOnFocus: false
    });
    const { data: submissionsResponse, isLoading: submissionsLoading } = useGetAllSubmissionsQuery(undefined, { 
        pollingInterval: 30000,
        refetchOnFocus: false
    });
    const { data: attendanceResponse, isLoading: attendanceLoading } = useGetMyAttendanceHistoryQuery(undefined, {
        pollingInterval: 30000,
        refetchOnFocus: false
    });

    const progressData = progressResponse?.data || [];
    const submissionsData = submissionsResponse?.submissions || [];
    const attendanceData = attendanceResponse?.data || [];
    const stats = statsResponse?.data;

    const historyData = [
        ...progressData.map(p => ({ ...p, activityType: 'standup' })),
        ...submissionsData.map(s => ({ ...s, activityType: 'assignment', date: s.createdAt })),
        ...attendanceData.map(a => ({ ...a, activityType: 'attendance', date: a.date }))
    ].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

    const filteredData = historyData.filter(item =>
        item.activityType === 'standup' && (
            item.yesterdayWork?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.todayPlan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.mentor?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        item.activityType === 'assignment' && (
            item.assignment?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.assignment?.teacher?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        item.activityType === 'attendance' && (
            item.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            'check-in'.includes(searchTerm.toLowerCase()) ||
            'attendance'.includes(searchTerm.toLowerCase())
        )
    );

    if (progressLoading || statsLoading || submissionsLoading || attendanceLoading) {
        return <LoadingScreen variant="contained" text="Loading history..." />;;
    }

    return (
        <div className="p-8 bg-[var(--color-background)] min-h-screen">
            <Breadcrumbs />
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--color-text-main)] flex items-center gap-3">
                        <History size={24} className="text-[var(--color-primary)]" />
                        Progress History
                    </h1>
                    <p className="text-[var(--color-text-muted)] font-medium text-sm mt-1">Review your past submissions, grades, and mentor feedback.</p>
                </div>
            </div>

            {/* Stats Quick View */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <StatCard
                    title="Total Submissions"
                    value={historyData.length.toString()}
                    icon={<History size={20} />}
                    variant="blue"
                />
                <StatCard
                    title="Avg. Grade"
                    value={stats?.avgGrade || "-"}
                    icon={<CheckCircle2 size={20} />}
                    variant="green"
                />
                <StatCard
                    title="Pending Review"
                    value={historyData.filter(h => (h.activityType === 'standup' && !h.reviewedAt) || (h.activityType === 'assignment' && h.status !== 'graded')).length}
                    icon={<Clock size={20} />}
                    variant="orange"
                />
                <StatCard
                    title="Attendance"
                    value={stats?.attendance || "-"}
                    icon={<Calendar size={20} />}
                    variant="purple"
                />
            </div>

            {/* Filters and Search */}
            <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] shadow-sm p-6 mb-8">
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="flex-1 w-full">
                        <Input
                            placeholder="Search by type, mentor, or grade..."
                            icon={<Search size={18} />}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] shadow-sm overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                    <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)]">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Date</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Type</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Grade</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Mentor</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                        {filteredData.map((item) => (
                            <tr key={item._id} className="hover:bg-[var(--color-background)]/50 transition-colors group">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-[var(--color-primary)]" />
                                        <span className="text-sm font-medium text-[var(--color-text-main)]">
                                            {new Date(item.date || item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-sm font-medium text-[var(--color-text-main)]">
                                        {item.activityType === 'standup' ? 'Daily Standup' : item.activityType === 'assignment' ? (item.assignment?.title || 'Assignment') : `Check-in (${item.status === 'present' ? '✅ Present' : item.status === 'late' ? '⏰ Late' : '❌ Absent'})`}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                        item.activityType === 'attendance'
                                            ? (item.status === 'present' ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]'
                                                : item.status === 'late' ? 'bg-blue-100 text-blue-600'
                                                : 'bg-red-100 text-red-600')
                                        : (item.activityType === 'standup' && item.reviewedAt) || (item.activityType === 'assignment' && item.status === 'graded')
                                            ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
                                            : item.status === 're-submit'
                                            ? "bg-[var(--color-warning-bg)] text-[var(--color-warning)]"
                                            : "bg-gray-100 text-gray-500"
                                    }`}>
                                        {item.activityType === 'attendance'
                                            ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                                            : item.activityType === 'standup'
                                            ? (item.reviewedAt ? "Reviewed" : "Pending")
                                            : (item.status === 'graded' ? "Graded" : item.status === 're-submit' ? "Re-submit" : "Pending")
                                        }
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-sm font-bold ${item.grade?.toString().startsWith('A') ? 'text-[var(--color-success)]' : 'text-[var(--color-text-main)]'
                                        }`}>
                                        {item.activityType === 'attendance' 
                                            ? (
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-xs text-[var(--color-text-muted)]">Check-in: {item.checkIn ? new Date(item.checkIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</span>
                                                    <span className="text-xs text-[var(--color-text-muted)]">Check-out: {item.checkOut ? new Date(item.checkOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</span>
                                                </div>
                                            )
                                            : (item.grade || "-")}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="h-6 w-6 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)]">
                                            {(item.mentor?.name || item.assignment?.teacher?.name || "M")[0]}
                                        </div>
                                        <span className="text-xs font-medium text-[var(--color-text-muted)]">
                                            {item.activityType === 'attendance'
                                                ? (item.bootcamp?.name || 'Bootcamp')
                                                : (item.mentor?.name || item.assignment?.teacher?.name || "Pending Review")}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {item.activityType === 'assignment' && item.assignment?._id && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 rounded-lg hover:bg-[var(--color-primary)]/10 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
                                                onClick={() => navigate("/student/assignments?tab=Completed")}
                                                icon={<ChevronRight size={14} />}
                                            />
                                        )}
                                        {item.feedback && (
                                            <div className="group/feedback relative inline-block">
                                                <MessageSquare size={16} className="text-[var(--color-primary)] cursor-help" />
                                                <div className="absolute right-0 bottom-full mb-2 w-64 p-3 bg-white border border-[var(--color-border)] rounded-xl shadow-xl text-left invisible group-hover/feedback:visible z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                                                    <p className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-wider mb-1 flex items-center gap-1">
                                                        <MessageSquare size={10} /> Mentor Feedback
                                                    </p>
                                                    <p className="text-xs text-[var(--color-text-main)] italic">"{item.feedback}"</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredData.length === 0 && (
                    <div className="p-20 text-center">
                        <div className="w-16 h-16 bg-[var(--color-background)] rounded-2xl flex items-center justify-center mx-auto mb-4 text-[var(--color-text-muted)]">
                            <History size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-[var(--color-text-main)]">No history found</h3>
                        <p className="text-[var(--color-text-muted)] font-medium text-sm mt-1">Your submission history will appear here once you start submitting work.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
