import { User } from "../models/user.model.js";
import { generateToken } from "../services/auth.services.js";

export const registerUser = async (req, res) => {
  try {
    console.log("📝 Request Body:", req.body);
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    console.log("🔍 Checking for existing user...");
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    console.log("👤 Creating new user...");
    const newUser = new User({ fullName, email, password });

    console.log("💾 Saving user to database...");
    await newUser.save();

    console.log("✅ User registered successfully");
    // return res.status(201).json({
    //   message: "User registered successfully",
    //   user: {
    //     id: newUser._id,
    //     fullName: newUser.fullName,
    //     email: newUser.email,
    //   },
    // }).redirect("/user/login")
    return res.redirect("/user/login")
  } catch (error) {
    console.error("❌ Error registering user:", error);
    console.error("❌ Error stack:", error.stack);
    return res.status(500).json({
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Set token in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Only HTTPS in production
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day in milliseconds
    });

    // Return success response
    // return res.status(200).json({
    //   message: "Login successful",
    //   user: {
    //     id: user._id,
    //     fullName: user.fullName,
    //     email: user.email,
    //     role: user.role,
    //     profileImage: user.profileImage,
    //   },
    // }).redirect("/")
    return res.redirect("/")
  } catch (error) {
    console.error("Error logging in user:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const logoutUser = (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    // return res.status(200).json({ message: "Logout successful" }).redirect("/user/login");
    return res.redirect("/user/login");
  } catch (error) {
    console.error("Error logging out user:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
