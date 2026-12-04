import { useEffect, useState } from "react";
import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { api } from "../api.js";

const COLUMNS = ["Applied", "Interview", "Offer", "Rejected"];
const COLORS = { Applied: "bg-blue-50", Interview: "bg-amber-50", Offer: "bg-green-50", Rejected: "bg-red-50" };

function Column({ id, count, children }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={`rounded-xl p-3 min-h-60 ${COLORS[id]} ${isOver ? "ring-2 ring-blue-500" : ""}`}>
      <h3 className="font-semibold mb-2 text-sm">{id} ({count})</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Card({ app, onNotes, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: app._id });
  const [notes, setNotes] = useState(app.notes || "");
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div ref={setNodeRef} style={style} className={`bg-white rounded-lg shadow-sm p-3 text-sm ${isDragging ? "opacity-70 z-50 relative" : ""}`}>
      <div className="flex justify-between gap-2">
        <div>
          <p className="font-medium">{app.title}</p>
          <p className="text-slate-500">{app.company}</p>
        </div>
        <button {...listeners} {...attributes} className="cursor-grab touch-none px-2 text-slate-400 text-lg select-none" title="Drag">⠿</button>
      </div>
      <p className="text-xs text-slate-400 mt-1">Applied {new Date(app.appliedDate).toLocaleDateString()}</p>
      {app.hrEmail && <p className="text-xs text-blue-700">HR: {app.hrEmail}</p>}
      <textarea
        className="w-full border rounded p-1.5 mt-2 text-xs"
        rows={2}
        placeholder="Notes..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => notes !== (app.notes || "") && onNotes(app._id, notes)}
      />
      <div className="flex justify-between mt-1 text-xs">
        {app.applyUrl ? <a className="text-blue-600" href={app.applyUrl} target="_blank" rel="noreferrer">Open job</a> : <span />}
        <button className="text-red-500" onClick={() => onDelete(app._id)}>Delete</button>
      </div>
    </div>
  );
}

export default function Board() {
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    api("/applications").then(setApps).catch((e) => setError(e.message));
  }, []);

  const onDragEnd = async ({ active, over }) => {
    if (!over) return;
    const app = apps.find((a) => a._id === active.id);
    if (!app || app.status === over.id) return;
    const prev = apps;
    setApps(apps.map((a) => (a._id === app._id ? { ...a, status: over.id } : a)));
    try {
      await api("/applications/" + app._id, "PATCH", { status: over.id });
    } catch (e) {
      setApps(prev);
      setError(e.message);
    }
  };

  const saveNotes = async (id, notes) => {
    const updated = await api("/applications/" + id, "PATCH", { notes });
    setApps((list) => list.map((a) => (a._id === id ? updated : a)));
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this application?")) return;
    await api("/applications/" + id, "DELETE");
    setApps((list) => list.filter((a) => a._id !== id));
  };

  return (
    <div>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="grid gap-3 md:grid-cols-4">
          {COLUMNS.map((col) => {
            const items = apps.filter((a) => a.status === col);
            return (
              <Column key={col} id={col} count={items.length}>
                {items.map((a) => <Card key={a._id} app={a} onNotes={saveNotes} onDelete={remove} />)}
              </Column>
            );
          })}
        </div>
      </DndContext>
      {apps.length === 0 && <p className="text-center text-slate-500 text-sm mt-6">No applications yet. Click Apply on a job in Search.</p>}
    </div>
  );
}
