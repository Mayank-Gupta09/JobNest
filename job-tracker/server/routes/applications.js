import { Router } from "express";
import auth from "../middleware/auth.js";
import Application from "../models/Application.js";

const router = Router();
router.use(auth);

router.get("/", async (req, res) => {
  const apps = await Application.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(apps);
});

router.post("/", async (req, res) => {
  try {
    if (req.body.jobId) {
      const dup = await Application.findOne({ user: req.userId, jobId: req.body.jobId });
      if (dup) return res.json(dup);
    }
    const created = await Application.create({ ...req.body, status: "Applied", user: req.userId });
    res.json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.patch("/:id", async (req, res) => {
  const { status, notes } = req.body;
  const updated = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { ...(status && { status }), ...(notes !== undefined && { notes }) },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  res.json({ ok: true });
});

export default router;
