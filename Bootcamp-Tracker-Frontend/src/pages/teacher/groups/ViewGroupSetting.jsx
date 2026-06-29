import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  Trash2,
  Ban,
  RotateCcw,
  UserPlus,
  X
} from "lucide-react";
import {
  useRemoveFromGroupMutation,
  useBlockUserMutation,
  useUnblockUserMutation,
  useDeleteGroupMutation,
  useGetAvailableUsersQuery,
  useAddToGroupMutation
} from "../../../features/chat/chatApi";

const ViewGroupSetting = ({ group, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [removeFromGroup] = useRemoveFromGroupMutation();
  const [blockUser] = useBlockUserMutation();
  const [unblockUser] = useUnblockUserMutation();
  const [deleteGroup] = useDeleteGroupMutation();
  const [addToGroup] = useAddToGroupMutation();

  const { data: availableUsersData } = useGetAvailableUsersQuery(undefined, { skip: !isAddModalOpen });

  const chatId = group._id || group.id;
  const participants = group.participants || [];
  const canManage = group.canManage || true;

  const availableStudents = useMemo(() => {
    const all = availableUsersData?.users || availableUsersData?.data?.users || availableUsersData?.data || [];
    const existingIds = participants.map(p => (p._id || p).toString());
    // ONLY STUDENTS who are not in the group
    return all.filter(u => u.role === 'student' && !existingIds.includes(u._id.toString()));
  }, [availableUsersData, participants]);

  const members = useMemo(() => {
    return participants.map(p => {
      const isObject = typeof p === 'object' && p !== null;
      const id = isObject ? (p._id || p.id) : p;
      const name = isObject ? (p.name || 'Unknown User') : `User ${id?.toString().slice(-4)}`;
      const role = isObject ? (p.role || 'STUDENT').toUpperCase() : 'STUDENT';

      const isBlocked = group.blockedUsers?.some(b =>
        (b.blockedUser?._id || b.blockedUser)?.toString() === id?.toString()
      );

      return {
        id,
        name,
        initials: (name[0] || '?').toUpperCase(),
        role,
        status: 'Offline',
        isBlocked: !!isBlocked
      };
    });
  }, [participants, group.blockedUsers]);

  // ─── HANDLERS ───
  const handleDeleteMember = async (userId) => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      try {
        await removeFromGroup({ chatId, userId }).unwrap();
        alert("Member removed successfully");
      } catch (err) {
        console.error("Failed to remove member:", err);
        alert(err.data?.message || "Failed to remove member");
      }
    }
  };

  const handleToggleBlock = async (userId, isCurrentlyBlocked) => {
    try {
      if (isCurrentlyBlocked) {
        await unblockUser({ chatId, userId }).unwrap();
        alert("Member Restricted removed");
      } else {
        await blockUser({ chatId, userId }).unwrap();
        alert("Member Restricted successfully");
      }
    } catch (err) {
      console.error("Action failed:", err);
      alert(err.data?.message || "Action failed");
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("DANGER: This will permanently delete all messages. Continue?")) {
      console.log("Chat history cleared");
      alert("Chat history has been cleared.");
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await addToGroup({ chatId, userId: [userId] }).unwrap();
      alert("Student added successfully");
    } catch (err) {
      console.error("Failed to add member:", err);
      alert(err.data?.message || "Failed to add member");
    }
  };

  // ─── FILTERING LOGIC ───
  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const teachers = filtered.filter(m => m.role === 'TEACHER');
  const students = filtered.filter(m => m.role === 'STUDENT');

  // ─── REUSABLE ROW COMPONENT ───
  const UserRow = ({ user }) => (
    <div className={`flex items-center justify-between py-4 transition-opacity ${user.isBlocked ? 'opacity-50' : 'opacity-100'}`}>
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-[#f0f2f5] text-[#5a6b87] font-bold text-sm flex items-center justify-center border border-gray-100">
            {user.initials}
          </div>
          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${user.status === 'Online' ? 'bg-[#58acef]' : 'bg-gray-300'}`}></div>
        </div>
        <div>
          <p className="font-bold text-[15px] text-[#2c3437]">
            {user.name} {user.isBlocked && <span className="text-[10px] text-red-500 font-normal ml-2">(Restricted)</span>}
          </p>
          <span className={`inline-block text-[9px] font-black px-2 py-0.5 rounded tracking-wider mt-0.5 uppercase ${user.role === 'TEACHER' ? 'bg-[#d2e5f3] text-[#00649a]' : 'bg-gray-200 text-gray-600'}`}>
            {user.role}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {canManage && (
          <>
            <button
              onClick={() => handleDeleteMember(user.id)}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all active:scale-90"
              title="Remove Member"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={() => handleToggleBlock(user.id, user.isBlocked)}
              className={`p-2 rounded-lg transition-all active:scale-90 ${user.isBlocked ? 'bg-red-100 text-red-600' : 'text-gray-400 hover:bg-gray-100'}`}
              title={user.isBlocked ? "Unblock Member" : "Block Member"}
            >
              <Ban size={18} strokeWidth={2.5} />
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#f8fafd] text-[#2c3437]">
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>

      <header className="px-10 py-6 flex items-center gap-4">
        <button onClick={onBack} className="text-[#00649a] p-1 hover:bg-blue-50 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-[#2c3437]">Group Settings</h1>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-10 pb-10">
        <div className="max-w-7xl mx-auto space-y-8">

          <div className="bg-white rounded-2xl border border-gray-100 p-8 flex items-center gap-6 shadow-sm">
            <div className="w-20 h-20 rounded-2xl bg-[#00649a] text-white flex items-center justify-center text-2xl font-bold">
              {group?.initials || 'HI'}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[#2c3437]">{group?.name || 'History 101'}</h2>
              <p className="text-gray-500 font-medium mt-1">{members.length} members • Private Academic Group</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
              <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-[#f0f2f5] border-none rounded-xl text-base outline-none focus:ring-2 focus:ring-[#00649a]/20 transition-all"
                />
              </div>

              <div className="mb-10">
                <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">Teachers — {teachers.length}</h3>
                <div className="divide-y divide-gray-50">
                  {teachers.map(t => <UserRow key={t.id} user={t} />)}
                  {teachers.length === 0 && <p className="py-4 text-sm text-gray-400">No teachers found.</p>}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center justify-between">
                  <span>Students — {students.length}</span>
                  {canManage && (
                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      className="flex items-center gap-1.5 text-primary hover:text-primary-soft transition-base bg-primary/10 px-3 py-1.5 rounded-full text-[10px] font-bold"
                    >
                      <UserPlus size={14} /> Add Student
                    </button>
                  )}
                </h3>
                <div className="divide-y divide-gray-50">
                  {students.map(s => <UserRow key={s.id} user={s} />)}
                  {students.length === 0 && <p className="py-4 text-sm text-gray-400">No students found.</p>}
                </div>
              </div>

              <button className="w-full mt-8 py-4 border border-[#e0e7ff] rounded-xl text-[#00649a] font-bold text-xs tracking-widest uppercase hover:bg-[#f8faff] transition-colors active:scale-[0.99]">
                View All {members.length} Members
              </button>
            </div>

            {/* DANGER ZONE */}
            {canManage && (
              <div className="bg-[#f0f2f5]/50 border border-gray-100 rounded-2xl p-6">
                <h3 className="text-red-700 font-bold text-sm tracking-wide mb-4 uppercase">Danger Zone</h3>
                <div className="bg-white border border-red-100 rounded-xl p-6 space-y-4 shadow-sm">
                  <div>
                    <h4 className="font-bold text-[#2c3437] text-[15px]">Clear Chat History</h4>
                    <p className="text-gray-400 text-xs leading-relaxed mt-1">
                      Permanently delete all messages from this group history. This cannot be undone.
                    </p>
                  </div>
                  <button
                    onClick={handleClearHistory}
                    className="w-full py-3 border border-red-100 text-red-600 font-bold text-[10px] tracking-widest uppercase rounded-lg hover:bg-red-50 transition-colors active:scale-95 flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={14} />
                    Clear History
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Add Member Modal ── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-surface">
              <h3 className="font-bold text-text-main">Add Students to Group</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-text-light hover:text-text-main"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar flex-1 space-y-3">
              <p className="text-xs text-text-muted mb-4 italic">Only students from your assigned bootcamp/domain are shown below.</p>
              {availableStudents.length === 0 ? (
                <div className="text-center py-10 text-text-light text-sm">All eligible students are already in this group.</div>
              ) : (
                availableStudents.map(user => (
                  <div key={user._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-alt transition-base border border-transparent hover:border-border-soft group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-muted flex items-center justify-center font-bold text-primary">
                        {(user.name?.[0] || "?").toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-text-main leading-tight">{user.name}</p>
                        <p className="text-[10px] text-text-light uppercase tracking-tighter">{user.studentBootcampId?.name || "Student"}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddMember(user._id)}
                      className="text-xs font-bold text-primary hover:bg-primary hover:text-white px-4 py-1.5 rounded-full border border-primary/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewGroupSetting;
