export default function App() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
      <section className="max-w-lg text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          MERN starter
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Ready to build.
        </h1>
        <p className="mt-4 leading-7 text-slate-400">
          React, Tailwind CSS, Express, and MongoDB are wired up. Start by editing
          <code className="mx-1 rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">client/src/App.jsx</code>
          or add an API route in the server.
        </p>
      </section>
    </main>
  );
}
