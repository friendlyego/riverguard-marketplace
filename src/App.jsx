import { useState, useEffect, useCallback, useRef } from "react";

/* ─────────────────────────── THEME ─────────────────────────── */
const C = {
  primary: "#0F6E56", primaryLight: "#1D9E75", primaryDark: "#085041",
  blue: "#185FA5", blueLight: "#378ADD",
  amber: "#BA7517", amberLight: "#EF9F27",
  danger: "#A32D2D",
  teal50: "#E1F5EE", green50: "#EAF3DE", blue50: "#E6F1FB", amber50: "#FAEEDA",
};

/* ─────────────────────────── DATA ─────────────────────────── */
const initialBlocks = [
  { id:"B001", name:"PET Block Alpha",    type:"PET",   weight:120, location:"Musi River, Hyderabad",     price:4800,  status:"available", collected:"2026-04-01", image:"🧴", desc:"High-grade PET collected from urban stretch.",            purity:92 },
  { id:"B002", name:"HDPE Composite",     type:"HDPE",  weight:85,  location:"Godavari, Rajahmundry",     price:3200,  status:"bidding",   collected:"2026-04-03", image:"🥛", desc:"Dense HDPE block, suitable for pipe manufacturing.",       purity:88 },
  { id:"B003", name:"Mixed Bundle #7",    type:"Mixed", weight:200, location:"Krishna River, Vijayawada", price:6000,  status:"available", collected:"2026-04-05", image:"♻️", desc:"Mixed plastics, ideal for construction aggregates.",        purity:74 },
  { id:"B004", name:"PET Clear Stream",   type:"PET",   weight:95,  location:"Tungabhadra, Kurnool",      price:3800,  status:"sold",      collected:"2026-03-28", image:"🧴", desc:"Crystal-clear PET with minimal contamination.",            purity:96 },
  { id:"B005", name:"HDPE Industrial",    type:"HDPE",  weight:160, location:"Periyar, Kerala",           price:5500,  status:"bidding",   collected:"2026-04-07", image:"🥛", desc:"Industrial-grade HDPE from river cleanup.",                purity:85 },
  { id:"B006", name:"PVC Marine Block",   type:"PVC",   weight:70,  location:"Cauvery, Mysuru",           price:2200,  status:"available", collected:"2026-04-08", image:"🪣", desc:"PVC collected from river delta zone.",                     purity:79 },
  { id:"B007", name:"PET Mega Batch",     type:"PET",   weight:310, location:"Yamuna, Delhi",             price:11000, status:"available", collected:"2026-04-09", image:"🧴", desc:"Large batch from urban river RiverGuard unit.",            purity:91 },
  { id:"B008", name:"LDPE Soft Mix",      type:"LDPE",  weight:55,  location:"Sabarmati, Ahmedabad",      price:1800,  status:"available", collected:"2026-04-10", image:"🛍️", desc:"Soft plastic films, useful for composite production.",     purity:71 },
];

const initialBids = [
  { id:"BID001", blockId:"B002", buyerId:"buyer1", buyerName:"EcoRecycle Ltd",   amount:3400, time:"2026-04-11 09:15", status:"pending"  },
  { id:"BID002", blockId:"B002", buyerId:"buyer2", buyerName:"GreenMelt Co.",    amount:3600, time:"2026-04-11 11:30", status:"pending"  },
  { id:"BID003", blockId:"B005", buyerId:"buyer1", buyerName:"EcoRecycle Ltd",   amount:5700, time:"2026-04-12 08:00", status:"pending"  },
  { id:"BID004", blockId:"B004", buyerId:"buyer3", buyerName:"PlastiCore India", amount:4100, time:"2026-03-30 14:20", status:"approved" },
];

const initialOrders = [
  { id:"ORD001", blockId:"B004", buyerId:"buyer3", buyerName:"PlastiCore India", amount:4100, status:"delivered", date:"2026-03-31", step:5 },
];

const USERS = [
  { id:"admin1", name:"Municipal Authority", email:"admin@riverguard.in", password:"admin123", role:"admin" },
  { id:"buyer1", name:"EcoRecycle Ltd",       email:"eco@recycle.in",      password:"buyer123", role:"buyer" },
  { id:"buyer2", name:"GreenMelt Co.",         email:"green@melt.in",       password:"buyer123", role:"buyer" },
  { id:"buyer3", name:"PlastiCore India",      email:"plasticore@india.in", password:"buyer123", role:"buyer" },
];

/* ─────────────────────────── HELPERS ─────────────────────────── */
const TYPE_EMOJI  = { PET:"🧴", HDPE:"🥛", Mixed:"♻️", PVC:"🪣", LDPE:"🛍️" };
const TYPE_COLOR  = { PET:C.blueLight, HDPE:C.primary, Mixed:C.amberLight, PVC:"#D4537E", LDPE:"#7F77DD" };
const ORDER_STEPS = ["Collection","Processing","Packaging","Shipped","Delivered"];

function Badge({ type }) {
  const map = {
    PET:       { bg:"#E6F1FB", color:"#0C447C" },
    HDPE:      { bg:"#EAF3DE", color:"#27500A" },
    Mixed:     { bg:"#FAEEDA", color:"#633806" },
    PVC:       { bg:"#FBEAF0", color:"#72243E" },
    LDPE:      { bg:"#EEEDFE", color:"#3C3489" },
    available: { bg:"#E1F5EE", color:"#085041", label:"Available" },
    bidding:   { bg:"#FAEEDA", color:"#633806", label:"Bidding"   },
    sold:      { bg:"#F1EFE8", color:"#555",    label:"Sold"      },
    approved:  { bg:"#E1F5EE", color:"#085041", label:"Approved"  },
    pending:   { bg:"#FAEEDA", color:"#633806", label:"Pending"   },
    rejected:  { bg:"#FCEBEB", color:"#791F1F", label:"Rejected"  },
    delivered: { bg:"#E1F5EE", color:"#085041", label:"Delivered" },
    admin:     { bg:"#EEEDFE", color:"#3C3489", label:"Admin"     },
    buyer:     { bg:"#E6F1FB", color:"#0C447C", label:"Buyer"     },
  };
  const s = map[type] || { bg:"#F1EFE8", color:"#444" };
  const label = s.label || type;
  return (
    <span style={{ background:s.bg, color:s.color, fontSize:11, fontWeight:500,
      padding:"3px 9px", borderRadius:99, letterSpacing:"0.02em", display:"inline-block" }}>
      {label}
    </span>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)",
      padding:"1rem", flex:1, minWidth:0 }}>
      <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:"0 0 6px" }}>{label}</p>
      <p style={{ fontSize:22, fontWeight:500, margin:0, color:color||"var(--color-text-primary)" }}>{value}</p>
      {sub && <p style={{ fontSize:11, color:"var(--color-text-tertiary)", margin:"4px 0 0" }}>{sub}</p>}
    </div>
  );
}

function Notification({ notifs, onDismiss }) {
  if (!notifs.length) return null;
  return (
    <div style={{ position:"fixed", top:16, right:16, zIndex:2000,
      display:"flex", flexDirection:"column", gap:8, maxWidth:320, width:"calc(100vw - 32px)" }}>
      {notifs.map(n => {
        const bg = n.type==="success"?"#E1F5EE": n.type==="error"?"#FCEBEB":"#FAEEDA";
        const co = n.type==="success"?"#085041": n.type==="error"?"#791F1F":"#633806";
        const bo = n.type==="success"?"#9FE1CB": n.type==="error"?"#F7C1C1":"#FAC775";
        return (
          <div key={n.id} style={{ background:bg, color:co, padding:"12px 16px",
            borderRadius:"var(--border-radius-md)", fontSize:13,
            display:"flex", justifyContent:"space-between", alignItems:"flex-start",
            border:`0.5px solid ${bo}`, boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <span>{n.msg}</span>
            <button onClick={() => onDismiss(n.id)} style={{ background:"none", border:"none",
              cursor:"pointer", color:"inherit", fontSize:16, marginLeft:8, padding:0, lineHeight:1 }}>×</button>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────── LOGIN ─────────────────────────── */
function LoginPage({ onLogin }) {
  const [tab, setTab]         = useState("login");
  const [email, setEmail]     = useState("");
  const [password, setPass]   = useState("");
  const [name, setName]       = useState("");
  const [regEmail, setRE]     = useState("");
  const [regPass, setRP]      = useState("");
  const [regPass2, setRP2]    = useState("");
  const [error, setError]     = useState("");
  const [regUsers, setRU]     = useState([]);

  const handleLogin = () => {
    setError("");
    const u = [...USERS, ...regUsers].find(u => u.email === email && u.password === password);
    if (u) { onLogin(u); }
    else setError("Invalid credentials. Try admin@riverguard.in / admin123");
  };

  const handleRegister = () => {
    setError("");
    if (!name.trim()) return setError("Company name is required");
    if (!regEmail.includes("@")) return setError("Enter a valid email");
    if (regPass.length < 6) return setError("Password must be at least 6 characters");
    if (regPass !== regPass2) return setError("Passwords do not match");
    if ([...USERS, ...regUsers].find(u => u.email === regEmail)) return setError("Email already registered");
    const newUser = { id:`buyer${Date.now()}`, name, email:regEmail, password:regPass, role:"buyer" };
    setRU(r => [...r, newUser]);
    onLogin(newUser);
  };

  const inputStyle = { width:"100%", boxSizing:"border-box", padding:"10px 12px",
    border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)",
    fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" };

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", padding:"1.5rem", background:"var(--color-background-tertiary)" }}>
      <div style={{ marginBottom:"1.5rem", textAlign:"center" }}>
        <div style={{ fontSize:44, marginBottom:8 }}>🌊</div>
        <h1 style={{ fontSize:24, fontWeight:600, color:C.primary, margin:0, letterSpacing:"-0.02em" }}>RiverGuard Marketplace</h1>
        <p style={{ color:"var(--color-text-secondary)", margin:"8px 0 0", fontSize:14 }}>Waste to Value — Connecting Rivers to Recyclers</p>
      </div>

      <div style={{ background:"var(--color-background-primary)", borderRadius:"var(--border-radius-lg)",
        border:"0.5px solid var(--color-border-tertiary)", padding:"1.75rem",
        width:"100%", maxWidth:420, boxShadow:"0 8px 32px rgba(0,0,0,0.07)" }}>
        {/* Tab switcher */}
        <div style={{ display:"flex", marginBottom:"1.5rem", border:"0.5px solid var(--color-border-tertiary)",
          borderRadius:"var(--border-radius-md)", overflow:"hidden" }}>
          {["login","register"].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(""); }} style={{
              flex:1, padding:"9px", fontSize:13, fontWeight:500, border:"none", cursor:"pointer",
              background:tab===t ? C.primary:"transparent",
              color:tab===t ? "#fff":"var(--color-text-secondary)", transition:"all 0.15s" }}>
              {t==="login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {tab === "login" ? (
          <>
            <Field label="Email">
              <input value={email} onChange={e=>setEmail(e.target.value)}
                placeholder="admin@riverguard.in" style={inputStyle}
                onKeyDown={e => e.key==="Enter" && handleLogin()} />
            </Field>
            <Field label="Password">
              <input type="password" value={password} onChange={e=>setPass(e.target.value)}
                placeholder="••••••••" style={inputStyle}
                onKeyDown={e => e.key==="Enter" && handleLogin()} />
            </Field>
            {error && <ErrorBox>{error}</ErrorBox>}
            <button onClick={handleLogin} style={primaryBtn}>Sign In</button>
            <div style={{ marginTop:"1rem", padding:"12px", background:"var(--color-background-secondary)",
              borderRadius:"var(--border-radius-md)", fontSize:12, color:"var(--color-text-secondary)" }}>
              <strong>Admin:</strong> admin@riverguard.in / admin123<br />
              <strong>Buyer:</strong> eco@recycle.in / buyer123
            </div>
          </>
        ) : (
          <>
            <Field label="Company Name">
              <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your company" style={inputStyle} />
            </Field>
            <Field label="Email">
              <input value={regEmail} onChange={e=>setRE(e.target.value)} placeholder="company@email.com" style={inputStyle} />
            </Field>
            <Field label="Password">
              <input type="password" value={regPass} onChange={e=>setRP(e.target.value)} placeholder="Min. 6 characters" style={inputStyle} />
            </Field>
            <Field label="Confirm Password">
              <input type="password" value={regPass2} onChange={e=>setRP2(e.target.value)} placeholder="Repeat password" style={inputStyle}
                onKeyDown={e => e.key==="Enter" && handleRegister()} />
            </Field>
            {error && <ErrorBox>{error}</ErrorBox>}
            <button onClick={handleRegister} style={primaryBtn}>Create Account</button>
          </>
        )}
      </div>
      <p style={{ marginTop:"1.5rem", fontSize:12, color:"var(--color-text-tertiary)" }}>Part of the RiverGuard AI Ecosystem • Making rivers clean</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom:"1rem" }}>
      <label style={{ fontSize:12, color:"var(--color-text-secondary)", display:"block", marginBottom:5, fontWeight:500 }}>{label}</label>
      {children}
    </div>
  );
}
function ErrorBox({ children }) {
  return <p style={{ color:"#A32D2D", fontSize:12, margin:"0 0 1rem", background:"#FCEBEB", padding:"8px 12px", borderRadius:6 }}>{children}</p>;
}
const primaryBtn = { width:"100%", background:C.primary, color:"#fff", border:"none",
  padding:"11px", borderRadius:"var(--border-radius-md)", fontSize:14, fontWeight:500,
  cursor:"pointer", letterSpacing:"0.01em" };

/* ─────────────────────────── SIDEBAR ─────────────────────────── */
function Sidebar({ user, active, setActive, onLogout, mobileOpen, onMobileClose }) {
  const adminNav = [
    { id:"dashboard", icon:"📊", label:"Dashboard" },
    { id:"inventory", icon:"📦", label:"Inventory"  },
    { id:"bids",      icon:"🔨", label:"Manage Bids"},
    { id:"analytics", icon:"📈", label:"Analytics"  },
    { id:"users",     icon:"👥", label:"Users"       },
  ];
  const buyerNav = [
    { id:"marketplace", icon:"🏪", label:"Marketplace" },
    { id:"mybids",      icon:"🔨", label:"My Bids"     },
    { id:"orders",      icon:"📋", label:"My Orders"   },
    { id:"impact",      icon:"🌿", label:"Impact Stats" },
  ];
  const nav = user.role === "admin" ? adminNav : buyerNav;

  const sidebar = (
    <div style={{ width:220, background:C.primaryDark, display:"flex", flexDirection:"column", height:"100%", flexShrink:0 }}>
      <div style={{ padding:"1.5rem 1.25rem 1rem", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:20 }}>🌊</span>
            <span style={{ color:"#fff", fontWeight:600, fontSize:15 }}>RiverGuard</span>
          </div>
          <span style={{ color:"#5DCAA5", fontSize:11 }}>Marketplace</span>
        </div>
        {/* Mobile close */}
        {onMobileClose && (
          <button onClick={onMobileClose} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.6)", fontSize:20, cursor:"pointer", padding:4 }}>×</button>
        )}
      </div>
      <div style={{ padding:"0 0.75rem", flex:1, overflowY:"auto" }}>
        {nav.map(n => (
          <button key={n.id} onClick={() => { setActive(n.id); onMobileClose && onMobileClose(); }}
            style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
              borderRadius:"var(--border-radius-md)", marginBottom:2, border:"none", cursor:"pointer",
              background: active===n.id ? "rgba(255,255,255,0.13)" : "transparent",
              color: active===n.id ? "#fff" : "rgba(255,255,255,0.65)",
              fontSize:13, fontWeight: active===n.id ? 500 : 400, textAlign:"left", transition:"all 0.12s" }}>
            <span style={{ fontSize:15, width:20, textAlign:"center" }}>{n.icon}</span>
            {n.label}
          </button>
        ))}
      </div>
      <div style={{ padding:"1rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
          <div style={{ width:32, height:32, borderRadius:"50%", background:"#1D9E75",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:"#fff", fontWeight:600, flexShrink:0 }}>
            {user.name.charAt(0)}
          </div>
          <div style={{ minWidth:0 }}>
            <p style={{ margin:0, fontSize:12, color:"#fff", fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {user.name.length > 18 ? user.name.slice(0,17)+"…" : user.name}
            </p>
            <Badge type={user.role} />
          </div>
        </div>
        <button onClick={onLogout} style={{ width:"100%", background:"rgba(255,255,255,0.08)",
          color:"rgba(255,255,255,0.7)", border:"0.5px solid rgba(255,255,255,0.15)",
          padding:"8px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:12 }}>
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="rg-sidebar-desktop" style={{ display:"flex", height:"100vh" }}>
        {sidebar}
      </div>
      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:1500, display:"flex" }}
          className="rg-mobile-drawer">
          <div onClick={onMobileClose} style={{ flex:1, background:"rgba(0,0,0,0.5)" }} />
          <div style={{ width:240, height:"100%", display:"flex", flexDirection:"column" }}>
            {sidebar}
          </div>
        </div>
      )}
    </>
  );
}

/* ─────────────────────────── MOBILE HEADER ─────────────────────────── */
function MobileHeader({ user, active, allNav, onMenuOpen }) {
  const current = allNav.find(n => n.id === active);
  return (
    <div className="rg-mobile-header" style={{ display:"none", alignItems:"center", justifyContent:"space-between",
      padding:"0 1rem", height:52, background:C.primaryDark, flexShrink:0 }}>
      <button onClick={onMenuOpen} style={{ background:"none", border:"none", color:"#fff", fontSize:20, cursor:"pointer", padding:4 }}>☰</button>
      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
        <span style={{ fontSize:16 }}>🌊</span>
        <span style={{ color:"#fff", fontWeight:600, fontSize:14 }}>
          {current ? current.label : "RiverGuard"}
        </span>
      </div>
      <div style={{ width:32 }} />
    </div>
  );
}

/* ─────────────────────────── DASHBOARD ─────────────────────────── */
function DashboardPage({ blocks, bids, orders }) {
  const total   = blocks.reduce((a,b) => a+b.weight, 0);
  const revenue = orders.reduce((a,o) => a+o.amount, 0);
  const active  = blocks.filter(b => b.status!=="sold").length;
  const co2     = Math.round(total * 2.1);

  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 1.5rem", fontWeight:600, fontSize:20 }}>Admin Dashboard</h2>
      <div style={{ display:"flex", gap:12, marginBottom:"1.5rem", flexWrap:"wrap" }}>
        <StatCard label="Total plastic collected" value={`${total.toLocaleString()} kg`} sub="across all rivers" color={C.primary} />
        <StatCard label="Active listings" value={active} sub={`${blocks.filter(b=>b.status==="bidding").length} in bidding`} />
        <StatCard label="Revenue generated" value={`₹${revenue.toLocaleString()}`} sub="from completed sales" color={C.blue} />
        <StatCard label="CO₂ equivalent saved" value={`${co2} kg`} sub="estimated impact" color={C.amberLight} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:"1.25rem" }}>
        {/* Plastic breakdown */}
        <div style={card}>
          <h3 style={cardTitle}>Plastic type breakdown</h3>
          {["PET","HDPE","Mixed","PVC","LDPE"].map(t => {
            const w = blocks.filter(b=>b.type===t).reduce((a,b)=>a+b.weight,0);
            const pct = total ? Math.round((w/total)*100) : 0;
            return (
              <div key={t} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                  <span style={{ color:"var(--color-text-secondary)" }}>{t}</span>
                  <span style={{ fontWeight:500 }}>{w} kg ({pct}%)</span>
                </div>
                <div style={{ height:6, background:"var(--color-background-secondary)", borderRadius:99 }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:TYPE_COLOR[t], borderRadius:99, transition:"width 0.4s" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent bids */}
        <div style={card}>
          <h3 style={cardTitle}>Recent bids</h3>
          {bids.slice(-5).reverse().map(b => {
            const blk = blocks.find(bl=>bl.id===b.blockId);
            return (
              <div key={b.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"8px 0", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
                <div>
                  <p style={{ margin:0, fontSize:13, fontWeight:500 }}>{b.buyerName}</p>
                  <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>{blk?.name || b.blockId}</p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:500, color:C.primary }}>₹{b.amount.toLocaleString()}</p>
                  <Badge type={b.status} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Collection locations */}
        <div style={{ ...card, gridColumn:"1 / -1" }}>
          <h3 style={cardTitle}>Collection locations</h3>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {[...new Set(blocks.map(b=>b.location))].map(loc => (
              <span key={loc} style={{ background:"#E1F5EE", color:"#085041", fontSize:12,
                padding:"5px 11px", borderRadius:99, display:"flex", alignItems:"center", gap:5 }}>
                📍 {loc}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── BLOCK CARD ─────────────────────────── */
function BlockCard({ block, user, bids, onBid, onView }) {
  const topBid = bids.filter(b=>b.blockId===block.id && b.status==="pending").sort((a,b)=>b.amount-a.amount)[0];
  const statusColor = { available:C.primary, bidding:C.amber, sold:"#888780" }[block.status] || "#888780";
  return (
    <div style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)",
      borderRadius:"var(--border-radius-lg)", overflow:"hidden", display:"flex", flexDirection:"column",
      transition:"box-shadow 0.2s" }}>
      <div style={{ background:`linear-gradient(135deg,${C.teal50},${C.blue50})`,
        height:90, display:"flex", alignItems:"center", justifyContent:"center", fontSize:44, position:"relative" }}>
        {block.image}
        <span style={{ position:"absolute", top:8, right:8 }}><Badge type={block.status} /></span>
      </div>
      <div style={{ padding:"0.9rem", flex:1, display:"flex", flexDirection:"column", gap:6 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:500, lineHeight:1.3 }}>{block.name}</h3>
        </div>
        <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
          <Badge type={block.type} />
          <span style={{ fontSize:11, color:"var(--color-text-secondary)", background:"var(--color-background-secondary)", padding:"3px 8px", borderRadius:99 }}>{block.weight} kg</span>
          <span style={{ fontSize:11, color:"var(--color-text-secondary)", background:"var(--color-background-secondary)", padding:"3px 8px", borderRadius:99 }}>Purity {block.purity}%</span>
        </div>
        <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:0, display:"flex", alignItems:"center", gap:4 }}>
          📍 {block.location}
        </p>
        <div style={{ marginTop:"auto", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>Base price</p>
            <p style={{ margin:0, fontSize:17, fontWeight:600, color:statusColor }}>₹{block.price.toLocaleString()}</p>
            {topBid && <p style={{ margin:0, fontSize:11, color:C.amber }}>Top bid: ₹{topBid.amount.toLocaleString()}</p>}
          </div>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={() => onView(block)} style={ghostBtn}>Details</button>
            {user.role==="buyer" && block.status!=="sold" && (
              <button onClick={() => onBid(block)} style={{ padding:"7px 12px", fontSize:12,
                background:C.primary, color:"#fff", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontWeight:500 }}>
                {block.status==="bidding" ? "Bid Again" : "Bid"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── MARKETPLACE ─────────────────────────── */
function MarketplacePage({ blocks, bids, user, onBid, onView }) {
  const [filter, setFilter] = useState("all");
  const [statusFilter, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  let filtered = blocks.filter(b => {
    if (filter!=="all" && b.type!==filter) return false;
    if (statusFilter!=="all" && b.status!==statusFilter) return false;
    const q = search.toLowerCase();
    if (q && !b.name.toLowerCase().includes(q) && !b.location.toLowerCase().includes(q) && !b.type.toLowerCase().includes(q)) return false;
    return true;
  });
  if (sort==="price-asc")  filtered = [...filtered].sort((a,b)=>a.price-b.price);
  else if (sort==="price-desc") filtered = [...filtered].sort((a,b)=>b.price-a.price);
  else if (sort==="weight") filtered = [...filtered].sort((a,b)=>b.weight-a.weight);
  else if (sort==="purity") filtered = [...filtered].sort((a,b)=>b.purity-a.purity);
  else filtered = [...filtered].sort((a,b)=>new Date(b.collected)-new Date(a.collected));

  return (
    <div style={{ padding:"1.5rem" }}>
      <div style={{ marginBottom:"1.25rem" }}>
        <h2 style={{ margin:"0 0 0.25rem", fontWeight:600, fontSize:20 }}>Plastic Block Marketplace</h2>
        <p style={{ margin:0, fontSize:13, color:"var(--color-text-secondary)" }}>{filtered.length} of {blocks.length} blocks shown</p>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:"1.25rem", flexWrap:"wrap" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search name, type, location…"
          style={{ flex:"1 1 180px", minWidth:160, padding:"9px 12px",
            border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)",
            fontSize:13, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={selectStyle}>
          <option value="all">All types</option>
          {["PET","HDPE","Mixed","PVC","LDPE"].map(t=><option key={t}>{t}</option>)}
        </select>
        <select value={statusFilter} onChange={e=>setStatus(e.target.value)} style={selectStyle}>
          <option value="all">All status</option>
          <option value="available">Available</option>
          <option value="bidding">Bidding</option>
          <option value="sold">Sold</option>
        </select>
        <select value={sort} onChange={e=>setSort(e.target.value)} style={selectStyle}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low → high</option>
          <option value="price-desc">Price: high → low</option>
          <option value="weight">Heaviest first</option>
          <option value="purity">Highest purity</option>
        </select>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:"1rem" }}>
        {filtered.map(b => (
          <BlockCard key={b.id} block={b} user={user} bids={bids} onBid={onBid} onView={onView} />
        ))}
        {filtered.length===0 && (
          <div style={{ gridColumn:"1/-1", textAlign:"center", color:"var(--color-text-secondary)", padding:"4rem 1rem" }}>
            <div style={{ fontSize:40, marginBottom:12 }}>🔍</div>
            <p style={{ margin:0 }}>No blocks found. Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── BID MODAL ─────────────────────────── */
function BidModal({ block, bids, user, onClose, onSubmit }) {
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState("");
  const inputRef = useRef(null);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 100); }, []);

  const blockBids = bids.filter(b=>b.blockId===block.id).sort((a,b)=>b.amount-a.amount);
  const topBid = blockBids.find(b=>b.status==="pending");
  const minBid = topBid ? topBid.amount + 100 : block.price;

  const handleSubmit = () => {
    const n = Number(amount);
    if (!n || n < block.price) { setErr(`Bid must be at least ₹${block.price.toLocaleString()}`); return; }
    if (topBid && n <= topBid.amount) { setErr(`Bid must exceed current top bid ₹${topBid.amount.toLocaleString()}`); return; }
    onSubmit(block, n);
    onClose();
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex",
      alignItems:"center", justifyContent:"center", zIndex:1200, padding:"1rem" }}
      onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={{ background:"var(--color-background-primary)", borderRadius:"var(--border-radius-lg)",
        border:"0.5px solid var(--color-border-tertiary)", padding:"1.5rem",
        width:"100%", maxWidth:480, maxHeight:"90vh", overflowY:"auto",
        boxShadow:"0 16px 48px rgba(0,0,0,0.18)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
          <div>
            <h3 style={{ margin:0, fontWeight:600 }}>{block.name}</h3>
            <p style={{ margin:"2px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>{block.location}</p>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer",
            fontSize:20, color:"var(--color-text-secondary)", padding:4, lineHeight:1 }}>×</button>
        </div>

        {/* Block details grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:"1.25rem" }}>
          {[["Type",<Badge type={block.type}/>],["Weight",`${block.weight} kg`],
            ["Purity",`${block.purity}%`],["Base price",`₹${block.price.toLocaleString()}`],
            ["Collected",block.collected],["Status",<Badge type={block.status}/>]].map(([k,v]) => (
            <div key={k} style={{ background:"var(--color-background-secondary)",
              borderRadius:"var(--border-radius-md)", padding:"10px 12px" }}>
              <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>{k}</p>
              <p style={{ margin:"3px 0 0", fontSize:13, fontWeight:500 }}>{v}</p>
            </div>
          ))}
        </div>

        <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:"0 0 1rem", lineHeight:1.5 }}>{block.desc}</p>

        {/* Bid history */}
        <div style={{ marginBottom:"1.25rem" }}>
          <h4 style={{ margin:"0 0 8px", fontWeight:500, fontSize:13 }}>Bid history ({blockBids.length})</h4>
          {blockBids.length ? blockBids.map((b,i) => (
            <div key={b.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"7px 0", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ fontSize:12 }}>{b.buyerName}</span>
                {i===0 && b.status==="pending" && <span style={{ background:"#E1F5EE", color:"#085041",
                  fontSize:10, padding:"2px 6px", borderRadius:99 }}>Top</span>}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontSize:13, fontWeight:500, color:C.primary }}>₹{b.amount.toLocaleString()}</span>
                <Badge type={b.status} />
              </div>
            </div>
          )) : <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:0 }}>No bids yet — be the first!</p>}
        </div>

        {/* Bid input */}
        {user.role==="buyer" && block.status!=="sold" && (
          <div>
            {err && <ErrorBox>{err}</ErrorBox>}
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", display:"block", marginBottom:6, fontWeight:500 }}>
              Your bid — minimum ₹{minBid.toLocaleString()}
            </label>
            <div style={{ display:"flex", gap:8 }}>
              <input ref={inputRef} type="number" value={amount} onChange={e=>{setAmount(e.target.value);setErr("");}}
                placeholder={`≥ ${minBid}`}
                onKeyDown={e => e.key==="Enter" && handleSubmit()}
                style={{ flex:1, padding:"10px 12px", border:"0.5px solid var(--color-border-secondary)",
                  borderRadius:"var(--border-radius-md)", fontSize:14,
                  background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
              <button onClick={handleSubmit} style={{ background:C.primary, color:"#fff", border:"none",
                padding:"0 18px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13, fontWeight:500 }}>
                Place Bid
              </button>
            </div>
          </div>
        )}
        {block.status==="sold" && (
          <div style={{ background:"#F1EFE8", borderRadius:"var(--border-radius-md)", padding:"12px", textAlign:"center",
            fontSize:13, color:"#555" }}>This block has been sold.</div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── MANAGE BIDS ─────────────────────────── */
function ManageBidsPage({ blocks, bids, onApprove, onReject }) {
  // Show all blocks that have bids (not just hardcoded IDs)
  const blockIds = [...new Set(bids.map(b=>b.blockId))];

  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 1.5rem", fontWeight:600, fontSize:20 }}>Manage Bids</h2>
      {blockIds.length===0 && <p style={{ color:"var(--color-text-secondary)" }}>No bids to manage.</p>}
      {blockIds.map(blockId => {
        const blockBids = bids.filter(b=>b.blockId===blockId);
        const block = blocks.find(b=>b.id===blockId);
        return (
          <div key={blockId} style={{ ...card, marginBottom:"1rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1rem", flexWrap:"wrap", gap:8 }}>
              <div>
                <h3 style={{ margin:0, fontSize:15, fontWeight:500 }}>{block?.name || blockId}</h3>
                <p style={{ margin:"3px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>
                  Base: ₹{block?.price.toLocaleString()} · {block?.weight} kg · {block?.location}
                </p>
              </div>
              <Badge type={block?.status || "bidding"} />
            </div>

            {/* Mobile-friendly bid list */}
            <div className="rg-bid-table-wrapper" style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:420 }}>
                <thead>
                  <tr>
                    {["Bidder","Amount","Time","Status","Actions"].map(h => (
                      <th key={h} style={{ textAlign:"left", padding:"6px 8px", color:"var(--color-text-secondary)",
                        fontWeight:500, borderBottom:"0.5px solid var(--color-border-tertiary)", fontSize:12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blockBids.sort((a,b)=>b.amount-a.amount).map(bid => (
                    <tr key={bid.id}>
                      <td style={{ padding:"8px", fontWeight:500 }}>{bid.buyerName}</td>
                      <td style={{ padding:"8px", color:C.primary, fontWeight:500 }}>₹{bid.amount.toLocaleString()}</td>
                      <td style={{ padding:"8px", color:"var(--color-text-secondary)", fontSize:12 }}>{bid.time}</td>
                      <td style={{ padding:"8px" }}><Badge type={bid.status} /></td>
                      <td style={{ padding:"8px" }}>
                        {bid.status==="pending" ? (
                          <div style={{ display:"flex", gap:6 }}>
                            <button onClick={() => onApprove(bid)} style={{ background:"#E1F5EE", color:"#085041",
                              border:"0.5px solid #9FE1CB", padding:"4px 10px", borderRadius:6, cursor:"pointer",
                              fontSize:12, fontWeight:500 }}>Approve</button>
                            <button onClick={() => onReject(bid)} style={{ background:"#FCEBEB", color:"#791F1F",
                              border:"0.5px solid #F7C1C1", padding:"4px 10px", borderRadius:6, cursor:"pointer", fontSize:12 }}>Reject</button>
                          </div>
                        ) : <span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────── INVENTORY ─────────────────────────── */
function InventoryPage({ blocks, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", type:"PET", weight:"", location:"", price:"", purity:"", desc:"" });
  const [formErr, setFormErr] = useState("");
  const [search, setSearch] = useState("");

  const filtered = blocks.filter(b =>
    !search || b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.location.toLowerCase().includes(search.toLowerCase()) || b.type.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!form.name.trim()) return setFormErr("Block name is required");
    if (!form.weight || isNaN(form.weight) || Number(form.weight)<=0) return setFormErr("Enter a valid weight");
    if (!form.location.trim()) return setFormErr("Location is required");
    if (!form.price || isNaN(form.price) || Number(form.price)<=0) return setFormErr("Enter a valid price");
    if (form.purity && (Number(form.purity)<0 || Number(form.purity)>100)) return setFormErr("Purity must be 0–100");
    onAdd({ ...form, weight:Number(form.weight), price:Number(form.price),
      purity:Number(form.purity)||80, image:TYPE_EMOJI[form.type],
      status:"available", collected:new Date().toISOString().slice(0,10),
      desc: form.desc || "Freshly collected block." });
    setForm({ name:"", type:"PET", weight:"", location:"", price:"", purity:"", desc:"" });
    setFormErr("");
    setShowForm(false);
  };

  const inputS = { width:"100%", boxSizing:"border-box", padding:"9px 10px",
    border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)",
    fontSize:13, background:"var(--color-background-primary)", color:"var(--color-text-primary)" };

  return (
    <div style={{ padding:"1.5rem" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.25rem", flexWrap:"wrap", gap:10 }}>
        <h2 style={{ margin:0, fontWeight:600, fontSize:20 }}>Block Inventory</h2>
        <button onClick={() => setShowForm(!showForm)} style={{ background:C.primary, color:"#fff", border:"none",
          padding:"9px 16px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13, fontWeight:500 }}>
          {showForm ? "Cancel" : "+ Add Block"}
        </button>
      </div>

      {showForm && (
        <div style={{ ...card, marginBottom:"1.5rem" }}>
          <h3 style={{ margin:"0 0 1rem", fontWeight:500, fontSize:14 }}>Add new plastic block</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:10 }}>
            {[["name","Block Name","text"],["weight","Weight (kg)","number"],["location","Source Location","text"],["price","Base Price (₹)","number"],["purity","Purity (%)","number"]].map(([key,label,type]) => (
              <div key={key}>
                <label style={{ fontSize:12, color:"var(--color-text-secondary)", display:"block", marginBottom:4, fontWeight:500 }}>{label}</label>
                <input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} style={inputS} />
              </div>
            ))}
            <div>
              <label style={{ fontSize:12, color:"var(--color-text-secondary)", display:"block", marginBottom:4, fontWeight:500 }}>Plastic Type</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} style={inputS}>
                {["PET","HDPE","Mixed","PVC","LDPE"].map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginTop:10 }}>
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", display:"block", marginBottom:4, fontWeight:500 }}>Description (optional)</label>
            <textarea value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})}
              placeholder="Brief description of this block…"
              style={{ ...inputS, height:64, resize:"vertical" }} />
          </div>
          {formErr && <ErrorBox>{formErr}</ErrorBox>}
          <div style={{ marginTop:"1rem", display:"flex", gap:8 }}>
            <button onClick={handleAdd} style={{ background:C.primary, color:"#fff", border:"none",
              padding:"9px 18px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13, fontWeight:500 }}>
              Add Block
            </button>
            <button onClick={() => { setShowForm(false); setFormErr(""); }} style={ghostBtn}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ marginBottom:"1rem" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search inventory…"
          style={{ padding:"9px 12px", border:"0.5px solid var(--color-border-secondary)",
            borderRadius:"var(--border-radius-md)", fontSize:13, width:"100%", boxSizing:"border-box",
            background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
      </div>

      <div style={{ ...card, padding:0, overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:560 }}>
          <thead>
            <tr style={{ background:"var(--color-background-secondary)" }}>
              {["ID","Name","Type","Weight","Location","Price","Purity","Status","Collected",""].map(h => (
                <th key={h} style={{ textAlign:"left", padding:"10px 12px", fontWeight:500,
                  fontSize:12, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id} style={{ borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
                <td style={{ padding:"10px 12px", fontFamily:"monospace", color:"var(--color-text-secondary)", fontSize:11 }}>{b.id}</td>
                <td style={{ padding:"10px 12px", fontWeight:500 }}>{b.image} {b.name}</td>
                <td style={{ padding:"10px 12px" }}><Badge type={b.type} /></td>
                <td style={{ padding:"10px 12px" }}>{b.weight} kg</td>
                <td style={{ padding:"10px 12px", fontSize:12, color:"var(--color-text-secondary)", maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.location}</td>
                <td style={{ padding:"10px 12px", fontWeight:500, color:C.primary }}>₹{b.price.toLocaleString()}</td>
                <td style={{ padding:"10px 12px" }}>{b.purity}%</td>
                <td style={{ padding:"10px 12px" }}><Badge type={b.status} /></td>
                <td style={{ padding:"10px 12px", fontSize:12, color:"var(--color-text-secondary)" }}>{b.collected}</td>
                <td style={{ padding:"10px 12px" }}>
                  {b.status==="available" && (
                    <button onClick={() => onDelete(b.id)} style={{ background:"#FCEBEB", color:"#791F1F",
                      border:"0.5px solid #F7C1C1", padding:"3px 8px", borderRadius:5, cursor:"pointer", fontSize:11 }}>Remove</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────── ANALYTICS ─────────────────────────── */
function AnalyticsPage({ blocks, bids, orders }) {
  const totalWeight = blocks.reduce((a,b)=>a+b.weight,0);
  const totalBids   = bids.length;
  const avgBid      = totalBids ? Math.round(bids.reduce((a,b)=>a+b.amount,0)/totalBids) : 0;
  const totalRev    = orders.reduce((a,o)=>a+o.amount,0);

  const conversionRate = totalBids > 0 ? Math.round((bids.filter(b=>b.status==="approved").length/totalBids)*100) : 0;

  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 1.5rem", fontWeight:600, fontSize:20 }}>Analytics & Reports</h2>
      <div style={{ display:"flex", gap:12, marginBottom:"1.5rem", flexWrap:"wrap" }}>
        <StatCard label="Total blocks" value={blocks.length} sub="in system" />
        <StatCard label="Total weight" value={`${totalWeight} kg`} sub="collected" color={C.primary} />
        <StatCard label="Total bids" value={totalBids} sub="placed" color={C.blue} />
        <StatCard label="Avg bid value" value={`₹${avgBid.toLocaleString()}`} sub="per bid" color={C.amberLight} />
        <StatCard label="Total revenue" value={`₹${totalRev.toLocaleString()}`} sub="from sales" color={C.primary} />
        <StatCard label="Bid conversion" value={`${conversionRate}%`} sub="approved/total" color={C.blue} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:"1.25rem" }}>
        {/* Weight by type */}
        <div style={card}>
          <h3 style={cardTitle}>Weight by plastic type</h3>
          {["PET","HDPE","Mixed","PVC","LDPE"].map(t => {
            const w = blocks.filter(b=>b.type===t).reduce((a,b)=>a+b.weight,0);
            const pct = totalWeight ? Math.round((w/totalWeight)*100) : 0;
            return (
              <div key={t} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:5 }}>
                  <span style={{ fontWeight:500 }}>{t}</span>
                  <span style={{ color:"var(--color-text-secondary)" }}>{w} kg ({pct}%)</span>
                </div>
                <div style={{ height:8, background:"var(--color-background-secondary)", borderRadius:99 }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:TYPE_COLOR[t], borderRadius:99 }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Status breakdown */}
        <div style={card}>
          <h3 style={cardTitle}>Block status breakdown</h3>
          {["available","bidding","sold"].map(s => {
            const count = blocks.filter(b=>b.status===s).length;
            const pct   = blocks.length ? Math.round((count/blocks.length)*100) : 0;
            const sc    = { available:C.primary, bidding:C.amber, sold:"#888" }[s];
            return (
              <div key={s} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:5 }}>
                  <span style={{ fontWeight:500, textTransform:"capitalize" }}>{s}</span>
                  <span style={{ color:"var(--color-text-secondary)" }}>{count} blocks ({pct}%)</span>
                </div>
                <div style={{ height:8, background:"var(--color-background-secondary)", borderRadius:99 }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:sc, borderRadius:99 }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Environmental impact */}
        <div style={card}>
          <h3 style={cardTitle}>Environmental impact</h3>
          {[
            { label:"Plastic diverted from rivers", value:`${totalWeight} kg`, icon:"🌊", color:C.blue },
            { label:"CO₂ equivalent saved",         value:`${Math.round(totalWeight*2.1)} kg`, icon:"🌿", color:C.primary },
            { label:"Landfill space saved",          value:`${(totalWeight*0.004).toFixed(1)} m³`, icon:"🗑️", color:C.amber },
          ].map(s => (
            <div key={s.label} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0",
              borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
              <span style={{ fontSize:22 }}>{s.icon}</span>
              <div>
                <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>{s.label}</p>
                <p style={{ margin:0, fontSize:15, fontWeight:500, color:s.color }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Top buyers */}
        <div style={card}>
          <h3 style={cardTitle}>Top buyers by bid amount</h3>
          {Object.entries(bids.reduce((acc,b) => {
            acc[b.buyerName] = (acc[b.buyerName]||0) + b.amount;
            return acc;
          }, {})).sort((a,b)=>b[1]-a[1]).map(([name,total]) => (
            <div key={name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"7px 0", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
              <span style={{ fontSize:13 }}>{name}</span>
              <span style={{ fontSize:13, fontWeight:500, color:C.primary }}>₹{total.toLocaleString()}</span>
            </div>
          ))}
          {bids.length===0 && <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:0 }}>No bids yet.</p>}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── USERS ─────────────────────────── */
function UsersPage({ extraUsers }) {
  const allUsers = [...USERS, ...extraUsers];
  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 1.5rem", fontWeight:600, fontSize:20 }}>User Management</h2>
      <div style={{ ...card, padding:0, overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:400 }}>
          <thead>
            <tr style={{ background:"var(--color-background-secondary)" }}>
              {["Name","Email","Role","Status"].map(h => (
                <th key={h} style={{ textAlign:"left", padding:"10px 16px", fontWeight:500,
                  fontSize:12, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allUsers.map(u => (
              <tr key={u.id} style={{ borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:"50%", flexShrink:0,
                      background:u.role==="admin"?"#EEEDFE":"#E1F5EE",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:13, fontWeight:600, color:u.role==="admin"?"#3C3489":"#085041" }}>
                      {u.name.charAt(0)}
                    </div>
                    <span style={{ fontWeight:500 }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ padding:"12px 16px", color:"var(--color-text-secondary)", fontSize:12 }}>{u.email}</td>
                <td style={{ padding:"12px 16px" }}><Badge type={u.role} /></td>
                <td style={{ padding:"12px 16px" }}><Badge type="available" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────── MY BIDS ─────────────────────────── */
function MyBidsPage({ bids, blocks, user }) {
  const [filter, setFilter] = useState("all");
  const myBids = bids.filter(b=>b.buyerId===user.id).sort((a,b)=>new Date(b.time)-new Date(a.time));
  const filtered = filter==="all" ? myBids : myBids.filter(b=>b.status===filter);

  return (
    <div style={{ padding:"1.5rem" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.25rem", flexWrap:"wrap", gap:10 }}>
        <h2 style={{ margin:0, fontWeight:600, fontSize:20 }}>My Bids</h2>
        <div style={{ display:"flex", gap:6 }}>
          {["all","pending","approved","rejected"].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding:"5px 12px", fontSize:12, borderRadius:99, border:"0.5px solid var(--color-border-secondary)",
              cursor:"pointer", fontWeight:filter===s?500:400,
              background:filter===s?C.primary:"transparent",
              color:filter===s?"#fff":"var(--color-text-secondary)" }}>
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length===0 && (
        <div style={{ textAlign:"center", color:"var(--color-text-secondary)", padding:"3rem 1rem" }}>
          <div style={{ fontSize:36, marginBottom:12 }}>🔨</div>
          <p style={{ margin:0 }}>{myBids.length===0 ? "You haven't placed any bids yet. Browse the marketplace to start bidding." : "No bids in this category."}</p>
        </div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {filtered.map(bid => {
          const block = blocks.find(b=>b.id===bid.blockId);
          const isTop = bids.filter(b=>b.blockId===bid.blockId && b.status==="pending").sort((a,b)=>b.amount-a.amount)[0]?.id===bid.id;
          const borderColor = bid.status==="approved"?"#9FE1CB": bid.status==="rejected"?"#F7C1C1":"var(--color-border-tertiary)";
          return (
            <div key={bid.id} style={{ background:"var(--color-background-primary)", border:`0.5px solid ${borderColor}`,
              borderRadius:"var(--border-radius-lg)", padding:"1.25rem",
              display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:32 }}>{block?.image || "📦"}</span>
                <div>
                  <p style={{ margin:0, fontWeight:500, fontSize:14 }}>{block?.name || bid.blockId}</p>
                  <p style={{ margin:"2px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>Placed: {bid.time}</p>
                  <div style={{ display:"flex", gap:5, marginTop:3, flexWrap:"wrap" }}>
                    {isTop && bid.status==="pending" && (
                      <span style={{ fontSize:11, background:"#E1F5EE", color:"#085041", padding:"2px 7px", borderRadius:99 }}>Leading bid</span>
                    )}
                    {block && <Badge type={block.status} />}
                  </div>
                </div>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ margin:0, fontSize:18, fontWeight:600, color:C.primary }}>₹{bid.amount.toLocaleString()}</p>
                <Badge type={bid.status} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────── ORDERS ─────────────────────────── */
function OrdersPage({ orders, blocks, user }) {
  const myOrders = orders.filter(o=>o.buyerId===user.id);
  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 1.5rem", fontWeight:600, fontSize:20 }}>My Orders</h2>
      {myOrders.length===0 && (
        <div style={{ textAlign:"center", color:"var(--color-text-secondary)", padding:"3rem 1rem" }}>
          <div style={{ fontSize:36, marginBottom:12 }}>📋</div>
          <p style={{ margin:0 }}>No orders yet. Win a bid to create an order.</p>
        </div>
      )}
      {myOrders.map(order => {
        const block = blocks.find(b=>b.id===order.blockId);
        const step  = order.step ?? (order.status==="delivered" ? 5 : 2);
        return (
          <div key={order.id} style={{ ...card, marginBottom:"1rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"1.5rem", flexWrap:"wrap", gap:10 }}>
              <div>
                <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)", fontFamily:"monospace" }}>Order {order.id}</p>
                <h3 style={{ margin:"3px 0 0", fontWeight:500, fontSize:16 }}>{block?.name || order.blockId}</h3>
                <p style={{ margin:"3px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>Ordered on {order.date}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ margin:0, fontSize:20, fontWeight:600, color:C.primary }}>₹{order.amount.toLocaleString()}</p>
                <Badge type={order.status} />
              </div>
            </div>
            {/* Tracking steps — responsive */}
            <div style={{ overflowX:"auto" }}>
              <div style={{ display:"flex", alignItems:"flex-start", minWidth:360 }}>
                {ORDER_STEPS.map((s,i) => (
                  <div key={s} style={{ display:"flex", alignItems:"flex-start", flex: i<ORDER_STEPS.length-1?1:0 }}>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                      <div style={{ width:28, height:28, borderRadius:"50%", fontSize:12, fontWeight:600,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        background: i<step ? C.primary : "var(--color-background-secondary)",
                        border: `2px solid ${i<step ? C.primary : "var(--color-border-tertiary)"}`,
                        color: i<step ? "#fff" : "var(--color-text-secondary)" }}>
                        {i<step ? "✓" : i+1}
                      </div>
                      <span style={{ fontSize:10, color: i<step ? C.primary : "var(--color-text-secondary)",
                        marginTop:4, whiteSpace:"nowrap", textAlign:"center" }}>{s}</span>
                    </div>
                    {i<ORDER_STEPS.length-1 && (
                      <div style={{ flex:1, height:2, background: i<step-1 ? C.primary : "var(--color-background-secondary)",
                        margin:"13px 4px 0" }} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────── IMPACT ─────────────────────────── */
function ImpactPage({ blocks }) {
  const total  = blocks.reduce((a,b)=>a+b.weight,0);
  const rivers = [...new Set(blocks.map(b=>b.location))];
  const stats  = [
    { icon:"🌊", label:"Plastic removed from waterways",    value:`${total.toLocaleString()} kg`,                  color:C.blue       },
    { icon:"🌿", label:"CO₂ equivalent offset",             value:`${Math.round(total*2.1).toLocaleString()} kg`,   color:C.primary    },
    { icon:"🐟", label:"Marine ecosystem benefit",          value:`${rivers.length} river systems`,                 color:C.blueLight  },
    { icon:"♻️", label:"Plastic entering circular economy", value:`${Math.round(total*0.87)} kg`,                   color:"#1D9E75"    },
    { icon:"🗑️", label:"Landfill space saved",              value:`${(total*0.004).toFixed(1)} m³`,                 color:C.amber      },
    { icon:"🏭", label:"Recycling companies engaged",       value:`${[...new Set(USERS.filter(u=>u.role==="buyer").map(u=>u.name))].length} active buyers`, color:"#7F77DD" },
  ];
  return (
    <div style={{ padding:"1.5rem" }}>
      <h2 style={{ margin:"0 0 0.5rem", fontWeight:600, fontSize:20 }}>Environmental Impact</h2>
      <p style={{ color:"var(--color-text-secondary)", margin:"0 0 1.5rem", fontSize:14 }}>RiverGuard's contribution to a cleaner India</p>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"1rem", marginBottom:"1.5rem" }}>
        {stats.map(s => (
          <div key={s.label} style={{ ...card }}>
            <span style={{ fontSize:28 }}>{s.icon}</span>
            <p style={{ margin:"10px 0 4px", fontSize:12, color:"var(--color-text-secondary)" }}>{s.label}</p>
            <p style={{ margin:0, fontSize:18, fontWeight:600, color:s.color }}>{s.value}</p>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ margin:"0 0 1rem", fontWeight:500, fontSize:14 }}>Rivers cleaned by RiverGuard AI</h3>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {rivers.map(r => {
            const w = blocks.filter(b=>b.location===r).reduce((a,b)=>a+b.weight,0);
            const n = blocks.filter(b=>b.location===r).length;
            return (
              <div key={r} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"10px 12px", background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)",
                flexWrap:"wrap", gap:6 }}>
                <span style={{ fontSize:12, display:"flex", alignItems:"center", gap:6 }}>📍 {r}</span>
                <span style={{ fontSize:12, color:C.primary, fontWeight:500 }}>{w} kg · {n} block{n>1?"s":""}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── SHARED STYLES ─────────────────────────── */
const card = {
  background:"var(--color-background-primary)",
  border:"0.5px solid var(--color-border-tertiary)",
  borderRadius:"var(--border-radius-lg)",
  padding:"1.25rem",
};
const cardTitle = { margin:"0 0 1rem", fontWeight:500, fontSize:14 };
const ghostBtn  = { padding:"7px 12px", fontSize:12, border:"0.5px solid var(--color-border-secondary)",
  borderRadius:"var(--border-radius-md)", background:"transparent", cursor:"pointer",
  color:"var(--color-text-secondary)" };
const selectStyle = { padding:"9px 10px", border:"0.5px solid var(--color-border-secondary)",
  borderRadius:"var(--border-radius-md)", fontSize:13, background:"var(--color-background-primary)",
  color:"var(--color-text-primary)", cursor:"pointer" };

/* ─────────────────────────── APP ─────────────────────────── */
export default function App() {
  const [user,       setUser]       = useState(null);
  const [active,     setActive]     = useState("");
  const [blocks,     setBlocks]     = useState(initialBlocks);
  const [bids,       setBids]       = useState(initialBids);
  const [orders,     setOrders]     = useState(initialOrders);
  const [bidModal,   setBidModal]   = useState(null);
  const [viewModal,  setViewModal]  = useState(null);
  const [notifs,     setNotifs]     = useState([]);
  const [mobileNav,  setMobileNav]  = useState(false);
  const [extraUsers, setExtraUsers] = useState([]);

  const addNotif = useCallback((msg, type="success") => {
    const id = Date.now();
    setNotifs(n => [...n, { id, msg, type }]);
    setTimeout(() => setNotifs(n => n.filter(x=>x.id!==id)), 4000);
  }, []);

  const handleLogin = (u) => {
    // Track registered users for admin panel
    if (!USERS.find(x=>x.id===u.id)) setExtraUsers(p=>[...p, u]);
    setUser(u);
    setActive(u.role==="admin" ? "dashboard" : "marketplace");
  };

  const handleLogout = () => { setUser(null); setActive(""); setMobileNav(false); };

  const handleBid = (block, amount) => {
    if (!amount || amount < block.price) { addNotif("Bid must be at or above base price","error"); return; }
    const topBid = bids.filter(b=>b.blockId===block.id && b.status==="pending").sort((a,b)=>b.amount-a.amount)[0];
    if (topBid && amount <= topBid.amount) { addNotif(`Bid must exceed current top bid of ₹${topBid.amount.toLocaleString()}`,"error"); return; }
    const newBid = { id:`BID${Date.now()}`, blockId:block.id, buyerId:user.id, buyerName:user.name,
      amount, time:new Date().toISOString().slice(0,16).replace("T"," "), status:"pending" };
    setBids(b => [...b, newBid]);
    setBlocks(bl => bl.map(b => b.id===block.id ? {...b, status:"bidding"} : b));
    addNotif(`Bid of ₹${amount.toLocaleString()} placed on ${block.name}`);
  };

  const handleApprove = (bid) => {
    setBids(b => b.map(x =>
      x.id===bid.id ? {...x, status:"approved"} :
      x.blockId===bid.blockId && x.id!==bid.id ? {...x, status:"rejected"} : x
    ));
    setBlocks(bl => bl.map(b => b.id===bid.blockId ? {...b, status:"sold"} : b));
    const newOrder = { id:`ORD${Date.now()}`, blockId:bid.blockId, buyerId:bid.buyerId,
      buyerName:bid.buyerName, amount:bid.amount, status:"delivered",
      date:new Date().toISOString().slice(0,10), step:5 };
    setOrders(o => [...o, newOrder]);
    addNotif(`Bid by ${bid.buyerName} approved for ₹${bid.amount.toLocaleString()}`);
  };

  const handleReject = (bid) => {
    setBids(b => b.map(x => x.id===bid.id ? {...x, status:"rejected"} : x));
    // If all pending bids for this block are gone, revert status to available
    const remaining = bids.filter(b=>b.blockId===bid.blockId && b.id!==bid.id && b.status==="pending");
    if (remaining.length===0) {
      setBlocks(bl => bl.map(b => b.id===bid.blockId && b.status==="bidding" ? {...b, status:"available"} : b));
    }
    addNotif(`Bid by ${bid.buyerName} rejected`, "warning");
  };

  const handleAddBlock = (data) => {
    const id = `B${String(blocks.length+1).padStart(3,"0")}`;
    setBlocks(b => [...b, { ...data, id }]);
    addNotif(`Block "${data.name}" added to inventory`);
  };

  const handleDeleteBlock = (id) => {
    setBlocks(b => b.filter(x => x.id!==id));
    addNotif("Block removed from inventory", "warning");
  };

  const allNav = user?.role==="admin"
    ? [{id:"dashboard",icon:"📊",label:"Dashboard"},{id:"inventory",icon:"📦",label:"Inventory"},
       {id:"bids",icon:"🔨",label:"Manage Bids"},{id:"analytics",icon:"📈",label:"Analytics"},
       {id:"users",icon:"👥",label:"Users"}]
    : [{id:"marketplace",icon:"🏪",label:"Marketplace"},{id:"mybids",icon:"🔨",label:"My Bids"},
       {id:"orders",icon:"📋",label:"My Orders"},{id:"impact",icon:"🌿",label:"Impact Stats"}];

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const renderPage = () => {
    if (user.role==="admin") {
      if (active==="dashboard") return <DashboardPage blocks={blocks} bids={bids} orders={orders} />;
      if (active==="inventory") return <InventoryPage blocks={blocks} onAdd={handleAddBlock} onDelete={handleDeleteBlock} />;
      if (active==="bids")      return <ManageBidsPage blocks={blocks} bids={bids} onApprove={handleApprove} onReject={handleReject} />;
      if (active==="analytics") return <AnalyticsPage blocks={blocks} bids={bids} orders={orders} />;
      if (active==="users")     return <UsersPage extraUsers={extraUsers} />;
    } else {
      if (active==="marketplace") return <MarketplacePage blocks={blocks} bids={bids} user={user} onBid={b=>setBidModal(b)} onView={b=>setViewModal(b)} />;
      if (active==="mybids")      return <MyBidsPage bids={bids} blocks={blocks} user={user} />;
      if (active==="orders")      return <OrdersPage orders={orders} blocks={blocks} user={user} />;
      if (active==="impact")      return <ImpactPage blocks={blocks} />;
    }
    return null;
  };

  return (
    <>
      <style>{`
        .rg-sidebar-desktop { display: flex !important; }
        .rg-mobile-header   { display: none !important; }
        @media (max-width: 640px) {
          .rg-sidebar-desktop { display: none !important; }
          .rg-mobile-header   { display: flex !important; }
        }
      `}</style>

      <div style={{ display:"flex", height:"100vh", overflow:"hidden",
        fontFamily:"var(--font-sans)", background:"var(--color-background-tertiary)" }}>
        <h2 className="sr-only">RiverGuard Marketplace — plastic block trading platform</h2>
        <Notification notifs={notifs} onDismiss={id=>setNotifs(n=>n.filter(x=>x.id!==id))} />

        <Sidebar user={user} active={active} setActive={setActive} onLogout={handleLogout}
          mobileOpen={mobileNav} onMobileClose={() => setMobileNav(false)} />

        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <MobileHeader user={user} active={active} allNav={allNav} onMenuOpen={() => setMobileNav(true)} />
          <main style={{ flex:1, overflowY:"auto" }}>
            {renderPage()}
          </main>
        </div>

        {bidModal && (
          <BidModal block={bidModal} bids={bids} user={user}
            onClose={() => setBidModal(null)} onSubmit={handleBid} />
        )}
        {viewModal && (
          <BidModal block={viewModal} bids={bids} user={user}
            onClose={() => setViewModal(null)} onSubmit={handleBid} />
        )}
      </div>
    </>
  );
}
