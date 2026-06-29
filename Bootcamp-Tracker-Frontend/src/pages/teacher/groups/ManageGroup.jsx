import React, { useState, useMemo, useEffect } from "react";
import {
  ChevronLeft, Search, CheckCircle2, Save,
  Send, UserPlus, AlertCircle, Camera, ChevronDown,
  Plus, X
} from "lucide-react";

const INITIAL_TEACHERS = [
  { id: "TCH-001", name: "Elena Vance", batch: "MERN Batch 3", initials: "EV", assigned: false },
  { id: "TCH-002", name: "Robert Chen", batch: "React Batch 1", initials: "RC", assigned: true },
  { id: "TCH-003", name: "Sara Mills", batch: "Node Batch 2", initials: "SM", assigned: false },
];

const INITIAL_STUDENTS = [
  { id: "SG-2024-001", name: "Marcus Chen", initials: "MC", enrolled: false },
  { id: "SG-2024-002", name: "Sophia J", initials: "SJ", enrolled: true },
  { id: "SG-2024-003", name: "Liam O'Connor", initials: "LO", enrolled: true },
];

const ManageGroup = ({ group = { name: "Advanced Fullstack Cohort" }, onBack }) => {
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [toast, setToast] = useState(null);

  // Notification Logic
  const showNotification = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Search Filtering Logic
  const filteredTeachers = useMemo(() => {
    return teachers.filter(t => 
      t.name.toLowerCase().includes(teacherSearch.toLowerCase()) || 
      t.id.toLowerCase().includes(teacherSearch.toLowerCase())
    );
  }, [teacherSearch, teachers]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
      s.id.toLowerCase().includes(studentSearch.toLowerCase())
    );
  }, [studentSearch, students]);

  const toggleTeacher = (id, name) => {
    setTeachers(prev => prev.map(t => {
      if (t.id === id) {
        const newState = !t.assigned;
        showNotification(newState ? `${name} assigned successfully!` : `${name} removed.`, newState ? "success" : "info");
        return { ...t, assigned: newState };
      }
      return t;
    }));
  };

  const toggleStudent = (id, name) => {
    setStudents(prev => prev.map(s => {
      if (s.id === id) {
        const newState = !s.enrolled;
        showNotification(newState ? `${name} enrolled!` : `${name} unenrolled.`, newState ? "success" : "info");
        return { ...s, enrolled: newState };
      }
      return s;
    }));
  };

  const assignedTeachers = teachers.filter(t => t.assigned);
  const enrolledStudents = students.filter(s => s.enrolled);

  return (
    <div className="min-h-screen bg-[var(--color-background)] font-outfit text-[var(--color-text-main)] pb-20 relative">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-6 py-3 rounded-2xl shadow-premium border animate-in fade-in slide-in-from-bottom-4 transition-all ${
          toast.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-blue-50 border-blue-200 text-blue-700"
        }`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="text-sm font-bold">{toast.message}</span>
          <button onClick={() => setToast(null)}><X size={14} className="ml-2 opacity-50 hover:opacity-100" /></button>
        </div>
      )}

      <div className="max-w-7xl mx-auto pt-10 px-4 md:px-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-[var(--color-surface-alt)] rounded-full transition-base text-[var(--color-text-muted)]">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-[26px] font-extrabold text-[var(--color-text-main)] tracking-tight">Manage Group</h1>
              <p className="text-[var(--color-text-muted)] text-xs mt-1 leading-relaxed">Update settings for {group.name}.</p>
            </div>
          </div>
          <button 
            onClick={() => showNotification("Group published to institutional hub!")}
            className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] text-white px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-premium"
          >
            <Send size={16} /> Publish Changes
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Settings Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[var(--color-surface)] rounded-3xl p-8 border border-[var(--color-border-soft)] shadow-card">
              <div className="flex flex-col items-center mb-8">
                <div className="relative group cursor-pointer">
                  <div className="w-24 h-24 bg-[var(--color-primary-muted)] rounded-3xl flex items-center justify-center border-2 border-dashed border-[var(--color-primary)]/30">
                     <div className="grid grid-cols-2 gap-1.5">
                        {[...Array(4)].map((_, i) => <div key={i} className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)]" />)}
                     </div>
                  </div>
                  <div className="absolute inset-0 bg-black/20 rounded-3xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                    <Camera size={24} className="text-white" />
                  </div>
                </div>
                <p className="mt-4 text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Group Avatar</p>
              </div>

              <div className="space-y-5">
                <InputGroup label="Group Name" value={group.name} />
                <SelectGroup label="Category" value="Software Engineering" />
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[var(--color-text-light)] uppercase tracking-wider ml-1">Description</label>
                  <textarea className="w-full bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] rounded-xl p-3.5 text-xs font-medium text-[var(--color-text-main)] min-h-[100px] outline-none focus:border-[var(--color-primary)] transition-base resize-none" defaultValue="Curriculum focusing on Fullstack Development." />
                </div>
                <button onClick={() => showNotification("Basic information saved.")} className="w-full bg-[var(--color-primary)] text-white py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-[var(--color-primary-soft)] transition-base shadow-premium">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </div>
          </div>

          {/* Members Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Teachers Section */}
            <section className="bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border-soft)] shadow-card overflow-hidden">
              <div className="p-6 border-b border-[var(--color-border-soft)] bg-white/50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-extrabold text-sm text-[var(--color-text-main)]">Assign Teachers</h3>
                  <span className="bg-[var(--color-primary-muted)] text-[var(--color-primary)] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {assignedTeachers.length} Active
                  </span>
                </div>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-light)]" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search by name or ID..."
                    className="w-full bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] rounded-xl pl-11 pr-4 py-3 text-xs font-medium outline-none focus:border-[var(--color-primary)] transition-base"
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="max-h-[300px] overflow-y-auto no-scrollbar divide-y divide-[var(--color-border-soft)]">
                {filteredTeachers.length > 0 ? filteredTeachers.map(t => (
                  <div key={t.id} className={`flex items-center justify-between p-5 transition-base hover:bg-[var(--color-surface-alt)] ${t.assigned ? 'bg-[var(--color-primary-muted)]/20' : ''}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold ${t.assigned ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-alt)] text-[var(--color-text-light)] border border-[var(--color-border-soft)]'}`}>
                        {t.initials}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[var(--color-text-main)]">{t.name}</p>
                        <p className="text-[10px] font-bold text-[var(--color-text-light)] uppercase tracking-tight mt-0.5">{t.id}</p>
                      </div>
                    </div>
                    <button onClick={() => toggleTeacher(t.id, t.name)} className={`px-4 py-2 rounded-lg text-[10px] font-bold border transition-base ${t.assigned ? 'bg-[var(--color-primary)] text-white border-transparent' : 'bg-transparent text-[var(--color-text-light)] border-[var(--color-border)] hover:border-[var(--color-primary)]'}`}>
                      {t.assigned ? "Assigned" : "Assign"}
                    </button>
                  </div>
                )) : <div className="p-10 text-center text-xs text-[var(--color-text-muted)] font-bold">No teachers found.</div>}
              </div>
            </section>

            {/* Students Section */}
            <section className="bg-[var(--color-surface)] rounded-3xl border border-[var(--color-border-soft)] shadow-card overflow-hidden">
              <div className="p-6 border-b border-[var(--color-border-soft)]">
                 <div className="flex justify-between items-center mb-4">
                  <h3 className="font-extrabold text-sm text-[var(--color-text-main)]">Enroll Students</h3>
                  <span className="bg-[var(--color-surface-alt)] text-[var(--color-text-muted)] text-[10px] font-bold px-3 py-1 rounded-full border border-[var(--color-border-soft)] uppercase tracking-wider">
                    {enrolledStudents.length} Members
                  </span>
                </div>
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-light)]" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search by name or ID..."
                    className="w-full bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] rounded-xl pl-11 pr-4 py-3 text-xs font-medium outline-none focus:border-[var(--color-primary)] transition-base"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="divide-y divide-[var(--color-border-soft)]">
                {filteredStudents.length > 0 ? filteredStudents.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-5 hover:bg-[var(--color-surface-alt)] transition-base">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] flex items-center justify-center text-[11px] font-bold text-[var(--color-text-muted)]">
                        {s.initials}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[var(--color-text-main)]">{s.name}</p>
                        <p className="text-[10px] font-bold text-[var(--color-text-light)] uppercase tracking-tight">{s.id}</p>
                      </div>
                    </div>
                    <button onClick={() => toggleStudent(s.id, s.name)} className={`flex items-center gap-1.5 text-[11px] font-bold transition-base ${s.enrolled ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-light)] hover:text-[var(--color-text-main)]'}`}>
                      {s.enrolled ? <><CheckCircle2 size={14} /> Enrolled</> : <><Plus size={14} /> Enroll</>}
                    </button>
                  </div>
                )) : <div className="p-10 text-center text-xs text-[var(--color-text-muted)] font-bold">No students found.</div>}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

const InputGroup = ({ label, value }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold text-[var(--color-text-light)] uppercase tracking-wider ml-1">{label}</label>
    <input type="text" defaultValue={value} className="w-full bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] rounded-xl p-3.5 text-xs font-bold text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)] transition-base" />
  </div>
);

const SelectGroup = ({ label, value }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold text-[var(--color-text-light)] uppercase tracking-wider ml-1">{label}</label>
    <div className="w-full bg-[var(--color-surface-alt)] border border-[var(--color-border-soft)] rounded-xl p-3.5 text-xs font-bold text-[var(--color-text-main)] flex justify-between items-center cursor-pointer hover:border-[var(--color-text-light)] transition-base">
      {value} <ChevronDown size={14} className="text-[var(--color-text-light)]" />
    </div>
  </div>
);

export default ManageGroup;