import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const SaylaniForms = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isFormsRoot = location.pathname === '/student/forms';
  
  const [completedApplication] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('saylaniApplicationCompleted') === 'true';
  });

  const [completedHistory] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('saylaniHistoryCompleted') === 'true';
  });

  const openForm = (path) => {
    navigate(path);
  };

  const forms = [
    {
      id: 'application',
      title: 'Employment Application',
      urdu: 'درخواست برائے ملازمت',
      desc: 'Personal, Academic, and Professional details (Page 1).',
      path: '/student/forms/application',
      locked: false,
      status: 'START'
    },
    {
      id: 'history',
      title: 'Employment History',
      urdu: 'ملازمت کی تفصیل',
      desc: 'Work experience, family details, and references (Page 2).',
      path: '/student/forms/history',
      locked: !completedApplication,
      status: completedApplication ? 'START' : 'LOCKED'
    },
    {
      id: 'verification',
      title: 'Background Verification',
      urdu: 'تصدیق نامہ',
      desc: 'Identity and community verification (Page 3).',
      path: '/student/forms/verification',
      locked: !completedHistory,
      status: completedHistory ? 'START' : 'LOCKED'
    }
  ];

  return (
    <div className="min-h-full">
      {isFormsRoot && (
        <div className="max-w-6xl mx-auto rounded-3xl bg-white p-6 shadow-lg sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Employment Forms</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Please complete the following professional forms in sequence.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Standard A4 Printable Documents
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {forms.map((form) => (
              <button
                key={form.id}
                type="button"
                onClick={() => openForm(form.path)}
                disabled={form.locked}
                className={`group relative rounded-3xl border p-6 text-left transition-all duration-300 ${
                  form.locked 
                    ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed' 
                    : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-400 hover:shadow-md'
                }`}
              >
                <div className="flex flex-col h-full justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between">
                       <h2 className="text-xl font-bold">{form.title}</h2>
                       <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                         form.locked ? 'bg-slate-200 text-slate-500' : 'bg-emerald-100 text-emerald-700'
                       }`}>
                         {form.status}
                       </span>
                    </div>
                    <p className="urdu-text text-sm mt-1 font-bold text-slate-500">{form.urdu}</p>
                    <p className="mt-4 text-xs leading-relaxed text-slate-600">
                      {form.desc}
                    </p>
                  </div>
                  {!form.locked && (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1">
                      Begin Form →
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <Outlet />
    </div>
  );
};

export default SaylaniForms;

