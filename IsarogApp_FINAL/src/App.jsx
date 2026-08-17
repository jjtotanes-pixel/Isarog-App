import { useState, useEffect, useCallback } from "react";
import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";

const LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAFO0lEQVR4nO2VfYxU1RmHn/fce+fO7OzM7M7CLprwoTZSN2gEaQTUUKImjcYYSt24rdtqjIKpX22aBhPidEONTWPEtn6EEglicO2iRsE20TZhk9aKKyDiRxCkipYgC8sys58z997z9o+9JNvdRSMxQZJ5/jnnvufNe373d76gSpUqVc4eVJEzrWFSVJHOThwA7cT5Vgk9KQxgxyamnOzrmPgZQwsYgDfX0bRrE6v3vsCR3c/x+3+vIw//7+zpclpLoYrs3Ik7fz7BW8/w43SSDXUZvL5+8D0YHuFzKzw4t5UNELt5E1YE/cYFji2uirAZIy1EADs3cUNDli0nBthbqbDeCCuMYaYxOI15OHKcf2J5YO4tvAGwrYALwPehqwvb3o49bYGFAuZUBbrXMz2ZYqVxuMw1PDHQy/PzlxNs38h5nvC4FbYmHK7LprnBKpSGWF8OKSxo479j63R24rTEP/u1BQJ0Fkg0N7Osf4g3F97Gp7s7uFCV6xQWG3jtrS6eXv5ngpO5Le1U3thIo4loXngbXe92cLW1/Kohxw/6+rGVgAeCiFJtirlhwB/mtfEhgIIIky//BIGqyObNmMt9vttfptURwqEyU+szXGwth4sDbNUh/jJ/+aiwbQXcJe1EjJtgx1q8kzn7tzCvPMKqGp+ldRk4+AW9wMsYtjXM4KUZixj+Og6KFpA1RS7dfYBw41b2qOI8fLe5b82z3itHS+UDALdcS3rfQb+xe1/5E4ArL6b+nHyNX+ObusMl0/P69tJxEVCFO5dkLyiVveFVv+6tSyp3nRjhsWWtMw9t/NORXxi/0lM71b546W5KMsmWmkygC4TAY74rtzbm9JpAzW+DimSn1MnHNb78/Z0DwbOLLvIfyablfsdEl/21O9jTsji1M5mQJtfIrvpas8CqrjhWlK45M82roapmUqZBVF6/56m+e578eX7ZjCZ5shKYLQlPm2oy9qEl9x/v5jfIeJHmVNYmXGo9j1xfmZRBrqjLSLNV+dfQsHQvmk3GYueIEFp17gLUEaYBg9t3DbZ6LlNQaTu3QVfmc2ZBb5/eKqovzDrHufupe3NL67KsDUL6f7j66B2lfl2x/6D5TASlfeI+PKVAVUJVAhGOEEVXRVb3+x5rHU8Xhpq4OlI5WAn0IxFubm4mAXzhGM698ns1H48E2lMcsKt8l9nDI2pP2P7DYUSpEihRaBqNkAki3bvuvvxF35nubD1/mvwMYHPnRD2nFgj1gGfUaY6Mc0cY6drIAuiPIuUmV3QwsuzNpExuVq3fpko+DHUY5LWUJ43ptFwQ4fxRwZxXn/udOLQeK0bHPvqPdISRdtRnnOtztXKjVeYZuAJg6gcTt9ykhwRQ12VBwmX2rBE6inl3rudyrZ+QQ54X/C3puTN27AvfLizGfafitzmeeT/tSYOKJjb9Y3jLypbsT8qhTa55aeDph35ad0kyZa9PumYgmQ2fv/3hgaNG4NXV+aWeMXPSvryNaM+iXx7bpYqMf22+7B7MAA6jTvYDxTiWAySRIFmpcAgYBqYCCaAPyMdtOZcjUSziA0PxeA4oAUlgEIiANKOH8uhkIiYTaAAL3AzUxgWmyWh7XOGzOHY+8J4xTBfLHjUkgSZrcVxDKlJmqbJBhGuMwRdhKIqoUaUXcD2PXlGyFhJYCC2PAhX4agclTpoWCzTACcAHauJ+Of7Ox+4mgR5Gr6gpsTvEbWMcH4ydTMcuNsRzRfH4/tiYs4sv24MyZlzHxHRcjo6LT5YDE9/a8XOffe5VqVKlSpUqVc48/wMEixyaqDoBxwAAAABJRU5ErkJggg==";
const C = { gold: "#D4A017", dark: "#1a1a1a", bg: "#f5f5f0", white: "#fff", green: "#2E7D32", red: "#c62828", gray: "#888", lg: "#f0f0f0" };
const TABS = [{id:"dash",label:"Home",icon:"\u{1F4CA}"},{id:"proj",label:"Projects",icon:"\u{1F3D7}\uFE0F"},{id:"quote",label:"Quote",icon:"\u{1F9EE}"},{id:"mat",label:"Materials",icon:"\u{1F9F1}"},{id:"inv",label:"Inventory",icon:"\u{1F4E6}"},{id:"crew",label:"Crew",icon:"\u{1F477}"}];

const DEFAULT_RATES = {
  basic:{min:18000,max:20000,label:"Basic (Half Concrete + Cladding)"},standard:{min:24000,max:26000,label:"Standard (Half Concrete + Cladding)"},premium:{min:26000,max:28000,label:"Premium (Half Concrete + Cladding)"},
  fc_bungalow:{min:26000,max:30000,label:"Full Concrete Bungalow"},fc_twostorey:{min:27000,max:31000,label:"Full Concrete Two-Storey"},
  elevated:{min:25000,max:28000,label:"Elevated"},loft:{min:28000,max:32000,label:"Loft"},
  aframe:{min:29000,max:33000,label:"A-Frame"},second_floor:{min:15000,max:20000,label:"2nd Floor (Slab Exists)"},
  open_ext:{min:6000,max:8000,label:"Open Extension (roof + posts)"},
  roof_full:{min:2200,max:2500,label:"Full New Roof"},roof_no_insulation:{min:2100,max:2400,label:"Roof No Insulation"},roof_no_gutter:{min:1900,max:2200,label:"Roof No Gutter/Flashing"},roof_sheets_purlins:{min:1700,max:2000,label:"Roof Sheets + Purlins Only"},roof_reroof:{min:1300,max:1800,label:"Re-roof Standard"},roof_basic:{min:900,max:1300,label:"Re-roof Basic"},roof_repair:{min:500,max:800,label:"Repair/Patch"},
  garage_basic:{min:7000,max:10000,label:"Garage Basic"},garage_standard:{min:10000,max:13000,label:"Garage Standard"},garage_premium:{min:13000,max:16000,label:"Garage Premium"},
};

const RADJ=[{l:"Shed/Gable",p:0},{l:"Hip/Quatro Aguas (+12%)",p:12},{l:"Dutch Gable (+17%)",p:17},{l:"L/T Shape (+20%)",p:20},{l:"Multi-level (+25%)",p:25}];
const DIST=[{l:"0-30km (0%)",p:0},{l:"30-60km (+3%)",p:3},{l:"60-100km (+5%)",p:5},{l:"100-150km (+8%)",p:8},{l:"150+km (+10%)",p:10}];
const MCATS=[{v:"general",l:"General"},{v:"concrete",l:"Concrete"},{v:"steel",l:"Steel"},{v:"roofing",l:"Roofing"},{v:"cladding",l:"Cladding"},{v:"electrical",l:"Electrical"},{v:"plumbing",l:"Plumbing"},{v:"finishing",l:"Finishing (tiles, PVC)"},{v:"paint",l:"Paint / Primer"},{v:"hardware",l:"Hardware (screws, nails)"},{v:"doors_windows",l:"Doors / Windows"},{v:"insulation",l:"Insulation"},{v:"tools",l:"Tools / Equipment"}];
const UNITS=[{v:"pcs",l:"Pieces"},{v:"bags",l:"Bags"},{v:"meters",l:"Meters"},{v:"sqm",l:"Sqm"},{v:"rolls",l:"Rolls"},{v:"sheets",l:"Sheets"},{v:"boxes",l:"Boxes"},{v:"kg",l:"Kg"},{v:"liters",l:"Liters"}];
const ROLES=[{v:"foreman",l:"Foreman"},{v:"mason",l:"Mason"},{v:"welder",l:"Welder"},{v:"electrician",l:"Electrician"},{v:"plumber",l:"Plumber"},{v:"carpenter",l:"Carpenter"},{v:"painter",l:"Painter"},{v:"roofer",l:"Roofer"},{v:"helper",l:"Helper"}];

// Firebase storage hook - real-time sync
function useFS(userId, key, def) {
  const [data, setData] = useState(def);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!userId) { setLoaded(true); return; }
    const unsub = onSnapshot(doc(db, "users", userId, "data", key), (snap) => {
      if (snap.exists()) setData(snap.data().value);
      setLoaded(true);
    }, (err) => { console.log("Sync error:", err); setLoaded(true); });
    return unsub;
  }, [userId, key]);
  const save = useCallback(async (v) => {
    setData(v);
    if (!userId) return;
    try { await setDoc(doc(db, "users", userId, "data", key), { value: v, updatedAt: new Date().toISOString() }); } catch (e) { console.log("Save error:", e); }
  }, [userId, key]);
  return [data, save, loaded];
}

const fmt = n => "\u20B1" + Number(n || 0).toLocaleString("en-PH", { maximumFractionDigits: 0 });
const uid = () => Date.now().toString() + Math.random().toString(36).slice(2, 6);
const td = () => new Date().toISOString().split("T")[0];

// UI Components
function In({label,value,onChange,type,placeholder,style:s}){return(<div style={{marginBottom:10,...(s||{})}}>{label&&<label style={{fontSize:11,color:C.gray,display:"block",marginBottom:3,fontWeight:500}}>{label}</label>}<input type={type||"text"} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder||""} style={{width:"100%",padding:"9px 10px",border:"1px solid #ddd",borderRadius:8,fontSize:13,background:C.white,boxSizing:"border-box",outline:"none"}}/></div>);}
function Sl({label,value,onChange,options}){return(<div style={{marginBottom:10}}>{label&&<label style={{fontSize:11,color:C.gray,display:"block",marginBottom:3,fontWeight:500}}>{label}</label>}<select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"9px 10px",border:"1px solid #ddd",borderRadius:8,fontSize:13,background:C.white,boxSizing:"border-box"}}>{options.map(o=><option key={o.value||o.v} value={o.value||o.v}>{o.label||o.l}</option>)}</select></div>);}
function Bt({children,onClick,color,full,small,outline}){return(<button onClick={onClick} style={{background:outline?"transparent":(color||C.gold),color:outline?(color||C.gold):C.white,border:outline?"1px solid "+(color||C.gold):"none",borderRadius:8,padding:small?"5px 12px":"10px 16px",fontSize:small?11:13,fontWeight:600,cursor:"pointer",width:full?"100%":"auto"}}>{children}</button>);}
function Cd({children,style:s,onClick}){return(<div onClick={onClick} style={{background:C.white,borderRadius:12,padding:14,marginBottom:10,boxShadow:"0 1px 3px rgba(0,0,0,0.06)",...(s||{})}}>{children}</div>);}
function St({label,value,color,sub}){return(<div style={{background:C.white,borderRadius:10,padding:12,textAlign:"center",boxShadow:"0 1px 3px rgba(0,0,0,0.06)",flex:"1 1 45%",minWidth:100}}><div style={{fontSize:10,color:C.gray,marginBottom:2}}>{label}</div><div style={{fontSize:16,fontWeight:700,color:color||C.dark}}>{value}</div>{sub&&<div style={{fontSize:10,color:C.gray,marginTop:1}}>{sub}</div>}</div>);}
function Rw({left,right,bold,border}){return(<div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",fontSize:13,borderBottom:border?"1px solid #f0f0f0":"none"}}><span style={{color:C.gray}}>{left}</span><span style={{fontWeight:bold?700:500,color:bold?C.gold:C.dark}}>{right}</span></div>);}
function PB({pct}){return(<div style={{background:"#eee",borderRadius:4,height:6,marginTop:4}}><div style={{background:pct>90?C.red:pct>70?C.gold:C.green,borderRadius:4,height:6,width:Math.min(pct,100)+"%"}}/></div>);}
function Sec({title,right,children}){return(<div style={{marginBottom:16}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><h3 style={{fontSize:15,fontWeight:700,color:C.dark,margin:0}}>{title}</h3>{right}</div>{children}</div>);}
function Em({text}){return<Cd><p style={{color:C.gray,fontSize:12,margin:0,textAlign:"center",padding:8}}>{text}</p></Cd>;}
function Md({title,onClose,children}){return(<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.5)",zIndex:100,display:"flex",alignItems:"flex-end",justifyContent:"center"}}><div style={{background:C.white,borderRadius:"16px 16px 0 0",width:"100%",maxWidth:480,maxHeight:"85vh",overflow:"auto",padding:20}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h3 style={{fontSize:16,fontWeight:700,margin:0}}>{title}</h3><button onClick={onClose} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:C.gray}}>x</button></div>{children}</div></div>);}
function Chip({label,active,onClick}){return<button onClick={onClick} style={{padding:"5px 12px",borderRadius:16,border:"none",fontSize:11,fontWeight:600,cursor:"pointer",background:active?C.gold:C.lg,color:active?C.white:C.gray}}>{label}</button>;}

// Price alerts
function getPriceAlerts(materials){const grouped={};(materials||[]).forEach(m=>{const n=m.name.toLowerCase().trim();if(!grouped[n])grouped[n]=[];grouped[n].push(m);});const alerts=[];Object.entries(grouped).forEach(([name,purchases])=>{if(purchases.length<2)return;const sorted=[...purchases].sort((a,b)=>(a.date||"").localeCompare(b.date||""));const latest=sorted[sorted.length-1];const prev=sorted[sorted.length-2];const lp=Number(latest.unitPrice);const pp=Number(prev.unitPrice);if(pp>0&&lp>0){const pct=Math.round(((lp-pp)/pp)*100);if(pct>=10)alerts.push({name:latest.name,pct,latest:lp,prev:pp,date:latest.date,supplier:latest.supplier});}});return alerts.sort((a,b)=>b.pct-a.pct);}

// Data export function
function exportData(projects, materials, inventory, crew, rates) {
  const data = { projects, materials, inventory, crew, rates, exportDate: new Date().toISOString(), version: "2.0" };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "isarog_backup_" + td() + ".json"; a.click();
  URL.revokeObjectURL(url);
}

// =================== DASHBOARD ===================
function Dash({projects,inventory,crew,materials,setTab}){
  const act=projects.filter(p=>p.status==="active");const comp=projects.filter(p=>p.status==="completed");
  const tc=act.reduce((s,p)=>s+(Number(p.contract)||0),0);const ts=act.reduce((s,p)=>s+(p.expenses||[]).reduce((es,e)=>es+(Number(e.amount)||0),0),0);
  const iv=inventory.reduce((s,i)=>s+(Number(i.qty)*Number(i.unitPrice||0)),0);
  const priceAlerts=getPriceAlerts(materials);
  const allGross=projects.reduce((s,p)=>s+(Number(p.contract)||0),0);const allCosts=projects.reduce((s,p)=>s+(p.expenses||[]).reduce((es,e)=>es+(Number(e.amount)||0),0),0);
  const allNet=allGross-allCosts;const allCollected=projects.reduce((s,p)=>s+(p.payments||[]).reduce((ps,pay)=>ps+(Number(pay.amount)||0),0),0);
  const compGross=comp.reduce((s,p)=>s+(Number(p.contract)||0),0);const compCosts=comp.reduce((s,p)=>s+(p.expenses||[]).reduce((es,e)=>es+(Number(e.amount)||0),0),0);
  const compNet=compGross-compCosts;const compMargin=compGross>0?Math.round((compNet/compGross)*100):0;
  return(<div>
    <div style={{marginBottom:16}}><h2 style={{fontSize:20,fontWeight:800,color:C.dark,margin:0}}>Mt. Isarog</h2><p style={{fontSize:12,color:C.gray,margin:"2px 0 0"}}>Business Overview</p></div>
    <Cd style={{background:C.dark,borderRadius:14,marginBottom:14}}>
      <div style={{fontSize:12,fontWeight:700,color:C.gold,marginBottom:10}}>Company Financials</div>
      <Rw left="Gross Revenue" right={fmt(allGross)} bold/><Rw left="Total Costs" right={fmt(allCosts)} border/><Rw left="Net Income" right={fmt(allNet)} bold border/>
      <Rw left="Collected" right={fmt(allCollected)} border/><Rw left="Pending" right={fmt(allGross-allCollected)}/>
      {comp.length>0&&<div style={{marginTop:8,paddingTop:8,borderTop:"1px solid #333"}}><div style={{fontSize:11,color:C.gray}}>Completed ({comp.length}): Profit {fmt(compNet)} ({compMargin}%)</div></div>}
    </Cd>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:16}}>
      <St label="Active" value={act.length} color={C.gold}/><St label="Completed" value={comp.length} color={C.green}/>
      <St label="Inventory" value={fmt(iv)} color={C.dark}/><St label="Crew" value={crew.filter(c=>c.active).length} color={C.dark}/>
    </div>
    {priceAlerts.length>0&&<Sec title={"\u26A0\uFE0F Price Increases"} right={<Bt small onClick={()=>setTab("mat")} outline>View</Bt>}>
      <Cd style={{background:"#fff8e1",border:"1px solid #ffe082"}}><div style={{fontSize:11,color:C.gold,fontWeight:600,marginBottom:8}}>Materials up 10%+. Consider adjusting rates.</div>
      {priceAlerts.slice(0,5).map((a,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:i<Math.min(priceAlerts.length,5)-1?"1px solid #ffe082":"none"}}><div><div style={{fontSize:12,fontWeight:600}}>{a.name}</div><div style={{fontSize:10,color:C.gray}}>{a.date}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:12,fontWeight:700,color:C.red}}>{"\u2B06"}{a.pct}%</div><div style={{fontSize:10,color:C.gray}}>{fmt(a.prev)}{"\u2192"}{fmt(a.latest)}</div></div></div>))}</Cd>
    </Sec>}
    <Sec title="Active Projects" right={<Bt small onClick={()=>setTab("proj")}>View All</Bt>}>
      {act.length===0?<Em text="No active projects"/>:act.slice(0,4).map(p=>{const sp=(p.expenses||[]).reduce((s,e)=>s+(Number(e.amount)||0),0);const pct=Number(p.contract)?Math.round((sp/Number(p.contract))*100):0;return(<Cd key={p.id}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontWeight:600,fontSize:13}}>{p.name}</div><div style={{fontSize:11,color:C.gray}}>{p.location}</div></div><div style={{textAlign:"right"}}><div style={{fontWeight:700,fontSize:14,color:C.green}}>{fmt(p.contract)}</div><div style={{fontSize:10,color:C.gray}}>Spent: {fmt(sp)}</div></div></div><PB pct={pct}/></Cd>);})}
    </Sec>
  </div>);
}

// =================== PROJECTS ===================
function Proj({projects,setProjects}){
  const[modal,setModal]=useState(null);const[sel,setSel]=useState(null);const[filter,setFilter]=useState("all");
  const[form,setForm]=useState({name:"",location:"",contract:"",sqm:"",type:"standard",client:"",phone:""});
  const[expF,setExpF]=useState({desc:"",amount:"",cat:"materials",date:td(),note:""});
  const[payF,setPayF]=useState({amount:"",date:td(),note:""});
  const save=()=>{if(!form.name||!form.contract)return;setProjects([...projects,{id:uid(),...form,status:"active",expenses:[],payments:[],createdAt:td()}]);setForm({name:"",location:"",contract:"",sqm:"",type:"standard",client:"",phone:""});setModal(null);};
  const addE=()=>{if(!expF.desc||!expF.amount)return;setProjects(projects.map(p=>p.id===sel?{...p,expenses:[...(p.expenses||[]),{id:uid(),...expF}]}:p));setExpF({desc:"",amount:"",cat:"materials",date:td(),note:""});setModal(null);};
  const addP=()=>{if(!payF.amount)return;setProjects(projects.map(p=>p.id===sel?{...p,payments:[...(p.payments||[]),{id:uid(),...payF}]}:p));setPayF({amount:"",date:td(),note:""});setModal(null);};
  const delE=(pid,eid)=>setProjects(projects.map(p=>p.id===pid?{...p,expenses:(p.expenses||[]).filter(e=>e.id!==eid)}:p));
  const tog=pid=>setProjects(projects.map(p=>p.id===pid?{...p,status:p.status==="active"?"completed":"active"}:p));
  const filt=filter==="all"?projects:projects.filter(p=>p.status===filter);
  const vp=sel?projects.find(p=>p.id===sel):null;
  if(modal==="view"&&vp){const sp=(vp.expenses||[]).reduce((s,e)=>s+(Number(e.amount)||0),0);const pd=(vp.payments||[]).reduce((s,p)=>s+(Number(p.amount)||0),0);const ms=(vp.expenses||[]).filter(e=>e.cat==="materials").reduce((s,e)=>s+(Number(e.amount)||0),0);const ls=(vp.expenses||[]).filter(e=>e.cat==="labor").reduce((s,e)=>s+(Number(e.amount)||0),0);const pr=(Number(vp.contract)||0)-sp;const mg=Number(vp.contract)?Math.round((pr/Number(vp.contract))*100):0;const pct=Number(vp.contract)?Math.round((sp/Number(vp.contract))*100):0;
    return(<div><button onClick={()=>{setModal(null);setSel(null);}} style={{background:"none",border:"none",color:C.gold,fontSize:13,cursor:"pointer",padding:0,marginBottom:10}}>{"< Back"}</button>
      <h2 style={{fontSize:18,fontWeight:800,margin:0}}>{vp.name}</h2><p style={{fontSize:12,color:C.gray,margin:"2px 0"}}>{vp.location} | {vp.sqm}sqm</p>
      {vp.client&&<p style={{fontSize:12,color:C.gray,margin:0}}>Client: {vp.client} {vp.phone&&"| "+vp.phone}</p>}
      <div style={{display:"flex",flexWrap:"wrap",gap:8,margin:"12px 0"}}><St label="Contract" value={fmt(vp.contract)} color={C.green}/><St label="Spent" value={fmt(sp)} color={C.red}/><St label="Profit" value={fmt(pr)} color={pr>0?C.green:C.red} sub={mg+"% margin"}/><St label="Collected" value={fmt(pd)} sub={fmt((Number(vp.contract)||0)-pd)+" pending"}/></div>
      <Cd><div style={{fontSize:12,fontWeight:600,marginBottom:6}}>Budget ({pct}%)</div><PB pct={pct}/><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.gray,marginTop:6}}><span>Mat: {fmt(ms)}</span><span>Labor: {fmt(ls)}</span><span>Other: {fmt(sp-ms-ls)}</span></div></Cd>
      <div style={{display:"flex",gap:8,marginBottom:12}}><Bt small full onClick={()=>{setSel(vp.id);setModal("exp");}}>+ Expense</Bt><Bt small full onClick={()=>{setSel(vp.id);setModal("pay");}} color={C.green}>+ Payment</Bt></div>
      <Sec title="Expenses">{(vp.expenses||[]).length===0?<Em text="No expenses"/>:(vp.expenses||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(e=>(<Cd key={e.id}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontWeight:500,fontSize:13}}>{e.desc}</div><div style={{fontSize:10,color:C.gray}}>{e.cat} | {e.date}</div></div><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontWeight:600,fontSize:13,color:C.red}}>{fmt(e.amount)}</span><button onClick={()=>delE(vp.id,e.id)} style={{background:"none",border:"none",color:C.red,cursor:"pointer"}}>x</button></div></div></Cd>))}</Sec>
      <Sec title="Payments">{(vp.payments||[]).length===0?<Em text="No payments"/>:(vp.payments||[]).map(p=>(<Cd key={p.id}><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:12,color:C.gray}}>{p.date} {p.note&&"| "+p.note}</span><span style={{fontWeight:600,color:C.green}}>{fmt(p.amount)}</span></div></Cd>))}</Sec>
      <Bt small onClick={()=>tog(vp.id)} color={vp.status==="active"?C.gray:C.green} full>{vp.status==="active"?"Mark Completed":"Reactivate"}</Bt>
    </div>);}
  return(<div><Sec title="Projects" right={<Bt small onClick={()=>setModal("add")}>+ New</Bt>}>
    <div style={{display:"flex",gap:6,marginBottom:10}}>{["all","active","completed"].map(f=><Chip key={f} label={f.charAt(0).toUpperCase()+f.slice(1)} active={filter===f} onClick={()=>setFilter(f)}/>)}</div>
    {filt.length===0?<Em text="No projects"/>:filt.map(p=>{const sp=(p.expenses||[]).reduce((s,e)=>s+(Number(e.amount)||0),0);const pr=(Number(p.contract)||0)-sp;return(<Cd key={p.id} onClick={()=>{setSel(p.id);setModal("view");}} style={{cursor:"pointer"}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontWeight:600,fontSize:13}}>{p.name}</div><div style={{fontSize:11,color:C.gray}}>{p.location} | {p.sqm}sqm</div></div><div style={{textAlign:"right"}}><span style={{padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:600,background:p.status==="active"?"#e8f5e9":"#e0e0e0",color:p.status==="active"?C.green:C.gray}}>{p.status}</span><div style={{fontSize:13,fontWeight:700,color:C.green,marginTop:4}}>{fmt(p.contract)}</div></div></div><div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginTop:6}}><span style={{color:C.red}}>Spent: {fmt(sp)}</span><span style={{color:pr>0?C.green:C.red}}>Profit: {fmt(pr)}</span></div></Cd>);})}
  </Sec>
  {modal==="add"&&<Md title="New Project" onClose={()=>setModal(null)}><In label="Project Name" value={form.name} onChange={v=>setForm({...form,name:v})}/><In label="Location" value={form.location} onChange={v=>setForm({...form,location:v})}/><In label="Client" value={form.client} onChange={v=>setForm({...form,client:v})}/><In label="Phone" value={form.phone} onChange={v=>setForm({...form,phone:v})}/><In label="Contract Price" value={form.contract} onChange={v=>setForm({...form,contract:v})} type="number"/><In label="SQM" value={form.sqm} onChange={v=>setForm({...form,sqm:v})} type="number"/><Bt onClick={save} full>Add Project</Bt></Md>}
  {modal==="exp"&&<Md title="Add Expense" onClose={()=>setModal(null)}><In label="Description" value={expF.desc} onChange={v=>setExpF({...expF,desc:v})}/><In label="Amount" value={expF.amount} onChange={v=>setExpF({...expF,amount:v})} type="number"/><Sl label="Category" value={expF.cat} onChange={v=>setExpF({...expF,cat:v})} options={[{value:"materials",label:"Materials"},{value:"labor",label:"Labor"},{value:"logistics",label:"Logistics (fuel, transport, accommodation)"},{value:"professional",label:"Professional (architect, engineer)"},{value:"food",label:"Food / Meals"},{value:"fuel",label:"Fuel / Gas"},{value:"tools",label:"Tools / Equipment"},{value:"permits",label:"Permits / Fees"},{value:"misc",label:"Misc / Other"}]}/><In label="Date" value={expF.date} onChange={v=>setExpF({...expF,date:v})} type="date"/><In label="Notes" value={expF.note} onChange={v=>setExpF({...expF,note:v})}/><Bt onClick={addE} full>Save</Bt></Md>}
  {modal==="pay"&&<Md title="Record Payment" onClose={()=>setModal(null)}><In label="Amount" value={payF.amount} onChange={v=>setPayF({...payF,amount:v})} type="number"/><In label="Date" value={payF.date} onChange={v=>setPayF({...payF,date:v})} type="date"/><In label="Notes" value={payF.note} onChange={v=>setPayF({...payF,note:v})}/><Bt onClick={addP} full color={C.green}>Save</Bt></Md>}
  </div>);
}

// =================== QUOTATION ===================
function Quote({rates,setRates}){
  const[mode,setMode]=useState("house");const[showRates,setShowRates]=useState(false);
  const[sqm,setSqm]=useState("");const[type,setType]=useState("standard");const[dist,setDist]=useState("0");const[margin,setMargin]=useState("30");
  const[roofType,setRoofType]=useState("roof_full");const[roofAdj,setRoofAdj]=useState("0");const[roofArea,setRoofArea]=useState("");
  const[garType,setGarType]=useState("garage_basic");const[result,setResult]=useState(null);
  const[editKey,setEditKey]=useState(null);const[editMin,setEditMin]=useState("");const[editMax,setEditMax]=useState("");
  const hR=Object.entries(rates).filter(([k])=>!k.startsWith("roof_")&&!k.startsWith("garage_"));
  const rR=Object.entries(rates).filter(([k])=>k.startsWith("roof_"));
  const gR=Object.entries(rates).filter(([k])=>k.startsWith("garage_"));
  const saveR=()=>{if(!editKey)return;setRates({...rates,[editKey]:{...rates[editKey],min:Number(editMin),max:Number(editMax)}});setEditKey(null);};
  const calc=()=>{let r,a;if(mode==="house"){r=rates[type];a=Number(sqm);}else if(mode==="roof"){r=rates[roofType];a=Number(roofArea);}else if(mode==="garage"){r=rates[garType];a=Number(sqm);}if(!a||!r)return;const d=Number(dist),m=Number(margin)/100,ra=mode==="roof"?Number(roofAdj):0;const bL=a*r.min*(1+ra/100),bH=a*r.max*(1+ra/100);const aL=bL*(1+d/100),aH=bH*(1+d/100);const cL=aL*(1-m),cH=aH*(1-m);setResult({area:a,aL,aH,cL,cH,pL:aL-cL,pH:aH-cH,margin:Number(margin),label:r.label});};
  const rateEditor=(entries)=>entries.map(([k,v])=>(<div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:"1px solid #f0f0f0"}}><span style={{fontSize:12,flex:1}}>{v.label}</span>{editKey===k?<div style={{display:"flex",gap:4,alignItems:"center"}}><input value={editMin} onChange={e=>setEditMin(e.target.value)} style={{width:60,padding:4,fontSize:11,border:"1px solid #ddd",borderRadius:4}} type="number"/><span style={{fontSize:11}}>-</span><input value={editMax} onChange={e=>setEditMax(e.target.value)} style={{width:60,padding:4,fontSize:11,border:"1px solid #ddd",borderRadius:4}} type="number"/><button onClick={saveR} style={{background:C.green,color:C.white,border:"none",borderRadius:4,padding:"3px 8px",fontSize:10,cursor:"pointer"}}>Save</button></div>:<div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:12,color:C.gray}}>{fmt(v.min)}-{fmt(v.max)}</span><button onClick={()=>{setEditKey(k);setEditMin(v.min);setEditMax(v.max);}} style={{background:"none",border:"none",color:C.gold,cursor:"pointer",fontSize:11}}>Edit</button></div>}</div>));
  return(<div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><h2 style={{fontSize:18,fontWeight:800,color:C.dark,margin:0}}>Quotation</h2><Bt small onClick={()=>setShowRates(!showRates)} outline>{showRates?"Close":"Edit Rates"}</Bt></div>
    {showRates&&<Cd style={{border:"2px solid "+C.gold}}><div style={{fontSize:13,fontWeight:700,color:C.gold,marginBottom:10}}>Per SQM Rates</div><div style={{fontSize:11,fontWeight:600,marginBottom:6}}>House</div>{rateEditor(hR)}<div style={{fontSize:11,fontWeight:600,marginTop:10,marginBottom:6}}>Roofing</div>{rateEditor(rR)}<div style={{fontSize:11,fontWeight:600,marginTop:10,marginBottom:6}}>Garage</div>{rateEditor(gR)}</Cd>}
    <div style={{display:"flex",gap:6,marginBottom:12}}>{[["house","House"],["roof","Roofing"],["garage","Garage"]].map(([m,l])=><Chip key={m} label={l} active={mode===m} onClick={()=>{setMode(m);setResult(null);}}/>)}</div>
    <Cd>{mode==="house"&&<><In label="SQM" value={sqm} onChange={setSqm} type="number"/><Sl label="Type" value={type} onChange={setType} options={hR.map(([k,v])=>({value:k,label:v.label}))}/></>}{mode==="roof"&&<><In label="Roof Area (sqm)" value={roofArea} onChange={setRoofArea} type="number"/><Sl label="Scope" value={roofType} onChange={setRoofType} options={rR.map(([k,v])=>({value:k,label:v.label}))}/><Sl label="Shape" value={roofAdj} onChange={setRoofAdj} options={RADJ.map(r=>({value:String(r.p),label:r.l}))}/></>}{mode==="garage"&&<><In label="SQM" value={sqm} onChange={setSqm} type="number"/><Sl label="Type" value={garType} onChange={setGarType} options={gR.map(([k,v])=>({value:k,label:v.label}))}/></>}<Sl label="Distance" value={dist} onChange={setDist} options={DIST.map(d=>({value:String(d.p),label:d.l}))}/><In label="Margin (%)" value={margin} onChange={setMargin} type="number"/><Bt onClick={calc} full>Calculate</Bt></Cd>
    {result&&<Cd style={{border:"2px solid "+C.gold}}><div style={{fontSize:13,fontWeight:700,color:C.gold,marginBottom:10}}>{result.label}</div><Rw left="Area" right={result.area+" sqm"} border/><Rw left="Quote" right={fmt(result.aL)+" - "+fmt(result.aH)} bold border/><Rw left="Est. Cost" right={fmt(result.cL)+" - "+fmt(result.cH)} border/><Rw left="Profit" right={fmt(result.pL)+" - "+fmt(result.pH)} border/><Rw left="Margin" right={result.margin+"%"} bold/><div style={{marginTop:10,fontSize:11,color:C.gray}}>50% DP: {fmt(result.aH*0.5)} | 30%: {fmt(result.aH*0.3)} | 20%: {fmt(result.aH*0.2)}</div></Cd>}
  </div>);
}

// =================== MATERIALS ===================
function MatDB({materials,setMaterials}){
  const[modal,setModal]=useState(null);const[sel,setSel]=useState(null);const[search,setSearch]=useState("");const[filter,setFilter]=useState("all");
  const[form,setForm]=useState({name:"",qty:"",unit:"pcs",unitPrice:"",supplier:"",category:"general",project:"",date:td(),note:""});
  const add=()=>{if(!form.name||!form.unitPrice)return;setMaterials([...materials,{id:uid(),...form}]);setForm({name:"",qty:"",unit:"pcs",unitPrice:"",supplier:"",category:"general",project:"",date:td(),note:""});setModal(null);};
  const cats=["all",...new Set(materials.map(m=>m.category||"general"))];
  const filtered=materials.filter(m=>filter==="all"||m.category===filter).filter(m=>!search||m.name.toLowerCase().includes(search.toLowerCase()));
  const grouped={};materials.forEach(m=>{const n=m.name.toLowerCase().trim();if(!grouped[n])grouped[n]=[];grouped[n].push(m);});
  const vm=sel?materials.find(m=>m.id===sel):null;
  if(modal==="history"&&vm){const name=vm.name.toLowerCase().trim();const history=(grouped[name]||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||""));const prices=history.map(h=>Number(h.unitPrice)).filter(p=>p>0);const avg=prices.length?Math.round(prices.reduce((a,b)=>a+b,0)/prices.length):0;const lowest=prices.length?Math.min(...prices):0;const highest=prices.length?Math.max(...prices):0;
    return(<div><button onClick={()=>{setModal(null);setSel(null);}} style={{background:"none",border:"none",color:C.gold,fontSize:13,cursor:"pointer",padding:0,marginBottom:10}}>{"< Back"}</button><h2 style={{fontSize:18,fontWeight:800,margin:0}}>{vm.name}</h2><p style={{fontSize:12,color:C.gray,margin:"2px 0 12px"}}>{history.length} purchases</p><div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}><St label="Average" value={fmt(avg)}/><St label="Lowest" value={fmt(lowest)} color={C.green}/><St label="Highest" value={fmt(highest)} color={C.red}/></div><Sec title="History">{history.map(h=>(<Cd key={h.id} style={{borderLeft:"3px solid "+C.gold}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontSize:12,fontWeight:600}}>{fmt(h.unitPrice)}/{h.unit} x {h.qty}</div><div style={{fontSize:10,color:C.gray}}>{h.date} | {h.supplier||"?"} | {h.project||"?"}</div></div><span style={{fontSize:13,fontWeight:700,color:C.gold}}>{fmt(Number(h.unitPrice)*Number(h.qty))}</span></div></Cd>))}</Sec></div>);}
  return(<div><Sec title="Materials" right={<Bt small onClick={()=>setModal("add")}>+ Purchase</Bt>}>
    <In placeholder="Search..." value={search} onChange={setSearch} style={{marginBottom:6}}/><div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}>{cats.map(ct=><Chip key={ct} label={ct} active={filter===ct} onClick={()=>setFilter(ct)}/>)}</div>
    <div style={{fontSize:12,color:C.gray,marginBottom:8}}>{filtered.length} records | Total: <strong style={{color:C.gold}}>{fmt(filtered.reduce((s,m)=>s+(Number(m.unitPrice)*Number(m.qty||0)),0))}</strong></div>
    {filtered.length===0?<Em text="No materials"/>:filtered.sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(m=>{const nm=m.name.toLowerCase().trim();const allS=materials.filter(x=>x.name.toLowerCase().trim()===nm).sort((a,b)=>(a.date||"").localeCompare(b.date||""));const idx=allS.findIndex(x=>x.id===m.id);const prev=idx>0?allS[idx-1]:null;let trend=null;if(prev&&Number(prev.unitPrice)>0&&Number(m.unitPrice)>0){const pct=Math.round(((Number(m.unitPrice)-Number(prev.unitPrice))/Number(prev.unitPrice))*100);if(pct!==0)trend={pct,up:pct>0};}return(<Cd key={m.id} onClick={()=>{setSel(m.id);setModal("history");}} style={{cursor:"pointer"}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontWeight:600,fontSize:13}}>{m.name} {trend&&<span style={{fontSize:10,fontWeight:700,color:trend.up?C.red:C.green,marginLeft:4}}>{trend.up?"\u2B06":"\u2B07"}{Math.abs(trend.pct)}%</span>}</div><div style={{fontSize:10,color:C.gray}}>{m.date} | {m.supplier||"?"} | {m.project||"?"}</div></div><div style={{textAlign:"right"}}><div style={{fontWeight:700,fontSize:13,color:C.gold}}>{fmt(m.unitPrice)}/{m.unit}</div><div style={{fontSize:10,color:C.gray}}>x{m.qty} = {fmt(Number(m.unitPrice)*Number(m.qty))}</div></div></div></Cd>);})}
  </Sec>
  {modal==="add"&&<Md title="Log Purchase" onClose={()=>setModal(null)}><In label="Material Name" value={form.name} onChange={v=>setForm({...form,name:v})}/><Sl label="Category" value={form.category} onChange={v=>setForm({...form,category:v})} options={MCATS}/><div style={{display:"flex",gap:8}}><In label="Qty" value={form.qty} onChange={v=>setForm({...form,qty:v})} type="number" style={{flex:1}}/><div style={{width:100}}><Sl label="Unit" value={form.unit} onChange={v=>setForm({...form,unit:v})} options={UNITS}/></div></div><In label="Unit Price" value={form.unitPrice} onChange={v=>setForm({...form,unitPrice:v})} type="number"/><In label="Supplier" value={form.supplier} onChange={v=>setForm({...form,supplier:v})} placeholder="e.g. TNSL"/><In label="Project" value={form.project} onChange={v=>setForm({...form,project:v})}/><In label="Date" value={form.date} onChange={v=>setForm({...form,date:v})} type="date"/><In label="Notes" value={form.note} onChange={v=>setForm({...form,note:v})}/><Bt onClick={add} full>Log Purchase</Bt></Md>}
  </div>);
}

// =================== INVENTORY ===================
function Inv({inventory,setInventory}){
  const[modal,setModal]=useState(null);const[sel,setSel]=useState(null);const[search,setSearch]=useState("");const[filter,setFilter]=useState("all");
  const[form,setForm]=useState({name:"",qty:"",unit:"pcs",unitPrice:"",supplier:"",minStock:"0",category:"general"});
  const[txF,setTxF]=useState({type:"in",qty:"",unitPrice:"",date:td(),project:"",note:"",supplier:""});
  const addI=()=>{if(!form.name)return;const txs=Number(form.qty)>0?[{id:uid(),type:"in",qty:form.qty,unitPrice:form.unitPrice,date:td(),note:"Initial",supplier:form.supplier}]:[];setInventory([...inventory,{id:uid(),...form,transactions:txs}]);setForm({name:"",qty:"",unit:"pcs",unitPrice:"",supplier:"",minStock:"0",category:"general"});setModal(null);};
  const addTx=iid=>{if(!txF.qty)return;setInventory(inventory.map(i=>{if(i.id===iid){const nq=txF.type==="in"?Number(i.qty)+Number(txF.qty):Number(i.qty)-Number(txF.qty);return{...i,qty:Math.max(0,nq).toString(),unitPrice:txF.type==="in"&&txF.unitPrice?txF.unitPrice:i.unitPrice,transactions:[...(i.transactions||[]),{id:uid(),...txF}]};}return i;}));setTxF({type:"in",qty:"",unitPrice:"",date:td(),project:"",note:"",supplier:""});setModal(null);};
  const delI=iid=>{setInventory(inventory.filter(i=>i.id!==iid));setModal(null);setSel(null);};
  const cats=["all",...new Set(inventory.map(i=>i.category||"general"))];
  const filt=inventory.filter(i=>filter==="all"||i.category===filter).filter(i=>!search||i.name.toLowerCase().includes(search.toLowerCase()));
  const vi=sel?inventory.find(i=>i.id===sel):null;
  if(modal==="view"&&vi){const txs=(vi.transactions||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||""));return(<div><button onClick={()=>{setModal(null);setSel(null);}} style={{background:"none",border:"none",color:C.gold,fontSize:13,cursor:"pointer",padding:0,marginBottom:10}}>{"< Back"}</button><h2 style={{fontSize:18,fontWeight:800,margin:0}}>{vi.name}</h2><div style={{display:"flex",flexWrap:"wrap",gap:8,margin:"12px 0"}}><St label="Stock" value={vi.qty+" "+vi.unit} color={Number(vi.qty)<=0?C.red:C.dark}/><St label="Price" value={fmt(vi.unitPrice)} color={C.gold}/><St label="Value" value={fmt(Number(vi.qty)*Number(vi.unitPrice))} color={C.green}/></div><div style={{display:"flex",gap:8,marginBottom:12}}><Bt small full onClick={()=>{setSel(vi.id);setTxF({...txF,type:"in"});setModal("tx");}} color={C.green}>+ In</Bt><Bt small full onClick={()=>{setSel(vi.id);setTxF({...txF,type:"out"});setModal("tx");}} color={C.red}>- Out</Bt></div><Sec title="Transactions">{txs.length===0?<Em text="None"/>:txs.map(t=>(<Cd key={t.id} style={{borderLeft:"3px solid "+(t.type==="in"?C.green:C.red)}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontSize:12,fontWeight:600,color:t.type==="in"?C.green:C.red}}>{t.type==="in"?"IN":"OUT"} {t.qty} {vi.unit}</div><div style={{fontSize:10,color:C.gray}}>{t.date} {t.project&&"| "+t.project}</div></div>{t.unitPrice&&<span style={{fontSize:12,color:C.gray}}>{fmt(t.unitPrice)}/ea</span>}</div></Cd>))}</Sec><Bt small onClick={()=>delI(vi.id)} color={C.red} outline full>Delete</Bt></div>);}
  return(<div><Sec title="Inventory" right={<Bt small onClick={()=>setModal("add")}>+ Add</Bt>}><In placeholder="Search..." value={search} onChange={setSearch} style={{marginBottom:6}}/><div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}>{cats.map(ct=><Chip key={ct} label={ct} active={filter===ct} onClick={()=>setFilter(ct)}/>)}</div><div style={{fontSize:12,color:C.gray,marginBottom:8}}>Value: <strong style={{color:C.green}}>{fmt(filt.reduce((s,i)=>s+(Number(i.qty)*Number(i.unitPrice||0)),0))}</strong></div>{filt.length===0?<Em text="No items"/>:filt.map(i=>(<Cd key={i.id} onClick={()=>{setSel(i.id);setModal("view");}} style={{cursor:"pointer"}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontWeight:600,fontSize:13}}>{i.name}</div><div style={{fontSize:10,color:C.gray}}>{i.category}</div></div><div style={{textAlign:"right"}}><div style={{fontWeight:700,fontSize:14,color:Number(i.qty)<=Number(i.minStock||0)?C.red:C.dark}}>{i.qty} {i.unit}</div><div style={{fontSize:10,color:C.gray}}>{fmt(i.unitPrice)}/{i.unit}</div></div></div></Cd>))}</Sec>
  {modal==="add"&&<Md title="Add Item" onClose={()=>setModal(null)}><In label="Name" value={form.name} onChange={v=>setForm({...form,name:v})}/><Sl label="Category" value={form.category} onChange={v=>setForm({...form,category:v})} options={MCATS}/><In label="Qty" value={form.qty} onChange={v=>setForm({...form,qty:v})} type="number"/><Sl label="Unit" value={form.unit} onChange={v=>setForm({...form,unit:v})} options={UNITS}/><In label="Unit Price" value={form.unitPrice} onChange={v=>setForm({...form,unitPrice:v})} type="number"/><In label="Supplier" value={form.supplier} onChange={v=>setForm({...form,supplier:v})}/><In label="Min Stock Alert" value={form.minStock} onChange={v=>setForm({...form,minStock:v})} type="number"/><Bt onClick={addI} full>Add</Bt></Md>}
  {modal==="tx"&&<Md title={txF.type==="in"?"Stock In":"Stock Out"} onClose={()=>setModal(null)}><In label="Qty" value={txF.qty} onChange={v=>setTxF({...txF,qty:v})} type="number"/>{txF.type==="in"&&<In label="Unit Price" value={txF.unitPrice} onChange={v=>setTxF({...txF,unitPrice:v})} type="number"/>}{txF.type==="in"&&<In label="Supplier" value={txF.supplier} onChange={v=>setTxF({...txF,supplier:v})}/>}{txF.type==="out"&&<In label="Project" value={txF.project} onChange={v=>setTxF({...txF,project:v})}/>}<In label="Date" value={txF.date} onChange={v=>setTxF({...txF,date:v})} type="date"/><Bt onClick={()=>addTx(sel)} full color={txF.type==="in"?C.green:C.red}>{txF.type==="in"?"Add":"Remove"}</Bt></Md>}
  </div>);
}

// =================== CREW ===================
function exportCrewHistory(c) {
  const hourlyRate = Number(c.rate) / 8; const otRate = hourlyRate * 1.25;
  const tds = (c.logs || []).reduce((s, l) => s + Number(l.days), 0);
  const totalOtHrs = (c.logs || []).reduce((s, l) => s + Number(l.otHours || 0), 0);
  const regularPay = tds * Number(c.rate); const otPay = totalOtHrs * otRate; const tp = regularPay + otPay;
  const totalAdv = (c.advances || []).reduce((s, a) => s + Number(a.amount), 0);
  const totalPaid = (c.payments || []).reduce((s, p) => s + Number(p.amount), 0);
  const balance = tp - totalAdv - totalPaid;
  const allEntries = [
    ...(c.logs || []).map(l => { const lOt = Number(l.otHours || 0); const lOtPay = lOt * otRate; const lReg = Number(l.days) * Number(c.rate); return { date: l.date, type: "WORK", desc: l.days + " day(s)" + (lOt > 0 ? " + " + lOt + "hr OT" : "") + " - " + (l.project || "?"), earned: lReg + lOtPay, deducted: 0 }; }),
    ...(c.advances || []).map(a => ({ date: a.date, type: "CASH ADVANCE", desc: a.note || "Cash advance", earned: 0, deducted: Number(a.amount) })),
    ...(c.payments || []).map(p => ({ date: p.date, type: "PAYMENT", desc: p.note || "Payment released", earned: 0, deducted: Number(p.amount) })),
  ].sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  let running = 0;
  let html = "<html><head><title>" + c.name + " - Payroll History</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:20px auto;padding:0 16px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #ddd;padding:8px;font-size:12px;text-align:left}th{background:#D4A017;color:white}.right{text-align:right}.green{color:#2E7D32}.red{color:#c62828}.gold{color:#D4A017}h1{color:#D4A017;font-size:20px}h2{font-size:14px;color:#888}.summary{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}.sbox{flex:1;min-width:100px;background:#f5f5f0;border-radius:8px;padding:12px;text-align:center}.sbox .val{font-size:16px;font-weight:700}.sbox .lbl{font-size:10px;color:#888}@media print{body{margin:0}}</style></head><body>";
  html += "<h1>Mt. Isarog Construction Services</h1><h2>Payroll History</h2><hr>";
  html += "<p><strong>Name:</strong> " + c.name + " | <strong>Role:</strong> " + c.role + " | <strong>Daily Rate:</strong> P" + Number(c.rate).toLocaleString() + " | <strong>OT Rate:</strong> P" + Math.round(otRate).toLocaleString() + "/hr (1.25x)</p>";
  html += "<div class='summary'><div class='sbox'><div class='lbl'>Regular Pay</div><div class='val green'>P" + regularPay.toLocaleString() + "</div><div class='lbl'>" + tds + " days</div></div><div class='sbox'><div class='lbl'>OT Pay (1.25x)</div><div class='val gold'>P" + Math.round(otPay).toLocaleString() + "</div><div class='lbl'>" + totalOtHrs + " hours</div></div><div class='sbox'><div class='lbl'>Total Earned</div><div class='val green'>P" + Math.round(tp).toLocaleString() + "</div></div><div class='sbox'><div class='lbl'>Advances</div><div class='val red'>P" + totalAdv.toLocaleString() + "</div></div><div class='sbox'><div class='lbl'>Payments</div><div class='val'>P" + totalPaid.toLocaleString() + "</div></div><div class='sbox'><div class='lbl'>Balance " + (balance >= 0 ? "(Owed)" : "(Debt)") + "</div><div class='val " + (balance >= 0 ? "green" : "red") + "'>P" + Math.abs(Math.round(balance)).toLocaleString() + "</div></div></div>";
  html += "<table><tr><th>Date</th><th>Type</th><th>Description</th><th class='right'>Regular Pay</th><th class='right'>OT Hours</th><th class='right'>OT Pay</th><th class='right'>Advance/Payment</th><th class='right'>Running Balance</th></tr>";
  const allEntriesExport = [
    ...(c.logs || []).map(l => { const lOt = Number(l.otHours || 0); const lOtPay = Math.round(lOt * otRate); const lReg = Number(l.days) * Number(c.rate); return { date: l.date, type: "WORK", desc: l.days + " day(s) - " + (l.project || "?") + (l.note ? " (" + l.note + ")" : ""), regPay: lReg, otHrs: lOt, otPay: lOtPay, earned: lReg + lOtPay, deducted: 0 }; }),
    ...(c.advances || []).map(a => ({ date: a.date, type: "CASH ADVANCE", desc: a.note || "Cash advance", regPay: 0, otHrs: 0, otPay: 0, earned: 0, deducted: Number(a.amount) })),
    ...(c.payments || []).map(p => ({ date: p.date, type: "PAYMENT", desc: p.note || "Payment released", regPay: 0, otHrs: 0, otPay: 0, earned: 0, deducted: Number(p.amount) })),
  ].sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  allEntriesExport.forEach(e => { running += e.earned - e.deducted; html += "<tr><td>" + e.date + "</td><td>" + e.type + "</td><td>" + e.desc + "</td><td class='right green'>" + (e.regPay > 0 ? "P" + e.regPay.toLocaleString() : "") + "</td><td class='right gold'>" + (e.otHrs > 0 ? e.otHrs + "hr" : "") + "</td><td class='right gold'>" + (e.otPay > 0 ? "P" + e.otPay.toLocaleString() : "") + "</td><td class='right red'>" + (e.deducted > 0 ? "P" + e.deducted.toLocaleString() : "") + "</td><td class='right'><strong>P" + Math.round(running).toLocaleString() + "</strong></td></tr>"; });
  html += "</table><p style='font-size:11px;color:#888;margin-top:20px'>Generated: " + new Date().toLocaleDateString() + " | Mt. Isarog Construction Services</p></body></html>";
  const w = window.open("", "_blank"); w.document.write(html); w.document.close();
}

function CrewTab({crew,setCrew}){
  const[modal,setModal]=useState(null);const[sel,setSel]=useState(null);
  const[form,setForm]=useState({name:"",role:"helper",rate:""});
  const[logF,setLogF]=useState({date:td(),days:"1",otHours:"0",project:"",note:""});
  const[advF,setAdvF]=useState({amount:"",date:td(),note:""});
  const[payF,setPayF]=useState({amount:"",date:td(),note:""});
  const addC=()=>{if(!form.name||!form.rate)return;setCrew([...crew,{id:uid(),...form,active:true,logs:[],advances:[],payments:[]}]);setForm({name:"",role:"helper",rate:""});setModal(null);};
  const addL=cid=>{if(!logF.days)return;setCrew(crew.map(c=>c.id===cid?{...c,logs:[...(c.logs||[]),{id:uid(),...logF}]}:c));setLogF({date:td(),days:"1",otHours:"0",project:"",note:""});setModal(null);};
  const addAdv=cid=>{if(!advF.amount)return;setCrew(crew.map(c=>c.id===cid?{...c,advances:[...(c.advances||[]),{id:uid(),...advF}]}:c));setAdvF({amount:"",date:td(),note:""});setModal(null);};
  const addPay=cid=>{if(!payF.amount)return;setCrew(crew.map(c=>c.id===cid?{...c,payments:[...(c.payments||[]),{id:uid(),...payF}]}:c));setPayF({amount:"",date:td(),note:""});setModal(null);};
  const tog=cid=>setCrew(crew.map(c=>c.id===cid?{...c,active:!c.active}:c));
  const delL=(cid,lid)=>setCrew(crew.map(c=>c.id===cid?{...c,logs:(c.logs||[]).filter(l=>l.id!==lid)}:c));
  const delA=(cid,aid)=>setCrew(crew.map(c=>c.id===cid?{...c,advances:(c.advances||[]).filter(a=>a.id!==aid)}:c));
  const delP=(cid,pid)=>setCrew(crew.map(c=>c.id===cid?{...c,payments:(c.payments||[]).filter(p=>p.id!==pid)}:c));
  const vc=sel?crew.find(c=>c.id===sel):null;const tw=crew.filter(c=>c.active).reduce((s,c)=>s+Number(c.rate)*6,0);

  if(modal==="view"&&vc){
    const tds=(vc.logs||[]).reduce((s,l)=>s+Number(l.days),0);
    const totalOtHrs=(vc.logs||[]).reduce((s,l)=>s+Number(l.otHours||0),0);
    const hourlyRate=Number(vc.rate)/8;const otRate=hourlyRate*1.25;
    const regularPay=tds*Number(vc.rate);const otPay=totalOtHrs*otRate;const tp=regularPay+otPay;
    const totalAdv=(vc.advances||[]).reduce((s,a)=>s+Number(a.amount),0);
    const totalPaid=(vc.payments||[]).reduce((s,p)=>s+Number(p.amount),0);
    const balance=tp-totalAdv-totalPaid;
    const bp={};(vc.logs||[]).forEach(l=>{const p=l.project||"?";bp[p]=(bp[p]||0)+Number(l.days);});
    return(<div>
      <button onClick={()=>{setModal(null);setSel(null);}} style={{background:"none",border:"none",color:C.gold,fontSize:13,cursor:"pointer",padding:0,marginBottom:10}}>{"< Back"}</button>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h2 style={{fontSize:18,fontWeight:800,margin:0}}>{vc.name}</h2><Bt small onClick={()=>exportCrewHistory(vc)} color={C.gold}>Print History</Bt></div>
      <p style={{fontSize:12,color:C.gray,margin:"2px 0 12px"}}>{vc.role} | {fmt(vc.rate)}/day</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
        <St label="Regular Pay" value={fmt(regularPay)} color={C.green} sub={tds+" days"}/>
        <St label="OT Pay" value={fmt(otPay)} color={C.gold} sub={totalOtHrs+" hrs (1.25x)"}/>
        <St label="Total Earned" value={fmt(tp)} color={C.green}/>
        <St label="Cash Advances" value={fmt(totalAdv)} color={C.red}/>
        <St label="Payments" value={fmt(totalPaid)} color={C.dark}/>
        <St label={balance>=0?"Balance (Owed)":"Balance (Debt)"} value={fmt(Math.abs(balance))} color={balance>=0?C.green:C.red}/>
      </div>
      {Object.keys(bp).length>0&&<Cd><div style={{fontSize:12,fontWeight:600,marginBottom:6}}>By Project</div>{Object.entries(bp).map(([p,d])=><Rw key={p} left={p} right={d+"d ("+fmt(d*Number(vc.rate))+")"} border/>)}</Cd>}
      <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
        <Bt small onClick={()=>{setSel(vc.id);setModal("log");}} color={C.green}>+ Work Days</Bt>
        <Bt small onClick={()=>{setSel(vc.id);setModal("adv");}} color={C.red}>+ Cash Advance</Bt>
        <Bt small onClick={()=>{setSel(vc.id);setModal("cpay");}} color={C.dark}>+ Payment</Bt>
      </div>
      <Sec title="Work Log">{(vc.logs||[]).length===0?<Em text="No work logged"/>:(vc.logs||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(l=>{const lOt=Number(l.otHours||0);const lOtPay=lOt*(Number(vc.rate)/8)*1.25;const lRegPay=Number(l.days)*Number(vc.rate);return(<Cd key={l.id}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontSize:12}}>{l.date} | {l.days}d{lOt>0?" + "+lOt+"hr OT":""} {l.project&&"| "+l.project}</div>{l.note&&<div style={{fontSize:10,color:C.gray}}>{l.note}</div>}</div><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:12,color:C.green,fontWeight:600}}>{fmt(lRegPay+lOtPay)}</span><button onClick={()=>delL(vc.id,l.id)} style={{background:"none",border:"none",color:C.red,cursor:"pointer"}}>x</button></div></div></Cd>);})}</Sec>
      <Sec title="Cash Advances">{(vc.advances||[]).length===0?<Em text="No advances"/>:(vc.advances||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(a=>(<Cd key={a.id} style={{borderLeft:"3px solid "+C.red}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontSize:12}}>{a.date} {a.note&&"| "+a.note}</div></div><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:12,color:C.red,fontWeight:600}}>-{fmt(a.amount)}</span><button onClick={()=>delA(vc.id,a.id)} style={{background:"none",border:"none",color:C.red,cursor:"pointer"}}>x</button></div></div></Cd>))}</Sec>
      <Sec title="Payments Released">{(vc.payments||[]).length===0?<Em text="No payments"/>:(vc.payments||[]).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(p=>(<Cd key={p.id} style={{borderLeft:"3px solid "+C.dark}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontSize:12}}>{p.date} {p.note&&"| "+p.note}</div></div><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:12,color:C.dark,fontWeight:600}}>-{fmt(p.amount)}</span><button onClick={()=>delP(vc.id,p.id)} style={{background:"none",border:"none",color:C.red,cursor:"pointer"}}>x</button></div></div></Cd>))}</Sec>
      <Bt small onClick={()=>tog(vc.id)} color={vc.active?C.red:C.green} full>{vc.active?"Deactivate":"Activate"}</Bt>
    </div>);
  }

  return(<div><Sec title="Crew" right={<Bt small onClick={()=>setModal("add")}>+ Add</Bt>}><Cd><Rw left="Active" right={crew.filter(c=>c.active).length}/><Rw left="Weekly (6d)" right={fmt(tw)} bold/></Cd>{crew.length===0?<Em text="No crew"/>:crew.map(c=>{const tds=(c.logs||[]).reduce((s,l)=>s+Number(l.days),0);const totOt=(c.logs||[]).reduce((s,l)=>s+Number(l.otHours||0),0);const tp=tds*Number(c.rate)+totOt*(Number(c.rate)/8)*1.25;const totalAdv=(c.advances||[]).reduce((s,a)=>s+Number(a.amount),0);const totalPaid=(c.payments||[]).reduce((s,p)=>s+Number(p.amount),0);const bal=tp-totalAdv-totalPaid;return(<Cd key={c.id} onClick={()=>{setSel(c.id);setModal("view");}} style={{cursor:"pointer"}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontWeight:600,fontSize:13}}>{c.name}</div><div style={{fontSize:11,color:C.gray}}>{c.role} | {fmt(c.rate)}/d</div></div><div style={{textAlign:"right"}}><span style={{padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:600,background:c.active?"#e8f5e9":"#ffebee",color:c.active?C.green:C.red}}>{c.active?"On":"Off"}</span><div style={{fontSize:11,color:bal>=0?C.green:C.red,marginTop:2}}>Bal: {fmt(Math.abs(Math.round(bal)))} {bal<0?"(debt)":""}</div></div></div></Cd>);})}</Sec>
  {modal==="add"&&<Md title="Add Worker" onClose={()=>setModal(null)}><In label="Name" value={form.name} onChange={v=>setForm({...form,name:v})}/><Sl label="Role" value={form.role} onChange={v=>setForm({...form,role:v})} options={ROLES}/><In label="Daily Rate" value={form.rate} onChange={v=>setForm({...form,rate:v})} type="number"/><Bt onClick={addC} full>Add</Bt></Md>}
  {modal==="log"&&<Md title="Log Work Days" onClose={()=>setModal(null)}><In label="Date" value={logF.date} onChange={v=>setLogF({...logF,date:v})} type="date"/><div style={{display:"flex",gap:8}}><In label="Days Worked" value={logF.days} onChange={v=>setLogF({...logF,days:v})} type="number" style={{flex:1}}/><In label="OT Hours" value={logF.otHours} onChange={v=>setLogF({...logF,otHours:v})} type="number" style={{flex:1}} placeholder="0"/></div><div style={{fontSize:11,color:C.gray,marginBottom:10}}>OT Rate: {vc?fmt(Math.round(Number(vc.rate)/8*1.25)):""}/hr (1.25x hourly)</div><In label="Project" value={logF.project} onChange={v=>setLogF({...logF,project:v})}/><In label="Notes" value={logF.note} onChange={v=>setLogF({...logF,note:v})}/><Bt onClick={()=>addL(sel)} full color={C.green}>Save</Bt></Md>}
  {modal==="adv"&&<Md title="Log Cash Advance" onClose={()=>setModal(null)}><In label="Amount" value={advF.amount} onChange={v=>setAdvF({...advF,amount:v})} type="number"/><In label="Date" value={advF.date} onChange={v=>setAdvF({...advF,date:v})} type="date"/><In label="Notes" value={advF.note} onChange={v=>setAdvF({...advF,note:v})} placeholder="e.g. for groceries"/><Bt onClick={()=>addAdv(sel)} full color={C.red}>Log Advance</Bt></Md>}
  {modal==="cpay"&&<Md title="Record Payment to Worker" onClose={()=>setModal(null)}><In label="Amount" value={payF.amount} onChange={v=>setPayF({...payF,amount:v})} type="number"/><In label="Date" value={payF.date} onChange={v=>setPayF({...payF,date:v})} type="date"/><In label="Notes" value={payF.note} onChange={v=>setPayF({...payF,note:v})} placeholder="e.g. weekly pay"/><Bt onClick={()=>addPay(sel)} full color={C.dark}>Record Payment</Bt></Md>}
  </div>);
}

// =================== MAIN APP ===================
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState("dash");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [authError, setAuthError] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  useEffect(() => { const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setAuthLoading(false); }); return unsub; }, []);

  const userId = user ? user.uid : null;
  const [projects, setProjects, p1] = useFS(userId, "projects", []);
  const [inventory, setInventory, p2] = useFS(userId, "inventory", []);
  const [crew, setCrew, p3] = useFS(userId, "crew", []);
  const [materials, setMaterials, p4] = useFS(userId, "materials", []);
  const [rates, setRates, p5] = useFS(userId, "rates", DEFAULT_RATES);

  const handleAuth = async () => {
    setAuthError("");
    try {
      if (isSignup) { await createUserWithEmailAndPassword(auth, email, pass); }
      else { await signInWithEmailAndPassword(auth, email, pass); }
    } catch (e) {
      const msg = e.code === "auth/user-not-found" ? "No account found. Click Sign Up." : e.code === "auth/wrong-password" ? "Wrong password" : e.code === "auth/email-already-in-use" ? "Email already registered. Click Login." : e.code === "auth/weak-password" ? "Password must be 6+ characters" : e.code === "auth/invalid-email" ? "Invalid email" : e.message;
      setAuthError(msg);
    }
  };

  if (authLoading) return (<div style={{display:"flex",justifyContent:"center",alignItems:"center",height:"100vh",background:C.dark}}><div style={{textAlign:"center"}}><img src={LOGO} alt="" style={{height:50,marginBottom:8}}/><div style={{fontSize:24,fontWeight:800,color:C.gold}}>MT. ISAROG</div><div style={{fontSize:12,color:C.gray}}>Loading...</div></div></div>);

  if (!user) return (<div style={{display:"flex",justifyContent:"center",alignItems:"center",height:"100vh",background:C.dark}}>
    <div style={{width:"100%",maxWidth:360,padding:30}}>
      <div style={{textAlign:"center",marginBottom:30}}><img src={LOGO} alt="" style={{height:40,marginBottom:8}}/><div style={{fontSize:28,fontWeight:800,color:C.gold}}>MT. ISAROG</div><div style={{fontSize:10,color:C.gray,letterSpacing:2,marginTop:4}}>CONSTRUCTION SERVICES</div><div style={{fontSize:13,color:C.white,marginTop:20}}>{isSignup?"Create Account":"Login"}</div></div>
      <In label="Email" value={email} onChange={v=>{setEmail(v);setAuthError("");}} placeholder="your@email.com"/>
      <In label="Password" value={pass} onChange={v=>{setPass(v);setAuthError("");}} type="password" placeholder="Min 6 characters"/>
      {authError&&<div style={{color:C.red,fontSize:12,marginBottom:10}}>{authError}</div>}
      <Bt full onClick={handleAuth}>{isSignup?"Sign Up":"Login"}</Bt>
      <div style={{textAlign:"center",marginTop:16}}><button onClick={()=>{setIsSignup(!isSignup);setAuthError("");}} style={{background:"none",border:"none",color:C.gold,cursor:"pointer",fontSize:12}}>{isSignup?"Already have account? Login":"First time? Sign Up"}</button></div>
    </div>
  </div>);

  const loaded = p1 && p2 && p3 && p4 && p5;
  if (!loaded) return (<div style={{display:"flex",justifyContent:"center",alignItems:"center",height:"100vh",background:C.bg}}><div style={{textAlign:"center"}}><img src={LOGO} alt="" style={{height:40}}/><div style={{fontSize:16,fontWeight:700,color:C.gold,marginTop:8}}>Syncing data...</div></div></div>);

  return (<div style={{background:C.bg,minHeight:"100vh",fontFamily:"'Inter',-apple-system,sans-serif",paddingBottom:70}}>
    <div style={{background:C.dark,padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:6}}><img src={LOGO} alt="" style={{height:24}}/><div><div style={{fontSize:12,fontWeight:800,color:C.gold}}>MT. ISAROG</div><div style={{fontSize:7,color:C.gray,letterSpacing:1}}>CONSTRUCTION SERVICES</div></div></div>
      <div style={{display:"flex",alignItems:"center",gap:6}}>
        <button onClick={()=>exportData(projects,materials,inventory,crew,rates)} style={{background:C.gold,border:"none",borderRadius:6,color:C.white,cursor:"pointer",fontSize:10,padding:"6px 10px",fontWeight:600}}>Backup</button>
        <button onClick={()=>signOut(auth)} style={{background:"none",border:"1px solid #555",borderRadius:6,color:C.gray,cursor:"pointer",fontSize:10,padding:"5px 10px",fontWeight:600}}>Logout</button>
      </div>
    </div>
    <div style={{padding:16,maxWidth:480,margin:"0 auto"}}>
      {tab==="dash"&&<Dash projects={projects} inventory={inventory} crew={crew} materials={materials} setTab={setTab}/>}
      {tab==="proj"&&<Proj projects={projects} setProjects={setProjects}/>}
      {tab==="quote"&&<Quote rates={rates} setRates={setRates}/>}
      {tab==="mat"&&<MatDB materials={materials} setMaterials={setMaterials}/>}
      {tab==="inv"&&<Inv inventory={inventory} setInventory={setInventory}/>}
      {tab==="crew"&&<CrewTab crew={crew} setCrew={setCrew}/>}
    </div>
    <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.white,borderTop:"1px solid #eee",display:"flex",justifyContent:"center",padding:"4px 0",zIndex:50}}>
      <div style={{display:"flex",maxWidth:480,width:"100%"}}>{TABS.map(t=>(<button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",padding:"5px 0",border:"none",background:"none",cursor:"pointer"}}><span style={{fontSize:16,marginBottom:1}}>{t.icon}</span><span style={{fontSize:8,fontWeight:tab===t.id?700:400,color:tab===t.id?C.gold:C.gray}}>{t.label}</span></button>))}</div>
    </div>
  </div>);
}
