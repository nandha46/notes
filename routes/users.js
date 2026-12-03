import express from "express";
import bcrypt from "bcrypt";
import Joi from "joi";

import authMiddleware from "../middleware/auth.js";
import adminOnly from "../middleware/admin.js";
import Pageview from "../models/pageview.js";
import UserExport from "../models/user.js";

const { User } = UserExport;
const router = express.Router();

function validateProfileUpdate(body) {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(50).required(),
    currentPassword: Joi.string().allow("").optional(),
    newPassword: Joi.string().allow("").min(8).max(255).optional(),
  });
  return schema.validate(body);
}

router.get("/list-users", authMiddleware, adminOnly, async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).render("users/listUsers", {
    title: "All Users",
    users,
  });
});

router.get("/profile", authMiddleware, async (req, res) => {
  const profileUser = await User.findById(res.locals.user._id).select("-password");
  if (!profileUser) {
    return res.redirect("/login");
  }

  res.status(200).render("users/profile", {
    title: "My Profile",
    profileUser,
    err: req.query.err || null,
    success: req.query.success || null,
  });
});

router.post("/profile", authMiddleware, async (req, res) => {
  const { error, value } = validateProfileUpdate(req.body);
  if (error) {
    return res.redirect(`/profile?err=${encodeURIComponent(error.details[0].message)}`);
  }

  const user = await User.findById(res.locals.user._id);
  if (!user) {
    return res.redirect("/login");
  }

  user.name = value.name;

  if (value.newPassword) {
    if (!value.currentPassword) {
      return res.redirect(`/profile?err=${encodeURIComponent("Current password is required to set a new password")}`);
    }
    const valid = await bcrypt.compare(value.currentPassword, user.password);
    if (!valid) {
      return res.redirect(`/profile?err=${encodeURIComponent("Current password is incorrect")}`);
    }
    user.password = await bcrypt.hash(value.newPassword, 10);
  }

  await user.save();

  res.cookie("jwt", user.generateAuthToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.redirect(`/profile?success=${encodeURIComponent("Profile updated")}`);
});

router.get("/activity", authMiddleware, async (req, res) => {
  const activities = await Pageview.find().sort({ createdAt: -1 }).limit(100);
  res.status(200).render("users/activity", {
    title: "Login & Page Activity",
    activities,
  });
});

export default router;
