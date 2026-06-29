import express from "express";
import { createClass, getClasses, updateClass, deleteClass } from "../controllers/classController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";

const router = express.Router();

router.post("/", checkAuth, checkAdmin, createClass);
router.get("/", checkAuth, getClasses);
router.put("/:id", checkAuth, checkAdmin, updateClass);
router.delete("/:id", checkAuth, checkAdmin, deleteClass);

export default router;
