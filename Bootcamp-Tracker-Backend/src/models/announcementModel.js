import mongoose from "mongoose";
const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  visibleTo: {
    type: String,
    enum: ["students", "teachers", "all"],
    default: "all",
  },

  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class"
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  creatorRole: {
    type: String,
    enum: ['admin', 'teacher'],
  },

  creatorName: {
    type: String,
    trim: true,
  }

}, { timestamps: true });

export const Announcement = mongoose.model("Announcement", announcementSchema)