import express from "express";
import { getKpis, getAttendanceSummary } from "../controllers/adminDashboard.js";

const router = express.Router();

router.get("/kpis",               getKpis);
router.get("/attendance-summary", getAttendanceSummary);

export default router;
