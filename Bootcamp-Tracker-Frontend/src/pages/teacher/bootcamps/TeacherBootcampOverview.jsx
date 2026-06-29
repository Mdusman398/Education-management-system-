import React from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
    ChevronLeft,
    Calendar,
    AlertTriangle
} from 'lucide-react';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import Button from '../../../components/common/Button';
import LoadingScreen from '../../../components/common/LoadingScreen';
import { 
    useGetBootcampByIdQuery 
} from '../../../features/bootcamp/bootcampApi';

// Import Tab Components from Admin (reusing functional components)
import BootcampOverviewTab from '../../admin/bootcamps/tabs/BootcampOverviewTab';
import BootcampStudentsTab from '../../admin/bootcamps/tabs/BootcampStudentsTab';
import BootcampDomainsTab from '../../admin/bootcamps/tabs/BootcampDomainsTab';
import BootcampAssignmentsTab from '../../admin/bootcamps/tabs/BootcampAssignmentsTab';
import BootcampAnnouncementsTab from '../../admin/bootcamps/tabs/BootcampAnnouncementsTab';
import BootcampProgressTab from '../../admin/bootcamps/tabs/BootcampProgressTab';
import BootcampStandupsTab from '../../admin/bootcamps/tabs/BootcampStandupsTab';

export default function TeacherBootcampOverview() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: bootcampResponse, isLoading } = useGetBootcampByIdQuery(id);
    const bootcamp = bootcampResponse?.data;

    // Tab state
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'overview';
    const setActiveTab = (tab) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('tab', tab);
        setSearchParams(newParams);
    };

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'domains', label: 'Domains' },
        { id: 'students', label: 'Students' },
        { id: 'assignments', label: 'Assignments' },
        { id: 'announcements', label: 'Announcements' },
        { id: 'standups', label: 'Standups' },
        { id: 'progress', label: 'Progress' }
    ];

    if (isLoading) return <LoadingScreen variant="contained" text="Loading bootcamp details..." />;

    if (!bootcamp) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center">
                <AlertTriangle size={48} className="text-yellow-500 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Bootcamp Not Found</h2>
                <p className="text-slate-500 mb-6">The bootcamp you are looking for does not exist or has been removed.</p>
                <Button variant="primary" onClick={() => navigate('/teacher')}>
                    Back to Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col">
            <Breadcrumbs />

            <div className="mb-6 flex items-center">
                <button
                    onClick={() => navigate('/teacher')}
                    className="flex items-center text-sm font-medium text-[#64748b] hover:text-[#1111d4] transition-colors"
                >
                    <ChevronLeft size={16} className="mr-1" />
                    Back to Dashboard
                </button>
            </div>

            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <div
                        className="w-14 h-14 flex items-center justify-center rounded-xl font-bold text-xl shrink-0"
                        style={{ backgroundColor: `${bootcamp.color || '#1111d4'}15`, color: bootcamp.color || '#1111d4' }}
                    >
                        {bootcamp.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)] mb-1">
                            {bootcamp.name}
                        </h1>
                        <div className="flex items-center gap-3">

                            <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${bootcamp.status === 'Active'
                                    ? 'bg-green-50 text-green-700 border-green-200'
                                    : bootcamp.status === 'Completed'
                                        ? 'bg-slate-50 text-slate-600 border-slate-200'
                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                    }`}
                            >
                                {bootcamp.status}
                            </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm">
                                <Calendar size={14} className="text-[#1111d4]" />
                                <span>{new Date(bootcamp.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                <span className="text-slate-300 mx-0.5">→</span>
                                <span>{new Date(bootcamp.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex overflow-x-auto no-scrollbar border-b border-[#e2e8f0] mb-8">
                <div className="flex gap-8 px-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-4 text-sm font-bold whitespace-nowrap transition-colors relative ${activeTab === tab.id
                                ? 'text-[#1111d4]'
                                : 'text-[#64748b] hover:text-[#0f172a]'
                                }`}
                        >
                            {tab.label}
                            {activeTab === tab.id && (
                                <span className="absolute bottom-0 left-0 w-full h-1 bg-[#1111d4] rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content Area */}
            <div className="min-h-[400px]">
                {activeTab === 'overview' && <BootcampOverviewTab bootcamp={bootcamp} />}
                {activeTab === 'domains' && <BootcampDomainsTab bootcamp={bootcamp} />}
                {activeTab === 'students' && <BootcampStudentsTab bootcampId={bootcamp._id} />}
                {activeTab === 'assignments' && <BootcampAssignmentsTab bootcampId={bootcamp._id} />}
                {activeTab === 'announcements' && <BootcampAnnouncementsTab bootcampId={bootcamp._id} />}
                {activeTab === 'standups' && <BootcampStandupsTab bootcampId={bootcamp._id} />}
                {activeTab === 'progress' && <BootcampProgressTab bootcampId={bootcamp._id} />}
            </div>
        </div>
    );
}
