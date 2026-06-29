
import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  Send,
  CheckCheck,
  Lock,
} from "lucide-react";
import ProfilePage from "./ProfilePage";
import {
  useGetOrCreateDirectChatMutation,
  useGetChatMessagesQuery,
  useSendMessageMutation,
} from "../../../features/chat/chatApi";
import { connectSocket, getSocket } from "../../../features/chat/socket";
import { skipToken } from "@reduxjs/toolkit/query";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../../../features/auth/authSelectors";


const PrivateChatPage = ({ onBack, teacher, sharedGroups = [] }) => {
  const [message, setMessage] = useState("");
  const [showTeacherProfile, setShowTeacherProfile] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const scrollRef = useRef(null);

  const currentUser = useSelector(selectCurrentUser);
  const myUserId = currentUser?._id || currentUser?.id;

  // 1. Get or create DM chat with teacher
  const [getOrCreateDirectChat] = useGetOrCreateDirectChatMutation();
  const [sendMessage] = useSendMessageMutation();

  useEffect(() => {
    async function fetchChat() {
      if (!teacher?._id) return;
      try {
        const result = await getOrCreateDirectChat({ receiverId: teacher._id }).unwrap();
        if (result.success && result.chat?._id) {
          connectSocket();
          setChatId(result.chat._id);
        }
      } catch (err) {
        console.error("fetchChat error:", err);
      }
    }
    fetchChat();
  }, [teacher, getOrCreateDirectChat]);

  // 2. Fetch messages for this chat
  const { data: messagesData } = useGetChatMessagesQuery(
    chatId ? { chatId } : skipToken
  );
  useEffect(() => {
    const msgs = messagesData?.messages ?? messagesData ?? [];
    if (Array.isArray(msgs)) {
      setChatMessages(msgs);
    }
  }, [messagesData]);

  // 3. Socket connection and listeners
  useEffect(() => {
    if (!chatId) return;
    const socket = connectSocket();
    setSocketConnected(true);
    socket.emit("joinChat", chatId);
    
    const handleNewMessage = ({ chatId: incomingId, message: msgObj }) => {
      if (incomingId === chatId) {
        setChatMessages((prev) => {
          // Deduplicate by _id
          if (prev.some((m) => m._id === msgObj._id)) return prev;
          return [...prev, msgObj];
        });
      }
    };

    socket.on("newMessage", handleNewMessage);
    
    return () => {
      socket.emit("leaveChat", chatId);
      socket.off("newMessage", handleNewMessage);
    };
  }, [chatId]);


  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // 4. Send message via socket
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !chatId) return;

    const messageContent = message.trim();
    setMessage(""); // Clear immediately for UX

    try {
      // WebSocket for real-time. Server will save to DB and broadcast.
      const socket = getSocket();
      if (socket) {
        socket.emit("sendMessage", { chatId, content: messageContent });
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const teacherFirstName = teacher?.name?.split(" ").pop() || "Teacher";

  // Jab header mein teacher click kare → TeacherProfilePage
  if (showTeacherProfile) {
    return (
      <ProfilePage
        teacher={teacher}
        sharedGroups={sharedGroups}
        onBack={() => setShowTeacherProfile(false)}
        // "Send Message" dobara PrivateChatPage par wapis lata hai
        onStartChat={() => setShowTeacherProfile(false)}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#f1f5f9] font-outfit">
      {/* Header */}
      <header className="bg-white border-b border-border px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-surface-alt rounded-full transition-base text-text-muted"
          >
            <ChevronLeft size={24} />
          </button>

          {/* Teacher info — click karo to profile khule */}
          <div
            onClick={() => setShowTeacherProfile(true)}
            className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 px-2 rounded-xl transition-all"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center text-[13px] font-bold text-primary">
                {teacher?.initials || "EV"}
              </div>
              {/* Online dot */}
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-text-main">
                  {teacher?.name || "Prof. Elena Vance"}
                </h2>
                {/* Private badge */}
                <span className="flex items-center gap-1 text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full font-bold">
                  <Lock size={8} />
                  Private
                </span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-text-light">
                {teacher?.role || "Primary Instructor"}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-smooth"
      >
        {/* Date divider */}
        <div className="flex items-center gap-4 justify-center">
          <div className="h-px w-12 bg-border" />
          <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">
            Today
          </span>
          <div className="h-px w-12 bg-border" />
        </div>

        {/* Private notice pill */}
        <div className="flex justify-center">
          <span className="flex items-center gap-1.5 text-[10px] bg-surface-alt border border-border text-text-muted px-4 py-1.5 rounded-full font-medium">
            <Lock size={10} />
            This is a private conversation with {teacherFirstName}
          </span>
        </div>

        {chatMessages.map((msg, i) => {
          const isMe = msg.sender?._id === myUserId;
          return (
            <div
              key={msg._id || i}
              className={`flex ${
                isMe ? "justify-end" : "justify-start"
              } animate-in fade-in slide-in-from-bottom-2`}
            >
              <div
                className={`flex gap-3 max-w-[80%] ${
                  isMe ? "flex-row-reverse" : ""
                }`}
              >
                {!isMe && (
                  <div
                    onClick={() => setShowTeacherProfile(true)}
                    className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[11px] font-bold text-primary flex-shrink-0 mt-1 cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all"
                  >
                    {msg.sender?.name?.[0]?.toUpperCase() || "T"}
                  </div>
                )}
                <div
                  className={`space-y-1 flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-[11px] font-bold text-text-main">
                      {isMe ? "Me" : msg.sender?.name}
                    </span>
                    <span className="text-[10px] text-text-light">
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                    </span>
                  </div>
                  <div
                    className={`px-4 py-3 rounded-2xl shadow-sm border ${
                      isMe
                        ? "bg-primary text-white border-primary rounded-tr-none"
                        : "bg-white text-text-main border-border-soft rounded-tl-none"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                  {isMe && (
                    <div className="text-info mt-1">
                      <CheckCheck size={14} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </main>

      {/* Input */}
      <footer className="p-6">
        <form
          onSubmit={handleSendMessage}
          className="max-w-5xl mx-auto flex items-center gap-3"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message ${teacherFirstName}...`}
              className="w-full bg-white border border-border shadow-card rounded-2xl px-6 py-4 outline-none focus:border-primary transition-base"
            />
            <button
              type="submit"
              disabled={!message.trim() || !chatId}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white p-2.5 rounded-xl hover:bg-primary-soft shadow-premium transition-base active:scale-95 disabled:opacity-50"
            >
              <Send size={20} className="rotate-[-45deg] translate-x-0.5 -translate-y-0.5" />
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
};

export default PrivateChatPage;
