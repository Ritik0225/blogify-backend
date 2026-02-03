import express from "express";
import dotenv from "dotenv";
import path from "path";
import userRouter from "./routes/user.routes.js";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import { optionalAuth } from "./middlewares/auth.middleware.js";
import blogRouter from "./routes/blog.routes.js";

const app = express();
dotenv.config();
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", optionalAuth, (req, res) => {
  res.render("home", { user: req.user || null });
});

//routes

app.use("/user", userRouter);
app.use("/blog", optionalAuth, blogRouter)

// Now all /blog routes will have req.user set when a token is present, without requiring authentication.
// app.listen(process.env.PORT, () => {
//   console.log(`Server is running on port ${process.env.PORT}`);
// });

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected successfully");
    app.listen(process.env.PORT, () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.log("Error in DB connection", error);
  }
};

startServer();
