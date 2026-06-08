import { useState, useEffect } from "react";
import { Plus, X, Home, List, Target, TrendingUp, Trash2, Edit3, Check, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─── UTILS ────────────────────────────────────────────────────────────────────

const fmt      = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
const fmtFull  = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR",minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const todayStr = () => new Date().toISOString().split("T")[0];
const uid      = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const MONTHS_S = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
const MONTHS_L = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

const getActual  = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };
const shiftMonth = (key,delta) => { const [y,m]=key.split("-").map(Number); const d=new Date(y,m-1+delta,1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };
const labelFull  = key => { const [y,m]=key.split("-"); return `${MONTHS_L[+m-1]} ${y}`; };
const labelShort = key => { const [y,m]=key.split("-"); return `${MONTHS_S[+m-1].toUpperCase()} ${y}`; };
const fmtDate    = d => new Date(d+"T12:00:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"short"});

// ─── STORAGE — fonctionne en artifact Claude ET en PWA déployée ───────────────
const store = {
  get: async key => {
    if (typeof window !== "undefined" && window.storage) {
      try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; } catch {}
    }
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
  },
  set: async (key, val) => {
    if (typeof window !== "undefined" && window.storage) {
      try { await window.storage.set(key, JSON.stringify(val)); } catch {}
    }
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  },
};

// ─── CONSTANTES ───────────────────────────────────────────────────────────────

const CATS = [
  {id:"alimentation",    label:"Alimentation",   emoji:"🍽️", color:"#f59e0b"},
  {id:"loisirs",         label:"Loisirs",         emoji:"🎉", color:"#a78bfa"},
  {id:"abonnements",     label:"Abonnements",     emoji:"📱", color:"#60a5fa"},
  {id:"shopping",        label:"Shopping",        emoji:"🛍️", color:"#f472b6"},
  {id:"sante",           label:"Santé",           emoji:"💊", color:"#34d399"},
  {id:"logement",        label:"Logement",        emoji:"🏠", color:"#fb923c"},
  {id:"investissements", label:"Investissements", emoji:"📈", color:"#22d3ee"},
];
const CAT_MAP = Object.fromEntries(CATS.map(c=>[c.id,c]));

const ASSET_TYPES = {
  bank:       {label:"Banque & Épargne",   emoji:"🏦",color:"#60a5fa"},
  investment: {label:"Investissements",    emoji:"📊",color:"#22d3ee"},
  vehicle:    {label:"Véhicules & Objets", emoji:"🚗",color:"#a78bfa"},
};

const DEFAULT_BUDGETS = {alimentation:400,loisirs:150,abonnements:80,shopping:200,sante:50,logement:800,investissements:300};

// ─── DONNÉES DÉMO ─────────────────────────────────────────────────────────────

const DEMO_TX = () => [
  {id:uid(),date:"2026-06-01",amount:800,  category:"logement",        label:"Loyer juin",           type:"expense"},
  {id:uid(),date:"2026-06-02",amount:2200, category:null,              label:"Salaire alternance",    type:"income"},
  {id:uid(),date:"2026-06-03",amount:65.4, category:"alimentation",    label:"Courses Leclerc",       type:"expense"},
  {id:uid(),date:"2026-06-04",amount:14.99,category:"abonnements",     label:"Netflix",               type:"expense"},
  {id:uid(),date:"2026-06-04",amount:9.99, category:"abonnements",     label:"Spotify",               type:"expense"},
  {id:uid(),date:"2026-06-05",amount:45,   category:"loisirs",         label:"Restaurant",            type:"expense"},
  {id:uid(),date:"2026-06-06",amount:300,  category:"investissements", label:"Virement PEA",          type:"expense"},
  {id:uid(),date:"2026-06-07",amount:89,   category:"shopping",        label:"Pull Zara",             type:"expense"},
  {id:uid(),date:"2026-06-08",amount:28.5, category:"alimentation",    label:"Restaurant midi",       type:"expense"},
  {id:uid(),date:"2026-05-01",amount:800,  category:"logement",        label:"Loyer mai",             type:"expense"},
  {id:uid(),date:"2026-05-02",amount:2200, category:null,              label:"Salaire alternance",    type:"income"},
  {id:uid(),date:"2026-05-04",amount:120,  category:"alimentation",    label:"Courses semaine",       type:"expense"},
  {id:uid(),date:"2026-05-08",amount:55,   category:"loisirs",         label:"Cinéma + restaurant",   type:"expense"},
  {id:uid(),date:"2026-05-10",amount:14.99,category:"abonnements",     label:"Netflix",               type:"expense"},
  {id:uid(),date:"2026-05-15",amount:300,  category:"investissements", label:"Virement PEA",          type:"expense"},
  {id:uid(),date:"2026-05-20",amount:145,  category:"shopping",        label:"Shopping vêtements",    type:"expense"},
  {id:uid(),date:"2026-05-25",amount:35,   category:"sante",           label:"Pharmacie",             type:"expense"},
  {id:uid(),date:"2026-04-01",amount:800,  category:"logement",        label:"Loyer avril",           type:"expense"},
  {id:uid(),date:"2026-04-02",amount:2200, category:null,              label:"Salaire alternance",    type:"income"},
  {id:uid(),date:"2026-04-05",amount:95,   category:"alimentation",    label:"Courses",               type:"expense"},
  {id:uid(),date:"2026-04-12",amount:80,   category:"loisirs",         label:"Week-end Lyon",         type:"expense"},
  {id:uid(),date:"2026-04-14",amount:14.99,category:"abonnements",     label:"Netflix",               type:"expense"},
  {id:uid(),date:"2026-04-15",amount:300,  category:"investissements", label:"Virement PEA",          type:"expense"},
  {id:uid(),date:"2026-04-20",amount:60,   category:"sante",           label:"Médecin + pharmacie",   type:"expense"},
  {id:uid(),date:"2026-03-01",amount:800,  category:"logement",        label:"Loyer mars",            type:"expense"},
  {id:uid(),date:"2026-03-02",amount:2200, category:null,              label:"Salaire alternance",    type:"income"},
  {id:uid(),date:"2026-03-10",amount:110,  category:"alimentation",    label:"Courses + restos",      type:"expense"},
  {id:uid(),date:"2026-03-15",amount:300,  category:"investissements", label:"Virement PEA",          type:"expense"},
  {id:uid(),date:"2026-03-18",amount:170,  category:"shopping",        label:"Shopping",              type:"expense"},
  {id:uid(),date:"2026-02-01",amount:800,  category:"logement",        label:"Loyer février",         type:"expense"},
  {id:uid(),date:"2026-02-02",amount:2200, category:null,              label:"Salaire alternance",    type:"income"},
  {id:uid(),date:"2026-02-14",amount:85,   category:"loisirs",         label:"Saint-Valentin",        type:"expense"},
  {id:uid(),date:"2026-02-15",amount:300,  category:"investissements", label:"Virement PEA",          type:"expense"},
  {id:uid(),date:"2026-02-20",amount:90,   category:"alimentation",    label:"Courses",               type:"expense"},
];

const DEMO_PAT = [
  {id:"p1",type:"bank",      name:"Compte courant",  value:3200},
  {id:"p2",type:"bank",      name:"Livret A",         value:8500},
  {id:"p3",type:"investment",name:"PEA",              value:4200},
  {id:"p4",type:"investment",name:"Crypto (BTC/ETH)", value:1800},
  {id:"p5",type:"vehicle",   name:"Voiture",          value:12000},
];

// ─── CSS ──────────────────────────────────────────────────────────────────────

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;background:#07090f;}
  ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:#1e293b;border-radius:2px;}
  .app{font-family:'Plus Jakarta Sans',sans-serif;background:#07090f;color:#e2e8f0;min-height:100%;min-height:100dvh;max-width:460px;margin:0 auto;padding-bottom:92px;position:relative;}
  .hdr{padding:18px 18px 14px;display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid rgba(255,255,255,0.05);}
  .logo{font-family:'Fraunces',serif;font-size:30px;font-weight:700;color:#f0b429;letter-spacing:-1px;line-height:1;}
  .mnav{display:flex;align-items:center;gap:6px;margin-top:6px;}
  .mnav-btn{background:none;border:none;cursor:pointer;color:#475569;display:flex;padding:2px;transition:color 0.15s;}
  .mnav-btn:hover:not(:disabled){color:#f0b429;}
  .mnav-btn:disabled{opacity:0.2;cursor:default;}
  .mnav-lbl{font-family:'Fira Code',monospace;font-size:11px;color:#f0b429;min-width:80px;text-align:center;}
  .pat-lbl{font-size:10px;color:#2d3f59;text-transform:uppercase;letter-spacing:1px;text-align:right;}
  .pat-val{font-family:'Fira Code',monospace;font-size:22px;color:#f0b429;font-weight:500;text-align:right;}
  .content{padding:0 16px;}
  .sec{margin-top:14px;}
  .stitle{font-size:10px;color:#334155;text-transform:uppercase;letter-spacing:1px;font-weight:700;margin-bottom:10px;}
  .card{background:#0c1120;border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:16px;}
  .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;}
  .kpi-lbl{font-size:9px;color:#334155;text-transform:uppercase;letter-spacing:0.8px;font-weight:700;margin-bottom:4px;}
  .kpi-val{font-family:'Fira Code',monospace;font-size:17px;font-weight:500;}
  .green{color:#22c55e;}.red{color:#f43f5e;}.gold{color:#f0b429;}
  .past-banner{display:flex;align-items:center;justify-content:center;gap:6px;background:rgba(240,180,41,0.08);border:1px solid rgba(240,180,41,0.15);border-radius:10px;padding:8px 14px;margin-top:14px;font-size:12px;color:#f0b429;font-weight:600;}
  .tabs{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:460px;background:#0c1120;border-top:1px solid rgba(255,255,255,0.07);display:flex;padding:6px 0 18px;z-index:100;}
  .tab{flex:1;background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;color:#2d3f59;padding:8px 0;transition:color 0.15s;}
  .tab.on{color:#f0b429;}
  .tab span{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;}
  .fab{position:fixed;bottom:90px;right:max(16px,calc(50vw - 214px));width:50px;height:50px;border-radius:50%;background:#f0b429;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#07090f;box-shadow:0 4px 20px rgba(240,180,41,0.4);z-index:99;transition:transform 0.18s;}
  .fab:hover{transform:scale(1.1);}
  .overlay{position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(5px);z-index:200;display:flex;align-items:flex-end;justify-content:center;}
  .modal{background:#0c1120;border:1px solid rgba(255,255,255,0.1);border-radius:20px 20px 0 0;padding:24px 18px 36px;width:100%;max-width:460px;max-height:90dvh;overflow-y:auto;}
  .mhdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;}
  .mtitle{font-family:'Fraunces',serif;font-size:20px;color:#f0b429;font-weight:700;}
  .xbtn{background:none;border:none;cursor:pointer;color:#334155;display:flex;}
  .fg{margin-bottom:14px;}
  .fl{display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:#334155;font-weight:700;margin-bottom:6px;}
  .fi{width:100%;background:#070a14;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:11px 13px;color:#e2e8f0;font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;outline:none;transition:border-color 0.15s;-webkit-appearance:none;}
  .fi:focus{border-color:rgba(240,180,41,0.45);}
  .fi option{background:#0c1120;}
  .ttog{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
  .tbtn{padding:11px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:transparent;font-family:'Plus Jakarta Sans',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.15s;color:#334155;}
  .tbtn.exp{background:rgba(244,63,94,0.12);border-color:rgba(244,63,94,0.5);color:#f43f5e;}
  .tbtn.inc{background:rgba(34,197,94,0.12);border-color:rgba(34,197,94,0.5);color:#22c55e;}
  .bmain{width:100%;padding:14px;background:#f0b429;border:none;border-radius:10px;color:#07090f;font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;font-weight:700;cursor:pointer;margin-top:6px;transition:opacity 0.2s;}
  .bmain:hover{opacity:0.9;}
  .trow{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.04);}
  .trow:last-child{border-bottom:none;}
  .tico{width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.04);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;}
  .tlbl{font-size:13px;font-weight:500;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .tdt{font-size:11px;color:#2d3f59;margin-top:2px;}
  .tamt{font-family:'Fira Code',monospace;font-size:13px;margin-left:auto;white-space:nowrap;flex-shrink:0;}
  .dbtn{background:none;border:none;cursor:pointer;color:#1e3249;padding:4px;transition:color 0.15s;flex-shrink:0;}
  .dbtn:hover{color:#f43f5e;}
  .pbar{height:5px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;margin-top:8px;}
  .pfill{height:100%;border-radius:3px;transition:width 0.5s;}
  .atag{display:inline-flex;align-items:center;gap:3px;background:rgba(244,63,94,0.12);color:#f43f5e;font-size:9px;font-weight:700;padding:2px 6px;border-radius:20px;text-transform:uppercase;letter-spacing:0.5px;}
  .ctt{background:#0c1120;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:7px 12px;font-family:'Fira Code',monospace;font-size:12px;color:#f0b429;}
  .new-month-content{text-align:center;padding:8px 0 16px;}
  .nm-icon{font-size:48px;margin-bottom:12px;}
  .nm-month{font-family:'Fraunces',serif;font-size:22px;color:#e2e8f0;margin-bottom:20px;}
  .nm-stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:20px;}
  .nm-stat{background:#070a14;border-radius:10px;padding:12px 8px;text-align:center;}
  .nm-stat-lbl{font-size:9px;color:#334155;text-transform:uppercase;letter-spacing:0.8px;font-weight:700;margin-bottom:4px;}
  .nm-stat-val{font-family:'Fira Code',monospace;font-size:15px;font-weight:500;}
  .nm-cats{margin-bottom:20px;}
  .nm-cat-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.04);}
  .nm-cat-row:last-child{border-bottom:none;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
  .anim{animation:fadeUp 0.22s ease;}
`;

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export default function FluxApp() {
  const [tab, setTab]               = useState("dashboard");
  const [tx, setTx]                 = useState(null);
  const [budgets, setBudgets]       = useState(DEFAULT_BUDGETS);
  const [patrimoine, setPatrimoine] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [viewMonth, setViewMonth]   = useState(getActual());

  const [showTx, setShowTx]         = useState(false);
  const [showAsset, setShowAsset]   = useState(false);
  const [editCat, setEditCat]       = useState(null);
  const [editBudVal, setEditBudVal] = useState("");

  // Nouveau mois modal
  const [showNewMonth, setShowNewMonth]     = useState(false);
  const [prevMonthKey, setPrevMonthKey]     = useState(null);

  const [txForm, setTxForm]       = useState({date:todayStr(),amount:"",category:"alimentation",label:"",type:"expense"});
  const [assetForm, setAssetForm] = useState({type:"bank",name:"",value:""});

  // ── Chargement ──────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const [txD, budD, patD, lastMonth] = await Promise.all([
        store.get("flux_tx"),
        store.get("flux_bud"),
        store.get("flux_pat"),
        store.get("flux_last_month"),
      ]);
      setTx(txD ?? DEMO_TX());
      setBudgets(budD ?? DEFAULT_BUDGETS);
      setPatrimoine(patD ?? DEMO_PAT);

      // Détection nouveau mois
      const actual = getActual();
      if (lastMonth && lastMonth < actual) {
        setPrevMonthKey(lastMonth);
        setShowNewMonth(true);
      }
      await store.set("flux_last_month", actual);
      setLoading(false);
    })();
  }, []);

  // ── Sauvegarde ──────────────────────────────────────────────────────────────
  const upTx  = d => { setTx(d);        store.set("flux_tx",  d); };
  const upBud = d => { setBudgets(d);   store.set("flux_bud", d); };
  const upPat = d => { setPatrimoine(d);store.set("flux_pat", d); };

  // ── Mois ────────────────────────────────────────────────────────────────────
  const actualMonth    = getActual();
  const isCurrentMonth = viewMonth === actualMonth;

  const prevMo = () => setViewMonth(m => shiftMonth(m, -1));
  const nextMo = () => { if (!isCurrentMonth) setViewMonth(m => shiftMonth(m, +1)); };

  // ── Données calculées ───────────────────────────────────────────────────────
  const allTx    = tx || [];
  const mTx      = allTx.filter(t => t.date.startsWith(viewMonth));
  const mExp     = mTx.filter(t => t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const mInc     = mTx.filter(t => t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalPat = (patrimoine||[]).reduce((s,a)=>s+a.value,0);

  const catSpend = Object.fromEntries(CATS.map(c=>[c.id,
    mTx.filter(t=>t.type==="expense"&&t.category===c.id).reduce((s,t)=>s+t.amount,0)
  ]));

  const now = new Date();
  const barData = Array.from({length:6},(_,i)=>{
    const d   = new Date(now.getFullYear(),now.getMonth()-5+i,1);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    return {
      month: MONTHS_S[d.getMonth()],
      total: Math.round(allTx.filter(t=>t.date.startsWith(key)&&t.type==="expense").reduce((s,t)=>s+t.amount,0)),
      isCurrent: key===viewMonth,
    };
  });
  const donutData = CATS.filter(c=>catSpend[c.id]>0).map(c=>({name:c.label,value:catSpend[c.id],color:c.color}));

  // ── Bilan du mois précédent (pour le modal) ──────────────────────────────
  const prevMonthTx   = prevMonthKey ? allTx.filter(t=>t.date.startsWith(prevMonthKey)) : [];
  const prevMonthExp  = prevMonthTx.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const prevMonthInc  = prevMonthTx.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const prevTopCats   = CATS
    .map(c=>({...c,spent:prevMonthTx.filter(t=>t.type==="expense"&&t.category===c.id).reduce((s,t)=>s+t.amount,0)}))
    .filter(c=>c.spent>0)
    .sort((a,b)=>b.spent-a.spent)
    .slice(0,3);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const addTx = () => {
    if (!txForm.amount||!txForm.label) return;
    upTx([{...txForm,id:uid(),amount:parseFloat(txForm.amount)},...allTx]);
    setShowTx(false);
    setTxForm({date:todayStr(),amount:"",category:"alimentation",label:"",type:"expense"});
  };

  const addAsset = () => {
    if (!assetForm.name||!assetForm.value) return;
    upPat([...(patrimoine||[]),{...assetForm,id:uid(),value:parseFloat(assetForm.value)}]);
    setShowAsset(false);
    setAssetForm({type:"bank",name:"",value:""});
  };

  const saveBudEdit = () => {
    const v = parseFloat(editBudVal);
    if (!isNaN(v)&&v>0) upBud({...budgets,[editCat]:v});
    setEditCat(null);
  };

  const exportCSV = () => {
    const headers = ["Date","Description","Catégorie","Type","Montant (€)"];
    const rows = [...allTx].sort((a,b)=>b.date.localeCompare(a.date)).map(t=>[
      t.date,
      `"${(t.label||"").replace(/"/g,'""')}"`,
      t.type==="income"?"Revenu":(CAT_MAP[t.category]?.label||"Autre"),
      t.type==="income"?"Entrée":"Sortie",
      t.type==="income"?t.amount:-t.amount,
    ].join(";"));
    const csv  = [headers.join(";"),...rows].join("\n");
    const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href=url; a.download=`flux_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  const CTooltip = ({active,payload,label}) =>
    active&&payload?.length ? <div className="ctt">{label} · {fmt(payload[0].value)}</div> : null;

  if (loading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100dvh",background:"#07090f",fontFamily:"Fira Code,monospace",fontSize:13,color:"#f0b429"}}>
      chargement flux…
    </div>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="app">

        {/* ── HEADER ── */}
        <div className="hdr">
          <div>
            <div className="logo">FLUX</div>
            <div className="mnav">
              <button className="mnav-btn" onClick={prevMo}><ChevronLeft size={14}/></button>
              <div className="mnav-lbl">{labelShort(viewMonth)}</div>
              <button className="mnav-btn" onClick={nextMo} disabled={isCurrentMonth}><ChevronRight size={14}/></button>
            </div>
          </div>
          <div>
            <div className="pat-lbl">Patrimoine</div>
            <div className="pat-val">{fmt(totalPat)}</div>
          </div>
        </div>

        {/* ── BANDEAU MOIS PASSÉ ── */}
        {!isCurrentMonth && (
          <div className="past-banner">
            📅 Historique · {labelFull(viewMonth)}
            <button onClick={()=>setViewMonth(actualMonth)} style={{background:"rgba(240,180,41,0.2)",border:"none",borderRadius:6,padding:"3px 8px",cursor:"pointer",color:"#f0b429",fontSize:11,fontWeight:700,marginLeft:6}}>
              Retour à aujourd'hui →
            </button>
          </div>
        )}

        {/* ── CONTENU ── */}
        <div className="content anim" key={tab+viewMonth}>

          {/* ════ DASHBOARD ════ */}
          {tab==="dashboard" && <>
            <div className="sec">
              <div className="g3" style={{marginBottom:10}}>
                <div className="card"><div className="kpi-lbl">Revenus</div><div className="kpi-val green">{fmt(mInc)}</div></div>
                <div className="card"><div className="kpi-lbl">Dépenses</div><div className="kpi-val red">{fmt(mExp)}</div></div>
                <div className="card"><div className="kpi-lbl">Solde</div><div className={`kpi-val ${mInc-mExp>=0?"green":"red"}`}>{fmt(mInc-mExp)}</div></div>
              </div>
              <div className="card">
                <div className="stitle">Dépenses sur 6 mois</div>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={barData} barSize={22} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <XAxis dataKey="month" tick={{fill:"#334155",fontSize:11,fontFamily:"Plus Jakarta Sans"}} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<CTooltip/>} cursor={{fill:"rgba(255,255,255,0.02)"}}/>
                    <Bar dataKey="total" radius={[4,4,0,0]}>
                      {barData.map((e,i)=><Cell key={i} fill={e.isCurrent?"#f0b429":"#162032"}/>)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {donutData.length>0 && (
              <div className="sec">
                <div className="card">
                  <div className="stitle">Répartition par catégorie</div>
                  <div style={{display:"flex",gap:16,alignItems:"center"}}>
                    <ResponsiveContainer width={120} height={120}>
                      <PieChart>
                        <Pie data={donutData} cx="50%" cy="50%" innerRadius={32} outerRadius={52} dataKey="value" strokeWidth={0}>
                          {donutData.map((d,i)=><Cell key={i} fill={d.color}/>)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{flex:1,minWidth:0}}>
                      {donutData.map((d,i)=>(
                        <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                          <div style={{width:7,height:7,borderRadius:"50%",background:d.color,flexShrink:0}}/>
                          <span style={{fontSize:11,color:"#475569",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</span>
                          <span style={{fontFamily:"Fira Code",fontSize:11,color:"#e2e8f0"}}>{fmt(d.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="sec" style={{marginBottom:8}}>
              <div className="stitle">Dernières opérations</div>
              <div className="card">
                {[...mTx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(t=>(
                  <div key={t.id} className="trow">
                    <div className="tico">{t.type==="income"?"💸":((t.category&&CAT_MAP[t.category]?.emoji)||"💳")}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div className="tlbl">{t.label}</div>
                      <div className="tdt">{fmtDate(t.date)}</div>
                    </div>
                    <div className={`tamt ${t.type==="income"?"green":"red"}`}>{t.type==="income"?"+":"-"}{fmtFull(t.amount)}</div>
                  </div>
                ))}
                {mTx.length===0 && <div style={{color:"#1e3249",fontSize:13,textAlign:"center",padding:"16px 0"}}>Aucune opération{isCurrentMonth?" ce mois":" ce mois-là"}</div>}
              </div>
            </div>
          </>}

          {/* ════ TRANSACTIONS ════ */}
          {tab==="transactions" && (
            <div className="sec">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div className="stitle" style={{margin:0}}>Opérations ({mTx.length})</div>
                <button onClick={exportCSV} style={{display:"flex",alignItems:"center",gap:5,background:"rgba(240,180,41,0.1)",border:"1px solid rgba(240,180,41,0.25)",borderRadius:8,padding:"5px 10px",cursor:"pointer",color:"#f0b429",fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:12,fontWeight:600}}>
                  <Download size={13}/> Export CSV
                </button>
              </div>
              {[...mTx].sort((a,b)=>b.date.localeCompare(a.date)).map(t=>(
                <div key={t.id} className="card" style={{marginBottom:8,padding:"12px 14px"}}>
                  <div className="trow" style={{padding:0,border:"none"}}>
                    <div className="tico">{t.type==="income"?"💸":((t.category&&CAT_MAP[t.category]?.emoji)||"💳")}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div className="tlbl">{t.label}</div>
                      <div className="tdt">{fmtDate(t.date)} · {t.type==="income"?"Revenu":(CAT_MAP[t.category]?.label||"Autre")}</div>
                    </div>
                    <div className={`tamt ${t.type==="income"?"green":"red"}`} style={{marginRight:8}}>{t.type==="income"?"+":"-"}{fmtFull(t.amount)}</div>
                    <button className="dbtn" onClick={()=>{if(window.confirm("Supprimer ?"))upTx(allTx.filter(x=>x.id!==t.id));}}><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
              {mTx.length===0 && <div style={{color:"#1e3249",fontSize:13,textAlign:"center",padding:"32px 0"}}>Aucune opération ce mois</div>}
            </div>
          )}

          {/* ════ BUDGET ════ */}
          {tab==="budget" && (
            <div className="sec">
              <div className="card" style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div><div className="kpi-lbl">Budget total</div><div className="kpi-val">{fmt(Object.values(budgets).reduce((s,v)=>s+v,0))}</div></div>
                <div style={{textAlign:"right"}}>
                  <div className="kpi-lbl">Dépensé</div>
                  <div className={`kpi-val ${mExp>Object.values(budgets).reduce((s,v)=>s+v,0)?"red":"gold"}`}>{fmt(mExp)}</div>
                </div>
              </div>

              {CATS.map(cat=>{
                const spent  = catSpend[cat.id]||0;
                const budget = budgets[cat.id]||0;
                const pct    = budget>0?Math.min((spent/budget)*100,100):0;
                const over   = spent>budget;
                return (
                  <div key={cat.id} className="card" style={{marginBottom:8}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div style={{display:"flex",alignItems:"center",gap:9}}>
                        <span style={{fontSize:20}}>{cat.emoji}</span>
                        <div>
                          <div style={{fontSize:13,fontWeight:600,color:"#cbd5e1"}}>{cat.label}</div>
                          <div style={{fontSize:11,fontFamily:"Fira Code",color:"#2d3f59",marginTop:2}}>{fmt(spent)} / {fmt(budget)}</div>
                        </div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        {over&&<span className="atag">⚠ Dépassé</span>}
                        {editCat===cat.id?(
                          <div style={{display:"flex",gap:6,alignItems:"center"}}>
                            <input className="fi" style={{width:80,padding:"6px 8px",fontSize:13}} type="number" value={editBudVal} onChange={e=>setEditBudVal(e.target.value)} autoFocus onKeyDown={e=>e.key==="Enter"&&saveBudEdit()}/>
                            <button style={{background:"none",border:"none",cursor:"pointer",color:"#22c55e"}} onClick={saveBudEdit}><Check size={16}/></button>
                          </div>
                        ):(
                          <button style={{background:"none",border:"none",cursor:"pointer",color:"#1e3249"}} onClick={()=>{setEditCat(cat.id);setEditBudVal(String(budget));}}><Edit3 size={14}/></button>
                        )}
                      </div>
                    </div>
                    <div className="pbar"><div className="pfill" style={{width:`${pct}%`,background:over?"#f43f5e":cat.color}}/></div>
                    <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}>
                      <span style={{fontSize:10,fontFamily:"Fira Code",color:over?"#f43f5e":"#2d3f59"}}>
                        {over?`+${fmt(spent-budget)} dépassé`:`${fmt(budget-spent)} restant`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ════ PATRIMOINE ════ */}
          {tab==="patrimoine" && (
            <div className="sec">
              <div className="card" style={{textAlign:"center",marginBottom:14}}>
                <div className="kpi-lbl" style={{textAlign:"center"}}>Patrimoine total</div>
                <div className="kpi-val gold" style={{fontSize:28,marginTop:4}}>{fmt(totalPat)}</div>
              </div>
              {Object.entries(ASSET_TYPES).map(([typeId,tInfo])=>{
                const assets=(patrimoine||[]).filter(a=>a.type===typeId);
                if(!assets.length)return null;
                return (
                  <div key={typeId} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                      <div style={{fontSize:11,color:"#334155",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px"}}>{tInfo.emoji} {tInfo.label}</div>
                      <div style={{fontFamily:"Fira Code",fontSize:13,color:tInfo.color}}>{fmt(assets.reduce((s,a)=>s+a.value,0))}</div>
                    </div>
                    {assets.map(asset=>(
                      <div key={asset.id} className="card" style={{marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                        <div>
                          <div style={{fontSize:14,fontWeight:500,color:"#cbd5e1"}}>{asset.name}</div>
                          <div style={{fontFamily:"Fira Code",fontSize:13,color:tInfo.color,marginTop:3}}>{fmt(asset.value)}</div>
                        </div>
                        <button className="dbtn" onClick={()=>{if(window.confirm("Supprimer ?"))upPat((patrimoine||[]).filter(a=>a.id!==asset.id));}}><Trash2 size={14}/></button>
                      </div>
                    ))}
                  </div>
                );
              })}
              {(patrimoine||[]).length===0&&<div style={{color:"#1e3249",fontSize:13,textAlign:"center",padding:"32px 0"}}>Ajoutez vos actifs avec le bouton +</div>}
            </div>
          )}

        </div>

        {/* ── NAV ── */}
        <nav className="tabs">
          {[{id:"dashboard",label:"Accueil",Icon:Home},{id:"transactions",label:"Dépenses",Icon:List},{id:"budget",label:"Budget",Icon:Target},{id:"patrimoine",label:"Actifs",Icon:TrendingUp}].map(({id,label,Icon})=>(
            <button key={id} className={`tab ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
              <Icon size={20}/><span>{label}</span>
            </button>
          ))}
        </nav>

        {/* ── FAB ── */}
        {tab!=="budget" && (
          <button className="fab" onClick={()=>tab==="patrimoine"?setShowAsset(true):setShowTx(true)}>
            <Plus size={22}/>
          </button>
        )}

        {/* ── MODAL : Nouvelle opération ── */}
        {showTx && (
          <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowTx(false)}>
            <div className="modal">
              <div className="mhdr">
                <div className="mtitle">Nouvelle opération</div>
                <button className="xbtn" onClick={()=>setShowTx(false)}><X size={20}/></button>
              </div>
              <div className="fg"><label className="fl">Type</label>
                <div className="ttog">
                  <button className={`tbtn ${txForm.type==="expense"?"exp":""}`} onClick={()=>setTxForm({...txForm,type:"expense"})}>− Dépense</button>
                  <button className={`tbtn ${txForm.type==="income"?"inc":""}`}  onClick={()=>setTxForm({...txForm,type:"income"})}>+ Revenu</button>
                </div>
              </div>
              <div className="fg"><label className="fl">Montant (€)</label><input className="fi" type="number" step="0.01" min="0" placeholder="0.00" value={txForm.amount} onChange={e=>setTxForm({...txForm,amount:e.target.value})}/></div>
              <div className="fg"><label className="fl">Description</label><input className="fi" type="text" placeholder="Ex : Courses Leclerc" value={txForm.label} onChange={e=>setTxForm({...txForm,label:e.target.value})}/></div>
              {txForm.type==="expense" && (
                <div className="fg"><label className="fl">Catégorie</label>
                  <select className="fi" value={txForm.category} onChange={e=>setTxForm({...txForm,category:e.target.value})}>
                    {CATS.map(c=><option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                  </select>
                </div>
              )}
              <div className="fg"><label className="fl">Date</label><input className="fi" type="date" value={txForm.date} onChange={e=>setTxForm({...txForm,date:e.target.value})}/></div>
              <button className="bmain" onClick={addTx}>Enregistrer</button>
            </div>
          </div>
        )}

        {/* ── MODAL : Ajouter un actif ── */}
        {showAsset && (
          <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShowAsset(false)}>
            <div className="modal">
              <div className="mhdr">
                <div className="mtitle">Ajouter un actif</div>
                <button className="xbtn" onClick={()=>setShowAsset(false)}><X size={20}/></button>
              </div>
              <div className="fg"><label className="fl">Type</label>
                <select className="fi" value={assetForm.type} onChange={e=>setAssetForm({...assetForm,type:e.target.value})}>
                  <option value="bank">🏦 Banque & Épargne</option>
                  <option value="investment">📊 Investissement (PEA, crypto…)</option>
                  <option value="vehicle">🚗 Véhicule & Objet de valeur</option>
                </select>
              </div>
              <div className="fg"><label className="fl">Nom</label><input className="fi" type="text" placeholder="Ex : Livret A" value={assetForm.name} onChange={e=>setAssetForm({...assetForm,name:e.target.value})}/></div>
              <div className="fg"><label className="fl">Valeur (€)</label><input className="fi" type="number" min="0" placeholder="0" value={assetForm.value} onChange={e=>setAssetForm({...assetForm,value:e.target.value})}/></div>
              <button className="bmain" onClick={addAsset}>Ajouter</button>
            </div>
          </div>
        )}

        {/* ── MODAL : Nouveau mois 🎉 ── */}
        {showNewMonth && prevMonthKey && (
          <div className="overlay">
            <div className="modal">
              <div className="new-month-content">
                <div className="nm-icon">🎉</div>
                <div className="nm-month">Bilan de {labelFull(prevMonthKey)}</div>

                <div className="nm-stats">
                  <div className="nm-stat">
                    <div className="nm-stat-lbl">Revenus</div>
                    <div className="nm-stat-val green">{fmt(prevMonthInc)}</div>
                  </div>
                  <div className="nm-stat">
                    <div className="nm-stat-lbl">Dépenses</div>
                    <div className="nm-stat-val red">{fmt(prevMonthExp)}</div>
                  </div>
                  <div className="nm-stat">
                    <div className="nm-stat-lbl">Solde</div>
                    <div className={`nm-stat-val ${prevMonthInc-prevMonthExp>=0?"green":"red"}`}>{fmt(prevMonthInc-prevMonthExp)}</div>
                  </div>
                </div>

                {prevTopCats.length>0 && (
                  <>
                    <div style={{fontSize:10,color:"#334155",textTransform:"uppercase",letterSpacing:"0.8px",fontWeight:700,marginBottom:8,textAlign:"left"}}>Top catégories</div>
                    <div className="nm-cats">
                      {prevTopCats.map(c=>(
                        <div key={c.id} className="nm-cat-row">
                          <span style={{fontSize:18}}>{c.emoji}</span>
                          <span style={{fontSize:13,color:"#94a3b8",flex:1,textAlign:"left"}}>{c.label}</span>
                          <span style={{fontFamily:"Fira Code",fontSize:13,color:c.color}}>{fmt(c.spent)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <button className="bmain" onClick={()=>setShowNewMonth(false)}>
                  Démarrer {labelFull(actualMonth)} →
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
