import React, { useState, useEffect } from 'react';
import { 
    Clock, 
    AlertCircle, 
    LogIn, 
    LogOut, 
    MapPin, 
    CheckCircle2,
    ArrowRight,
    Search,
    Bell
} from 'lucide-react';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { useGetAttendanceStatusQuery, useCheckInAttendanceMutation, useCheckOutAttendanceMutation } from '../../features/user/userApi';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const CAMPUSES = [
    { name: 'Zaitoon Ashraf IT Park', lat: 24.86283881642106, lng: 67.0861670506632, radius: 15 }, 
];

const getDistanceFromLatLonInMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; 
};

const AttendanceCheckIn = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [showSuccess, setShowSuccess] = useState(false);

    const { data: attendanceData, isLoading: isLoadingAttendance } = useGetAttendanceStatusQuery();
    const [checkInAttendance, { isLoading: isCheckingIn }] = useCheckInAttendanceMutation();
    const [checkOutAttendance, { isLoading: isCheckingOut }] = useCheckOutAttendanceMutation();

    const navigate = useNavigate();
    const { user } = useSelector(state => state.auth);

    const isCheckedIn = attendanceData?.hasCheckedInToday || false;
    const isCheckedOut = attendanceData?.data?.checkOut ? true : false;

    const [currentCampus, setCurrentCampus] = useState(null);
    const [locationStatus, setLocationStatus] = useState('checking');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocationStatus('error');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                let foundCampus = null;
                
                for (const campus of CAMPUSES) {
                    const distance = getDistanceFromLatLonInMeters(latitude, longitude, campus.lat, campus.lng);
                    if (distance <= campus.radius) {
                        foundCampus = campus;
                        break;
                    }
                }
                
                if (foundCampus) {
                    setCurrentCampus(foundCampus);
                    setLocationStatus('found');
                } else {
                    setLocationStatus('not_in_campus');
                }
            },
            (error) => {
                console.error("Error getting location: ", error);
                setLocationStatus('error');
            },
            { enableHighAccuracy: true }
        );
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        }).split(' ');
    };

    const handleCheckIn = async () => {
        try {
            await checkInAttendance().unwrap();
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
            toast.success("Successfully checked in for today!");
        } catch (error) {
            console.error("Failed to check in:", error);
            toast.error(error?.data?.message || "Failed to check in");
        }
    };

    const handleCheckOut = async () => {
        try {
            await checkOutAttendance().unwrap();
            toast.success("Successfully checked out for today!");
        } catch (error) {
            console.error("Failed to check out:", error);
            toast.error(error?.data?.message || "Failed to check out");
        }
    };

    const [timeStr, amPm] = formatTime(currentTime);
    const currentHour = currentTime.getHours();
    const checkInTime = attendanceData?.checkInTime || "10:00";
    const checkOutTime = attendanceData?.checkOutTime || "18:00";
    const [checkInHour] = checkInTime.split(':').map(Number);
    const [checkOutHour] = checkOutTime.split(':').map(Number);
    const isTimeValid = currentHour >= checkInHour && currentHour < checkOutHour;

    const canCheckIn = !isCheckedIn && !isLoadingAttendance && isTimeValid && locationStatus === 'found';
    const weeklyHours = (attendanceData?.weeklyPresentCount || 0) * 8;

    const recentActivity = [
        { type: 'Check-out', time: 'Yesterday, 5:12 PM', icon: <LogOut size={16} />, color: 'text-slate-500' },
        { type: 'Check-in', time: 'Yesterday, 8:54 AM', icon: <LogIn size={16} />, color: 'text-slate-500' },
        { type: 'Schedule Verified', time: 'Oct 24, 2023', icon: <CheckCircle2 size={16} />, color: 'text-emerald-500' }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
            <Breadcrumbs />

            <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Attendance</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage your daily access and view attendance history.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Check-in Area */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                            <div>
                                <h2 className="text-sm font-medium text-slate-500 mb-2">Current System Time</h2>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-semibold text-slate-900 tracking-tight">{timeStr}</span>
                                    <span className="text-xl font-medium text-slate-500">{amPm}</span>
                                </div>
                                <div className="mt-4 flex items-center gap-2 text-sm">
                                    <MapPin size={16} className={locationStatus === 'found' ? "text-emerald-600" : "text-amber-500"} />
                                    <span className={locationStatus === 'found' ? "text-emerald-700" : "text-amber-700 font-medium"}>
                                        {locationStatus === 'found' && currentCampus ? currentCampus.name : locationStatus === 'checking' ? 'Detecting Location...' : 'Not in Campus Zone'}
                                    </span>
                                </div>
                            </div>

                            <div className="w-full md:w-auto flex flex-col items-center gap-3">
                                {!isCheckedIn ? (
                                    <button 
                                        disabled={(!canCheckIn && !isCheckedIn) || isCheckingIn || isLoadingAttendance}
                                        onClick={handleCheckIn}
                                        className={`w-full md:w-48 py-3.5 px-6 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                                            (!canCheckIn || isCheckingIn)
                                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                                : 'bg-black text-white hover:bg-slate-800 shadow-sm'
                                        }`}
                                    >
                                        {isCheckingIn || isLoadingAttendance ? (
                                            <><LogIn size={18} className="animate-pulse" /> Validating...</>
                                        ) : (
                                            <><LogIn size={18} /> Check In</>
                                        )}
                                    </button>
                                ) : !isCheckedOut ? (
                                    <button 
                                        disabled={isCheckingOut}
                                        onClick={handleCheckOut}
                                        className={`w-full md:w-48 py-3.5 px-6 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all bg-red-600 text-white hover:bg-red-700 shadow-sm ${isCheckingOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {isCheckingOut ? (
                                            <><LogOut size={18} className="animate-pulse" /> Checking Out...</>
                                        ) : (
                                            <><LogOut size={18} /> Check Out</>
                                        )}
                                    </button>
                                ) : (
                                    <div className="w-full md:w-48 py-3.5 px-6 rounded-lg font-medium text-sm flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        <CheckCircle2 size={18} /> Completed
                                    </div>
                                )}
                                
                                {isCheckedIn && !isCheckedOut && (
                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                        <CheckCircle2 size={12} className="text-emerald-500" /> Checked in, ready to check out
                                    </p>
                                )}
                                {isCheckedOut && (
                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                        <CheckCircle2 size={12} className="text-emerald-500" /> Session completed
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Status Messages */}
                        <div className="mt-8 space-y-3">
                            {!isTimeValid && (
                                <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 flex gap-3 text-rose-700 text-sm">
                                    <Clock size={20} className="shrink-0" />
                                    <div>
                                        <p className="font-medium">Check-in closed</p>
                                        <p className="opacity-90">Daily access is only available between {checkInTime} and {checkOutTime}.</p>
                                    </div>
                                </div>
                            )}

                            {isTimeValid && locationStatus === 'not_in_campus' && (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-amber-800 text-sm">
                                    <MapPin size={20} className="shrink-0" />
                                    <div>
                                        <p className="font-medium">Out of Bounds</p>
                                        <p className="opacity-90">You must be physically present at the Zaitoon Ashraf campus to check in.</p>
                                    </div>
                                </div>
                            )}

                            {isTimeValid && locationStatus === 'error' && (
                                <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 flex gap-3 text-rose-700 text-sm">
                                    <AlertCircle size={20} className="shrink-0" />
                                    <div>
                                        <p className="font-medium">Location Error</p>
                                        <p className="opacity-90">Browser location access was denied or failed. Please enable location services.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-medium text-slate-900 text-sm">Recent Activity</h3>
                            <button 
                                onClick={() => navigate(user?.role === 'teacher' ? '/teacher/attendance' : '/student/progress/history')}
                                className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                            >
                                View full history
                            </button>
                        </div>
                        <div className="p-2">
                            {recentActivity.map((activity, idx) => (
                                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors gap-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-md bg-slate-100 ${activity.color}`}>
                                            {activity.icon}
                                        </div>
                                        <span className="text-sm font-medium text-slate-700">{activity.type}</span>
                                    </div>
                                    <span className="text-sm text-slate-500">{activity.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Side Stats */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm font-medium text-slate-900 mb-6">Weekly Metrics</h3>
                        
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-sm text-slate-500">On-time Rate</span>
                                    <span className="text-lg font-semibold text-slate-900">94%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[94%]" />
                                </div>
                            </div>
                            
                            <div>
                                <div className="flex justify-between items-baseline mb-2">
                                    <span className="text-sm text-slate-500">Total Hours</span>
                                    <span className="text-lg font-semibold text-slate-900">{weeklyHours} / 48</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[85%]" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {showSuccess && (
                <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 text-sm z-50">
                    <CheckCircle2 size={18} className="text-emerald-400" />
                    Check-in Successful
                </div>
            )}
        </div>
    );
};

export default AttendanceCheckIn;
