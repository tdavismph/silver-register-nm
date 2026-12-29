/* ---------- KPC household survey: knowledge, practice and coverage ----------
   An independent survey by the enumerators of one older adult in each sampled household, chosen at random by the tablet.
   Built around what the volunteers check and promote. Less sensitive topics come first; mood, activity, tobacco and blood pressure come last.
   Yes is the safe answer, as in the register, except for four items: a fall in the past 12 months (Yes is the event, as in the every-visit question),
   the published hearing question, and two neutral filter questions (daily prescribed medicine; ever told of high blood pressure).
   The statements in section F are answered True, False or Don't know; about half are false, so that agreeing with everything does not score well.
   Volunteers, health workers and the clinic never see survey records. The example uses its own random series (6113). */
const KYN=[["y","Yes"],["n","No"]],KYNS=[["y","Yes"],["n","No"],["ns","Not sure"]],KAL=[["y","Yes, it sounded"],["n","No alarm, or it did not sound"],["x","Could not check"]],KTF=[["t","True"],["f","False"],["dk","Don't know"]],KDEC=["r","Declined to answer"];
const KSEC=[["A","Heating, cooling and alarms"],["B","Home safety and falls"],["C","Vaccines"],["D","Eyes and ears"],["E","Help and services"],["F","What people say"],["G","Food"],["H","Medicines"],["I","Mood"],["J","Activity"],["K","Tobacco"],["L","Blood pressure"]];
const KSECNOTE={C:"Read the name of each shot. Not sure is a valid answer.",F:"I will read some sentences. For each one, tell me if you think it is true or false. If you are not sure, it is fine to say you don't know.",
  I:"If the person speaks of harming themselves, stop the interview, stay with the person and call 988 together. Then call the coordinator.",K:"Do not count tobacco used in ceremonies or prayer."};
/* [id, section, question, answers, asked if (on paper), asked if (on the tablet), note] */
const KQ=[
 ["A1","A","Does the home have heating that works?",KYN],["A2","A","Last winter, was the home kept warm enough?",KYN],["A3","A","Is the home heated without using the oven or the stove top?",KYN],
 ["A4","A","In the past 12 months, has the household been free of any shutoff notice for electricity or fuel?",KYN],["A5","A","Is there a working air conditioner or evaporative cooler in the home?",KYN],
 ["A6","A","Last summer, was the home kept cool enough?",KYN],["A7","A","Is there a working smoke alarm? (Ask to press the test button.)",KAL],["A8","A","Is there a working carbon monoxide alarm? (Ask to press the test button.)",KAL],
 ["B1","B","Is there a grab bar by the tub or shower?",KYN],["B2","B","Is there a non-slip mat or strips in the tub or shower?",KYN],["B3","B","Is there a lamp that can be reached from the bed?",KYN],
 ["B4","B","Is the path from the bed to the bathroom lit at night?",KYN],["B5","B","Have you fallen in the past 12 months?",KYN,null,null,"Yes is the event here, as in the every-visit question."],
 ["B6","B","Did you tell a doctor or nurse about the fall?",KYN,["B5","Yes"],a=>a.B5==="y"],
 ...CHK.vax.items.map((t,i)=>["C"+(i+1),"C",t,KYNS]),
 ["D1","D","Have you had an eye exam in the past two years?",KYNS],["D2","D","Do you have difficulty with your hearing?",KYN,null,null,"Published screening question: Yes is the event."],
 ["D3","D","Has anyone tested your hearing in the past two years?",KYNS,["D2","Yes"],a=>a.D2==="y"],["D4","D","Do you have hearing aids?",KYN,["D2","Yes"],a=>a.D2==="y"],["D5","D","Do you wear them on most days?",KYN,["D4","Yes"],a=>a.D4==="y"],
 ["E1","E","Is there a doctor, nurse or clinic you usually go to for health care?",KYN],["E2","E","Have you seen a doctor, nurse or physician assistant in the past 12 months?",KYNS],
 ["E3","E","If you were sick or hurt, is there someone who would check on you?",KYN],["E4","E","Do you know a phone number to call for help with services for older people, such as meals or help with a heating bill?",KYN],
 ["E5","E","In the past 2 months, has a SILVER volunteer visited you at home?",KYNS,null,null,"The volunteers come from the senior center, parish or chapter house. Do not explain further."],
 ["E6","E","At that visit, did the volunteer check your blood pressure?",KYNS,["E5","Yes"],a=>a.E5==="y"],
 ["E7","E","In the past 12 months, has a community health worker, promotora or community health representative come to help you?",KYNS],
 ["F1","F","An older person's home should be kept at 68°F or warmer in winter.",KTF],["F2","F","It is safe to heat a home with the oven for a few hours.",KTF],["F3","F","Carbon monoxide has a smell that warns you.",KTF],
 ["F4","F","On a very hot day, an older person should drink water even when not thirsty.",KTF],["F5","F","Most falls in older people cannot be prevented.",KTF],["F6","F","High blood pressure usually causes headaches, so you can tell when it is high.",KTF],
 ["F7","F","A flu shot is needed every year.",KTF],["F8","F","Feeling down most days is a normal part of getting older.",KTF],["F9","F","Stopping smoking after age 60 still helps your health.",KTF],
 ...CHK.food.items.map((t,i)=>["G"+(i+1),"G",t,CHK.food.opts]),
 ["H1","H","Do you take any medicine every day that a doctor prescribed?",KYN],["H2","H","In the past 7 days, did you take all your medicines as the doctor said?",KYN,["H1","Yes"],a=>a.H1==="y"],
 ["H3","H","In the past 12 months, were you able to refill every medicine before it ran out?",KYN,["H1","Yes"],a=>a.H1==="y"],["H4","H","In the past 12 months, has a doctor, nurse or pharmacist gone over all your medicines with you?",KYNS,["H1","Yes"],a=>a.H1==="y"],
 ...CHK.mood.items.map((t,i)=>["I"+(i+1),"I",t,CHK.mood.opts]),
 ["J1","J","In a usual week, on how many days are you active for at least 30 minutes, for example walking, gardening or dancing?","num"],["J2","J","Do you do exercises for balance or leg strength on at least 2 days a week?",KYN],
 ["K1","K","In the past 30 days, have you gone without cigarettes, cigars, chewing tobacco, snuff and vapes?",KYN],["K2","K","In the past 12 months, has a doctor, nurse or health worker advised you to quit?",KYN,["K1","No"],a=>a.K1==="n"],
 ["K3","K","Do you know a phone number you can call for free help to quit?",KYN,["K1","No"],a=>a.K1==="n"],
 ["L1","L","Has your blood pressure been checked in the past 12 months?",KYNS],["L2","L","Has a doctor or nurse ever told you that you have high blood pressure?",KYN],["L3","L","Are you taking medicine for your blood pressure now?",KYN,["L2","Yes"],a=>a.L2==="y"]];
const KIX={};for(const Q of KQ)KIX[Q[0]]=Q;
const KLEAD={G:CHK.food.lead,I:CHK.mood.lead};
const KTRUE={F1:"t",F2:"f",F3:"f",F4:"t",F5:"f",F6:"f",F7:"t",F8:"f",F9:"t"};   // the correct answer to each statement
const kAsk=(Q,a)=>!Q[5]||Q[5](a);
const KQT={mins:12,perQ:4,minQ:4};   // quality check: an interview under 12 minutes, or a section of 4 or more questions averaging under 4 seconds a question, is flagged
const KOUT={ok:"Agrees to the interview",nh:"Not at home, come back",ref:"Refuses",un:"Cannot answer (too ill or confused)",gone:"Moved, vacant or not found"};
const KST={todo:["To do","warn"],cb:["Call back","bad"],done:["Interviewed","good"],ref:["Refused",""],un:["Could not answer",""],gone:["Moved, vacant or not found",""],nc:["Not at home after 3 visits",""]};
const kHeatNow=cg=>{const m=+TODAY.slice(5,7),[a,b]=COMM(cg).heat;return a<=b?m>=a&&m<=b:m>=a||m<=b;};
const kMood=a=>[a.I1,a.I2].every(x=>x!=null&&x!=="r")?+a.I1+ +a.I2:null;
const kFood=a=>[a.G1,a.G2].every(x=>x!=null&&x!=="r")?(a.G1!=="n"||a.G2!=="n"):null;   // a positive screen: either statement often or sometimes true
const kBp=k=>k.bp==="y"?[Math.round((k.s1+k.s2)/2),Math.round((k.d1+k.d2)/2)]:null;
function wilson(n,d){if(!d)return null;const z=1.96,p=n/d,den=1+z*z/d,c=(p+z*z/(2*d))/den,h=z*Math.sqrt(p*(1-p)/d+z*z/(4*d*d))/den;return[Math.max(0,c-h),Math.min(1,c+h)];}
CFG.kpc={n:300,resp:88};   // interviews wanted in each round; expected % of drawn households that give an interview
S.kh=[];S.ks=[];S.kr=[];S.kcall=[];

/* ---------- example data: the survey frame, a baseline round and round 1 in progress ---------- */
function kpcBuild(){const R=rng(6113),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=a=>a[Math.floor(R()*a.length)],ch=p=>R()<p,g=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return(u-3)/.707;};
  S.w.push({id:"en3",role:"enum",name:"Luis Medina",kpc:true},{id:"en4",role:"enum",name:"Ella Morgan",kpc:true});IX.w.en3=S.w[S.w.length-2];IX.w.en4=S.w[S.w.length-1];IX.w.en1.kpc=true;IX.w.en1.cen=true;IX.w.en2.cen=true;
  const FR=[410,250,330],CODE=["RE","ML","TA"],BY={1:"en3",2:"en1",3:"en4"},LANG=[.55,.3,.04],
    NM={1:[["Josefina","Lucía","Margarita","Dolores","Juanita","Carmen","Rosa"],["Eloy","Manuel","Ramón","Gilberto","Fidel","José","Arturo"],["Archuleta","Martínez","Trujillo","Valdez","Montoya","Romero","Vigil","Gallegos"]],
      2:[["Ruth","Shirley","Linda","Faye","Brenda","Carmen","Edna"],["Carl","Roy","Gene","Larry","Vernon","Ray","Manuel"],["Daniels","Foster","Hobbs","Reed","Aragón","Baca","Pacheco"]],
      3:[["Arlene","Mae","Lucille","Irene","Bernice","Lorena","Ada"],["Wilbur","Harold","Thomas","Leonard","Calvin","Herman","Roy"],["Harvey","Morgan","Lee","Wilson","James","Martin","Chavez","Joe"]]},
    RD={1:["Acequia Rd","Camino del Río","Upper Ditch Rd","County Road 110"],2:["County Road 18","Windmill Rd","Section Line Rd","Old Mail Rd"],3:["Route 4","Mesa Rd","Spring Rd","Wash Rd"]};
  for(let cg=1;cg<=3;cg++){const M=COMM(cg),A=+M.census;for(let i=1;i<=FR[cg-1];i++){const n=ch(.3)?2:1,sn=pk(NM[cg][2]),pl=pk(M.places),ppl=[];
      for(let j=0;j<n;j++){const sex=n===2?(j?"M":"F"):ch(.6)?"F":"M";ppl.push({name:pk(NM[cg][sex==="F"?0:1])+" "+sn,age:clamp(Math.round(A+Math.abs(g()*13)),A,97),sex});}
      S.kh.push({id:"k"+cg+"_"+i,cg,no:CODE[cg-1]+"-"+String(i).padStart(4,"0"),addr:ri(10,2900)+" "+pk(RD[cg]),place:pl.n,people:ppl,phone:ch(.85)?"575-555-01"+String(ri(0,99)).padStart(2,"0"):"",lang:ch(LANG[cg-1])?"es":"en"});}}
  const frameP=cg=>sum(S.kh.filter(h=>h.cg===cg).map(h=>h.people.length)),share={};for(let cg=1;cg<=3;cg++)share[cg]=S.p.filter(p=>p.cg===cg).length/frameP(cg);
  S.kr.push({k:0,n:"Baseline",a:addD(CFG.start,-27),b:addD(CFG.start,-6)},{k:1,n:"Round 1",a:addD(TODAY,-9),b:addD(TODAY,12)});
  const base={A1:.95,A2:.82,A3:.93,A4:.9,A6:.78,B1:.38,B2:.55,B3:.85,B4:.5,B6:.5,C1:.58,C2:.3,C3:.62,C4:.3,C5:.22,D1:.6,D3:.35,D5:.62,E1:.85,E2:.82,E3:.86,E4:.28,E6:.85,H2:.8,H3:.88,H4:.5,J2:.3,K1:.86,K2:.55,K3:.25,L1:.88,L3:.85},
    lift={B1:.2,B2:.15,B4:.2,C1:.12,C2:.1,C3:.1,C4:.08,C5:.12,D1:.1,D3:.15,E4:.45,H4:.15,J2:.1,L1:.08},sCorr=[.6,.7,.45,.75,.5,.4,.8,.55,.65],AC=[.35,.75,.45];
  const answers=(h,r,vis,P)=>{const a={},L=k=>vis?(lift[k]||0):0,yn=k=>a[k]=ch(clamp(base[k]+L(k),0,.98))?"y":"n",yns=k=>{yn(k);if(a[k]==="n"&&ch(.18))a[k]="ns";};
    for(const k of ["A1","A2","A3","A4"])yn(k);a.A5=ch(AC[h.cg-1])?"y":"n";yn("A6");
    for(const [k,p,l] of [["A7",.62,.25],["A8",.22,.3]])a[k]=ch(.05)?"x":ch(p+(vis?l:0))?"y":"n";
    for(const k of ["B1","B2","B3","B4"])yn(k);a.B5=ch(vis?.23:.28)?"y":"n";if(a.B5==="y")yn("B6");
    for(const k of ["C1","C2","C3","C4","C5"])yns(k);yns("D1");a.D2=ch(.3+(P.age>=75?.15:0))?"y":"n";if(a.D2==="y"){yns("D3");a.D4=ch(.35)?"y":"n";if(a.D4==="y")yn("D5");}
    yn("E1");yns("E2");yn("E3");yn("E4");a.E5=vis?"y":r===0?(ch(.02)?"y":ch(.03)?"ns":"n"):(ch(.03)?"ns":"n");if(a.E5==="y")yns("E6");
    a.E7=ch(r===1?.03+share[h.cg]*.12:.03)?"y":ch(.05)?"ns":"n";
    sCorr.forEach((p,i)=>{const k="F"+(i+1),ok=ch(clamp(p+(vis?.15:0),0,.95));a[k]=ok?KTRUE[k]:ch(.45)?"dk":KTRUE[k]==="t"?"f":"t";});
    const fp=h.cg===2?.09:.14;for(const k of ["G1","G2"])a[k]=ch(fp)?(ch(.35)?"o":"s"):"n";if(a.G1!=="n"&&ch(.6))a.G2=a.G1;
    a.H1=ch(.82)?"y":"n";if(a.H1==="y"){yn("H2");yn("H3");yns("H4");}
    const mv=()=>{const u=R();return u<.72?"0":u<.9?"1":u<.96?"2":"3";};a.I1=mv();a.I2=mv();
    a.J1=String(clamp(Math.round(2.6+g()*2.2+(vis?.4:0)),0,7));yn("J2");yn("K1");if(a.K1==="n"){yn("K2");yn("K3");}
    yns("L1");a.L2=ch(.55)?"y":"n";if(a.L2==="y")yn("L3");
    for(const k in a)if(ch(.006))a[k]="r";return a;};
  const draw=(r,n)=>{const N=S.kh.length,out=[];for(let cg=1;cg<=3;cg++){const F=S.kh.filter(h=>h.cg===cg),m=Math.round(n*F.length/N),pool=F.slice();for(let i=0;i<m;i++){const j=Math.floor(R()*pool.length);out.push(pool.splice(j,1)[0]);}}
    return out.map((h,i)=>({id:"ks"+r+"_"+i,r,h:h.id,cg:h.cg,ri:Math.floor(R()*h.people.length),by:BY[h.cg],st:"todo",tries:[],k:null}));};
  const D=Math.round(CFG.kpc.n/(CFG.kpc.resp/100));
  for(const rd of S.kr){const L=draw(rd.k,D),days=diff(rd.a,rd.b);
    L.forEach((s,i)=>{const h=IX.kh(s.h),P=h.people[s.ri],live=rd.k===1;
      if(live&&R()<.38)return;                                   // round 1: not yet visited
      const d=addD(rd.a,live?Math.floor(R()*9):Math.floor(R()*days)),u=R();
      if(u<.06){s.tries.push({d,by:s.by,out:"nh"});if(live){s.st="cb";return;}s.tries.push({d:addD(d,ri(1,3)),by:s.by,out:"nh"},{d:addD(d,ri(4,6)),by:s.by,out:"nh"});s.st="nc";return;}
      if(u<.1){s.tries.push({d,by:s.by,out:"ref"});s.st="ref";return;}if(u<.115){s.tries.push({d,by:s.by,out:"un"});s.st="un";return;}if(u<.135){s.tries.push({d,by:s.by,out:"gone"});s.st="gone";return;}
      if(d>TODAY)return;s.tries.push({d,by:s.by,out:"ok"});s.st="done";
      const vis=rd.k===1&&R()<share[h.cg]*.93,a=answers(h,rd.k,vis,P),k={a,d,bp:ch(.93)?"y":"n"};
      if(k.bp==="y"){const tr=a.L3==="y"?-4:a.L2==="y"?8:0,s1=Math.round(133+tr+g()*17),d1=Math.round(77+g()*10);k.s1=s1;k.d1=d1;k.s2=s1+Math.round(g()*4)-2;k.d2=d1+Math.round(g()*3)-1;}
      // times: about 20 minutes; one enumerator has a few rushed interviews in the baseline
      const rush=s.by==="en3"&&rd.k===0&&ch(.06),st=new Date(d+"T"+String(ri(9,16)).padStart(2,"0")+":"+String(ri(0,59)).padStart(2,"0")+":00").getTime(),sec={};let t=st+ri(40,90)*1000;
      for(const [c] of KSEC){const nq=KQ.filter(Q=>Q[1]===c&&kAsk(Q,a)).length+(c==="L"&&k.bp==="y"?3:0),per=rush&&c!=="L"?ri(2,4):clamp(Math.round(19+g()*5),9,40);sec[c]=nq*per+(c==="L"&&k.bp==="y"?ri(200,320):0);t+=sec[c]*1000;}
      k.t={a:st,b:t+ri(30,80)*1000};k.sec=sec;s.k=k;});
    // each enumerator's interviews on a day follow one another, with travel time between them
    const day={};for(const s of L)if(s.k)(day[s.by+s.k.d]=day[s.by+s.k.d]||[]).push(s);
    for(const G of Object.values(day)){let t=new Date(G[0].k.d+"T09:00:00").getTime()+ri(0,40)*60000;for(const s of G){const dur=s.k.t.b-s.k.t.a;s.k.t.a=t;s.k.t.b=t+dur;t=s.k.t.b+ri(15,45)*60000;}}
    S.ks.push(...L);}
  // two people asked for a call at a round 1 interview
  const asked=S.ks.filter(s=>s.r===1&&s.st==="done"&&s.k.a.E5!=="y").slice(3,5);asked.forEach((s,i)=>{s.k.call="y";S.kcall.push({id:uid("kc"),ks:s.id,d:s.k.d,why:kReasons(s).concat(["Would like volunteer visits"]).slice(0,3),done:i?null:addD(s.k.d,2)});});}
IX.kh=id=>S.kh.find(h=>h.id===id);
const kResp=s=>IX.kh(s.h).people[s.ri];
/* What the coordinator may be able to help with, from the answers; offered only with the person's agreement. */
function kReasons(s){const a=s.k.a,b=kBp(s.k),L=[];
  if(b&&(b[0]>=CFG.bp.report[0]||b[1]>=CFG.bp.report[1]))L.push("Blood pressure reading of "+b.join("/"));
  if(a.A1==="n")L.push("No working heat");if(a.A7!=="y")L.push("No working smoke alarm");if(a.A8!=="y")L.push("No working carbon monoxide alarm");
  if(kFood(a))L.push("Food ran short in the past year");if(kMood(a)>=3)L.push("Mood questions: score of 3 or more");return L;}

/* ---------- indicators: each returns 1, 0, or null (not in the denominator). Declined answers are left out. ---------- */
const kY=k=>a=>a[k]==="y"?1:a[k]==null||a[k]==="r"?null:0;
const kIf=(k,v,f)=>a=>a[k]===v?f(a):null;
const KIND=[
 ["Coverage of the program",[["Visited at home by a SILVER volunteer in the past 2 months",kY("E5")],["Blood pressure checked at that visit",kIf("E5","y",kY("E6")),"Of those visited"],
  ["Helped by a community health worker, promotora or CHR in the past 12 months",kY("E7")]]],
 ["Vaccines and checks",[["Flu shot since August",kY("C1")],["COVID-19 shot since August",kY("C2")],["Pneumonia shot, ever",kY("C3")],["Both doses of the shingles shot",kY("C4")],["RSV shot",kY("C5")],
  ["Eye exam in the past two years",kY("D1")],["Hearing tested in the past two years",kIf("D2","y",kY("D3")),"Of those who have difficulty hearing"],["Wears hearing aids on most days",kIf("D4","y",kY("D5")),"Of those who have hearing aids"],
  ["Blood pressure checked in the past 12 months",kY("L1")],["Seen by a doctor, nurse or physician assistant in the past 12 months",kY("E2")],["Has a usual place of health care",kY("E1")]]],
 ["The home",[["Working smoke alarm, tested",kY("A7")],["Working carbon monoxide alarm, tested",kY("A8")],["Heated without the oven or stove top",kY("A3")],["Kept warm enough last winter",kY("A2")],["Kept cool enough last summer",kY("A6")],
  ["No shutoff notice in the past 12 months",kY("A4")],["Grab bar by the tub or shower",kY("B1")],["Non-slip mat or strips in the tub or shower",kY("B2")],["Path from the bed to the bathroom lit at night",kY("B4")]]],
 ["Practices",[["No fall in the past 12 months",a=>a.B5==="n"?1:a.B5==="y"?0:null],["Told a doctor or nurse about the fall",kIf("B5","y",kY("B6")),"Of those who fell"],
  ["Took all medicines as the doctor said in the past 7 days",kIf("H1","y",kY("H2")),"Of those with a daily prescribed medicine"],["Refilled every medicine before it ran out",kIf("H1","y",kY("H3")),"Of those with a daily prescribed medicine"],
  ["Medicines gone over by a doctor, nurse or pharmacist in the past 12 months",kIf("H1","y",kY("H4")),"Of those with a daily prescribed medicine"],["Active for 30 minutes on 5 or more days a week",a=>a.J1==null||a.J1==="r"?null:+a.J1>=5?1:0],
  ["Balance or leg-strength exercises on 2 or more days a week",kY("J2")],["No commercial tobacco in the past 30 days",kY("K1")],["Advised to quit in the past 12 months",kIf("K1","n",kY("K2")),"Of those who use tobacco"],
  ["Knows a number for free help to quit",kIf("K1","n",kY("K3")),"Of those who use tobacco"]]],
 ["Knowledge and support",[["Knows a number to call for services for older people",kY("E4")],["Answers at least 7 of the 9 statements correctly",a=>Object.keys(KTRUE).some(k=>a[k]==="r")?null:Object.keys(KTRUE).filter(k=>a[k]===KTRUE[k]).length>=7?1:0],
  ["Someone would check on them if sick or hurt",kY("E3")]]],
 ["Health",[["Food: neither statement true in the past 12 months",a=>{const f=kFood(a);return f==null?null:f?0:1;}],["Mood: PHQ-2 score below 3",a=>{const m=kMood(a);return m==null?null:m<3?1:0;}],
  ["Blood pressure below 140/90",k=>null,"Of those taking medicine for it (average of two readings)","ctl"],["Blood pressure below 140/90",k=>null,"Of those never told they have high blood pressure","unk"]]]];
// the two blood pressure indicators need the readings as well as the answers
function kVal(ind,k){if(ind[3]==="ctl"){const b=kBp(k);return k.a.L3==="y"&&b?(b[0]<140&&b[1]<90?1:0):null;}if(ind[3]==="unk"){const b=kBp(k);return k.a.L2==="n"&&b?(b[0]<140&&b[1]<90?1:0):null;}return ind[1](k.a);}
const kDone=(r,cg,vis)=>S.ks.filter(s=>s.r===r&&s.st==="done"&&(!cg||s.cg===cg)&&(vis==null||(s.k.a.E5==="y")===vis)).map(s=>s.k);
function kCell(ind,K){const v=K.map(k=>kVal(ind,k)).filter(x=>x!=null),n=sum(v),d=v.length;if(!d)return'<td class="n muted">–</td>';const w=wilson(n,d);
  return'<td class="n"><b>'+Math.round(100*n/d)+"%</b>"+(d<30?" *":"")+'<div class="small muted">'+Math.round(100*w[0])+"–"+Math.round(100*w[1])+", n "+d+"</div></td>";}

/* ---------- enumerator: households to interview ---------- */
const kCur=()=>S.kr.find(r=>r.a<=TODAY&&r.b>=TODAY)||S.kr[S.kr.length-1];
function vKdo(){const r=kCur(),mine=S.ks.filter(s=>s.r===r.k&&s.by===UI.who),cb=mine.filter(s=>s.st==="cb"),todo=mine.filter(s=>s.st==="todo"),done=mine.filter(s=>s.st==="done");
  const row=s=>{const h=IX.kh(s.h),P=kResp(s);return"<tr><td><b>"+h.no+"</b><div class='small muted'>"+esc(h.place)+"</div></td><td>"+esc(P.name)+" ("+P.age+")<div class='small muted'>"+esc(h.addr)+(s.tries.length?" · "+s.tries.map(t=>fmtD(t.d)+": "+KOUT[t.out].toLowerCase()).join("; "):"")+'</div></td><td><button data-act="kopen" data-id="'+s.id+'">Open</button></td></tr>';};
  let h=noteHtml()+"<h1>Survey</h1><p class='muted'>"+esc(r.n)+" of the household survey, "+fmtD(r.a)+" to "+fmtD(r.b)+". Interview only the person the tablet chose in each household. About 20 minutes.</p>"
    +'<div class="row">'+chip(todo.length+" to do","warn")+chip(cb.length+" to call back","bad")+chip(done.length+" interviewed","good")+'<button data-act="kform">The questionnaire</button></div>';
  if(cb.length)h+='<div class="card"><h3>Call back</h3>'+tbl(["Household","Person to interview",""],cb.map(row))+"</div>";
  h+='<div class="card"><h3>To do next</h3>'+(todo.length?tbl(["Household","Person to interview",""],todo.slice(0,UI.all?999:12).map(row))+(todo.length>12&&!UI.all?'<button class="link" data-act="all">Show all '+todo.length+"</button>":""):"<p>Every household in your part of the sample has been visited.</p>")+"</div>";
  return h+'<div class="note">The survey is independent of the visits. Its answers go only to the administrator, and the coordinator sees only the results and the calls a person asks for. Volunteers, health workers and the clinic never see them.</div>';}
function kStart(id){const s=S.ks.find(x=>x.id===id);UI.F={t:"kpc",id,out:null,a:{},s1:"",d1:"",s2:"",d2:"",bp:null,call:null,at:{},t0:null,tried:false};UI.mode="kint";}
function vKint(){const F=UI.F,s=S.ks.find(x=>x.id===F.id),h=IX.kh(s.h),P=kResp(s),M=COMM(h.cg),T=F.tried,a=F.a,now=Date.now();
  for(const k in a)if(a[k]!=null&&!F.at[k])F.at[k]=now;if(F.bp&&!F.at.bp)F.at.bp=now;if(F.out==="ok"&&!F.t0)F.t0=now;
  let o='<button class="link" data-act="kcancel">‹ Back</button><h1>'+h.no+'</h1><div class="row">'+chip(h.place+", "+M.n)+chip("Prefers "+LANGN[h.lang],"info")+(h.phone?chip(h.phone):"")+"</div>";
  o+='<div class="card"><p class="small muted">The tablet chose</p><h2>'+esc(P.name)+"</h2><p>"+P.age+" years, "+(P.sex==="F"?"woman":"man")+". "+esc(h.addr)+"</p><p class='small muted'>Interview only this person. If he or she is not at home, come back another day; do not choose someone else."+(s.tries.length?" Earlier visits: "+s.tries.map(t=>fmtD(t.d)+", "+KOUT[t.out].toLowerCase()).join("; ")+".":"")+"</p></div>";
  o+='<div class="card">'+q("What happened?",seg("out",Object.entries(KOUT),F.out),T&&!F.out)+"</div>";
  if(F.out!=="ok")return o+(T?'<div class="note warn">Choose what happened.</div>':"")+'<div class="row"><button class="pri" data-act="ksave">Save</button><button data-act="kcancel">Cancel</button></div>';
  const EL=h.lang;if(EL!==userLang())o+='<div class="note">'+esc(P.name)+" prefers "+LANGN[EL]+". Questions to read aloud are shown in "+LANGN[EL]+", with your language underneath.</div>";
  SAYL.l=EL;o+='<div class="card"><h3>Say this first</h3><p>'+sayT("We are asking some older people in "+M.n+", chosen by chance, about their health, their homes and the help they get. It takes about 20 minutes. At the end, if you agree, we will check your blood pressure. What you say is kept private. You may skip any question or stop at any time.")+"</p></div>";
  for(const [c,name] of KSEC){o+='<div class="card"><p class="step"><span class="notr">'+c+".</span> "+esc(name)+"</p>"+(KSECNOTE[c]?'<p class="small muted">'+(c==="F"?sayT(KSECNOTE[c]):esc(KSECNOTE[c]))+"</p>":"")+(KLEAD[c]?"<p><i>"+sayT(KLEAD[c])+"</i></p>":"");
    for(const Q of KQ.filter(x=>x[1]===c&&kAsk(x,a))){const miss=T&&a[Q[0]]==null;
      o+=Q[3]==="num"?kq(Q[0],Q[2],seg("a."+Q[0],[0,1,2,3,4,5,6,7].map(i=>[String(i),String(i)]).concat([KDEC]),a[Q[0]]),miss)
        :kq(Q[0],Q[2],seg("a."+Q[0],Q[3].concat([KDEC]),a[Q[0]]),miss,Q[6]);}
    if(c==="L"){o+=kq("L4","Is it all right to check your blood pressure now?",seg("bp",[["y","Yes"],["n","No"]],F.bp),T&&!F.bp,"Seated, back supported, feet flat, arm resting at heart level, after 5 minutes of rest. Take two readings a minute apart.");
      if(F.bp==="y")o+=[1,2].map(i=>q("Reading "+i,'<div class="row" style="align-items:center">'+num("s"+i,F["s"+i],"upper",96,1)+"<span>/</span>"+num("d"+i,F["d"+i],"lower",96,1)+"</div>",T&&!kOkBp(F["s"+i],F["d"+i]))).join("");}
    o+="</div>";}
  SAYL.l=null;
  const R=kReasons({k:kFrom(F)});if(R.length||a.E5!=="y")o+='<div class="card"><h3>Before you leave</h3>'+(R.length?'<p class="small">'+esc("The answers show: "+R.join("; ")+".")+"</p>":"")+(SAYL.l=EL,"")+q("Would you like the coordinator of the SILVER program to call you about visits or other help it can give?",seg("call",KYN,F.call),T&&!F.call)+(SAYL.l=null,"")+"</div>";
  return o+(T?'<div class="note warn">Some answers are missing. They are marked above. Use Declined to answer when the person does not want to answer.</div>':"")+'<div class="row"><button class="pri" data-act="ksave">Save the interview</button><button data-act="kcancel">Cancel</button></div>';}
const kq=(id,label,inner,miss,hint)=>'<div class="q'+(miss?" miss":"")+'"><label class="t"><b class="notr">'+id+"</b> "+sayT(label)+"</label>"+(hint?'<p class="small muted">'+esc(hint)+"</p>":"")+inner+"</div>";
const kOkBp=(s,d)=>+s>=60&&+s<=300&&+d>=30&&+d<=200;
const kFrom=F=>({a:F.a,bp:F.bp,s1:+F.s1,d1:+F.d1,s2:+F.s2,d2:+F.d2});
function kSave(){const F=UI.F,s=S.ks.find(x=>x.id===F.id),P=kResp(s),h=IX.kh(s.h),a=F.a;
  if(!F.out){F.tried=true;UI.keep=true;return render();}
  if(F.out==="ok"){const R=kReasons({k:kFrom(F)}),bad=KQ.some(Q=>kAsk(Q,a)&&a[Q[0]]==null)||!F.bp||(F.bp==="y"&&!(kOkBp(F.s1,F.d1)&&kOkBp(F.s2,F.d2)))||((R.length||a.E5!=="y")&&!F.call);
    if(bad){F.tried=true;UI.keep=true;return render();}
    for(const Q of KQ)if(!kAsk(Q,a))delete a[Q[0]];
    const at=F.at,st=F.t0||Date.now(),sec={};let prev=st;for(const [c] of KSEC){const ks=KQ.filter(Q=>Q[1]===c&&at[Q[0]]).map(Q=>at[Q[0]]).concat(c==="L"&&at.bp?[at.bp]:[]);const e=ks.length?Math.max(...ks):prev;sec[c]=Math.max(0,Math.round((e-prev)/1000));prev=Math.max(prev,e);}
    s.k={...kFrom(F),d:TODAY,t:{a:st,b:Date.now()},sec,call:F.call};s.st="done";s.tries.push({d:TODAY,by:UI.who,out:"ok"});
    const L=[h.no+" saved: interview with "+P.name+"."],b=kBp(s.k),pr=P.sex==="F"?"her":"him";
    if(b&&(b[0]>=CFG.bp.now[0]||b[1]>=CFG.bp.now[1]))L.push("CALL THE COORDINATOR NOW about "+P.name+"'s blood pressure reading ("+b.join("/")+"). Stay with "+pr+" until you have spoken to the coordinator.");
    else if(b&&(b[0]>=CFG.bp.report[0]||b[1]>=CFG.bp.report[1]))L.push("Tell "+P.name+" the reading ("+b.join("/")+") and that it is worth checking with a doctor or nurse.");
    if(a.A1==="n"&&kHeatNow(h.cg))L.push("Call the coordinator today: there is no working heat in this home.");
    if(kMood(a)>=3)L.push("Give "+P.name+" the program card with the 988 number.");
    if(F.call==="y"){S.kcall.push({id:uid("kc"),ks:s.id,d:TODAY,why:R.length?R:["Would like volunteer visits"],done:null});L.push(P.name+" asked for a call. The coordinator will see the request.");}
    UI.note=[L.join("\n"),b&&(b[0]>=CFG.bp.now[0]||b[1]>=CFG.bp.now[1])?"bad":""];}
  else{s.tries.push({d:TODAY,by:UI.who,out:F.out});if(F.out==="nh"){const k=s.tries.filter(t=>t.out==="nh").length;s.st=k>=3?"nc":"cb";UI.note=[h.no+" saved: not at home. "+(s.st==="nc"?"That was visit 3, so the household is closed without an interview. Do not replace it with another household.":"It is on your call-back list (visit "+k+" of 3).")];}
    else{s.st=F.out;UI.note=[h.no+" saved: "+KOUT[F.out].toLowerCase()+". Do not replace it with another household."];}}
  UI.F=null;UI.mode=null;UI.tab="kdo";render();}

/* ---------- the questionnaire on paper, in English, Spanish or both ---------- */
function vKform(){const FL=UI.flang||userLang(),bx2=o=>bx(o[1]);
  let h='<div class="noprint row"><button class="link" data-act="back">‹ Back</button><button class="pri" data-act="print">Print</button><span class="small muted">Language of the form:</span><div class="seg">'+[["en","English"],["es","Español"],["both","English and Spanish"]].map(o=>'<button class="'+(FL===o[0]?"on":"")+'" data-act="flang" data-v="'+o[0]+'">'+o[1]+"</button>").join("")+'</div></div><div class="sheet'+(FL==="both"?" both":"")+'">'+(FL!=="en"?'<p class="draft notr">Traducción preliminar al español, pendiente de revisión por hablantes nativos.</p>':"");
  h+='<div class="shead"><b class="notr">SILVER Register: New Mexico</b>'+S2("Household survey")+'</div><div class="slines">'+["Household number","Round","Person interviewed","Date","Enumerator","Start and end time"].map(x=>"<span>"+S2(x)+"</span>").join("")+"</div>";
  h+="<p class='small'>"+S2("One older adult in each household in the sample, chosen at random by the tablet. Interview only that person. About 20 minutes. Skip a question when the words Ask if do not apply.")+"</p>"
    +"<h3>"+S2("Say this first")+"</h3><p class='small'>"+S2("We are asking some older people in this community, chosen by chance, about their health, their homes and the help they get. It takes about 20 minutes. At the end, if you agree, we will check your blood pressure. What you say is kept private. You may skip any question or stop at any time.")+"</p><p>"+Object.values(KOUT).map(t=>bx(t)).join("")+"</p>";
  for(const [c,name] of KSEC){h+='<h3><span class="notr">'+c+".</span> "+S2(name)+"</h3>"+(KSECNOTE[c]?"<p class='small'><i>"+S2(KSECNOTE[c])+"</i></p>":"")+(KLEAD[c]?"<p class='small'>"+S2(KLEAD[c])+"</p>":"")+'<ol class="sq" style="list-style:none;padding-left:0">';
    for(const Q of KQ.filter(x=>x[1]===c))h+='<li><b class="notr">'+Q[0]+"</b> "+S2(Q[2])+(Q[4]?'<div class="small kskip"><i>'+S2("Ask if")+' <span class="notr">'+Q[4][0]+" =</span> "+S2(Q[4][1])+"</i></div>":"")+"<div>"+(Q[3]==="num"?'<span class="blank"></span> '+S2("days (0 to 7)"):Q[3].map(bx2).join(""))+bx(KDEC[1])+"</div></li>";
    if(c==="L")h+='<li><b class="notr">L4</b> '+S2("Is it all right to check your blood pressure now?")+" "+bx("Yes")+bx("No")+"<div class='small'>"+S2("Reading 1:")+' <span class="blank"></span> / <span class="blank"></span> &nbsp; '+S2("Reading 2:")+' <span class="blank"></span> / <span class="blank"></span></div></li>';
    h+="</ol>";}
  h+='<div class="surg">'+S2("Before you leave: if either reading is "+CFG.bp.now[0]+" or more on top or "+CFG.bp.now[1]+" or more underneath, call the coordinator now and stay with the person until you have spoken. If the score for the two mood questions is 3 or more, give the person the program card with the 988 number. If the home has no working heat in winter, call the coordinator today.")+"</div>"
    +"<p class='small'>"+S2("Would you like the coordinator of the SILVER program to call you about visits or other help it can give?")+" "+bx("Yes")+bx("No")+"</p>";
  return h+"</div>";}

/* ---------- coordinator and administrator: results, calls asked for, and (administrator) the quality check ---------- */
function vKpc(){const adm=me().role==="admin",cg=+UI.kcg||0,rs=S.kr,cur=rs[rs.length-1];
  let h=noteHtml()+"<h1>Household survey</h1><p class='muted'>Knowledge, practice and coverage (KPC) among people at or above each community's census age, in the three communities. One person in each sampled household, chosen at random by the tablet. Each figure has its 95% confidence interval (Wilson method) beneath it.</p>";
  h+='<div class="row"><select id="kcg" aria-label="Community">'+[[0,"All three communities"]].concat(CFG.comm.map((m,i)=>[i+1,m.n])).map(o=>'<option value="'+o[0]+'"'+(cg===o[0]?" selected":"")+">"+esc(o[1])+"</option>").join("")+'</select><button data-act="kvis" class="'+(UI.kvis?"on":"")+'">'+(UI.kvis?"Hide":"Show")+" round 1 by volunteer visits</button>"+'<button data-act="kform">The questionnaire</button></div>';
  // progress
  h+='<h2 class="rep">1. Progress</h2><div class="card">'+tbl(["Round","Dates","#Drawn","#Interviewed","#Not interviewed","#Still open"],rs.map(r=>{const L=S.ks.filter(s=>s.r===r.k&&(!cg||s.cg===cg)),o=L.filter(s=>["todo","cb"].includes(s.st)).length,d=L.filter(s=>s.st==="done").length;
      return"<tr><td>"+esc(r.n)+(r.b>=TODAY?" (in progress)":"")+"</td><td class='small'>"+fmtD(r.a)+" to "+fmtD(r.b)+"</td><td class='n'>"+L.length+"</td><td class='n'>"+d+"</td><td class='n'>"+(L.length-d-o)+"</td><td class='n'>"+o+"</td></tr>";}))
    +"<p class='small muted'>"+Math.round(CFG.kpc.n/(CFG.kpc.resp/100))+" households are drawn for each round, so that about "+CFG.kpc.n+" give an interview if "+CFG.kpc.resp+"% do. A household that cannot be interviewed is not replaced. With 300 interviews, a figure near 50% has a margin of about 6 points either way.</p></div>";
  // indicators
  const K0=kDone(0,cg),K1=kDone(1,cg),KV=kDone(1,cg,true),KN=kDone(1,cg,false);
  const head=["Indicator","Baseline","Round 1"].concat(UI.kvis?["Round 1: visited","Round 1: not visited"]:[]);let sn=2;
  for(const [g,L] of KIND){h+='<h2 class="rep">'+(sn++)+". "+esc(g)+'</h2><div class="card"><div class="tblwrap"><table><tr>'+head.map((x,i)=>"<th"+(i?' class="n"':"")+">"+esc(x)+"</th>").join("")+"</tr>"
      +L.map(ind=>"<tr><td>"+esc(ind[0])+(ind[2]?'<div class="small muted">'+esc(ind[2])+"</div>":"")+"</td>"+kCell(ind,K0)+kCell(ind,K1)+(UI.kvis?kCell(ind,KV)+kCell(ind,KN):"")+"</tr>").join("")+"</table></div>"
      +(g==="Coverage of the program"?kRegCheck(cg,K1):"")+"</div>";}
  h+='<div class="note">* Fewer than 30 people in the denominator: read with care. '+(UI.kvis?"The two round 1 columns compare people the volunteers reach with those they do not. The groups differ in other ways too (the volunteers visit those who said yes at the census), so a difference is not proof that the visits caused it. ":"")+"Each person counts once, whether one or two older adults live in the household; weighting by the number of older adults would change the figures little in the example.</div>";
  // statements
  h+='<h2 class="rep">'+(sn++)+'. The nine statements: answered correctly</h2><div class="card"><div class="tblwrap"><table><tr><th>Statement</th><th>Correct answer</th><th class="n">Baseline</th><th class="n">Round 1</th></tr>'
    +Object.keys(KTRUE).map(k=>{const ind=[KIX[k][2],a=>a[k]==null||a[k]==="r"?null:a[k]===KTRUE[k]?1:0];return"<tr><td>"+esc(ind[0])+"</td><td>"+(KTRUE[k]==="t"?"True":"False")+"</td>"+kCell(ind,K0)+kCell(ind,K1)+"</tr>";}).join("")+"</table></div></div>";
  // calls asked for
  const C=S.kcall.filter(c=>{const s=S.ks.find(x=>x.id===c.ks);return!cg||s.cg===cg;});
  h+='<h2 class="rep">'+(sn++)+'. Calls asked for at an interview</h2><div class="card"><p class="small muted">Only people who said yes to a call are listed, with what the answers showed. Nothing else from the interview is shared.</p>'
    +(C.length?tbl(["Person","Phone","Asked","Reasons",""],C.map(c=>{const s=S.ks.find(x=>x.id===c.ks),h2=IX.kh(s.h),P=kResp(s);return"<tr><td>"+esc(P.name)+" ("+P.age+")<div class='small muted'>"+esc(h2.addr)+", "+esc(h2.place)+"</div></td><td>"+esc(h2.phone||"No phone")+"</td><td>"+fmtD(c.d)+"</td><td class='small'>"+esc(c.why.join("; "))+"</td><td>"+(c.done?chip("Called "+fmtD(c.done),"good"):me().role==="coord"?'<button data-act="kcalled" data-id="'+c.id+'">Called</button>':chip("Not yet called","warn"))+"</td></tr>";})):"<p>None.</p>")+"</div>";
  if(adm)h+=kQual(cur.k,cg)+kList(cur.k,cg);
  return h;}
// survey estimate against the register: elders the register shows visited in the past 2 months, out of the people in the census frame
function kRegCheck(cg,K1){const v=K1.map(k=>kY("E5")(k.a)).filter(x=>x!=null);if(!v.length)return"";const w=wilson(sum(v),v.length),from=addD(TODAY,-61),
    num=S.p.filter(p=>(!cg||p.cg===cg)&&visitsOf(p.id).some(x=>x.d>=from)).length,den=sum(S.kh.filter(h=>!cg||h.cg===cg).map(h=>h.people.length)),r=num/den,out=r<w[0]||r>w[1];
  return'<p class="small'+(out?"":" muted")+'"><b>Against the register:</b> '+num+" of the "+den+" people listed in the census frame ("+Math.round(100*r)+"%) had a volunteer visit in the past 2 months. "+(out?"This is outside the survey's interval for round 1. Check the census list, the sample, and how the question is asked.":"This is inside the survey's interval for round 1.")+"</p>";}
function kQual(r,cg){const L=S.ks.filter(s=>s.r===r&&(!cg||s.cg===cg)),ens=[...new Set(L.map(s=>s.by))].map(id=>IX.w[id]);
  const flags=s=>{const k=s.k,F=[];if(!k||!k.t)return F;const m=(k.t.b-k.t.a)/60000;if(m<KQT.mins)F.push("under "+KQT.mins+" minutes");
    for(const [c] of KSEC){const n=KQ.filter(Q=>Q[1]===c&&k.a[Q[0]]!=null).length;if(n>=KQT.minQ&&k.sec[c]/n<KQT.perQ)F.push("section "+c+" read too fast");}
    const st=Object.keys(KTRUE).map(x=>k.a[x]);if(new Set(st).size===1)F.push("the same answer to every statement");if(k.bp==="y"&&k.s1===k.s2&&k.d1===k.d2)F.push("two identical readings");
    const before=L.filter(x=>x!==s&&x.by===s.by&&x.k&&x.k.t&&x.k.t.a<k.t.a&&x.k.t.b>k.t.a);if(before.length)F.push("started before the last interview ended");return F;};
  let h='<h2 class="rep">Quality check by enumerator, '+esc(S.kr.find(x=>x.k===r).n.toLowerCase())+"</h2><div class='card'>"+tbl(["Enumerator","#Interviewed","#Not interviewed","#Still open","#Shortest","#Average","#Longest","#Flagged"],ens.map(w=>{const A=L.filter(s=>s.by===w.id),D=A.filter(s=>s.st==="done"),m=D.map(s=>(s.k.t.b-s.k.t.a)/60000);
      return"<tr><td>"+esc(w.name)+"</td><td class='n'>"+D.length+"</td><td class='n'>"+A.filter(s=>!["todo","cb","done"].includes(s.st)).length+"</td><td class='n'>"+A.filter(s=>["todo","cb"].includes(s.st)).length+"</td><td class='n'>"+(m.length?Math.round(Math.min(...m))+" min":"")+"</td><td class='n'>"+(m.length?Math.round(mean(m))+" min":"")+"</td><td class='n'>"+(m.length?Math.round(Math.max(...m))+" min":"")+"</td><td class='n'>"+D.filter(s=>flags(s).length).length+"</td></tr>";}))
    +"<p class='small muted'>An interview is flagged when it took under "+KQT.mins+" minutes, when a section of "+KQT.minQ+" or more questions averaged under "+KQT.perQ+" seconds a question, when all nine statements got the same answer, when the two readings were identical, or when it started before the same enumerator's previous interview ended. A flag is a reason to ask, not proof of a problem.</p>";
  const fl=L.filter(s=>s.st==="done"&&flags(s).length);if(fl.length)h+=tbl(["Household","Enumerator","Date","Why flagged",""],fl.map(s=>"<tr><td>"+IX.kh(s.h).no+"</td><td>"+esc(IX.w[s.by].name)+"</td><td>"+fmtD(s.k.d)+"</td><td class='small'>"+esc(flags(s).join("; "))+'</td><td><button data-act="kview" data-id="'+s.id+'">Open</button></td></tr>'));
  // the baseline's flags, which the example data contains
  if(r!==0){const b=S.ks.filter(s=>s.r===0&&s.st==="done"&&(!cg||s.cg===cg)&&flags(s).length).length;h+="<p class='small muted'>Baseline: "+b+" interviews flagged.</p>";}
  return h+"</div>";}
function kList(r,cg){const D=S.ks.filter(s=>s.r===r&&s.st==="done"&&(!cg||s.cg===cg)).sort((a,b)=>cmp(b.k.t.a,a.k.t.a));
  return'<h2 class="rep">Interviews in '+esc(S.kr.find(x=>x.k===r).n.toLowerCase())+"</h2><div class='card'>"+tbl(["Household","Person","Enumerator","Date","#Minutes",""],D.slice(0,UI.all?999:10).map(s=>{const P=kResp(s);return"<tr><td>"+IX.kh(s.h).no+"</td><td>"+esc(P.name)+"</td><td>"+esc(IX.w[s.by].name)+"</td><td>"+fmtD(s.k.d)+"</td><td class='n'>"+Math.round((s.k.t.b-s.k.t.a)/60000)+'</td><td><button data-act="kview" data-id="'+s.id+'">Open</button></td></tr>';}))
    +(D.length>10&&!UI.all?'<button class="link" data-act="all">Show all '+D.length+"</button>":"")+"</div>";}
function vKview(){const s=S.ks.find(x=>x.id===UI.kid),k=s.k,h=IX.kh(s.h),P=kResp(s),b=kBp(k),lab=(Q,v)=>v==="r"?KDEC[1]:Q[3]==="num"?v+" days":(Q[3].find(o=>o[0]===v)||[,v])[1];
  let o='<button class="link" data-act="back">‹ Back</button><h1>'+h.no+"</h1><p class='muted'>"+esc(P.name)+", "+P.age+". "+esc(S.kr.find(x=>x.k===s.r).n)+", "+fmtD(k.d)+", "+esc(IX.w[s.by].name)+". "+Math.round((k.t.b-k.t.a)/60000)+" minutes.</p>";
  for(const [c,name] of KSEC){const A=KQ.filter(Q=>Q[1]===c&&k.a[Q[0]]!=null);o+='<div class="card"><h3><span class="notr">'+c+".</span> "+esc(name)+' <span class="small muted">'+k.sec[c]+" seconds</span></h3>"+tbl(["Question","Answer"],A.map(Q=>"<tr><td class='small'><span class='notr'>"+Q[0]+".</span> "+esc(Q[2])+"</td><td>"+esc(lab(Q,k.a[Q[0]]))+(KTRUE[Q[0]]&&k.a[Q[0]]===KTRUE[Q[0]]?" <span class='notr'>✓</span>":"")+"</td></tr>"))
    +(c==="L"?"<p>"+(b?"Readings "+k.s1+"/"+k.d1+" and "+k.s2+"/"+k.d2+"; average "+b.join("/")+".":"Blood pressure not taken.")+"</p>":"")+"</div>";}
  return o;}
XV.kdo=vKdo;XV.kpc=vKpc;XM.kint=vKint;XM.kform=vKform;XM.kview=vKview;
Object.assign(XACT,{kopen:d=>{kStart(d.id);render();},kcancel:()=>{UI.F=null;UI.mode=null;UI.tab="kdo";render();},ksave:kSave,
  kform:()=>{UI.back={tab:UI.tab};UI.mode="kform";render();},kview:d=>{UI.kid=d.id;UI.mode="kview";render();},kvis:()=>{UI.kvis=!UI.kvis;UI.keep=true;render();},
  kcalled:d=>{const c=S.kcall.find(x=>x.id===d.id);c.done=TODAY;UI.note=["Recorded as called."];UI.keep=true;render();}});
