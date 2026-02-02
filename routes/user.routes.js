import express from "express";
import { loginUser, logoutUser, registerUser } from "../controllers/user.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const userRouter = express.Router();

userRouter.get("/login", (req, res) => {
  return res.render("login");
});

userRouter.get("/register", (req, res) => {
  return res.render("register");
});

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/logout", logoutUser);

export default userRouter;
