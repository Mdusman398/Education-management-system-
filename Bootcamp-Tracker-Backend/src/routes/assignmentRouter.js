import express from "express";
import {
  createAssignment,
  getAssignments,
  updateAssignment,
  deleteAssignment,
} from "../controllers/assignmentController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdminOrTeacher from "../middlewares/checkAdminOrTeacher.js";

const router = express.Router();

router.use(checkAuth);

router.get("/",    getAssignments);
router.post("/",   checkAdminOrTeacher, createAssignment);
router.put("/:id", checkAdminOrTeacher, updateAssignment);
router.delete("/:id", checkAdminOrTeacher, deleteAssignment);

export default router;
