import React, { useState } from 'react';
import { MessageSquare, Bell, Clock, Megaphone } from 'lucide-react';
import { useGetAnnouncementsQuery } from '../../../features/announcement/announcementApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

export default function TeacherNotices() {
    const [filter, setFilter] = useState('all');
    const { data: announcementsResponse, isLoading } = useGetAnnouncementsQuery({});
    const announcements = (announcementsResponse?.data || []).filter(a => 
        a.visibleTo === 'all' || a.visibleTo === 'teachers'
    );

    const filtered = filter === 'all' ? announcements : announcements.filter(a => a.visibleTo === filter);

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />
                
                <div className="mb-8 mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <MessageSquare className="text-indigo-600" size={28} />
                            Notice Board
                        </h1>
                        <p className="text-slate-500 mt-1 font-medium">
                            Stay updated with the latest school announcements.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {['all', 'teachers'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setFilter(tab)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all border ${
                                    filter === tab
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                                }`}
                            >
                                {tab === 'all' ? 'All Notices' : 'For Teachers'}
                            </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <LoadingScreen variant="contained" text="Loading notices..." />
                ) : filtered.length > 0 ? (
                    <div className="space-y-4">
                        {filtered.map((a) => (
                            <div key={a._id} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm hover:border-[#cbd5e1] transition-all">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                        <Megaphone size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-slate-900">{a.title}</h3>
                                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 mb-3 font-medium">
                                            <Clock size={12} />
                                            <span>{new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                            <span>·</span>
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                                a.visibleTo === 'teachers' ? 'bg-teal-50 text-teal-600' : 'bg-purple-50 text-purple-600'
                                            }`}>
                                                {a.visibleTo === 'teachers' ? 'Teachers' : 'Everyone'}
                                            </span>
                                        </div>
                                        <p className="text-slate-600 text-sm leading-relaxed">{a.description}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl p-20 text-center flex flex-col items-center">
                        <Bell size={64} className="text-slate-200 mb-4" />
                        <h3 className="text-lg font-bold text-slate-800 mb-2">No Notices</h3>
                        <p className="font-medium text-slate-500 max-w-md">There are no announcements to display at this time.</p>
                    </div>
                )}
            </div>
        </AnimatedPage>
    );
}
