import React from 'react';
import { 
    CheckCircle2, 
    Clock, 
    XCircle, 
    User, 
    Briefcase, 
    Calendar,
    ArrowRight
} from 'lucide-react';

const ApplicationStatusCard = ({ data }) => {
    const { application, isComplete } = data;
    const status = application?.status || 'pending';
    
    const statusConfig = {
        approved: {
            icon: CheckCircle2,
            color: 'text-primary',
            bg: 'bg-primary/5',
            border: 'border-primary/20',
            label: 'Approved',
            desc: 'Your application has been verified by the academic board.'
        },
        rejected: {
            icon: XCircle,
            color: 'text-rose-600',
            bg: 'bg-rose-50',
            border: 'border-rose-100',
            label: 'Rejected',
            desc: 'Your application was not approved. Please contact support for details.'
        },
        submitted: {
            icon: Clock,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-100',
            label: 'Under Review',
            desc: 'We have received your documents and are currently verifying them.'
        },
        pending: {
            icon: Clock,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            border: 'border-amber-100',
            label: 'Processing',
            desc: 'Your application is in the queue for historical verification.'
        }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
        <div className="max-w-4xl mx-auto py-6 px-4 font-outfit">
            <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden">
                {/* Header Banner */}
                <div className={`h-24 ${config.bg} relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-5 bg-[radial-gradient(var(--color-primary)_1px,transparent_1px)] bg-size-[20px_20px]"></div>
                    <div className="absolute top-6 right-8">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm bg-white border border-border ${config.color}`}>
                            Submission ID: #{application?._id?.slice(-6).toUpperCase()}
                        </span>
                    </div>
                </div>

                <div className="px-8 pb-8 -mt-12 relative">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        {/* Profile Photo */}
                        <div className="relative">
                            <div className="w-32 h-32 rounded-2xl bg-white p-1.5 shadow-lg border border-border">
                                {application?.photo ? (
                                    <img 
                                        src={application.photo} 
                                        alt="Profile" 
                                        className="w-full h-full object-cover rounded-xl"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-surface-alt rounded-xl flex items-center justify-center text-text-light">
                                        <User size={32} />
                                    </div>
                                )}
                            </div>
                            <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-xl ${config.bg} shadow-md border-2 border-white flex items-center justify-center ${config.color}`}>
                                <config.icon size={20} strokeWidth={2.5} />
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="flex-1 pt-12 md:pt-14">
                            <h2 className="text-2xl font-black text-text-main tracking-tight mb-2 uppercase">
                                {application?.personalInfo?.name || "Student Applicant"}
                            </h2>
                            <div className="flex flex-wrap gap-3 items-center">
                                <div className="flex items-center gap-2 px-2.5 py-1 bg-surface-alt rounded-lg border border-border">
                                    <Briefcase size={12} className="text-text-muted" />
                                    <span className="text-[10px] font-bold text-text-main uppercase tracking-widest">
                                        {application?.positionApplied || "Domain Student"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 px-2.5 py-1 bg-surface-alt rounded-lg border border-border">
                                    <Calendar size={12} className="text-text-muted" />
                                    <span className="text-[10px] font-bold text-text-main uppercase tracking-widest">
                                        {new Date(application?.submittedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <hr className="my-8 border-border" />

                    {/* Status Tracking */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div>
                            <p className="text-[9px] font-black text-text-light uppercase tracking-[0.2em] mb-4">Application Progress</p>
                            <div className={`p-5 rounded-2xl border ${config.border} ${config.bg} transition-all`}>
                                <div className="flex items-center gap-3 mb-3">
                                    <config.icon className={`${config.color}`} size={24} />
                                    <h4 className={`text-lg font-black uppercase italic! ${config.color}`}>{config.label}</h4>
                                </div>
                                <p className="text-xs text-text-muted font-medium leading-relaxed">
                                    {config.desc}
                                </p>
                                {application?.remarks && (
                                    <div className="mt-4 p-4 bg-white/40 rounded-xl border border-white">
                                        <p className="text-[8px] font-black text-text-light uppercase tracking-widest mb-1 italic!">Admin Remarks</p>
                                        <p className="text-xs font-bold text-text-main">"{application.remarks}"</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <p className="text-[9px] font-black text-text-light uppercase tracking-[0.2em] mb-4">Verification Steps</p>
                            <div className="space-y-3">
                                {[
                                    { label: 'Academic Disclosures', status: 'completed' },
                                    { label: 'Employment History', status: 'completed' },
                                    { label: 'Security Background', status: 'completed' },
                                    { label: 'Final Board Review', status: status === 'approved' ? 'completed' : 'pending' }
                                ].map((step, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3.5 bg-surface-alt rounded-xl border border-border group hover:border-primary/20 transition-all cursor-default">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${step.status === 'completed' ? 'bg-primary text-white' : 'bg-border text-text-light'}`}>
                                                <CheckCircle2 size={12} strokeWidth={3} />
                                            </div>
                                            <span className="text-[10px] font-black text-text-main uppercase tracking-widest">{step.label}</span>
                                        </div>
                                        <ArrowRight size={10} className="text-text-light group-hover:text-primary transition-colors" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 text-center">
                        <p className="text-[9px] font-bold text-text-light uppercase tracking-widest leading-relaxed">
                            Certified Student Record of Saylani Mass IT Training (SMIT)<br/>
                            Verification System v2.4 • Integrated Recruitment Ledger
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicationStatusCard;
