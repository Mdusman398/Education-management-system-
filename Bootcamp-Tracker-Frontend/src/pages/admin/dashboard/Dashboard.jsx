import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserCheck, Layers, Briefcase, ClipboardList,
  BookOpen, CheckSquare, TrendingUp, Bell, Calendar,
} from 'lucide-react';
import { useGetAdminKpisQuery } from '../../../features/api/schoolApi';
import { useGetAnnouncementsQuery } from '../../../features/announcement/announcementApi';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function KpiCard({ title, value, sub, icon, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all text-left group w-full"
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
        <div className={`p-2 rounded-xl ${color}`}>{icon}</div>
      </div>
      <p className="text-3xl font-extrabold text-slate-900">{value ?? '—'}</p>
      {sub && <p className="text-[11px] font-semibold text-slate-400 mt-1">{sub}</p>}
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: kpiRes, isLoading } = useGetAdminKpisQuery();
  const { data: noticeRes } = useGetAnnouncementsQuery({});

  const kpi = kpiRes?.data || {};
  const notices = (noticeRes?.data || []).slice(0, 4);

  const chartData = (kpi.monthlyRevenue || []).map(item => ({
    name: MONTH_NAMES[(item._id?.month || 1) - 1],
    revenue: item.total || 0,
  }));

  if (isLoading) return <LoadingScreen variant="contained" text="Loading dashboard..." />;

  return (
    <AnimatedPage>
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-slate-900">EduSphere Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome back — here's an overview of your school today.
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <KpiCard title="Students" value={kpi.totalStudents} icon={<Users size={18}/>}
            color="bg-indigo-50 text-indigo-600" onClick={() => navigate('/admin/students')} />
          <KpiCard title="Teachers" value={kpi.totalTeachers} icon={<UserCheck size={18}/>}
            color="bg-teal-50 text-teal-600" onClick={() => navigate('/admin/teachers')} />
          <KpiCard title="Classes" value={kpi.totalClasses} icon={<Layers size={18}/>}
            color="bg-amber-50 text-amber-600" onClick={() => navigate('/admin/classes')} />
          <KpiCard title="Exams" value={kpi.totalExams} icon={<BookOpen size={18}/>}
            color="bg-purple-50 text-purple-600" onClick={() => navigate('/admin/exams')} />
          <KpiCard title="Pending Fees" value={kpi.pendingFees} icon={<ClipboardList size={18}/>}
            color="bg-rose-50 text-rose-600" onClick={() => navigate('/admin/fees')} />
          <KpiCard
            title="Revenue"
            value={`PKR ${(kpi.totalRevenue || 0).toLocaleString()}`}
            icon={<Briefcase size={18}/>}
            color="bg-emerald-50 text-emerald-600"
            onClick={() => navigate('/admin/fees')}
          />
        </div>

        {/* Attendance Today Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <CheckSquare size={24} />
            </div>
            <div>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">Today's Attendance</p>
              <p className="text-xl font-extrabold mt-0.5">
                {kpi.presentToday ?? 0} Present &nbsp;·&nbsp; {kpi.absentToday ?? 0} Absent
              </p>
            </div>
          </div>
          <div className="text-center bg-white/10 border border-white/20 rounded-xl px-6 py-3">
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">Attendance Rate</p>
            <p className="text-3xl font-extrabold">{kpi.attendanceRate ?? 0}%</p>
          </div>
        </div>

        {/* Chart + Notices */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp size={18} className="text-indigo-600" /> Monthly Fee Revenue
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Last 6 months collected</p>
              </div>
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v) => [`PKR ${v.toLocaleString()}`, 'Revenue']}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
                No revenue data yet
              </div>
            )}
          </div>

          {/* Recent Notices */}
          <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
              <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                <Bell size={16} className="text-rose-500" /> Recent Notices
              </h2>
              <button onClick={() => navigate('/admin/notices')}
                className="text-xs font-bold text-indigo-600 hover:underline">
                View all →
              </button>
            </div>
            {notices.length > 0 ? (
              <div className="divide-y divide-[#f1f5f9]">
                {notices.map(n => (
                  <div key={n._id} className="px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <p className="text-sm font-semibold text-slate-800 truncate">{n.title}</p>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                      <Calendar size={10} />
                      {new Date(n.createdAt).toLocaleDateString()}
                      <span className="ml-2 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase text-[9px]">
                        {n.visibleTo}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                No notices yet
              </div>
            )}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
