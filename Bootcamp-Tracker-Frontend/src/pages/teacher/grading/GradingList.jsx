import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Inbox, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { useGetTeacherSubmissionsQuery } from '../../../features/teacher/teacherApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import LoadingScreen from '../../../components/common/LoadingScreen';

export default function GradingList() {
    const navigate = useNavigate();
    const { data: response, isLoading } = useGetTeacherSubmissionsQuery(undefined, { pollingInterval: 30000 });
    const submissions = response?.data || [];

    const [activeTab, setActiveTab] = useState('Pending');
    const [searchQuery, setSearchQuery] = useState('');

    const tabs = ['Pending', 'Graded'];

    let filtered = submissions.filter((sub) => {
        if (activeTab === 'Pending') {
            return sub.status === 'submitted' || sub.status === 'under-review' || sub.status === 're-submit';
        } else if (activeTab === 'Graded') {
            return sub.status === 'graded';
        }
        return true;
    });

    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(sub => 
            sub.student?.name?.toLowerCase().includes(query) ||
            sub.assignment?.title?.toLowerCase().includes(query)
        );
    }

    if (isLoading) {
        return <LoadingScreen variant="contained" text="Loading submissions..." />;
    }

    return (
        <div className="p-4 sm:p-8 bg-gray-50 min-h-screen w-full">
            <div className="max-w-[1240px] mx-auto">
                <Breadcrumbs />
                
                <div className="mb-8 mt-6">
                    <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Grading Dashboard</h1>
                    <p className="text-[var(--color-text-muted)] font-medium text-sm mt-1">
                        Review and grade student assignment submissions.
                    </p>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div className="flex flex-wrap p-1 bg-[var(--color-primary)]/5 rounded-xl w-full md:w-fit border border-[var(--color-border)]">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                                    activeTab === tab
                                        ? "bg-white text-[var(--color-primary)] shadow-sm"
                                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full md:w-80 group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors">
                            <Search size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by student or assignment..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/10 focus:border-[var(--color-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-[var(--color-surface)] rounded-xl border border-dashed border-[var(--color-border)] text-[var(--color-text-muted)]">
                            <div className="w-16 h-16 bg-[var(--color-background)] rounded-full flex items-center justify-center mb-4 border border-[var(--color-border)]">
                                <Inbox size={32} className="opacity-20" />
                            </div>
                            <p className="text-sm font-bold">No submissions found.</p>
                        </div>
                    ) : (
                        filtered.map((sub) => (
                            <div 
                                key={sub._id}
                                onClick={() => navigate(`/teacher/grading/${sub._id}`)}
                                className="bg-[var(--color-surface)] rounded-xl p-5 border border-[var(--color-border)] hover:border-[var(--color-primary)]/30 hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0 border border-blue-100 uppercase overflow-hidden shadow-sm">
                                        {sub.student?.profileImage ? (
                                             <img src={sub.student.profileImage} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            sub.student?.name?.charAt(0) || 'U'
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[var(--color-text-main)] group-hover:text-[var(--color-primary)] transition-colors">{sub.assignment?.title}</h3>
                                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--color-text-muted)] mt-1.5">
                                            <span className="text-[var(--color-text-main)] font-semibold">{sub.student?.name}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1"><Clock size={12} /> {new Date(sub.createdAt).toLocaleDateString()}</span>
                                            {sub.assignment?.domain?.name && (
                                                <>
                                                    <span>•</span>
                                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">{sub.assignment.domain.name}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto mt-2 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-[var(--color-border)]">
                                    <div className="text-right">
                                        {sub.status === 'graded' ? (
                                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-[10px] font-bold uppercase border border-green-100 shadow-sm">
                                                <CheckCircle2 size={14} /> Graded: {sub.grade}/100
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-bold uppercase border border-amber-100 shadow-sm">
                                                <Clock size={14} /> Needs Grading
                                            </span>
                                        )}
                                    </div>
                                    
                                    <ChevronRight size={20} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)] transition-transform group-hover:translate-x-1" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
