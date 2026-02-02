import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    profileImage: {
      type: String,
      default: "./public/images/defaultUser.jpg",
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save hook to hash password (async function - NO next() needed)
userSchema.pre("save", async function () {
  console.log("🔧 Pre-save hook triggered");
  console.log("🔍 Password modified?", this.isModified("password"));

  if (!this.isModified("password")) {
    console.log("⏭️ Password not modified, skipping hash");
    return;
  }

  console.log("🔒 Hashing password...");
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  console.log("✅ Password hashed successfully");
});

// Instance method to compare passwords
userSchema.methods.comparePassword = async function (enteredPassword) {
  try {
    console.log("🔍 Comparing passwords...");
    const isMatch = await bcrypt.compare(enteredPassword, this.password);
    console.log("🔍 Password match result:", isMatch);
    return isMatch;
  } catch (error) {
    console.error("❌ Error comparing passwords:", error);
    throw error;
  }
};

export const User = mongoose.model("User", userSchema);
