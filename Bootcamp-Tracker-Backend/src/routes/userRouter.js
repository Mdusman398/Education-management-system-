import express from "express";
import {
    getProfile,
    updateProfile,
    getUsersByRole,
    savePushToken
} from "../controllers/userController.js";
import {
    getUsers,
    getSingleUser,
    updateUser,
    deleteUser
} from "../controllers/authController.js";
import checkAuth from "../middlewares/checkAuth.js";
import checkAdmin from "../middlewares/checkAdmin.js";
import checkAdminOrTeacher from "../middlewares/checkAdminOrTeacher.js";
import upload from "../config/multer.js";

const userRouter = express.Router();

userRouter.get("/profile", checkAuth, getProfile);
userRouter.put("/update-profile", checkAuth, upload.single("avatar"), updateProfile);
userRouter.post("/save-push-token", checkAuth, savePushToken);
userRouter.get("/role-users", checkAuth, getUsersByRole); // Simple list for dropdowns

// Admin Management Routes
userRouter.get("/all", checkAuth, checkAdminOrTeacher, getUsers);
userRouter.get("/:id", checkAuth, checkAdmin, getSingleUser);
userRouter.put("/:id", checkAuth, checkAdmin, updateUser);
userRouter.delete("/:id", checkAuth, checkAdmin, deleteUser);

export default userRouter;
