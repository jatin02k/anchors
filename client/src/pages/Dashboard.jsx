import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TurfList from "../components/TurfList.jsx";
import SlotSelector from "../components/SlotSelector.jsx";
import BookingList from "../components/BookingList.jsx";

function readUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}

export default function Dashboard() {
  const [token] = useState(() => localStorage.getItem("token") || "");
  const [user] = useState(readUser);
  const [turfId, setTurfId] = useState("");
  const [turfs, setTurfs] = useState([]);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();
  const refresh = () => setRefreshKey((key) => key + 1);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth", { replace: true });
  }

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div><b className="text-emerald-800">TurfUp</b><p className="text-sm text-stone-500">{user?.name || user?.email}</p></div>
          <button className="rounded-lg border px-3 py-2 text-sm" onClick={logout}>Log out</button>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        {error && <button className="w-full rounded-lg bg-amber-50 p-3 text-left text-sm text-amber-900" onClick={() => setError("")}>{error} - dismiss</button>}
        <div className="grid gap-5 lg:grid-cols-2">
          <TurfList token={token} userId={user?.id} selectedId={turfId} onSelect={setTurfId} onLoaded={setTurfs} onError={setError} />
          <SlotSelector turfId={turfId} token={token} refreshKey={refreshKey} onError={setError} onBooked={refresh} />
        </div>
        <BookingList token={token} turfs={turfs} onError={setError} onChanged={refresh} refreshKey={refreshKey} />
      </div>
    </main>
  );
}
