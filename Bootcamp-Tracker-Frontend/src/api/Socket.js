// src/socket/socket.js
// ─────────────────────────────────────────────────────────────────────────────
//  Single Socket.IO instance — import this file wherever you need the socket.
//  NEVER call io() inside a component — always import from here.
// ─────────────────────────────────────────────────────────────────────────────

import { io } from "socket.io-client";
import { BASE_URL } from "../utils/constants";

const SOCKET_URL = BASE_URL || "http://localhost:5000";

// ── Get token from wherever your auth stores it ───────────────────────────────
// Adjust this if you store token in localStorage with a different key,
// or if you use a cookie / Zustand / Redux store instead.
const getToken = () => localStorage.getItem("authToken") || "";

const socket = io(SOCKET_URL, {
  // Send JWT so chatSocket.js authenticateSocket() can verify it
  auth: { token: getToken() },

  // Don't connect automatically on import — call socket.connect()
  // after the user logs in (see usage note below).
  autoConnect: false,

  // Reconnect settings
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,

  withCredentials: true,
});

// ─────────────────────────────────────────────────────────────────────────────
//  USAGE IN YOUR APP
// ─────────────────────────────────────────────────────────────────────────────
//
//  1. After login succeeds, call:
//       import socket from "@/socket/socket";
//       socket.connect();
//
//  2. On logout, call:
//       socket.disconnect();
//
//  3. In any component that needs real-time:
//       import socket from "@/socket/socket";
//       socket.emit("sendMessage", { chatId, content });
//       socket.on("newMessage", handler);          // always clean up in useEffect return
//
// ─────────────────────────────────────────────────────────────────────────────

export default socket;
