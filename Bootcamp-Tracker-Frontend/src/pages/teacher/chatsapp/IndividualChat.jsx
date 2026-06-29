import React, { useState } from "react";
import {
  ChevronLeft,
  Search,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Image,
  Smile,
  Send,
} from "lucide-react";

const IndividualChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "received",
      text: "Hi Teacher! I wanted to ask about the assignment deadline.",
      time: "10:00 AM",
    },
    {
      id: 2,
      type: "sent",
      text: "Hi Marcus! Deadline is this Friday EOD. No extensions unfortunately.",
      time: "10:02 AM",
    },
    {
      id: 3,
      type: "received",
      text: "Understood. I will make sure to submit on time. Thank you!",
      time: "10:03 AM",
    },
    {
      id: 4,
      type: "sent",
      text: "Great! Let me know if you have any questions.",
      time: "10:05 AM",
    },
  ]);

  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "sent",
        text: input,
        time: "Now",
      },
    ]);

    setInput("");
  };

  return (
    <div className="flex flex-col h-screen w-full bg-gray-100 overflow-hidden">
      
      {/* HEADER */}
      <div className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <ChevronLeft className="cursor-pointer" />
          <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center font-bold">
            MC
          </div>
          <div>
            <h2 className="font-semibold">Marcus Chen</h2>
            <p className="text-xs text-blue-500">Online</p>
          </div>
        </div>

        <div className="flex gap-4 text-gray-600">
          <Search size={20} />
          <Phone size={20} />
          <Video size={20} />
          <MoreVertical size={20} />
        </div>
      </div>

      {/* MESSAGES */}
      <div
        className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scrollbar-hide"
        style={{
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE/Edge
        }}
      >
        <style>
          {`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}
        </style>

        <div className="text-center text-xs text-gray-400">Today</div>

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.type === "sent" ? "justify-end" : "justify-start"
            }`}
          >
            <div>
              <div
                className={`px-4 py-2 rounded-2xl text-sm max-w-xs ${
                  msg.type === "sent"
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-white text-gray-800 rounded-bl-sm shadow"
                }`}
              >
                {msg.text}
              </div>
              <p className="text-[10px] text-gray-400 mt-1">{msg.time}</p>
            </div>
          </div>
        ))}

        {/* IMAGE MESSAGE */}
        <div className="flex justify-start">
          <div className="bg-white p-2 rounded-2xl shadow max-w-xs">
            <img
              src="https://images.unsplash.com/photo-1498050108023-c5249f4df085"
              alt=""
              className="rounded-lg mb-2"
            />
            <p className="text-sm italic">"Here is my progress so far"</p>
          </div>
        </div>

        {/* FILE MESSAGE */}
        <div className="flex justify-end">
          <div className="bg-blue-600 text-white p-3 rounded-xl flex items-center gap-3 max-w-xs">
            <div className="bg-white/20 p-2 rounded">📄</div>
            <div>
              <p className="text-sm font-semibold">
                Assignment_Guidelines.pdf
              </p>
              <p className="text-xs text-gray-200">180 KB</p>
            </div>
          </div>
        </div>
      </div>

      {/* TYPING */}
      <div className="px-6 py-2 text-sm text-gray-400 italic bg-gray-100">
        Marcus Chen is typing...
      </div>

      {/* INPUT */}
      <div className="flex items-center gap-3 px-6 py-4 bg-white">
        <Paperclip className="text-gray-500 cursor-pointer" />
        <Image className="text-gray-500 cursor-pointer" />
        <Smile className="text-gray-500 cursor-pointer" />

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 rounded-full bg-gray-100 outline-none"
        />

        <button
          onClick={handleSend}
          className="bg-blue-600 text-white p-3 rounded-full hover:scale-105 transition"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default IndividualChat;