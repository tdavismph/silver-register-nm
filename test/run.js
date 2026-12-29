// Opens every screen for every role at three widths, then runs the main flows. Usage: node test/run.js
// SILVER Register: New Mexico. Also checks that no North Carolina wording is left on any screen.
const {chromium}=require(process.env.PW||"playwright");const path=require("path");
(async()=>{const b=await chromium.launch();let bad=0;const fail=m=>{bad++;console.log("FAIL",m)};
  const url="file://"+path.resolve(__dirname,"../index.html");
  for(const w of [390,820,1100]){const pg=await b.newPage({viewport:{width:w,height:900},geolocation:{latitude:34.98123,longitude:-103.80045,accuracy:9},permissions:["geolocation"]});pg.on("pageerror",e=>fail(w+" pageerror "+e.message));pg.on("console",m=>{if(m.type()==="error"&&!/fonts|net::|status of 504/.test(m.text()))fail(w+" console "+m.text())});
    await pg.goto(url);if(process.env.COLLECT)await pg.evaluate(()=>{window.__COLLECT=new Set();render();});
    const check=async where=>{const r=await pg.evaluate(()=>{const W=window.innerWidth,out=[];if(document.documentElement.scrollWidth>W+1)out.push("page wider than screen: "+document.documentElement.scrollWidth);
        for(const el of document.querySelectorAll("button,select,input,.chip,h1,h2,td,th")){const r=el.getBoundingClientRect();if(!r.width)continue;const inScroll=el.closest(".tblwrap,nav");if(!inScroll&&(r.right>W+1||r.left<-1))out.push(el.tagName+" cut off: "+(el.textContent||el.value||"").slice(0,40));}
        const T=document.querySelector("#app").innerText;if(/undefined|NaN|\[object/.test(T))out.push("bad text: "+T.match(/.{0,40}(undefined|NaN|\[object).{0,30}/)[0]);
        const NC=/Carolina|[Cc]hurch|ride ministry|\bCounty\b(?! Road)|Avery|Mitchell|Yancey|SHIIP|QuitlineNC|Homestead|828-|High Ridge|Appalach/,TT=document.querySelector("#app").textContent;if(NC.test(TT))out.push("North Carolina wording: "+TT.match(new RegExp(".{0,30}("+NC.source+").{0,20}"))[0]);return out;});
      for(const x of r)fail(w+" "+where+": "+x);};
    for(const who of ["pa1","chw1","chw2","chw3","co1","v1","v13","v25","en1","adm"]){await pg.selectOption("#role",who);const tabs=await pg.$$eval("#nav button",a=>a.map(x=>x.dataset.tab));
      for(const t of tabs){await pg.click('#nav [data-tab="'+t+'"]');await check(who+"/"+t);
        const link=await pg.$("#app [data-pid]");if(link){await link.click();await check(who+"/"+t+"/person");const all=await pg.$('#app [data-act="all"]');if(all){await all.click();await check(who+"/"+t+"/person/all");}await pg.click('[data-act="back"]');}}}
    // map: dots, selection card, zoom, Care Group filter
    for(const who of ["v1","chw1","co1","adm"]){await pg.selectOption("#role",who);await pg.click('[data-tab="map"]');const n=await pg.$$eval("#map circle.md",a=>a.length);if(who==="v1"?(n<4||n>8):n<5)fail(w+" map dots for "+who+": "+n);
      const out=await pg.evaluate(()=>mapItems().filter(o=>!inRing(o.h.lat,o.h.lon,MAPD.c[0].r)).length);if(out)fail(w+" houses outside the state: "+out);
      await pg.click('[data-act="mapz"][data-v="in"]');await pg.click('[data-act="mapz"][data-v="fit"]');await pg.$eval("#map circle.md",e=>e.dispatchEvent(new MouseEvent("click",{bubbles:true})));if(!await pg.$(".mapsel"))fail(w+" map selection card missing for "+who);if(await pg.$(".maplink"))fail(w+" maps-app link shown for an invented position");await check(who+"/map/selected");
      if(who==="co1"){await pg.click('[data-act="mapcg"][data-v="2"]');const c=await pg.evaluate(()=>[...new Set(mapItems().map(o=>o.h.comm))].join());if(c!=="Mesa Llano")fail(w+" Care Group 2 filter shows "+c);}}
    if(await pg.evaluate(()=>typeof roadsFetch!=="undefined"||typeof indexedDB.open==="function"&&document.documentElement.innerHTML.includes("silver-map")))fail(w+" road fetching or its stored copy is still present");
    // census: an enumerator records a door, with location and a high reading; then no one home three times
    await pg.selectOption("#role","en1");await pg.click('[data-tab="door"]');const c0=await pg.evaluate(()=>{const s=cenStats();return[s.done.length,s.P.length]});
    await pg.click('.card:has-text("To do next") [data-act="door"]');await pg.click('[data-act="doorsave"]');await check("door/empty-tried");await pg.click('[data-set="out"][data-v="ans"]');await pg.click('[data-set="n55"][data-v="2"]');await pg.click('[data-act="doorsave"]');await check("door/missing");
    await pg.click('[data-act="doorgps"]');await pg.waitForSelector('text=accurate to about');await pg.fill('[data-n="where"]',"White house past the church");
    await pg.fill('[data-n="people.0.name"]',"Ann Test");await pg.fill('[data-n="people.0.age"]',"54");await pg.click('[data-set="people.0.sex"][data-v="F"]');await pg.click('[data-set="people.0.ok"][data-v="y"]');await pg.click('[data-set="people.0.bp"][data-v="y"]');await pg.fill('[data-n="people.0.s"]',"184");await pg.fill('[data-n="people.0.di"]',"96");
    await pg.fill('[data-n="people.1.name"]',"Bob Test");await pg.fill('[data-n="people.1.age"]',"71");await pg.click('[data-set="people.1.sex"][data-v="M"]');await pg.click('[data-set="people.1.ok"][data-v="ns"]');await pg.click('[data-set="people.1.bp"][data-v="n"]');await pg.click('[data-set="clinic"][data-v="here"]');await pg.click('[data-set="lang"][data-v="es"]');
    await pg.click('[data-act="doorsave"]');if(!await pg.$('[data-act="doorsave"]'))fail(w+" age under the census age was accepted");await pg.fill('[data-n="people.0.age"]',"66");await check("door/filled");await pg.click('[data-act="doorsave"]');
    const c1=await pg.evaluate(()=>{const s=cenStats(),c=s.done[s.done.length-1];return[s.done.length,s.P.length,c.gps&&Math.round(c.gps.lat*100),document.querySelector(".note").innerText]});
    if(c1[0]!==c0[0]+1||c1[1]!==c0[1]+2||c1[2]!==3498||!/CALL THE COORDINATOR NOW about Ann Test/.test(c1[3]))fail(w+" door save "+JSON.stringify([c0,c1]));else if(w===390)console.log("door ->",c1[3].replace(/\n/g," | ").slice(0,150));await check("door/saved");
    const dId=await pg.$eval('.card:has-text("To do next") [data-act="door"]',e=>e.dataset.id);for(let i=0;i<3;i++){await pg.click('[data-act="door"][data-id="'+dId+'"]');await pg.click('[data-set="out"][data-v="nh"]');await pg.click('[data-act="doorsave"]');if(i<2&&await pg.evaluate(id=>S.cen.find(c=>c.id===id).st,dId)!=="cb")fail(w+" call-back state");}
    if(await pg.evaluate(id=>S.cen.find(c=>c.id===id).st,dId)!=="nc")fail(w+" three visits did not close the address");
    await pg.click('[data-act="dooradd"]');await pg.click('[data-act="doorcancel"]');if(await pg.evaluate(()=>S.cen.some(c=>c.added)))fail(w+" cancelled added address was kept");
    await pg.click('[data-tab="map"]');await pg.$eval("#map circle.md.b",e=>e.dispatchEvent(new MouseEvent("click",{bubbles:true})));if(!await pg.$('#app .card [data-act="door"]'))fail(w+" census map card has no Open button");await check("en1/map/selected");
    await pg.selectOption("#role","co1");await pg.click('[data-tab="census"]');await check("co1/census");await pg.click('[data-tab="map"]');await pg.click('[data-act="mapcg"][data-v="cen"]');if(await pg.$$eval("#map circle.md",a=>a.length)<100)fail(w+" census layer for the coordinator");await check("co1/map/census");
    // information buttons open and close
    await pg.selectOption("#role","adm");await pg.click('[data-tab="reports"]');const ni=await pg.$$eval("[data-info]",a=>a.length);if(ni<2)fail(w+" info buttons missing: "+ni);await pg.click("[data-info]");if(await pg.$eval(".infotxt",e=>e.hidden))fail(w+" info did not open");await check("info/open");await pg.click("[data-info]");if(!await pg.$eval(".infotxt",e=>e.hidden))fail(w+" info did not close");
    // flow 1: the PA completes a checklist and routes to a CHW episode
    await pg.selectOption("#role","pa1");await pg.click('[data-tab="newref"]');await pg.click('[data-act="saveck"]');await check("ck/empty-tried");
    const before=await pg.evaluate(()=>[S.ep.length,S.b.length,S.ck.length]);
    await pg.selectOption('[data-sel="pid"]',"new");await pg.fill('[data-n="nw.name"]',"Test Person");await pg.fill('[data-n="nw.mrn"]',"HR000001");await pg.fill('[data-n="nw.dob"]',"1948-03-02");
    await pg.click('[data-set="vt"][data-v="E/M"]');await pg.click('[data-set="cov.partB"][data-v="y"]');await pg.click('[data-set="cov.notElse"][data-v="y"]');await pg.click('[data-set="cov.path"][data-v="dual"]');
    await pg.click('[data-tog="cond"][data-v="A"]');await pg.click('[data-tog="cond"][data-v="D"]');
    for(const k of await pg.$$eval('[data-set^="core."][data-v="n"]',a=>a.map(x=>x.dataset.set)))await pg.click('[data-set="'+k+'"][data-v="n"]');
    for(const k of await pg.$$eval('[data-set^="blk."][data-v="n"]',a=>a.map(x=>x.dataset.set)))await pg.click('[data-set="'+k+'"][data-v="n"]');
    await check("ck/filled");
    for(const k of await pg.$$eval('[data-tog^="links."][data-v="A"]',a=>a.map(x=>x.dataset.tog)))await pg.click('[data-tog="'+k+'"][data-v="A"]');
    await pg.check('[data-c="obs.o_see"]');await pg.click('[data-tog="links.o_see"][data-v="D"]');await pg.check('[data-c="trig.1"]');
    await pg.click('[data-set="route"][data-v="chw"]');for(let i=0;i<5;i++)await pg.check('[data-c="sign.'+i+'"]');await check("ck/ready");
    await pg.click('[data-act="saveck"]');const after=await pg.evaluate(()=>[S.ep.length,S.b.length,S.ck.length,document.querySelector("h1").textContent,S.ep[S.ep.length-1].chw,S.b.filter(b=>b.ep===S.ep[S.ep.length-1].id).map(b=>b.key+":"+b.links.join("")).join(" ")]);
    if(after[0]!==before[0]+1||after[2]!==before[2]+1||after[3]!=="Test Person")fail(w+" checklist save "+JSON.stringify([before,after]));else if(w===390)console.log("checklist ->",after.slice(4).join(" | "));await check("ck/saved-person");
    // flow 2: the CHW records a home visit for that patient
    const chw=after[4];await pg.selectOption("#role",chw);await pg.click('[data-tab="today"]');const first=await pg.evaluate(()=>[...document.querySelectorAll("#app .task h2")].map(x=>x.textContent).findIndex(t=>t.startsWith("Test Person")));if(first<0)fail(w+" new referral not on the CHW due list");
    await pg.click('[data-tab="mine"]');await pg.click('tr:has-text("Test Person") [data-act="work"]');await pg.click('[data-act="savework"]');await check("work/empty-tried");
    await pg.click('[data-set="kind"][data-v="Home visit"]');const mins=await pg.$$('[data-n^="min."]');await mins[0].fill("40");await mins[1].fill("25");await pg.fill('[data-n="travel"]',"35");await pg.fill('[data-n="other"]',"10");
    await pg.selectOption('[data-sel="newKey"]',"cost");await pg.click('[data-tog="newLink"][data-v="A"]');await pg.fill('[data-n="newMin"]',"15");await pg.fill('[data-n="s"]',"168");await pg.fill('[data-n="di"]',"94");
    await pg.click('[data-tog="items"][data-v="Blood pressure cuff"]');await pg.click('[data-tog="apps"][data-v="SNAP"]');await pg.click('[data-set="safety"][data-v="n"]');await check("work/filled");
    const tot=await pg.textContent("#tot");if(!/65 countable.*15 waiting.*10 not tied.*35 travel/.test(tot))fail(w+" live total: "+tot);
    await pg.click('[data-act="savework"]');const st=await pg.evaluate(()=>{const p=S.p.find(x=>x.name==="Test Person"),o=monthBill(TODAY.slice(0,7)).find(o=>o.p.id===p.id);return[o.count,o.pend,o.other,o.travel,o.g19,o.g22,+o.amt.toFixed(2)]});
    if(JSON.stringify(st)!=="[65,15,10,35,1,0,86.17]")fail(w+" billing after visit "+JSON.stringify(st));await check("work/saved-person");
    // flow 3: the PA adds the new barrier to the plan, so 80 minutes count: still G0019 only; then 10 more minutes makes 90 = one G0022
    await pg.selectOption("#role","pa1");await pg.click('.task:has-text("Test Person") [data-act="review"][data-v="approved"]');
    const st2=await pg.evaluate(()=>{const p=S.p.find(x=>x.name==="Test Person"),o=monthBill(TODAY.slice(0,7)).find(o=>o.p.id===p.id);return[o.count,o.pend,o.g19,o.g22]});if(JSON.stringify(st2)!=="[80,0,1,0]")fail(w+" after review "+JSON.stringify(st2));
    await pg.selectOption("#role",chw);await pg.click('[data-tab="mine"]');await pg.click('tr:has-text("Test Person") [data-act="work"]');await pg.click('[data-set="kind"][data-v="Call or paperwork for the patient"]');await (await pg.$$('[data-n^="min."]'))[0].fill("10");await pg.click('[data-set="appst.'+await pg.evaluate(()=>S.app[S.app.length-1].id)+'"][data-v="submitted"]');await pg.click('[data-act="savework"]');
    const st3=await pg.evaluate(()=>{const p=S.p.find(x=>x.name==="Test Person"),o=monthBill(TODAY.slice(0,7)).find(o=>o.p.id===p.id);return[o.count,o.g19,o.g22,+o.amt.toFixed(2),S.app[S.app.length-1].status]});if(JSON.stringify(st3)!=='[90,1,1,117.9,"submitted"]')fail(w+" after call "+JSON.stringify(st3));
    // flow 4: time not tied to a patient, then handoff
    await pg.click('[data-tab="time"]');await pg.click('[data-act="addtime"]');await check("time/tried");await pg.click('[data-set="kind"][data-v="Training"]');await pg.fill('[data-n="min"]',"120");await pg.click('[data-act="addtime"]');await check("time/added");
    await pg.click('[data-tab="mine"]');await pg.click('tr:has-text("Test Person") [data-pid]');await pg.click('[data-act="handoff"]');await pg.click('[data-act="savehandoff"]');await check("handoff/tried");await pg.click('[data-set="reason"][data-v="Episode completed"]');await check("handoff/filled");await pg.click('[data-act="savehandoff"]');
    if(!await pg.evaluate(()=>{const p=S.p.find(x=>x.name==="Test Person");return !!lastEp(p.id).end}))fail(w+" handoff did not close");await check("handoff/saved");
    // flow 5: flags, safety, CSV, settings
    await pg.selectOption("#role","pa1");const ack=await pg.$('[data-act="ack"]');if(ack){await ack.click();await check("todo/ack");}
    const fd=await pg.$('[data-act="flagdone"]');if(fd){await fd.click();await check("todo/flag-noaction");const id=await pg.evaluate(()=>document.querySelector('[data-act="flagdone"]').dataset.id);await pg.selectOption("#fa_"+id,"Called the patient");await pg.click('[data-act="flagdone"][data-id="'+id+'"]');}
    await pg.click('[data-tab="billing"]');const [dl]=await Promise.all([pg.waitForEvent("download"),pg.click('[data-act="csv"]')]);{const p=await dl.path(),t=require("fs").readFileSync(p,"utf8");if(w===390)console.log("csv lines:",t.split("\r\n").length);if(!/"Payer"/.test(t)||!/"Medicaid"/.test(t)||!/"98960 units by date"/.test(t))fail(w+" billing export lacks the Medicaid columns or rows");}
    await pg.selectOption("#ym",await pg.evaluate(()=>months()[3]));await check("billing/older");
    await pg.click('[data-tab="patients"]');for(const v of ["ep","vol","cl","no","all"]){await pg.selectOption("#pf",v);await check("patients/"+v);}await pg.fill("#q","mart");await check("patients/search");
    await pg.selectOption("#role","adm");await pg.click('[data-tab="settings"]');await pg.fill('[data-cfg="rate.g19"]',"80");await pg.click('[data-tab="billing"]');await check("adm/billing-after-setting");
    // flow 6: a volunteer records a visit; the coordinator and the clinic act on what is passed up
    await pg.selectOption("#role","v1");await pg.click('[data-tab="vmine"]');const nv=await pg.evaluate(()=>[S.v.length,S.flag.length]);const vpid=await pg.evaluate(()=>myElders("v1").find(p=>!openEp(p.id)).id);
    await pg.click('#app [data-act="visit"][data-id="'+vpid+'"]');await pg.click('[data-act="savevisit"]');await check("visit/empty-tried");
    await pg.click('[data-set="bpTaken"][data-v="y"]');await pg.fill('[data-n="s"]',"186");await pg.fill('[data-n="di"]',"98");if(!/call the coordinator now/.test(await pg.textContent("#vbpn")))fail(w+" volunteer bp note");
    for(const k of ["ev.fall","ev.meds","ev.safety"])await pg.click('[data-set="'+k+'"][data-v="n"]');
    for(const k of await pg.$$eval('[data-set^="on."][data-v="y"]',a=>a.filter(x=>!x.classList.contains("on")).map(x=>x.dataset.set)))await pg.click('[data-set="'+k+'"][data-v="y"]');
    const hasHome=await pg.$('[data-sel="extra"] option[value="home"]');if(hasHome)await pg.selectOption('[data-sel="extra"]',"home");
    for(let n=0;n<8;n++){const todo=await pg.$$eval('#app .seg',a=>a.filter(s=>{const b=s.querySelector("[data-set^='a.']");return b&&!s.querySelector(".on")}).map(s=>s.querySelector("[data-set^='a.']").dataset.set));if(!todo.length)break;
      for(const k of todo){const el=await pg.$('[data-set="'+k+'"]');if(el)await pg.click('[data-set="'+k+'"][data-v="'+(k==="a.home.4"||k==="a.vax.0"?"n":k.startsWith("a.mood")||k.startsWith("a.food")?(k.startsWith("a.mood")?"0":"n"):"y")+'"]');}}
    await pg.click('[data-tog="items"][data-v="Night lights or non-slip strips"]');await check("visit/filled");await pg.click('[data-act="savevisit"]');
    const av=await pg.evaluate(()=>{const v=S.v[S.v.length-1];return[S.v.length,S.flag.filter(f=>f.v===v.id).map(f=>f.type+(f.urg?"!":"")+">"+f.to).join(" "),document.querySelector(".note").textContent.slice(0,200),v.p]});
    if(av[0]!==nv[0]+1||!/bp!>coord/.test(av[1]))fail(w+" visit save "+JSON.stringify(av));else if(w===390)console.log("visit ->",av[1],"|",av[2]);await check("visit/saved-elder");
    await pg.click('[data-act="back"]');await pg.click('[data-tab="vresults"]');await check("vol/results");
    await pg.selectOption("#role","co1");const cid=await pg.evaluate(p=>S.flag.find(f=>f.p===p&&f.type==="bp"&&f.status==="open"&&f.to==="coord").id,av[3]);
    await pg.click('[data-act="cflag"][data-id="'+cid+'"]');await check("coord/noaction");await pg.selectOption("#ca_"+cid,"Passed to the clinic");await pg.click('[data-act="cflag"][data-id="'+cid+'"]');
    if(await pg.evaluate(id=>S.flag.find(f=>f.id===id).to,cid)!=="clinic")fail(w+" flag not passed to clinic");
    const hid=await pg.evaluate(()=>{const f=S.flag.find(f=>f.type==="home"&&f.status==="open"&&f.to==="coord");return f&&f.id});
    if(hid){const all=await pg.$('[data-act="all"]');if(all)await all.click();const nj=await pg.evaluate(()=>S.job.length);await pg.selectOption("#ca_"+hid,"Put on the handyman work list");await pg.click('[data-act="cflag"][data-id="'+hid+'"]');if(await pg.evaluate(()=>S.job.length)!==nj+1)fail(w+" job not created");}
    await pg.click('[data-tab="jobs"]');const jo=await pg.evaluate(()=>S.job.filter(j=>j.status==="open").length);await pg.click('[data-act="jobdone"]');if(await pg.evaluate(()=>S.job.filter(j=>j.status==="open").length)!==jo-1)fail(w+" job not done");await check("coord/jobs");
    await pg.click('[data-tab="groups"]');await pg.click('[data-act="savemt"]');await check("coord/mt-tried");await pg.click('[data-set="cg"][data-v="2"]');await pg.selectOption('[data-sel="module"]',"Nutrition");await pg.click('[data-tog="att"]');await pg.click('[data-set="restock"][data-v="y"]');await check("coord/mt-filled");
    const nm=await pg.evaluate(()=>S.mt.length);await pg.click('[data-act="savemt"]');if(await pg.evaluate(()=>S.mt.length)!==nm+1)fail(w+" meeting not saved");await check("coord/mt-saved");
    await pg.selectOption("#role","pa1");if(!await pg.$('[data-act="flagdone"][data-id="'+cid+'"]')){const all=await pg.$('[data-act="all"]');if(all)await all.click();}
    if(!await pg.$('[data-act="flagdone"][data-id="'+cid+'"]'))fail(w+" passed flag not on the clinic list");const vx=await pg.$('[data-act="vaxdone"]');if(vx){const n=await pg.evaluate(()=>S.flag.filter(f=>f.type==="vax"&&f.status==="open").length);await vx.click();if(await pg.evaluate(()=>S.flag.filter(f=>f.type==="vax"&&f.status==="open").length)!==n-1)fail(w+" vax not closed");}await check("clinic/after-vol");
    // flow 7: the diabetes risk test, scored by the app and flagged for the clinic
    await pg.selectOption("#role","v13");await pg.click('[data-tab="vmine"]');const dp=await pg.evaluate(()=>myElders("v13").find(p=>!openEp(p.id)&&p.sex==="F").id);
    await pg.click('#app [data-act="visit"][data-id="'+dp+'"]');if(!await pg.$('[data-set="a.dm.0"]')){await pg.selectOption('[data-sel="extra"]',"dm");}else await pg.click('[data-set="on.dm"][data-v="y"]').catch(()=>{});
    await pg.click('[data-set="a.dm.0"][data-v="n"]');for(const [i,v] of [[1,"n"],[2,"y"],[3,"n"],[4,"y"]])await pg.click('[data-set="a.dm.'+i+'"][data-v="'+v+'"]');await pg.selectOption('[data-sel="a.dm.5"]',"64");await pg.fill('[data-n="a.dm.6"]',"180");
    const dn=await pg.textContent("#dmn");const exp=await pg.evaluate(id=>(IX.p[id].age>=60?3:IX.p[id].age>=50?2:1)+1+2,dp);if(!dn.includes("Score "+exp+" of 10"))fail(w+" diabetes score: "+dn+" expected "+exp);await check("visit/dm");
    await pg.click('[data-set="bpTaken"][data-v="n"]');for(const k of ["ev.fall","ev.meds","ev.safety"])await pg.click('[data-set="'+k+'"][data-v="n"]');
    for(const k of await pg.$$eval('[data-set^="on."][data-v="n"]',a=>a.filter(x=>!x.classList.contains("on")&&!x.closest(".card").querySelector('[data-set="'+x.dataset.set+'"].on')).map(x=>x.dataset.set)))if(k!=="on.dm")await pg.click('[data-set="'+k+'"][data-v="n"]');
    await pg.click('[data-act="savevisit"]');const dmf=await pg.evaluate(id=>S.flag.filter(f=>f.p===id&&f.type==="dm"&&f.status==="open").map(f=>f.to+" "+f.detail),dp);if(!dmf.length||!/^clinic Score/.test(dmf[0]))fail(w+" diabetes flag "+JSON.stringify(dmf));
    await pg.selectOption("#role","pa1");const dfid=await pg.evaluate(id=>S.flag.find(f=>f.p===id&&f.type==="dm"&&f.status==="open").id,dp);if(!await pg.$('[data-act="dmdone"][data-id="'+dfid+'"]')){const all=await pg.$('[data-act="all"]');if(all)await all.click();}
    await pg.selectOption("#dm_"+dfid,"A1c test offered");await pg.click('[data-act="dmdone"][data-id="'+dfid+'"]');if(await pg.evaluate(id=>S.flag.find(f=>f.id===id).status,dfid)!=="done")fail(w+" diabetes flag not closed");await check("clinic/dm-done");
    // flow 8: during an episode, a high reading goes to the health worker, copied to the coordinator (recommendation A)
    const ep=await pg.evaluate(()=>{const e=S.ep.find(e=>!e.end&&IX.p[e.p].vol&&["v1","v13","v25"].includes(IX.p[e.p].vol));return e&&[e.p,IX.p[e.p].vol,e.chw];});
    if(!ep)fail(w+" no episode patient for a listed volunteer");else{await pg.selectOption("#role",ep[1]);await pg.evaluate(id=>{UI.pid=id;startVisit(id);render();},ep[0]);
      await pg.click('[data-set="bpTaken"][data-v="y"]');await pg.fill('[data-n="s"]',"188");await pg.fill('[data-n="di"]',"96");if(!/health worker visiting this person, now/.test(await pg.textContent("#vbpn")))fail(w+" episode bp note: "+await pg.textContent("#vbpn"));
      for(const k of ["ev.fall","ev.meds","ev.safety"])await pg.click('[data-set="'+k+'"][data-v="n"]');for(const k of await pg.$$eval('[data-set^="on."][data-v="n"]',a=>a.map(x=>x.dataset.set)))await pg.click('[data-set="'+k+'"][data-v="n"]');
      await pg.click('[data-act="savevisit"]');const hf=await pg.evaluate(id=>{const f=S.flag.filter(f=>f.p===id&&f.type==="bp"&&f.status==="open").pop();return f&&[f.to,f.chw,f.urg,document.querySelector(".note").innerText];},ep[0]);
      if(!hf||hf[0]!=="chw"||hf[1]!==ep[2]||!hf[2]||!/HEALTH WORKER VISITING THIS PERSON/.test(hf[3]))fail(w+" episode flag "+JSON.stringify(hf));
      await pg.selectOption("#role","co1");if(!await pg.$('text=With a health worker: copies for you'))fail(w+" coordinator copy missing");await check("coord/copies");
      await pg.selectOption("#role",ep[2]);await pg.click('[data-tab="today"]');if(!await pg.$('#app .task:has-text("flagged by the volunteer visitor")'))fail(w+" health worker due list lacks the flag");
      await pg.evaluate(id=>{UI.pid=id;UI.mode="person";render();},ep[0]);const hid2=await pg.evaluate(id=>S.flag.filter(f=>f.p===id&&f.to==="chw"&&f.status==="open").pop().id,ep[0]);await check("chw/flag");
      await pg.selectOption("#hf_"+hid2,{index:1});await pg.click('[data-act="hflag"][data-id="'+hid2+'"]');if(await pg.evaluate(id=>S.flag.find(f=>f.id===id).status,hid2)!=="done")fail(w+" health worker could not close the flag");}
    // flow 9: paper forms print from the same questions; the coordinator enters one
    await pg.selectOption("#role","v25");await pg.click('[data-tab="forms"]');await check("vol/forms");for(const f of await pg.$$eval('[data-act="form"]',a=>a.map(x=>x.dataset.id))){await pg.click('[data-act="form"][data-id="'+f+'"]');await check("form/"+f);
      const ok=await pg.evaluate(k=>{const t=document.querySelector(".sheet").innerText;return k==="visit"?/Blood pressure/.test(t):CHK[k].items.slice(0,4).every(x=>t.includes(x.replace(/\s+/g," ").slice(0,30)));},f);if(!ok)fail(w+" form "+f+" lacks its questions");await pg.click('[data-act="back"]');}
    await pg.selectOption("#role","co1");const pp=await pg.evaluate(()=>S.p.find(p=>p.vol==="v25"&&!openEp(p.id)).id);await pg.evaluate(id=>{UI.pid=id;UI.mode="elder";render();},pp);await pg.click('[data-act="paper"]');
    await pg.fill('[data-n="d"]',await pg.evaluate(()=>addD(TODAY,-3)));await pg.click('[data-set="bpTaken"][data-v="y"]');await pg.fill('[data-n="s"]',"190");await pg.fill('[data-n="di"]',"100");for(const k of ["ev.fall","ev.meds","ev.safety"])await pg.click('[data-set="'+k+'"][data-v="n"]');
    for(const k of await pg.$$eval('[data-set^="on."][data-v="n"]',a=>a.map(x=>x.dataset.set)))await pg.click('[data-set="'+k+'"][data-v="n"]');await check("paper/filled");await pg.click('[data-act="savevisit"]');
    const pv=await pg.evaluate(id=>{const v=S.v.filter(v=>v.p===id&&v.paper).pop();return v&&[v.vol,v.by,v.d===addD(TODAY,-3),S.flag.some(f=>f.v===v.id&&f.type==="bp"&&f.urg),document.querySelector(".note").innerText];},pp);
    if(!pv||pv[0]!=="v25"||pv[1]!=="co1"||!pv[2]||!pv[3]||!/URGENT/.test(pv[4]))fail(w+" paper entry "+JSON.stringify(pv));await check("paper/saved");
    // flow 10: community settings
    await pg.selectOption("#role","adm");await pg.click('[data-tab="settings"]');await check("adm/settings");await pg.fill('[data-cfg="comm.1.census"]',"65");if(await pg.evaluate(()=>CEN.minAge)!==65)fail(w+" census age setting");await pg.fill('[data-cfg="comm.1.census"]',"60");
    await pg.fill('[data-cfg="comm.0.heat.0"]',"11");await pg.fill('[data-cfg="comm.0.heat.1"]',"2");if(await pg.evaluate(()=>{const p=S.p.find(p=>p.cg===1);const d=TODAY.slice(0,4)+"-01-15";return dueChecks(p.id,d).includes("heat")||!!lastDone(p.id,"heat",d);})!==true)fail(w+" heating window across the new year");
    await pg.selectOption('[data-cfgsel="comm.2.host"]',"senior");if(await pg.evaluate(()=>CFG.comm[2].host)!=="senior")fail(w+" host setting");
    // flow 11: Spanish. The user's language changes the screens; questions read aloud follow the elder's language; answers are saved as codes.
    await pg.selectOption("#role","co1");await pg.click("#lang");if(await pg.textContent("#nav")!==await pg.evaluate(()=>[...document.querySelectorAll("#nav button")].map(b=>b.textContent).join("")))fail(w+" nav");
    if(!/Alertas/.test(await pg.textContent("#nav")))fail(w+" Spanish tabs: "+await pg.textContent("#nav"));if((await pg.$$("#app .draft")).length!==1)fail(w+" the review notice should appear once");await check("es/coord");
    await pg.click('[data-tab="forms"]');await pg.click('[data-act="form"][data-id="mood"]');await pg.click('[data-act="flang"][data-v="both"]');const fm=await pg.textContent(".sheet");
    if(!fm.includes("Durante las últimas 2 semanas, ¿qué tan seguido ha tenido molestias debido a los siguientes problemas?")||!fm.includes("Over the last 2 weeks")||!fm.includes("Poco interés o placer en hacer cosas"))fail(w+" bilingual PHQ-2 form");await check("es/form-both");await pg.click('[data-act="back"]');
    await pg.click("#lang");if(!/Flags/.test(await pg.textContent("#nav")))fail(w+" back to English");
    await pg.selectOption("#role","v1");const sp=await pg.evaluate(()=>{const p=myElders("v1").find(p=>!openEp(p.id));for(const x of S.p)if(x.hh===p.hh)x.lang="es";return p.id;});await pg.evaluate(id=>{startVisit(id);UI.F.on.food="y";render();},sp);
    const say=await pg.evaluate(()=>{const l=[...document.querySelectorAll("label [data-say]")].find(x=>/Within the past/.test(x.dataset.say));return l&&[l.childNodes[0].textContent,l.querySelector(".saytr")&&l.querySelector(".saytr").textContent];});
    if(!say||!/^1\. Estábamos preocupados/.test(say[0])||!/^1\. Within the past/.test(say[1]))fail(w+" question in the elder's language: "+JSON.stringify(say));await check("es/visit-elder");
    await pg.click('[data-set="a.food.0"][data-v="o"]');await pg.click('[data-set="a.food.1"][data-v="n"]');await pg.click('[data-set="bpTaken"][data-v="n"]');for(const k of ["ev.fall","ev.meds","ev.safety"])await pg.click('[data-set="'+k+'"][data-v="n"]');
    for(const k of await pg.$$eval('[data-set^="on."][data-v="n"]',a=>a.map(x=>x.dataset.set)))if(k!=="on.food")await pg.click('[data-set="'+k+'"][data-v="n"]');await pg.click('[data-act="savevisit"]');
    const fv=await pg.evaluate(id=>{const v=S.v.filter(v=>v.p===id).pop();return[v.checks.food&&v.checks.food[0],S.flag.some(f=>f.v===v.id&&f.type==="food")];},sp);if(fv[0]!=="o"||!fv[1])fail(w+" answer saved as a code and flagged "+JSON.stringify(fv));
    // flow 12: New Mexico Medicaid. A patient without Medicare but with full-benefit Medicaid passes the coverage check; units are capped at 16 in any 30 days.
    await pg.selectOption("#role","pa1");await pg.click('[data-tab="newref"]');const mp=await pg.evaluate(()=>{const p=S.p.find(p=>p.age<65&&!openEp(p.id));return p.id;});await pg.selectOption('[data-sel="pid"]',mp);
    await pg.click('[data-set="vt"][data-v="E/M"]');await pg.click('[data-set="cov.partB"][data-v="n"]');if(await pg.$('[data-set="cov.path"]'))fail(w+" cost-sharing asked without Medicare");
    await pg.click('[data-set="cov.mcaid"][data-v="n"]');await pg.click('[data-set="cov.notElse"][data-v="y"]');if(!await pg.$("text=would not be billable to Medicare or Medicaid"))fail(w+" no stop without Medicaid");
    await pg.click('[data-set="cov.mcaid"][data-v="y"]');if(!await pg.$("text=Billable to New Mexico Medicaid"))fail(w+" Medicaid not recognized");await check("ck/medicaid");
    const cap=await pg.evaluate(()=>{const e=S.ep.find(e=>!e.end&&payer(IX.ck[e.ck].cov)==="mcaid");if(!e)return"no open Medicaid episode";const r0=S.t.find(r=>r.p===e.p&&rowState(r)==="count");if(!r0)return"no countable time";
      const d0=TODAY>addD(e.start,20)?addD(TODAY,-14):e.start;for(let i=0;i<12;i++)S.t.push({...r0,id:"tt"+i,d:addD(d0,i),min:60});for(const k in MCU)delete MCU[k];
      const D=mcaidDays(e.p),days=Object.keys(D).sort();let worst=0;for(const d of days){const s=days.filter(x=>x<=d&&diff(d,x)<30).reduce((a,x)=>a+D[x].u,0);worst=Math.max(worst,s);}
      const held=days.reduce((a,d)=>a+D[d].raw-D[d].u,0);S.t=S.t.filter(r=>!String(r.id).startsWith("tt"));for(const k in MCU)delete MCU[k];return worst===16&&held>0?"ok":"worst "+worst+", held "+held;});
    if(cap!=="ok")fail(w+" Medicaid 30-day cap: "+cap);
    await pg.click('[data-tab="billing"]');if(!/Medicaid units/.test(await pg.textContent("#app")))fail(w+" billing screen lacks Medicaid");await check("billing/medicaid");
    if(w===820)await pg.screenshot({path:"/tmp/s820.png"});if(process.env.COLLECT){await pg.evaluate(()=>{const seen=new Set(),walk=v=>{if(v==null||seen.has(v))return;if(typeof v==="string"){if(/[A-Za-z]{2}/.test(v)&&!/^[a-z0-9_.\-]+$/.test(v)&&!/[<>]/.test(v))window.__COLLECTADD(v);return;}if(typeof v==="object"){seen.add(v);for(const x of Object.values(v))walk(x);}};
  for(const n of ["COND","QS","OBS","TRIG","BAR","CORE","BLOCK","ROUTE","PATHS","SIGN","VT","KINDS","NONPT","ITEMS","APPS","ENDS","FLAGS","HOSTT","CHK","FLAGTXT","CHWACT","VMSG","DMACT","CACT","VITEMS","MODULES","TABS","ROLE","INFO","COVCHIP","ROUTECHIP","COUT","CST","LANGN"]){try{walk(eval(n));}catch(e){}}try{walk(CCLIN());}catch(e){}});}
    if(process.env.COLLECT)require("fs").appendFileSync(process.env.COLLECT,(await pg.evaluate(()=>[...window.__COLLECT].join("\n")))+"\n");
    await pg.close();}
  // the North Carolina register shares the web address, so the offline worker must leave its stored copies alone
  const sw=require("fs").readFileSync(path.resolve(__dirname,"../sw.js"),"utf8");if(!/k\.startsWith\(PREFIX\)/.test(sw)||!/PREFIX = "silver-register-nm-"/.test(sw))fail("sw.js could delete another app's stored copies");
  await b.close();console.log(bad?bad+" problems":"all checks passed");process.exit(bad?1:0);})();
