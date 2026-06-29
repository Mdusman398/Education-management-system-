import React from 'react';
import { Pencil, UserMinus, KeyRound, Calendar, Phone, BookOpen, GraduationCap } from 'lucide-react';

const TeacherCard = ({ 
    _id: id, 
    name, 
    email, 
    phone, 
    qualification, 
    subject, 
    salary, 
    joiningDate, 
    onEdit, 
    onDelete, 
    onClick, 
    onResetPassword 
}) => {
    const formattedJoiningDate = joiningDate ? new Date(joiningDate).toLocaleDateString() : 'N/A';

    return (
        <div 
            onClick={onClick}
            className="bg-white rounded-2xl p-7 shadow-premium hover:shadow-md hover:translate-y-[-2px] border border-[var(--color-border)] hover:border-primary/30 transition-all relative group cursor-pointer"
        >
            {/* Action Buttons (Visible on hover) */}
            <div className="absolute top-5 right-5 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0 z-10">
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                    className="p-2 bg-white shadow-sm hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:text-primary transition-colors"
                    title="Edit Teacher"
                >
                    <Pencil size={14} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onResetPassword && onResetPassword(); }}
                    className="p-2 bg-white shadow-sm hover:bg-amber-50 border border-slate-200 rounded-lg text-slate-600 hover:text-amber-500 transition-colors"
                    title="Reset Password"
                >
                    <KeyRound size={14} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="p-2 bg-white shadow-sm hover:bg-rose-50 border border-slate-200 rounded-lg text-slate-600 hover:text-rose-600 transition-colors"
                    title="Delete Teacher"
                >
                    <UserMinus size={14} />
                </button>
            </div>

            <div className="flex flex-col items-center text-center">
                {/* Avatar Container */}
                <div className="size-20 rounded-full p-1 bg-primary/10 mb-4 flex items-center justify-center overflow-hidden">
                    <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center">
                        <span className="text-lg font-bold text-slate-400">
                            {name.substring(0, 2).toUpperCase()}
                        </span>
                    </div>
                </div>

                {/* Basic Info */}
                <h3 className="text-lg font-bold text-[var(--color-text-main)] mb-0.5">{name}</h3>
                <p className="text-xs text-[var(--color-text-muted)] font-medium mb-4">{email}</p>

                {/* Details Section */}
                <div className="w-full text-left space-y-3 pt-3 border-t border-[var(--color-border)]">
                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-main)] font-semibold">
                        <GraduationCap size={16} className="text-primary" />
                        <span className="text-xs font-medium text-[var(--color-text-muted)] w-24">Qualification:</span>
                        <span className="text-xs">{qualification || 'N/A'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-main)] font-semibold">
                        <BookOpen size={16} className="text-primary" />
                        <span className="text-xs font-medium text-[var(--color-text-muted)] w-24">Specialization:</span>
                        <span className="text-xs">{subject || 'N/A'}</span>
                    </div>

                    {phone && (
                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-main)] font-semibold">
                            <Phone size={16} className="text-primary" />
                            <span className="text-xs font-medium text-[var(--color-text-muted)] w-24">Phone:</span>
                            <span className="text-xs">{phone}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-main)] font-semibold">
                        <Calendar size={16} className="text-primary" />
                        <span className="text-xs font-medium text-[var(--color-text-muted)] w-24">Joining Date:</span>
                        <span className="text-xs">{formattedJoiningDate}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherCard;
