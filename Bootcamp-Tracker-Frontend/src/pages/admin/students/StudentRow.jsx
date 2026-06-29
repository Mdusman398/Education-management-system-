import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, UserX, Pencil, KeyRound, Calendar, Phone, MapPin } from 'lucide-react';

const StudentRow = ({ 
    _id: id, 
    name, 
    email, 
    fatherName, 
    admissionNumber, 
    classId: cls, 
    sectionId, 
    phone, 
    gender, 
    dateOfBirth, 
    address, 
    createdAt, 
    onEdit, 
    onDelete, 
    onResetPassword 
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const formattedDob = dateOfBirth ? new Date(dateOfBirth).toLocaleDateString() : 'N/A';

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <tr className="hover:bg-slate-50 transition-colors group">
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 overflow-hidden shrink-0 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">
                            {name.substring(0, 2).toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-slate-900 block">{name}</span>
                        <span className="text-[11px] text-slate-400 font-medium">Adm No: {admissionNumber || 'N/A'}</span>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                <span className="text-sm text-slate-600 block font-medium">{email}</span>
                {phone && (
                    <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                        <Phone size={10} /> {phone}
                    </span>
                )}
            </td>
            <td className="px-4 py-3 text-sm text-slate-600 font-semibold">{fatherName || 'N/A'}</td>
            <td className="px-4 py-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary">
                    {cls?.name || 'N/A'}
                </span>
            </td>
            <td className="px-4 py-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                    Section {sectionId || 'N/A'}
                </span>
            </td>
            <td className="px-4 py-3">
                <span className="text-sm text-slate-600 block font-medium capitalize">{gender || 'N/A'}</span>
                <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <Calendar size={10} /> {formattedDob}
                </span>
            </td>
            <td className="px-4 py-3 text-right relative">
                <div ref={menuRef} className="inline-block">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`p-1.5 rounded-md transition-all ${isMenuOpen ? 'bg-primary text-white' : 'text-slate-400 hover:text-primary hover:bg-slate-50'}`}
                    >
                        <MoreVertical size={18} />
                    </button>

                    {isMenuOpen && (
                        <div className="absolute right-6 top-12 z-[100] w-40 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                            <button
                                onClick={() => { onEdit(); setIsMenuOpen(false); }}
                                className="w-full px-4 py-2 flex items-center gap-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                <Pencil size={14} className="text-slate-400" />
                                Edit Student
                            </button>
                            <button
                                onClick={() => { onResetPassword && onResetPassword(); setIsMenuOpen(false); }}
                                className="w-full px-4 py-2 flex items-center gap-3 text-xs font-bold text-amber-600 hover:bg-amber-50 transition-colors"
                            >
                                <KeyRound size={14} />
                                Reset Password
                            </button>
                            <div className="my-1 border-t border-slate-100"></div>
                            <button
                                onClick={() => { onDelete(); setIsMenuOpen(false); }}
                                className="w-full px-4 py-2 flex items-center gap-3 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <UserX size={14} />
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </td>
        </tr>
    );
};

export default StudentRow;
