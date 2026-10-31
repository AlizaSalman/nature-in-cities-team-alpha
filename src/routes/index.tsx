import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import type { Mode } from "@/components/CityScene";

const CityScene = lazy(() => import("@/components/CityScene"));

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
type Sig = { name: string; address: string; phone: string; email: string; role: string; lacks: boolean };
// Public list shows only first name + last initial; address, phone, email stay private.
const publicName = (n: string) => { const [f, ...r] = n.split(/\s+/); const l = r.pop(); return l ? `${f} ${l[0]!.toUpperCase()}.` : f; };

const TREES = [
  { name: "Live Oak", why: "Huge, wide canopy that shades streets and parking lots; native and hurricane-tough.", tag: "Best for heat" },
  { name: "Cedar Elm", why: "Handles drought, heat and compacted city soil — great beside buildings.", tag: "Best for heat" },
  { name: "Bald Cypress", why: "Soaks up stormwater and tolerates flooding — ideal for Houston bayous.", tag: "Best for environment" },
  { name: "Shumard Oak", why: "Fast-growing shade tree that cleans the air and turns red in fall.", tag: "Best for air" },
  { name: "Southern Magnolia", why: "Evergreen with fragrant flowers; year-round green helps people feel calmer.", tag: "Best for mental health" },
  { name: "Mexican Plum", why: "Spring blossoms feed bees and butterflies; small enough for campuses.", tag: "Best for wildlife" },
];
const INDOOR = ["Snake plant", "Pothos", "Peace lily", "ZZ plant", "Spider plant"];

function Index() {
  const [sel, setSel] = useState<Hood>(HOODS[9]!);
  const [sigs, setSigs] = useState<Sig[]>([]);
  const [form, setForm] = useState({ name: "", address: "", phone: "", email: "", role: "Student", lacks: false });
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<Mode>("now");

  useEffect(() => {
    setMounted(true);
    try { setSigs(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* ignore */ }
  }, []);

  const sign = (e: React.FormEvent) => {
    e.preventDefault();
    const f = { ...form, name: form.name.trim(), address: form.address.trim(), phone: form.phone.trim(), email: form.email.trim() };
    if (!f.name || !f.address) return setErr("Please enter your name and address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setErr("Please enter a valid email.");
    if (f.phone.replace(/\D/g, "").length < 10) return setErr("Please enter a valid phone number.");
    setErr("");
    const next = [{ ...f, name: f.name.slice(0, 60), address: f.address.slice(0, 120), email: f.email.slice(0, 120), phone: f.phone.slice(0, 20) }, ...sigs];
    setSigs(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setForm({ name: "", address: "", phone: "", email: "", role: "Student", lacks: false });
    setDone(true);
  };
  const lackCount = sigs.filter((s) => s.lacks).length;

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
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 25 }).map((_, i) => {
                  const x = i % 5, y = Math.floor(i / 5);
                  const h = HOODS.find((n) => n.x === x && n.y === y);
                  if (!h) return <div key={i} className="aspect-square" />;
                  const active = h.name === sel.name;
                  return (
                    <button
                      key={i}
                      onClick={() => setSel(h)}
                      className={`${heatBg[h.heat]} flex aspect-square flex-col justify-between rounded-lg p-2 text-left transition hover:scale-105 ${h.heat >= 5 ? "text-primary-foreground" : "text-foreground"} ${active ? "ring-4 ring-primary" : ""}`}
                    >
                      <span className="text-[11px] font-semibold leading-tight">{h.name}</span>
                      <span className="font-display text-lg font-bold">{h.canopy}%</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Heat level</p>
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className="flex-1 text-center">
                      <span className={`${heatBg[n]} block h-5 rounded ring-1 ring-inset ring-foreground/10`} />
                      <span className="mt-1 block text-[11px] font-semibold text-foreground">{n}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-xs font-semibold text-muted-foreground">
                  <span>Cooler</span>
                  <span>Hotter</span>
                </div>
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

      {/* Real Houston map */}
      <section id="real-map" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-4xl font-bold">See the real Houston map</h2>
        <p className="mt-2 text-muted-foreground">Explore actual Houston areas with CivicMapper. Drag, zoom and click around the city.</p>
        <div className="mt-6 h-[600px] overflow-hidden rounded-2xl border bg-muted">
          <iframe
            title="CivicMapper Houston map"
            src="https://www.civicmapper.org/app.html?city=houston#map=10.11/29.666/-95.4012/0/45&umap=9.47/29.8073/-95.3943/0/45"
            className="h-full w-full"
            loading="lazy"
            allow="geolocation; fullscreen"
          />
        </div>
        <a href="https://www.civicmapper.org/app.html?city=houston#map=10.11/29.666/-95.4012/0/45&umap=9.47/29.8073/-95.3943/0/45" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline">Open full map in a new tab</a>
        <p className="mt-1 text-xs text-muted-foreground">Map by CivicMapper.org.</p>
      </section>

      {/* 3D before / after */}
      <section id="vision" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-4xl font-bold">Houston now vs. after our bill</h2>
        <p className="mt-2 text-muted-foreground">Drag to rotate. Switch to see green roofs, green walls, trees around buildings, parks over underground parking, and plants inside offices and universities.</p>
        <div className="mt-6 inline-flex rounded-full bg-secondary p-1">
          {(["now", "after"] as Mode[]).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`rounded-full px-6 py-2 font-semibold transition ${mode === m ? "bg-primary text-primary-foreground" : ""}`}>
              {m === "now" ? "Houston today" : "After the bill"}
            </button>
          ))}
        </div>
        <div className="relative mt-6 h-[520px] overflow-hidden rounded-2xl border bg-muted">
          {mounted && <Suspense fallback={<div className="p-6 text-muted-foreground">Loading 3D city…</div>}><CityScene mode={mode} /></Suspense>}
          <div className="pointer-events-none absolute left-4 top-4 max-w-xs rounded-xl bg-card/90 p-4 text-sm">
            {mode === "now" ? (
              <><p className="font-display text-lg font-bold">Today</p><p className="text-muted-foreground">Concrete, rooftops and open asphalt parking lots trap heat. Barely any trees.</p></>
            ) : (
              <><p className="font-display text-lg font-bold">After the bill</p><ul className="list-disc pl-4 text-muted-foreground"><li>Green roofs and green walls</li><li>Trees around every building</li><li>Parking moves underground, park on top</li><li>Plants inside offices and universities</li></ul></>
            )}
          </div>
        </div>
      </section>

      {/* Trees */}
      <section className="bg-secondary py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-4xl font-bold">The right trees for Houston</h2>
          <p className="mt-2 text-muted-foreground">Native trees picked for shade, cleaner air, flood control and well-being.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TREES.map((t) => (
              <div key={t.name} className="rounded-xl border bg-card p-6">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{t.tag}</span>
                <h3 className="mt-3 font-display text-xl font-bold">🌳 {t.name}</h3>
                <p className="mt-2 text-muted-foreground">{t.why}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border bg-card p-6">
            <h3 className="font-display text-xl font-bold">🪴 Indoor plants for offices & universities</h3>
            <p className="mt-2 text-muted-foreground">Low-light, low-care plants that make indoor spaces feel calmer: {INDOOR.join(", ")}.</p>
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
            <p className="mt-6 font-display text-4xl font-bold">{lackCount}</p>
            <p className="opacity-80">say their area lacks greenery</p>
          </div>
          <div>
            <form onSubmit={sign} className="space-y-3 rounded-xl bg-card p-6 text-card-foreground">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" maxLength={60} className="w-full rounded-lg border bg-background px-4 py-3" />
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Home address" maxLength={120} className="w-full rounded-lg border bg-background px-4 py-3" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" maxLength={20} className="w-full rounded-lg border bg-background px-4 py-3" />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" maxLength={120} className="w-full rounded-lg border bg-background px-4 py-3" />
              </div>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-lg border bg-background px-4 py-3">
                {["Student", "Office worker", "Senior citizen", "Houston resident", "Business owner"].map((r) => <option key={r}>{r}</option>)}
              </select>
              <label className="flex items-center gap-3 rounded-lg border bg-background px-4 py-3">
                <input type="checkbox" checked={form.lacks} onChange={(e) => setForm({ ...form, lacks: e.target.checked })} className="h-5 w-5 accent-primary" />
                <span>Yes — I think my area lacks greenery</span>
              </label>
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-accent-foreground">Sign</button>
              <p className="text-xs text-muted-foreground">🔒 Your address, phone and email stay private. Only your first name and last initial are shown.</p>
              {done && <p className="text-sm text-primary">Thank you for supporting a greener Houston!</p>}
            </form>
            <ul className="mt-4 space-y-1 text-sm opacity-90">
              {sigs.slice(0, 5).map((s, i) => <li key={i}>🌳 {publicName(s.name)} · {s.role}{s.lacks ? " · wants more green nearby" : ""}</li>)}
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
