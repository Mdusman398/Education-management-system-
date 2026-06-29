import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  BookOpen,
  Calendar,
  ExternalLink,
  MessageSquare,
  Globe,
} from "lucide-react";

const ProfilePage = ({ teacher, sharedGroups = [], onBack, onStartChat }) => {
  const navigate = useNavigate();
  const teacherName = teacher?.name || "Teacher";
  const teacherInitials =
    teacher?.initials ||
    teacherName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") ||
    "T";
  const teacherRole = teacher?.role || "Teacher";
  const teacherSubject = teacher?.subject || teacher?.specialization || "Primary Instructor";
  const teacherInstitution = teacher?.institution || "Academic Curator Institute";
  const teacherDomain = teacher?.domain || teacher?.email || "";
  const sharedGroupList = Array.isArray(sharedGroups) && sharedGroups.length > 0
    ? sharedGroups
    : Array.isArray(teacher?.groups)
      ? teacher.groups
      : [];

  const openSharedGroup = (group) => {
    if (!group?._id) return;
    navigate("/student/group-chat", {
      state: {
        selectedGroup: {
          _id: group._id,
          name: group.name || group.title || "Group",
        },
      },
    });
  };

  return (
    <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 pb-24">
      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-border shadow-sm relative overflow-hidden">
        <button
          onClick={onBack}
          className="p-2.5 bg-white border border-border rounded-xl text-text-muted hover:text-primary hover:border-primary/30 transition-all shadow-sm active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />

        <div className="flex flex-col items-center text-center space-y-6">
          <div className="relative">
            {teacher?.avatar ? (
              <img
                src={teacher.avatar}
                alt={teacherName}
                className="w-28 h-28 rounded-[2rem] border-4 border-white shadow-card object-cover"
              />
            ) : (
              <div className="w-28 h-28 bg-slate-100 rounded-[2rem] border-4 border-white shadow-card flex items-center justify-center text-3xl font-bold text-primary">
                {teacherInitials}
              </div>
            )}
            <div className="absolute bottom-1 right-1 w-6 h-6 bg-success border-4 border-white rounded-full shadow-sm" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center gap-3">
              <h1 className="text-3xl font-bold text-text-main">{teacherName}</h1>
              <span className="bg-primary text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider">
                {teacherRole}
              </span>
            </div>
            <p className="text-text-muted font-medium">{teacherSubject}</p>
            <div className="flex items-center justify-center gap-2 text-sm text-text-light mt-2">
              <BookOpen size={16} />
              <span>{teacherInstitution}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-4">
            <StatBadge icon={<Users size={16} />} label={teacher?.studentsCount ? `${teacher.studentsCount} Students` : "Students"} />
            <StatBadge icon={<Globe size={16} />} label={sharedGroupList.length ? `${sharedGroupList.length} Shared Groups` : "Shared Groups"} />
            <StatBadge icon={<Calendar size={16} />} label={teacher?.joinedAt ? `Since ${new Date(teacher.joinedAt).toLocaleDateString([], { month: "long", year: "numeric" })}` : "Since 2024"} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-text-muted uppercase tracking-widest px-2">Academic Information</h3>
        <div className="bg-white rounded-[2rem] p-8 border border-border shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            <InfoField label="Subject" value={teacher?.subject || "History 101"} />
            <InfoField label="Category" value={teacher?.category || teacher?.department || "HUMANITIES"} isCaps />
            <InfoField label="Cohort" value={teacher?.cohort || teacher?.batch || "MERN Batch 3"} />
            <InfoField label="Institution" value={teacherInstitution} />
            <InfoField label="Member Since" value={teacher?.joinedAt ? new Date(teacher.joinedAt).toLocaleDateString([], { month: "long", year: "numeric" }) : "March 2024"} />
            <InfoField label="Domain" value={teacherDomain || "mernbatch3.academiccurator.com"} isLink />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-text-muted uppercase tracking-widest px-2">Groups You Share</h3>
        {sharedGroupList.length > 0 ? sharedGroupList.map((group, index) => (
          <div
            key={group?._id || index}
            onClick={() => openSharedGroup(group)}
            className="bg-white p-4 rounded-3xl border border-border flex items-center justify-between group hover:border-primary/20 transition-all cursor-pointer shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-bold text-lg">
                {(group?.name || group?.title || "G")[0]?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-text-main">{group?.name || group?.title || "Group"}</h4>
                  <span className="w-1.5 h-1.5 bg-success rounded-full" />
                  <span className="text-[10px] font-bold text-success uppercase tracking-widest">Active</span>
                </div>
                <p className="text-xs text-text-light font-medium">{group?.description || teacherSubject}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openSharedGroup(group);
              }}
              className="px-5 py-2.5 text-sm font-bold text-text-muted border border-border rounded-xl hover:bg-surface-alt transition-all group-hover:border-primary group-hover:text-primary"
            >
              View Group
            </button>
          </div>
        )) : (
          <div className="bg-white p-4 rounded-3xl border border-border shadow-sm text-sm text-text-muted">
            No shared groups available.
          </div>
        )}
      </div>

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 flex gap-4">
        <button
          onClick={onStartChat}
          className="flex-1 bg-primary text-white py-2 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-premium hover:bg-primary-soft transition-all active:scale-95"
        >
          <MessageSquare size={18} />
          Send Message
        </button>
        <button
          onClick={() => openSharedGroup(sharedGroupList[0])}
          disabled={sharedGroupList.length === 0}
          className="flex-1 bg-white text-primary border-2 border-primary/20 py-2 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-primary/5 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Globe size={18} />
          View Shared Group
        </button>
      </div>
    </main>
  );
};

const StatBadge = ({ icon, label }) => (
  <div className="flex items-center gap-2 bg-[#f1f5f9] px-4 py-2.5 rounded-xl text-sm font-bold text-text-main border border-border/50">
    <span className="text-text-light">{icon}</span>
    {label}
  </div>
);

const InfoField = ({ label, value, isCaps, isLink }) => (
  <div className="space-y-1">
    <p className="text-[10px] font-bold text-text-light uppercase tracking-[0.15em]">{label}</p>
    <div className="flex items-center gap-2">
      <p className={`text-sm font-bold ${isCaps ? "uppercase" : ""} ${isLink ? "text-primary" : "text-text-main"}`}>
        {value}
      </p>
      {isLink && <ExternalLink size={12} className="text-primary" />}
    </div>
  </div>
);

export default ProfilePage;
