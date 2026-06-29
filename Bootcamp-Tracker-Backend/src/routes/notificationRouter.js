import express from "express";
import { getNotifications, getMobileNotifications, markNotificationsRead, markSingleNotificationRead, sendCustomNotification } from "../controllers/notificationController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdminOrTeacher from "../middlewares/checkAdminOrTeacher.js";

const router = express.Router();

router.get("/", checkAuth, getNotifications);
router.get("/mobile", checkAuth, getMobileNotifications);
router.put("/mark-read", checkAuth, markNotificationsRead);
router.put("/:id/read", checkAuth, markSingleNotificationRead);
router.post("/send-custom", checkAuth, checkAdminOrTeacher, sendCustomNotification);

export default router;
