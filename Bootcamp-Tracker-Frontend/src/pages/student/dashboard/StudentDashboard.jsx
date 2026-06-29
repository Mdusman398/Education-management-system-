import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { BookOpen, Calendar, Bell, LayoutDashboard, Award, Megaphone, Clock, ClipboardList } from 'lucide-react';
import { useGetAnnouncementsQuery } from '../../../features/announcement/announcementApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

export default function StudentDashboard() {
    const user = useSelector(selectCurrentUser);
    const { data: announcementsResponse, isLoading: isNoticesLoading } = useGetAnnouncementsQuery({});
    const notices = (announcementsResponse?.data || [])
        .filter(a => a.visibleTo === 'all' || a.visibleTo === 'students')
        .slice(0, 3);

    const today = new Date().toLocaleDateString(undefined, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                {/* Header Banner */}
                <div className="mb-8 mt-4">
                    <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <LayoutDashboard size={22} className="opacity-80" />
                                <span className="text-teal-200 text-sm font-semibold uppercase tracking-wider">Student Portal</span>
                            </div>
                            <h1 className="text-2xl font-extrabold">
                                Welcome back, {user?.name || 'Student'}! 🎓
                            </h1>
                            <p className="text-teal-200 mt-1 text-sm font-medium">{today}</p>
                        </div>
                        <div className="bg-white/10 border border-white/20 rounded-xl px-5 py-3 text-center">
                            <div className="text-xs font-bold uppercase tracking-wider text-teal-200">Status</div>
                            <div className="text-lg font-extrabold mt-0.5">Active Student</div>
                        </div>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[
                        {
                            label: 'My Class',
                            value: user?.classId?.name || '—',
                            sub: 'Enrolled class',
                            icon: <BookOpen size={22} className="text-indigo-600" />,
                            bg: 'bg-indigo-50',
                            border: 'border-indigo-100'
                        },
                        {
                            label: 'Upcoming Exams',
                            value: '—',
                            sub: 'Scheduled exams',
                            icon: <Calendar size={22} className="text-amber-600" />,
                            bg: 'bg-amber-50',
                            border: 'border-amber-100'
                        },
                        {
                            label: 'My Results',
                            value: '—',
                            sub: 'Published results',
                            icon: <ClipboardList size={22} className="text-teal-600" />,
                            bg: 'bg-teal-50',
                            border: 'border-teal-100'
                        },
                        {
                            label: 'Notices',
                            value: notices.length,
                            sub: 'New announcements',
                            icon: <Bell size={22} className="text-rose-600" />,
                            bg: 'bg-rose-50',
                            border: 'border-rose-100'
                        }
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">{stat.sub}</p>
                                </div>
                                <div className={`p-2.5 rounded-xl border ${stat.bg} ${stat.border}`}>
                                    {stat.icon}
                                </div>
                            </div>
                            <span className="text-3xl font-extrabold text-slate-900 block">{stat.value}</span>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Today's Timetable */}
                    <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#e2e8f0] bg-slate-50 flex items-center gap-2">
                            <Calendar size={18} className="text-teal-600" />
                            <h2 className="font-bold text-slate-800">Today's Timetable</h2>
                        </div>
                        <div className="p-6 flex flex-col items-center justify-center text-center text-slate-500 min-h-[200px]">
                            <Calendar size={48} className="text-slate-200 mb-4" />
                            <p className="font-semibold text-slate-700">No Classes Today</p>
                            <p className="text-sm text-slate-400 mt-1">Your timetable will appear here once published.</p>
                        </div>
                    </div>

                    {/* Recent Notices */}
                    <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#e2e8f0] bg-slate-50 flex items-center gap-2">
                            <Bell size={18} className="text-rose-600" />
                            <h2 className="font-bold text-slate-800">Recent Notices</h2>
                        </div>
                        {isNoticesLoading ? (
                            <div className="py-12"><LoadingScreen variant="contained" text="Loading..." /></div>
                        ) : notices.length > 0 ? (
                            <div className="divide-y divide-[#e2e8f0]">
                                {notices.map((notice) => (
                                    <div key={notice._id} className="px-6 py-4 flex items-start gap-3 hover:bg-slate-50 transition-colors">
                                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                                            <Megaphone size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 text-sm truncate">{notice.title}</p>
                                            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                                                <Clock size={10} />
                                                {new Date(notice.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 flex flex-col items-center justify-center text-center text-slate-500 min-h-[200px]">
                                <Bell size={48} className="text-slate-200 mb-4" />
                                <p className="font-semibold text-slate-700">No New Notices</p>
                                <p className="text-sm text-slate-400 mt-1">Announcements from your school will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AnimatedPage>
    );
}
