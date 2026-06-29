import React, { useState } from 'react';
import { Plus, Trash2, BookOpen, Calendar, User } from 'lucide-react';
import {
  useGetAssignmentsQuery,
  useCreateAssignmentMutation,
  useDeleteAssignmentMutation,
  useGetClassesQuery,
  useGetSubjectsQuery,
  useGetTeachersQuery,
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import toast from 'react-hot-toast';

export default function Assignments() {
  const [isAddOpen, setIsAddOpen]       = useState(false);
  const [deleteId, setDeleteId]         = useState(null);
  const [isDeleting, setIsDeleting]     = useState(false);
  const [filterClass, setFilterClass]   = useState('');

  const [form, setForm] = useState({
    title: '', description: '', classId: '', subjectId: '',
    teacherId: '', dueDate: '', totalMarks: '',
  });

  const { data: classesRes  } = useGetClassesQuery();
  const { data: subjectsRes } = useGetSubjectsQuery(form.classId || undefined);
  const { data: teachersRes } = useGetTeachersQuery();
  const { data: assignRes, isLoading } = useGetAssignmentsQuery({ classId: filterClass });
  const [createAssignment, { isLoading: isSaving }] = useCreateAssignmentMutation();
  const [deleteAssignment] = useDeleteAssignmentMutation();

  const classes     = classesRes?.data  || [];
  const subjects    = subjectsRes?.data || [];
  const teachers    = teachersRes?.data || [];
  const assignments = assignRes?.data   || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.classId || !form.subjectId || !form.teacherId || !form.dueDate) {
      return toast.error('Please fill all required fields');
    }
    try {
      await createAssignment({ ...form, totalMarks: Number(form.totalMarks) || 0 }).unwrap();
      toast.success('Assignment created');
      setIsAddOpen(false);
      setForm({ title:'', description:'', classId:'', subjectId:'', teacherId:'', dueDate:'', totalMarks:'' });
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create');
    }
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAssignment(deleteId).unwrap();
      toast.success('Assignment deleted');
      setDeleteId(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete');
    } finally { setIsDeleting(false); }
  };

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
        <Breadcrumbs />
        <div className="mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Assignments</h1>
            <p className="text-sm text-slate-500 mt-1">Create and manage class assignments.</p>
          </div>
          <Button variant="primary" icon={<Plus size={16}/>} onClick={() => setIsAddOpen(true)}>
            New Assignment
          </Button>
        </div>

        {/* Filter */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 mb-6">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Filter by Class</label>
          <select
            value={filterClass}
            onChange={e => setFilterClass(e.target.value)}
            className="w-full md:w-72 px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Classes</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>

        {/* List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-20"><LoadingScreen variant="contained" text="Loading…" /></div>
          ) : assignments.length === 0 ? (
            <div className="bg-white border border-dashed border-[#e2e8f0] rounded-2xl py-20 text-center">
              <BookOpen size={48} className="mx-auto text-slate-200 mb-3" />
              <p className="font-semibold text-slate-600">No assignments yet</p>
            </div>
          ) : assignments.map(a => (
            <div key={a._id} className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-start gap-4 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BookOpen size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-800">{a.title}</h3>
                  <button
                    onClick={() => setDeleteId(a._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 size={15}/>
                  </button>
                </div>
                {a.description && <p className="text-sm text-slate-500 mt-1">{a.description}</p>}
                <div className="flex flex-wrap gap-4 mt-2.5 text-xs font-semibold text-slate-400">
                  <span className="flex items-center gap-1"><BookOpen size={11}/> {a.subjectId?.name}</span>
                  <span className="flex items-center gap-1"><User size={11}/> {a.teacherId?.name}</span>
                  <span className="flex items-center gap-1 text-indigo-600">{a.classId?.name}</span>
                  <span className="flex items-center gap-1">
                    <Calendar size={11}/> Due {new Date(a.dueDate).toLocaleDateString()}
                  </span>
                  {a.totalMarks > 0 && <span>Marks: {a.totalMarks}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Modal */}
        <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create Assignment" size="md">
          <form onSubmit={handleCreate} className="p-6 space-y-4">
            <Input label="Title" value={form.title} required
              onChange={e => setForm(p => ({...p, title: e.target.value}))} placeholder="Assignment title" />
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
              <textarea rows={3}
                className="w-full px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                value={form.description}
                onChange={e => setForm(p => ({...p, description: e.target.value}))}
                placeholder="Instructions or details…"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Class" value={form.classId} required
                onChange={e => setForm(p => ({...p, classId: e.target.value, subjectId: ''}))}
                options={[{value:'',label:'Select class…'}, ...classes.map(c=>({value:c._id,label:c.name}))]} />
              <Select label="Subject" value={form.subjectId} required
                onChange={e => setForm(p => ({...p, subjectId: e.target.value}))}
                options={[{value:'',label:'Select subject…'}, ...subjects.map(s=>({value:s._id,label:s.name}))]} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Teacher" value={form.teacherId} required
                onChange={e => setForm(p => ({...p, teacherId: e.target.value}))}
                options={[{value:'',label:'Select teacher…'}, ...teachers.map(t=>({value:t._id,label:t.name}))]} />
              <Input label="Due Date" type="date" value={form.dueDate} required
                onChange={e => setForm(p => ({...p, dueDate: e.target.value}))} />
            </div>
            <Input label="Total Marks" type="number" value={form.totalMarks}
              onChange={e => setForm(p => ({...p, totalMarks: e.target.value}))} placeholder="0" />
            <div className="flex justify-end gap-3 pt-4 border-t border-[#e2e8f0]">
              <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={isSaving}>Create</Button>
            </div>
          </form>
        </Modal>

        <DeleteConfirmationModal
          isOpen={!!deleteId} onClose={() => setDeleteId(null)}
          onConfirm={confirmDelete} isDeleting={isDeleting}
          title="Delete Assignment" message="This will permanently remove the assignment." />
      </div>
    </AnimatedPage>
  );
}
