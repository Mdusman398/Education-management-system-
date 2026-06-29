import React, { useEffect, useRef } from 'react';
import { useLocation, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { authApi, useLogoutUserMutation } from '../../features/auth/authServiceApi';
import { toast } from 'react-hot-toast';
import educationLogo from '../../assets/images/edu sphere.png';
import {
  LayoutDashboard, Users, UserCheck, Layers, BookOpen,
  CheckSquare, FileBarChart, ClipboardList,
  History, MessageSquare, BarChart3, LogOut,
  Award, CreditCard, ClipboardCheck,
} from 'lucide-react';

const ADMIN_MENU = [
  { name: 'Dashboard',    href: '/',                    icon: LayoutDashboard },
  { name: 'Students',     href: '/admin/students',      icon: Users },
  { name: 'Teachers',     href: '/admin/teachers',      icon: UserCheck },
  { name: 'Classes',      href: '/admin/classes',       icon: Layers },
  { name: 'Subjects',     href: '/admin/subjects',      icon: BookOpen },
  { name: 'Attendance',   href: '/admin/attendance',    icon: CheckSquare },
  { name: 'Fees',         href: '/admin/fees',          icon: CreditCard },
  { name: 'Exams',        href: '/admin/exams',         icon: FileBarChart },
  { name: 'Results',      href: '/admin/results',       icon: ClipboardList },
  { name: 'Timetable',    href: '/admin/timetable',     icon: History },
  { name: 'Assignments',  href: '/admin/assignments',   icon: ClipboardCheck },
  { name: 'Notice Board', href: '/admin/notices',       icon: MessageSquare },
  { name: 'Reports',      href: '/admin/reports',       icon: BarChart3 },
];

const TEACHER_MENU = [
  { name: 'Dashboard',          href: '/teacher',            icon: LayoutDashboard },
  { name: 'Student Attendance', href: '/teacher/attendance', icon: CheckSquare },
  { name: 'Marks Entry',        href: '/teacher/marks',      icon: ClipboardList },
  { name: 'Timetable',          href: '/teacher/timetable',  icon: History },
  { name: 'Notices',            href: '/teacher/notices',    icon: MessageSquare },
];

const STUDENT_MENU = [
  { name: 'Dashboard',   href: '/student',             icon: LayoutDashboard },
  { name: 'Attendance',  href: '/student/attendance',  icon: CheckSquare },
  { name: 'Results',     href: '/student/results',     icon: Award },
  { name: 'Timetable',   href: '/student/timetable',   icon: History },
  { name: 'Assignments', href: '/student/assignments', icon: ClipboardCheck },
  { name: 'Fee Records', href: '/student/fees',        icon: CreditCard },
  { name: 'Notices',     href: '/student/notices',     icon: MessageSquare },
];

export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  const location   = useLocation();
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const sidebarRef = useRef(null);
  const [triggerLogout] = useLogoutUserMutation();

  const isTeacher = location.pathname.startsWith('/teacher');
  const isStudent = location.pathname.startsWith('/student');
  const menuItems = isTeacher ? TEACHER_MENU : isStudent ? STUDENT_MENU : ADMIN_MENU;

  const handleLogout = async () => {
    try { await triggerLogout().unwrap(); } catch (_) {}
    dispatch(authApi.util.resetApiState());
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (window.innerWidth < 768 && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setIsSidebarOpen(false);
      }
    };
    if (isSidebarOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isSidebarOpen, setIsSidebarOpen]);

  const closeMobile = () => { if (window.innerWidth < 768) setIsSidebarOpen(false); };

  return (
    <div
      ref={sidebarRef}
      className={`fixed md:sticky top-0 left-0 z-[100] md:z-10 bg-white w-64 flex flex-col h-screen border-r border-[var(--color-border)] shrink-0 transition-transform duration-300 md:translate-x-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* ── Logo ─────────────────────────────────────────────────── */}
      <div className="px-4 py-5 border-b border-[var(--color-border)] flex items-center justify-center bg-white">
        <img
          src={educationLogo}
          alt="EduSphere"
          className="w-full max-w-[140px] h-auto object-contain"
        />
      </div>

      {/* ── Role Badge ───────────────────────────────────────────── */}
      <div className="px-5 py-2.5">
        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${
          isTeacher ? 'bg-teal-50 text-teal-700'   :
          isStudent ? 'bg-amber-50 text-amber-700'  :
                      'bg-indigo-50 text-indigo-700'
        }`}>
          {isTeacher ? 'Teacher Portal' : isStudent ? 'Student Portal' : 'Admin Panel'}
        </span>
      </div>

      {/* ── Navigation ───────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5 no-scrollbar">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === '/' || item.href === '/teacher' || item.href === '/student'}
            onClick={closeMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 py-2.5 px-3 rounded-xl transition-all text-sm font-semibold ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-bold'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`
            }
          >
            <item.icon size={17} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── Logout ───────────────────────────────────────────────── */}
      <div className="p-3 border-t border-[var(--color-border)]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
