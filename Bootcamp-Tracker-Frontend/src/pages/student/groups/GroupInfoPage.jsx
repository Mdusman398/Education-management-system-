import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  Info,
  GraduationCap,
  User,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { useGetMyChatsQuery } from "../../../features/chat/chatApi";
import PrivateChatPage from "./PrivateChatPage";

const GroupInfoPage = ({ onBack, groupData }) => {
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const { data: myChatsData } = useGetMyChatsQuery();
  const sameId = (a, b) => a?.toString() === b?.toString();

  // Filter teachers/admins from participants
  const teachers = groupData?.participants?.filter(
    (p) => p.role === "teacher" || p.role === "admin"
  ) || [];

  const sharedGroups = useMemo(() => {
    if (!selectedTeacher?._id) return [];

    const chatsList = myChatsData?.chats ?? myChatsData ?? [];
    if (!Array.isArray(chatsList)) return [];

    return chatsList
      .filter((chat) => {
        if (chat.chatType !== "group") return false;

        const teacherInParticipants = Array.isArray(chat.participants)
          && chat.participants.some((participant) => sameId(participant?._id || participant, selectedTeacher._id));

        const teacherInAdmins = Array.isArray(chat.groupAdmins)
          && chat.groupAdmins.some((admin) => sameId(admin?._id || admin, selectedTeacher._id));

        return teacherInParticipants || teacherInAdmins;
      })
      .map((chat) => ({
        _id: chat._id,
        name: chat.groupName || chat.chatName || "Unnamed Group",
        description: chat.description || chat.about || "",
        status: chat.status || "Active",
      }));
  }, [myChatsData, selectedTeacher]);

  // Agar teacher select hua to PrivateChatPage render karo
  if (selectedTeacher) {
    return (
      <PrivateChatPage
        teacher={selectedTeacher}
        sharedGroups={sharedGroups}
        onBack={() => setSelectedTeacher(null)}
      />
    );
  }

  const getInitials = (name) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="min-h-screen bg-background font-outfit p-4 md:p-8 animate-in fade-in slide-in-from-right-4">
      <div className="max-w-5xl mx-auto">

        {/* ── TOP SECTION (Back Button + Title) ── */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 text-text-muted hover:text-text-main transition-colors active:scale-90"
          >
            <ChevronLeft size={24} />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-muted rounded-xl flex items-center justify-center text-primary font-bold text-lg shadow-sm">
              {(groupData?.name || "H")[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-text-main">
                  {groupData?.name || "Group Info"}
                </h1>
                <span className="bg-success-bg text-success text-[10px] font-bold px-2 py-0.5 rounded-full border border-success/30 uppercase tracking-wider flex items-center gap-1.5">
                  ● Active
                </span>
              </div>
              <p className="text-xs text-text-muted font-medium">
                {groupData?.participants?.length || 0} Members • Group Chat
              </p>
            </div>
          </div>
        </div>

        {/* ── GROUP INFORMATION CARD ── */}
        <div className="bg-surface rounded-[2rem] p-8 border border-border shadow-card mb-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-primary-muted rounded-lg text-primary">
              <Info size={20} />
            </div>
            <h2 className="text-lg font-bold text-text-main">
              Group Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
            <InfoItem label="Group Name" value={groupData?.name || "N/A"} />
            <InfoItem label="Created At" value={formatDate(groupData?.createdAt)} />
            <InfoItem 
              label="Description" 
              value={groupData?.description || "No description provided."} 
            />
            <div>
              <p className="text-[10px] font-bold text-text-light uppercase tracking-widest mb-1">
                Status
              </p>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 bg-success rounded-full" />
                <p className="text-sm font-bold text-text-main">Active</p>
              </div>
            </div>
          </div>

          {/* ── TEACHERS SECTION ── */}
          <div className="mt-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary-muted rounded-lg text-primary">
                <GraduationCap size={20} />
              </div>
              <h2 className="text-lg font-bold text-text-main">Teachers & Admins</h2>
            </div>

            {/* Hint text */}
            <p className="text-[11px] text-text-muted font-medium mb-5 pl-1">
              Kisi teacher se private baat karein — card par click karein
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teachers.map((teacher) => (
                <TeacherCard
                  key={teacher._id}
                  name={teacher.name}
                  role={teacher.role}
                  initials={getInitials(teacher.name)}
                  onClick={() => setSelectedTeacher(teacher)}
                />
              ))}
              {teachers.length === 0 && (
                <p className="text-sm text-text-muted italic">No teachers or admins found in this group.</p>
              )}
            </div>
          </div>
        </div>

        {/* ── FOOTER NOTICE ── */}
        <div className="bg-surface-alt border border-border rounded-2xl p-4 flex items-center gap-4 text-text-muted">
          <div className="p-2 bg-white rounded-lg shadow-sm text-primary">
            <ShieldCheck size={20} />
          </div>
          <p className="text-xs font-medium leading-relaxed flex-1">
            You are viewing this group as a Student. This group is managed by
            your institution admin. Contact your admin or teacher to make
            changes.
          </p>
        </div>

      </div>
    </div>
  );
};

// ── Sub-components ──

const InfoItem = ({ label, value, isLink }) => (
  <div>
    <p className="text-[10px] font-bold text-text-light uppercase tracking-widest mb-1">
      {label}
    </p>
    <p
      className={`text-sm font-bold ${
        isLink ? "text-primary underline cursor-pointer" : "text-text-main"
      }`}
    >
      {value}
    </p>
  </div>
);

const TeacherCard = ({ name, role, initials, onClick }) => (
  <div
    onClick={onClick}
    className="flex items-center justify-between p-4 bg-surface-alt border border-border rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group active:scale-[0.98]"
  >
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full border-2 border-white flex items-center justify-center text-primary font-bold bg-primary-muted overflow-hidden shadow-sm">
        {initials ? (
          initials
        ) : (
          <User size={24} className="text-text-light" />
        )}
      </div>
      <div>
        <h4 className="text-sm font-bold text-text-main group-hover:text-primary transition-colors">
          {name}
        </h4>
        <p className="text-[10px] font-bold text-text-light uppercase tracking-tighter">
          {role}
        </p>
      </div>
    </div>

    {/* Chat icon — hover par dikhega */}
    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all text-primary bg-primary/10 px-3 py-1.5 rounded-xl">
      <MessageCircle size={14} />
      <span className="text-[11px] font-bold">Chat</span>
    </div>
  </div>
);

export default GroupInfoPage;
