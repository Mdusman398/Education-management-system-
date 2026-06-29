import express from "express";
import { createTimetable, getTimetables } from "../controllers/timetableController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";

const router = express.Router();

router.post("/", checkAuth, checkAdmin, createTimetable);
router.get("/", checkAuth, getTimetables);

export default router;
