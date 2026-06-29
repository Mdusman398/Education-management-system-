import React, { useState, useEffect } from 'react';
import { ClipboardList, Save, CheckCircle } from 'lucide-react';
import {
  useGetClassesQuery,
  useGetStudentsQuery,
  useGetExamsQuery,
  useGetResultsQuery,
  useEnterMarksMutation,
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import toast from 'react-hot-toast';

const GRADE_COLOR = {
  'A+': 'text-emerald-600', A: 'text-teal-600', B: 'text-blue-600',
  C: 'text-amber-600', D: 'text-orange-600', F: 'text-rose-600',
};

function calcGrade(pct) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export default function TeacherMarksEntry() {
  const [selectedClass, setSelectedClass]   = useState('');
  const [selectedExam, setSelectedExam]     = useState('');
  const [marks, setMarks]                   = useState({}); // { studentId: obtained }

  const { data: classesRes } = useGetClassesQuery();
  const classes = classesRes?.data || [];

  const { data: examsRes } = useGetExamsQuery(
    { classId: selectedClass },
    { skip: !selectedClass }
  );
  const exams = examsRes?.data || [];

  const { data: studentsRes, isLoading: loadingStudents } = useGetStudentsQuery(
    { classId: selectedClass },
    { skip: !selectedClass }
  );
  const students = studentsRes?.data || [];

  const selectedExamObj = exams.find(e => e._id === selectedExam);

  const { data: resultsRes, refetch } = useGetResultsQuery(
    { classId: selectedClass, examId: selectedExam },
    { skip: !selectedClass || !selectedExam }
  );
  const existingResults = resultsRes?.data || [];

  const [enterMarks, { isLoading: isSaving }] = useEnterMarksMutation();

  // Auto-select first class/exam
  useEffect(() => {
    if (classes.length > 0 && !selectedClass) setSelectedClass(classes[0]._id);
  }, [classes]);
  useEffect(() => {
    if (exams.length > 0 && !selectedExam) setSelectedExam(exams[0]._id);
  }, [exams]);

  // Sync existing results
  useEffect(() => {
    const map = {};
    existingResults.forEach(r => {
      const sid = r.studentId?._id || r.studentId;
      if (sid) map[sid] = r.marksObtained;
    });
    setMarks(map);
  }, [existingResults]);

  const handleSave = async (studentId) => {
    if (!selectedExamObj) return toast.error('No exam selected');
    const obtained = Number(marks[studentId]);
    if (isNaN(obtained) || obtained < 0) return toast.error('Invalid marks value');
    if (obtained > selectedExamObj.totalMarks) return toast.error(`Cannot exceed total marks (${selectedExamObj.totalMarks})`);
    try {
      await enterMarks({
        studentId,
        examId:   selectedExam,
        classId:  selectedClass,
        subjectId: selectedExamObj.subjectId?._id || selectedExamObj.subjectId,
        marksObtained: obtained,
        totalMarks: selectedExamObj.totalMarks,
      }).unwrap();
      toast.success('Marks saved');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save marks');
    }
  };

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Marks Entry</h1>
          <p className="text-sm text-slate-500 mt-1">Enter exam marks for your students.</p>
        </div>

        {/* Filters */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Class</label>
            <select
              value={selectedClass}
              onChange={e => { setSelectedClass(e.target.value); setSelectedExam(''); }}
              className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">Select class…</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Exam</label>
            <select
              value={selectedExam}
              onChange={e => setSelectedExam(e.target.value)}
              disabled={!selectedClass}
              className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-50"
            >
              <option value="">Select exam…</option>
              {exams.map(e => (
                <option key={e._id} value={e._id}>
                  {e.name} — {e.subjectId?.name} ({e.examType.replace('_',' ')})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Exam Info */}
        {selectedExamObj && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-5 py-3 mb-5 flex flex-wrap gap-6 text-sm">
            <div><span className="text-slate-500 font-medium">Exam: </span><span className="font-bold text-slate-800">{selectedExamObj.name}</span></div>
            <div><span className="text-slate-500 font-medium">Subject: </span><span className="font-bold text-slate-800">{selectedExamObj.subjectId?.name}</span></div>
            <div><span className="text-slate-500 font-medium">Type: </span><span className="font-bold text-slate-800 capitalize">{selectedExamObj.examType?.replace('_',' ')}</span></div>
            <div><span className="text-slate-500 font-medium">Total Marks: </span><span className="font-bold text-indigo-600">{selectedExamObj.totalMarks}</span></div>
            <div><span className="text-slate-500 font-medium">Date: </span><span className="font-bold text-slate-800">{new Date(selectedExamObj.date).toLocaleDateString()}</span></div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
          {!selectedClass || !selectedExam ? (
            <div className="py-20 text-center">
              <ClipboardList size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-600">Select a class and exam to start entry</p>
            </div>
          ) : loadingStudents ? (
            <div className="py-20"><LoadingScreen variant="contained" text="Loading students…" /></div>
          ) : students.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-semibold text-slate-500">No students in this class</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-[#e2e8f0]">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Roll No</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                      Marks / {selectedExamObj?.totalMarks}
                    </th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Grade</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {students.map((student, i) => {
                    const obtained = marks[student._id] ?? '';
                    const pct  = obtained !== '' && selectedExamObj ? (Number(obtained) / selectedExamObj.totalMarks) * 100 : null;
                    const grade = pct !== null ? calcGrade(pct) : '—';
                    return (
                      <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-bold text-slate-400">{i + 1}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                              {student.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{student.name}</p>
                              <p className="text-[11px] text-slate-400">{student.admissionNumber || student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-500 font-medium">{student.rollNo || '—'}</td>
                        <td className="px-5 py-3.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={selectedExamObj?.totalMarks}
                            value={obtained}
                            onChange={e => setMarks(prev => ({ ...prev, [student._id]: e.target.value }))}
                            placeholder="0"
                            className="w-24 px-3 py-2 border border-[#e2e8f0] rounded-xl text-sm font-bold text-center outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 mx-auto"
                          />
                        </td>
                        <td className={`px-5 py-3.5 text-center text-sm font-extrabold ${GRADE_COLOR[grade] || 'text-slate-400'}`}>
                          {grade}
                          {pct !== null && <span className="text-[10px] font-medium text-slate-400 block">{pct.toFixed(1)}%</span>}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button
                            onClick={() => handleSave(student._id)}
                            disabled={isSaving || obtained === ''}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-40 mx-auto"
                          >
                            <Save size={12} /> Save
                          </button>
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
