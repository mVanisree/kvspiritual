import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAbout, fetchContact, fetchCourses, fetchProblemCategories, fetchProblems, fetchTestimonials,
  fetchVideoTestimonials, fetchCertifications, fetchSetting, fetchSettings, fetchProducts,
  toEmbedUrl,
  type AboutContent, type ContactInfo, type Course, type Problem, type ProblemCategory, type Testimonial,
  type VideoTestimonial, type Certification, type Product,
} from "@/lib/queries";
import { Plus, Trash2, Save, KeyRound, Star, Upload, X } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

type Tab =
  | "about" | "courses" | "testimonials" | "videos" | "products"
  | "problems" | "certifications" | "footer" | "sticky" | "contact" | "password";

const TABS: { id: Tab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "courses", label: "Courses" },
  { id: "testimonials", label: "Testimonials" },
  { id: "videos", label: "Video Testimonials" },
  { id: "products", label: "Store / Products" },
  { id: "problems", label: "Problems" },
  { id: "certifications", label: "Certifications" },
  { id: "footer", label: "Footer" },
  { id: "sticky", label: "Sticky Footer" },
  { id: "contact", label: "Contact" },
  { id: "password", label: "Password" },
];

function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("about");

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-indigo-deep">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your KV Spiritual website content.</p>

      <div className="mt-6 -mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0 sm:gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-smooth ${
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
        {tab === "products" && <ProductsEditor />}
        {tab === "problems" && <ProblemsEditor />}
        {tab === "certifications" && <CertificationsEditor />}
        {tab === "footer" && <FooterEditor />}
        {tab === "sticky" && <StickyFooterEditor />}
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
  const [loaded, setLoaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  useEffect(() => {
    fetchAbout().then((d) => {
      setData(d ?? { id: "", founder_name: "", description: "", photo_url: null });
      setLoaded(true);
    });
  }, []);

  const uploadPhoto = async (file: File) => {
    setErr(""); setMsg("");
    if (!file.type.startsWith("image/")) { setErr("Please select an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setErr("Image must be under 5MB."); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `about/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("site-images").upload(path, file, { upsert: false });
      if (upErr) { setErr(upErr.message); return; }
      const { data: { publicUrl } } = supabase.storage.from("site-images").getPublicUrl(path);
      setData((d) => (d ? { ...d, photo_url: publicUrl } : d));
      setMsg("Photo uploaded ✓");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!data) return;
    setMsg(""); setErr("");
    if (data.id) {
      const { error } = await supabase.from("about_content")
        .update({
          founder_name: data.founder_name,
          description: data.description,
          photo_url: data.photo_url,
        })
        .eq("id", data.id);
      if (error) { setErr(error.message); return; }
    } else {
      const { data: inserted, error } = await supabase.from("about_content")
        .insert({
          founder_name: data.founder_name || "Founder",
          description: data.description || "",
          photo_url: data.photo_url,
        })
        .select()
        .single();
      if (error) { setErr(error.message); return; }
      if (inserted) setData(inserted as AboutContent);
    }
    setMsg("Saved ✓");
  };

  if (!loaded || !data) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <div className={cardCls + " space-y-5"}>
      <div>
        <label className={labelCls}>Founder Name</label>
        <input className={inputCls + " mt-1"} value={data.founder_name}
               onChange={(e) => setData({ ...data, founder_name: e.target.value })} />
      </div>
      <div>
        <label className={labelCls}>Founder Photo</label>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {data.photo_url && (
            <div className="relative h-28 w-28 overflow-hidden rounded-xl border border-border">
              <img src={data.photo_url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setData({ ...data, photo_url: null })}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-destructive"
                aria-label="Remove photo"
              >
                <X size={12} />
              </button>
            </div>
          )}
          <label className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:border-gold hover:text-gold">
            {uploading ? "Uploading…" : (<><Upload size={16} /> {data.photo_url ? "Replace" : "Upload"}</>)}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadPhoto(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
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
    if (!c.price?.trim()) { setErr("Actual price is required."); return; }
    const { error } = await supabase.from("courses").update({
      level: c.level, tier: c.tier, name: c.name, duration: c.duration,
      price: c.price, strike_price: c.strike_price?.trim() ? c.strike_price : null,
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
            <div>
              <label className={labelCls}>Actual Price *</label>
              <input className={inputCls + " mt-1"} value={c.price} placeholder="₹1,999" onChange={(e) => update(c.id, { price: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Strike Price (optional)</label>
              <input className={inputCls + " mt-1"} value={c.strike_price ?? ""} placeholder="₹2,999" onChange={(e) => update(c.id, { strike_price: e.target.value })} />
            </div>
            <div className="lg:col-span-3"><label className={labelCls}>Name</label><input className={inputCls + " mt-1"} value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} /></div>
            <div className="lg:col-span-4"><label className={labelCls}>WhatsApp Message</label><input className={inputCls + " mt-1"} value={c.whatsapp_message} onChange={(e) => update(c.id, { whatsapp_message: e.target.value })} /></div>
            <div className="lg:col-span-4">
              <label className={labelCls}>Features (one per line — press Enter for new line)</label>
              <textarea rows={5} className={inputCls + " mt-1 font-mono text-sm"} value={c.features.join("\n")}
                        placeholder={"Feature 1\nFeature 2\nFeature 3"}
                        onChange={(e) => update(c.id, { features: e.target.value.split("\n") })} />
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
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const reload = () => fetchTestimonials().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<Testimonial>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const uploadPhoto = async (id: string, file: File) => {
    setErr(""); setMsg("");
    if (!file.type.startsWith("image/")) { setErr("Please select an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setErr("Image must be under 5MB."); return; }
    setUploadingId(id);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `testimonials/${id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("site-images").upload(path, file, { upsert: false });
      if (upErr) { setErr(upErr.message); return; }
      const { data: { publicUrl } } = supabase.storage.from("site-images").getPublicUrl(path);
      update(id, { photo_url: publicUrl });
      setMsg("Photo uploaded ✓");
    } finally {
      setUploadingId(null);
    }
  };

  const save = async (t: Testimonial) => {
    setMsg(""); setErr("");
    const { error } = await supabase.from("testimonials").update({
      name: t.name, location: t.location, message: t.message, rating: t.rating,
      photo_url: t.photo_url, sort_order: t.sort_order,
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
      <div className="flex flex-wrap justify-between gap-3">
        <Notice msg={msg} /> <Notice msg={err} kind="err" />
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Testimonial</button>
      </div>
      {items.length === 0 && (
        <div className={cardCls + " text-center text-muted-foreground"}>
          No testimonials yet. Click "Add Testimonial" to create the first one.
        </div>
      )}
      {items.map((t) => {
        const isUp = uploadingId === t.id;
        return (
          <div key={t.id} className={cardCls}>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className={labelCls}>Photo (optional)</label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {t.photo_url && (
                    <div className="relative h-20 w-20 overflow-hidden rounded-full border border-border">
                      <img src={t.photo_url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => update(t.id, { photo_url: null })}
                        className="absolute right-0 top-0 rounded-full bg-black/60 p-0.5 text-white hover:bg-destructive"
                        aria-label="Remove photo"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  )}
                  <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border-2 border-dashed border-border text-[10px] text-muted-foreground hover:border-gold hover:text-gold">
                    {isUp ? "…" : (<><Upload size={14} /> {t.photo_url ? "Replace" : "Upload"}</>)}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUp}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadPhoto(t.id, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
              <div><label className={labelCls}>Name</label><input className={inputCls + " mt-1"} value={t.name} onChange={(e) => update(t.id, { name: e.target.value })} /></div>
              <div><label className={labelCls}>Location</label><input className={inputCls + " mt-1"} value={t.location ?? ""} onChange={(e) => update(t.id, { location: e.target.value })} /></div>
              <div><label className={labelCls}>Rating (optional, 1-5)</label><input type="number" min={0} max={5} className={inputCls + " mt-1"} value={t.rating ?? ""} placeholder="—" onChange={(e) => update(t.id, { rating: e.target.value === "" ? null : Math.max(1, Math.min(5, +e.target.value)) })} /></div>
              <div className="sm:col-span-3"><label className={labelCls}>Message (optional)</label><textarea rows={4} className={inputCls + " mt-1"} value={t.message ?? ""} onChange={(e) => update(t.id, { message: e.target.value })} /></div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => save(t)} className={btnPrimary}><Save size={14} /> Save</button>
              <button onClick={() => remove(t.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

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
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => {
    fetchContact().then((d) => {
      setData(d ?? {
        id: "", phone: "", phonepe: null, email: "",
        instagram_url: null, youtube_url: null,
        whatsapp_community_url: null, whatsapp_number: "",
      });
      setLoaded(true);
    });
  }, []);

  const save = async () => {
    if (!data) return;
    setMsg(""); setErr("");
    const payload = {
      phone: data.phone || "", phonepe: data.phonepe, email: data.email || "",
      instagram_url: data.instagram_url, youtube_url: data.youtube_url,
      whatsapp_community_url: data.whatsapp_community_url,
      whatsapp_number: data.whatsapp_number || "",
    };
    if (data.id) {
      const { error } = await supabase.from("contact_info").update(payload).eq("id", data.id);
      if (error) { setErr(error.message); return; }
    } else {
      const { data: inserted, error } = await supabase.from("contact_info").insert(payload).select().single();
      if (error) { setErr(error.message); return; }
      if (inserted) setData(inserted as ContactInfo);
    }
    setMsg("Saved ✓");
  };

  if (!loaded || !data) return <div className="text-muted-foreground">Loading…</div>;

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

/* ============ Video Testimonials ============ */

function VideoTestimonialsEditor() {
  const [items, setItems] = useState<VideoTestimonial[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const reload = () => fetchVideoTestimonials().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<VideoTestimonial>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const validate = (url: string) => {
    if (!url.trim()) return "Video URL is required.";
    const e = toEmbedUrl(url);
    if (!e.src && !/^https?:\/\//i.test(url)) return "Enter a valid http(s) link.";
    return null;
  };

  const save = async (v: VideoTestimonial) => {
    setMsg(""); setErr("");
    const verr = validate(v.video_url);
    if (verr) return setErr(verr);
    const { error } = await supabase.from("video_testimonials").update({
      video_url: v.video_url, title: v.title, description: v.description, sort_order: v.sort_order,
    }).eq("id", v.id);
    if (error) setErr(error.message); else setMsg("Saved ✓");
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this video testimonial?")) return;
    const { error } = await supabase.from("video_testimonials").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const add = async () => {
    const { error } = await supabase.from("video_testimonials").insert({
      video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      title: "Student Story", description: "Their transformation journey…",
      sort_order: items.length + 1,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Paste any YouTube or Instagram link — it will embed automatically on the website.
        </p>
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Video</button>
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />

      {items.length === 0 && (
        <div className={cardCls + " text-center text-muted-foreground"}>
          No videos yet. Click "Add Video" to add the first transformation story.
        </div>
      )}

      {items.map((v) => {
        const embed = toEmbedUrl(v.video_url);
        return (
          <div key={v.id} className={cardCls}>
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
              <div className="space-y-3">
                <div>
                  <label className={labelCls}>Video URL (YouTube / Instagram)</label>
                  <input className={inputCls + " mt-1"} value={v.video_url}
                         onChange={(e) => update(v.id, { video_url: e.target.value })}
                         placeholder="https://www.youtube.com/watch?v=…" />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Detected: <span className="font-medium">{embed.kind}</span>
                    {!embed.src && " — will show a clickable preview link."}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Title (optional)</label>
                    <input className={inputCls + " mt-1"} value={v.title ?? ""}
                           onChange={(e) => update(v.id, { title: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Sort Order</label>
                    <input type="number" className={inputCls + " mt-1"} value={v.sort_order}
                           onChange={(e) => update(v.id, { sort_order: +e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Description (optional)</label>
                  <textarea rows={3} className={inputCls + " mt-1"} value={v.description ?? ""}
                            onChange={(e) => update(v.id, { description: e.target.value })} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => save(v)} className={btnPrimary}><Save size={14} /> Save</button>
                  <button onClick={() => remove(v.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-border bg-black">
                {embed.src ? (
                  <iframe src={embed.src} className="aspect-video w-full" allowFullScreen />
                ) : (
                  <div className="flex aspect-video items-center justify-center text-xs text-white/60">
                    Preview unavailable
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============ Certifications ============ */

function CertificationsEditor() {
  const [items, setItems] = useState<Certification[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const reload = () => fetchCertifications().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<Certification>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const save = async (c: Certification) => {
    setMsg(""); setErr("");
    const { error } = await supabase.from("certifications").update({
      title: c.title, subtitle: c.subtitle, icon: c.icon, sort_order: c.sort_order,
    }).eq("id", c.id);
    if (error) setErr(error.message); else setMsg("Saved ✓");
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this certification?")) return;
    const { error } = await supabase.from("certifications").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const add = async () => {
    const { error } = await supabase.from("certifications").insert({
      title: "New", subtitle: "Description…", icon: "🏅", sort_order: items.length + 1,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Manage trust badges shown on the homepage.</p>
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Certification</button>
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((c) => (
          <div key={c.id} className={cardCls + " space-y-3"}>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-grad text-2xl">{c.icon}</div>
              <div>
                <div className="font-display text-lg font-semibold text-indigo-deep">{c.title}</div>
                <div className="text-xs text-muted-foreground">{c.subtitle}</div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={labelCls}>Title</label><input className={inputCls + " mt-1"} value={c.title} onChange={(e) => update(c.id, { title: e.target.value })} /></div>
              <div><label className={labelCls}>Icon (emoji)</label><input className={inputCls + " mt-1"} value={c.icon} onChange={(e) => update(c.id, { icon: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Subtitle</label><input className={inputCls + " mt-1"} value={c.subtitle} onChange={(e) => update(c.id, { subtitle: e.target.value })} /></div>
              <div><label className={labelCls}>Order</label><input type="number" className={inputCls + " mt-1"} value={c.sort_order} onChange={(e) => update(c.id, { sort_order: +e.target.value })} /></div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => save(c)} className={btnPrimary}><Save size={14} /> Save</button>
              <button onClick={() => remove(c.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ Footer Trust Text ============ */

function FooterEditor() {
  const [text, setText] = useState<string>("");
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  useEffect(() => {
    fetchSetting("footer_trust_text").then((v) => {
      setText(v ?? "");
      setLoaded(true);
    });
  }, []);

  const save = async () => {
    setMsg(""); setErr("");
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: "footer_trust_text", value: text }, { onConflict: "key" });
    if (error) setErr(error.message); else setMsg("Footer text updated ✓");
  };

  if (!loaded) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <div className={cardCls + " max-w-2xl space-y-4"}>
      <div>
        <label className={labelCls}>Footer Trust Text</label>
        <p className="mt-1 text-xs text-muted-foreground">
          Shown at the very bottom of every page (e.g. © KV Spiritual · MSME Reg. · ISO Cert. · …).
        </p>
        <textarea rows={3} className={inputCls + " mt-2"} value={text}
                  onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="rounded-xl border border-border bg-secondary/30 p-4 text-center text-xs text-muted-foreground">
        Preview: <span className="text-foreground">{text || "—"}</span>
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />
      <button onClick={save} className={btnPrimary}><Save size={14} /> Save Footer Text</button>
    </div>
  );
}

/* ============ Products / Store ============ */

function ProductsEditor() {
  const [items, setItems] = useState<Product[]>([]);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const reload = () => fetchProducts().then(setItems);
  useEffect(() => { reload(); }, []);

  const update = (id: string, patch: Partial<Product>) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const uploadImage = async (productId: string, file: File) => {
    setErr(""); setMsg("");
    if (!file.type.startsWith("image/")) { setErr("Please select an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setErr("Image must be under 5MB."); return; }
    setUploadingId(productId);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${productId}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
      if (upErr) { setErr(upErr.message); return; }
      const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(path);
      const cur = items.find((x) => x.id === productId);
      if (!cur) return;
      const existing = (cur.image_urls && cur.image_urls.length > 0) ? cur.image_urls : (cur.image_url ? [cur.image_url] : []);
      const next = [...existing, publicUrl].slice(0, 3);
      update(productId, { image_urls: next, image_url: next[0] ?? "" });
      setMsg("Image uploaded ✓");
    } finally {
      setUploadingId(null);
    }
  };

  const removeImage = (productId: string, idx: number) => {
    const cur = items.find((x) => x.id === productId);
    if (!cur) return;
    const list = (cur.image_urls && cur.image_urls.length > 0) ? cur.image_urls : (cur.image_url ? [cur.image_url] : []);
    const next = list.filter((_, i) => i !== idx);
    update(productId, { image_urls: next, image_url: next[0] ?? "" });
  };

  const save = async (p: Product) => {
    setMsg(""); setErr("");
    const imgs = (p.image_urls && p.image_urls.length > 0) ? p.image_urls : (p.image_url ? [p.image_url] : []);
    if (!p.title?.trim()) { setErr("Title is required."); return; }
    if (!p.description?.trim()) { setErr("Description is required."); return; }
    if (!p.price?.trim()) { setErr("Price is required."); return; }
    if (imgs.length < 1) { setErr("At least 1 image is required."); return; }
    if (imgs.length > 3) { setErr("Maximum 3 images allowed."); return; }
    const { error } = await supabase.from("products").update({
      image_url: imgs[0], image_urls: imgs,
      title: p.title, description: p.description,
      price: p.price.trim(),
      strike_price: p.strike_price?.trim() ? p.strike_price.trim() : null,
      feedback: p.feedback ?? "", rating: (p.rating ?? null) as number,
      whatsapp_number: p.whatsapp_number?.trim() || null,
      whatsapp_message: p.whatsapp_message?.trim() || null,
      sort_order: p.sort_order,
    }).eq("id", p.id);
    if (error) setErr(error.message); else setMsg(`Saved "${p.title}" ✓`);
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) setErr(error.message); else reload();
  };
  const add = async () => {
    const { error } = await supabase.from("products").insert({
      title: "New Product",
      description: "Short product description…",
      price: "",
      image_urls: [],
      sort_order: items.length + 1,
    });
    if (error) setErr(error.message); else reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Upload 1–3 images per product. Buy Now button opens WhatsApp with the product name.
        </p>
        <button onClick={add} className={btnPrimary}><Plus size={14} /> Add Product</button>
      </div>
      <Notice msg={msg} /> <Notice msg={err} kind="err" />

      {items.length === 0 && (
        <div className={cardCls + " text-center text-muted-foreground"}>
          No products yet. Click "Add Product" to create the first one.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {items.map((p) => {
          const imgs = (p.image_urls && p.image_urls.length > 0) ? p.image_urls : (p.image_url ? [p.image_url] : []);
          const isUploading = uploadingId === p.id;
          return (
            <div key={p.id} className={cardCls + " space-y-3"}>
              <div>
                <label className={labelCls}>Images ({imgs.length}/3) *</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {imgs.map((url, i) => (
                    <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl border border-border">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(p.id, i)}
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-destructive"
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {imgs.length < 3 && (
                    <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:border-gold hover:text-gold">
                      {isUploading ? "Uploading…" : (<><Upload size={16} /> Upload</>)}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isUploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadImage(p.id, f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className={labelCls}>Title *</label>
                <input className={inputCls + " mt-1"} value={p.title}
                       onChange={(e) => update(p.id, { title: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Description *</label>
                <textarea rows={2} className={inputCls + " mt-1"} value={p.description}
                          onChange={(e) => update(p.id, { description: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Feedback (optional)</label>
                <input className={inputCls + " mt-1"} value={p.feedback ?? ""}
                       onChange={(e) => update(p.id, { feedback: e.target.value })} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Price *</label>
                  <input className={inputCls + " mt-1"} value={p.price ?? ""}
                         placeholder="₹1,999"
                         onChange={(e) => update(p.id, { price: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Strike Price (optional)</label>
                  <input className={inputCls + " mt-1"} value={p.strike_price ?? ""}
                         placeholder="₹3,999"
                         onChange={(e) => update(p.id, { strike_price: e.target.value })} />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Rating (optional, 1-5)</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input type="number" min={0} max={5} className={inputCls + " w-20"}
                           value={p.rating ?? ""}
                           placeholder="—"
                           onChange={(e) => update(p.id, { rating: e.target.value === "" ? null : Math.max(1, Math.min(5, +e.target.value)) })} />
                    <div className="flex gap-0.5 text-gold">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={16} fill={i < (p.rating ?? 0) ? "currentColor" : "none"}
                              className={i < (p.rating ?? 0) ? "" : "text-muted-foreground/30"} />
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Sort Order</label>
                  <input type="number" className={inputCls + " mt-1"} value={p.sort_order}
                         onChange={(e) => update(p.id, { sort_order: +e.target.value })} />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-border bg-secondary/30 p-3">
                <div>
                  <label className={labelCls}>Buy Now WhatsApp Number</label>
                  <input className={inputCls + " mt-1"} value={p.whatsapp_number ?? ""}
                         placeholder="7036031795 (default)"
                         onChange={(e) => update(p.id, { whatsapp_number: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Buy Now Message Template</label>
                  <input className={inputCls + " mt-1"} value={p.whatsapp_message ?? ""}
                         placeholder={`Hi I want to buy ${p.title}`}
                         onChange={(e) => update(p.id, { whatsapp_message: e.target.value })} />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button onClick={() => save(p)} className={btnPrimary}><Save size={14} /> Save</button>
                <button onClick={() => remove(p.id)} className={btnDanger}><Trash2 size={12} /> Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============ Sticky Promo Footer ============ */

const STICKY_KEYS = [
  "sticky_enabled",
  "sticky_program",
  "sticky_price",
  "sticky_end_at",
  "sticky_button_text",
  "sticky_button_link",
];

type StickyForm = {
  enabled: boolean;
  program: string;
  price: string;
  endAt: string; // datetime-local string (no timezone)
  buttonText: string;
  buttonLink: string;
};

// Convert ISO string ↔ datetime-local input value (YYYY-MM-DDTHH:mm)
function isoToLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}
function localInputToIso(local: string): string {
  if (!local) return "";
  const d = new Date(local);
  if (!Number.isFinite(d.getTime())) return "";
  return d.toISOString();
}

function StickyFooterEditor() {
  const [form, setForm] = useState<StickyForm | null>(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings(STICKY_KEYS).then((s) => {
      setForm({
        enabled: (s.sticky_enabled ?? "false").toLowerCase() === "true",
        program: s.sticky_program ?? "",
        price: s.sticky_price ?? "",
        endAt: isoToLocalInput(s.sticky_end_at ?? ""),
        buttonText: s.sticky_button_text ?? "Enroll Now",
        buttonLink: s.sticky_button_link ?? "",
      });
    });
  }, []);

  const update = (patch: Partial<StickyForm>) =>
    setForm((f) => (f ? { ...f, ...patch } : f));

  const save = async () => {
    if (!form) return;
    setMsg(""); setErr("");
    if (form.enabled && !form.program.trim()) { setErr("Program name is required when enabled."); return; }
    if (form.enabled && !form.buttonText.trim()) { setErr("Button text is required when enabled."); return; }
    if (form.enabled && !form.buttonLink.trim()) { setErr("Button link is required when enabled."); return; }

    setSaving(true);
    try {
      const rows = [
        { key: "sticky_enabled", value: form.enabled ? "true" : "false" },
        { key: "sticky_program", value: form.program },
        { key: "sticky_price", value: form.price },
        { key: "sticky_end_at", value: localInputToIso(form.endAt) },
        { key: "sticky_button_text", value: form.buttonText },
        { key: "sticky_button_link", value: form.buttonLink },
      ];
      const { error } = await supabase
        .from("site_settings")
        .upsert(rows, { onConflict: "key" });
      if (error) setErr(error.message); else setMsg("Sticky footer settings saved ✓");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="text-muted-foreground">Loading…</div>;

  const endPreview = form.endAt
    ? new Date(localInputToIso(form.endAt)).toLocaleString()
    : "—";

  return (
    <div className={cardCls + " max-w-3xl space-y-5"}>
      <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-secondary/30 p-4">
        <div>
          <p className="font-semibold text-foreground">Show sticky footer on website</p>
          <p className="text-xs text-muted-foreground">
            Toggle off to hide the bar without losing your settings.
          </p>
        </div>
        <label className="relative inline-flex shrink-0 cursor-pointer items-center">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={form.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
          />
          <div className="h-7 w-12 rounded-full bg-muted transition peer-checked:bg-gold-grad" />
          <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelCls}>Program / Offer Name</label>
          <input className={inputCls + " mt-1"} value={form.program}
                 placeholder="e.g. Spiritual Mastery Program"
                 onChange={(e) => update({ program: e.target.value })} />
        </div>
        <div>
          <label className={labelCls}>Price</label>
          <input className={inputCls + " mt-1"} value={form.price}
                 placeholder="₹1,999"
                 onChange={(e) => update({ price: e.target.value })} />
        </div>
        <div>
          <label className={labelCls}>Countdown Ends At</label>
          <input
            type="datetime-local"
            className={inputCls + " mt-1"}
            value={form.endAt}
            onChange={(e) => update({ endAt: e.target.value })}
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Bar auto-hides once timer reaches zero. Leave blank to hide the timer.
          </p>
        </div>
        <div>
          <label className={labelCls}>Button Text</label>
          <input className={inputCls + " mt-1"} value={form.buttonText}
                 placeholder="Enroll Now"
                 onChange={(e) => update({ buttonText: e.target.value })} />
        </div>
        <div>
          <label className={labelCls}>Button Link (WhatsApp / checkout URL)</label>
          <input className={inputCls + " mt-1"} value={form.buttonLink}
                 placeholder="https://wa.me/917036031795?text=…"
                 onChange={(e) => update({ buttonLink: e.target.value })} />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-secondary/30 p-4 text-xs text-muted-foreground">
        <div><span className="font-medium text-foreground">Status:</span> {form.enabled ? "Visible on site" : "Hidden"}</div>
        <div><span className="font-medium text-foreground">Countdown ends:</span> {endPreview}</div>
      </div>

      <Notice msg={msg} /> <Notice msg={err} kind="err" />
      <button onClick={save} disabled={saving} className={btnPrimary + " disabled:opacity-50"}>
        <Save size={14} /> {saving ? "Saving…" : "Save Sticky Footer"}
      </button>
    </div>
  );
}
