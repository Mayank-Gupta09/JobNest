import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = Router();
const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, skills: u.skills });

async function sendOtpMail(user) {
  const otp = String(crypto.randomInt(100000, 1000000));
  user.otpHash = await bcrypt.hash(otp, 8);
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  user.otpTries = 0;
  await user.save();

  const safeName = String(user.name).replace(/[<>&"]/g, "");
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Job Tracker", email: process.env.MAIL_FROM },
      to: [{ email: user.email, name: safeName }],
      subject: "Your Job Tracker verification code",
      htmlContent: `<p>Hi ${safeName},</p><p>Your verification code is:</p><h2 style="letter-spacing:4px">${otp}</h2><p>It expires in 10 minutes. If you did not sign up, ignore this email.</p>`,
    }),
  });
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    throw new Error(d.message || "Could not send email");
  }
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "All fields required" });
    if (password.length < 6) return res.status(400).json({ error: "Password min 6 characters" });
    const em = email.toLowerCase().trim();

    let user = await User.findOne({ email: em });
    if (user?.verified) return res.status(400).json({ error: "Email already used" });

    const hashed = await bcrypt.hash(password, 10);
    if (user) {
      user.name = name;
      user.password = hashed;
    } else {
      user = new User({ name, email: em, password: hashed });
    }
    await sendOtpMail(user);
    res.json({ needsVerify: true, email: em });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase().trim() });
    if (!user || !user.otpHash || !user.otpExpires || user.otpExpires < new Date())
      return res.status(400).json({ error: "Code expired. Click resend." });
    if (user.otpTries >= 5)
      return res.status(429).json({ error: "Too many wrong tries. Click resend for a new code." });

    const ok = await bcrypt.compare(String(otp || "").trim(), user.otpHash);
    if (!ok) {
      user.otpTries += 1;
      await user.save();
      return res.status(400).json({ error: "Wrong code" });
    }
    user.verified = true;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpTries = 0;
    await user.save();
    res.json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/resend", async (req, res) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase().trim() });
    if (!user || user.verified) return res.json({ ok: true });
    if (user.otpExpires && user.otpExpires - Date.now() > 9 * 60 * 1000)
      return res.status(429).json({ error: "Wait a minute before asking for a new code" });
    await sendOtpMail(user);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase().trim() });
    if (!user) return res.status(400).json({ error: "Wrong email or password" });
    const ok = await bcrypt.compare(password || "", user.password);
    if (!ok) return res.status(400).json({ error: "Wrong email or password" });

    if (!user.verified) {
      await sendOtpMail(user);
      return res.json({ needsVerify: true, email: user.email });
    }
    res.json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(publicUser(user));
});

router.put("/skills", auth, async (req, res) => {
  const skills = (req.body.skills || []).map((s) => String(s).trim()).filter(Boolean);
  const user = await User.findByIdAndUpdate(req.userId, { skills }, { new: true });
  res.json(publicUser(user));
});

export default router;