import React, { useState } from 'react';
import { Award, BookOpen, TrendingUp, FileText } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSelectors';
import { useGetResultsQuery, useGetExamsQuery } from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';

const GRADE_COLOR = {
  'A+': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'A':  'bg-teal-50 text-teal-700 border-teal-200',
  'B':  'bg-blue-50 text-blue-700 border-blue-200',
  'C':  'bg-amber-50 text-amber-700 border-amber-200',
  'D':  'bg-orange-50 text-orange-700 border-orange-200',
  'F':  'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StudentResults() {
  const user = useSelector(selectCurrentUser);
  const [selectedExam, setSelectedExam] = useState('');

  const { data: examsRes } = useGetExamsQuery(
    { classId: user?.classId?._id || user?.classId },
    { skip: !user?.classId }
  );
  const exams = examsRes?.data || [];

  const { data: resultsRes, isLoading } = useGetResultsQuery(
    { studentId: user?._id, ...(selectedExam ? { examId: selectedExam } : {}) },
    { skip: !user?._id }
  );
  const results = resultsRes?.data || [];

  // Overall summary
  const totalMarks    = results.reduce((a, r) => a + r.totalMarks, 0);
  const marksObtained = results.reduce((a, r) => a + r.marksObtained, 0);
  const overallPct    = totalMarks > 0 ? ((marksObtained / totalMarks) * 100).toFixed(1) : 0;

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Results</h1>
          <p className="text-sm text-slate-500 mt-1">View your exam results and academic performance.</p>
        </div>

        {/* Summary */}
        {results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
            {[
              { label: 'Exams Taken',     value: results.length,        color: 'bg-indigo-50 text-indigo-700' },
              { label: 'Total Marks',     value: totalMarks,             color: 'bg-slate-50 text-slate-700' },
              { label: 'Marks Obtained',  value: marksObtained,         color: 'bg-teal-50 text-teal-700' },
              { label: 'Overall %',       value: `${overallPct}%`,      color: 'bg-emerald-50 text-emerald-700' },
            ].map(s => (
              <div key={s.label} className={`${s.color} rounded-2xl p-5 border border-white shadow-sm`}>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">{s.label}</p>
                <p className="text-3xl font-extrabold mt-1">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filter */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Filter by Exam</label>
          <select
            value={selectedExam}
            onChange={e => setSelectedExam(e.target.value)}
            className="w-full md:w-80 px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="">All Exams</option>
            {exams.map(e => (
              <option key={e._id} value={e._id}>
                {e.name} — {e.subjectId?.name} ({e.examType?.replace('_',' ')})
              </option>
            ))}
          </select>
        </div>

        {/* Results Table */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-20"><LoadingScreen variant="contained" text="Loading results…" /></div>
          ) : results.length === 0 ? (
            <div className="py-20 text-center">
              <Award size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-600">No results available yet</p>
              <p className="text-sm text-slate-400 mt-1">Results will appear here once published by your teacher.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Exam</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Marks</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">%</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Grade</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f8fafc]">
                  {results.map(r => (
                    <tr key={r._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-semibold text-slate-800">{r.examId?.name || '—'}</td>
                      <td className="px-5 py-4 text-slate-600">{r.subjectId?.name || '—'}</td>
                      <td className="px-5 py-4 text-slate-500 capitalize text-sm">
                        {r.examId?.examType?.replace('_',' ')}
                      </td>
                      <td className="px-5 py-4 text-slate-500 text-sm">
                        {r.examId?.date ? new Date(r.examId.date).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-5 py-4 text-center font-bold text-slate-800">
                        {r.marksObtained} / {r.totalMarks}
                      </td>
                      <td className="px-5 py-4 text-center font-semibold text-slate-700">
                        {r.percentage}%
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-extrabold ${GRADE_COLOR[r.grade] || 'bg-slate-50 text-slate-600'}`}>
                          {r.grade}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center font-bold text-indigo-600">
                        {r.position ? `#${r.position}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
