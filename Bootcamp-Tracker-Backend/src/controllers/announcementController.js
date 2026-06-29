import mongoose from "mongoose";
import { Announcement } from "../models/announcementModel.js";
import User from "../models/user.js";

// @desc    Create new announcement
// @route   POST /announcement/create
// @access  Teacher/Admin
export const createAnnouncement = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const announcement = await Announcement.create({
            title,
            description,
            createdBy: req.user._id,
            creatorRole: req.user.role,
            creatorName: req.user.name
        });

        res.status(201).json({
            success: true,
            message: 'Announcement created',
            data: announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate("createdBy", "name role")
            .sort({ createdAt: -1 });

        // Normalize
        const normalized = announcements.map(a => {
            const obj = a.toObject();
            if (!obj.creatorRole && obj.createdBy?.role) obj.creatorRole = obj.createdBy.role;
            if (!obj.creatorName && obj.createdBy?.name) obj.creatorName = obj.createdBy.name;
            return obj;
        });

        res.status(200).json({
            success: true,
            data: normalized,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        if (!announcement) {
            return res.status(404).json({ success: false, message: "Announcement not found" });
        }

        await announcement.deleteOne();
        res.status(200).json({ success: true, message: "Announcement deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
