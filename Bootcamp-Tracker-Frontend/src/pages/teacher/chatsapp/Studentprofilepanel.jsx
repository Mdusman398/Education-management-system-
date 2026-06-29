import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  Image,
  Home,
  ChevronRight,
} from "lucide-react";

const StudentProfilePanel = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("media");

  const user = state;

  if (!user) {
    navigate(-1);
    return null;
  }

  const tabs = ["media", "links", "docs"];

  const links = [
    { label: "React Documentation", url: "react.dev" },
    { label: "Tailwind CSS Docs", url: "tailwindcss.com" },
    { label: "Assignment Guidelines", url: "canvas.school.edu" },
  ];

  const docs = [
    { label: "Assignment_Brief.pdf", size: "1.2 MB", type: "PDF" },
    { label: "Lecture_Notes_Week3.docx", size: "450 KB", type: "Word" },
    { label: "Project_Resource_List.xlsx", size: "85 KB", type: "Excel" },
  ];

  const groups = [
    { initials: "HI", name: "History 101", tag: "Humanities", color: "bg-blue-100 text-blue-700", tagColor: "bg-blue-50 text-blue-600", active: true },
    { initials: "PC", name: "Python Coding", tag: "IT", color: "bg-green-100 text-green-700", tagColor: "bg-green-50 text-green-600", active: true },
    { initials: "AC", name: "Advanced Calculus", tag: "STEM", color: "bg-purple-100 text-purple-700", tagColor: "bg-purple-50 text-purple-600", active: false },
  ];

  const initials = user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col">
      
      {/* ── HEADER SECTION (Replaced Nav) ── */}
      <div className="max-w-6xl w-full mx-auto px-6 pt-4 pb-2">

        {/* Title and Back Button */}
        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate(-1)}
            className="mt-1 p-2 bg-white border border-[#e2e8f0] rounded-xl text-[#64748b] hover:text-[#00649a] hover:border-[#00649a] transition-all shadow-sm"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex-1">
             <h1 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">Student Profile</h1>
            {/* <p className="text-[#64748b] mt-2 text-base font-medium max-w-2xl">
              View and manage detailed information, academic progress, and shared resources for {user.name}.
            </p> */}
          </div>
        </div>
      </div>

      {/* ── PAGE BODY ── */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-6">

        {/* ── PROFILE CARD ── */}
        <div className="bg-white rounded-2xl p-8 border border-[#e2e8f0] shadow-sm">
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-[#f1f5f9] flex items-center justify-center font-extrabold text-2xl text-[#475569] flex-shrink-0 border border-[#e2e8f0]">
                {initials}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#1e293b] mb-2">{user.name}</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-[#f1f5f9] text-[#475569] px-3 py-1 rounded-full border border-[#e2e8f0]">
                    Student
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
                    <span className="text-xs font-bold text-[#22c55e]">Online</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#f0fdf4] border border-[#22c55e]/10 rounded-xl px-6 py-3 text-center min-w-[140px]">
              <p className="text-[11px] font-black uppercase tracking-widest text-[#166534]">Active</p>
              <p className="text-[10px] text-[#166534]/60 mt-0.5 font-medium">Last seen: Just now</p>
            </div>
          </div>

          <div className="h-px bg-[#f1f5f9] mb-6" />

          <div className="grid grid-cols-2 gap-x-12 gap-y-6">
            {[
              { icon: Mail, label: "Email Address", value: `${user.name.toLowerCase().replace(/\s/g, ".")}@school.edu` },
              { icon: Phone, label: "Phone Number", value: "+1 (555) 234-5678" },
              { icon: BookOpen, label: "Enrolled Groups", value: "3 Active Groups" },
              { icon: Calendar, label: "Joined Date", value: "September 1, 2024" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-[#f0f9ff] text-[#0369a1] flex-shrink-0 border border-[#e0f2fe]">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#94a3b8] mb-0.5">{label}</p>
                  <p className="text-sm font-bold text-[#1e293b]">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── ENROLLED GROUPS ── */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden shadow-sm">
          <div className="px-6 py-5 flex items-center gap-3 border-b border-[#f1f5f9]">
            <h4 className="text-lg font-bold text-[#1e293b]">Enrolled Groups</h4>
            <span className="text-[10px] font-bold bg-[#f1f5f9] text-[#475569] px-3 py-1 rounded-full border border-[#e2e8f0] uppercase tracking-wider">
              3 Groups
            </span>
          </div>

          <div className="divide-y divide-[#f1f5f9]">
            {groups.map((g) => (
              <div key={g.name} className="flex items-center gap-4 px-6 py-4 hover:bg-[#f8fafc] transition-colors cursor-pointer group">
                <div className={`w-12 h-12 rounded-xl ${g.color} font-bold text-base flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-105`}>
                  {g.initials}
                </div>
                <div className="flex-1 min-w-0 flex items-center gap-3">
                  <p className="text-sm font-bold text-[#1e293b]">{g.name}</p>
                  <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md ${g.tagColor} border border-current opacity-70`}>
                    {g.tag}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className={`w-2 h-2 rounded-full ${g.active ? "bg-[#22c55e]" : "bg-[#94a3b8]"}`} />
                  <span className={`text-xs font-bold ${g.active ? "text-[#22c55e]" : "text-[#64748b]"}`}>
                    {g.active ? "Active" : "Idle"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SHARED ASSETS ── */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden shadow-sm">
          <div className="px-6 pt-6 border-b border-[#f1f5f9]">
            <h4 className="text-lg font-bold text-[#1e293b] mb-4">Shared Assets</h4>
            <div className="flex gap-8">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 text-sm font-bold capitalize border-b-2 transition-all ${
                    activeTab === tab
                      ? "text-[#00649a] border-[#00649a]"
                      : "text-[#94a3b8] border-transparent hover:text-[#475569]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === "media" && (
              <div className="grid grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-[#f8fafc] rounded-xl flex items-center justify-center hover:bg-[#f1f5f9] transition-all cursor-pointer border border-[#e2e8f0] group"
                  >
                    <Image size={20} className="text-[#94a3b8] group-hover:text-[#00649a] transition-colors" />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "links" && (
              <div className="space-y-3">
                {links.map((l) => (
                  <div
                    key={l.label}
                    className="flex items-center justify-between p-4 rounded-xl border border-[#f1f5f9] hover:border-[#e2e8f0] hover:bg-[#f8fafc] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="p-2.5 bg-[#f0f9ff] text-[#0369a1] rounded-lg border border-[#e0f2fe]">
                        <ExternalLink size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1e293b] truncate">{l.label}</p>
                        <p className="text-xs font-medium text-[#64748b]">{l.url}</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-[#cbd5e1] group-hover:text-[#00649a] transition-colors" />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "docs" && (
              <div className="space-y-3">
                {docs.map((d) => (
                  <div
                    key={d.label}
                    className="flex items-center justify-between p-4 rounded-xl border border-[#f1f5f9] hover:border-[#e2e8f0] hover:bg-[#f8fafc] transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="p-2.5 bg-[#f1f5f9] text-[#475569] rounded-lg border border-[#e2e8f0]">
                        <BookOpen size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1e293b] truncate">{d.label}</p>
                        <p className="text-xs font-medium text-[#64748b]">{d.size} • {d.type}</p>
                      </div>
                    </div>
                    <button className="p-2.5 text-[#94a3b8] hover:text-[#00649a] hover:bg-white rounded-lg border border-transparent hover:border-[#e2e8f0] transition-all">
                      <Download size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudentProfilePanel;