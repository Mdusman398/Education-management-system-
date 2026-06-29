import express from "express";
import { enterMarks, getResults, getResultCard } from "../controllers/resultController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdminOrTeacher from "../middlewares/checkAdminOrTeacher.js";

const router = express.Router();

router.use(checkAuth);

router.get("/",                        getResults);
router.get("/report-card/:studentId",  getResultCard);
router.post("/",                       checkAdminOrTeacher, enterMarks);

export default router;
