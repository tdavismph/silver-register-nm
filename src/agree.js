/* ---------- agreement to visits, stopping and resuming visits, phone messages, and the pulse survey (build NM 0.8) ----------
   Carried over from the CMD Register and adapted for visits to older adults.
   - At a first visit the person is asked, before any measurement, whether monthly visits are welcome. A No is recorded with any reasons given, and nothing else is asked.
   - A volunteer or the coordinator can record that a person wants no more visits, and reverse it later. A person whose visits are stopped is not on any due list.
   - Each person is asked once whether the program may send occasional phone messages. This example version sends none.
   - The administrator can put one question, with three or four answers, to every elder for a set number of days: the pulse survey.
   None of these is asked at a visit with an urgent finding. */
const STOPWHY=["Does not feel the need for visits","Does not want visitors in the home","Would like a different volunteer","Family prefers no visits","Moving away, or away for a long time","Health has changed","Gave no reason"];
S.pulse=[];
const pulseAt=d=>S.pulse.filter(x=>x.from<=d&&x.to>=d).pop()||null,pulseNow=()=>pulseAt(TODAY);
const needCon=p=>!p.con;
/* Counted as enrolled in a month unless visits had stopped by then and no visit was made in it. */
const inMonth=(p,m)=>!!p.enr&&p.enr.slice(0,7)<=m&&!(p.stop&&p.stop.d.slice(0,7)<=m&&!visitedIn(p.id,m));

/* Example data. Its own random series, so the rest of the example is unchanged. */
function agreeBuild(){const R=rng(5527),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=a=>a[Math.floor(R()*a.length)];
  S.pulse.push({id:"q1",q:{en:"In the past month, how often did you talk with a friend or relative?",es:"En el último mes, ¿con qué frecuencia habló con un amigo o familiar?"},
      opts:[{en:"Most days",es:"Casi todos los días"},{en:"About once a week",es:"Como una vez por semana"},{en:"Less than once a week",es:"Menos de una vez por semana"}],from:addD(CFG.start,120),to:addD(CFG.start,150),by:"adm"},
    {id:"q2",q:{en:"How easy is it for you to get to the clinic when you need to?",es:"¿Qué tan fácil le resulta llegar a la clínica cuando lo necesita?"},
      opts:[{en:"Easy",es:"Fácil"},{en:"Some difficulty",es:"Con alguna dificultad"},{en:"Very difficult",es:"Muy difícil"},{en:"I have not needed to go",es:"No he necesitado ir"}],from:addD(TODAY,-18),to:addD(TODAY,12),by:"adm"});
  const W={q1:[.52,.3,.18],q2:[.5,.26,.1,.14]};
  for(const p of S.p){const vs=visitsOf(p.id);if(!vs.length)continue;
    p.con={a:"y",d:vs[0].d};
    if(R()<.86)p.msg={a:R()<.78?"y":"n",d:vs[0].d};
    for(let i=1;i<vs.length;i++)if(diff(vs[i].d,vs[i-1].d)>45&&R()<.04){p.stopLog=[{d:addD(vs[i-1].d,ri(2,9)),why:[pk([STOPWHY[4],STOPWHY[5]])],by:p.vol,res:addD(vs[i].d,-ri(1,6)),resBy:"co1"}];break;}
    if(!openEp(p.id)&&vs.length>=2&&R()<.03){const l=vs[vs.length-1].d,a=pk(STOPWHY),b=pk(STOPWHY.slice(0,4));
      p.stop={d:addD(l,Math.min(diff(TODAY,l),ri(0,9))),why:a!==STOPWHY[6]&&b!==a&&R()<.25?[a,b]:[a],by:R()<.7?p.vol:"co1"};}}
  for(const v of S.v){const q=pulseAt(v.d);if(!q)continue;if(R()<.06){v.pulse={id:q.id,a:"na"};continue;}const w=W[q.id];let u=R(),k=0;while(k<w.length-1&&u>w[k]){u-=w[k];k++;}v.pulse={id:q.id,a:k};}
}
/* Three people newly on a volunteer's list, one in each community, so that a first visit can be seen: the agreement question and the first-visit wording.
   Added after the survey's example data is made, which depends on how many people are listed. */
function agreeNew(){
  [["v1","Delfina Maestas","F",78],["v13","Leroy Quintana","M",71],["v25","Ruth Thompson","F",66]].forEach(([vol,name,sex,age],i)=>{const w=IX.w[vol],pl=PLACES.filter(x=>x.cg===w.cg)[i%2],sn=name.split(" ")[1];
    const p={id:"p"+(S.p.length+1),hh:"hn"+(i+1),name,sort:sn+" "+name.split(" ")[0]+S.p.length,sex,age,dob:addD(TODAY,-(age*365.25+100+i*40)),mrn:"VA"+(900101+i),place:pl.n,comm:pl.c,cg:w.cg,vol,phone:"575-555-019"+i,bp:[],_s:140,_d:84,enr:addD(TODAY,-(3+i))};
    S.p.push(p);IX.p[p.id]=p;});TRN=null;}

/* ---------- the visit ---------- */
function conCard(F,p,T){if(!needCon(p))return"";SAYL.l=F.paper?null:(p.lang||"en");
  let h='<div class="card"><p class="step">'+(F.paper?"First visit: as marked on the form":"First visit: ask this before anything else")+"</p><p><b>"+sayT("I would like to visit you once a month. At each visit I check your blood pressure and ask a few questions. You can stop the visits at any time.")+"</b></p>"
    +q("Are monthly visits welcome?",seg("con",YN,F.con),T&&!F.con);SAYL.l=null;
  if(F.con==="n")h+='<div class="note">Thank the person. No measurement is taken and no other question is asked.</div>'+q("Reasons, if the person gave any",multi("conWhy",STOPWHY.map(x=>[x,x]),F.conWhy),T&&!F.conWhy.length,"Tap each that applies. Do not press for a reason.");
  return h+"</div>";}
function msgCard(F,p,T,U){if(p.msg)return"";SAYL.l=F.paper?null:(p.lang||"en");
  const h='<div class="card"><h3>Phone messages</h3>'+q("Do you agree to receive occasional phone messages from the program?",seg("msg",YN,F.msg),T&&!U&&!F.paper&&!F.msg,"For example, a reminder of a visit. Asked once. This example version sends no messages.")+"</div>";SAYL.l=null;return h;}
/* A question written by the administrator is shown as written: in the elder's language, with the user's language beneath when the two differ. */
const two=(o,L1,L2)=>esc(o[L1]||o.en)+(L2&&L2!==L1&&(o[L2]||o.en)!==(o[L1]||o.en)?'<span class="saytr">'+esc(o[L2]||o.en)+"</span>":"");
function pulseCard(F,p,T,U){const P=pulseAt(F.paper?(F.d||TODAY):TODAY);if(!P)return"";const L2=userLang(),L1=F.paper?L2:(p.lang||"en");
  return'<div class="card"><h3>A question from the program</h3><div class="q'+(T&&!U&&!F.paper&&F.pulse==null?" miss":"")+'"><label class="t notr">'+two(P.q,L1,L2)+'</label><p class="small muted">Read the question and the answers aloud. Tap the answer given.</p><div class="seg">'
    +P.opts.map((o,i)=>'<button class="notr'+(String(F.pulse)===String(i)?" on":"")+'" data-set="pulse" data-v="'+i+'">'+two(o,L1,L2)+"</button>").join("")+'<button data-set="pulse" data-v="na" class="'+(F.pulse==="na"?"on":"")+'">No answer</button></div></div></div>';}
/* A No to monthly visits at a first visit: recorded, and nothing else is saved. Returns true when it has dealt with the save. */
function conSave(F,p){if(!needCon(p)||F.con==="y")return false;const d=F.paper?F.d:TODAY;
  if(F.con!=="n"||!F.conWhy.length||(F.paper&&(!F.d||F.d>TODAY))){F.tried=true;render();return true;}
  p.con={a:"n",d};p.stop={d,why:F.conWhy.slice(),by:UI.who,first:true};
  UI.note=[p.name+" does not want visits. Recorded, with the reasons given. No visit is due, and the coordinator can see this."];UI.F=null;UI.mode="elder";render();return true;}

/* ---------- the elder's page ---------- */
function conBlock(p,w){const can=w.role==="coord"||(w.role==="vol"&&p.vol===w.id);
  let h='<div class="card"><dl class="kv"><dt>Monthly visits</dt><dd>'+(p.stop?"Stopped on "+fmtD(p.stop.d):p.con?"Agreed on "+fmtD(p.con.d):"Not yet asked")+"</dd><dt>Phone messages</dt><dd>"+(p.msg?(p.msg.a==="y"?"Agreed on ":"Does not agree, asked on ")+fmtD(p.msg.d):"Not yet asked")+"</dd></dl>";
  if(can)h+='<div class="row small"><span class="muted">Agrees to phone messages:</span><div class="seg">'+YN.map(o=>'<button class="'+(p.msg&&p.msg.a===o[0]?"on":"")+'" data-act="msgset" data-id="'+p.id+'" data-v="'+o[0]+'">'+o[1]+"</button>").join("")+"</div></div>";
  if(p.stop)h+='<div class="note warn"><b>Visits stopped on '+fmtD(p.stop.d)+".</b> "+(p.stop.first?"<span>The person said No at the first visit.</span> ":"")+"<span>Recorded by "+esc(IX.w[p.stop.by].name)+".</span> <span>Reasons:</span> "+p.stop.why.map(x=>"<span>"+esc(x)+"</span>").join("; ")+". "+(p.stop.note?'<span class="notr">'+esc(p.stop.note)+"</span> ":"")+"<span>No visit is due.</span></div>"+(can?'<div class="row"><button data-act="resume" data-id="'+p.id+'">Resume visits</button></div><p class="small muted">Only when the person has asked for visits again.</p>':"");
  else if(can)h+='<div class="row"><button data-act="stopv" data-id="'+p.id+'">Stop visits</button></div><p class="small muted">When the person says they want no more visits. It can be reversed.</p>';
  if(p.stopLog)h+='<p class="small muted"><span>Earlier:</span> '+p.stopLog.map(x=>"<span>stopped on "+fmtD(x.d)+", resumed on "+fmtD(x.res)+"</span>").join("; ")+".</p>";
  return h+"</div>";}
function vStop(){const F=UI.F,p=IX.p[F.pid],T=F.tried;
  return'<button class="link" data-act="cancel">‹ Cancel</button><h1>Stop visits: '+esc(p.name)+"</h1><p class='muted'>For a person who has said they want no more visits. Nothing is deleted, and visits can be resumed if the person asks.</p>"
    +'<div class="card">'+q("Reasons, if the person gave any",multi("why",STOPWHY.map(x=>[x,x]),F.why),T&&!F.why.length,"Tap each that applies. Do not press for a reason.")+q("Note (optional)",'<textarea data-n="note" placeholder="Anything the coordinator should know">'+esc(F.note)+"</textarea>")+"</div>"
    +'<div class="row"><button class="pri" data-act="stopsave">Stop visits</button><button data-act="cancel">Cancel</button></div>';}

/* ---------- reports ---------- */
function conRep(n){const w=me(),el=S.p.filter(p=>p.enr&&p.enr<=TODAY),asked=el.filter(p=>p.con),st=el.filter(p=>p.stop),ms=el.filter(p=>p.msg),log=el.filter(p=>p.stopLog),rk={};
  for(const p of st)for(const r of p.stop.why)rk[r]=(rk[r]||0)+1;
  let h='<h2 class="rep">'+n+'. Agreement to visits and to phone messages</h2><div class="card"><div class="tblwrap"><table>'+barHead
    +bar("Said Yes to monthly visits when first asked",asked.filter(p=>p.con.a==="y").length,asked.length,0,(el.length-asked.length)+" not yet asked: the first visit has not been made")
    +bar("Visits stopped at the person's request",st.length,el.length,0,st.filter(p=>p.stop.first).length+" at the first visit")
    +bar("Agreed to phone messages",ms.filter(p=>p.msg.a==="y").length,ms.length,0,(el.length-ms.length)+" not yet asked")+"</table></div>"
    +"<p class='small'>"+log.length+" people stopped visits earlier and have resumed them.</p></div>";
  if(st.length)h+='<div class="card"><h3>Reasons given for stopping</h3>'+tbl(["Reason","#People"],STOPWHY.filter(r=>rk[r]).sort((a,b)=>rk[b]-rk[a]).map(r=>"<tr><td>"+r+"</td><td class='n'>"+rk[r]+"</td></tr>"))+"<p class='small muted'>A person may give more than one reason.</p></div>";
  if(st.length&&w.role==="coord")h+='<div class="card"><h3>People whose visits are stopped</h3>'+tbl(["Elder","Care Group","Stopped","Reasons"],st.slice().sort((a,b)=>cmp(b.stop.d,a.stop.d)).map(p=>"<tr><td>"+pLink(p)+'<div class="small muted">'+esc(p.vol?IX.w[p.vol].name:"")+"</div></td><td>"+p.cg+"</td><td>"+fmtD(p.stop.d)+"</td><td class='small'>"+p.stop.why.map(x=>x===STOPWHY[2]?"<b>"+x+"</b>":"<span>"+x+"</span>").join("; ")+"</td></tr>"))+"<p class='small muted'>A person who would like a different volunteer can be offered one.</p></div>";
  return h;}
const pulseTxt=o=>o[userLang()]||o.en;
function pulseTable(P){const vs=S.v.filter(v=>v.pulse&&v.pulse.id===P.id),ans=vs.filter(v=>v.pulse.a!=="na");
  return'<div class="tblwrap"><table>'+barHead.replace("Measure","Answer")+P.opts.map((o,i)=>bar(pulseTxt(o),ans.filter(v=>v.pulse.a===i).length,ans.length).replace("<td>",'<td class="notr">')).join("")+"</table></div><p class='small muted'>Asked at "+vs.length+" visits. "+(vs.length-ans.length)+" gave no answer.</p>";}
const pulseHead=P=>'<p class="notr"><b>'+esc(pulseTxt(P.q))+"</b></p><p class='small muted'>Asked from "+fmtD(P.from)+" to "+fmtD(P.to)+(P.to>=TODAY&&P.from<=TODAY?" (being asked now).":".")+"</p>";
function pulseRep(n){const P=pulseNow()||S.pulse[S.pulse.length-1];
  return'<h2 class="rep">'+n+'. Pulse survey</h2><div class="card">'+(P?pulseHead(P)+pulseTable(P):'<p class="muted">No question has been asked yet.</p>')+"<p class='small muted'>One question, set by the administrator, asked at every visit for a set number of days. It is not asked at a visit with an urgent finding.</p></div>";}
function vPulse(){const F=UI.F&&UI.F.t==="pulse"?UI.F:(UI.F={t:"pulse",en:"",es:"",o:[0,1,2,3].map(()=>({en:"",es:""})),days:"30",tried:false}),T=F.tried,P=pulseNow(),past=S.pulse.filter(x=>x!==P).reverse();
  let h="<h1>Pulse survey</h1><p class='muted'>One question, with three or four answers, asked of every elder at the monthly visit for a set number of days.</p>"+noteHtml();
  h+='<div class="card"><h3>Being asked now</h3>'+(P?pulseHead(P)+pulseTable(P)+'<div class="row"><button data-act="pulseend">End this question today</button></div>':'<p class="muted">No question is being asked.</p>')+"</div>";
  h+='<div class="card"><h3>Ask a new question</h3><div class="note">The volunteer who asks is in the room, so a question about the volunteer\'s own work will be answered kindly. Ask about services, needs and experiences instead. Write one question that asks one thing, in plain words.</div>'
    +q("Question, in English",txt("en",F.en,"For example: How easy is it for you to get your medicines?"),T&&!F.en.trim())+q("The same question in Spanish",txt("es",F.es,""),false,"If left empty, people who prefer Spanish are asked in English.")
    +[0,1,2,3].map(i=>q("Answer "+(i+1)+(i===3?" (optional)":""),'<div class="row">'+txt("o."+i+".en",F.o[i].en,"English","48%")+txt("o."+i+".es",F.o[i].es,"Spanish","48%")+"</div>",T&&i<3&&!F.o[i].en.trim())).join("")
    +q("Days to ask it, from today",num("days",F.days,"days",96),T&&!(+F.days>=1&&+F.days<=120),"From 1 to 120. Thirty days reaches every elder once.")
    +(P?"<p class='small muted'>Saving a new question ends the present one today.</p>":"")+'<div class="row"><button class="pri" data-act="pulsesave">Start asking this question</button></div></div>';
  if(past.length)h+='<div class="card"><h3>Earlier questions</h3>'+past.map(x=>pulseHead(x)+pulseTable(x)).join("<hr>")+"</div>";
  return h;}
/* Printed on the "Every visit" form. */
function formFirst(){return"<h3>"+S2("First visit only: ask this before anything else")+"</h3><ol class='sq'><li>"+S2("Are monthly visits welcome?")+" "+bx("Yes")+bx("No")+'<div class="small">'+S2("If No, stop here and thank the person. Reasons, if the person gave any:")+" "+STOPWHY.map(bx).join("")+"</div></li><li>"+S2("Do you agree to receive occasional phone messages from the program?")+" "+bx("Yes")+bx("No")+"</li></ol><h3>"+S2("Every visit")+"</h3>";}
function formPulse(){const P=pulseNow();if(!P)return"";const FL=UI.flang||userLang(),t2=o=>FL==="both"?esc(o.en)+(o.es&&o.es!==o.en?' <span class="saytr">'+esc(o.es)+"</span>":""):esc(o[FL]||o.en);
  return"<p><b>"+S2("A question from the program, asked until "+fmtD(P.to)+":")+'</b> <span class="notr">'+t2(P.q)+"</span></p><p>"+P.opts.map(o=>'<span class="bxo notr"><span class="bx"></span><span>'+t2(o)+"</span></span>").join("")+bx("No answer")+"</p>";}

/* The clinic and the CHW are told when a person has stopped volunteer visits (build NM 0.8.1), so that nobody routes that person to a volunteer without asking again. */
const stopWhy=p=>"<span>Reasons:</span> "+p.stop.why.map(x=>"<span>"+esc(x)+"</span>").join("; ")+".";
const stopNote=p=>'<div class="note warn"><b>Volunteer visits stopped on '+fmtD(p.stop.d)+".</b> <span>The person asked for no more visits from a volunteer.</span> "+stopWhy(p)+" <span>Ask the person again before choosing a volunteer route.</span></div>";
const stopNew=()=>S.p.filter(p=>p.stop&&!p.stop.ack&&lastCk(p.id)).sort((a,b)=>cmp(b.stop.d,a.stop.d));
function stopCards(){return stopNew().map(p=>{const c=lastCk(p.id);return'<div class="card task p3"><h3>Volunteer visits stopped at the person\'s request</h3><h2>'+pLink(p)+' <span class="muted small">'+esc(p.mrn)+"</span></h2><p>"+stopWhy(p)+"</p><p class='small muted'><span>Recorded by "+esc(IX.w[p.stop.by].name)+" on "+fmtD(p.stop.d)+".</span> <span>Destination on the last checklist:</span> <span>"+esc(ROUTE[c.route][0])+'</span>.</p><div class="row"><button data-act="stopack" data-id="'+p.id+'">I have seen this</button></div></div>';}).join("");}
XV.pulse=vPulse;XM.stop=vStop;
Object.assign(XACT,{
  stopv:d=>{UI.pid=d.id;UI.F={t:"stop",pid:d.id,why:[],note:"",tried:false};UI.mode="stop";render();},
  stopsave:()=>{const F=UI.F,p=IX.p[F.pid];if(!F.why.length){F.tried=true;UI.keep=true;return render();}
    p.stop={d:TODAY,why:F.why.slice(),by:UI.who,note:F.note.trim()};UI.note=["Visits stopped for "+p.name+". No visit is due. Visits can be resumed from this page."];UI.F=null;UI.mode="elder";render();},
  resume:d=>{const p=IX.p[d.id];(p.stopLog=p.stopLog||[]).push({...p.stop,res:TODAY,resBy:UI.who});if(p.con&&p.con.a==="n")delete p.con;delete p.stop;UI.note=["Visits resumed for "+p.name+". The person is back on the list of visits due."];UI.keep=true;render();},
  msgset:d=>{const p=IX.p[d.id];p.msg={a:d.v,d:TODAY};UI.note=["Saved: "+p.name+(d.v==="y"?" agrees to phone messages.":" does not agree to phone messages.")];UI.keep=true;render();},
  stopack:d=>{const p=IX.p[d.id];if(p.stop)p.stop.ack={by:UI.who,d:TODAY};UI.keep=true;render();},
  pulseend:()=>{const P=pulseNow();if(P){P.to=addD(TODAY,-1);UI.note=["The question is no longer asked. Its answers are kept below."];}UI.keep=true;render();},
  pulsesave:()=>{const F=UI.F,o=F.o.filter(x=>x.en.trim());if(!F.en.trim()||F.o.slice(0,3).some(x=>!x.en.trim())||!(+F.days>=1&&+F.days<=120)){F.tried=true;UI.keep=true;return render();}
    const P=pulseNow();if(P)P.to=addD(TODAY,-1);S.pulse.push({id:"q"+(S.pulse.length+1),q:{en:F.en.trim(),es:F.es.trim()},opts:o.map(x=>({en:x.en.trim(),es:x.es.trim()})),from:TODAY,to:addD(TODAY,Math.round(+F.days)-1),by:UI.who});
    UI.note=["The question will be asked at every visit until "+fmtD(addD(TODAY,Math.round(+F.days)-1))+"."];UI.F=null;render();}});
