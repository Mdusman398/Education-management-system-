import express from "express";
import { createExam, getExams, updateExam, deleteExam } from "../controllers/examController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";

const router = express.Router();

router.use(checkAuth);

router.get("/",       getExams);
router.post("/",      checkAdmin, createExam);
router.put("/:id",    checkAdmin, updateExam);
router.delete("/:id", checkAdmin, deleteExam);

export default router;
