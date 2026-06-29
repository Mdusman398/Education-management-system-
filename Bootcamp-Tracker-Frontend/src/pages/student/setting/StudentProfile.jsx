import { useState, useRef } from "react";
import { 
    User, Mail, Phone, Shield, Edit3, Camera, 
    CheckCircle2, ClipboardList, Award, Bell, LogOut, Save, Lock 
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser } from "../../../features/auth/authSelectors";
import { logout } from '../../../features/auth/authSlice';
import { authApi, useLogoutUserMutation } from '../../../features/auth/authServiceApi';
import Breadcrumbs from "../../../components/common/Breadcrumbs";
import Button from "../../../components/common/Button";
import { useGetStudentStatsQuery } from "../../../features/student/studentApi";
import { useUpdateProfileMutation } from "../../../features/user/userApi";
import { useGetNotificationsQuery } from "../../../features/notifications/notificationApi";
import { toast } from "react-hot-toast";

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff';

function Field({ icon: Icon, label, value, onChange, disabled, type = 'text' }) {
    return (
        <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">{label}</label>
            <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-colors ${disabled ? 'bg-[var(--color-surface-alt)] border-[var(--color-border)] opacity-80' : 'bg-white border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20'}`}>
                <Icon size={16} className="text-[var(--color-text-light)] shrink-0" />
                <input
                    type={type}
                    className="flex-1 bg-transparent text-sm font-semibold text-[var(--color-text-main)] outline-none disabled:text-[var(--color-text-muted)]"
                    value={value}
                    disabled={disabled}
                    onChange={onChange}
                />
            </div>
        </div>
    );
}

export default function StudentProfile() {
    const user = useSelector(selectCurrentUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [saved, setSaved] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [triggerLogout] = useLogoutUserMutation();
    const fileInputRef = useRef(null);
    const [avatarFile, setAvatarFile] = useState(null);

    const { data: studentStatsResponse } = useGetStudentStatsQuery();
    const studentStats = studentStatsResponse?.data;
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const { data: notificationData } = useGetNotificationsQuery();

    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        role: user?.role || 'Student',
        avatar: user?.avatar || DEFAULT_AVATAR,
    });

    const stats = [
        { label: "Avg. Grade", value: studentStats?.avgGrade || "N/A", icon: Award, color: "var(--color-primary)" },
        { label: "Attendance", value: studentStats?.attendance || "N/A", icon: ClipboardList, color: "#059669" },
        { label: "Assignments", value: studentStats?.completedAssignments || "0", icon: CheckCircle2, color: "#d97706" },
        { label: "Bootcamp Day", value: studentStats?.totalDays || "0", icon: Shield, color: "#7c3aed" },
    ];

    const recentActivity = notificationData?.data?.slice(0, 5).map(n => {
        const dateObj = new Date(n.createdAt || n.time);
        return {
            message: n.message,
            time: isNaN(dateObj.getTime()) ? 'Just now' : dateObj.toLocaleDateString(),
        };
    }) || [];

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('email', form.email);
            formData.append('phone', form.phone);
            formData.append('bio', form.bio);
            if (avatarFile) formData.append('avatar', avatarFile);

            await updateProfile(formData).unwrap();
            setIsEditing(false);
            setSaved(true);
            setAvatarFile(null);
            toast.success("Profile updated successfully");
            setTimeout(() => setSaved(false), 2500);
        } catch (err) {
            toast.error(err?.data?.message || "Failed to update profile");
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setAvatarFile(null);
        setForm({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            bio: user?.bio || '',
            role: user?.role || 'Student',
            avatar: user?.avatar || DEFAULT_AVATAR,
        });
    };

    const handleLogout = async () => {
        try {
            await triggerLogout().unwrap();
        } catch (err) {
            console.error("Logout API failed:", err);
        } finally {
            dispatch(authApi.util.resetApiState());
            dispatch(logout());
            toast.success('Logged out successfully');
            navigate('/login', { replace: true });
        }
    };

    return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <Breadcrumbs />

            {/* Hero Banner + Avatar */}
            <div className="relative mb-6">
                <div className="rounded-2xl h-36 bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] overflow-hidden">
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
                    <div className="absolute top-4 right-4">
                        <Button variant="secondary" onClick={() => isEditing ? handleCancel() : setIsEditing(true)} className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-white/30" icon={<Edit3 size={15} />}>
                            {isEditing ? 'Cancel' : 'Edit Profile'}
                        </Button>
                    </div>
                </div>
                <div className="absolute left-4 sm:left-6 -bottom-10 sm:-bottom-10 flex items-end gap-4 w-[calc(100%-1rem)] sm:w-auto">
                    <div className="relative group cursor-pointer" onClick={() => isEditing && fileInputRef.current?.click()}>
                        <img 
                            src={avatarFile ? URL.createObjectURL(avatarFile) : form.avatar} 
                            alt={form.name} 
                            className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-xl transition-opacity group-hover:opacity-90"
                            onError={e => { e.target.src = DEFAULT_AVATAR; }} 
                        />
                        {isEditing && (
                            <div className="absolute inset-0 bg-black/50 rounded-2xl flex flex-col items-center justify-center transition-opacity">
                                <Camera size={24} className="text-white mb-1" />
                                <span className="text-white text-[10px] font-bold uppercase tracking-wider">Change</span>
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => {
                            if (e.target.files?.[0]) setAvatarFile(e.target.files[0]);
                        }} />
                    </div>
                </div>
            </div>

            {/* Name & Role */}
            <div className="ml-6 mt-14 mb-6">
                <h1 className="text-2xl font-bold text-[var(--color-text-main)] capitalize">{form.name}</h1>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 bg-[var(--color-primary-muted)] text-[var(--color-primary)] text-xs font-bold px-3 py-1 rounded-full">
                        <Shield size={11} /> {form.role}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)] font-medium">{form.email}</span>
                    {saved && (
                        <span className="inline-flex items-center gap-1 bg-[var(--color-success-bg)] text-[var(--color-success)] text-xs font-bold px-3 py-1 rounded-full transition-all animate-in fade-in zoom-in duration-300">
                             ✓ Profile saved
                        </span>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}18`, color }}>
                            <Icon size={20} />
                        </div>
                        <div>
                            <p className="text-xl font-bold text-[var(--color-text-main)]">{value}</p>
                            <p className="text-xs text-[var(--color-text-muted)] font-medium">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Form Card */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--color-border-soft)] flex items-center gap-2">
                            <User size={18} className="text-[var(--color-primary)]" />
                            <h2 className="font-bold text-[var(--color-text-main)]">Personal Information</h2>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                <Field icon={User} label="Full Name" value={form.name} disabled={!isEditing} onChange={e => setForm({ ...form, name: e.target.value })} />
                                <Field icon={Mail} label="Email Address" value={form.email} disabled={true} onChange={e => setForm({ ...form, email: e.target.value })} />
                                <Field icon={Shield} label="Designation" value={form.role} disabled={true} />
                                <Field icon={Phone} label="Phone Number" value={form.phone} disabled={!isEditing} onChange={e => setForm({ ...form, phone: e.target.value })} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Bio & Experience</label>
                                <textarea
                                    className={`w-full rounded-xl px-4 py-3 border text-sm font-semibold text-[var(--color-text-main)] outline-none resize-none transition-all ${!isEditing ? 'bg-[var(--color-surface-alt)] border-[var(--color-border)] text-[var(--color-text-muted)]' : 'bg-white border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20'}`}
                                    rows={4}
                                    value={form.bio}
                                    disabled={!isEditing}
                                    onChange={e => setForm({ ...form, bio: e.target.value })}
                                    placeholder="Tell others about your learning journey or background..."
                                />
                            </div>
                            {isEditing && (
                                <div className="flex justify-end gap-3 pt-4">
                                    <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
                                    <Button variant="primary" type="submit" isLoading={isUpdating} icon={<Save size={15} />}>Save Changes</Button>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Security Card */}
                    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--color-border-soft)] flex items-center gap-2">
                            <Lock size={18} className="text-[var(--color-primary)]" />
                            <h2 className="font-bold text-[var(--color-text-main)]">Security Settings</h2>
                        </div>
                        <div className="p-6">
                            <div className="flex items-center justify-between bg-[var(--color-background)] p-4 sm:p-5 rounded-xl border border-[var(--color-border-soft)]">
                                <div>
                                    <p className="text-sm font-bold text-[var(--color-text-main)]">Account Password</p>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-1 font-medium italic">Ensure your account stays protected with a strong password.</p>
                                </div>
                                <Button 
                                    variant="secondary" 
                                    onClick={() => navigate('/change-password')}
                                    className="font-bold border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-all"
                                >
                                    Change Password
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--color-border-soft)] flex items-center gap-2">
                            <ClipboardList size={18} className="text-[var(--color-primary)]" />
                            <h2 className="font-bold text-[var(--color-text-main)]">Recent Activity</h2>
                        </div>
                        <div className="p-6">
                            {recentActivity.length > 0 ? (
                                <div className="space-y-5">
                                    {recentActivity.map((activity, idx) => (
                                        <div key={idx} className="flex gap-4 group">
                                            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center text-[var(--color-primary)] shrink-0 group-hover:bg-[var(--color-primary)]/10 transition-colors">
                                                <Bell size={14} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-[var(--color-text-main)] leading-snug">{activity.message}</p>
                                                <p className="text-[10px] text-[var(--color-text-muted)] font-medium mt-1">{activity.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-[var(--color-text-muted)] text-center py-4">No recent activity</p>
                            )}
                        </div>
                    </div>

                    <Button
                        variant="danger"
                        className="w-full shadow-sm hover:shadow-md"
                        onClick={handleLogout}
                        icon={<LogOut size={18} />}
                    >
                        Sign Out
                    </Button>
                </div>
            </div>
        </div>
    );
}