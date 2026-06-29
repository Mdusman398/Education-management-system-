import { Announcement } from "../models/announcementModel.js";
import { Notification } from "../models/notificationModel.js";
import User from "../models/user.js";

export const getNotifications = async (req, res) => {
    try {
        const user = req.user;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const notifications = [];

        const announcements = await Announcement.find()
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('createdBy', 'name');

        announcements.forEach(a => {
            notifications.push({
                id: a._id,
                type: 'announcement',
                title: 'New Announcement',
                message: a.title,
                sender: { name: a.createdBy?.name || 'System' },
                context: 'General',
                time: a.createdAt.toISOString(),
                unread: new Date(a.createdAt).getTime() > new Date(user.lastNotificationCheck || 0).getTime()
            });
        });

        notifications.sort((a, b) => new Date(b.time) - new Date(a.time));

        const totalItems = notifications.length;
        const totalPages = Math.ceil(totalItems / limit);
        const paginatedData = notifications.slice((page - 1) * limit, page * limit);

        res.status(200).json({
            success: true,
            data: paginatedData,
            unreadCount: notifications.filter(n => n.unread).length,
            pagination: {
                totalItems,
                totalPages,
                currentPage: page,
                limit
            },
            serverTime: new Date()
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMobileNotifications = async (req, res) => {
    res.status(200).json({ success: true, data: [], unreadCount: 0 });
};

export const markNotificationsRead = async (req, res) => {
    try {
        const user = req.user;
        const now = new Date();
        await User.findByIdAndUpdate(user._id, { lastNotificationCheck: now });
        res.status(200).json({ success: true, message: "Notifications marked as read" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const markSingleNotificationRead = async (req, res) => {
    res.status(200).json({ success: true, message: "Notification marked as read" });
};

export const sendCustomNotification = async (req, res) => {
    res.status(200).json({ success: true, message: "Custom notification sent" });
};
