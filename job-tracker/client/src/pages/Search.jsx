import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Search() {
  const [f, setF] = useState({ query: "", location: "", remote: false, experience: "" });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [skills, setSkills] = useState("");
  const [skillsMsg, setSkillsMsg] = useState("");
  const [applied, setApplied] = useState({});
  const [extra, setExtra] = useState({}); // per job: match, letter, busy

  useEffect(() => {
    api("/auth/me").then((u) => setSkills((u.skills || []).join(", "))).catch(() => {});
  }, []);

  const saveSkills = async () => {
    const list = skills.split(",").map((s) => s.trim()).filter(Boolean);
    await api("/auth/skills", "PUT", { skills: list });
    setSkillsMsg("Saved");
    setTimeout(() => setSkillsMsg(""), 1500);
  };

  const search = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const p = new URLSearchParams({ query: f.query, location: f.location, remote: f.remote, experience: f.experience });
      setJobs(await api("/jobs?" + p.toString()));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const apply = async (job) => {
    window.open(job.applyUrl, "_blank", "noopener");
    try {
      await api("/applications", "POST", job);
      setApplied((a) => ({ ...a, [job.jobId]: true }));
    } catch (err) {
      setError(err.message);
    }
  };

  const patchExtra = (id, v) => setExtra((x) => ({ ...x, [id]: { ...x[id], ...v } }));

  const runMatch = async (job) => {
    patchExtra(job.jobId, { busy: "match", err: "" });
    try {
      const match = await api("/ai/match", "POST", { description: job.description });
      patchExtra(job.jobId, { match, busy: "" });
    } catch (err) {
      patchExtra(job.jobId, { err: err.message, busy: "" });
    }
  };

  const runLetter = async (job) => {
    patchExtra(job.jobId, { busy: "letter", err: "" });
    try {
      const r = await api("/ai/cover-letter", "POST", job);
      patchExtra(job.jobId, { letter: r.letter, busy: "" });
    } catch (err) {
      patchExtra(job.jobId, { err: err.message, busy: "" });
    }
  };

  const runAnalyze = async (job) => {
    patchExtra(job.jobId, { busy: "analyze", err: "" });
    try {
      const a = await api("/ai/analyze", "POST", { description: job.description });
      patchExtra(job.jobId, { analysis: a, busy: "" });
    } catch (err) {
      patchExtra(job.jobId, { err: err.message, busy: "" });
    }
  };

  const input = "border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white";
  const btn = "px-3 py-1.5 rounded-lg text-sm font-medium border hover:bg-slate-50 disabled:opacity-50";

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
        <label className="text-sm font-medium">Your skills (comma separated, used for match score and cover letter)</label>
        <div className="flex gap-2">
          <input className={input + " flex-1"} placeholder="React, JavaScript, Tailwind, Node.js" value={skills} onChange={(e) => setSkills(e.target.value)} />
          <button onClick={saveSkills} className="bg-slate-800 text-white px-4 rounded-lg text-sm">{skillsMsg || "Save"}</button>
        </div>
      </div>

      <form onSubmit={search} className="bg-white p-4 rounded-xl shadow-sm grid gap-2 md:grid-cols-5">
        <input className={input + " md:col-span-2"} placeholder="Role e.g. Frontend Developer" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} />
        <input className={input} placeholder="Location e.g. Bangalore" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
        <select className={input} value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })}>
          <option value="">Any experience</option>
          <option value="fresher">Fresher</option>
          <option value="junior">Under 3 years</option>
          <option value="senior">3+ years</option>
        </select>
        <button className="bg-blue-600 text-white rounded-lg px-4 py-2 font-medium">{loading ? "Searching..." : "Search"}</button>
        <label className="text-sm flex items-center gap-2 md:col-span-5">
          <input type="checkbox" checked={f.remote} onChange={(e) => setF({ ...f, remote: e.target.checked })} /> Remote only
        </label>
      </form>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="grid gap-3">
        {jobs.map((job) => {
          const x = extra[job.jobId] || {};
          return (
            <div key={job.jobId} className="bg-white p-4 rounded-xl shadow-sm space-y-2">
              <div className="flex justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-semibold">{job.title}</h3>
                  <p className="text-sm text-slate-600">{job.company}{job.location && " · " + job.location}</p>
                  {job.salary && <p className="text-sm text-green-700">{job.salary}</p>}
                  {job.hrEmail && <p className="text-sm text-blue-700">HR: {job.hrEmail}</p>}
                  {x.analysis?.hrEmail && !job.hrEmail && <p className="text-sm text-blue-700">HR: {x.analysis.hrEmail}</p>}
                </div>
                <button
                  onClick={() => apply(job)}
                  className={`self-start px-4 py-2 rounded-lg text-sm font-medium text-white ${applied[job.jobId] ? "bg-green-600" : "bg-blue-600"}`}
                >
                  {applied[job.jobId] ? "Saved to Applied" : `Apply on ${job.source}`}
                </button>
              </div>

              {x.analysis?.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {x.analysis.skills.map((s) => <span key={s} className="text-xs bg-slate-100 px-2 py-1 rounded">{s}</span>)}
                </div>
              )}

              {x.match && (
                <div className="text-sm bg-blue-50 rounded-lg p-2">
                  <b>{x.match.score}% match</b> — {x.match.summary}
                  {x.match.missing?.length > 0 && <div className="text-slate-600">Missing: {x.match.missing.join(", ")}</div>}
                </div>
              )}

              {x.letter && (
                <textarea readOnly value={x.letter} className="w-full border rounded-lg p-2 text-sm h-44" onFocus={(e) => e.target.select()} />
              )}
              {x.err && <p className="text-red-600 text-sm">{x.err}</p>}

              <div className="flex gap-2 flex-wrap">
                <button className={btn} disabled={!!x.busy} onClick={() => runAnalyze(job)}>{x.busy === "analyze" ? "..." : "Extract skills"}</button>
                <button className={btn} disabled={!!x.busy} onClick={() => runMatch(job)}>{x.busy === "match" ? "..." : "Match score"}</button>
                <button className={btn} disabled={!!x.busy} onClick={() => runLetter(job)}>{x.busy === "letter" ? "..." : "Cover letter"}</button>
              </div>
            </div>
          );
        })}
        {!loading && jobs.length === 0 && <p className="text-slate-500 text-sm text-center py-8">Search a role to see jobs.</p>}
      </div>
    </div>
  );
}
