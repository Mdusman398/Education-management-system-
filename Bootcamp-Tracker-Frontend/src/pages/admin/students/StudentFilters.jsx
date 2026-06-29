import React from 'react';
import { Search } from 'lucide-react';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import { useGetClassesQuery } from '../../../features/api/schoolApi';

const StudentFilters = ({ filters, onFilterChange }) => {
    const { data: classesResponse } = useGetClassesQuery();
    const classesList = classesResponse?.data || [];

    // Find selected class to get sections list
    const selectedClass = classesList.find(c => c._id === filters.classId);
    const sections = selectedClass?.sections || [];

    return (
        <div className="mt-8 p-4 bg-white border border-slate-200 rounded-xl shadow-premium flex flex-col md:flex-row gap-4">
            <div className="flex-1">
                <Input
                    className="w-full"
                    label="Search Students"
                    placeholder="Search by name or email..."
                    icon={<Search size={18} />}
                    value={filters.search || ''}
                    onChange={(e) => onFilterChange('search', e.target.value)}
                />
            </div>
            <div className="w-full md:w-60">
                <Select
                    label="Filter by Class"
                    placeholder="All Classes"
                    value={filters.classId || ''}
                    onChange={(e) => {
                        onFilterChange('classId', e.target.value);
                        onFilterChange('sectionId', ''); // Reset section when class changes
                    }}
                    options={classesList.map(c => ({ value: c._id, label: c.name }))}
                />
            </div>
            <div className="w-full md:w-48">
                <Select
                    label="Filter by Section"
                    placeholder="All Sections"
                    disabled={!filters.classId}
                    value={filters.sectionId || ''}
                    onChange={(e) => onFilterChange('sectionId', e.target.value)}
                    options={sections.map(s => ({ value: s, label: `Section ${s}` }))}
                />
            </div>
        </div>
    );
};

export default StudentFilters;