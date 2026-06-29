import express from "express";
import { changePassword, login, logout, register, sentOtpForResetPassword, verifyOtp } from "../controllers/authController.js";
import { getProfile } from "../controllers/userController.js";
import checkAuth from "../middlewares/checkAuth.js";

const authRouter = express.Router();

authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.get('/get-profile', checkAuth, getProfile);
authRouter.put('/change-password', checkAuth, changePassword);
authRouter.post('/getVerificationEmailForForgetPassword', sentOtpForResetPassword);
authRouter.get('/check-email-config', (req, res) => {
  res.json({
    emailUser: process.env.EMAIL_USER ? `${process.env.EMAIL_USER.split('@')[0].slice(0, 3)}...` : 'MISSING',
    emailPass: process.env.EMAIL_PASS ? 'DEFINED (MASKED)' : 'MISSING',
    nodeEnv: process.env.NODE_ENV || 'development'
  });
});
authRouter.post('/verifyOtp', verifyOtp);
authRouter.post('/register', register);

export default authRouter;
