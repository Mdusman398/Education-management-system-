// src/api/chatApi.js
// ─────────────────────────────────────────────────────────────────────────────
//  All REST calls matching chatRouter.js + chatController.js
//  Token attached automatically via axiosInstance interceptor.
// ─────────────────────────────────────────────────────────────────────────────

import axiosInstance from "./axiosInstance";

// 1. GET MY CHAT LIST  →  GET /chat
export const getMyChats = async () => {
  const { data } = await axiosInstance.get("/chat");
  return data; // { success, chats }
};

// 2. GET MESSAGES  →  GET /chat/:chatId/messages?page=1&limit=30
export const getChatMessages = async (chatId, page = 1, limit = 30) => {
  const { data } = await axiosInstance.get(
    `/chat/${chatId}/messages?page=${page}&limit=${limit}`
  );
  return data; // { success, messages, hasMore }
};

// 3. GET OR CREATE DIRECT CHAT  →  POST /chat/direct
export const getOrCreateDirectChat = async (receiverId) => {
  const { data } = await axiosInstance.post("/chat/direct", { receiverId });
  return data; // { success, chat }
};

// 4. CREATE GROUP CHAT  →  POST /chat/group  (admin / teacher only)
export const createGroupChat = async (formData) => {
  const { data } = await axiosInstance.post("/chat/group", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data; // { success, chat }
};

// 5. SEND MESSAGE REST fallback  →  POST /chat/:chatId/message
//    Prefer socket.emit("sendMessage") — use this only if socket fails
export const sendMessageREST = async (chatId, payload) => {
  const { data } = await axiosInstance.post(`/chat/${chatId}/message`, payload);
  return data;
};

// 6. MARK AS READ  →  PUT /chat/:chatId/read
export const markAsRead = async (chatId) => {
  const { data } = await axiosInstance.put(`/chat/${chatId}/read`);
  return data;
};

// 7. GET AVAILABLE USERS  →  GET /chat/users
//    Students only see teachers & admins (backend filters automatically)
export const getAvailableUsers = async () => {
  const { data } = await axiosInstance.get("/chat/users");
  return data; // { success, users }
};

// 8. UPDATE GROUP INFO  →  PUT /chat/group/info  (admin / teacher)
export const updateGroupInfo = async (chatId, formData) => {
  const { data } = await axiosInstance.put("/chat/group/info", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// 9. ADD PARTICIPANTS  →  POST /chat/group/add  (admin / teacher)
export const addToGroup = async (chatId, userIds) => {
  const { data } = await axiosInstance.post("/chat/group/add", { chatId, userIds });
  return data;
};

// 10. REMOVE PARTICIPANT  →  POST /chat/group/remove  (admin / teacher)
export const removeFromGroup = async (chatId, targetUserId) => {
  const { data } = await axiosInstance.post("/chat/group/remove", { chatId, targetUserId });
  return data;
};

// 11. DELETE GROUP  →  DELETE /chat/group/:chatId  (admin / creator)
export const deleteGroup = async (chatId) => {
  const { data } = await axiosInstance.delete(`/chat/group/${chatId}`);
  return data;
};

// 12. BLOCK USER  →  POST /chat/block  (admin / teacher)
export const blockUser = async (chatId, targetUserId) => {
  const { data } = await axiosInstance.post("/chat/block", { chatId, targetUserId });
  return data;
};

// 13. UNBLOCK USER  →  POST /chat/unblock
export const unblockUser = async (chatId, targetUserId) => {
  const { data } = await axiosInstance.post("/chat/unblock", { chatId, targetUserId });
  return data;
};

// 14. GET ALL BOOTCAMPS  →  GET /bootcamp/all
export const getAllBootcamps = async () => {
  const { data } = await axiosInstance.get("/bootcamp/all");
  return data; // { success, data: [...bootcamps] }
};

// 15. GET ALL DOMAINS  →  GET /domain/all
export const getAllDomains = async () => {
  const { data } = await axiosInstance.get("/domain/all");
  return data; // { success, data: [...domains] }
};

// 16. GET GROUP BY ID  →  GET /chat/:chatId
export const getGroupById = async (chatId) => {
  const { data } = await axiosInstance.get(`/chat/${chatId}`);
  return data; // { success, chat }
};

// 17. GET USERS BY BOOTCAMP / DOMAIN  →  GET /chat/users?bootcampId=&domainId=
export const getUsersByBootcamp = async (bootcampId, domainId) => {
  const params = new URLSearchParams();
  if (bootcampId) params.append("bootcampId", bootcampId);
  if (domainId)   params.append("domainId",   domainId);
  const { data } = await axiosInstance.get(`/chat/users?${params.toString()}`);
  return data; // { success, users }
};