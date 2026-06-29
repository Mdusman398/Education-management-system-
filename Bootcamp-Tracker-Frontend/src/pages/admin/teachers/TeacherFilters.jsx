import React from 'react';
import { Search, Filter, ListFilter } from 'lucide-react';
import Input from '../../../components/common/Input';

const TeacherFilters = ({ searchQuery, setSearchQuery }) => {
    return (
        <div className="mb-10 flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <Input
                className="flex-1"
                icon={<Search size={20} />}
                placeholder="Search teachers by name, email, or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="flex items-center gap-3">
                <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-50 transition-colors shadow-sm focus:ring-2 focus:ring-[var(--color-primary)]/20 outline-none">
                    <Filter size={16} /> Filters
                </button>
                <button className="flex items-center justify-center p-2.5 bg-white border border-slate-200 text-slate-400 rounded-xl hover:bg-slate-50 hover:text-slate-600 transition-colors shadow-sm tooltip" data-tooltip="List View">
                    <ListFilter size={18} />
                </button>
            </div>
        </div>
    );
};

export default TeacherFilters;
