import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, FileText, AlertTriangle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { useGetAssignmentsQuery } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

function isPastDue(dueDate) {
  return new Date(dueDate) < new Date();
}

function daysLeft(dueDate) {
  const diff = new Date(dueDate) - new Date();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Overdue';
  if (days === 0) return 'Due today';
  return `${days} day${days === 1 ? '' : 's'} left`;
}

export default function StudentAssignments() {
  const user = useSelector(selectCurrentUser);
  const classId = user?.classId?._id || user?.classId;

  const { data: assignmentsRes, isLoading } = useGetAssignmentsQuery(
    { classId },
    { skip: !classId }
  );
  const assignments = (assignmentsRes?.data || []).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const pending  = assignments.filter(a => !isPastDue(a.dueDate));
  const overdue  = assignments.filter(a => isPastDue(a.dueDate));

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Assignments</h1>
          <p className="text-sm text-slate-500 mt-1">View all assignments given by your teachers.</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-7">
          <div className="bg-indigo-50 rounded-2xl p-5 border border-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 opacity-70">Total</p>
            <p className="text-3xl font-extrabold mt-1 text-indigo-700">{assignments.length}</p>
          </div>
          <div className="bg-amber-50 rounded-2xl p-5 border border-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 opacity-70">Pending</p>
            <p className="text-3xl font-extrabold mt-1 text-amber-700">{pending.length}</p>
          </div>
          <div className="bg-rose-50 rounded-2xl p-5 border border-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700 opacity-70">Overdue</p>
            <p className="text-3xl font-extrabold mt-1 text-rose-700">{overdue.length}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20"><LoadingScreen variant="contained" text="Loading assignments…" /></div>
        ) : assignments.length === 0 ? (
          <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl py-20 text-center">
            <BookOpen size={48} className="mx-auto text-slate-200 mb-3" />
            <p className="font-semibold text-slate-600">No assignments yet</p>
            <p className="text-sm text-slate-400 mt-1">Assignments from your teachers will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map(a => {
              const past = isPastDue(a.dueDate);
              const dl   = daysLeft(a.dueDate);
              return (
                <div
                  key={a._id}
                  className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-start gap-4 transition-all ${
                    past ? 'border-rose-200' : 'border-[#e2e8f0] hover:border-indigo-200'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${past ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    <FileText size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-800 text-base">{a.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border ${
                        dl === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        dl === 'Due today' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {past && <AlertTriangle size={10} />} {dl}
                      </span>
                    </div>
                    {a.description && (
                      <p className="text-sm text-slate-500 mt-1 leading-relaxed">{a.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-semibold text-slate-400">
                      <span className="flex items-center gap-1"><BookOpen size={12}/> {a.subjectId?.name || '—'}</span>
                      <span className="flex items-center gap-1"><Clock size={12}/> By {a.teacherId?.name || '—'}</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12}/> Due: {new Date(a.dueDate).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
                      </span>
                      {a.totalMarks > 0 && (
                        <span className="flex items-center gap-1 text-indigo-600">Marks: {a.totalMarks}</span>
                      )}
                    </div>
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
