import express from "express";
import { createSubject, getSubjects, updateSubject, deleteSubject } from "../controllers/subjectController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";

const router = express.Router();

router.post("/", checkAuth, checkAdmin, createSubject);
router.get("/", checkAuth, getSubjects);
router.put("/:id", checkAuth, checkAdmin, updateSubject);
router.delete("/:id", checkAuth, checkAdmin, deleteSubject);

export default router;
