import { Attendance } from "../models/attendanceModel.js";
import User from "../models/user.js";

// POST /attendance — Mark or update attendance
export const markAttendance = async (req, res) => {
  try {
    const { user: userId, role, classId, sectionId, date, status } = req.body;

    if (!userId || !role || !date || !status)
      return res.status(400).json({ success: false, message: "user, role, date and status are required" });

    // Teachers cannot mark their own attendance via this endpoint (they have self-attendance)
    if (req.user.role === "student")
      return res.status(403).json({ success: false, message: "Students cannot mark attendance" });

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await Attendance.findOneAndUpdate(
      { user: userId, date: { $gte: startOfDay, $lte: endOfDay } },
      {
        user: userId, role, classId: classId || undefined,
        sectionId: sectionId || undefined, date: startOfDay,
        status, markedBy: req.user._id,
      },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /attendance/bulk — Bulk mark attendance for a class
export const bulkMarkAttendance = async (req, res) => {
  try {
    const { classId, date, records } = req.body;
    // records: [{ userId, status }]
    if (!classId || !date || !Array.isArray(records))
      return res.status(400).json({ success: false, message: "classId, date and records[] are required" });

    if (req.user.role === "student")
      return res.status(403).json({ success: false, message: "Students cannot mark attendance" });

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const ops = records.map(({ userId, status }) => ({
      updateOne: {
        filter: { user: userId, date: startOfDay },
        update: {
          $set: {
            user: userId, role: "student", classId,
            date: startOfDay, status, markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.status(200).json({ success: true, message: `Attendance marked for ${records.length} students` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /attendance — Query attendance with filters
export const getAttendance = async (req, res) => {
  try {
    const filter = {};

    if (req.query.user)    filter.user    = req.query.user;
    if (req.query.classId) filter.classId = req.query.classId;
    if (req.query.role)    filter.role    = req.query.role;
    if (req.query.status)  filter.status  = req.query.status;

    // Date range support
    if (req.query.startDate || req.query.endDate || req.query.date) {
      filter.date = {};
      if (req.query.date) {
        const d = new Date(req.query.date);
        d.setHours(0, 0, 0, 0);
        const next = new Date(d);
        next.setDate(d.getDate() + 1);
        filter.date.$gte = d;
        filter.date.$lt  = next;
      } else {
        if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
        if (req.query.endDate)   filter.date.$lte = new Date(req.query.endDate);
      }
    }

    // Student: only own records
    if (req.user.role === "student") {
      filter.user = req.user._id;
    }

    const records = await Attendance.find(filter)
      .populate("user", "name rollNo admissionNumber photo avatar")
      .populate("classId", "name")
      .populate("markedBy", "name")
      .sort({ date: -1 });

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /attendance/summary — Aggregate summary
export const getAttendanceSummary = async (req, res) => {
  try {
    const { classId, userId, startDate, endDate } = req.query;
    const filter = {};
    if (classId) filter.classId = classId;
    if (userId)  filter.user    = userId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const records = await Attendance.find(filter).select("status");
    const summary = { present: 0, absent: 0, leave: 0, late: 0, total: records.length };
    records.forEach(r => { if (summary[r.status] !== undefined) summary[r.status]++; });
    summary.percentage = summary.total > 0
      ? Math.round((summary.present / summary.total) * 100)
      : 0;

    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
