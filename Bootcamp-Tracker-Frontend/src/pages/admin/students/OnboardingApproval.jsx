import React, { useState, useEffect } from 'react';
import { 
    Users, 
    Search, 
    Filter, 
    CheckCircle2, 
    XCircle, 
    Eye, 
    Clock,
    FileText,
    ArrowUpDown,
    MoreHorizontal,
    Loader2,
    Calendar,
    Briefcase,
    ShieldCheck,
    BadgeCheck
} from 'lucide-react';
import { 
    useGetOnboardingProfilesQuery, 
    useUpdateOnboardingStatusMutation 
} from '../../../features/admin/adminApi';
import { toast, Toaster } from 'react-hot-toast';

const OnboardingApproval = () => {
    const { data: profilesData, isLoading: loading } = useGetOnboardingProfilesQuery();
    const [updateStatus] = useUpdateOnboardingStatusMutation();
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProfile, setSelectedProfile] = useState(null);

    const profiles = profilesData?.data || [];

    const handleAction = async (userId, status) => {
        const remarks = status === 'approved' ? 'Profile verified by SMIT Board' : 'Incomplete documentation or verification failed';
        const tid = toast.loading(`Updating student to ${status}...`);
        
        try {
            await updateStatus({ userId, status, remarks }).unwrap();
            toast.success(`Student ${status} successfully`, { id: tid });
            if (selectedProfile?.application?.user?._id === userId) setSelectedProfile(null);
        } catch (error) {
            toast.error(error?.data?.message || "Action failed", { id: tid });
        }
    };

    const filteredProfiles = profiles.filter(p => {
        const matchesStatus = filterStatus === 'all' || p.application?.status === filterStatus;
        const matchesSearch = p.application?.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             p.application?.cnic?.includes(searchTerm);
        return matchesStatus && matchesSearch;
    });

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        </div>
    );

    return (
        <div className="p-8 min-h-screen bg-gray-50 font-outfit">
            <Toaster position="top-right" />
            
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                   <h2 className="text-4xl font-black text-gray-900 tracking-tight leading-none mb-2 uppercase italic!">
                        Academic Onboarding
                    </h2>
                    <p className="text-gray-500 font-bold tracking-widest text-[10px] uppercase opacity-70">
                        Central verification queue for student recruitment & disclosures
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text"
                            placeholder="Search by name or CNIC..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-11 pr-5 h-12 bg-white border border-gray-200 rounded-xl text-xs font-bold focus:ring-4 focus:ring-blue-50 outline-none w-64 transition-all"
                        />
                    </div>
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="h-12 bg-white border border-gray-200 rounded-xl px-5 text-xs font-black uppercase tracking-wider focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    >
                        <option value="all">All Submissions</option>
                        <option value="submitted">Pending Review</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-gray-200/50 border border-gray-100">
                <div className="overflow-x-auto text-nowrap">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50">
                            <tr>
                                {['Applicant', 'Position', 'Submission Date', 'Review Status', 'Action'].map((h) => (
                                    <th key={h} className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                                        <div className="flex items-center gap-2">
                                            {h} <ArrowUpDown size={10} />
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 italic!">
                            {filteredProfiles.map((p) => (
                                <tr key={p.application?._id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-200 shrink-0">
                                                {p.application?.photo ? (
                                                    <img src={p.application.photo} alt="P" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400 uppercase font-black text-xs">
                                                        {p.application?.user?.name?.slice(0, 2)}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-gray-900 leading-none mb-1">{p.application?.user?.name}</p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{p.application?.cnic}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <p className="text-sm font-black text-gray-700 leading-none mb-1">{p.application?.positionApplied}</p>
                                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{p.application?.personalInfo?.maritalStatus}</p>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-lg w-fit border border-gray-100">
                                            <Calendar size={12} className="text-gray-400" />
                                            <span className="text-[10px] font-bold text-gray-600 italic!">{new Date(p.application?.submittedAt).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                            p.application?.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 
                                            p.application?.status === 'rejected' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 
                                            'bg-blue-50 text-blue-700 border border-blue-100'
                                        }`}>
                                            {p.application?.status === 'submitted' ? <Clock size={10} /> : <BadgeCheck size={10} />}
                                            {p.application?.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                            <button 
                                                onClick={() => setSelectedProfile(p)}
                                                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-white hover:shadow-md transition-all"
                                                title="View Full Profile"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            {p.application?.status === 'submitted' && (
                                                <>
                                                    <button 
                                                        onClick={() => handleAction(p.application?.user?._id, 'approved')}
                                                        className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                                        title="Approve"
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleAction(p.application?.user?._id, 'rejected')}
                                                        className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                                        title="Reject"
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredProfiles.length === 0 && (
                    <div className="py-20 text-center">
                        <Users size={48} className="mx-auto text-gray-200 mb-4" />
                        <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No profiles found in this queue</p>
                    </div>
                )}
            </div>

            {/* Detailed View Modal */}
            {selectedProfile && (
                <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-white">
                        <div className="px-10 py-8 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900 leading-none mb-1 uppercase tracking-tight italic!">Review Disclosure</h3>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Digital Board Verification v1.0</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedProfile(null)} className="p-3 hover:bg-gray-100 rounded-2xl transition-colors">
                                <XCircle size={24} className="text-gray-400" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto no-scrollbar p-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-100 pb-2">Academic & Personal</p>
                                        <div className="space-y-4">
                                            {[
                                                { label: 'Guardian', val: selectedProfile.application?.personalInfo?.fatherName },
                                                { label: 'Language', val: selectedProfile.application?.personalInfo?.motherTongue },
                                                { label: 'DOB', val: selectedProfile.application?.personalInfo?.dateOfBirth },
                                                { label: 'Religion', val: selectedProfile.application?.personalInfo?.religion }
                                            ].map(item => (
                                                <div key={item.label} className="flex justify-between items-center group">
                                                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-tighter">{item.label}</span>
                                                    <span className="text-xs font-black text-gray-700 uppercase">{item.val || 'N/A'}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-4 border-b border-emerald-100 pb-2">Employment Stability</p>
                                        <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
                                            {selectedProfile.employment?.jobHistory?.length > 0 ? (
                                                selectedProfile.employment.jobHistory.map((job, i) => (
                                                    <div key={i} className="mb-3 last:mb-0">
                                                        <p className="text-xs font-black text-emerald-800 uppercase leading-none mb-1">{job.designation}</p>
                                                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{job.company} • {job.from} to {job.to}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-[10px] font-black text-emerald-400 uppercase italic">No history disclosed</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div>
                                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 border-b border-indigo-100 pb-2">Security Verification</p>
                                        <div className="space-y-4">
                                            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-50">
                                                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1 italic!">Security Questionnaire</p>
                                                <p className="text-[11px] font-bold text-indigo-800 leading-relaxed italic">
                                                    "Reason for joining: {selectedProfile.background?.qna?.reasonToJoin || 'No reason provided'}"
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl">
                                                <ShieldCheck size={14} className={selectedProfile.background?.healthInfo?.policeCase ? 'text-rose-500' : 'text-emerald-500'} />
                                                <span className="text-[10px] font-black text-gray-600 uppercase tracking-tight">
                                                    Police Case: {selectedProfile.background?.healthInfo?.policeCase ? 'YES (REVIEW)' : 'NONE DISCLOSED'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-4 border-b border-amber-100 pb-2">Reference Context</p>
                                        <div className="grid grid-cols-2 gap-4">
                                            {selectedProfile.background?.references?.imamMasjid && (
                                                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-50">
                                                    <p className="text-[9px] font-black text-amber-600 uppercase leading-none mb-1">Imam Masjid</p>
                                                    <p className="text-xs font-black text-gray-800 truncate">{selectedProfile.background.references.imamMasjid.name}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 mt-1 italic">{selectedProfile.background.references.imamMasjid.contact}</p>
                                                </div>
                                            )}
                                            {selectedProfile.background?.references?.otherReference && (
                                                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-50">
                                                    <p className="text-[9px] font-black text-amber-600 uppercase leading-none mb-1">Professional Ref</p>
                                                    <p className="text-xs font-black text-gray-800 truncate">{selectedProfile.background.references.otherReference.name}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 mt-1 italic">{selectedProfile.background.references.otherReference.contact}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-10 py-8 bg-gray-900 border-t border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Clock size={16} className="text-gray-400" />
                                <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest italic!">Waiting for Approval Ledger</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <button 
                                    onClick={() => handleAction(selectedProfile.application?.user?._id, 'rejected')}
                                    className="px-8 h-12 bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-rose-700 transition-all shadow-xl active:scale-95"
                                >
                                    Reject Application
                                </button>
                                <button 
                                    onClick={() => handleAction(selectedProfile.application?.user?._id, 'approved')}
                                    className="px-8 h-12 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-emerald-700 transition-all shadow-xl active:scale-95 flex items-center gap-2"
                                >
                                    Approve Profile <ArrowUpDown size={14} className="rotate-90" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OnboardingApproval;
