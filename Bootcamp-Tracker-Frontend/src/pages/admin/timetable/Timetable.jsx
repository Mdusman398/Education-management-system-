import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, User, BookOpen, Trash2 } from 'lucide-react';
import { 
    useGetClassesQuery, 
    useGetSubjectsQuery, 
    useGetTeachersQuery, 
    useGetTimetablesQuery, 
    useCreateTimetableMutation 
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import toast from 'react-hot-toast';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Timetable() {
    const [selectedClass, setSelectedClass] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeDay, setActiveDay] = useState('Monday');

    // Add period form state
    const [formData, setFormData] = useState({
        subjectId: '',
        teacherId: '',
        startTime: '09:00',
        endTime: '09:45'
    });

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: subjectsResponse, isLoading: isSubjectsLoading } = useGetSubjectsQuery();
    const { data: teachersResponse, isLoading: isTeachersLoading } = useGetTeachersQuery();
    const { data: timetablesResponse, isLoading: isTimetablesLoading, refetch: refetchTimetables } = useGetTimetablesQuery(selectedClass, {
        skip: !selectedClass
    });

    const [createTimetable, { isLoading: isSaving }] = useCreateTimetableMutation();

    const classes = classesResponse?.data || [];
    const subjects = subjectsResponse?.data || [];
    const teachers = teachersResponse?.data || [];
    const timetables = timetablesResponse?.data || [];

    useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass(classes[0]._id);
        }
    }, [classes]);

    useEffect(() => {
        if (subjects.length > 0 && !formData.subjectId) {
            setFormData(prev => ({ ...prev, subjectId: subjects[0]._id }));
        }
    }, [subjects]);

    useEffect(() => {
        if (teachers.length > 0 && !formData.teacherId) {
            setFormData(prev => ({ ...prev, teacherId: teachers[0]._id }));
        }
    }, [teachers]);

    const getTimetableForDay = (day) => {
        return timetables.find(t => t.day === day) || { day, periods: [] };
    };

    const handleAddPeriod = async (e) => {
        e.preventDefault();
        if (!formData.subjectId || !formData.teacherId || !formData.startTime || !formData.endTime) {
            toast.error('Please complete the schedule form');
            return;
        }

        const currentDayTimetable = getTimetableForDay(activeDay);
        
        // Construct new list of periods
        const updatedPeriods = [...currentDayTimetable.periods, {
            subjectId: formData.subjectId,
            teacherId: formData.teacherId,
            startTime: formData.startTime,
            endTime: formData.endTime
        }];

        try {
            await createTimetable({
                classId: selectedClass,
                day: activeDay,
                periods: updatedPeriods
            }).unwrap();
            toast.success('Period added to timetable');
            setIsModalOpen(false);
            refetchTimetables();
        } catch (err) {
            toast.error(err.data?.message || 'Failed to add timetable slot');
        }
    };

    const handleDeletePeriod = async (day, periodIndex) => {
        const currentDayTimetable = getTimetableForDay(day);
        const updatedPeriods = currentDayTimetable.periods.filter((_, idx) => idx !== periodIndex);

        try {
            await createTimetable({
                classId: selectedClass,
                day,
                periods: updatedPeriods
            }).unwrap();
            toast.success('Period removed');
            refetchTimetables();
        } catch (err) {
            toast.error(err.data?.message || 'Failed to remove period');
        }
    };

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Timetable Management</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Set up weekly timetables, assign subject teachers, and set session durations.
                        </p>
                    </div>
                </div>

                {/* Filter Section */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8">
                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">View Schedule for Class</label>
                        <select
                            className="w-full md:w-80 px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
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
                </div>

                {/* Timetable Weekly Matrix */}
                {isTimetablesLoading ? (
                    <div className="py-20">
                        <LoadingScreen variant="contained" text="Loading timetables..." />
                    </div>
                ) : selectedClass ? (
                    <div className="space-y-6">
                        {DAYS.map((day) => {
                            const daySchedule = getTimetableForDay(day);
                            return (
                                <div key={day} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="text-indigo-600" size={20} />
                                            <h3 className="font-extrabold text-[#0f172a] text-lg">{day}</h3>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            icon={<Plus size={16} />}
                                            onClick={() => {
                                                setActiveDay(day);
                                                setIsModalOpen(true);
                                            }}
                                        >
                                            Add period
                                        </Button>
                                    </div>

                                    {daySchedule.periods.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                            {daySchedule.periods.map((period, index) => (
                                                <div key={index} className="bg-slate-50 border border-slate-100 rounded-xl p-4 relative group hover:border-slate-200 hover:shadow-sm transition-all">
                                                    <button
                                                        onClick={() => handleDeletePeriod(day, index)}
                                                        className="absolute top-3 right-3 text-slate-400 hover:text-red-500 p-1 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                                        title="Delete slot"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                    <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm mb-2">
                                                        <BookOpen size={16} />
                                                        <span>{period.subjectId?.name || 'Unknown Subject'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-slate-600 text-xs font-semibold mb-1">
                                                        <User size={14} className="text-slate-400" />
                                                        <span>{period.teacherId?.name || 'TBA'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-slate-500 text-[11px] font-bold">
                                                        <Clock size={14} className="text-slate-400" />
                                                        <span>{period.startTime} - {period.endTime}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-400 font-medium italic">No periods scheduled for this day.</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-20 text-center">
                        <Calendar className="mx-auto text-slate-300 mb-3" size={48} />
                        <h3 className="text-base font-bold text-[#0f172a]">No Class Selected</h3>
                        <p className="text-sm text-slate-400 font-medium mt-1">Please choose a class from the list above.</p>
                    </div>
                )}

                {/* Add Period Modal */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title={`Add slot to ${activeDay}`}
                    size="md"
                >
                    <form onSubmit={handleAddPeriod} className="p-6 space-y-4">
                        {isSubjectsLoading || isTeachersLoading ? (
                            <div className="py-6"><LoadingScreen variant="contained" text="Loading assets..." /></div>
                        ) : (
                            <>
                                <Select
                                    label="Select Subject"
                                    value={formData.subjectId}
                                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                                    options={subjects.map(s => ({ value: s._id, label: s.name }))}
                                    required
                                />

                                <Select
                                    label="Select Teacher"
                                    value={formData.teacherId}
                                    onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                                    options={teachers.map(t => ({ value: t._id, label: t.name }))}
                                    required
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Start Time"
                                        type="time"
                                        value={formData.startTime}
                                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="End Time"
                                        type="time"
                                        value={formData.endTime}
                                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
                                    <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                    <Button variant="solid" type="submit" disabled={isSaving}>Add Slot</Button>
                                </div>
                            </>
                        )}
                    </form>
                </Modal>
            </div>
        </AnimatedPage>
    );
}
