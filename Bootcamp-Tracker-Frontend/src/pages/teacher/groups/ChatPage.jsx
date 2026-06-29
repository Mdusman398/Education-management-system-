import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  Search,
  MoreVertical,
  Image as ImageIcon,
  FileText,
  Download,
  CheckCheck,
  Paperclip,
  Smile,
  Send
} from "lucide-react";
import ViewGroupSetting from "./ViewGroupSetting";
import { useGetChatMessagesQuery } from "../../../features/chat/chatApi";
import { connectSocket, getSocket, disconnectSocket } from "../../../features/chat/socket";
import { selectCurrentUser } from "../../../features/auth/authSelectors";

const ChatPage = ({ group, onBack }) => {
  const currentUser = useSelector(selectCurrentUser);
  const currentUserId = currentUser?._id?.toString();
  const chatId = group.id || group._id;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typers, setTypers] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);

  const { data: msgData } = useGetChatMessagesQuery(
    { chatId, page: 1 },
    { skip: !chatId }
  );

  useEffect(() => {
    if (msgData) {
      const list = msgData.messages || msgData.data?.messages || msgData.data || [];
      setMessages(list);
    }
  }, [msgData]);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    socket.emit("joinChat", chatId);

    socket.on("newMessage", ({ chatId: cid, message }) => {
      if (cid === chatId) {
        setMessages((prev) => prev.some((m) => m._id === message._id) ? prev : [...prev, message]);
      }
    });

    socket.on("userTyping", ({ chatId: cid, userId, name }) => {
      if (cid === chatId && userId !== currentUserId) {
        setTypers((p) => ({ ...p, [userId]: name }));
        setIsTyping(true);
      }
    });

    socket.on("userStopTyping", ({ chatId: cid, userId }) => {
      if (cid === chatId) {
        setTypers((p) => {
          const newState = { ...p };
          delete newState[userId];
          if (Object.keys(newState).length === 0) setIsTyping(false);
          return newState;
        });
      }
    });

    return () => {
      socket.off("newMessage");
      socket.off("userTyping");
      socket.off("userStopTyping");
      disconnectSocket();
    };
  }, [chatId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    const s = getSocket();
    if (s) {
      s.emit("sendMessage", { chatId, content: text });
      s.emit("stopTyping", { chatId });
      isTypingRef.current = false;
      clearTimeout(typingTimerRef.current);
    }
    setInput("");
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const s = getSocket();
    if (!s) return;
    if (!isTypingRef.current) {
      s.emit("typing", { chatId });
      isTypingRef.current = true;
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      s.emit("stopTyping", { chatId });
      isTypingRef.current = false;
    }, 1500);
  };

  if (showSettings) {
    return <ViewGroupSetting group={group} onBack={() => setShowSettings(false)} />;
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-background overflow-hidden font-outfit">

      {/* Header */}
      <header className="bg-surface pt-12 border-b border-border z-30 shadow-sm flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-surface-alt transition-base text-text-muted">
              <ChevronLeft size={24} />
            </button>
            <div
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-3 cursor-pointer group hover:opacity-80 transition-base"
            >
              <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center font-bold text-white text-base flex-shrink-0 group-hover:shadow-premium transition-base">
                {group.initials}
              </div>
              <div>
                <h1 className="font-bold text-text-main text-base leading-tight group-hover:text-primary transition-base">
                  {group.name}
                </h1>
                <p className="text-xs text-text-muted">
                  {group.students} students ·{" "}
                  <span className="font-medium text-info">
                    {group.online} online
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 text-text-light hover:bg-surface-alt rounded-full transition-base"><Search size={20} /></button>
            <button onClick={() => setShowSettings(true)} className="p-2 text-text-light hover:bg-surface-alt rounded-full transition-base"><MoreVertical size={20} /></button>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto no-scrollbar bg-background">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-5">
          <div className="flex items-center gap-4 py-2">
            <div className="h-px flex-1 bg-border"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-light">Today</span>
            <div className="h-px flex-1 bg-border"></div>
          </div>

          {messages.map((msg, idx) => {
            const senderId = msg.sender?._id?.toString() || msg.sender?.toString();
            const isMine = senderId === currentUserId;
            const senderName = msg.sender?.name || (isMine ? "Me" : "Unknown");
            const initials = (senderName[0] || "?").toUpperCase();
            const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            if (!isMine) {
              return (
                <div key={msg._id || idx} className="flex items-end gap-3 max-w-2xl">
                  <div className="w-8 h-8 rounded-full bg-primary-muted flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-primary border-2 border-surface shadow-sm">
                    {initials}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold px-1 text-primary">{senderName}</span>
                    <div className="bg-surface px-4 py-3 rounded-2xl rounded-bl-none shadow-card border border-border-soft">
                      <p className="text-sm text-text-main leading-relaxed">{msg.content}</p>
                    </div>
                    <span className="text-[10px] text-text-light px-1">{time}</span>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg._id || idx} className="flex flex-col items-end gap-1 ml-auto max-w-2xl">
                <div className="px-4 py-3 rounded-2xl rounded-br-none shadow-premium bg-primary">
                  <p className="text-sm text-white leading-relaxed">{msg.content}</p>
                </div>
                <div className="flex items-center gap-1.5 px-1">
                  <span className="text-[10px] text-text-light">{time}</span>
                  <span className="text-info"><CheckCheck size={14} /></span>
                </div>
              </div>
            );
          })}

          {isTyping && Object.entries(typers).map(([uid, name]) => (
            <div key={uid} className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary-muted flex items-center justify-center text-[8px] font-bold text-primary">
                {(name?.[0] || "?").toUpperCase()}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-text-muted font-medium">
                {name} is typing
                <span className="flex gap-0.5">
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full animate-bounce bg-info"
                      style={{ animationDelay: `${delay}s` }}
                    />
                  ))}
                </span>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border z-40 flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-2">
          <div className="flex items-center flex-shrink-0">
            <button className="p-2 rounded-full hover:bg-surface-alt transition-base text-text-muted"><Paperclip size={20} /></button>
            <button className="p-2 rounded-full hover:bg-surface-alt transition-base text-text-muted"><ImageIcon size={20} /></button>
            <button className="p-2 rounded-full hover:bg-surface-alt transition-base text-text-muted"><Smile size={20} /></button>
          </div>
          <div className="flex-grow min-w-0">
            <input
              className="w-full bg-surface-alt border border-border-soft rounded-xl px-4 py-3 text-sm outline-none focus:border-primary/30 transition-base placeholder-text-light text-text-main"
              placeholder="Type a message..."
              value={input}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
          </div>
          <button
            onClick={sendMessage}
            className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center text-white shadow-premium hover:bg-primary-soft active:scale-95 transition-base flex-shrink-0"
          >
            <Send size={20} />
          </button>
        </div>
      </footer>
    </div>
  );
}

export default ChatPage;