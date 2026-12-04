import { Router } from "express";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);

const EXP = {
  fresher: "no_experience",
  junior: "under_3_years_experience",
  senior: "more_than_3_years_experience",
};
const emailRe = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

router.get("/", async (req, res) => {
  try {
    const { query = "", location = "", remote = "", experience = "" } = req.query;
    if (!query.trim()) return res.status(400).json({ error: "Enter a role to search" });
    if (!process.env.RAPIDAPI_KEY) return res.status(500).json({ error: "RAPIDAPI_KEY missing in server .env" });

const params = new URLSearchParams({
  query: location ? `${query} in ${location}` : query,
  country: "in",
  num_pages: "1",
});
    if (remote === "true") params.set("work_from_home", "true");
    if (EXP[experience]) params.set("job_requirements", EXP[experience]);

    const r = await fetch("https://jsearch.p.rapidapi.com/search-v2?" + params, {
      headers: {
        "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    });
    const data = await r.json();
    console.log("JSearch Status:", r.status);
    console.log("JSearch Response:", data);
    if (!r.ok) return res.status(502).json({ error: data.message || "Job API error" });

    const jobList = data.data?.jobs || [];

    const jobs = jobList.map((j) => {
      const desc = j.job_description || "";
      const match = desc.match(emailRe);
      let salary = "";
      if (j.job_min_salary || j.job_max_salary) {
        salary = `${j.job_salary_currency || ""} ${j.job_min_salary || ""}${
          j.job_min_salary && j.job_max_salary ? " - " : ""
        }${j.job_max_salary || ""}${j.job_salary_period ? " / " + j.job_salary_period.toLowerCase() : ""}`.trim();
      }
      return {
        jobId: j.job_id,
        title: j.job_title,
        company: j.employer_name,
        location: [j.job_city, j.job_state, j.job_country].filter(Boolean).join(", ") || (j.job_is_remote ? "Remote" : ""),
        remote: !!j.job_is_remote,
        salary,
        applyUrl: j.job_apply_link,
        source: j.job_publisher || "Job board",
        hrEmail: match ? match[0] : "",
        description: desc,
      };
    });
    res.json(jobs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
