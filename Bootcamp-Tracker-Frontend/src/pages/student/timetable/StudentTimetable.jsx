import React, { useState } from 'react';
import { Calendar, Clock, BookOpen } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { useGetTimetablesQuery } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function fmtTime(t) {
  if (!t) return '—';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2,'0')} ${ampm}`;
}

function getCurrentPeriod(periods) {
  const now = new Date();
  const nowMins = now.getHours()*60 + now.getMinutes();
  return periods.findIndex(p => {
    if (!p.startTime || !p.endTime) return false;
    const [sh, sm] = p.startTime.split(':').map(Number);
    const [eh, em] = p.endTime.split(':').map(Number);
    return nowMins >= sh*60+sm && nowMins <= eh*60+em;
  });
}

const PERIOD_COLORS = [
  'border-l-indigo-400', 'border-l-teal-400', 'border-l-amber-400',
  'border-l-rose-400',   'border-l-purple-400', 'border-l-cyan-400', 'border-l-orange-400',
];

export default function StudentTimetable() {
  const user = useSelector(selectCurrentUser);
  const today = DAYS[new Date().getDay() - 1] || 'Monday';
  const [selectedDay, setSelectedDay] = useState(today);

  const classId = user?.classId?._id || user?.classId;

  const { data: ttRes, isLoading } = useGetTimetablesQuery(
    { classId, day: selectedDay },
    { skip: !classId }
  );
  const timetables = ttRes?.data || [];
  const periods = timetables.flatMap(tt => tt.periods || []);
  const currentIdx = selectedDay === today ? getCurrentPeriod(periods) : -1;

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Timetable</h1>
          <p className="text-sm text-slate-500 mt-1">Your weekly class schedule — {user?.classId?.name || 'No class assigned'}.</p>
        </div>

        {/* Day Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {DAYS.map(d => (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all ${
                selectedDay === d
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
              } ${d === today ? 'ring-2 ring-indigo-200' : ''}`}
            >
              {d.slice(0,3)}
              {d === today && <span className="ml-1 text-[9px] font-extrabold opacity-70">TODAY</span>}
            </button>
          ))}
        </div>

        {!classId ? (
          <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl py-20 text-center">
            <BookOpen size={48} className="mx-auto text-slate-200 mb-3" />
            <p className="font-semibold text-slate-600">No class assigned</p>
            <p className="text-sm text-slate-400 mt-1">Contact your administrator to be assigned to a class.</p>
          </div>
        ) : isLoading ? (
          <div className="py-20"><LoadingScreen variant="contained" text="Loading schedule…" /></div>
        ) : periods.length === 0 ? (
          <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl py-20 text-center">
            <Calendar size={48} className="mx-auto text-slate-200 mb-3" />
            <p className="font-semibold text-slate-600">No classes on {selectedDay}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {periods.map((p, idx) => {
              const isNow = idx === currentIdx;
              const colorClass = PERIOD_COLORS[idx % PERIOD_COLORS.length];
              return (
                <div
                  key={idx}
                  className={`bg-white border border-[#e2e8f0] border-l-4 ${colorClass} rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm transition-all ${isNow ? 'ring-2 ring-indigo-300 shadow-md' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-extrabold text-sm shrink-0">
                      P{idx+1}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">
                        {p.subjectId?.name || 'Unknown Subject'}
                        {isNow && (
                          <span className="ml-2 px-2 py-0.5 bg-emerald-500 text-white text-[9px] font-extrabold rounded-full uppercase animate-pulse">
                            Live Now
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {p.teacherId?.name || 'No teacher assigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-[#e2e8f0]">
                    <Clock size={14} className="text-indigo-500" />
                    {fmtTime(p.startTime)} — {fmtTime(p.endTime)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
