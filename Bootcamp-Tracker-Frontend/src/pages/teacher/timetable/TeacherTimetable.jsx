import React, { useState } from 'react';
import { Calendar, Clock, BookOpen } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { useGetClassesQuery, useGetTimetablesQuery } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function getCurrentPeriod(periods) {
  const now = new Date();
  const hhmm = (str) => { const [h,m] = str.split(':').map(Number); return h*60+m; };
  const nowMins = now.getHours()*60 + now.getMinutes();
  return periods.find(p => {
    if (!p.startTime || !p.endTime) return false;
    const start = hhmm(p.startTime);
    const end   = hhmm(p.endTime);
    return nowMins >= start && nowMins <= end;
  });
}

function fmtTime(t) {
  if (!t) return '—';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2,'0')} ${ampm}`;
}

export default function TeacherTimetable() {
  const user = useSelector(selectCurrentUser);
  const today = DAYS[new Date().getDay() - 1] || 'Monday';
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedClass, setSelectedClass] = useState('');

  const { data: classesRes } = useGetClassesQuery();
  const classes = classesRes?.data || [];

  const { data: ttRes, isLoading } = useGetTimetablesQuery(
    { classId: selectedClass, day: selectedDay },
    { skip: !selectedClass }
  );
  const timetables = ttRes?.data || [];

  // Find current active period across all classes for this teacher
  const activePeriod = timetables.flatMap(tt => tt.periods || []).find(p =>
    (p.teacherId?._id || p.teacherId) === user?._id
  );
  const liveActivePeriod = activePeriod ? getCurrentPeriod(
    timetables.flatMap(tt => tt.periods || []).filter(p =>
      (p.teacherId?._id || p.teacherId) === user?._id
    )
  ) : null;

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Timetable</h1>
          <p className="text-sm text-slate-500 mt-1">Your weekly teaching schedule.</p>
        </div>

        {/* Current Active Period Banner */}
        {liveActivePeriod && (
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-5 text-white mb-6 flex items-center gap-4 shadow-md">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider">Current Active Period</p>
              <p className="text-xl font-extrabold mt-0.5">
                {liveActivePeriod.subjectId?.name || 'Class in progress'}
              </p>
              <p className="text-emerald-200 text-sm mt-0.5">
                {fmtTime(liveActivePeriod.startTime)} — {fmtTime(liveActivePeriod.endTime)}
              </p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Class</label>
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All classes</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Day</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(d => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                    selectedDay === d
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {d.slice(0,3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Timetable */}
        {isLoading ? (
          <div className="py-20"><LoadingScreen variant="contained" text="Loading schedule…" /></div>
        ) : timetables.length === 0 ? (
          <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl py-20 text-center">
            <Calendar size={48} className="mx-auto text-slate-200 mb-3" />
            <p className="font-semibold text-slate-600">No schedule for {selectedDay}</p>
            <p className="text-sm text-slate-400 mt-1">Select a class and day to view periods.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {timetables.map(tt => (
              <div key={tt._id} className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-[#e2e8f0] bg-slate-50 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen size={16} className="text-indigo-600" />
                    {tt.classId?.name || 'Unknown Class'}
                  </h3>
                  <span className="text-xs font-bold text-slate-400 uppercase">{tt.day}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50">
                      <tr>
                        <th className="px-5 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Period</th>
                        <th className="px-5 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Time</th>
                        <th className="px-5 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Subject</th>
                        <th className="px-5 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Teacher</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f8fafc]">
                      {(tt.periods || []).map((p, idx) => {
                        const isCurrentPeriod = liveActivePeriod === p;
                        return (
                          <tr key={idx} className={`transition-colors ${isCurrentPeriod ? 'bg-emerald-50' : 'hover:bg-slate-50/50'}`}>
                            <td className="px-5 py-3 text-sm font-bold text-slate-500">P{idx+1}</td>
                            <td className="px-5 py-3 text-sm font-medium text-slate-600">
                              {fmtTime(p.startTime)} — {fmtTime(p.endTime)}
                              {isCurrentPeriod && (
                                <span className="ml-2 px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-bold rounded-full uppercase">Now</span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-sm font-semibold text-slate-800">{p.subjectId?.name || '—'}</td>
                            <td className="px-5 py-3 text-sm text-slate-500">{p.teacherId?.name || '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
