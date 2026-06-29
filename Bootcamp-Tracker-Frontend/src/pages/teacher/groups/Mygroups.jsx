import React, { useState, useEffect, useMemo } from "react";
import {
  Users, Plus, Search, BookOpen,
  Variable, Beaker, Palette, Code2, Clock,
  GraduationCap, Trash2
} from "lucide-react";
import CreateGroupModal from "./CreateGroupModal";
import ChatPage from "./ChatPage";
import ManageGroup from "./ManageGroup";
import { useGetMyChatsQuery, useCreateGroupChatMutation, useDeleteGroupMutation } from "../../../features/chat/chatApi";
import { connectSocket, disconnectSocket } from "../../../features/chat/socket";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../../../features/auth/authSelectors";

const DUMMY_GROUPS = [
  {
    id: 1, name: "History 101", initials: "H1", cohort: "MERN Batch 3", category: "HUMANITIES",
    icon: <BookOpen size={20} />, iconBg: "bg-blue-50 text-blue-600", students: 128, online: 12,
    teachers: 2, status: "Active", lastUpdate: "4m ago",
    messages: [
      { id: 101, type: "received", sender: "Ali Khan", initials: "AK", text: "Assalam o Alaikum, notes kab milenge?", time: "10:30 AM" },
      { id: 102, type: "sent", text: "Walaikum Assalam, Shaam tak upload ho jayenge.", time: "10:32 AM" }
    ]
  },
  {
    id: 2, name: "Advanced Calculus", initials: "AC", cohort: "STEM Cohort B", category: "STEM",
    icon: <Variable size={20} />, iconBg: "bg-purple-50 text-purple-600", students: 45, online: 5,
    teachers: 1, status: "Idle", lastUpdate: "2h ago",
    messages: [{ id: 201, type: "received", sender: "Sana", initials: "S", text: "Assignment 3 is tough!", time: "09:00 AM" }]
  },
  {
    id: 3, name: "Physics Lab", initials: "PL", cohort: "Quantum Core", category: "RESEARCH",
    icon: <Beaker size={20} />, iconBg: "bg-orange-50 text-orange-500", students: 22, online: 8,
    teachers: 3, status: "Active", lastUpdate: "Just now",
    messages: []
  },
  {
    id: 4, name: "Digital Arts II", initials: "DA", cohort: "Visual Arts 24", category: "CREATIVE",
    icon: <Palette size={20} />, iconBg: "bg-pink-50 text-pink-500", students: 64, online: 15,
    teachers: 1, status: "Idle", lastUpdate: "1d ago",
    messages: []
  },
  {
    id: 5, name: "Python Coding", initials: "PC", cohort: "CS Fundamentals", category: "IT",
    icon: <Code2 size={20} />, iconBg: "bg-emerald-50 text-emerald-600", students: 215, online: 42,
    teachers: 4, status: "Active", lastUpdate: "12m ago",
    messages: []
  },
];

const Mygroups = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeChatGroup, setActiveChatGroup] = useState(null);
  const [manageGroup, setManageGroup] = useState(null);
  const [viewMode, setViewMode] = useState("admin");
  const [searchQuery, setSearchQuery] = useState("");

  const currentUser = useSelector(selectCurrentUser);
  const currentUserId = currentUser?._id;

  const { data: chatsData, isLoading } = useGetMyChatsQuery();
  const chats = chatsData?.chats || chatsData?.data || chatsData || [];

  const [createGroupChat, { isLoading: isCreating }] = useCreateGroupChatMutation();
  const [deleteGroup] = useDeleteGroupMutation();

  // Presence logic
  useEffect(() => {
    connectSocket();
    return () => disconnectSocket();
  }, []);

  // Filter and Map Real Data to UI Structure
  const filteredGroups = useMemo(() => {
    return chats
      .filter((chat) => chat.chatType === "group")
      .filter((chat) => {
        const admins = Array.isArray(chat.groupAdmins) ? chat.groupAdmins : (chat.groupAdmin ? [chat.groupAdmin] : []);
        const isMyGroup = admins.some(a => (a._id || a).toString() === currentUserId);

        // If I am not the admin, consider it an "Admin Group" (created by institution)
        const isAdminGroup = !isMyGroup;

        if (viewMode === "admin") return isAdminGroup;
        if (viewMode === "my") return isMyGroup;
        return true;
      })
      .filter((chat) => {
        const query = searchQuery.toLowerCase();
        return (chat.groupName || "").toLowerCase().includes(query);
      })
      .map((chat) => {
        const admins = Array.isArray(chat.groupAdmins) ? chat.groupAdmins : (chat.groupAdmin ? [chat.groupAdmin] : []);
        const isMyGroup = admins.some(a => (a._id || a).toString() === currentUserId);

        return {
          id: chat._id,
          name: chat.groupName || "Unnamed Group",
          initials: (chat.groupName?.[0] || "G").toUpperCase(),
          cohort: chat.cohort || "Academic Cohort",
          category: chat.category || "STUDY GROUP",
          icon: <Users size={20} />,
          iconBg: "bg-indigo-50 text-indigo-600",
          students: chat.participants?.length || 0,
          online: 0,
          teachers: chat.participants?.filter(p => p.role === 'teacher' || p.role === 'admin').length || 1,
          status: "Active",
          lastUpdate: "Just now",
          canManage: isMyGroup,
          participants: chat.participants || [],
          messages: chat.messages || []
        };
      });
  }, [chats, searchQuery, viewMode, currentUserId]);

  const handleCreateGroup = async (formData) => {
    try {
      const data = new FormData();
      data.append("groupName", formData.groupName);
      if (formData.description) data.append("groupDescription", formData.description);
      if (formData.bootcamp) data.append("bootcampId", formData.bootcamp);
      if (formData.domain) data.append("domainId", formData.domain);
      data.append("participantIds", JSON.stringify([currentUserId]));
      if (formData.groupAvatar) {
        data.append("groupAvatar", formData.groupAvatar);
      }

      await createGroupChat(data).unwrap();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to create group:", error);
      alert("Failed to create group. Please try again.");
    }
  };

  const handleDeleteGroup = async (chatId) => {
    if (window.confirm("Are you sure you want to delete this group?")) {
      try {
        await deleteGroup({ chatId }).unwrap();
      } catch (error) {
        console.error("Failed to delete group:", error);
      }
    }
  };

  if (activeChatGroup) {
    return <ChatPage group={activeChatGroup} onBack={() => setActiveChatGroup(null)} />;
  }

  if (manageGroup) {
    return <ManageGroup group={manageGroup} onBack={() => setManageGroup(null)} />;
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8] font-[Outfit] pb-20 px-4 md:px-0">
      <div className="max-w-4xl mx-auto pt-10">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-[26px] font-extrabold text-[#0f172a] tracking-tight">
              {viewMode === "admin" ? "Admin Groups" : "My Groups"}
            </h1>
            <p className="text-[#64748b] text-xs mt-1 max-w-xl leading-relaxed">
              Manage all institutional academic cohorts and specialized study groups from a central dashboard.
            </p>
          </div>

          {viewMode === "my" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#1111d4] hover:bg-[#3636e2] text-white px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all"
            >
              <Plus size={16} strokeWidth={3} /> Create New Group
            </button>
          )}
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
          <StatCard icon={<Users size={22} className="text-[#1111d4]" />} label="TOTAL GROUPS" value={chats.filter(c => c.chatType === 'group').length} />
          <StatCard icon={<GraduationCap size={22} className="text-[#1111d4]" />} label="TOTAL STUDENTS" value={chats.filter(c => c.chatType === 'group').reduce((acc, c) => acc + (c.participants?.length || 0), 0)} />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]" size={16} />
            <input
              type="text"
              placeholder="Search cohorts, groups, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} // Update search query
              className="w-full bg-white border border-[#e2e8f0] rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-[#0f172a] outline-none transition-all focus:border-[#1111d4]"
            />
          </div>
          <div className="flex bg-[#f1f5f9] p-1 rounded-xl border border-[#f1f5f9] self-start lg:self-center">
            {["admin", "my"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-5 py-2 text-[11px] font-bold rounded-lg transition-all ${viewMode === mode ? "bg-white text-[#1111d4] shadow-sm" : "text-[#64748b] hover:text-[#0f172a]"
                  }`}
              >
                {mode === "admin" ? "Admin Groups" : "My Groups"}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full py-10 text-center text-[#94a3b8] text-sm font-bold">
              Loading groups...
            </div>
          ) : filteredGroups.length > 0 ? (
            filteredGroups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                viewMode={viewMode}
                onEnterChat={() => setActiveChatGroup(group)}
                onManage={() => setManageGroup(group)}
                onDelete={() => handleDeleteGroup(group.id)}
              />
            ))
          ) : (
            <div className="col-span-full py-10 text-center text-[#94a3b8] text-sm font-bold">
              No groups found matching "{searchQuery}"
            </div>
          )}

          {viewMode === "my" && (
            <div
              onClick={() => setIsModalOpen(true)}
              className="border-2 border-dashed border-[#e2e8f0] rounded-3xl flex flex-col items-center justify-center p-10 cursor-pointer hover:bg-white hover:border-[#1111d4]/40 transition-all min-h-[280px] group"
            >
              <div className="w-12 h-12 rounded-full bg-[#f8fafc] flex items-center justify-center mb-4 group-hover:bg-[rgba(17,17,212,0.1)] transition-all">
                <Plus size={22} className="text-[#94a3b8] group-hover:text-[#1111d4] transition-colors" strokeWidth={2.5} />
              </div>
              <h4 className="font-extrabold text-[#0f172a] text-sm">Create New Group</h4>
              <p className="text-[11px] text-[#94a3b8] text-center mt-2 leading-relaxed px-4">
                Assign teachers, set curriculums, and invite students.
              </p>
            </div>
          )}
        </div>
      </div>

      <CreateGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateGroup}
        isLoading={isCreating}
      />
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white border border-[#f1f5f9] rounded-2xl p-6 flex items-center gap-5">
    <div className="w-12 h-12 bg-[rgba(17,17,212,0.08)] rounded-2xl flex items-center justify-center">
      {icon}
    </div>
    <div>
      <p className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-[0.12em] mb-1">{label}</p>
      <p className="text-3xl font-extrabold text-[#0f172a] tracking-tight">{value}</p>
    </div>
  </div>
);

const GroupCard = ({ group, viewMode, onEnterChat, onManage, onDelete }) => (
  <div className="bg-white border border-[#f1f5f9] rounded-3xl p-6 hover:shadow-lg transition-all duration-300">
    <div className="flex justify-between items-start mb-5">
      <div className={`p-3 rounded-2xl ${group.iconBg}`}>{group.icon}</div>
      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wide ${group.status === "Active" ? "bg-[#ecfdf5] text-[#059669]" : "bg-[#f8fafc] text-[#94a3b8]"
        }`}>
        <div className={`w-1.5 h-1.5 rounded-full ${group.status === "Active" ? "bg-[#059669]" : "bg-[#94a3b8]"}`} />
        {group.status}
      </div>
    </div>

    <h3 className="text-base font-extrabold text-[#0f172a] mb-1">{group.name}</h3>
    <div className="mb-5">
      <span className="text-[9px] font-bold text-[#0C447C] bg-[#E6F1FB] px-2 py-1 rounded-md tracking-widest uppercase">
        {group.category}
      </span>
    </div>

    <div className="space-y-2 mb-5">
      <div className="flex items-center gap-2 text-[#64748b] text-[11px] font-semibold">
        <Users size={13} className="text-[#cbd5e1]" /> {group.cohort}
      </div>
      <div className="flex gap-5 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wide">
        <span><span className="text-[#0f172a]">{group.students}</span> Students</span>
        <span><span className="text-[#0f172a]">{group.teachers}</span> Teachers</span>
      </div>
    </div>

    <div className="pt-4 border-t border-[#f1f5f9] flex gap-2">
      <button
        onClick={onEnterChat}
        className={`${group.canManage ? "flex-1" : "w-full"} bg-[#1111d4] hover:bg-[#3636e2] text-white py-3 rounded-xl text-[11px] font-bold transition-all`}
      >
        Enter Chat
      </button>

      {group.canManage && (
        <>
          <button onClick={onManage} className="px-4 bg-white text-[#64748b] py-3 border border-[#e2e8f0] rounded-xl text-[11px] font-bold">
            Manage
          </button>
          <button onClick={onDelete} className="p-3 bg-[#fff1f2] text-[#e11d48] rounded-xl hover:bg-red-100 transition-all">
            <Trash2 size={14} />
          </button>
        </>
      )}
    </div>
  </div>
);

export default Mygroups;