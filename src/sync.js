/* ---------- working without a connection ----------
   What each save does when a tablet has no connection. In this example build nothing is stored or sent anywhere: a record saved without a
   connection waits in an outbox held in memory, and is "uploaded" when the connection comes back. Until then, other users do not see the
   flags, visits, jobs or calls it created, as would happen with real tablets. Each person in the role list stands for one tablet.
   The sync screen describes how a real version would keep and protect the outbox; none of that is built, because it needs sign-in and secure storage. */
CFG.sync={chase:7};   // days without contact after which the coordinator is shown a tablet to follow up
const SY={off:new Set()};S.out=[];S.contact={};
const SYNCK={savevisit:"Visit",doorsave:"Census door",ksave:"Survey interview",savework:"CHW visit",saveck:"Referral checklist",savehandoff:"Handoff note",savemt:"Care Group meeting",stopsave:"Visits stopped",resume:"Visits resumed",msgset:"Phone message answer",
  flagdone:"Flag closed",cflag:"Flag closed",hflag:"Flag closed",vaxdone:"Vaccine gap closed",dmdone:"Diabetes test result recorded",jobdone:"Work list job done",ack:"Safety concern acknowledged",review:"Plan decision",kcalled:"Survey call made"};
const PEND=["flag","v","kcall","job","mt"];   // new records of these kinds stay on the tablet until it uploads
const syncOn=who=>navigator.onLine&&!SY.off.has(who);
function syncBuild(){const R=rng(8821);for(const w of S.w){if(!["vol","chw","enum"].includes(w.role)){S.contact[w.id]=TODAY;continue;}
  const u=R();S.contact[w.id]=addD(TODAY,-(u<.7?0:u<.88?Math.floor(R()*3)+1:u<.96?Math.floor(R()*4)+4:Math.floor(R()*7)+8));}}
function syncSubj(F){if(!F)return"";if(F.pid&&IX.p[F.pid])return IX.p[F.pid].name;if(F.t==="kpc"){const s=S.ks.find(x=>x.id===F.id);return s?IX.kh(s.h).no:"";}
  if(F.id){const c=S.cen.find(x=>x.id===F.id);if(c)return c.no;}return"";}
function syncBefore(A){return SYNCK[A]?{A,F0:UI.F,who:UI.who,n:Object.fromEntries(PEND.map(k=>[k,S[k].length])),subj:syncSubj(UI.F)}:null;}
function syncAfter(c){if(!c)return;if(!UI.note&&UI.lastNote)UI.note=UI.lastNote;const shown=!!UI.lastNote;   // the note this save produced, already drawn once
  if((c.F0&&UI.F===c.F0)||(UI.note&&UI.note[1]==="warn")){if(shown)UI.note=null;return;}   // the save did not go through
  const o={id:uid("o"),k:SYNCK[c.A],who:c.who,at:Date.now(),subj:c.subj,st:"wait"};S.out.push(o);
  for(const k of PEND)for(const x of S[k].slice(c.n[k])){x.pend=o.id;x.pendBy=c.who;}
  if(syncOn(c.who)){if(shown)UI.note=null;return syncUp(c.who);}
  const n=S.out.filter(x=>x.who===c.who&&x.st==="wait").length,urgent=UI.note&&/CALL /.test(UI.note[0]);
  UI.note=[(UI.note?UI.note[0]+"\n":"")+"No connection: saved on this tablet ("+n+" waiting). It will be uploaded when there is a connection; until then no one else can see it."+(urgent?"\nPhone now: the urgent flag cannot reach anyone until this tablet is back online.":""),UI.note&&UI.note[1]||(urgent?"bad":"warn")];
  UI.keep=true;render();}
function syncUp(who){const L=S.out.filter(x=>x.who===who&&x.st==="wait"),ids=new Set(L.map(x=>x.id)),t=Date.now();
  for(const o of L){o.st="up";o.up=t;}for(const k of PEND)for(const x of S[k])if(ids.has(x.pend)){delete x.pend;delete x.pendBy;}S.contact[who]=TODAY;return L.length;}
// records another tablet has not yet uploaded are left out of what this user sees
function syncHide(){const keep={};for(const k of PEND){keep[k]=S[k];if(S[k].some(x=>x.pend&&x.pendBy!==UI.who))S[k]=S[k].filter(x=>!x.pend||x.pendBy===UI.who);}return()=>{for(const k of PEND)S[k]=keep[k];};}
const syncChip=()=>{const n=S.out.filter(x=>x.who===UI.who&&x.st==="wait").length;return syncOn(UI.who)?tr("Online",userLang()):tr(n?"No connection · "+n+" waiting":"No connection",userLang());};
function vSync(){const w=me(),on=syncOn(w.id),mine=S.out.filter(x=>x.who===w.id).sort((a,b)=>b.at-a.at),tm=t=>new Date(t).toTimeString().slice(0,5);
  let h=noteHtml()+'<button class="link" data-act="back">‹ Back</button><h1>Connection and uploads</h1><div class="card"><p>'+chip(on?"Online":"No connection",on?"good":"bad")+" "
    +(on?"Records saved on this tablet are uploaded as soon as they are saved.":"Records saved now are kept on this tablet and uploaded when the connection returns. Until then no one else can see them, so anything urgent must be phoned through.")+"</p>"
    +(navigator.onLine?'<button data-act="synctog">'+(SY.off.has(w.id)?"Give this tablet its connection back":"Pretend this tablet has no connection")+"</button>":'<p class="small muted">This device has no connection.</p>')
    +'<p class="small muted">For the demonstration only. Each person in the list at the top stands for one tablet, so the coordinator\'s screen shows what reaches the coordinator.</p></div>';
  h+='<div class="card"><h3>Saved on this tablet in this session</h3>'+(mine.length?tbl(["Record","About","Saved","Status"],mine.map(o=>"<tr><td>"+esc(o.k)+"</td><td>"+esc(o.subj||"")+"</td><td>"+tm(o.at)+"</td><td>"+(o.st==="wait"?chip("Waiting","warn"):chip("Uploaded","good"))+"</td></tr>")):"<p>Nothing saved yet.</p>")+"</div>";
  if(["coord","admin"].includes(w.role)){const L=S.w.filter(x=>["vol","chw","enum"].includes(x.role)).map(x=>[x,diff(S.contact[x.id],TODAY)]).sort((a,b)=>b[1]-a[1]),late=L.filter(x=>x[1]>=CFG.sync.chase);
    h+='<div class="card"><h3>Last upload from each tablet</h3><p class="small muted">'+late.length+" tablets have not uploaded for "+CFG.sync.chase+" days or more. Records saved on them may be waiting, including flags. A reminder call, or a trip to a place with signal, lets them upload.</p>"
      +tbl(["Person","Role","Last upload"],L.slice(0,UI.all?999:12).map(([x,d])=>"<tr><td>"+esc(x.name)+"</td><td>"+esc(ROLE[x.role])+"</td><td>"+(d===0?"Today":chip(d+" days ago",d>=CFG.sync.chase?"bad":d>=3?"warn":""))+"</td></tr>"))
      +(L.length>12&&!UI.all?'<button class="link" data-act="all">Show all '+L.length+"</button>":"")+"</div>";}
  return h+'<div class="note"><b>How a real version would work (not built).</b> Each record would be kept on the tablet, encrypted, until the server confirms it has arrived, and then erased from the tablet. Opening the app would need sign-in. A lost tablet\'s sign-in could be blocked, and its records erased the next time it connects. If two people change the same record before uploading, the first to close a flag would stand and both notes would be kept. The tablet would remind its user after 3 days without an upload. All of this waits for the decisions on sign-in and secure storage under HIPAA.</div>';}
XM.sync=vSync;
Object.assign(XACT,{sync:()=>{UI.back={tab:UI.tab};UI.F=null;UI.mode="sync";render();},
  synctog:()=>{const w=UI.who;if(SY.off.has(w)){SY.off.delete(w);const n=syncUp(w);UI.note=[n?"Connection back: "+(n===1?"1 record":n+" records")+" uploaded.":"Connection back."];}else{SY.off.add(w);UI.note=["This tablet now has no connection.","warn"];}UI.keep=true;render();}});
addEventListener("online",()=>{for(const w of new Set(S.out.filter(x=>x.st==="wait").map(x=>x.who)))if(syncOn(w))syncUp(w);render();});addEventListener("offline",()=>render());
