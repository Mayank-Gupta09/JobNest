
import { Router } from "express";
import auth from "../middleware/auth.js";
import User from "../models/User.js";

const router = Router();
router.use(auth);

async function askGemini(
  system,
  prompt,
  maxTokens = 1000,
  responseMimeType = "text/plain"
) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in server .env");
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: system }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: maxTokens,
          responseMimeType,
        },
      }),
    }
  );

  const data = await r.json();

  if (!r.ok) {
    throw new Error(data.error?.message || "Gemini API error");
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("");

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

const parseJson = (text) =>
  JSON.parse(text.replace(/```json|```/g, "").trim());

const cut = (s = "") => String(s).slice(0, 6000);

// 1. Analyze job description
router.post("/analyze", async (req, res) => {
  try {
    const text = await askGemini(
      "You extract data from job posts. Reply with ONLY valid JSON, no extra text.",
      `From this job description return JSON: {"skills": ["..."], "hrEmail": "" }.
skills = main technical skills required (max 12). hrEmail = recruiter/HR email only if it is written in the text, else "".

JOB DESCRIPTION:
${cut(req.body.description)}`,
      1000,
      "application/json"
    );

    res.json(parseJson(text));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Match candidate skills with job
router.post("/match", async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user?.skills?.length) {
      return res.status(400).json({
        error: "Add your skills first (top of Search page)",
      });
    }

    const text = await askGemini(
      "You are a strict recruiter. Reply with ONLY valid JSON, no extra text.",
      `Candidate skills: ${user.skills.join(", ")}

Compare with this job and return JSON:
{"score": 0-100 integer, "matched": ["skills candidate has"], "missing": ["important skills candidate lacks"], "summary": "one short sentence"}

JOB:
${cut(req.body.description)}`,
      1000,
      "application/json"
    );

    res.json(parseJson(text));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Generate cover letter
router.post("/cover-letter", async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { title, company, description } = req.body;

    const text = await askGemini(
      "You write short, honest, professional cover letters. Plain text only, no placeholders.",
      `Write a cover letter (max 180 words) for ${user.name}, applying for "${title}" at "${company}".
Candidate skills: ${(user.skills || []).join(", ") || "not provided"}.
Use only skills that appear in the candidate list. Do not invent experience.

JOB:
${cut(description)}`,
      700
    );

    res.json({ letter: text.trim() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
