import UserModel from "../models/user.js";
import jwt from "jsonwebtoken";

async function checkAuth(req, res, next) {
  try {
    let authToken = null;

    // Bearer header
    if (req.headers.authorization?.startsWith("Bearer ")) {
      authToken = req.headers.authorization.split(" ")[1];
    }
    // Cookie
    else if (req.cookies?.authToken) {
      authToken = req.cookies.authToken;
    }
    // Mobile
    else if (req.headers.ismobileapp === "true" && req.headers.mobiletoken) {
      authToken = req.headers.mobiletoken;
    }

    if (!authToken) {
      return res.status(401).json({ isLogin: false, success: false, message: "Unauthorized" });
    }

    const decode = jwt.verify(authToken, process.env.JWT_SECRET);
    const user   = await UserModel.findById(decode.userId);

    if (!user) {
      return res.status(401).json({ isLogin: false, success: false, message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ isLogin: false, success: false, message: error.message });
  }
}

export default checkAuth;
