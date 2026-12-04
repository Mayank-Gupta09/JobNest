import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api.js";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];
const COLORS = ["#2563eb", "#f59e0b", "#16a34a", "#dc2626"];

export default function Dashboard() {
  const [apps, setApps] = useState([]);

  useEffect(() => {
    api("/applications").then(setApps).catch(() => {});
  }, []);

  const count = (s) => apps.filter((a) => a.status === s).length;
  const data = STATUSES.map((s) => ({ name: s, value: count(s) }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total applied" value={apps.length} />
        <Stat label="Interviews" value={count("Interview")} />
        <Stat label="Offers" value={count("Offer")} />
        <Stat label="Rejected" value={count("Rejected")} />
      </div>
      <div className="bg-white rounded-xl shadow-sm p-4 h-72">
        <h3 className="font-semibold mb-2 text-sm">Applications by stage</h3>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
