"use client";

import { useEffect, useMemo, useState } from "react";
import { getAllDrafts, putDraft, removeDraft as deleteStoredDraft, type StoredDraft } from "@/lib/draft-store";

type Lang = "bn" | "en";
type Draft = StoredDraft;

const copy = {
  bn: {
    workspace: "ওয়ার্কস্পেস", dashboard: "ড্যাশবোর্ড", create: "পোস্ট তৈরি", drafts: "ড্রাফট", calendar: "পাবলিশিং প্ল্যান", history: "পোস্ট হিস্ট্রি", accounts: "অ্যাকাউন্ট", settings: "সেটিংস",
    welcome: "স্বাগতম", subtitle: "এক জায়গা থেকে আপনার সোশ্যাল কনটেন্ট গুছিয়ে নিন।", connected: "সংযুক্ত অ্যাকাউন্ট", saved: "সংরক্ষিত ড্রাফট", platforms: "প্ল্যাটফর্ম", newPost: "নতুন পোস্ট তৈরি করুন", choose: "প্ল্যাটফর্ম বেছে নিন", title: "পোস্টের শিরোনাম", caption: "ক্যাপশন / বিবরণ", tags: "হ্যাশট্যাগ", location: "লোকেশন", media: "ছবি বা ভিডিও", chooseFile: "ফাইল বেছে নিন", plan: "পোস্টের পরিকল্পনা", now: "এখন প্রকাশের জন্য প্রস্তুত করুন", later: "পরে প্রকাশের পরিকল্পনা", date: "তারিখ ও সময়", save: "ড্রাফট সংরক্ষণ", preview: "প্রিভিউ দেখুন", clear: "নতুন পোস্ট", recent: "সাম্প্রতিক ড্রাফট", noDrafts: "এখনও কোনো ড্রাফট নেই।", disclaimer: "স্বচ্ছতা: এই সংস্করণে পোস্ট ও ফাইল আপনার ডিভাইসের ব্রাউজারে থাকে। কোনো সোশ্যাল প্ল্যাটফর্মে পোস্ট প্রকাশ বা শিডিউল করা হয় না।", api: "প্রকৃত প্রকাশের জন্য প্রতিটি প্ল্যাটফর্মের অনুমোদিত API ও অ্যাকাউন্ট সংযোগ প্রয়োজন।", savedMsg: "ড্রাফট সংরক্ষিত হয়েছে।", required: "অন্তত একটি প্ল্যাটফর্ম ও একটি ক্যাপশন দিন।", previewTitle: "পোস্ট প্রিভিউ", direct: "API সংযোগ প্রয়োজন", manual: "ম্যানুয়াল শেয়ার", search: "খুঁজুন…", language: "ভাষা", theme: "থিম", dark: "ডার্ক", light: "লাইট", overview: "সারাংশ", delete: "মুছুন", edit: "সম্পাদনা", fileNone: "কোনো ফাইল নির্বাচন করা হয়নি", status: "প্রোটোটাইপ মোড", tip: "প্রথমে ড্রাফট তৈরি করুন। API সংযোগ যুক্ত হলে সমর্থিত প্ল্যাটফর্মে প্রকাশের সুবিধা চালু করা যাবে।"
  },
  en: {
    workspace: "WORKSPACE", dashboard: "Dashboard", create: "Create post", drafts: "Drafts", calendar: "Publishing plan", history: "Post history", accounts: "Accounts", settings: "Settings",
    welcome: "Welcome back", subtitle: "Plan and organize your social content from one workspace.", connected: "Connected accounts", saved: "Saved drafts", platforms: "Platforms", newPost: "Create a new post", choose: "Choose platforms", title: "Post title", caption: "Caption / description", tags: "Hashtags", location: "Location", media: "Photo or video", chooseFile: "Choose file", plan: "Publishing plan", now: "Prepare to publish now", later: "Plan for later", date: "Date and time", save: "Save draft", preview: "Preview post", clear: "New post", recent: "Recent drafts", noDrafts: "No drafts yet.", disclaimer: "Transparency: posts and files stay in this browser on this device. Nothing is published or scheduled to a social platform in this version.", api: "Real publishing requires approved platform APIs and account authorization.", savedMsg: "Draft saved.", required: "Choose at least one platform and add a caption.", previewTitle: "Post preview", direct: "API connection required", manual: "Manual sharing", search: "Search…", language: "Language", theme: "Theme", dark: "Dark", light: "Light", overview: "Overview", delete: "Delete", edit: "Edit", fileNone: "No file selected", status: "Prototype mode", tip: "Start by saving drafts. Publishing can be enabled for supported platforms after official API integrations are configured."
  }
};

const networks = [
  { id: "Facebook", icon: "f", color: "#1877f2", mode: "Pages API" },
  { id: "Instagram", icon: "◎", color: "#d9469b", mode: "Professional API" },
  { id: "YouTube", icon: "▶", color: "#ff0033", mode: "Video API" },
  { id: "TikTok", icon: "♪", color: "#111827", mode: "Approval required" },
  { id: "Telegram", icon: "➤", color: "#229ed9", mode: "Bot access" },
  { id: "WhatsApp", icon: "◉", color: "#20b86a", mode: "Status API unavailable" }
];

export default function Page() {
  const [lang, setLang] = useState<Lang>("bn");
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("dashboard");
  const [platforms, setPlatforms] = useState<string[]>(["Facebook", "Instagram"]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const t = copy[lang];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let saved = await getAllDrafts();
        if (saved.length === 0) {
          try {
            const legacy = localStorage.getItem("asmh-drafts-v1");
            if (legacy) {
              const oldDrafts = JSON.parse(legacy) as Draft[];
              for (const draft of oldDrafts) await putDraft(draft);
              saved = oldDrafts;
            }
          } catch { /* Keep the app usable if legacy browser data is unavailable. */ }
        }
        if (!cancelled) setDrafts(saved);
      } catch {
        if (!cancelled) setNotice(lang === "bn" ? "এই ব্রাউজারে ড্রাফট স্টোরেজ চালু করা যায়নি।" : "Draft storage is unavailable in this browser.");
      } finally { if (!cancelled) setStorageReady(true); }
    })();
    try { const savedLang = localStorage.getItem("asmh-lang"); if (savedLang === "bn" || savedLang === "en") setLang(savedLang); } catch {}
    try { const savedTheme = localStorage.getItem("asmh-theme"); if (savedTheme) setDark(savedTheme === "dark"); } catch {}
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { try { localStorage.setItem("asmh-lang", lang); } catch {} }, [lang]);
  useEffect(() => { try { localStorage.setItem("asmh-theme", dark ? "dark" : "light"); } catch {} }, [dark]);
  useEffect(() => { if (!file) { setPreviewUrl(""); return; } const u = URL.createObjectURL(file); setPreviewUrl(u); return () => URL.revokeObjectURL(u); }, [file]);

  const filteredDrafts = useMemo(() => drafts.filter(d => (d.title + " " + d.caption).toLowerCase().includes(query.toLowerCase())), [drafts, query]);
  const togglePlatform = (id: string) => setPlatforms(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const reset = () => { setTitle(""); setCaption(""); setHashtags(""); setLocation(""); setDate(""); setFile(null); setEditingId(null); setPlatforms(["Facebook", "Instagram"]); setNotice(""); setActive("create"); };
  const saveDraft = async () => {
    if (!platforms.length || !caption.trim()) { setNotice(t.required); return; }
    if (!storageReady) { setNotice(lang === "bn" ? "ড্রাফট স্টোরেজ প্রস্তুত হচ্ছে, একটু অপেক্ষা করুন।" : "Draft storage is still loading. Please wait."); return; }
    const previous = editingId ? drafts.find(d => d.id === editingId) : undefined;
    const item: Draft = { id: editingId || crypto.randomUUID(), title, caption, hashtags, location, platforms, date, fileName: file?.name || previous?.fileName || "", media: file || previous?.media, updatedAt: new Date().toISOString() };
    try {
      await putDraft(item);
      setDrafts(prev => [item, ...prev.filter(d => d.id !== item.id)]);
      setEditingId(null);
      setNotice(lang === "bn" ? (previous ? "ড্রাফট আপডেট হয়েছে।" : t.savedMsg) : (previous ? "Draft updated." : t.savedMsg));
      setActive("drafts");
    } catch {
      setNotice(lang === "bn" ? "ড্রাফট সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ খালি আছে কি না দেখুন।" : "Could not save the draft. Check available browser storage.");
    }
  };
  const loadDraft = (d: Draft) => {
    setEditingId(d.id); setTitle(d.title); setCaption(d.caption); setHashtags(d.hashtags); setLocation(d.location); setPlatforms(d.platforms); setDate(d.date);
    setFile(d.media ? new File([d.media], d.fileName || "saved-media", { type: d.media.type || "application/octet-stream" }) : null);
    setActive("create"); setNotice(d.fileName && !d.media ? (lang === "bn" ? "এই পুরোনো ড্রাফটের মিডিয়া ফাইল আবার নির্বাচন করুন।" : "Please reselect media for this older draft.") : "");
  };
  const removeDraft = async (id: string) => {
    try { await deleteStoredDraft(id); setDrafts(prev => prev.filter(d => d.id !== id)); }
    catch { setNotice(lang === "bn" ? "ড্রাফট মুছতে সমস্যা হয়েছে।" : "Could not delete the draft."); }
  };
  const isBn = lang === "bn";

  return (
    <main className={dark ? "app dark" : "app light"}>
      <style jsx global>{`
        *{box-sizing:border-box} body{margin:0;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Noto Sans Bengali",sans-serif}
        .app{min-height:100vh;display:flex;background:var(--bg);color:var(--text);--bg:#0b1020;--panel:#141b2d;--panel2:#101729;--text:#f3f5fb;--muted:#9aa6bd;--line:#27324a;--accent:#8b78ff;--accent2:#6e5bea}
        .app.light{--bg:#f4f6fb;--panel:#fff;--panel2:#f8f9fd;--text:#182033;--muted:#65718a;--line:#e1e6f0;--accent:#6d5ce7;--accent2:#5847cf}
        .sidebar{width:245px;padding:25px 16px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:22px;background:var(--panel2);flex-shrink:0}
        .brand{display:flex;align-items:center;gap:11px;font-weight:800;font-size:16px;letter-spacing:-.4px}.logo{width:38px;height:38px;border-radius:13px;background:linear-gradient(135deg,#a08cff,#5d4bd0);display:grid;place-items:center;color:white;font-weight:900;font-size:18px}
        .eyebrow{font-size:10px;letter-spacing:1.6px;color:var(--muted);font-weight:800;margin:8px 10px}
        .nav{display:flex;flex-direction:column;gap:5px}.nav button{border:0;background:transparent;color:var(--muted);text-align:left;padding:12px;border-radius:11px;cursor:pointer;font-size:13px;font-weight:650}.nav button.active,.nav button:hover{background:rgba(139,120,255,.14);color:var(--text)}.nav .ico{display:inline-block;width:26px;color:var(--accent)}
        .sidefoot{margin-top:auto;color:var(--muted);font-size:11px;line-height:1.6;padding:10px}
        .main{min-width:0;flex:1;padding:28px 34px 60px;max-width:1500px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:30px}.crumb{font-size:11px;color:var(--muted);font-weight:700;letter-spacing:1.3px}.topright{display:flex;gap:9px;align-items:center}
        button,.btn{cursor:pointer}.btn{border:1px solid var(--line);border-radius:10px;padding:10px 14px;background:var(--panel);color:var(--text);font-weight:700;font-size:12px}.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}.btn:hover{filter:brightness(1.08)}
        h1{font-size:29px;letter-spacing:-1px;margin:8px 0}.sub{color:var(--muted);font-size:13px;margin:0}
        .stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:24px 0}.stat,.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:19px}.stat small{color:var(--muted);font-size:11px}.stat strong{display:block;font-size:27px;margin:8px 0 2px}.stat span{color:#42c99a;font-size:11px}
        .sectionhead{display:flex;justify-content:space-between;align-items:center;margin:28px 0 14px}.sectionhead h2{font-size:17px;margin:0}.muted{color:var(--muted);font-size:12px}
        .platformgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:11px}.platform{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px 9px;text-align:center;min-width:0}.platform b{display:grid;place-items:center;margin:0 auto 9px;width:34px;height:34px;border-radius:11px;color:white;font-size:19px}.platform strong{font-size:11px;display:block}.platform small{display:block;color:var(--muted);font-size:9px;margin-top:5px}
        .grid2{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);gap:16px}.field{display:flex;flex-direction:column;gap:7px;margin:15px 0}.field label{font-size:12px;color:var(--muted);font-weight:700}.field input,.field textarea,.field select{width:100%;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:12px 13px;outline:none;font:inherit;font-size:13px}.field textarea{min-height:120px;resize:vertical}.field input:focus,.field textarea:focus{border-color:var(--accent)}
        .checks{display:flex;flex-wrap:wrap;gap:8px}.check{border:1px solid var(--line);background:var(--panel2);color:var(--muted);border-radius:9px;padding:9px 11px;font-size:11px;font-weight:700}.check.selected{border-color:var(--accent);color:var(--text);background:rgba(139,120,255,.14)}
        .filebox{border:1px dashed var(--line);border-radius:12px;padding:15px;background:var(--panel2)}.filebox input{padding:6px;border:0}.previewimg{width:100%;max-height:360px;object-fit:contain;border-radius:12px;background:#080b12}.previewtext{white-space:pre-wrap;line-height:1.65;font-size:13px}
        .notice{margin:15px 0;padding:12px 14px;border-radius:10px;background:rgba(139,120,255,.15);color:var(--text);font-size:12px;line-height:1.6}.draft{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;border-top:1px solid var(--line);padding:15px 0}.draft:first-child{border-top:0}.draft h3{margin:0 0 6px;font-size:14px}.draft p{margin:0;color:var(--muted);font-size:12px;line-height:1.5}.actions{display:flex;gap:7px;flex-shrink:0}.smallbtn{border:1px solid var(--line);background:transparent;color:var(--text);padding:7px 9px;border-radius:8px;font-size:11px}
        .empty{padding:28px;text-align:center;color:var(--muted);font-size:13px}.pill{display:inline-flex;padding:5px 8px;border-radius:20px;background:rgba(139,120,255,.15);color:var(--accent);font-size:10px;font-weight:800}
        @media(max-width:900px){.sidebar{width:205px}.main{padding:22px 20px}.platformgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:650px){.app{display:block;padding-bottom:70px}.sidebar{width:auto;position:sticky;top:0;z-index:5;padding:10px 12px;border-right:0;border-bottom:1px solid var(--line);display:block}.brand{font-size:14px}.logo{width:32px;height:32px}.eyebrow,.sidefoot{display:none}.nav{flex-direction:row;overflow-x:auto;margin-top:9px}.nav button{white-space:nowrap;padding:9px 10px;font-size:11px}.nav .ico{width:auto;margin-right:5px}.main{padding:19px 14px}.top{margin-bottom:20px;align-items:flex-start}.topright{flex-wrap:wrap;justify-content:flex-end}.topright .btn{padding:8px 9px;font-size:10px}h1{font-size:24px}.stats{gap:9px;margin:18px 0}.stat{padding:14px}.stat strong{font-size:22px}.grid2{grid-template-columns:1fr}.platformgrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.platform{padding:12px 5px}.sectionhead{margin-top:23px}}
      `}</style>
      <aside className="sidebar">
        <div className="brand"><div className="logo">A</div><div>All Social Media Hub<div className="muted" style={{fontSize:10,fontWeight:500}}>Creator workspace</div></div></div>
        <div><div className="eyebrow">{t.workspace}</div><nav className="nav">
          {([[ "dashboard","⌂",t.dashboard],["create","+ ",t.create],["drafts","▤",t.drafts],["calendar","◷",t.calendar],["history","↗",t.history],["accounts","◎",t.accounts],["settings","⚙",t.settings]] as string[][]).map(([id,ico,label])=><button key={id} className={active===id?"active":""} onClick={()=>setActive(id)}><span className="ico">{ico}</span>{label}</button>)}
        </nav></div>
        <div className="sidefoot"><span className="pill">{t.status}</span><p>All Social Media Hub · v1.0</p>Built for Android & Windows</div>
      </aside>
      <section className="main">
        <header className="top"><div><div className="crumb">ALL SOCIAL MEDIA HUB / {active.toUpperCase()}</div><h1>{active==="dashboard"?t.welcome:active==="create"?t.newPost:active==="drafts"?t.drafts:active==="calendar"?t.calendar:active==="history"?t.history:active==="accounts"?t.accounts:t.settings}</h1><p className="sub">{t.subtitle}</p></div><div className="topright"><button className="btn" onClick={()=>setLang(lang==="bn"?"en":"bn")}>{lang==="bn"?"বাংলা":"English"} / {lang==="bn"?"EN":"BN"}</button><button className="btn" onClick={()=>setDark(!dark)}>{dark?"☀":"☾"} {dark?t.light:t.dark}</button><button className="btn primary" onClick={reset}>＋ {t.create}</button></div></header>

        {active==="dashboard" && <>
          <div className="stats"><div className="stat"><small>{t.connected}</small><strong>0</strong><span>{t.api}</span></div><div className="stat"><small>{t.saved}</small><strong>{drafts.length}</strong><span>{t.recent}</span></div><div className="stat"><small>{t.platforms}</small><strong>6</strong><span>{t.direct}</span></div></div>
          <div className="sectionhead"><h2>{t.platforms}</h2><span className="muted">6 platforms</span></div>
          <div className="platformgrid">{networks.map(n=><div className="platform" key={n.id}><b style={{background:n.color}}>{n.icon}</b><strong>{n.id}</strong><small>{n.mode}</small></div>)}</div>
          <div className="sectionhead"><h2>{t.recent}</h2><button className="btn" onClick={()=>setActive("drafts")}>{t.drafts} →</button></div>
          <div className="card">{drafts.length===0?<div className="empty">{t.noDrafts}</div>:drafts.slice(0,3).map(d=><div className="draft" key={d.id}><div><h3>{d.title||d.caption.slice(0,54)}</h3><p>{d.platforms.join(" · ")} · {d.updatedAt}</p></div><button className="smallbtn" onClick={()=>loadDraft(d)}>{t.edit}</button></div>)}</div>
        </>}

        {active==="create" && <div className="grid2"><div className="card">
          <div className="sectionhead" style={{marginTop:0}}><h2>{t.choose}</h2><span className="muted">{platforms.length} selected</span></div>
          <div className="checks">{networks.map(n=><button key={n.id} className={"check "+(platforms.includes(n.id)?"selected":"")} onClick={()=>togglePlatform(n.id)}>{platforms.includes(n.id)?"✓ ":""}{n.id}</button>)}</div>
          <div className="field"><label>{t.title}</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder={isBn?"পোস্টের শিরোনাম লিখুন":"Enter post title"}/></div>
          <div className="field"><label>{t.caption} *</label><textarea value={caption} onChange={e=>setCaption(e.target.value)} placeholder={isBn?"আপনার পোস্টের বিবরণ লিখুন…":"Write your post caption…"}/></div>
          <div className="field"><label>{t.tags}</label><input value={hashtags} onChange={e=>setHashtags(e.target.value)} placeholder="#Nasheed #MonirCreationStudio"/></div>
          <div className="field"><label>{t.location}</label><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Dhaka, Bangladesh"/></div>
          <div className="field"><label>{t.media}</label><div className="filebox"><input type="file" accept="image/*,video/*" onChange={e=>setFile(e.target.files?.[0]||null)}/><div className="muted">{file?.name||t.fileNone}</div></div></div>
          <div className="field"><label>{t.plan}</label><select value={date?"later":"now"} onChange={e=>{if(e.target.value==="now")setDate("");}}><option value="now">{t.now}</option><option value="later">{t.later}</option></select></div>
          <div className="field"><label>{t.date}</label><input type="datetime-local" value={date} onChange={e=>setDate(e.target.value)}/></div>
          <div style={{display:"flex",gap:9,flexWrap:"wrap"}}><button className="btn primary" onClick={saveDraft}>{editingId ? (isBn ? "আপডেট করুন" : "Update draft") : t.save}</button><button className="btn" onClick={()=>setNotice(t.tip)}>{t.preview}</button><button className="btn" onClick={reset}>{t.clear}</button></div>
          {notice&&<div className="notice">{notice}</div>}
          <div className="notice">{t.disclaimer} {t.api}</div>
        </div><div className="card"><div className="sectionhead" style={{marginTop:0}}><h2>{t.previewTitle}</h2><span className="pill">{platforms[0]||"—"}</span></div>
          {previewUrl&&file?.type.startsWith("image/")?<img className="previewimg" src={previewUrl} alt="Selected media preview"/>:previewUrl&&file?.type.startsWith("video/")?<video className="previewimg" src={previewUrl} controls/>:<div className="empty">▧<p>{t.media}</p></div>}
          <h3 style={{fontSize:16,marginTop:18}}>{title||t.newPost}</h3><p className="previewtext">{caption||t.caption}</p><p className="previewtext" style={{color:"var(--accent)"}}>{hashtags}</p><p className="muted">{location}</p>
          <div className="notice">{t.tip}</div>
        </div></div>}

        {active==="drafts" && <div className="card"><div className="sectionhead" style={{marginTop:0}}><h2>{t.drafts} ({drafts.length})</h2><input aria-label={t.search} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} style={{maxWidth:230,background:"var(--panel2)",border:"1px solid var(--line)",borderRadius:9,padding:9,color:"var(--text)"}}/></div>
          {filteredDrafts.length===0?<div className="empty">{t.noDrafts}</div>:filteredDrafts.map(d=><div className="draft" key={d.id}><div><h3>{d.title||d.caption.slice(0,60)}</h3><p>{d.platforms.join(" · ")} · {d.updatedAt}</p><p>{d.caption.slice(0,150)}</p>{d.fileName&&<span className="muted">▧ {d.fileName}</span>}</div><div className="actions"><button className="smallbtn" onClick={()=>loadDraft(d)}>{t.edit}</button><button className="smallbtn" onClick={()=>removeDraft(d.id)}>{t.delete}</button></div></div>)}
        </div>}

        {active==="calendar" && <div className="card"><h2>{t.calendar}</h2>{drafts.filter(d=>d.date).length===0?<div className="empty">{isBn?"এখনও কোনো পরিকল্পিত পোস্ট নেই।":"No planned posts yet."}</div>:drafts.filter(d=>d.date).sort((a,b)=>a.date.localeCompare(b.date)).map(d=><div className="draft" key={d.id}><div><h3>{d.title||d.caption.slice(0,60)}</h3><p>{new Date(d.date).toLocaleString(lang==="bn"?"bn-BD":"en-US")} · {d.platforms.join(" · ")}</p></div><div className="actions"><button className="smallbtn" onClick={()=>loadDraft(d)}>{t.edit}</button><button className="smallbtn" onClick={()=>removeDraft(d.id)}>{t.delete}</button></div></div>)}<div className="notice">{t.disclaimer} {t.api}</div></div>}
        {active==="history" && <div className="card"><h2>{t.history}</h2><div className="empty">{isBn?"এখনও কোনো পোস্ট প্রকাশিত হয়নি।":"No posts have been published yet."}<p>{t.disclaimer}</p></div></div>}
        {active==="accounts" && <div className="card"><h2>{t.accounts}</h2><div className="platformgrid">{networks.map(n=><div className="platform" key={n.id}><b style={{background:n.color}}>{n.icon}</b><strong>{n.id}</strong><small>{t.direct}</small><p className="muted">{n.mode}</p></div>)}</div><div className="notice">{t.api}</div></div>}
        {active==="settings" && <div className="card"><h2>{t.settings}</h2><div className="field"><label>{t.language}</label><select value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="bn">বাংলা</option><option value="en">English</option></select></div><div className="field"><label>{t.theme}</label><select value={dark?"dark":"light"} onChange={e=>setDark(e.target.value==="dark")}><option value="dark">{t.dark}</option><option value="light">{t.light}</option></select></div><div className="notice">{t.disclaimer}</div></div>}
        <footer className="muted" style={{textAlign:"center",padding:"30px 0 0"}}>All Social Media Hub · v1.0 · বাংলা / English</footer>
      </section>
    </main>
  );
}
