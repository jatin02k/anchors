import { useEffect, useState } from "react";
import { api, items } from "../lib/api.js";

const empty = { name: "", sport: "", address: "", lat: "", lng: "", price: "", openingHour: 8, closingHour: 22 };

export default function TurfList({ token, userId, selectedId, onSelect, onLoaded, onError }) {
  const [turfs, setTurfs] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState("");

  async function load() {
    const data = await api("/api/turfs");
    const list = items(data, "turfs");
    setTurfs(list);
    onLoaded(list);
    if (!selectedId && list[0]) onSelect(String(list[0]._id));
  }

  useEffect(() => { load().catch((error) => onError(error.message)); }, []);

  async function save(event) {
    event.preventDefault();
    try {
      const body = { ...form, lat: Number(form.lat), lng: Number(form.lng), price: Number(form.price), openingHour: Number(form.openingHour), closingHour: Number(form.closingHour) };
      await api(editing ? `/api/turf/${editing}` : "/api/turfs", { token, method: editing ? "PUT" : "POST", body });
      setForm(empty);
      setEditing("");
      await load();
    } catch (error) {
      onError(error.message);
    }
  }

  function edit(turf) {
    setEditing(turf._id);
    setForm({ ...empty, ...turf });
  }

  const input = "w-full rounded-lg border border-stone-300 px-3 py-2 text-sm";
  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <div><h2 className="text-lg font-bold">Turfs</h2><p className="text-sm text-stone-500">Choose a turf or add your own.</p></div>
      <form onSubmit={save} className="grid grid-cols-2 gap-2">
        {[["name", "Name"], ["sport", "Sport"], ["address", "Address"], ["lat", "Latitude"], ["lng", "Longitude"], ["price", "Price/hour"], ["openingHour", "Opens"], ["closingHour", "Closes"]].map(([key, label]) => <label key={key} className="text-xs text-stone-500">{label}<input className={input} type={key === "name" || key === "sport" || key === "address" ? "text" : "number"} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}
        <button className="col-span-2 rounded-lg bg-emerald-700 py-2 text-sm font-semibold text-white">{editing ? "Save changes" : "Add turf"}</button>
      </form>
      <div className="divide-y divide-stone-100">
        {turfs.map((turf) => <div key={turf._id} className="flex items-center gap-2 py-3">
          <button className="min-w-0 flex-1 text-left" onClick={() => onSelect(String(turf._id))}><span className="block truncate font-semibold">{turf.name}</span><span className="text-sm text-stone-500">{turf.sport} · {turf.address}</span></button>
          {String(turf.ownerId?._id || turf.ownerId) === userId && <button className="text-sm text-emerald-800" onClick={() => edit(turf)}>Edit</button>}
        </div>)}
        {!turfs.length && <p className="py-3 text-sm text-stone-500">No turfs yet.</p>}
      </div>
    </section>
  );
}
