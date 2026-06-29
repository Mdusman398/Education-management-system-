import User from "../models/user.js";
import { Class } from "../models/classModel.js";
import { Fee } from "../models/feeModel.js";
import { Attendance } from "../models/attendanceModel.js";
import { Exam } from "../models/examModel.js";
import { Announcement } from "../models/announcementModel.js";

// GET /admin-dashboard/kpis
export const getKpis = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      fees,
      todayAttendance,
      totalExams,
      recentAnnouncements,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      Class.countDocuments(),
      Fee.find().select("status amount paidAmount"),
      (async () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        return Attendance.find({ date: { $gte: today, $lt: tomorrow }, role: "student" }).select("status");
      })(),
      Exam.countDocuments(),
      Announcement.find().sort({ createdAt: -1 }).limit(5).populate("createdBy", "name role"),
    ]);

    const pendingFees    = fees.filter(f => f.status !== "paid").length;
    const totalRevenue   = fees.filter(f => f.status === "paid").reduce((acc, f) => acc + (f.paidAmount || f.amount || 0), 0);
    const presentToday   = todayAttendance.filter(a => a.status === "present").length;
    const absentToday    = todayAttendance.filter(a => a.status === "absent").length;
    const attendanceRate = todayAttendance.length > 0
      ? Math.round((presentToday / todayAttendance.length) * 100)
      : 0;

    // Monthly fee revenue for chart (last 6 months)
    const monthlyRevenue = await Fee.aggregate([
      { $match: { status: "paid" } },
      {
        $group: {
          _id: { month: { $month: "$updatedAt" }, year: { $year: "$updatedAt" } },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 6 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalClasses,
        totalExams,
        pendingFees,
        totalRevenue,
        presentToday,
        absentToday,
        attendanceRate,
        monthlyRevenue,
        recentAnnouncements,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /admin-dashboard/attendance-summary
export const getAttendanceSummary = async (req, res) => {
  try {
    const { classId, startDate, endDate } = req.query;
    const filter = { role: "student" };
    if (classId) filter.classId = classId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const records = await Attendance.find(filter).select("status date classId");
    const summary = { present: 0, absent: 0, leave: 0, late: 0, total: records.length };
    records.forEach(r => { if (summary[r.status] !== undefined) summary[r.status]++; });

    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
