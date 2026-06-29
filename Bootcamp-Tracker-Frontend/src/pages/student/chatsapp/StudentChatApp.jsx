import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { selectCurrentUser } from "../../../features/auth/authSelectors";
import {
  Search,
  MoreVertical,
  MessageSquarePlus,
  Send,
  ArrowLeft,
  Menu,
  Check,
  CheckCheck,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  useSendMessageMutation,
  chatApi,
  useGetMyChatsQuery,
  useGetChatMessagesQuery,
  useGetAvailableUsersQuery,
  useGetOrCreateDirectChatMutation,
} from "../../../features/chat/chatApi";
import { useGetProfileQuery } from "../../../features/auth/authServiceApi";
import { connectSocket, getSocket } from "../../../features/chat/socket";
import ProfilePage from "../groups/ProfilePage";

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff";
const EDIT_TIME_LIMIT_MS = 2 * 60 * 60 * 1000;
const DELETE_TIME_LIMIT_MS = 24 * 60 * 60 * 1000;

const getMessageReadByIds = (msg) => (Array.isArray(msg?.readBy) ? msg.readBy : []);
const getMessageText = (msg) => msg?.text || msg?.content || "";
const getLatestChatPreview = (chat) => {
  const latestMessage = Array.isArray(chat?.messages) && chat.messages.length > 0
    ? chat.messages[chat.messages.length - 1]
    : null;

  return getMessageText(latestMessage) || chat?.lastMessage?.content || "No messages yet";
};
const sameId = (a, b) => a?.toString() === b?.toString();
const getMessageAgeMs = (msg) => {
  const createdAt = msg?.createdAt ? new Date(msg.createdAt).getTime() : NaN;
  return Number.isFinite(createdAt) ? Date.now() - createdAt : Infinity;
};

const isSameDay = (dateA, dateB) => {
  if (!(dateA instanceof Date) || !(dateB instanceof Date)) return false;
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
};

const getMessageDayLabel = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(date, today)) return "Today";
  if (isSameDay(date, yesterday)) return "Yesterday";

  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isMessageSeenByOtherParticipant = (msg, otherParticipantId) => {
  const readByIds = getMessageReadByIds(msg);

  if (otherParticipantId) {
    return readByIds.some((id) => id?.toString() === otherParticipantId.toString());
  }

  return readByIds.length > 1;
};

const isDirectChatBlocked = (chat, userId) => {
  if (!chat || chat.chatType !== "direct" || !userId) return false;
  return Array.isArray(chat.blockedUsers) && chat.blockedUsers.some((entry) => {
    const blockedUserId = entry?.blockedUser?._id || entry?.blockedUser;
    const blockedById = entry?.blockedBy?._id || entry?.blockedBy;
    return (
      blockedUserId?.toString() === userId.toString() ||
      blockedById?.toString() === userId.toString()
    );
  });
};

const StudentChatApp = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  // Get logged-in user from Redux auth state
  const currentUser = useSelector(selectCurrentUser);
  const { data: profileResponse } = useGetProfileQuery();
  const sidebarUser = currentUser || profileResponse?.data;
  const myUserId = sidebarUser?._id || sidebarUser?.id;

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedChat, setSelectedChat] = useState(null); // chatId string
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [activeMessageMenuId, setActiveMessageMenuId] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editInput, setEditInput] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [blockedNoticeVisible, setBlockedNoticeVisible] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const [showProfilePage, setShowProfilePage] = useState(false);
  const scrollRef = useRef(null);

  // ── API calls ──────────────────────────────────────────────────────────────
  const { data: myChatsData } = useGetMyChatsQuery();
  const { data: availableUsersData } = useGetAvailableUsersQuery();
  const [getOrCreateDirectChat] = useGetOrCreateDirectChatMutation();

  const chats = Array.isArray(myChatsData?.chats) ? myChatsData.chats : (Array.isArray(myChatsData) ? myChatsData : []);
  const teachers = availableUsersData?.users ?? [];

  const { data: messagesData } = useGetChatMessagesQuery(
    selectedChat ? { chatId: selectedChat } : skipToken
  );

  // ── Derived values ─────────────────────────────────────────────────────────
  const filteredChats = chats.length > 0 ? chats.filter((chat) => {
    if (activeFilter === "Unread") return chat.unread;
    if (activeFilter === "Favorites") return chat.favorite;
    // For "All", we only want to show direct chats in the sidebar list (since we're focusing on teachers)
    return chat.chatType === "direct";
  }) : [];

  const currentChat = selectedChat ? chats.find((c) => c._id === selectedChat) : null;

  // For a direct chat, the "other person" is the participant who isn't me
  const chatDisplayName =
    currentChat?.chatType === "direct"
      ? currentChat?.participants?.find((p) => !sameId(p._id, myUserId))?.name ??
        currentChat?.name ??
        "Chat"
      : currentChat?.groupName ?? currentChat?.name ?? "Chat";

  const currentUserName = sidebarUser?.name || "Current User";
  const currentUserRole = sidebarUser?.role
    ? sidebarUser.role.charAt(0).toUpperCase() + sidebarUser.role.slice(1)
    : "Student";
  const currentUserAvatar = sidebarUser?.avatar || DEFAULT_AVATAR;
  const directChatPartnerId = currentChat?.participants?.find((p) => !sameId(p._id, myUserId))?._id;
  const isBlockedInCurrentChat = blockedNoticeVisible;
  const isUserOnline = (userId) => onlineUserIds.has(userId?.toString());
  const selectedDirectPartner = currentChat?.chatType === "direct"
    ? currentChat?.participants?.find((p) => !sameId(p._id, myUserId))
    : null;
  const selectedPartnerOnline = selectedDirectPartner ? isUserOnline(selectedDirectPartner._id) : false;
  const profileTarget = currentChat?.chatType === "direct"
    ? selectedDirectPartner
    : currentChat?.participants?.find((p) => p.role === "teacher" || p.role === "admin") ??
      currentChat?.participants?.[0] ??
      null;
  const profileSharedGroups = profileTarget?._id
    ? chats.filter((chat) =>
        chat.chatType === "group" &&
        Array.isArray(chat.participants) &&
        chat.participants.some((participant) => sameId(participant?._id, profileTarget._id))
      )
    : [];

  useEffect(() => {
    setBlockedNoticeVisible(isDirectChatBlocked(currentChat, myUserId));
  }, [currentChat, myUserId, selectedChat]);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const handleUserOnline = ({ userId }) => {
      if (!userId) return;
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.add(userId.toString());
        return next;
      });
    };

    const handleUserOffline = ({ userId }) => {
      if (!userId) return;
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        next.delete(userId.toString());
        return next;
      });
    };

    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);

    return () => {
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
    };
  }, []);

  // ── Sync messages from REST response ──────────────────────────────────────
  useEffect(() => {
    // Priority 1: messagesData from getChatMessagesQuery
    // Priority 2: messages embedded in the chat list (currentChat.messages)
    const rawMessages = messagesData?.messages ?? currentChat?.messages ?? [];

    if (Array.isArray(rawMessages)) {
      setChatMessages((prev) => {
        // Merge and deduplicate by _id
        const newMsgs = [...rawMessages];
        const prevMsgs = [...prev];

        // Combine both, but keep the ones with IDs unique
        const combined = [...prevMsgs];
        newMsgs.forEach(msg => {
          if (!combined.some(m => m._id === msg._id)) {
            combined.push(msg);
          }
        });

        // Sort by date to ensure correct order
        return combined.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      });
    }
  }, [messagesData, currentChat]);

  // ── Socket: join room + listen for new messages ────────────────────────────
  useEffect(() => {
    if (!selectedChat) return;

    const socket = connectSocket();
    if (!socket) return; // Exit if no valid socket connection

    socket.emit("joinChat", selectedChat);
    socket.emit("markRead", { chatId: selectedChat });

    const handleMessageRead = ({ chatId: incomingId, userId }) => {
      if (incomingId !== selectedChat || !userId) return;

      setChatMessages((prev) =>
        prev.map((msg) => {
          const readByIds = getMessageReadByIds(msg);
          const alreadyRead = readByIds.some((id) => id?.toString() === userId.toString());
          if (alreadyRead) return msg;

          return {
            ...msg,
            readBy: [...readByIds, userId],
          };
        })
      );
    };

    const handleNewMessage = ({ chatId: incomingId, message }) => {
      let isNewChat = false;
      if (incomingId === selectedChat) {
        setChatMessages((prev) => {
          const exists = prev.some((m) => m._id === message._id);
          if (exists) return prev;
          return [...prev, message];
        });
      }

      dispatch(
        chatApi.util.updateQueryData("getMyChats", undefined, (draft) => {
          let chatsList = Array.isArray(draft) ? draft : (draft.chats || draft.data || []);
          const chatIndex = chatsList.findIndex((c) => (c._id || c.id) === incomingId);
          if (chatIndex !== -1) {
            const chat = chatsList[chatIndex];
            chat.lastMessage = message;
            chat.updatedAt = message.createdAt || new Date().toISOString();
            if (incomingId !== selectedChat) {
              chat.unreadCount = (chat.unreadCount || 0) + 1;
            }
            chatsList.splice(chatIndex, 1);
            chatsList.unshift(chat);
          } else {
            isNewChat = true;
          }
        })
      );
      if (isNewChat) dispatch(chatApi.util.invalidateTags(["Chat"]));
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageRead", handleMessageRead);
    socket.on("messageEdited", ({ chatId: incomingId, messageId, content, isEdited, editedAt }) => {
      if (incomingId !== selectedChat) return;
      setChatMessages((prev) =>
        prev.map((msg) =>
          msg._id === messageId
            ? { ...msg, content, text: content, isEdited, editedAt }
            : msg
        )
      );
    });
    socket.on("messageDeleted", ({ chatId: incomingId, messageId }) => {
      if (incomingId !== selectedChat) return;
      setChatMessages((prev) =>
        prev.map((msg) =>
          msg._id === messageId
            ? { ...msg, content: "This message was deleted", text: "This message was deleted", isDeleted: true, fileUrl: null, fileType: null }
            : msg
        )
      );
    });

    return () => {
      if (socket) {
        socket.emit("leaveChat", selectedChat);
        socket.off("newMessage", handleNewMessage);
        socket.off("messageRead", handleMessageRead);
        socket.off("messageEdited");
        socket.off("messageDeleted");
      }
    };
  }, [selectedChat]);

  // ── Scroll to bottom whenever messages change ──────────────────────────────
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!activeMessageMenuId) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-message-menu-root="true"]')) return;
      setActiveMessageMenuId(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [activeMessageMenuId]);

  // ── Send message via socket ────────────────────────────────
  const handleSend = async () => {
    if (!input.trim() || !selectedChat) return;

    if (!input.trim() || !selectedChat || isBlockedInCurrentChat) return;
    
    const messageContent = input.trim();
    setInput(""); // Clear input immediately for UX

    try {
      // Send via Socket for real-time delivery. Server will save to DB and broadcast.
      const socket = getSocket();
      if (socket) {
        socket.emit("sendMessage", { chatId: selectedChat, content: messageContent });
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      // Optionally handle error (e.g., restore input or show alert)
    }
  };

  const handleEditSubmit = () => {
    if (!editingMessage || !editInput.trim() || isBlockedInCurrentChat) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit("editMessage", {
      chatId: selectedChat,
      messageId: editingMessage._id,
      newContent: editInput.trim(),
    });
    setEditingMessage(null);
    setEditInput("");
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget || isBlockedInCurrentChat) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit("deleteMessage", {
      chatId: selectedChat,
      messageId: deleteTarget._id,
    });
    setDeleteTarget(null);
    setActiveMessageMenuId(null);
  };

  // ── Navigate to profile ────────────────────────────────────────────────────
  const handleOpenProfile = () => {
    if (!profileTarget) return;
    setShowProfilePage(true);
  };

  const selectChatMobile = (chatId) => {
    // Reset messages so old chat's messages don't flash
    setChatMessages([]);
    setActiveMessageMenuId(null);
    setEditingMessage(null);
    setDeleteTarget(null);
    connectSocket();
    setSelectedChat(chatId);
    setIsSidebarOpen(false);
  };

  const handleTeacherClick = async (teacherId) => {
    try {
      // Find if we already have a direct chat with this teacher
      const existingChat = chats.find(
        (c) =>
          c.chatType === "direct" &&
          c.participants.some((p) => sameId(p._id, teacherId))
      );

      if (existingChat) {
        connectSocket();
        setSelectedChat(existingChat._id);
      } else {
        // Create a new direct chat
        const response = await getOrCreateDirectChat({ receiverId: teacherId }).unwrap();
        if (response.success && response.chat) {
          connectSocket();
          setSelectedChat(response.chat._id);
        }
      }
      setActiveMessageMenuId(null);
      setEditingMessage(null);
      setDeleteTarget(null);
      setIsSidebarOpen(false);
    } catch (error) {
      console.error("Failed to open chat with teacher:", error);
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  // Returns the display name for a sidebar chat entry
  const getChatLabel = (chat) => {
    if (chat.chatType === "direct") {
      return (
        chat.participants?.find((p) => p._id !== myUserId)?.name ??
        chat.name ??
        "Chat"
      );
    }
    return chat.groupName ?? chat.name ?? "Group";
  };

  const getInitial = (chat) => getChatLabel(chat)?.[0]?.toUpperCase() ?? "?";

  if (showProfilePage && profileTarget) {
    return (
      <ProfilePage
        teacher={profileTarget}
        sharedGroups={profileSharedGroups}
        onBack={() => setShowProfilePage(false)}
        onStartChat={() => setShowProfilePage(false)}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative font-outfit">
      {/* ── LEFT PANEL ───────────────────────────────────────────────────── */}
      <aside
        className={`
          ${isSidebarOpen ? "flex" : "hidden"}
          md:flex w-full md:w-80 flex-shrink-0 flex-col bg-surface border-r border-border
          z-20 absolute md:relative inset-0
        `}
      >
        {/* Back button */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={() => navigate("/teacher")}
            className="flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-600 transition-base"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>

        {/* Header + Search + Filters */}
        <div className="px-4 pb-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 mt-2">Academic Curator</h1>
            <div className="flex gap-1">
              <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-base">
                <MessageSquarePlus size={18} />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full md:hidden text-gray-500" onClick={() => setIsSidebarOpen(false)}>
                <ArrowLeft size={18} />
              </button>
            </div>
          </div>

          <div className="relative mt-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-sm outline-none focus:border-blue-500 transition-base"
              placeholder="Search chats..."
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pt-2 pb-1">
            {["All", "Unread", "Favorites"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-base ${activeFilter === tab
                  ? "bg-blue-800 text-white"
                  : "bg-transparent text-gray-500 hover:bg-gray-100"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto">
          {teachers.map((teacher, idx) => {
            // Check if we already have a direct chat with this teacher in filteredChats
            const hasChat = filteredChats.some(chat =>
              chat.chatType === "direct" &&
              chat.participants?.some(p => p._id === teacher._id)
            );

            // Only show in "Teachers" list if no active chat exists yet
            if (hasChat) return null;

            return (
              <div
                key={teacher._id || idx}
                onClick={() => handleTeacherClick(teacher._id)}
                className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-base"
              >
                <div className="w-10 h-10 bg-indigo-100/80 rounded-full flex items-center justify-center font-bold text-blue-900 flex-shrink-0">
                  {teacher.name?.[0] || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{teacher.name}</h3>
                  <p className="text-xs text-gray-500 truncate">
                    {teacher.role}
                  </p>
                </div>
              </div>
            );
          })}
          {filteredChats.map((chat, i) => (
            <div
              key={i}
              onClick={() => selectChatMobile(chat._id)}
              className={`flex items-center gap-3 p-4 cursor-pointer transition-base ${selectedChat === chat._id ? "bg-indigo-100/50" : "hover:bg-gray-50"
                }`}
            >
              <div className="w-10 h-10 bg-indigo-100/80 rounded-full flex items-center justify-center font-bold text-blue-900 flex-shrink-0">
                {getInitial(chat)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">{getChatLabel(chat)}</h3>
                <p className="text-xs text-gray-500 truncate">
                  {getLatestChatPreview(chat)}
                </p>
              </div>
              {chat.unread && (
                <span className="w-2 h-2 rounded-full bg-blue-800 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>

        <div className="p-3 bg-white flex items-center gap-3 border-t border-gray-100">
          <img className="w-10 h-10 rounded-full object-cover" src={currentUserAvatar} alt={currentUserName} />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold truncate text-gray-900">{currentUserName}</h4>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">
              {currentUserRole}
            </p>
          </div>
          <button className="text-gray-400 hover:text-gray-600 transition-base">
            <MoreVertical size={18} />
          </button>
        </div>
      </aside>

      {/* ── CENTER PANEL ── */}
      <main className={`flex-1 flex flex-col min-w-0 bg-gray-50/50 ${isSidebarOpen ? "hidden md:flex" : "flex"}`}>

        <header className="h-16 flex-shrink-0 flex items-center px-4 md:px-6 justify-between bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Mobile: show sidebar toggle */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 hover:bg-surface-alt rounded-full md:hidden text-text-muted transition-base"
            >
              <Menu size={20} />
            </button>

            <button
              onClick={handleOpenProfile}
              className="flex items-center gap-3 hover:opacity-80 transition-base text-left"
            >
              <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-blue-800 text-sm">
                {chatDisplayName?.[0] || "?"}
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm truncate text-gray-900">{chatDisplayName || "Select a chat"}</h2>
                <p className={`text-[10px] md:text-xs font-medium truncate flex items-center gap-1.5 ${
                  selectedChat && selectedDirectPartner
                    ? (selectedPartnerOnline ? "text-green-600" : "text-gray-500")
                    : "text-blue-600"
                }`}>
                  {selectedChat && selectedDirectPartner && (
                    <span
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        selectedPartnerOnline ? "bg-green-500" : "bg-gray-400"
                      }`}
                    />
                  )}
                  <span>
                    {selectedChat && selectedDirectPartner
                      ? (selectedPartnerOnline ? "Online" : "Offline")
                      : "Tap for profile"}
                  </span>
                </p>
              </div>
            </button>
          </div>

        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 no-scrollbar" ref={scrollRef}>
          {chatMessages?.map((msg, i) => {
            const isMe = msg.type === "sent" || 
                         sameId(msg.senderId, myUserId) || 
                         sameId(msg.sender, myUserId) || 
                         sameId(msg.sender?._id, myUserId);
            const isSeenByRecipient = isMe && currentChat?.chatType === "direct"
              ? isMessageSeenByOtherParticipant(msg, directChatPartnerId)
              : false;
            const messageText = getMessageText(msg);
            const timeStr = msg.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "";
            const messageAgeMs = getMessageAgeMs(msg);
            const canEdit = isMe && !msg.isDeleted && !msg.fileUrl && messageAgeMs <= EDIT_TIME_LIMIT_MS;
            const canDelete = isMe && !msg.isDeleted && messageAgeMs <= DELETE_TIME_LIMIT_MS;
            const currentMessageDate = msg.createdAt ? new Date(msg.createdAt) : null;
            const previousMessageDate = i > 0 && chatMessages[i - 1]?.createdAt
              ? new Date(chatMessages[i - 1].createdAt)
              : null;
            const shouldRenderDateSeparator =
              currentMessageDate &&
              (!previousMessageDate || !isSameDay(currentMessageDate, previousMessageDate));
            const dateLabel = getMessageDayLabel(currentMessageDate);

            return !isMe ? (
              <React.Fragment key={msg._id || i}>
                {shouldRenderDateSeparator && (
                  <div className="flex justify-center">
                    <span className="rounded-full bg-white px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500 border border-gray-200 shadow-sm">
                      {dateLabel}
                    </span>
                  </div>
                )}
                <div className="flex gap-2 max-w-[95%] md:max-w-[85%]">
                  <div className="flex flex-col items-start">
                    <div className="px-1 mb-1">
                      <span className="text-[10px] text-gray-400">
                        {timeStr}
                      </span>
                    </div>
                    <div className="bg-white text-gray-800 px-5 py-3 rounded-3xl rounded-tl-xl text-sm border border-gray-100 shadow-sm leading-relaxed">
                      {messageText}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            ) : (
              <React.Fragment key={msg._id || i}>
                {shouldRenderDateSeparator && (
                  <div className="flex justify-center">
                    <span className="rounded-full bg-white px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500 border border-gray-200 shadow-sm">
                      {dateLabel}
                    </span>
                  </div>
                )}
                <div key={msg._id || i} data-message-menu-root="true" className="flex flex-col items-end relative group">
                  <div className="flex flex-col items-end">
                    <div className="px-1 mb-1">
                      <span className="text-[10px] text-gray-400">
                        {timeStr}
                      </span>
                    </div>
                    <div className="relative bg-blue-800 text-white px-5 py-3 pr-10 rounded-3xl rounded-tr-xl max-w-[95%] md:max-w-[85%] text-sm leading-relaxed">
                      {messageText}
                      {canEdit || canDelete ? (
                        <button
                          type="button"
                          onClick={() => setActiveMessageMenuId((current) => current === msg._id ? null : msg._id)}
                          className="absolute right-2 top-2 rounded-full p-1 text-white/90 opacity-0 transition-opacity hover:bg-white/15 group-hover:opacity-100"
                        >
                          <MoreVertical size={14} />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-1 pr-1">
                    {isSeenByRecipient ? (
                      <CheckCheck size={14} className="text-blue-300" />
                    ) : (
                      <Check size={14} className="text-blue-300/80" />
                    )}
                  </div>
                  {activeMessageMenuId === msg._id && (canEdit || canDelete) && (
                    <div className="absolute right-0 top-12 z-30 w-40 rounded-2xl bg-white shadow-xl border border-gray-100 py-1">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMessage(msg);
                            setEditInput(messageText);
                            setActiveMessageMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Pencil size={14} className="text-blue-500" />
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTarget(msg);
                            setActiveMessageMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <footer className="p-3 md:p-4 flex items-center gap-2 md:gap-3 bg-white border-t border-gray-100">
          {isBlockedInCurrentChat ? (
            <div className="w-full flex-1 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 font-bold">
                  !
                </div>
                <div>
                  <h3 className="text-base font-bold text-red-700">You are blocked</h3>
                  <p className="mt-1 text-sm text-red-600">
                    You can not do future conversation with this user.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
                className="flex-1 bg-gray-50 border border-gray-100 rounded-full px-5 py-2.5 text-sm outline-none focus:border-blue-500 transition-base text-gray-900"
                placeholder="Type a message..."
              />
              <button 
                onClick={handleSend} 
                className="bg-blue-800 hover:bg-blue-700 text-white w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-base active:scale-95"
              >
                <Send size={16} className="-ml-0.5" />
              </button>
            </>
          )}
        </footer>
      </main>

      {editingMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Edit Message</h3>
              <button
                type="button"
                onClick={() => {
                  setEditingMessage(null);
                  setEditInput("");
                }}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X size={18} />
              </button>
            </div>
            <textarea
              value={editInput}
              onChange={(e) => setEditInput(e.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingMessage(null);
                  setEditInput("");
                }}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEditSubmit}
                disabled={!editInput.trim()}
                className="px-4 py-2 rounded-xl bg-blue-800 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900">Delete Message?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Ye message delete ho jayega. Is action ko undo nahi kiya ja sakta.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentChatApp;
