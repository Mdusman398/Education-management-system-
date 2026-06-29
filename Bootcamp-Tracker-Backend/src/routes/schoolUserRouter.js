import express from "express";
import { getStudents, getTeachers } from "../controllers/schoolUserController.js";
import checkAuth from "../middlewares/checkAuth.js";

const router = express.Router();

router.get("/students", checkAuth, getStudents);
router.get("/teachers", checkAuth, getTeachers);

export default router;
