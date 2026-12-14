import { useEffect, useState } from "react";
import { api, items } from "../lib/api.js";

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function SlotSelector({ turfId, token, refreshKey, onBooked, onError }) {
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    if (!turfId) return setSlots([]);
    const query = new URLSearchParams({ turfId, date });
    api(`/api/bookings/slots?${query}`).then((data) => setSlots(items(data, "slots"))).catch((error) => onError(error.message));
  }, [turfId, date, refreshKey]);

  async function book(startHour) {
    try {
      await api("/api/bookings", { token, method: "POST", body: { turfId, date, startHour } });
      await onBooked();
    } catch (error) {
      onError(error.message);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-end justify-between gap-3"><div><h2 className="text-lg font-bold">Available slots</h2><p className="text-sm text-stone-500">Select a date, then book an open hour.</p></div><input className="rounded-lg border border-stone-300 px-3 py-2 text-sm" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {slots.map((slot) => <button key={slot.startHour} disabled={slot.isBooked} onClick={() => book(slot.startHour)} className="rounded-lg border border-stone-200 p-3 text-left hover:border-emerald-700 disabled:bg-stone-50 disabled:text-stone-400"><b>{String(slot.startHour).padStart(2, "0")}:00</b><span className="block text-xs">{slot.isBooked ? "Booked" : `${slot.price} / hour`}</span><span className="block text-xs text-stone-500">Rain: {slot.rainChance == null ? "—" : `${slot.rainChance}%`}</span></button>)}
        {turfId && !slots.length && <p className="col-span-full text-sm text-stone-500">No slots available for this date.</p>}
        {!turfId && <p className="col-span-full text-sm text-stone-500">Select a turf first.</p>}
      </div>
    </section>
  );
}
