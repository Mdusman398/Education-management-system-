import mongoose from "mongoose";
const attendanceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    role: {
        type: String,
        enum: ["student", "teacher"],
        required: true
    },
    classId: {
        type: mongoose.Types.ObjectId,
        ref: "Class",
    },
    sectionId: {
        type: String,
    },
    date: {
        type: Date,
        required: true
    },
    checkIn: Date,
    checkOut: Date,
    totalHours: {
        type: Number,
        default: 0
    },
    lateMinutes: {
        type: Number,
        default: 0
    },

    status: {
        type: String,
        enum: ["present", "absent", "leave", "late"],
        required: true
    },
    isManualOverride: {
        type: Boolean,
        default: false
    },
    markedBy: {
        type: mongoose.Types.ObjectId,
        ref: "User"
    }

},{
    timestamps: true
})

export const Attendance = mongoose.model("Attendance" , attendanceSchema)