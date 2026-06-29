import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, AlertCircle, Clock, Save } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import {
  useGetClassesQuery,
  useGetStudentsQuery,
  useGetAttendanceQuery,
  useMarkAttendanceMutation,
  useBulkMarkAttendanceMutation,
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  present: { label: 'P', color: 'bg-emerald-50 text-emerald-700 border-emerald-300', icon: <CheckCircle size={14}/> },
  absent:  { label: 'A', color: 'bg-rose-50 text-rose-700 border-rose-300',     icon: <XCircle size={14}/> },
  leave:   { label: 'L', color: 'bg-amber-50 text-amber-700 border-amber-300',   icon: <AlertCircle size={14}/> },
  late:    { label: 'T', color: 'bg-blue-50 text-blue-700 border-blue-300',      icon: <Clock size={14}/> },
};

export default function TeacherStudentAttendance() {
  const user = useSelector(selectCurrentUser);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [localStatus, setLocalStatus] = useState({}); // { studentId: status }
  const [saving, setSaving] = useState(false);

  const { data: classesRes } = useGetClassesQuery();
  const classes = classesRes?.data || [];

  const { data: studentsRes, isLoading: loadingStudents } = useGetStudentsQuery(
    { classId: selectedClass },
    { skip: !selectedClass }
  );
  const students = studentsRes?.data || [];

  const { data: attendanceRes, refetch } = useGetAttendanceQuery(
    { date: selectedDate, classId: selectedClass },
    { skip: !selectedClass }
  );
  const existingRecords = attendanceRes?.data || [];

  // Auto-select first class
  useEffect(() => {
    if (classes.length > 0 && !selectedClass) setSelectedClass(classes[0]._id);
  }, [classes]);

  // Sync existing records into local state
  useEffect(() => {
    const map = {};
    existingRecords.forEach(r => {
      const uid = r.user?._id || r.user;
      if (uid) map[uid] = r.status;
    });
    setLocalStatus(map);
  }, [existingRecords]);

  const markAll = (status) => {
    const map = {};
    students.forEach(s => { map[s._id] = status; });
    setLocalStatus(map);
  };

  const handleSaveAll = async () => {
    if (!selectedClass) return toast.error('Please select a class');
    const records = students.map(s => ({ userId: s._id, status: localStatus[s._id] || 'absent' }));
    setSaving(true);
    try {
      await fetch; // dummy
      // Use bulk endpoint
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/attendance/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
        credentials: 'include',
        body: JSON.stringify({ classId: selectedClass, date: selectedDate, records }),
      });
      const result = await response.json();
      if (result.success) {
        toast.success('Attendance saved for all students');
        refetch();
      } else {
        toast.error(result.message || 'Failed to save attendance');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(localStatus).filter(s => s === 'present').length;
  const absentCount  = Object.values(localStatus).filter(s => s === 'absent').length;

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Student Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">Mark attendance for your assigned class.</p>
        </div>

        {/* Filters */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Select Class</label>
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Summary + Bulk Actions */}
        {selectedClass && students.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-4 text-sm font-semibold">
              <span className="text-emerald-600">✓ Present: {presentCount}</span>
              <span className="text-rose-600">✗ Absent: {absentCount}</span>
              <span className="text-slate-500">Total: {students.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Mark All:</span>
              {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
                <button
                  key={status}
                  onClick={() => markAll(status)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${cfg.color} hover:opacity-80`}
                >
                  {cfg.label}
                </button>
              ))}
              <button
                onClick={handleSaveAll}
                disabled={saving}
                className="ml-2 flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-60"
              >
                <Save size={14} /> {saving ? 'Saving…' : 'Save All'}
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
          {!selectedClass ? (
            <div className="py-20 text-center">
              <Users size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-600">Select a class to begin</p>
            </div>
          ) : loadingStudents ? (
            <div className="py-20"><LoadingScreen variant="contained" text="Loading students…" /></div>
          ) : students.length === 0 ? (
            <div className="py-20 text-center">
              <Users size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-600">No students in this class</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Roll No</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Mark Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {students.map((student, i) => {
                    const current = localStatus[student._id];
                    return (
                      <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-bold text-slate-400">{i + 1}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                              {student.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{student.name}</p>
                              <p className="text-[11px] text-slate-400">{student.admissionNumber || student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm font-medium text-slate-600">
                          {student.rollNo || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-1.5">
                            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
                              <button
                                key={status}
                                onClick={() => setLocalStatus(prev => ({ ...prev, [student._id]: status }))}
                                title={status.charAt(0).toUpperCase() + status.slice(1)}
                                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all
                                  ${current === status ? `${cfg.color} scale-105 shadow-sm` : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                              >
                                {cfg.icon} {cfg.label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
