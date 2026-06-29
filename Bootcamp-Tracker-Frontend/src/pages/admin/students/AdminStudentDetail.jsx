import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Mail, Calendar, UserCircle, Loader2, Shield, BookOpen,
    ArrowLeft, Hash, CheckCircle2, XCircle, Clock
} from 'lucide-react';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import { useGetUserByIdQuery, useUpdateUserMutation } from '../../../features/user/userApi';
import StatusSelect from '../../../components/common/StatusSelect';
import { toast } from 'react-hot-toast';

const AdminStudentDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: response, isLoading, error, refetch } = useGetUserByIdQuery(id);
    const [updateUser, { isLoading: isUpdatingStatus }] = useUpdateUserMutation();

    const studentData = response?.user;

    const handleStatusChange = async (newStatus) => {
        try {
            await updateUser({ id, studentStatus: newStatus }).unwrap();
            toast.success('Student status updated successfully');
            refetch();
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update status');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-[var(--color-primary)]" size={40} />
            </div>
        );
    }

    if (error || !studentData) {
        return (
            <div className="text-center py-20 text-[var(--color-text-muted)]">
                <p className="text-lg font-bold">Student not found or error loading profile</p>
                <Button variant="ghost" className="mt-4" onClick={() => navigate('/students')}>
                    Back to Students
                </Button>
            </div>
        );
    }

    const statusConfig = {
        enrolled: { label: 'Active', cls: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle2 size={14} /> },
        completed: { label: 'Graduated', cls: 'bg-blue-100 text-blue-700 border-blue-200', icon: <CheckCircle2 size={14} /> },
        dropout: { label: 'Dropped Out', cls: 'bg-red-100 text-red-600 border-red-200', icon: <XCircle size={14} /> },
    };

    const sc = statusConfig[studentData.studentStatus] || { label: studentData.studentStatus, cls: 'bg-slate-100 text-slate-500', icon: <Clock size={14} /> };

    return (
        <div className="space-y-8 max-w-5xl mx-auto mb-10 px-2 md:px-0">
            {/* Back + Breadcrumb */}
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="sm"
                    icon={<ArrowLeft size={16} />}
                    onClick={() => navigate('/students')}
                >
                    Students
                </Button>
                <Breadcrumbs customLabel={studentData.name} />
            </div>

            {/* Profile Header */}
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-10 bg-white border border-[var(--color-border)] rounded-2xl p-8 shadow-sm">
                <div className="relative shrink-0">
                    <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center text-5xl font-bold">
                        {studentData.avatar
                            ? <img src={studentData.avatar} alt={studentData.name} className="w-full h-full object-cover" />
                            : studentData.name?.charAt(0)?.toUpperCase()
                        }
                    </div>
                </div>

                <div className="flex-grow text-center md:text-left">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2 justify-center md:justify-start">
                        <h1 className="text-3xl font-bold text-[var(--color-text-main)]">{studentData.name}</h1>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase border ${sc.cls}`}>
                            {sc.icon} {sc.label}
                        </span>
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)] mb-6">{studentData.email}</p>

                    {/* Quick Details */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-[var(--color-background)] rounded-xl border border-[var(--color-border-soft)]">
                            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center text-[var(--color-primary)]">
                                <Hash size={15} />
                            </div>
                            <div>
                                <p className="text-[9px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Roll No.</p>
                                <p className="text-sm font-bold text-[var(--color-text-main)]">{studentData.rollNo || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-[var(--color-background)] rounded-xl border border-[var(--color-border-soft)]">
                            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center text-[var(--color-primary)]">
                                <BookOpen size={15} />
                            </div>
                            <div>
                                <p className="text-[9px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Bootcamp</p>
                                <p className="text-sm font-bold text-[var(--color-text-main)] truncate max-w-[120px]">{studentData.studentBootcampId?.name || 'Not Assigned'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-[var(--color-background)] rounded-xl border border-[var(--color-border-soft)]">
                            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center text-[var(--color-primary)]">
                                <Calendar size={15} />
                            </div>
                            <div>
                                <p className="text-[9px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Joined</p>
                                <p className="text-sm font-bold text-[var(--color-text-main)]">{studentData.createdAt ? new Date(studentData.createdAt).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Management */}
            <div className="bg-white border border-[var(--color-border)] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">
                    <Shield size={16} className="text-[var(--color-primary)]" />
                    Manage Student Status
                </div>
                <StatusSelect
                    currentStatus={studentData.studentStatus}
                    onStatusChange={handleStatusChange}
                    isLoading={isUpdatingStatus}
                />
            </div>

            {/* Domain Info */}
            {studentData.domainId && (
                <div className="bg-white border border-[var(--color-border)] rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
                        <BookOpen size={15} className="text-[var(--color-primary)]" /> Domain Assignment
                    </h3>
                    <p className="text-lg font-bold text-[var(--color-text-main)]">{studentData.domainId?.name || 'N/A'}</p>
                </div>
            )}
        </div>
    );
};

export default AdminStudentDetail;
