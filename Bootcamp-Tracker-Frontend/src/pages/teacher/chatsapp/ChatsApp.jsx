import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Search, MoreVertical, MessageSquarePlus, Send,
  ArrowLeft, Menu, Check, CheckCheck, Edit2, Trash2, Info, X,
} from "lucide-react";
import { useGetMyChatsQuery, useGetChatMessagesQuery, chatApi } from "../../../features/chat/chatApi";
import { connectSocket, getSocket, disconnectSocket } from "../../../features/chat/socket";
import { selectCurrentUser } from "../../../features/auth/authSelectors";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(d) {
  if (!d) return "";
  return new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function getChatName(chat, uid) {
  if (chat.chatType === "group") return chat.groupName || "Group Chat";
  const o = chat.participants?.find((p) => (p._id?.toString() || p?.toString()) !== uid);
  return o?.name || "Unknown";
}
function getChatAvatar(chat, uid) {
  if (chat.chatType === "group") return (chat.groupName?.[0] || "G").toUpperCase();
  const o = chat.participants?.find((p) => (p._id?.toString() || p?.toString()) !== uid);
  return (o?.name?.[0] || "?").toUpperCase();
}
function getOtherUser(chat, uid) {
  if (chat.chatType === "group") return null;
  return chat.participants?.find((p) => (p._id?.toString() || p?.toString()) !== uid) || null;
}
const EDIT_LIMIT_MS = 2 * 60 * 1000;
function canEdit(createdAt) {
  return Date.now() - new Date(createdAt).getTime() < EDIT_LIMIT_MS;
}

// ─── Component ────────────────────────────────────────────────────────────────
const ChatApp = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const currentUserId = currentUser?._id?.toString();

  // UI state
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState([]);
  const [typers, setTypers] = useState({});
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredMsgId, setHoveredMsgId] = useState(null);
  const [openMenuMsgId, setOpenMenuMsgId] = useState(null);
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [infoModal, setInfoModal] = useState(null);

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const selectedChatIdRef = useRef(null);

  // Keep ref in sync to avoid stale socket closures
  useEffect(() => { selectedChatIdRef.current = selectedChatId; }, [selectedChatId]);

  // API
  const { data: chatsData, isLoading: chatsLoading } = useGetMyChatsQuery();
  const chats = chatsData?.chats || chatsData?.data || chatsData || [];

  const { data: msgData } = useGetChatMessagesQuery(
    { chatId: selectedChatId, page: 1 },
    { skip: !selectedChatId }
  );
  useEffect(() => {
    if (msgData) {
      const list = msgData.messages || msgData.data?.messages || msgData.data || [];
      setMessages(list);
    }
  }, [msgData]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Socket — mounted ONCE, uses ref for selectedChatId
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const onNew = ({ chatId, message }) => {
      let isNewChat = false;
      if (chatId === selectedChatIdRef.current) {
        setMessages((p) => p.some((m) => m._id === message._id) ? p : [...p, message]);
      }

      dispatch(
        chatApi.util.updateQueryData("getMyChats", undefined, (draft) => {
          let chatsList = Array.isArray(draft) ? draft : (draft.chats || draft.data || []);
          const chatIndex = chatsList.findIndex((c) => (c._id || c.id) === chatId);

          if (chatIndex !== -1) {
            const chat = chatsList[chatIndex];
            chat.lastMessage = message;
            chat.updatedAt = message.createdAt || new Date().toISOString();
            if (chatId !== selectedChatIdRef.current) {
              chat.unreadCount = (chat.unreadCount || 0) + 1;
            }
            // Move updated chat to top
            chatsList.splice(chatIndex, 1);
            chatsList.unshift(chat);
          } else {
            isNewChat = true;
          }
        })
      );
      if (isNewChat) dispatch(chatApi.util.invalidateTags(["Chat"]));
    };

    const onSent = ({ chatId, message }) => {
      let isNewChat = false;
      if (chatId === selectedChatIdRef.current) {
        setMessages((p) => p.some((m) => m._id === message._id) ? p : [...p, message]);
      }

      dispatch(
        chatApi.util.updateQueryData("getMyChats", undefined, (draft) => {
          let chatsList = Array.isArray(draft) ? draft : (draft.chats || draft.data || []);
          const chatIndex = chatsList.findIndex((c) => (c._id || c.id) === chatId);

          if (chatIndex !== -1) {
            const chat = chatsList[chatIndex];
            chat.lastMessage = message;
            chat.updatedAt = message.createdAt || new Date().toISOString();
            // Move updated chat to top
            chatsList.splice(chatIndex, 1);
            chatsList.unshift(chat);
          } else {
            isNewChat = true;
          }
        })
      );
      if (isNewChat) dispatch(chatApi.util.invalidateTags(["Chat"]));
    };
    const onEdited = ({ chatId, messageId, content, editedAt }) => {
      if (chatId !== selectedChatIdRef.current) return;
      setMessages((p) => p.map((m) => m._id === messageId ? { ...m, content, isEdited: true, editedAt } : m));
    };
    const onDeleted = ({ chatId, messageId }) => {
      if (chatId !== selectedChatIdRef.current) return;
      setMessages((p) => p.map((m) => m._id === messageId ? { ...m, isDeleted: true, content: "This message was deleted" } : m));
    };
    const onTyping = ({ chatId, userId, name }) => setTypers((p) => ({ ...p, [chatId]: { userId, name } }));
    const onStopTyping = ({ chatId }) => setTypers((p) => { const c = { ...p }; delete c[chatId]; return c; });
    const onRead = ({ chatId, userId }) => {
      if (chatId !== selectedChatIdRef.current) return;
      setMessages((p) => p.map((m) => {
        const already = m.readBy?.some((r) => (r._id?.toString() || r?.toString()) === userId);
        return already ? m : { ...m, readBy: [...(m.readBy || []), { _id: userId }] };
      }));
    };
    const onOnline = ({ userId }) => setOnlineUsers((p) => new Set([...p, userId]));
    const onOffline = ({ userId }) => setOnlineUsers((p) => { const n = new Set(p); n.delete(userId); return n; });

    socket.on("newMessage", onNew);
    socket.on("messageSent", onSent);
    socket.on("messageEdited", onEdited);
    socket.on("messageDeleted", onDeleted);
    socket.on("userTyping", onTyping);
    socket.on("userStopTyping", onStopTyping);
    socket.on("messageRead", onRead);
    socket.on("userOnline", onOnline);
    socket.on("userOffline", onOffline);

    return () => {
      socket.off("newMessage", onNew); socket.off("messageSent", onSent);
      socket.off("messageEdited", onEdited); socket.off("messageDeleted", onDeleted);
      socket.off("userTyping", onTyping); socket.off("userStopTyping", onStopTyping);
      socket.off("messageRead", onRead); socket.off("userOnline", onOnline);
      socket.off("userOffline", onOffline);
      disconnectSocket();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Select chat
  const handleSelectChat = useCallback((chatId) => {
    setSelectedChatId(chatId);
    setMessages([]);
    setOpenMenuMsgId(null);
    setEditingMsgId(null);
    setIsSidebarOpen(false);
    const s = getSocket();
    if (!s) return;
    s.emit("joinChat", chatId);
    s.emit("markRead", { chatId });
  }, []);

  // Send
  const handleSend = () => {
    if (!input.trim() || !selectedChatId) return;
    const s = getSocket(); if (!s) return;
    s.emit("sendMessage", { chatId: selectedChatId, content: input.trim() });
    s.emit("stopTyping", { chatId: selectedChatId });
    isTypingRef.current = false;
    clearTimeout(typingTimerRef.current);
    setInput("");
  };

  // Typing
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!selectedChatId) return;
    const s = getSocket(); if (!s) return;
    if (!isTypingRef.current) { s.emit("typing", { chatId: selectedChatId }); isTypingRef.current = true; }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      s.emit("stopTyping", { chatId: selectedChatId });
      isTypingRef.current = false;
    }, 1500);
  };

  // Edit
  const handleStartEdit = (msg) => { setEditingMsgId(msg._id); setEditContent(msg.content); setOpenMenuMsgId(null); };
  const handleSubmitEdit = (msgId) => {
    if (!editContent.trim() || !selectedChatId) return;
    const s = getSocket(); if (!s) return;
    s.emit("editMessage", { chatId: selectedChatId, messageId: msgId, newContent: editContent.trim() });
    setEditingMsgId(null); setEditContent("");
  };

  // Delete
  const handleDelete = (msgId) => {
    if (!selectedChatId) return;
    const s = getSocket(); if (!s) return;
    s.emit("deleteMessage", { chatId: selectedChatId, messageId: msgId });
    setOpenMenuMsgId(null);
  };

  // Derived
  const filteredChats = chats.filter((chat) => {
    if (chat.chatType !== "direct") return false;
    const name = getChatName(chat, currentUserId).toLowerCase();
    if (searchQuery && !name.includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const selectedChat = chats.find((c) => (c._id || c.id) === selectedChatId);
  const selectedChatName = selectedChat ? getChatName(selectedChat, currentUserId) : "";
  const selectedChatAvatar = selectedChat ? getChatAvatar(selectedChat, currentUserId) : "";
  const otherUser = selectedChat ? getOtherUser(selectedChat, currentUserId) : null;
  const otherUserId = otherUser?._id?.toString() || otherUser?.toString();
  const isOtherOnline = otherUserId ? onlineUsers.has(otherUserId) : false;
  const typingInfo = selectedChatId ? typers[selectedChatId] : null;

  function isReadByOther(msg) {
    if (!otherUserId) return false;
    return msg.readBy?.some((r) => (r._id?.toString() || r?.toString()) === otherUserId);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      className="flex h-screen w-full bg-background overflow-hidden relative font-outfit"
      onClick={() => setOpenMenuMsgId(null)}
    >
      {/* ── LEFT PANEL ── */}
      <aside className={`
        ${isSidebarOpen ? "flex" : "hidden"}
        md:flex w-full md:w-80 flex-shrink-0 flex-col bg-surface border-r border-border z-20 absolute md:relative inset-0
      `}>
        <div className="px-4 pt-4 pb-2">
          <button onClick={() => navigate("/teacher")} className="flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-600 transition-base">
            <ArrowLeft size={18} /><span>Back to Dashboard</span>
          </button>
        </div>

        <div className="px-4 pb-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 mt-2">Chats</h1>
            <button className="p-2 hover:bg-gray-100 rounded-full md:hidden text-gray-500" onClick={() => setIsSidebarOpen(false)}>
              <ArrowLeft size={18} />
            </button>
          </div>

          <div className="relative mt-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-sm outline-none focus:border-blue-500 transition-base"
              placeholder="Search chats..." />
          </div>

          <div className="flex items-center justify-between pt-2 pb-1">
            <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">Direct Messages</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chatsLoading ? (
            <div className="flex items-center justify-center h-32 text-sm text-gray-400">Loading chats…</div>
          ) : filteredChats.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-gray-400">No chats found</div>
          ) : filteredChats.map((chat) => {
            const chatId = chat._id || chat.id;
            const othId = getOtherUser(chat, currentUserId)?._id?.toString();
            const isOn = othId ? onlineUsers.has(othId) : false;
            return (
              <div key={chatId} onClick={() => handleSelectChat(chatId)}
                className={`flex items-center gap-3 p-4 cursor-pointer transition-base ${selectedChatId === chatId ? "bg-indigo-100/50" : "hover:bg-gray-50"
                  }`}>
                <div className="relative w-10 h-10 flex-shrink-0">
                  <div className="w-10 h-10 bg-indigo-100/80 rounded-full flex items-center justify-center font-bold text-blue-900">
                    {getChatAvatar(chat, currentUserId)}
                  </div>
                  {isOn && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900">{getChatName(chat, currentUserId)}</h3>
                  <p className="text-xs text-gray-500 truncate">{chat.lastMessage?.content || ""}</p>
                </div>
                {(chat.unreadCount || 0) > 0 && <span className="w-2 h-2 rounded-full bg-blue-800 flex-shrink-0" />}
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-white flex items-center gap-3 border-t border-gray-100">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-blue-900">
            {currentUser?.name?.[0] || "T"}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold truncate text-gray-900">{currentUser?.name || "Teacher"}</h4>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Teacher</p>
          </div>
        </div>
      </aside>

      {/* ── CENTER PANEL ── */}
      <main className={`flex-1 flex flex-col min-w-0 bg-gray-50/50 ${isSidebarOpen ? "hidden md:flex" : "flex"}`}>
        {/* Header */}
        <header className="h-16 flex-shrink-0 flex items-center px-4 md:px-6 bg-white border-b border-gray-100 shadow-sm">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full md:hidden text-gray-500 transition-base mr-2">
            <Menu size={20} />
          </button>
          {selectedChat ? (
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9">
                <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-blue-800 text-sm">
                  {selectedChatAvatar}
                </div>
                {selectedChat.chatType === "direct" && isOtherOnline && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-sm text-gray-900">{selectedChatName}</h2>
                <p className={`text-xs font-medium ${selectedChat.chatType === "direct"
                  ? (isOtherOnline ? "text-green-500" : "text-gray-400")
                  : "text-blue-600"
                  }`}>
                  {selectedChat.chatType === "direct"
                    ? (isOtherOnline ? "Online" : "Offline")
                    : `${selectedChat.participants?.length || 0} members`}
                </p>
              </div>
            </div>
          ) : (
            <span className="text-sm text-gray-400">Select a conversation</span>
          )}
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 no-scrollbar">
          {!selectedChat ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
              <MessageSquarePlus size={40} className="opacity-30" />
              <p className="text-sm">Select a conversation to start chatting</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-gray-400">No messages yet. Say hello!</div>
          ) : messages.map((msg, i) => {
            const senderId = msg.sender?._id?.toString?.() || msg.sender?.toString?.();
            const isMine = senderId === currentUserId;
            const isEditing = editingMsgId === msg._id;
            const isMenuOpen = openMenuMsgId === msg._id;
            const canEditMsg = isMine && !msg.isDeleted && !msg.fileUrl && canEdit(msg.createdAt);
            const readByOther = selectedChat.chatType === "direct" && isMine && isReadByOther(msg);

            return (
              <div key={msg._id || i} className={`flex ${isMine ? "justify-end" : "justify-start"} mb-1`}
                onMouseEnter={() => isMine && !msg.isDeleted && setHoveredMsgId(msg._id)}
                onMouseLeave={() => setHoveredMsgId(null)}>

                {/* Avatar – received only */}
                {!isMine && (
                  <div className="w-7 h-7 bg-indigo-100 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-blue-900 mt-1 mr-2">
                    {(msg.sender?.name?.[0] || "?").toUpperCase()}
                  </div>
                )}

                {/* Bubble + 3-dot */}
                <div className={`flex items-end gap-1.5 max-w-[75%] ${isMine ? "flex-row-reverse" : "flex-row"}`}>
                  {/* 3-dot menu (own messages) */}
                  {isMine && !msg.isDeleted && (
                    <div className="relative self-center flex-shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); setOpenMenuMsgId(isMenuOpen ? null : msg._id); }}
                        className={`p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all ${hoveredMsgId === msg._id || isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                          }`}>
                        <MoreVertical size={15} />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute bottom-full right-0 mb-1 bg-white rounded-xl shadow-lg border border-gray-100 py-1 w-36 z-50"
                          onClick={(e) => e.stopPropagation()}>
                          {canEditMsg && (
                            <button onClick={() => handleStartEdit(msg)}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Edit2 size={14} /> Edit
                            </button>
                          )}
                          <button onClick={() => handleDelete(msg._id)}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                            <Trash2 size={14} /> Delete
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setInfoModal(msg); setOpenMenuMsgId(null); }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Info size={14} /> Info
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message bubble */}
                  <div>
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input autoFocus value={editContent} onChange={(e) => setEditContent(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSubmitEdit(msg._id);
                            if (e.key === "Escape") { setEditingMsgId(null); setEditContent(""); }
                          }}
                          className="bg-white border border-blue-400 rounded-full px-4 py-2 text-sm outline-none text-gray-900 min-w-[180px]" />
                        <button onClick={() => handleSubmitEdit(msg._id)} className="bg-blue-800 text-white p-1.5 rounded-full hover:bg-blue-700"><Check size={14} /></button>
                        <button onClick={() => { setEditingMsgId(null); setEditContent(""); }} className="bg-gray-200 text-gray-600 p-1.5 rounded-full hover:bg-gray-300"><X size={14} /></button>
                      </div>
                    ) : isMine ? (
                      <div className={`px-4 py-2.5 rounded-3xl rounded-tr-sm text-sm leading-relaxed ${msg.isDeleted ? "bg-gray-200 text-gray-400 italic" : "bg-blue-800 text-white"
                        }`}>
                        {msg.isDeleted ? "This message was deleted" : msg.content}
                      </div>
                    ) : (
                      <div className={`px-4 py-2.5 rounded-3xl rounded-tl-sm text-sm leading-relaxed border border-gray-100 shadow-sm ${msg.isDeleted ? "bg-gray-100 text-gray-400 italic" : "bg-white text-gray-800"
                        }`}>
                        {msg.isDeleted ? "This message was deleted" : msg.content}
                      </div>
                    )}

                    {/* Time + read receipt */}
                    <div className={`flex items-center gap-1 mt-0.5 ${isMine ? "justify-end" : "justify-start"}`}>
                      <span className="text-[10px] text-gray-400">{formatTime(msg.createdAt)}</span>
                      {msg.isEdited && !msg.isDeleted && <span className="text-[10px] text-gray-400 italic">· edited</span>}
                      {isMine && selectedChat.chatType === "direct" && !msg.isDeleted && (
                        readByOther
                          ? <CheckCheck size={13} className="text-blue-500" />
                          : <Check size={13} className="text-gray-400" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {typingInfo && (
            <div className="pl-2">
              <div className="inline-block bg-white text-gray-500 px-4 py-2 rounded-full border border-gray-100 shadow-sm text-xs italic">
                {typingInfo.name} is typing…
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <footer className="p-3 md:p-4 flex items-center gap-2 bg-white border-t border-gray-100">
          <input value={input} onChange={handleInputChange}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            disabled={!selectedChat}
            className="flex-1 bg-gray-50 border border-gray-100 rounded-full px-5 py-2.5 text-sm outline-none focus:border-blue-500 transition-base text-gray-900 disabled:opacity-50"
            placeholder={selectedChat ? "Type a message…" : "Select a chat first"} />
          <button onClick={handleSend} disabled={!selectedChat || !input.trim()}
            className="bg-blue-800 hover:bg-blue-700 disabled:opacity-40 text-white w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-base active:scale-95">
            <Send size={16} />
          </button>
        </footer>
      </main>

      {/* ── Info Modal ── */}
      {infoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setInfoModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 w-80 max-h-[70vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-sm">Message Info</h3>
              <button onClick={() => setInfoModal(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>

            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-1">Message</p>
              <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2">
                {infoModal.isDeleted ? <em className="text-gray-400">Deleted</em> : infoModal.content}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-2">Read by</p>
              {(infoModal.readBy || []).filter((r) => {
                const uid = r._id?.toString() || r?.toString();
                return uid !== currentUserId;
              }).length === 0 ? (
                <p className="text-sm text-gray-400">No one has read this yet</p>
              ) : (
                <ul className="space-y-2">
                  {(infoModal.readBy || []).map((r, i) => {
                    const uid = r._id?.toString() || r?.toString();
                    if (uid === currentUserId) return null;
                    const p = selectedChat?.participants?.find((x) => (x._id?.toString() || x?.toString()) === uid);
                    const name = p?.name || uid;
                    return (
                      <li key={i} className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-900">
                          {name[0]?.toUpperCase()}
                        </div>
                        <span className="text-sm text-gray-700 flex-1">{name}</span>
                        <CheckCheck size={14} className="text-blue-500" />
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatApp;