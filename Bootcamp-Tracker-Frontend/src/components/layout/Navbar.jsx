import React, { useState, useEffect, useRef } from 'react';
import { Bell, Menu, Search, Command, Sun, Moon, Coffee, ExternalLink, User as UserIcon } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../features/auth/authSelectors';
import NotificationDropdown from '../common/NotificationDropdown';
import { useGetNotificationsQuery } from '../../features/notifications/notificationApi';
import { useGetAllUsersQuery, useGetUsersByRoleQuery } from '../../features/user/userApi';

export default function Navbar({ onToggleSidebar }) {
    const navigate   = useNavigate();
    const location   = useLocation();
    const user       = useSelector(selectCurrentUser);

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [searchQuery,   setSearchQuery]   = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const notificationsRef  = useRef(null);
    const searchInputRef    = useRef(null);
    const searchDropdownRef = useRef(null);

    const isTeacher = location.pathname.startsWith('/teacher');
    const isStudent = location.pathname.startsWith('/student');

    // Keyboard shortcut Cmd+K
    useEffect(() => {
        const handleKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    // Close search dropdown outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (
                searchDropdownRef.current && !searchDropdownRef.current.contains(e.target) &&
                searchInputRef.current  && !searchInputRef.current.contains(e.target)
            ) {
                setIsSearchFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Close notifications outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
                setIsNotificationsOpen(false);
            }
        };
        if (isNotificationsOpen) document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isNotificationsOpen]);

    // Notifications
    const { data: notificationResponse } = useGetNotificationsQuery(null, {
        pollingInterval: 30000,
        refetchOnFocus: false,
    });
    const unreadCount = notificationResponse?.unreadCount || 0;

    // Search — admin searches all users, teacher searches students only
    const { data: adminUserResults } = useGetAllUsersQuery(
        { search: searchQuery },
        { skip: !searchQuery || !isSearchFocused || user?.role !== 'admin' }
    );
    const { data: teacherStudentResults } = useGetUsersByRoleQuery(
        { role: 'student', search: searchQuery },
        { skip: !searchQuery || !isSearchFocused || user?.role !== 'teacher' }
    );
    const filteredUsers = (
        user?.role === 'admin' ? adminUserResults?.users : teacherStudentResults?.users
    )?.slice(0, 4) || [];

    // Greeting
    const firstName = user?.name?.split(' ')[0] || 'User';
    const getGreeting = () => {
        const h = new Date().getHours();
        if (h >= 5  && h < 12) return { text: `Good Morning, ${firstName}!`,   icon: <Coffee className="text-amber-500" size={16}/> };
        if (h >= 12 && h < 17) return { text: `Good Afternoon, ${firstName}!`, icon: <Sun className="text-orange-500" size={16}/> };
        return { text: `Good Evening, ${firstName}!`, icon: <Moon className="text-indigo-400" size={16}/> };
    };
    const greeting = getGreeting();

    return (
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[var(--color-border-soft)] h-16 flex items-center shrink-0">
            <div className="w-full flex justify-between items-center px-4 md:px-8 h-full gap-6">

                {/* Left — Toggle + Greeting */}
                <div className="flex items-center gap-4 min-w-max">
                    <button
                        onClick={onToggleSidebar}
                        className="md:hidden text-slate-500 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <Menu size={20}/>
                    </button>
                    <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[var(--color-background)] rounded-full border border-[var(--color-border-soft)]">
                        {greeting.icon}
                        <span className="text-sm font-bold text-slate-800">{greeting.text}</span>
                    </div>
                </div>

                {/* Center — Search (hidden for students) */}
                {!isStudent && (
                    <div className="hidden md:flex flex-1 max-w-md relative group">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                            <Search size={16}/>
                        </div>
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search users… (⌘K)"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            className="w-full h-10 pl-9 pr-12 bg-[var(--color-background)] border border-transparent focus:border-indigo-300 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all placeholder:text-slate-400 shadow-xs"
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                            <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded-md shadow-xs">
                                <Command size={9}/> K
                            </kbd>
                        </div>

                        {/* Search Dropdown */}
                        {isSearchFocused && searchQuery && (
                            <div
                                ref={searchDropdownRef}
                                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-[var(--color-border-soft)] shadow-xl overflow-hidden z-50"
                            >
                                <div className="max-h-[360px] overflow-y-auto p-2">
                                    {filteredUsers.length > 0 ? (
                                        <>
                                            <p className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Users</p>
                                            {filteredUsers.map(u => (
                                                <button
                                                    key={u._id}
                                                    onClick={() => { setIsSearchFocused(false); setSearchQuery(''); }}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                        <UserIcon size={14}/>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800">{u.name}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase">{u.role} · {u.email}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </>
                                    ) : (
                                        <div className="p-8 text-center">
                                            <Search size={24} className="mx-auto text-slate-200 mb-2"/>
                                            <p className="text-sm text-slate-400 font-medium">No results for "{searchQuery}"</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Right — Bell + Profile */}
                <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <div className="relative" ref={notificationsRef}>
                        <button
                            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                            className={`relative p-2.5 rounded-xl transition-all ${
                                isNotificationsOpen
                                    ? 'bg-indigo-50 text-indigo-600'
                                    : 'text-slate-500 hover:bg-slate-100'
                            }`}
                        >
                            <Bell size={20} className={unreadCount > 0 ? 'animate-pulse' : ''}/>
                            {unreadCount > 0 && (
                                <span className="absolute top-2 right-2 w-4 h-4 bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center rounded-full border-2 border-white">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </button>
                        {isNotificationsOpen && (
                            <NotificationDropdown
                                onClose={() => setIsNotificationsOpen(false)}
                                notifications={notificationResponse?.data || []}
                                unreadCount={unreadCount}
                            />
                        )}
                    </div>

                    <div className="hidden sm:block h-6 w-px bg-slate-200"/>

                    {/* Profile */}
                    <button
                        onClick={() => navigate(isTeacher ? '/teacher' : isStudent ? '/student' : '/')}
                        className="flex items-center gap-2.5 p-1 pr-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer group"
                    >
                        <div className="w-9 h-9 rounded-full ring-2 ring-indigo-100 group-hover:ring-indigo-300 transition-all overflow-hidden shrink-0">
                            <img
                                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff`}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="hidden lg:block text-left">
                            <p className="text-sm font-bold text-slate-800 leading-none group-hover:text-indigo-600 transition-colors">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                {user?.role || 'Guest'}
                            </p>
                        </div>
                    </button>
                </div>

            </div>
        </header>
    );
}
