import express from "express";
import {
  markAttendance,
  bulkMarkAttendance,
  getAttendance,
  getAttendanceSummary,
} from "../controllers/attendanceController.js";
import checkAdminOrTeacher from "../middlewares/checkAdminOrTeacher.js";

const router = express.Router();

// GET  /attendance          — fetch records (all roles, students see own)
router.get("/",         getAttendance);
// GET  /attendance/summary  — aggregate summary
router.get("/summary",  getAttendanceSummary);
// POST /attendance          — mark single record (admin/teacher only)
router.post("/",        checkAdminOrTeacher, markAttendance);
// POST /attendance/bulk     — bulk mark for a class
router.post("/bulk",    checkAdminOrTeacher, bulkMarkAttendance);

export default router;
