import { useEffect, useState } from "react";
import { api, items } from "../lib/api.js";

export default function BookingList({ token, turfs, onError, onChanged, refreshKey }) {
  const [bookings, setBookings] = useState([]);

  async function load() {
    const data = await api("/api/bookings/mine", { token });
    setBookings(items(data, "bookings"));
  }

  useEffect(() => { load().catch((error) => onError(error.message)); }, [token, refreshKey]);

  async function cancel(id) {
    try {
      await api(`/api/bookings/${id}/cancel`, { token, method: "POST" });
      await load();
      onChanged();
    } catch (error) {
      onError(error.message);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">My bookings</h2>
      <div className="mt-3 divide-y divide-stone-100">
        {bookings.map((booking) => {
          const turf = turfs.find((item) => item._id === (booking.turfId?._id || booking.turfId));
          return <div key={booking._id} className="flex items-center justify-between gap-3 py-3"><div><b>{turf?.name || "Turf booking"}</b><p className="text-sm text-stone-500">{String(booking.date).slice(0, 10)} · {String(booking.startHour).padStart(2, "0")}:00 · {booking.status}</p></div>{booking.status !== "cancelled" && <button className="text-sm font-semibold text-red-700" onClick={() => cancel(booking._id)}>Cancel</button>}</div>;
        })}
        {!bookings.length && <p className="py-3 text-sm text-stone-500">No bookings yet.</p>}
      </div>
    </section>
  );
}
