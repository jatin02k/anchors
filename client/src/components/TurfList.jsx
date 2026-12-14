import { useEffect, useState } from "react";
import { api, items } from "../lib/api.js";

const empty = { name: "", sport: "", address: "", price: "", openingHour: 8, closingHour: 22 };

export default function TurfList({ token, userId, selectedId, onSelect, onLoaded, onError }) {
  const [turfs, setTurfs] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await api("/api/turfs");
      const list = items(data, "turfs");
      setTurfs(list);
      onLoaded(list);
      if (!selectedId && list[0]) onSelect(String(list[0]._id));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load().catch((error) => onError(error.message)); }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, price: Number(form.price), openingHour: Number(form.openingHour), closingHour: Number(form.closingHour) };
      await api(editing ? `/api/turf/${editing}` : "/api/turfs", { token, method: editing ? "PUT" : "POST", body });
      setForm(empty);
      setEditing("");
      await load();
    } catch (error) {
      onError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function edit(turf) {
    setEditing(turf._id);
    setForm({ ...empty, ...turf });
  }

  const input = "w-full rounded-lg border border-stone-300 px-3 py-2 text-sm";
  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <div><h2 className="text-lg font-bold">Turfs</h2><p className="text-sm text-stone-500">Choose a turf or add your own. Coordinates are found from the address.</p></div>
      <form onSubmit={save} className="grid grid-cols-2 gap-2">
        {[["name", "Name"], ["sport", "Sport"], ["address", "Address"], ["price", "Price/hour"], ["openingHour", "Opens (0–23)"], ["closingHour", "Closes (1–24)"]].map(([key, label]) => <label key={key} className="text-xs text-stone-500">{label}<input className={input} type={["name", "sport", "address"].includes(key) ? "text" : "number"} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}
        <button disabled={saving} className="col-span-2 rounded-lg bg-emerald-700 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : editing ? "Save changes" : "Add turf"}</button>
      </form>
      <div className="divide-y divide-stone-100">
        {loading && <p className="py-3 text-sm text-stone-500">Loading turfs…</p>}
        {turfs.map((turf) => <div key={turf._id} className="flex items-center gap-2 py-3">
          <button className="min-w-0 flex-1 text-left" onClick={() => onSelect(String(turf._id))}><span className="block truncate font-semibold">{turf.name}</span><span className="text-sm text-stone-500">{turf.sport} · {turf.address}</span></button>
          {String(turf.ownerId?._id || turf.ownerId) === userId && <button className="text-sm text-emerald-800" onClick={() => edit(turf)}>Edit</button>}
        </div>)}
        {!loading && !turfs.length && <p className="py-3 text-sm text-stone-500">No turfs yet.</p>}
      </div>
    </section>
  );
}
