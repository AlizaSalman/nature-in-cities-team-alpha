import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Green Houston — Heat & Tree Canopy Bill Proposal" },
      { name: "description", content: "Explore Houston's heat and tree cover by neighborhood and support a bill requiring green space around large buildings." },
      { property: "og:title", content: "Green Houston — Heat & Tree Canopy Bill" },
      { property: "og:description", content: "A map-guided bill to bring nature back into Houston's built environment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// SAMPLE DATA — replace with real canopy / heat figures.
type Hood = { name: string; x: number; y: number; heat: number; canopy: number; pop: string };
const HOODS: Hood[] = [
  { name: "Acres Homes", x: 2, y: 0, heat: 3, canopy: 34, pop: "Residential" },
  { name: "Greenspoint", x: 3, y: 0, heat: 5, canopy: 12, pop: "Office / commuter" },
  { name: "Kingwood", x: 5, y: 0, heat: 1, canopy: 52, pop: "Residential" },
  { name: "Spring Branch", x: 1, y: 1, heat: 3, canopy: 28, pop: "Mixed" },
  { name: "Independence Hts", x: 2, y: 1, heat: 4, canopy: 18, pop: "Seniors / families" },
  { name: "Fifth Ward", x: 3, y: 1, heat: 5, canopy: 11, pop: "Seniors / families" },
  { name: "Energy Corridor", x: 0, y: 2, heat: 4, canopy: 19, pop: "Office workers" },
  { name: "Memorial", x: 1, y: 2, heat: 1, canopy: 48, pop: "Residential" },
  { name: "Heights", x: 2, y: 2, heat: 2, canopy: 36, pop: "Mixed" },
  { name: "Downtown", x: 3, y: 2, heat: 5, canopy: 8, pop: "Office workers" },
  { name: "East End", x: 4, y: 2, heat: 4, canopy: 15, pop: "Families / industrial" },
  { name: "Westchase", x: 0, y: 3, heat: 4, canopy: 16, pop: "Office workers" },
  { name: "Galleria", x: 1, y: 3, heat: 4, canopy: 17, pop: "Office / retail" },
  { name: "Montrose", x: 2, y: 3, heat: 3, canopy: 29, pop: "Mixed" },
  { name: "Third Ward", x: 3, y: 3, heat: 5, canopy: 14, pop: "Students / seniors" },
  { name: "Gulfgate", x: 4, y: 3, heat: 4, canopy: 13, pop: "Families" },
  { name: "Alief", x: 0, y: 4, heat: 4, canopy: 15, pop: "Families" },
  { name: "Meyerland", x: 1, y: 4, heat: 2, canopy: 38, pop: "Residential" },
  { name: "Medical Center", x: 2, y: 4, heat: 4, canopy: 16, pop: "Workers / students" },
  { name: "Sunnyside", x: 3, y: 4, heat: 5, canopy: 10, pop: "Seniors / families" },
  { name: "Hobby", x: 4, y: 4, heat: 4, canopy: 14, pop: "Mixed" },
];

const priority = (h: Hood) => Math.round(h.heat * 14 + (60 - h.canopy) * 0.7);
const heatBg = ["", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4", "bg-heat-5"];

const KEY = "green-houston-signatures";

function Index() {
  const [sel, setSel] = useState<Hood>(HOODS[9]!);
  const [sigs, setSigs] = useState<{ name: string; role: string }[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");
  const [done, setDone] = useState(false);

  useEffect(() => {
    try { setSigs(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* ignore */ }
  }, []);

  const sign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const next = [{ name: name.trim().slice(0, 60), role }, ...sigs];
    setSigs(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setName("");
    setDone(true);
  };

  const p = priority(sel);
  const top = [...HOODS].sort((a, b) => priority(b) - priority(a)).slice(0, 5);

  return (
    <main className="min-h-screen font-sans">
      {/* Hook */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] opacity-80">The AlphA's · Community Track</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-tight md:text-6xl">
            Houston is heating up. Its trees are missing.
          </h1>
          <p className="mt-6 max-w-2xl text-lg opacity-90">
            We propose a bill requiring large buildings to add green space, guided by heat and tree-canopy maps, so the places that need shade most get it first.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#map" className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground">Explore the map</a>
            <a href="#sign" className="rounded-full border border-primary-foreground/40 px-6 py-3 font-semibold">Support the bill</a>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 md:grid-cols-3">
        {[
          ["High heat index", "Concrete and asphalt trap heat, making blocks without trees dangerously hot."],
          ["Poor air quality", "Fewer trees means less filtering of pollution from traffic and industry."],
          ["Mental health", "Office workers, students and seniors spend their days with no nature in sight."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border bg-card p-6">
            <h3 className="font-display text-xl font-bold">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      {/* Map */}
      <section id="map" className="bg-secondary py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-4xl font-bold">Where should green space go first?</h2>
          <p className="mt-2 text-muted-foreground">Tap a neighborhood. Color shows heat; the number is tree canopy cover.</p>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 30 }).map((_, i) => {
                  const x = i % 6, y = Math.floor(i / 6);
                  const h = HOODS.find((n) => n.x === x && n.y === y);
                  if (!h) return <div key={i} className="aspect-square" />;
                  const active = h.name === sel.name;
                  return (
                    <button
                      key={i}
                      onClick={() => setSel(h)}
                      className={`${heatBg[h.heat]} flex aspect-square flex-col justify-between rounded-lg p-2 text-left text-foreground transition hover:scale-105 ${active ? "ring-4 ring-primary" : ""}`}
                    >
                      <span className="text-[11px] font-semibold leading-tight">{h.name}</span>
                      <span className="font-display text-lg font-bold">{h.canopy}%</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                Cooler {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`${heatBg[n]} h-4 w-8 rounded`} />)} Hotter
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Sample data for demonstration — layout is approximate, not to scale.</p>
            </div>

            <div className="space-y-6">
              <div className="rounded-xl border bg-card p-6">
                <p className="text-sm uppercase tracking-widest text-muted-foreground">Selected</p>
                <h3 className="font-display text-3xl font-bold">{sel.name}</h3>
                <dl className="mt-4 grid grid-cols-3 gap-4">
                  <div><dt className="text-xs text-muted-foreground">Heat level</dt><dd className="font-display text-2xl font-bold">{sel.heat}/5</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Tree canopy</dt><dd className="font-display text-2xl font-bold">{sel.canopy}%</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Priority</dt><dd className="font-display text-2xl font-bold text-accent">{p}</dd></div>
                </dl>
                <div className="mt-4 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${Math.min(p, 100)}%` }} />
                </div>
                <p className="mt-4 text-sm"><span className="font-semibold">Who's affected:</span> {sel.pop}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {p >= 75 ? "Top priority: require street trees, green roofs and shaded plazas on new and existing large buildings." : p >= 55 ? "Medium priority: add green walls and courtyard plantings." : "Lower priority: protect existing canopy."}
                </p>
              </div>
              <div className="rounded-xl border bg-card p-6">
                <h4 className="font-display text-xl font-bold">Top 5 priority areas</h4>
                <ol className="mt-3 space-y-2">
                  {top.map((h, i) => (
                    <li key={h.name}>
                      <button onClick={() => setSel(h)} className="flex w-full justify-between text-left hover:text-primary">
                        <span>{i + 1}. {h.name}</span><span className="font-semibold">{priority(h)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bill */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-4xl font-bold">The proposed bill</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ["1. Green space mandate", "Large businesses must add trees, green roofs or green walls in or around their buildings."],
            ["2. Map-guided placement", "Heat index and tree canopy maps decide which areas get green space first."],
            ["3. Shared funding", "Costs are shared with building development funds and partners like the EPA and USDA."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border-l-4 border-leaf bg-card p-6">
              <h3 className="font-display text-xl font-bold">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4 text-sm">
          <span className="font-semibold">Path to law:</span>
          {["Draft the bill", "Student Government Alliance", "City of Houston"].map((s, i) => (
            <span key={s} className="flex items-center gap-4">
              <span className="rounded-full bg-secondary px-4 py-2">{s}</span>{i < 2 && <span>→</span>}
            </span>
          ))}
        </div>
      </section>

      {/* Sign */}
      <section id="sign" className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-bold">Support the bill</h2>
            <p className="mt-3 opacity-90">Add your name to show the City of Houston that residents want more shade.</p>
            <p className="mt-6 font-display text-6xl font-bold">{sigs.length}</p>
            <p className="opacity-80">supporters so far</p>
          </div>
          <div>
            <form onSubmit={sign} className="space-y-3 rounded-xl bg-card p-6 text-card-foreground">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={60}
                className="w-full rounded-lg border bg-background px-4 py-3" />
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg border bg-background px-4 py-3">
                {["Student", "Office worker", "Senior citizen", "Houston resident", "Business owner"].map((r) => <option key={r}>{r}</option>)}
              </select>
              <button className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-accent-foreground">Sign</button>
              {done && <p className="text-sm text-primary">Thank you for supporting a greener Houston!</p>}
            </form>
            <ul className="mt-4 space-y-1 text-sm opacity-90">
              {sigs.slice(0, 5).map((s, i) => <li key={i}>🌳 {s.name} · {s.role}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-muted-foreground">
        The AlphA's — Aliza Salman, Malaya Lowe, Ciara Baker, Isolda Izzy Perez
      </footer>
    </main>
  );
}
