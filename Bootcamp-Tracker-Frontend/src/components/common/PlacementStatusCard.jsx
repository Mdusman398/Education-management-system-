import React from "react";
import {
    Building2,
    Briefcase,
    Calendar,
    BadgeCheck,
    Clock,
    XCircle,
    ExternalLink,
    CircleDollarSign
} from "lucide-react";

const PlacementStatusCard = ({ placement }) => {
    if (!placement) return null;

    const status = placement.status || 'pending';
    const statusConfig = {
        verified: {
            icon: BadgeCheck,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            label: 'Placement Verified',
            desc: 'Your professional placement has been verified by the recruitment board.'
        },
        rejected: {
            icon: XCircle,
            color: 'text-rose-600',
            bg: 'bg-rose-50',
            label: 'Verification Rejected',
            desc: 'The documents provided could not be verified. Please re-submit or contact admin.'
        },
        pending: {
            icon: Clock,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            label: 'Verification Pending',
            desc: 'Your placement record is currently awaiting review from the academic head.'
        }
    };
    const config = statusConfig[status] || statusConfig.pending;

    return (
        <div className="max-w-4xl mx-auto py-12 px-4 font-outfit">
            <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden">
                <div className={`p-6 ${config.bg} border-b border-white relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-5 bg-[radial-gradient(var(--color-primary)_1px,transparent_1px)] bg-size-[20px_20px]"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className={`w-14 h-14 rounded-xl bg-white shadow-sm flex items-center justify-center ${config.color}`}>
                            <config.icon size={28} strokeWidth={2.5} />
                        </div>
                        <span className="px-3 py-1 bg-white/60 backdrop-blur-sm rounded-lg text-[9px] font-black uppercase tracking-widest text-text-light border border-white shadow-sm">
                            Placement ID: #{placement._id?.slice(-6).toUpperCase()}
                        </span>
                    </div>
                    <h2 className={`text-2xl font-black uppercase italic! mb-1 relative z-10 ${config.color}`}>{config.label}</h2>
                    <p className="text-text-muted font-bold text-xs max-w-lg leading-relaxed relative z-10">{config.desc}</p>
                </div>

                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <div>
                                <p className="text-[9px] font-black text-text-light uppercase tracking-[0.2em] mb-4">Employment Details</p>
                                <div className="space-y-5">
                                    <div className="flex items-start gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-text-light shrink-0 group-hover:bg-primary/5 group-hover:text-primary transition-colors border border-border">
                                            <Building2 size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-text-light uppercase tracking-tighter mb-0.5">Company</p>
                                            <p className="text-base font-black text-text-main uppercase tracking-tight">{placement.companyName}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-text-light shrink-0 group-hover:bg-primary/5 group-hover:text-primary transition-colors border border-border">
                                            <Briefcase size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-text-light uppercase tracking-tighter mb-0.5">Position</p>
                                            <p className="text-base font-black text-text-main uppercase tracking-tight">{placement.jobTitle}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <p className="text-[9px] font-black text-text-light uppercase tracking-[0.2em] mb-4">Contract Metadata</p>
                                <div className="space-y-5">
                                    <div className="flex items-start gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-text-light shrink-0 group-hover:bg-primary/5 group-hover:text-primary transition-colors border border-border">
                                            <CircleDollarSign size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-text-light uppercase tracking-tighter mb-0.5">Salary Package</p>
                                            <p className="text-base font-black text-text-main uppercase tracking-tight italic!">PKR {placement.salary?.toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-text-light shrink-0 group-hover:bg-primary/5 group-hover:text-primary transition-colors border border-border">
                                            <Calendar size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-text-light uppercase tracking-tighter mb-0.5">Joining Date</p>
                                            <p className="text-base font-black text-text-main uppercase tracking-tight italic!">{new Date(placement.joiningDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-text-main flex items-center justify-center text-white font-black text-[10px] uppercase shadow-md">
                                SMIT
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-text-light uppercase tracking-widest leading-none mb-1">Career Support</p>
                                <p className="text-[11px] font-black text-text-main uppercase tracking-tight italic!">Professional Registry v2.4</p>
                            </div>
                        </div>
                        
                        {placement.offerLetterUrl && (
                            <a
                                href={placement.offerLetterUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-3 px-6 py-3 bg-text-main text-white rounded-xl hover:bg-primary transition-all shadow-md active:scale-95 group"
                            >
                                <span className="text-[9px] font-black uppercase tracking-[0.2em]">View Offer Letter</span>
                                <ExternalLink size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlacementStatusCard;
