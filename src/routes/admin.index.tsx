import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAbout, fetchContact, fetchCourses, fetchProblemCategories, fetchProblems, fetchTestimonials,
  type AboutContent, type ContactInfo, type Course, type Problem, type ProblemCategory, type Testimonial,
} from "@/lib/queries";
import { Plus, Trash2, Save, KeyRound } from "lucide-react";
import {
  fetchVideoTestimonials, fetchCertifications, fetchSetting,
  toEmbedUrl,
  type VideoTestimonial, type Certification,
} from "@/lib/queries";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

type Tab =
  | "about" | "courses" | "testimonials" | "videos"
  | "problems" | "certifications" | "footer" | "contact" | "password";

const TABS: { id: Tab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "courses", label: "Courses" },
  { id: "testimonials", label: "Testimonials" },
  { id: "videos", label: "Video Testimonials" },
  { id: "problems", label: "Problems" },
  { id: "certifications", label: "Certifications" },
  { id: "footer", label: "Footer" },
  { id: "contact", label: "Contact" },
  { id: "password", label: "Password" },
];

function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("about");

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-indigo-deep">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your KV Spiritual website content.</p>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative px-4 py-3 text-sm font-medium transition-smooth ${
              tab === t.id ? "text-indigo-deep" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute inset-x-2 -bottom-px h-0.5 bg-gold-grad rounded-full" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "about" && <AboutEditor />}
        {tab === "courses" && <CoursesEditor />}
        {tab === "testimonials" && <TestimonialsEditor />}
        {tab === "videos" && <VideoTestimonialsEditor />}
        {tab === "problems" && <ProblemsEditor />}
        {tab === "certifications" && <CertificationsEditor />}
        {tab === "footer" && <FooterEditor />}
        {tab === "contact" && <ContactEditor />}
        {tab === "password" && <PasswordEditor />}
      </div>
    </div>
  );
}

/* ============ Reusable UI ============ */

const inputCls =
  "w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none";
const labelCls = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground";
const cardCls = "rounded-2xl border border-border bg-white p-6 shadow-card-soft";
const btnPrimary =
  "inline-flex items-center gap-2 rounded-full bg-gold-grad px-5 py-2.5 text-sm font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold hover:scale-[1.02] transition-smooth";
const btnGhost =
  "inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm text-foreground hover:border-gold transition-smooth";
const btnDanger =
  "inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10";

function Notice({ msg, kind = "ok" }: { msg: string; kind?: "ok" | "err" }) {
  if (!msg) return null;
  return (
    <div
      className={`rounded-lg p-3 text-sm ${
        kind === "ok"
          ? "border border-gold/40 bg-gold/10 text-foreground"
          : "border border-destructive/40 bg-destructive/10 text-destructive"
      }`}
    >
      {msg}
    </div>
  );
}

/* ============ About ============ */

function AboutEditor() {
  const [data, setData] = useState<AboutContent | null>(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  useEffect(() => { fetchAbout().then(setData); }, []);

  const save = async () => {
    if (!data) return;
    setMsg(""); setErr("");
    const { error } = await supabase.from("about_content")
      .update({
        founder_name: data.founder_name,
        description: data.description,
        photo_url: data.photo_url,
      })
      .eq("id", data.id);
    if (error) setErr(error.message); else setMsg("Saved ✓");
  };

  if (!data) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <div className={cardCls + " space-y-5"}>
      <div>
        <label className={labelCls}>Founder Name</label>
        <input className={inputCls + " mt-1"} value={data.founder_name}
               onChange={(e) => setData({ ...data, founder_name: e.target.value })} />
      </div>
      <div>
        <label className={labelCls}>Photo URL</label>
        <input className={inputCls + " mt-1"} value={data.photo_url ?? ""}
               onChange={(e) => setData({ ...data, photo_url: e.target.value })} />
        {data.photo_url && (
          <img src={data.photo_url} alt="" className="mt-3 h-32 w-32 rounded-xl border border-border object-cover" />
        )}
      </div>
      <div>
        <label className={labelCls}>Description</label>
        <textarea rows={8} className={inputCls + " mt-1 resize-y"} value={data.description}
                  onChange={(e) => setData({ ...data, description: e.target.value })} />
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />
      <button onClick={save} className={btnPrimary}><Save size={14} /> Save Changes</button>
    </div>
  );
}

/* ============ Courses ============ */

function CoursesEditor() {
  const [items, setItems] = useState<Course[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const reload = () => fetchCourses().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<Course>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const save = async (c: Course) => {
    setMsg(""); setErr("");
    const { error } = await supabase.from("courses").update({
      level: c.level, tier: c.tier, name: c.name, duration: c.duration, price: c.price,
      features: c.features, whatsapp_message: c.whatsapp_message, sort_order: c.sort_order,
    }).eq("id", c.id);
    if (error) setErr(error.message); else setMsg(`Saved "${c.name}" ✓`);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this course?")) return;
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (error) setErr(error.message); else { setMsg("Deleted ✓"); reload(); }
  };

  const add = async () => {
    const next = (items.at(-1)?.sort_order ?? 0) + 1;
    const { error } = await supabase.from("courses").insert({
      level: next, tier: "Bronze", name: "New Course", duration: "1 Month", price: "₹0",
      features: ["Feature 1"], whatsapp_message: "Hi I want to join New Course", sort_order: next,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between">
        <Notice msg={msg} /> <Notice msg={err} kind="err" />
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Course</button>
      </div>
      {items.map((c) => (
        <div key={c.id} className={cardCls}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className={labelCls}>Level</label><input type="number" className={inputCls + " mt-1"} value={c.level} onChange={(e) => update(c.id, { level: +e.target.value })} /></div>
            <div><label className={labelCls}>Tier</label><input className={inputCls + " mt-1"} value={c.tier} onChange={(e) => update(c.id, { tier: e.target.value })} /></div>
            <div><label className={labelCls}>Duration</label><input className={inputCls + " mt-1"} value={c.duration} onChange={(e) => update(c.id, { duration: e.target.value })} /></div>
            <div><label className={labelCls}>Price</label><input className={inputCls + " mt-1"} value={c.price} onChange={(e) => update(c.id, { price: e.target.value })} /></div>
            <div className="lg:col-span-2"><label className={labelCls}>Name</label><input className={inputCls + " mt-1"} value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} /></div>
            <div className="lg:col-span-2"><label className={labelCls}>WhatsApp Message</label><input className={inputCls + " mt-1"} value={c.whatsapp_message} onChange={(e) => update(c.id, { whatsapp_message: e.target.value })} /></div>
            <div className="lg:col-span-4">
              <label className={labelCls}>Features (one per line)</label>
              <textarea rows={4} className={inputCls + " mt-1"} value={c.features.join("\n")}
                        onChange={(e) => update(c.id, { features: e.target.value.split("\n").filter(Boolean) })} />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => save(c)} className={btnPrimary}><Save size={14} /> Save</button>
            <button onClick={() => remove(c.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============ Testimonials ============ */

function TestimonialsEditor() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const reload = () => fetchTestimonials().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<Testimonial>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const save = async (t: Testimonial) => {
    setMsg(""); setErr("");
    const { error } = await supabase.from("testimonials").update({
      name: t.name, location: t.location, message: t.message, rating: t.rating, sort_order: t.sort_order,
    }).eq("id", t.id);
    if (error) setErr(error.message); else setMsg("Saved ✓");
  };
  const remove = async (id: string) => {
    if (!confirm("Delete testimonial?")) return;
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const add = async () => {
    const { error } = await supabase.from("testimonials").insert({
      name: "Client Name", location: "City", message: "Share their words here…", rating: 5,
      sort_order: items.length + 1,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between">
        <Notice msg={msg} /> <Notice msg={err} kind="err" />
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Testimonial</button>
      </div>
      {items.length === 0 && (
        <div className={cardCls + " text-center text-muted-foreground"}>
          No testimonials yet. Click "Add Testimonial" to create the first one.
        </div>
      )}
      {items.map((t) => (
        <div key={t.id} className={cardCls}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className={labelCls}>Name</label><input className={inputCls + " mt-1"} value={t.name} onChange={(e) => update(t.id, { name: e.target.value })} /></div>
            <div><label className={labelCls}>Location</label><input className={inputCls + " mt-1"} value={t.location ?? ""} onChange={(e) => update(t.id, { location: e.target.value })} /></div>
            <div><label className={labelCls}>Rating (1-5)</label><input type="number" min={1} max={5} className={inputCls + " mt-1"} value={t.rating} onChange={(e) => update(t.id, { rating: +e.target.value })} /></div>
            <div className="sm:col-span-3"><label className={labelCls}>Message</label><textarea rows={4} className={inputCls + " mt-1"} value={t.message} onChange={(e) => update(t.id, { message: e.target.value })} /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => save(t)} className={btnPrimary}><Save size={14} /> Save</button>
            <button onClick={() => remove(t.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============ Problems ============ */

function ProblemsEditor() {
  const [cats, setCats] = useState<ProblemCategory[]>([]);
  const [items, setItems] = useState<Problem[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const reload = () => Promise.all([fetchProblemCategories(), fetchProblems()]).then(([c, p]) => { setCats(c); setItems(p); });
  useEffect(() => { reload(); }, []);

  const updateCat = (id: string, patch: Partial<ProblemCategory>) =>
    setCats((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const updateProb = (id: string, patch: Partial<Problem>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const saveCat = async (c: ProblemCategory) => {
    const { error } = await supabase.from("problem_categories").update({ name: c.name, sort_order: c.sort_order }).eq("id", c.id);
    if (error) setErr(error.message); else setMsg("Category saved ✓");
  };
  const removeCat = async (id: string) => {
    if (!confirm("Delete category and ALL its problems?")) return;
    const { error } = await supabase.from("problem_categories").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const addCat = async () => {
    const { error } = await supabase.from("problem_categories").insert({ name: "New Category", sort_order: cats.length + 1 });
    if (error) setErr(error.message); else reload();
  };

  const saveProb = async (p: Problem) => {
    const { error } = await supabase.from("problems").update({
      category_id: p.category_id, title: p.title, description: p.description,
      healing_methods: p.healing_methods, sort_order: p.sort_order,
    }).eq("id", p.id);
    if (error) setErr(error.message); else setMsg("Problem saved ✓");
  };
  const removeProb = async (id: string) => {
    if (!confirm("Delete this problem?")) return;
    const { error } = await supabase.from("problems").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const addProb = async (catId: string) => {
    const { error } = await supabase.from("problems").insert({
      category_id: catId, title: "New Problem", description: "Describe it…",
      healing_methods: "Healing methods…", sort_order: 99,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <Notice msg={msg} /> <Notice msg={err} kind="err" />
        <button onClick={addCat} className={btnPrimary}><Plus size={14} /> Add Category</button>
      </div>

      {cats.map((cat) => {
        const probs = items.filter((p) => p.category_id === cat.id);
        return (
          <div key={cat.id} className={cardCls}>
            <div className="mb-4 flex items-end gap-3">
              <div className="flex-1">
                <label className={labelCls}>Category Name</label>
                <input className={inputCls + " mt-1"} value={cat.name} onChange={(e) => updateCat(cat.id, { name: e.target.value })} />
              </div>
              <div className="w-24">
                <label className={labelCls}>Order</label>
                <input type="number" className={inputCls + " mt-1"} value={cat.sort_order} onChange={(e) => updateCat(cat.id, { sort_order: +e.target.value })} />
              </div>
              <button onClick={() => saveCat(cat)} className={btnGhost}><Save size={12} /></button>
              <button onClick={() => removeCat(cat.id)} className={btnDanger}><Trash2 size={12} /></button>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              {probs.map((p) => (
                <div key={p.id} className="rounded-xl border border-border bg-secondary/30 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div><label className={labelCls}>Title</label><input className={inputCls + " mt-1"} value={p.title} onChange={(e) => updateProb(p.id, { title: e.target.value })} /></div>
                    <div><label className={labelCls}>Healing Methods</label><input className={inputCls + " mt-1"} value={p.healing_methods} onChange={(e) => updateProb(p.id, { healing_methods: e.target.value })} /></div>
                    <div className="sm:col-span-2"><label className={labelCls}>Description (Telugu + English)</label><textarea rows={2} className={inputCls + " mt-1"} value={p.description} onChange={(e) => updateProb(p.id, { description: e.target.value })} /></div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => saveProb(p)} className={btnGhost}><Save size={12} /> Save</button>
                    <button onClick={() => removeProb(p.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
                  </div>
                </div>
              ))}
              <button onClick={() => addProb(cat.id)} className={btnGhost + " w-full justify-center"}>
                <Plus size={12} /> Add problem to "{cat.name}"
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============ Contact ============ */

function ContactEditor() {
  const [data, setData] = useState<ContactInfo | null>(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { fetchContact().then(setData); }, []);

  const save = async () => {
    if (!data) return;
    setMsg(""); setErr("");
    const { error } = await supabase.from("contact_info").update({
      phone: data.phone, phonepe: data.phonepe, email: data.email,
      instagram_url: data.instagram_url, youtube_url: data.youtube_url,
      whatsapp_community_url: data.whatsapp_community_url, whatsapp_number: data.whatsapp_number,
    }).eq("id", data.id);
    if (error) setErr(error.message); else setMsg("Saved ✓");
  };

  if (!data) return <div className="text-muted-foreground">Loading…</div>;

  const fields: [keyof ContactInfo, string][] = [
    ["phone", "Phone"], ["whatsapp_number", "WhatsApp Number (with country code)"],
    ["phonepe", "PhonePe"], ["email", "Email"],
    ["instagram_url", "Instagram URL"], ["youtube_url", "YouTube URL"],
    ["whatsapp_community_url", "WhatsApp Community URL"],
  ];

  return (
    <div className={cardCls + " space-y-4"}>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([k, label]) => (
          <div key={k}>
            <label className={labelCls}>{label}</label>
            <input className={inputCls + " mt-1"}
                   value={(data[k] as string) ?? ""}
                   onChange={(e) => setData({ ...data, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />
      <button onClick={save} className={btnPrimary}><Save size={14} /> Save Contact</button>
    </div>
  );
}

/* ============ Password ============ */

function PasswordEditor() {
  const [pwd, setPwd] = useState(""); const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  const update = async () => {
    setMsg(""); setErr("");
    if (pwd.length < 6) return setErr("Password must be at least 6 characters.");
    if (pwd !== confirm) return setErr("Passwords don't match.");
    const { error } = await supabase.auth.updateUser({ password: pwd });
    if (error) setErr(error.message); else { setMsg("Password updated ✓"); setPwd(""); setConfirm(""); }
  };

  return (
    <div className={cardCls + " max-w-md space-y-4"}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><KeyRound size={14} /> Change your admin password</div>
      <div><label className={labelCls}>New Password</label><input type="password" className={inputCls + " mt-1"} value={pwd} onChange={(e) => setPwd(e.target.value)} /></div>
      <div><label className={labelCls}>Confirm Password</label><input type="password" className={inputCls + " mt-1"} value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />
      <button onClick={update} className={btnPrimary}><Save size={14} /> Update Password</button>
    </div>
  );
}
