import React, { useState, useEffect } from 'react';
import { Award, Save, CheckCircle, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { 
    useGetClassesQuery, 
    useGetExamsQuery, 
    useGetStudentsQuery, 
    useGetResultsQuery, 
    useEnterMarksMutation 
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import toast from 'react-hot-toast';

export default function Results() {
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [marksInput, setMarksInput] = useState({});

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: examsResponse, isLoading: isExamsLoading } = useGetExamsQuery(selectedClass, {
        skip: !selectedClass
    });
    const { data: studentsResponse, isLoading: isStudentsLoading } = useGetStudentsQuery(selectedClass, {
        skip: !selectedClass
    });
    const { data: resultsResponse, isLoading: isResultsLoading, refetch: refetchResults } = useGetResultsQuery(
        { classId: selectedClass, examId: selectedExam },
        { skip: !selectedClass || !selectedExam }
    );

    const [enterMarks] = useEnterMarksMutation();

    const classes = classesResponse?.data || [];
    const exams = examsResponse?.data || [];
    const students = studentsResponse?.data || [];
    const results = resultsResponse?.data || [];

    // Auto-select class
    useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass(classes[0]._id);
        }
    }, [classes]);

    // Auto-select exam when class changes
    useEffect(() => {
        if (exams.length > 0) {
            setSelectedExam(exams[0]._id);
        } else {
            setSelectedExam('');
        }
    }, [exams]);

    // Initialize marks input when results or students load
    useEffect(() => {
        if (students.length > 0) {
            const inputs = {};
            students.forEach(student => {
                const existing = results.find(r => r.studentId?._id === student._id || r.studentId === student._id);
                inputs[student._id] = existing ? existing.marksObtained.toString() : '';
            });
            setMarksInput(inputs);
        }
    }, [students, results]);

    const handleMarksChange = (studentId, value, totalMarks) => {
        const numVal = Number(value);
        if (numVal < 0 || numVal > totalMarks) {
            toast.error(`Marks cannot exceed total marks (${totalMarks})`);
            return;
        }
        setMarksInput(prev => ({ ...prev, [studentId]: value }));
    };

    const getExamTotalMarks = () => {
        const exam = exams.find(e => e._id === selectedExam);
        return exam ? exam.totalMarks : 100;
    };

    const getExamSubjectId = () => {
        const exam = exams.find(e => e._id === selectedExam);
        return exam ? exam.subjectId?._id || exam.subjectId : null;
    };

    const calculatePercentage = (marksObtained, total) => {
        if (!marksObtained || isNaN(marksObtained)) return '0.00%';
        return `${((Number(marksObtained) / total) * 100).toFixed(2)}%`;
    };

    const calculateGrade = (marksObtained, total) => {
        if (!marksObtained || isNaN(marksObtained)) return '-';
        const percentage = (Number(marksObtained) / total) * 100;
        if (percentage >= 90) return 'A+';
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        return 'F';
    };

    const handleSaveSingle = async (studentId) => {
        const marksObtained = marksInput[studentId];
        if (marksObtained === '' || marksObtained === undefined) {
            toast.error('Please enter marks first');
            return;
        }

        const totalMarks = getExamTotalMarks();
        const subjectId = getExamSubjectId();

        if (!subjectId) {
            toast.error('Exam subject detail is missing');
            return;
        }

        try {
            await enterMarks({
                studentId,
                examId: selectedExam,
                classId: selectedClass,
                subjectId,
                marksObtained: Number(marksObtained),
                totalMarks
            }).unwrap();
            toast.success('Marks saved successfully');
            refetchResults();
        } catch (err) {
            toast.error(err.data?.message || 'Failed to save marks');
        }
    };

    const handleSaveAll = async () => {
        const totalMarks = getExamTotalMarks();
        const subjectId = getExamSubjectId();

        if (!subjectId) {
            toast.error('Exam subject detail is missing');
            return;
        }

        const savePromises = students.map(student => {
            const marksObtained = marksInput[student._id];
            if (marksObtained !== '' && marksObtained !== undefined) {
                return enterMarks({
                    studentId: student._id,
                    examId: selectedExam,
                    classId: selectedClass,
                    subjectId,
                    marksObtained: Number(marksObtained),
                    totalMarks
                }).unwrap();
            }
            return null;
        }).filter(Boolean);

        if (savePromises.length === 0) {
            toast.error('No marks entered to save');
            return;
        }

        try {
            await Promise.all(savePromises);
            toast.success('All entered marks saved successfully');
            refetchResults();
        } catch (err) {
            toast.error(err.data?.message || 'Failed to save some marks');
        }
    };

    const totalMarks = getExamTotalMarks();

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Results Management</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Input student exam marks, calculate percentages, and assign grades.
                        </p>
                    </div>
                </div>

                {/* Filter Section */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Select Class</label>
                        <select
                            className="w-full px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            disabled={isClassesLoading}
                        >
                            {isClassesLoading ? (
                                <option>Loading classes...</option>
                            ) : classes.length > 0 ? (
                                classes.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))
                            ) : (
                                <option>No classes found</option>
                            )}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Select Scheduled Exam</label>
                        <select
                            className="w-full px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
                            value={selectedExam}
                            onChange={(e) => setSelectedExam(e.target.value)}
                            disabled={isExamsLoading || !selectedClass}
                        >
                            {isExamsLoading ? (
                                <option>Loading exams...</option>
                            ) : exams.length > 0 ? (
                                exams.map(e => (
                                    <option key={e._id} value={e._id}>{e.name} ({e.subjectId?.name})</option>
                                ))
                            ) : (
                                <option value="">No exams scheduled for this class</option>
                            )}
                        </select>
                    </div>
                </div>

                {/* Marks sheet */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between bg-slate-50/50">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                            <FileSpreadsheet size={18} className="text-indigo-600" />
                            Academic Gradebook
                        </h2>
                        {selectedExam && (
                            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                                Total Marks: {totalMarks}
                            </span>
                        )}
                    </div>

                    {isStudentsLoading || isResultsLoading ? (
                        <div className="py-20">
                            <LoadingScreen variant="contained" text="Loading roster and logs..." />
                        </div>
                    ) : students.length > 0 && selectedExam ? (
                        <div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Admission No</th>
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Marks Obtained</th>
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Percentage</th>
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Grade</th>
                                            <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                        {students.map((student) => {
                                            const marksObtained = marksInput[student._id] || '';
                                            const percentStr = calculatePercentage(marksObtained, totalMarks);
                                            const gradeStr = calculateGrade(marksObtained, totalMarks);
                                            const hasSaved = results.some(r => (r.studentId?._id === student._id || r.studentId === student._id) && r.marksObtained.toString() === marksObtained);

                                            return (
                                                <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-slate-700">
                                                        {student.admissionNumber || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 font-semibold text-[#0f172a]">
                                                        {student.name}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="number"
                                                                placeholder="e.g. 85"
                                                                className="w-24 px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-bold"
                                                                value={marksObtained}
                                                                onChange={(e) => handleMarksChange(student._id, e.target.value, totalMarks)}
                                                                min="0"
                                                                max={totalMarks}
                                                            />
                                                            <span className="text-slate-400 font-medium">/ {totalMarks}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 font-bold text-indigo-600">
                                                        {percentStr}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border uppercase tracking-wider ${
                                                            gradeStr === 'F' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                            gradeStr === '-' ? 'bg-slate-50 text-slate-400 border-slate-100' :
                                                            'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        }`}>
                                                            {gradeStr}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <button
                                                            onClick={() => handleSaveSingle(student._id)}
                                                            className={`p-2 rounded-xl border transition-all inline-flex items-center gap-1 font-bold text-xs ${
                                                                hasSaved
                                                                    ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                                                                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 hover:scale-105'
                                                            }`}
                                                            disabled={hasSaved}
                                                        >
                                                            {hasSaved ? (
                                                                <>
                                                                    <CheckCircle size={14} />
                                                                    <span>Saved</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Save size={14} />
                                                                    <span>Save</span>
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <div className="p-6 border-t border-[#e2e8f0] flex items-center justify-end bg-slate-50/20">
                                <Button
                                    variant="solid"
                                    onClick={handleSaveAll}
                                >
                                    Save All Marks
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="py-20 text-center">
                            <Award className="mx-auto text-slate-300 mb-3" size={48} />
                            <h3 className="text-base font-bold text-[#0f172a]">No roster selected or no exam scheduled</h3>
                            <p className="text-sm text-slate-400 font-medium mt-1">Please select class and scheduled exam to enter marks.</p>
                        </div>
                    )}
                </div>
            </div>
        </AnimatedPage>
    );
}
