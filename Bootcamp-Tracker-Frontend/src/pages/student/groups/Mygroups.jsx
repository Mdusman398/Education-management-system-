import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Search, Filter, GraduationCap, User, Globe,
  MessageSquare, Info, X, Loader2
} from "lucide-react";
import { useGetMyChatsQuery } from "../../../features/chat/chatApi";

const MyGroups = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: chats, isLoading, error } = useGetMyChatsQuery();
  const currentUser = useSelector((state) => state.auth.user);

  const groupsData = useMemo(() => {
    // Normalise chats data (it comes in { success, chats } format from backend)
    const chatsList = chats?.chats ?? chats ?? [];
    if (!Array.isArray(chatsList)) return [];

    // Filter for group chats and map to expected structure
    return chatsList
      .filter(chat => chat.chatType === "group")
      .map(chat => {
        // Find a teacher/admin in the participants or groupAdmins
        const admin = chat.groupAdmins?.[0] || chat.participants?.find(p => p.role === "teacher" || p.role === "admin");

        // Use the current user's profile info from Redux to fill cohort and domain
        // since the backend chat participants might not be fully populated with these fields
        return {
          id: chat._id,
          name: chat.groupName || chat.chatName || "Unnamed Group",
          time: chat.updatedAt ? "Active now" : "Active",
          cohort: currentUser?.studentBootcampId?.name || "Program Participant",
          teacher: admin?.name || "Instructor",
          domain: currentUser?.domainId?.name || "bms-tracker.academiccurator.com",
          participants: chat.participants
        };
      });
  }, [chats, currentUser]);

  const stats = useMemo(() => [
    { label: "Active", count: groupsData.length, dot: false, color: "text-primary" },
    { label: "Active Now", count: groupsData.length, dot: true, color: "text-info" },
    { label: "Deactivated Groups", count: 0, icon: "slash", color: "text-text-muted" },
  ], [groupsData]);

  const filteredGroups = useMemo(() => {
    return groupsData.filter((group) => {
      const searchStr = searchTerm.toLowerCase();
      return (
        group.name.toLowerCase().includes(searchStr) ||
        group.cohort.toLowerCase().includes(searchStr) ||
        group.teacher.toLowerCase().includes(searchStr)
      );
    });
  }, [searchTerm, groupsData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-error font-bold text-lg">Failed to load your groups.</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-primary text-white rounded-lg">Retry</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-outfit p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="page-heading">My Groups</h1>
            <p className="text-text-muted text-sm mt-1">Groups you are currently enrolled in.</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
            <input
              type="text" value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Quick search..."
              className="w-full pl-10 pr-10 py-2 bg-surface border border-border rounded-xl text-sm outline-none focus:border-primary/30 transition-base shadow-sm"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-text-main">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-surface p-6 rounded-2xl border border-border shadow-card flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">{stat.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold text-text-main">{stat.count}</span>
                {stat.dot && <span className="w-2.5 h-2.5 rounded-full bg-info animate-pulse" />}
                {stat.label === "Active" && <span className="text-xs font-bold text-primary">Active</span>}
                {stat.icon === "slash" && <span className="text-text-light opacity-50">/ 0</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Search & Filter Bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={20} />
            <input
              type="text" value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by group name, cohort or teacher..."
              className="w-full pl-12 pr-12 py-3.5 bg-surface border border-border rounded-2xl text-base outline-none focus:border-primary transition-base shadow-sm"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-error transition-base">
                <X size={18} />
              </button>
            )}
          </div>
          <button className="flex items-center gap-2 px-6 py-3.5 bg-surface border border-border rounded-2xl text-text-main font-bold hover:bg-surface-alt transition-base shadow-sm active:scale-95">
            <Filter size={18} />
            <span className="hidden md:inline">Filter</span>
          </button>
        </div>

        {/* Groups Grid */}
        {filteredGroups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredGroups.map((group) => (
              <div key={group.id} className="bg-surface rounded-[1rem] p-8 border border-border shadow-card flex flex-col h-full hover:shadow-premium transition-base relative group animate-in fade-in zoom-in duration-300">
                <span className="absolute top-8 right-8 text-[11px] font-medium text-text-light">{group.time}</span>
                <h2 className="text-2xl font-bold text-text-main mb-6">{group.name}</h2>
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-2.5 text-text-main">
                    <div className="text-info bg-info-bg p-1.5 rounded-lg"><User size={15} /></div>
                    <p className="text-xs font-medium">Teacher: <span className="font-bold">{group.teacher}</span></p>
                  </div>
                  <div className="flex items-center gap-2.5 text-text-main">
                    <div className="text-info bg-info-bg p-1.5 rounded-lg"><GraduationCap size={15} /></div>
                    <p className="text-xs font-medium">Bootcamp: <span className="font-bold">{group.cohort}</span></p>
                  </div>
                  <div className="flex items-center gap-2.5 text-text-main">
                    <div className="text-info bg-info-bg p-1.5 rounded-lg"><Globe size={15} /></div>
                    <p className="text-xs font-medium truncate">Domain: <span className="font-bold text-primary">{group.domain}</span></p>
                  </div>
                </div>
                <div className="mt-auto">
                  <button
                    onClick={() => navigate("/student/group-chat", { state: { selectedGroup: { _id: group.id, name: group.name } } })}
                    className="w-full flex items-center justify-center gap-2 py-2 bg-primary text-white rounded-[10px] font-bold hover:bg-primary-soft transition-base shadow-premium active:scale-[0.98]"
                  >
                    <MessageSquare size={18} />
                    Enter Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-surface border border-dashed border-border rounded-[2.5rem]">
            <div className="inline-flex p-4 bg-surface-alt rounded-full mb-4">
              <Search size={32} className="text-text-light" />
            </div>
            <h3 className="text-xl font-bold text-text-main">No groups found</h3>
            <p className="text-text-muted mt-2">Try adjusting your search or filters to find what you're looking for.</p>
            <button onClick={() => setSearchTerm("")} className="mt-6 text-primary font-bold hover:underline">Clear all searches</button>
          </div>
        )}

        {/* Footer Info */}
        <div className="bg-surface-alt rounded-2xl p-4 flex items-center justify-center gap-3 max-w-3xl mx-auto border border-border-soft">
          <div className="text-info"><Info size={18} /></div>
          <p className="text-xs text-text-muted font-medium text-center">
            Groups are assigned by your institution admin. Contact your admin or teacher to make changes.
          </p>
        </div>

      </div>
    </div>
  );
};

export default MyGroups;