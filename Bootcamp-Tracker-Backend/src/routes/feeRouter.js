import express from "express";
import { createFee, getFees, updateFee, deleteFee, generateMonthlyFees } from "../controllers/feeController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";

const router = express.Router();

router.use(checkAuth);

router.get("/",                  getFees);
router.post("/",                 checkAdmin, createFee);
router.post("/generate-monthly", checkAdmin, generateMonthlyFees);
router.put("/:id",               checkAdmin, updateFee);
router.delete("/:id",            checkAdmin, deleteFee);

export default router;
