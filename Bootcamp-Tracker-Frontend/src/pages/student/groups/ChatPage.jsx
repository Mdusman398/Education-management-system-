import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  Search,
  MessageSquarePlus,
  Send,
  Check,
  CheckCheck,
} from "lucide-react";
import { skipToken } from "@reduxjs/toolkit/query"; // ← was missing
import {
  useGetMyChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
} from "../../../features/chat/chatApi";
import { connectSocket, getSocket } from "../../../features/chat/socket";
import GroupInfoPage from "./GroupInfoPage";

// Format a message timestamp for display
function formatTime(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function isSameDay(dateA, dateB) {
  if (!(dateA instanceof Date) || !(dateB instanceof Date)) return false;
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function getMessageDayLabel(date) {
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
}

const ChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const myUserId = useSelector((state) => state.auth?.user?._id || state.auth?.user?.id || state.auth?._id);

  // Data passed from MyGroups page (optional — user might land here directly)
  const { selectedGroup } = location.state || {};

  const [message, setMessage] = useState("");
  const [selectedChatId, setSelectedChatId] = useState(
    selectedGroup?._id || null
  );
  const [chatMessages, setChatMessages] = useState([]);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const scrollRef = useRef(null);

  const [sendMessageTrigger] = useSendMessageMutation();

  useEffect(() => {
    if (selectedGroup?._id) {
      setSelectedChatId(selectedGroup._id);
    }
  }, [selectedGroup?._id]);

  // ── API calls ──────────────────────────────────────────────────────────────
  const { data: myChatsData } = useGetMyChatsQuery();

  // Backend returns { success, chats } — normalise to array
  const allChats = myChatsData?.chats ?? myChatsData ?? [];
  const sidebarChats = Array.isArray(allChats)
    ? allChats.filter((chat) => chat.chatType === "group")
    : [];

  const { data: messagesData, refetch: refetchMessages } = useGetChatMessagesQuery(
    selectedChatId ? { chatId: selectedChatId } : skipToken
  );

  // ── Derived: current chat info ─────────────────────────────────────────────
  const currentChat = allChats.find((c) => c._id === selectedChatId);
  const currentChatName =
    currentChat?.groupName ?? currentChat?.chatName ?? currentChat?.name ?? selectedGroup?.name ?? "Select a Group";
  const totalParticipants = currentChat?.participants?.length || 0;

  // ── Sync messages from REST ────────────────────────────────────────────────
  useEffect(() => {
    // Manually refetch when chatId changes to ensure fresh data from chatRouter.get("/:chatId/messages")
    if (selectedChatId) {
      refetchMessages();
    }
  }, [selectedChatId, refetchMessages]);

  useEffect(() => {
    // Merge new messages with existing local state and deduplicate by _id
    const incomingData = messagesData?.messages ?? messagesData ?? [];
    if (Array.isArray(incomingData)) {
      setChatMessages((prev) => {
        // Use a Map for O(n) deduplication and to ensure we keep the latest version of a message
        const messageMap = new Map();

        // Add existing messages to the map
        prev.forEach((msg) => {
          if (msg._id) messageMap.set(msg._id, msg);
        });

        // Add incoming messages, overwriting existing ones with the same ID (to get populated versions)
        incomingData.forEach((msg) => {
          if (msg._id) {
            messageMap.set(msg._id, msg);
          } else {
            // Handle messages without _id (optimistic UI) - though current API seems to provide IDs
            // We'll just push these to a separate array or handle them specially if needed
          }
        });

        // Convert back to array and sort by time
        return Array.from(messageMap.values()).sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
      });
    }
  }, [messagesData]);

  // ── Socket connection & listeners ──────────────────────────────────────────
  useEffect(() => {
    if (!selectedChatId) return;

    const socket = connectSocket();
    if (!socket) return; // Exit if no valid socket connection

    socket.emit("joinChat", selectedChatId);
    socket.emit("markRead", { chatId: selectedChatId });

    const handleMessageRead = ({ chatId: incomingId, userId }) => {
      if (incomingId !== selectedChatId || !userId) return;

      setChatMessages((prev) =>
        prev.map((msg) => {
          const readBy = Array.isArray(msg.readBy) ? msg.readBy : [];
          const alreadyRead = readBy.some((id) => id?.toString() === userId.toString());
          if (alreadyRead) return msg;

          return {
            ...msg,
            readBy: [...readBy, userId],
          };
        })
      );
    };

    const handleNewMessage = ({ chatId: incomingId, message }) => {
      if (incomingId === selectedChatId) {
        setChatMessages((prev) => {
          // Check if we already have this message by _id
          const index = prev.findIndex((m) => m._id === message._id);

          if (index !== -1) {
            // If it exists, update it (to get fully populated data from server)
            const updated = [...prev];
            updated[index] = message;
            return updated;
          }

          // Otherwise append
          return [...prev, message].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );
        });
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageRead", handleMessageRead);

    // Listen for additional socket events
    socket.on("messageEdited", ({ messageId, content }) => {
      setChatMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, content, isEdited: true } : m))
      );
    });

    socket.on("messageDeleted", ({ messageId }) => {
      setChatMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, content: "This message was deleted", isDeleted: true } : m
        )
      );
    });

    socket.on("userTyping", ({ name }) => {
      // You could add typing indicator state here
      console.log(`${name} is typing...`);
    });

    socket.on("newChatCreated", ({ chat }) => {
      // If it's a group chat, refetch current chats to see it in sidebar
      if (chat.chatType === "group") {
        window.location.reload(); // Quickest way to sync state for now
      }
    });

    return () => {
      if (socket) {
        socket.emit("leaveChat", selectedChatId);
        socket.off("newMessage", handleNewMessage);
        socket.off("messageRead", handleMessageRead);
        socket.off("messageEdited");
        socket.off("messageDeleted");
        socket.off("userTyping");
        socket.off("newChatCreated");
      }
    };
  }, [selectedChatId]);

  // ── Scroll to bottom on new messages ──────────────────────────────────────
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // ── Send message ───────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e?.preventDefault();
    if (!message.trim() || !selectedChatId) return;

    const content = message.trim();
    setMessage(""); // Clear input early for UX

    // 1. Send via Socket for real-time broadcast
    // The server will save the message to the DB and broadcast "newMessage" back to all participants.
    const socket = getSocket();
    if (socket) {
      socket.emit("sendMessage", {
        chatId: selectedChatId,
        content,
      });
    }

    // 2. Note: handleNewMessage already prevents duplicates if IDs match.
    // 3. Optimistically add to UI if needed, but the socket will send it back within ms.
  };

  const selectChat = (chatId) => {
    setChatMessages([]); // clear stale messages before loading new ones
    connectSocket();
    setSelectedChatId(chatId);
  };

  if (showGroupInfo && currentChat) {
    return (
      <GroupInfoPage
        groupData={{
          _id: currentChat._id,
          name: currentChatName,
          participants: currentChat.participants,
          description: currentChat.description,
          createdAt: currentChat.createdAt,
        }}
        onBack={() => setShowGroupInfo(false)}
      />
    );
  }

  return (
    <div className="flex h-screen bg-background font-outfit overflow-hidden">
      {/* ── LEFT SIDEBAR ─────────────────────────────────────────────────── */}
      <aside className="w-80 flex-shrink-0 flex flex-col bg-surface border-r border-border">
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={() => navigate("/student/my-groups")}
            className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-soft transition-base"
          >
            <ChevronLeft size={18} />
            Back to My Groups
          </button>
        </div>

        <div className="px-4 pb-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-primary">Academic Curator</h1>
            <button className="p-2 hover:bg-surface-alt rounded-full text-text-muted transition-base">
              <MessageSquarePlus size={18} />
            </button>
          </div>
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light"
            />
            <input
              className="w-full pl-9 pr-4 py-2 bg-surface-alt border border-border-soft rounded-xl text-sm outline-none focus:border-primary/30 transition-base"
              placeholder="Search chats..."
            />
          </div>
        </div>

        {/* Group list from API */}
        <div className="flex-1 overflow-y-auto">
          {sidebarChats.length === 0 && (
            <p className="text-xs text-text-muted px-4 mt-4">
              No groups found.
            </p>
          )}
          {sidebarChats.map((chat) => {
            const label = chat.groupName ?? chat.chatName ?? chat.name ?? "Group";
            const preview =
              chat.lastMessage?.content ?? "No messages yet";
            const isActive = selectedChatId === chat._id;
            return (
              <div
                key={chat._id}
                onClick={() => selectChat(chat._id)}
                className={`flex items-center gap-3 p-4 cursor-pointer transition-base ${isActive
                    ? "bg-primary-muted border-r-2 border-primary"
                    : "hover:bg-surface-alt"
                  }`}
              >
                <div className="w-10 h-10 bg-primary-muted rounded-full flex items-center justify-center font-bold text-primary flex-shrink-0">
                  {label[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-text-main">
                    {label}
                  </h3>
                  <p className="text-xs text-text-muted truncate">{preview}</p>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ── RIGHT PANEL ──────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#f1f5f9]">
        {/* Chat header */}
        <header className="h-16 flex-shrink-0 flex items-center px-6 justify-between bg-surface border-b border-border shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/student/my-groups")}
              className="p-2 -ml-2 hover:bg-surface-alt rounded-full text-text-muted transition-base"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              className="flex items-center gap-3 cursor-pointer hover:bg-surface-alt p-1 rounded-xl transition-base"
              onClick={() => selectedChatId && setShowGroupInfo(true)}
            >
              <div className="w-9 h-9 bg-primary-muted rounded-full flex items-center justify-center font-bold text-primary text-sm">
                {currentChatName[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="text-left">
                <h2 className="font-bold text-sm text-text-main">
                  {currentChatName}
                </h2>
                {selectedChatId && (
                  <p className="text-[10px] text-info font-medium">
                    ● Online Now
                  </p>
                )}
              </div>
            </button>
          </div>

        </header>

        {/* Messages area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar"
        >
          {!selectedChatId && (
            <div className="flex items-center justify-center h-full text-text-muted text-sm">
              Select a group to start chatting
            </div>
          )}

          {chatMessages.map((msg, i) => {
            // Determine if the message is from the logged-in user
            const isMe =
              msg.sender?._id === myUserId ||
              msg.sender?.toString() === myUserId ||
              msg.senderId === myUserId;
            const isReadByAll = isMe && totalParticipants > 1 && (Array.isArray(msg.readBy) ? msg.readBy.length : 0) >= totalParticipants;

            const senderName = msg.sender?.name ?? "Unknown";
            const initials = senderName.substring(0, 2).toUpperCase();
            const timeStr = formatTime(msg.createdAt);
            const currentMessageDate = msg.createdAt ? new Date(msg.createdAt) : null;
            const previousMessageDate = i > 0 && chatMessages[i - 1]?.createdAt
              ? new Date(chatMessages[i - 1].createdAt)
              : null;
            const shouldRenderDateSeparator =
              currentMessageDate &&
              (!previousMessageDate || !isSameDay(currentMessageDate, previousMessageDate));
            const dateLabel = getMessageDayLabel(currentMessageDate);

            return (
              <React.Fragment key={msg._id ?? i}>
                {shouldRenderDateSeparator && (
                  <div className="flex justify-center">
                    <span className="rounded-full bg-white px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500 border border-gray-200 shadow-sm">
                      {dateLabel}
                    </span>
                  </div>
                )}
                <div
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex gap-3 max-w-[80%] ${
                      isMe ? "flex-row-reverse" : ""
                    }`}
                  >
                    {/* Avatar — only for others */}
                    {!isMe && (
                      <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[11px] font-bold text-primary flex-shrink-0 mt-1">
                        {initials}
                      </div>
                    )}

                    <div
                      className={`space-y-1 flex flex-col ${
                        isMe ? "items-end" : "items-start"
                      }`}
                    >
                      {/* Sender name + time */}
                      {!isMe && (
                        <div className="flex items-center gap-2 px-1">
                          <span className="text-[11px] font-bold text-text-main">
                            {senderName}
                          </span>
                          <span className="text-[10px] text-text-light">
                            {timeStr}
                          </span>
                        </div>
                      )}
                      {isMe && timeStr && (
                        <div className="px-1">
                          <span className="text-[10px] text-text-light">
                            {timeStr}
                          </span>
                        </div>
                      )}

                      {/* Bubble */}
                      <div
                        className={`px-4 py-3 rounded-2xl shadow-sm border text-sm ${
                          isMe
                            ? "bg-primary text-white border-primary"
                            : "bg-white text-text-main border-border-soft"
                        }`}
                      >
                        {msg.content}
                      </div>
                      {isMe && (
                        <div className="mt-1 pr-1">
                          {isReadByAll ? (
                            <CheckCheck size={14} className="text-info" />
                          ) : (
                            <Check size={14} className="text-info/70" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Input footer */}
        <footer className="p-4 flex items-center gap-3 bg-surface border-t border-border">
          <div className="relative flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={!selectedChatId}
              placeholder={
                selectedChatId ? "Type a message..." : "Select a group first"
              }
              className="w-full bg-white border border-border shadow-card rounded-2xl px-6 py-3.5 outline-none focus:border-primary transition-base text-sm disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!selectedChatId || !message.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white p-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </div>
        </footer>
      </main>

      {showGroupInfo && currentChat && (
        <GroupInfoPage
          groupData={{
            _id: currentChat._id,
            name: currentChatName,
            participants: currentChat.participants,
            description: currentChat.description,
            createdAt: currentChat.createdAt,
          }}
          onBack={() => setShowGroupInfo(false)}
        />
      )}
    </div>
  );
};

export default ChatPage;
