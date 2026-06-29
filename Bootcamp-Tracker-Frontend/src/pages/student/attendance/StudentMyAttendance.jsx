import React, { useState } from 'react';
import { CheckSquare, CheckCircle, XCircle, AlertCircle, Clock, BarChart2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { useGetAttendanceQuery, useGetAttendanceSummaryQuery } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

const STATUS_CONFIG = {
  present: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <CheckCircle size={12}/> },
  absent:  { color: 'bg-rose-50 text-rose-700 border-rose-200',     icon: <XCircle size={12}/> },
  leave:   { color: 'bg-amber-50 text-amber-700 border-amber-200',   icon: <AlertCircle size={12}/> },
  late:    { color: 'bg-blue-50 text-blue-700 border-blue-200',      icon: <Clock size={12}/> },
};

export default function StudentMyAttendance() {
  const user = useSelector(selectCurrentUser);
  const [range, setRange] = useState('month');

  const getDateRange = () => {
    const end = new Date();
    const start = new Date();
    if (range === 'today') {
      start.setHours(0,0,0,0);
    } else if (range === '3days') {
      start.setDate(end.getDate() - 3);
    } else if (range === 'week') {
      start.setDate(end.getDate() - 7);
    } else {
      start.setDate(1);
    }
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    };
  };

  const { startDate, endDate } = getDateRange();

  const { data: attRes, isLoading } = useGetAttendanceQuery({
    user: user?._id,
    startDate,
    endDate,
  }, { skip: !user?._id });

  const { data: summaryRes } = useGetAttendanceSummaryQuery({
    userId: user?._id,
  }, { skip: !user?._id });

  const records  = (attRes?.data || []).sort((a,b) => new Date(b.date) - new Date(a.date));
  const summary  = summaryRes?.data || { present: 0, absent: 0, leave: 0, late: 0, total: 0, percentage: 0 };

  const RANGES = [
    { key: 'today', label: 'Today' },
    { key: '3days', label: 'Last 3 Days' },
    { key: 'week',  label: 'This Week' },
    { key: 'month', label: 'This Month' },
  ];

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">View your attendance history and statistics.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-7">
          {[
            { label: 'Total',   value: summary.total,      color: 'bg-slate-50 text-slate-700' },
            { label: 'Present', value: summary.present,    color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Absent',  value: summary.absent,     color: 'bg-rose-50 text-rose-700' },
            { label: 'Leave',   value: summary.leave,      color: 'bg-amber-50 text-amber-700' },
            { label: 'Rate',    value: `${summary.percentage}%`, color: 'bg-indigo-50 text-indigo-700' },
          ].map(s => (
            <div key={s.label} className={`${s.color} rounded-2xl p-5 border border-white shadow-sm`}>
              <p className="text-xs font-bold uppercase tracking-wider opacity-70">{s.label}</p>
              <p className="text-3xl font-extrabold mt-1">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Attendance Rate Bar */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart2 size={16} className="text-indigo-600" />
              <span className="font-bold text-slate-700 text-sm">Overall Attendance Rate</span>
            </div>
            <span className="text-lg font-extrabold text-indigo-600">{summary.percentage}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                summary.percentage >= 75 ? 'bg-emerald-500' :
                summary.percentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${summary.percentage}%` }}
            />
          </div>
          {summary.percentage < 75 && (
            <p className="text-xs text-rose-500 font-semibold mt-2">
              ⚠ Attendance below 75%. Minimum required is 75%.
            </p>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {RANGES.map(r => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all ${
                range === r.key
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Records Table */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-20"><LoadingScreen variant="contained" text="Loading records…" /></div>
          ) : records.length === 0 ? (
            <div className="py-16 text-center">
              <CheckSquare size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-500">No attendance records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Day</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Class</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Marked By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f8fafc]">
                  {records.map(r => {
                    const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.absent;
                    const d = new Date(r.date);
                    return (
                      <tr key={r._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-semibold text-slate-700">
                          {d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-500">
                          {d.toLocaleDateString(undefined,{weekday:'long'})}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-600">{r.classId?.name || '—'}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold capitalize ${cfg.color}`}>
                            {cfg.icon} {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-400">{r.markedBy?.name || 'System'}</td>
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
