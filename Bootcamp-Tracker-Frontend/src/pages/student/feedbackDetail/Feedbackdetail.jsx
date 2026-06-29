import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageSquare, Star, Clock, AlertCircle } from 'lucide-react';
import { useGetStudentAssignmentsQuery } from '../../../features/student/studentApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import LoadingScreen from '../../../components/common/LoadingScreen';

export default function FeedbackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: response, isLoading, error } = useGetStudentAssignmentsQuery();
  const assignments = response?.data || [];
  
  const assignment = assignments.find(a => a._id === id);

  if (isLoading) {
    return <LoadingScreen variant="contained" text="Loading feedback..." />;
  }

  if (error || !assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-[var(--color-error)]">
          <AlertCircle size={40} className="mb-4" />
          <p className="font-bold">Error loading assignment details.</p>
          <Button onClick={() => navigate('/student/assignments')} variant="ghost" className="mt-4">Back to Assignments</Button>
      </div>
    );
  }

  const isGraded = assignment.submissionStatus === 'graded';
  const isResubmit = assignment.submissionStatus === 're-submit';

  return (
    <div className="p-4 sm:p-8 bg-gray-50 min-h-screen w-full">
      <div className="max-w-[1000px] mx-auto">
        <Breadcrumbs items={[
            { label: 'Assignments', path: '/student/assignments' },
            { label: 'Feedback' },
        ]} />

        <div className="flex items-center justify-between mb-8 flex-wrap gap-4 mt-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-main)] flex items-center gap-2">
              Feedback: {assignment.title}
            </h1>
            <p className="text-[var(--color-text-muted)] font-medium text-sm mt-1">
              {assignment.domain?.name || "General"}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/student/assignments')}
            icon={<ArrowLeft size={16} />}
            className="flex-shrink-0"
          >
            Back
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
                {/* Instructor Feedback */}
                <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border)] shadow-sm">
                    <h2 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
                        <MessageSquare size={16} />
                        Instructor Feedback
                    </h2>
                    
                    {assignment.feedback ? (
                        <div className="bg-blue-50 text-blue-900 p-6 rounded-xl border border-blue-100 text-lg italic leading-relaxed">
                            "{assignment.feedback}"
                        </div>
                    ) : (
                        <div className="bg-gray-50 text-gray-500 p-6 rounded-xl border border-gray-100 italic">
                            No written feedback provided.
                        </div>
                    )}
                </div>

                {/* Assignment description */}
                 <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border)] shadow-sm">
                    <h2 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">
                        Assignment Details
                    </h2>
                     <p className="text-[var(--color-text-main)] leading-relaxed whitespace-pre-wrap">
                         {assignment.description}
                     </p>
                </div>
            </div>

            <div className="space-y-6">
                 {/* Grade Card */}
                 <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border)] shadow-sm flex flex-col items-center text-center">
                     <h2 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">
                        Final Grade
                     </h2>
                     
                     {isGraded ? (
                        <>
                            <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center border-4 border-amber-100 mb-4">
                                <span className="text-3xl font-black text-amber-600 shadow-sm">{assignment.grade}</span>
                            </div>
                            <p className="text-[var(--color-text-muted)] font-bold mb-2">out of 100</p>
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase border border-green-200 mt-2">
                                <CheckCircle2 size={14} /> Completed
                            </span>
                        </>
                     ) : isResubmit ? (
                         <>
                            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center border-4 border-red-100 mb-4">
                                <span className="text-sm font-black text-red-600 text-center px-1 shadow-sm uppercase">Re-submit</span>
                            </div>
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase mt-2 border border-red-200">
                                <AlertCircle size={14} /> Needs Work
                            </span>
                            <Button 
                                variant="primary" 
                                className="w-full mt-6"
                                onClick={() => navigate(`/student/assignments/${assignment._id}/submit`)}
                            >
                                Try Again
                            </Button>
                         </>
                     ) : (
                         <>
                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center border-4 border-gray-100 mb-4">
                                <Clock size={32} className="text-gray-400" />
                            </div>
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase mt-2 border border-blue-200">
                                Pending Review
                            </span>
                         </>
                     )}
                 </div>
            </div>
        </div>

      </div>
    </div>
  );
}
