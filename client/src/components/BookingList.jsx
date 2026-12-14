import { useEffect, useState } from "react";
import { api, items } from "../lib/api.js";

export default function BookingList({ token, turfs, onError, onChanged, refreshKey }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await api("/api/bookings/mine", { token });
      setBookings(items(data, "bookings"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load().catch((error) => onError(error.message)); }, [token, refreshKey]);

  async function cancel(id) {
    setCancelling(id);
    try {
      const preview = await api(`/api/bookings/${id}/cancel-preview`, { token });
      if (!preview.canCancel) {
        window.alert("This slot has already started, so it cannot be cancelled.");
        return;
      }
      const amount = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(preview.refund);
      if (!window.confirm(`Cancel this booking? Refund: ${preview.refundPercent}% (${amount}). Continue?`)) return;
      await api(`/api/bookings/${id}/cancel`, { token, method: "POST" });
      await load();
      onChanged();
    } catch (error) {
      onError(error.message);
    } finally {
      setCancelling("");
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">My bookings</h2>
      <div className="mt-3 divide-y divide-stone-100">
        {loading && <p className="py-3 text-sm text-stone-500">Loading bookings…</p>}
        {bookings.map((booking) => {
          const turf = turfs.find((item) => item._id === (booking.turfId?._id || booking.turfId));
          return <div key={booking._id} className="flex items-center justify-between gap-3 py-3"><div><b>{turf?.name || "Turf booking"}</b><p className="text-sm text-stone-500">{String(booking.date).slice(0, 10)} · {String(booking.startHour).padStart(2, "0")}:00 · {booking.status}{booking.status === "cancelled" ? ` · Refund: ${booking.refund}` : ""}</p></div>{booking.status !== "cancelled" && <button disabled={cancelling !== ""} className="text-sm font-semibold text-red-700 disabled:opacity-60" onClick={() => cancel(booking._id)}>{cancelling === booking._id ? "Checking…" : "Cancel"}</button>}</div>;
        })}
        {!loading && !bookings.length && <p className="py-3 text-sm text-stone-500">No bookings yet.</p>}
      </div>
    </section>
  );
}
