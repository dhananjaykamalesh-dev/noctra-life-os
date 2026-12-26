const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const flat=s=>String(s??"").replace(/\s+/g," ").trim();
const blank=()=>({schema:"noctra.workspace.v1",source:null,phase:"",days:{},notes:[],reviews:[],refs:[],noxHistory:[],legacy:null});
let state=blank(),screen="home",day=today(),sourcePage=1,sourceQuery="",pdf=null,pdfModule=null,model=null,modelState="Off",modelLoading=false,drawing=0,toastTimer,legacyAvailable=false,historyYear="",historyLimit=30,editReview="";
const missions=[
 {name:"Physical transformation & peak aesthetics",short:"Health & presence",page:8},
 {name:"Academic and technical dominance",short:"Academics & tech",page:8},
 {name:"Fully funded American higher studies",short:"Funded studies",page:8},
 {name:"American life preparation",short:"English & culture",page:8},
 {name:"Lazy genius lifestyle",short:"Simple systems",page:9}
];
const nav=[
 ["home","Overview","M3 10 12 3l9 7v10H3zM9 20v-7h6v7"],
 ["day","Daily","M5 5h14v16H5zM8 3v4m8-4v4M8 11h8m-8 4h6"],
 ["missions","Missions","M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"],
 ["source","Blueprint","M12 6c-3-3-6-3-9-2v14c4-1 6 0 9 3 3-3 5-4 9-3V4c-3-1-6-1-9 2zm0 0v15"],
 ["review","Reviews","M20 11a8 8 0 1 1-3-6M17 2v5h5M8 12l3 3 5-6"],
 ["nox","Nox","M12 2 14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"],
 ["archive","Archive","M3 7l9-4 9 4v12l-9 3-9-3zm0 0 9 4 9-4m-9 4v11"]
];
const icon=path=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const go=(id,label,cls="secondary")=>'<button class="'+cls+'" data-go="'+id+'">'+esc(label)+'</button>';
const button=(act,label,cls="primary")=>'<button class="'+cls+'" data-act="'+act+'">'+esc(label)+'</button>';
const intro=(title,desc)=>'<div class="intro"><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>';
const section=(title,sub="")=>'<div class="section"><h2>'+esc(title)+'</h2><small>'+esc(sub)+'</small></div>';
const pageLink=n=>'<button class="quiet" data-page="'+n+'">PDF p. '+n+'</button>';
function toast(t){$("toast").textContent=t;$("toast").style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").style.display="none",3500)}
function mascot(){return '<svg class="orb" viewBox="0 0 220 220" role="img" aria-label="Nox, violet companion"><defs><linearGradient id="fur" x2="1" y2="1"><stop stop-color="#d6bcff"/><stop offset="1" stop-color="#7055c1"/></linearGradient><radialGradient id="glow"><stop stop-color="#a080ff" stop-opacity=".55"/><stop offset="1" stop-color="#a080ff" stop-opacity="0"/></radialGradient></defs><circle cx="110" cy="110" r="108" fill="url(#glow)"/><g class="ring"><circle cx="110" cy="110" r="98" fill="none" stroke="#a88aff" stroke-opacity=".4" stroke-dasharray="2 7"/><circle cx="110" cy="12" r="4" fill="#88eed2"/></g><g class="float"><path d="M43 88 36 39q29 3 46 29 28-8 55 0 20-26 47-29l-9 50q22 28 8 60-12 31-49 38H87q-42-7-53-39-11-30 9-60z" fill="url(#fur)" stroke="#6b52b0" stroke-width="3"/><path d="m44 49 11 32 20-12zm132 0-12 32-20-12z" fill="#edb2dc"/><path d="M49 102q60-32 121 0 15 17 3 38-13 26-62 28-52-1-65-28-10-21 3-38z" fill="#242039" stroke="#b69dff" stroke-width="2"/><ellipse cx="78" cy="125" rx="11" ry="15" fill="#88eed2"/><ellipse cx="142" cy="125" rx="11" ry="15" fill="#88eed2"/><path d="M78 117v16m64-16v16" stroke="#30234c" stroke-width="4" stroke-linecap="round"/><path d="m104 143 6 4 6-4m-6 4q-7 8-13 2m13-2q7 8 13 2" fill="none" stroke="#d5beff" stroke-width="2.3"/><path d="m110 73 6 9-6 9-6-9z" fill="#88eed2"/></g></svg>'}
function currentDay(){return state.days[day]||{checks:{},actions:{},reflection:""}}
function ensureDay(){return state.days[day]||=( {checks:{},actions:{},reflection:""} )}
function sourceReady(){return !!state.source?.pages?.length}
function phaseName(){return ({"1":"Foundation years","2":"Four-year preparation","3":"After settling"})[state.phase]||"Choose your current phase"}
function home(){
 const d=currentDay(),count=missions.filter((_,i)=>d.checks[i]).length;
 return '<section class="hero"><div class="hero-copy"><span class="pill"><span class="dot"></span> LIFELONG WORKSPACE</span><h1>Noctra</h1><p>Your original Life Plan, daily actions and long-term reviews in one private workspace.</p><div class="actions">'+go("day","Open daily check-in","primary")+go("source","Read blueprint")+'</div></div>'+mascot()+'</section>'+
 section("Current phase",today())+'<div class="card"><span class="tag">LIFE STAGE</span><h3>'+esc(phaseName())+'</h3><p>Choose the phase that matches your circumstances. No automatic age-based changes.</p><div class="actions">'+go("missions","Manage phase")+'</div></div>'+
 section("Today’s overview",count+" / 5 missions checked")+'<div class="grid">'+missions.map((m,i)=>'<div class="card mission"><span class="num">MISSION 0'+(i+1)+'</span><h3>'+esc(m.short)+'</h3><p>'+(d.checks[i]?"Checked for this day":"No check-in recorded")+'</p><div class="actions">'+go("day","Check in","quiet")+'</div></div>').join("")+'</div>'+
 section("Original blueprint")+(sourceReady()?'<div class="card"><h3>'+esc(state.source.name)+'</h3><p>'+state.source.pages.length+' original pages stored on this device.</p><div class="actions">'+go("source","Open reader")+'</div></div>':'<div class="notice">Import your original Life Plan PDF to read its pages and search its wording. Your PDF stays on this device.<div class="actions">'+button("importPdf","Import Life Plan PDF")+'</div></div>');
}
function daily(){
 const d=currentDay();
 const years=[...new Set(Object.keys(state.days).map(d=>d.slice(0,4)))].sort().reverse();
 const entries=Object.entries(state.days).filter(([d])=>!historyYear||d.startsWith(historyYear)).sort(([a],[b])=>b.localeCompare(a));
 return intro("Daily check-in","Record what happened in your own words. Check-ins are optional and can be revisited on any date.")+
 '<div class="card"><label class="field">Date<input type="date" id="daySelect" value="'+esc(day)+'"></label><div class="divider"></div>'+
 missions.map((m,i)=>'<div class="history"><label class="checkline"><input type="checkbox" data-check="'+i+'" '+(d.checks[i]?"checked":"")+'>'+esc(m.short)+'</label><label class="field">Action or observation<input data-action="'+i+'" value="'+esc(d.actions[i]||"")+'" placeholder="Your own note for this mission"></label></div>').join("")+
 '<label class="field">Daily reflection<textarea id="reflection" placeholder="What worked? What needs attention?">'+esc(d.reflection)+'</textarea></label><div class="actions">'+button("saveDay","Save check-in")+'</div></div>'+
 section("Daily protocol","Original PDF pp. 10–11")+'<div class="notice">The plan’s targets are flexible. College commitments take precedence, and sleep and health remain protected.<div class="actions">'+pageLink(10)+pageLink(11)+'</div></div>'+
 section("Check-in history",entries.length+" days")+(years.length?'<label class="field">Filter year<select id="historyYear"><option value="">All years</option>'+years.map(y=>'<option '+(historyYear===y?"selected":"")+'>'+esc(y)+'</option>').join("")+'</select></label>':"")+
 '<div class="stack">'+(entries.slice(0,historyLimit).map(([date,r])=>'<div class="card"><span class="tag">'+esc(date)+'</span><p>'+missions.filter((_,i)=>r.checks?.[i]).length+' / 5 missions checked</p><div class="actions"><button class="quiet" data-day="'+esc(date)+'">Open day</button></div></div>').join("")||'<div class="empty">Your saved check-ins will appear here.</div>')+'</div>'+(entries.length>historyLimit?'<div class="actions">'+button("moreHistory","Show older records","secondary")+'</div>':"");
}
function missionView(){
 return intro("Missions","The five missions from your original plan. Set your current phase to guide future reviews.")+
 '<form id="phaseForm" class="card"><label class="field">Current phase<select name="phase">'+[["","Not selected"],["1","Phase 1 — Foundation years"],["2","Phase 2 — Next four years"],["3","Phase 3 — After settling"]].map(([v,t])=>'<option value="'+v+'" '+(state.phase===v?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label><p class="tiny">The plan describes phases 1 and 2 with overlapping ages. Choose based on your circumstances.</p><div class="actions"><button class="primary">Save phase</button></div></form>'+
 section("Five core missions","Original PDF pp. 8–9")+'<div class="grid">'+missions.map((m,i)=>'<div class="card mission"><span class="num">MISSION 0'+(i+1)+'</span><h3>'+esc(m.name)+'</h3><div class="actions">'+pageLink(m.page)+'</div></div>').join("")+'</div>'+
 section("Priority tables","Original PDF pp. 2–8")+'<div class="notice">The original tables contain phase-specific attention scores. Read those scores in context. They do not represent portions of a day or personal worth.<div class="actions">'+[2,4,6].map(pageLink).join("")+'</div></div>';
}
function sourceView(){
 if(!sourceReady())return intro("Blueprint","Your original document is the governing source.")+'<div class="notice">Import the original PDF to use the reader and Nox.<div class="actions">'+button("importPdf","Import PDF")+'</div></div>';
 const pages=state.source.pages,results=pages.map((t,i)=>({t,n:i+1})).filter(x=>!sourceQuery||x.t.toLowerCase().includes(sourceQuery.toLowerCase()));
 return intro("Blueprint",state.source.name+" · "+pages.length+" pages · Original PDF preserved")+
 '<div class="reader"><div class="card stack"><label class="field">Search text<input id="sourceSearch" value="'+esc(sourceQuery)+'" placeholder="Search pages"></label><div class="pages">'+(results.map(x=>'<button class="pagebtn '+(sourcePage===x.n?"active":"")+'" data-page="'+x.n+'">Page '+x.n+'</button>').join("")||'<p class="tiny">No matches.</p>')+'</div></div>'+
 '<div class="stack"><div class="actions"><button class="secondary" data-page="'+Math.max(1,sourcePage-1)+'">←</button><span class="chip">Page '+sourcePage+' / '+pages.length+'</span><button class="secondary" data-page="'+Math.min(pages.length,sourcePage+1)+'">→</button><button class="quiet" data-ref="'+sourcePage+'">Save page</button></div><div class="paper"><canvas id="pdfCanvas" aria-label="Original PDF page"></canvas></div><details class="card"><summary>Extracted text</summary><div class="source-text">'+esc(pages[sourcePage-1])+'</div></details></div></div>';
}
function reviewView(){
 const r=state.reviews.find(x=>x.id===editReview)||{};
 return intro("Reviews","Keep a record across months and years. Choose a review cadence that fits your life.")+
 '<form id="reviewForm" class="card"><label class="field">Review date<input name="date" type="date" required value="'+esc(r.date||today())+'"></label><label class="field">Review period<select name="period">'+["Weekly","Monthly","Yearly","Milestone"].map(p=>'<option '+(r.period===p?"selected":"")+'>'+p+'</option>').join("")+'</select></label><label class="field">Progress<textarea name="progress" required placeholder="What moved forward?">'+esc(r.progress||"")+'</textarea></label><label class="field">Obstacles<textarea name="obstacles" placeholder="What got in the way?">'+esc(r.obstacles||"")+'</textarea></label><label class="field">Next steps<textarea name="next" placeholder="What is the smallest useful next step?">'+esc(r.next||"")+'</textarea></label><div class="actions"><button class="primary">Save review</button>'+(editReview?button("cancelReview","Cancel","quiet"):"")+'</div></form>'+
 section("Review history",state.reviews.length+" entries")+'<div class="stack">'+(state.reviews.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>'<div class="card"><span class="tag">'+esc(r.period+" · "+r.date)+'</span><h3>'+esc(r.progress)+'</h3><p class="source-text">'+esc([r.obstacles&&"Obstacles: "+r.obstacles,r.next&&"Next: "+r.next].filter(Boolean).join("\n"))+'</p><div class="actions"><button class="quiet" data-edit-review="'+esc(r.id)+'">Edit</button><button class="quiet" data-delete-review="'+esc(r.id)+'">Delete</button></div></div>').join("")||'<div class="empty">No reviews saved yet.</div>')+'</div>';
}
function searchSource(q){
 const words=q.toLowerCase().match(/[a-z0-9]{3,}/g)?.filter(w=>!["the","and","for","what","how","can","my","about","find","plan","life","with","you"].includes(w))||[];
 return (state.source?.pages||[]).map((t,i)=>({n:i+1,t:flat(t),score:words.reduce((s,w)=>s+(t.toLowerCase().includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}
function snippet(t,q){const words=q.toLowerCase().match(/[a-z0-9]{4,}/g)||[];let best=0,score=-1;for(let i=0;i<t.length;i+=100){const s=words.reduce((n,w)=>n+(t.slice(i,i+700).toLowerCase().includes(w)?1:0),0);if(s>score){best=i;score=s}}return t.slice(best,best+700)}
function noxView(){
 return intro("Nox companion","Search the original plan locally. Optional on-device AI can rank matching pages.")+
 '<div class="split"><div class="card stack"><div class="pet">'+mascot()+'<div><span class="tag">COMPANION</span><h3>Nox</h3><p>Here to help you return to the blueprint.</p></div></div>'+
 '<form id="askForm"><label class="field">Ask about the plan<textarea name="q" required placeholder="Where does the plan discuss research?"></textarea></label><button class="primary" '+(!sourceReady()?"disabled":"")+'>Find passages</button></form>'+
 (!sourceReady()?'<div class="notice">Import your PDF first.<div class="actions">'+button("importPdf","Import PDF")+'</div></div>':"")+
 (state.noxHistory||[]).slice(0,30).map(c=>'<div class="history"><b>'+esc(c.q)+'</b>'+(c.results.map(r=>'<div class="quote">'+pageLink(Number(r.n))+'<p>'+esc(r.text)+'</p></div>').join("")||'<p class="tiny">No matching passage. Try a more specific term.</p>')+'</div>').join("")+'</div>'+
 '<div class="card"><span class="tag">OPTIONAL · FREE</span><h3>Local AI ranking</h3><p>Downloads a model from public hosts on request. Requires WebGPU and several hundred MB of storage. Search works without it.</p><p class="tiny" id="modelProgress">'+esc(modelState)+'</p><div class="actions">'+button("model",model?"Unload model":"Enable local AI","secondary")+'</div></div></div>';
}
function archiveView(){
 return intro("Archive & transfer","Keep a portable copy for the long term and continue on another device.")+
 '<div class="grid"><div class="card"><span class="tag">BACKUP</span><h3>Export workspace</h3><p>Includes the original PDF, phase, daily records, reviews and saved pages.</p><div class="actions">'+button("export","Download .noctra")+'</div></div>'+
 '<div class="card"><span class="tag">RESTORE</span><h3>Import workspace</h3><p>Restore a .noctra or older .hebi file. You can export a backup first.</p><div class="actions">'+button("importBackup","Import file","secondary")+'</div></div>'+
 '<div class="card"><span class="tag">AI HANDOFF</span><h3>Export context</h3><p>Download a text handoff for another AI. Share only with tools you trust.</p><div class="actions">'+button("context","Download text","secondary")+'</div></div></div>'+
 section("Storage")+'<div class="notice">Data is stored in this browser. Devices do not automatically sync. Move the latest backup through your preferred cloud drive. Clearing browser data can erase local records.</div>'+
 section("Saved pages",state.refs.length+" references")+'<div class="card stack">'+(state.refs.map(r=>'<div class="history">'+pageLink(Number(r.page))+(r.quote?'<p class="source-text">'+esc(r.quote)+'</p>':"")+(r.due?'<p class="tiny">Review date '+esc(r.due)+'</p>':"")+'</div>').join("")||'<p>No saved pages yet.</p>')+'</div>'+
 (state.legacy?section("Previous Hebi records")+'<div class="card stack"><p>Imported records remain in your workspace backup.</p>'+(state.legacy.notes||[]).map(n=>'<div class="history"><span class="tag">'+esc(n.date||"Note")+'</span><p class="source-text">'+esc(n.text)+'</p></div>').join("")+'</div>':"")+
 section("Original plan & installation")+'<div class="card"><p>Install from your browser’s Add to Home Screen or Install app menu where supported. Importing a different PDF replaces the current source after confirmation.</p><div class="actions">'+button("importPdf","Import PDF","secondary")+(legacyAvailable?button("legacy","Import previous Hebi workspace","secondary"):"")+'</div></div>';
}
function render(){
 const views={home,day:daily,missions:missionView,source:sourceView,review:reviewView,nox:noxView,archive:archiveView};
 $("nav").innerHTML=nav.map(([id,label,path])=>'<button class="navbtn '+(screen===id?"active":"")+'" data-go="'+id+'" '+(screen===id?'aria-current="page"':"")+'>'+icon(path)+esc(label)+'</button>').join("");
 $("sectionName").textContent=nav.find(x=>x[0]===screen)?.[1]||"Overview";
 $("view").innerHTML=views[screen]();
 if(screen==="source"&&sourceReady())drawPage();
 if($("sourceSearch"))$("sourceSearch").oninput=e=>{sourceQuery=e.target.value;const pos=e.target.selectionStart;render();$("sourceSearch").focus();$("sourceSearch").setSelectionRange(pos,pos)};
 if($("daySelect"))$("daySelect").onchange=e=>{if(e.target.value){day=e.target.value;render()}};
 if($("historyYear"))$("historyYear").onchange=e=>{historyYear=e.target.value;historyLimit=30;render()};
 if($("phaseForm"))$("phaseForm").onsubmit=async e=>{e.preventDefault();state.phase=new FormData(e.target).get("phase");await save();render();toast("Phase saved")};
 if($("reviewForm"))$("reviewForm").onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),i=state.reviews.findIndex(r=>r.id===editReview);if(i>=0)state.reviews[i]={...f,id:editReview};else state.reviews.push({...f,id:uid()});editReview="";await save();render();toast("Review saved")};
 if($("askForm"))$("askForm").onsubmit=ask;
}
const openDB=()=>new Promise((resolve,reject)=>{const r=indexedDB.open("noctra-life",1);r.onupgradeneeded=()=>r.result.createObjectStore("workspace");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function load(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction("workspace"),r=tx.objectStore("workspace").get("current");r.onsuccess=()=>{resolve(r.result);db.close()};r.onerror=()=>reject(r.error)})}
async function save(){try{const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction("workspace","readwrite");tx.objectStore("workspace").put(state,"current");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch{toast("Storage unavailable. Export a backup to keep your work.")}}
function encode(bytes){const a=new Uint8Array(bytes);let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
function decode(s){const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a}
async function openPdf(bytes){
 if(!pdfModule){pdfModule=await import("./vendor/pdf.min.mjs");pdfModule.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",import.meta.url).href}
 return pdfModule.getDocument({data:bytes.slice(),useSystemFonts:true}).promise;
}
async function drawPage(){
 const token=++drawing,canvas=$("pdfCanvas");if(!canvas)return;
 try{if(!pdf)pdf=await openPdf(decode(state.source.bytes));const p=await pdf.getPage(sourcePage);if(token!==drawing||!canvas.isConnected)return;
 const base=p.getViewport({scale:1}),width=Math.min(1050,canvas.parentElement.clientWidth-16||700),vp=p.getViewport({scale:width/base.width*Math.min(devicePixelRatio||1,2)});
 canvas.width=vp.width;canvas.height=vp.height;await p.render({canvasContext:canvas.getContext("2d"),viewport:vp}).promise;
 }catch{if(token===drawing)toast("Unable to render this page.")}}
async function importPdf(file){
 if(!file)return;
 if(state.source&&!confirm("Replace the current source PDF? Your notes and reviews will remain."))return;
 try{toast("Reading PDF…");const bytes=new Uint8Array(await file.arrayBuffer()),doc=await openPdf(bytes),pages=[];
 for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),t=await p.getTextContent();pages.push(t.items.map(x=>x.str||"").join(" "))}
 state.source={name:file.name,bytes:encode(bytes),pages};state.refs=[];state.noxHistory=[];pdf=doc;sourcePage=1;screen="source";sourceQuery="";await save();render();toast("Original PDF imported");
 }catch(err){toast("Could not read PDF: "+err.message)}
}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function exportWorkspace(){download("Noctra workspace "+today()+".noctra",JSON.stringify(state),"application/json")}
function exportContext(){
 const t="NOCTRA WORKSPACE HANDOFF\nUse the original Life Plan as the governing source. Preserve its wording and cite PDF pages.\n\nCurrent phase: "+phaseName()+"\n\nOriginal source: "+(state.source?.name||"Attach original PDF")+
 "\n"+(state.source?.pages||[]).map((p,i)=>"\nPDF page "+(i+1)+"\n"+p).join("\n")+"\n\nWorkspace records\n"+JSON.stringify({days:state.days,reviews:state.reviews,refs:state.refs,noxHistory:state.noxHistory,legacy:state.legacy},null,2);
 download("Noctra AI handoff.txt",t,"text/plain");
}
function fromHebi(b){
 if(typeof b.pdf!=="string"||b.schema!=="hebi.bundle.v1")throw Error("Unrecognized Hebi file");
 return {...blank(),source:{name:b.name||"life plan.pdf",bytes:b.pdf,pages:[]},refs:(b.pins||[]).map(p=>({page:p.page,quote:p.quote||"",due:p.due||"",done:!!p.done})),legacy:{notes:b.notes||[],chat:b.chat||[]}};
}
async function restore(b){
 let next=b.schema==="hebi.bundle.v1"?fromHebi(b):b;
 if(next.schema!=="noctra.workspace.v1"||!next.days||!Array.isArray(next.reviews)||!Array.isArray(next.refs))throw Error("Unrecognized workspace");
 if(next.source){if(typeof next.source.bytes!=="string")throw Error("Invalid PDF");const doc=await openPdf(decode(next.source.bytes));if(!next.source.pages?.length){next.source.pages=[];for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),t=await p.getTextContent();next.source.pages.push(t.items.map(x=>x.str||"").join(" "))}}pdf=doc}
 state=next;sourcePage=1;screen="home";await save();render();toast("Workspace restored");
}
async function oldWorkspace(){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("hebi-console");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 try{return await new Promise((resolve,reject)=>{const r=db.transaction("workspace").objectStore("workspace").get("current");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{db.close()}
}
async function ask(e){
 e.preventDefault();const q=new FormData(e.target).get("q").trim();if(!q)return;
 let results=searchSource(q).map(r=>({n:r.n,text:snippet(r.t,q)}));
 if(model&&results.length>1){try{
  const r=await model.chat.completions.create({temperature:0,max_tokens:32,messages:[{role:"system",content:"Rank these source pages by relevance. Return page numbers only."},{role:"user",content:JSON.stringify({q,results})}]});
  const order=(r.choices[0]?.message?.content||"").match(/\d+/g)?.map(Number)||[];
  results.sort((a,b)=>(order.includes(a.n)?order.indexOf(a.n):99)-(order.includes(b.n)?order.indexOf(b.n):99));
 }catch{toast("Local AI unavailable. Showing source search.")}}
 (state.noxHistory||=[]).unshift({q,results,date:today()});await save();render();
}
async function toggleModel(){
 if(modelLoading)return;
 if(model){await model.unload();model=null;modelState="Off";render();return}
 if(!navigator.gpu){modelState="WebGPU unavailable. Source search still works.";render();return}
 modelLoading=true;modelState="Downloading local model…";render();
 try{const lib=await import("https://esm.run/@mlc-ai/web-llm@0.2.89");model=await lib.CreateMLCEngine("Qwen2.5-0.5B-Instruct-q4f32_1-MLC",{initProgressCallback:r=>{modelState=r.text||"Loading…";const p=$("modelProgress");if(p)p.textContent=modelState}});modelState="Local AI ready."}
 catch{modelState="Model could not load. Source search still works."}modelLoading=false;render();
}
document.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.go){screen=d.go;render();window.scrollTo(0,0);return}
 if(d.day){day=d.day;screen="day";render();window.scrollTo(0,0);return}
 if(d.editReview){editReview=d.editReview;render();window.scrollTo(0,0);return}
 if(d.deleteReview){if(confirm("Delete this review?")){state.reviews=state.reviews.filter(r=>r.id!==d.deleteReview);editReview="";await save();render()}return}
 if(d.page){if(!sourceReady()){toast("Import the original PDF first.");return}sourcePage=Math.max(1,Math.min(state.source.pages.length,Number(d.page)));screen="source";render();window.scrollTo(0,0);return}
 if(d.ref){if(!state.refs.some(r=>r.page===Number(d.ref)))state.refs.push({page:Number(d.ref)});await save();toast("Page saved");return}
 if(!d.act)return;
 if(d.act==="importPdf"){$("pdfFile").value="";$("pdfFile").click()}
 if(d.act==="importBackup"){$("backupFile").value="";$("backupFile").click()}
 if(d.act==="export")exportWorkspace();
 if(d.act==="context")exportContext();
 if(d.act==="model")await toggleModel();
 if(d.act==="cancelReview"){editReview="";render()}
 if(d.act==="moreHistory"){historyLimit+=30;render()}
 if(d.act==="saveDay"){const record=ensureDay();record.checks={};record.actions={};document.querySelectorAll("[data-check]").forEach(x=>record.checks[x.dataset.check]=x.checked);document.querySelectorAll("[data-action]").forEach(x=>record.actions[x.dataset.action]=x.value);record.reflection=$("reflection").value;await save();render();toast("Check-in saved")}
 if(d.act==="legacy"){if(!confirm("Restore the previous Hebi workspace? Export your current workspace first if you need it."))return;try{const b=await oldWorkspace();await restore({schema:"hebi.bundle.v1",pdf:encode(b.pdf),name:b.name,pins:b.pins,notes:b.notes,chat:b.chat})}catch(err){toast(err.message)}}
});
$("pdfFile").onchange=e=>importPdf(e.target.files[0]);
document.querySelector(".brand").onclick=e=>{e.preventDefault();screen="home";render();window.scrollTo(0,0)};
$("backupFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=JSON.parse(await f.text());if(confirm("Restore this workspace? It will replace the current workspace."))await restore(b)}catch(err){toast(err.message)}};
async function init(){
 try{const saved=await load();if(saved?.schema==="noctra.workspace.v1")state=saved;
 const dbs=await indexedDB.databases?.();legacyAvailable=!!dbs?.some(d=>d.name==="hebi-console")}catch{toast("Browser storage unavailable")}
 render();
 if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
init();
