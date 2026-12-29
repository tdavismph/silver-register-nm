/* ---------- map: the state outline, the interstates, and the three fictitious communities ---------- */
/* The communities are placed in broad regions only. They mark no real town, county or tribal land, so the map has no county lines,
   no towns, no local roads and no link to a maps app. House positions come from their own random series, so no other example figure changes. */
const MAPC={},MAPS={};for(const m of CFG.comm)for(const x of m.places){MAPC[x.n]=x.c;MAPS[x.n]=m.sp;}
const HH={};
const MK=Math.cos(34.2*Math.PI/180),mx=lon=>(lon-MAPD.bb[1])*MK*1000,my=lat=>(MAPD.bb[2]-lat)*1000,MW=mx(MAPD.bb[3]),MH=my(MAPD.bb[0]);
function inRing(lat,lon,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[0]>lat)!==(b[0]>lat)&&lon<(b[1]-a[1])*(lat-a[0])/(b[0]-a[0])+a[1])c=!c;}return c;}
function hhBuild(){const R=rng(7741),g=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return(u-3)/.707;},pk=a=>a[Math.floor(R()*a.length)];
  const KIND=["Adobe house","Stucco house","Single-wide mobile home","Double-wide mobile home","Frame house","Cinder-block house","Tan house with a covered porch"],ROOF=["pitched metal roof","flat roof","green metal roof","red metal roof"],
    MARK=["past the chapel","past the fire station","after the cattle guard","past the water tank","after the arroyo crossing","past the windmill","after the turquoise gate"],SIDE=["on the left","on the right","at the end of the road","up the rise on the left","down the dirt drive on the right"],
    EXTRA=["Dirt road; hard to pass after heavy rain.","Park by the gate and walk up.","Dogs in the yard; call ahead.","No house number shown; look for the blue mailbox.","Drive is hard to pass after snow.","Use the side door."];
  const ring=MAPD.c[0].r;
  for(const p of S.p){if(HH[p.hh]||!MAPC[p.place])continue;const c=MAPC[p.place],sp=MAPS[p.place];let lat,lon,n=0;
    do{lat=c[0]+g()*sp;lon=c[1]+g()*sp*1.2;n++;}while(!inRing(lat,lon,ring)&&n<40);
    HH[p.hh]={id:p.hh,lat:+lat.toFixed(5),lon:+lon.toFixed(5),place:p.place,comm:p.comm,where:pk(KIND)+" with a "+pk(ROOF)+", "+(Math.round(R()*18)/10+.2).toFixed(1)+" miles "+pk(MARK)+", "+pk(SIDE)+". "+pk(EXTRA)};}}
const hhOf=p=>HH[p.hh];
/* In the example the positions are invented, so they are not shown as coordinates or sent to a maps app. A real version would show both. */
const whereCard=p=>{const h=hhOf(p);return h?'<div class="card"><h3>Where this house is</h3><p class="notr">'+esc(h.where)+'</p><p class="small muted">'+esc(h.place)+", "+esc(h.comm)+'. Location recorded. In this example the position is invented, so the link to a maps app is turned off.</p></div>':"";};

/* which houses a role sees, and how each is colored. No role sees a health condition on the map. */
function mapItems(){const w=me(),ym=TODAY.slice(0,7),seen=p=>visitsOf(p.id).some(v=>v.d.slice(0,7)===ym);let ps,key;
  if(w.role==="vol"){ps=S.p.filter(p=>p.vol===w.id&&p.enr<=TODAY);key=p=>seen(p)?"a":"b";}
  else if(w.role==="chw"){ps=S.p.filter(p=>{const e=openEp(p.id);return e&&e.chw===w.id;});key=()=>"c";}
  else if(w.role==="enum"||UI.map.cg==="cen")return S.cen.filter(c=>c.addr).map(c=>{const l=cenLoc(c);return{c,ps:[],k:c.st==="todo"?"b":c.st==="cb"?"d":"a",h:{id:c.id,lat:l.lat,lon:l.lon,where:c.where,place:CEN.area,comm:COMM(CEN.cg).n}};});
  else{const cg=UI.map.cg;ps=S.p.filter(p=>p.enr<=TODAY&&(cg==="all"||String(cgOf(p))===cg));key=p=>openEp(p.id)?"c":"a";}
  const by={};for(const p of ps){const h=hhOf(p);if(!h)continue;const o=by[h.id]||(by[h.id]={h,ps:[],k:"a"});o.ps.push(p);const k=key(p);if(w.role==="vol"){if(k==="b")o.k="b";}else if(k==="c")o.k="c";}
  if(w.role==="vol")for(const o of Object.values(by))o.k=o.ps.every(seen)?"a":"b";
  return Object.values(by);}
function mapLegend(){const r=me().role,d=(k,t)=>'<span class="mlg"><i class="md '+k+'"></i>'+t+"</span>";
  return'<div class="mleg">'+(r==="enum"||UI.map.cg==="cen"?d("b","To do")+d("d","Call back")+d("a","Finished"):r==="vol"?d("a","Visited this month")+d("b","Not yet visited this month"):r==="chw"?d("c","My patients with an open episode"):d("a","Volunteer visits only")+d("c","Health worker episode open"))+"</div>";}
function mapFit(items){if(!items.length)return{x:0,y:0,w:MW};let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const o of items){const x=mx(o.h.lon),y=my(o.h.lat);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}
  const w=clamp(Math.max(c-a,(d-b)*MW/MH)*1.35,60,MW);return{x:(a+c)/2-w/2,y:(b+d)/2-w*MH/MW/2,w};}
function vMap(){const w=me();if(!UI.map||UI.map.who!==w.id)UI.map={who:w.id,cg:"all",sel:null,vb:null,msg:null};const M=UI.map,items=mapItems();if(!M.vb)M.vb=w.role==="vol"||w.role==="chw"||w.role==="enum"?mapFit(items):{x:0,y:0,w:MW};
  const path=(r,cl)=>'<path class="'+cl+'" d="M'+r.map(p=>mx(p[1]).toFixed(1)+" "+my(p[0]).toFixed(1)).join("L")+(cl==="mc"?"Z":"")+'"/>';
  let svg='<svg id="map" style="aspect-ratio:'+MW.toFixed(0)+"/"+MH.toFixed(0)+'" viewBox="'+[M.vb.x,M.vb.y,M.vb.w,M.vb.w*MH/MW].map(v=>v.toFixed(1)).join(" ")+'" role="img" aria-label="Map of New Mexico with the three fictitious example communities"><rect x="-20000" y="-20000" width="50000" height="50000" class="mbg"/>'
    +MAPD.c.map(c=>path(c.r,"mc")).join("")+MAPD.r.map(r=>path(r[2],"mr big")).join("")
    +'<text class="mcn" data-fs="15" x="'+(MW/2).toFixed(1)+'" y="'+(MH*.93).toFixed(1)+'">NEW MEXICO</text>'
    +CFG.comm.map(m=>'<text class="mtn" data-fs="12" data-dx="9" data-x="'+mx(m.c[1]).toFixed(1)+'" y="'+my(m.c[0]+m.sp*2.6).toFixed(1)+'">'+esc(m.n)+" (example)</text>").join("")
    +items.map(o=>'<circle class="md '+o.k+(M.sel===o.h.id?" sel":"")+'" data-r="'+(M.sel===o.h.id?8:5.5)+'" data-act="mapsel" data-id="'+o.h.id+'" cx="'+mx(o.h.lon).toFixed(1)+'" cy="'+my(o.h.lat).toFixed(1)+'"><title>'+esc(o.c?o.c.no+" "+o.c.addr:o.ps.map(p=>p.name).join(" and "))+"</title></circle>").join("")+"</svg>";
  let h="<h1>Map</h1>"+(M.msg?'<div class="note '+M.msg[1]+'">'+esc(M.msg[0])+"</div>":"");
  if(w.role==="coord"||w.role==="admin")h+='<div class="seg">'+[["all","All"],["1",CFG.comm[0].n],["2",CFG.comm[1].n],["3",CFG.comm[2].n],["cen","Census area"]].map(o=>'<button data-act="mapcg" data-v="'+o[0]+'" class="'+(M.cg===o[0]?"on":"")+'">'+o[1]+"</button>").join("")+"</div>";
  h+='<div class="card mapcard"><div class="mapbox">'+svg+'<div class="mapctl"><button data-act="mapz" data-v="in" aria-label="Zoom in">+</button><button data-act="mapz" data-v="out" aria-label="Zoom out">−</button><button data-act="mapz" data-v="fit" class="t">Fit</button><button data-act="mapz" data-v="all" class="t">State</button></div></div>'+mapLegend()
    +'<p class="small muted">'+items.length+" "+(items.length===1?"house":"houses")+" shown. Touch a dot to see who lives there. Drag to move the map; pinch or use + and − to zoom.</p></div>";
  const o=items.find(o=>o.h.id===M.sel);
  if(o&&o.c)h+='<div class="card"><p><b>'+o.c.no+"</b> · "+esc(o.c.addr)+" "+chip(...CST[o.c.st])+"</p>"+(o.c.where?"<p class=\"notr\">"+esc(o.c.where)+"</p>":"")+'<p class="small muted">'+(o.c.gps?"Location confirmed at the door, accurate to about "+Math.round(o.c.gps.acc)+" meters":"Location from the address list, not yet confirmed at the door")+'</p><div class="row">'+(w.role==="enum"&&["todo","cb"].includes(o.c.st)?'<button class="pri" data-act="door" data-id="'+o.c.id+'">Open</button>':"")+"</div></div>";
  else if(o)h+='<div class="card mapsel"><p><b>'+o.ps.map(pLink).join(" and ")+"</b></p><p class=\"notr\">"+esc(o.h.where)+'</p><p class="small muted">'+esc(o.h.place)+", "+esc(o.h.comm)+(w.role==="vol"?" · "+(o.k==="a"?"visited this month":"not yet visited this month"):w.role==="chw"?"":" · "+(o.k==="c"?"Health worker episode open":"volunteer visits only"))+"</p></div>";
  h+='<div class="note">The three communities, the census area and every house position are fictitious. Each community is placed in a broad region of the state and marks no real town, county or tribal land; positions can be moved in a later build. State outline: US Census Bureau. Interstate highways: Natural Earth.</div>';
  return h;}
function mapScale(){const s=$("#map");if(!s)return;const k=UI.map.vb.w/Math.max(s.clientWidth,1);
  s.querySelectorAll("[data-r]").forEach(e=>e.setAttribute("r",(e.dataset.r*k).toFixed(2)));
  s.querySelectorAll("[data-fs]").forEach(e=>{e.setAttribute("font-size",(e.dataset.fs*k).toFixed(2));if(e.dataset.dx)e.setAttribute("x",(+e.dataset.x+e.dataset.dx*k).toFixed(2));});
  s.querySelectorAll("[data-sq]").forEach(e=>{const q=e.dataset.sq*k;e.setAttribute("width",q.toFixed(2));e.setAttribute("height",q.toFixed(2));e.setAttribute("transform","translate("+(-q/2).toFixed(2)+" "+(-q/2).toFixed(2)+")");});
  s.style.setProperty("--k",k);s.classList.toggle("far",UI.map.vb.w>230);s.classList.toggle("mid",UI.map.vb.w>90);}
function mapSetVb(){const s=$("#map"),v=UI.map.vb;v.w=clamp(v.w,12,MW*1.4);s.setAttribute("viewBox",[v.x,v.y,v.w,v.w*MH/MW].map(n=>n.toFixed(1)).join(" "));mapScale();}
function mapZoom(f,px,py){const v=UI.map.vb,s=$("#map"),r=s.getBoundingClientRect(),fx=px==null?.5:(px-r.left)/r.width,fy=py==null?.5:(py-r.top)/r.height,nw=clamp(v.w*f,12,MW*1.4),h=v.w*MH/MW,nh=nw*MH/MW;
  v.x+=(v.w-nw)*fx;v.y+=(h-nh)*fy;v.w=nw;mapSetVb();}
function mapMount(){const s=$("#map");if(!s)return;mapScale();const P=new Map();let moved=0,dist=0;
  const pd=()=>{const a=[...P.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
  s.addEventListener("pointerdown",e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1)moved=0;if(P.size===2)dist=pd();});
  s.addEventListener("pointermove",e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(P.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){if(!s.hasPointerCapture(e.pointerId))s.setPointerCapture(e.pointerId);const k=UI.map.vb.w/s.clientWidth;UI.map.vb.x-=dx*k;UI.map.vb.y-=dy*k;mapSetVb();}}
    else if(P.size===2){moved=99;const d=pd(),a=[...P.values()];if(dist>0&&d>0)mapZoom(dist/d,(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2);dist=d;}});
  const up=e=>{P.delete(e.pointerId);};s.addEventListener("pointerup",up);s.addEventListener("pointercancel",up);
  s.addEventListener("click",e=>{if(moved>6){e.stopPropagation();e.preventDefault();}},true);
  s.addEventListener("wheel",e=>{e.preventDefault();mapZoom(e.deltaY>0?1.2:1/1.2,e.clientX,e.clientY);},{passive:false});}
XV.map=vMap;
Object.assign(XACT,{mapsel:d=>{UI.map.sel=UI.map.sel===d.id?null:d.id;UI.keep=true;render();},
  mapcg:d=>{UI.map.cg=d.v;UI.map.sel=null;UI.map.vb=d.v==="all"?{x:0,y:0,w:MW}:null;UI.keep=true;render();if(d.v!=="all"){UI.map.vb=mapFit(mapItems());mapSetVb();}},
  mapz:d=>{if(d.v==="in")mapZoom(1/1.5);else if(d.v==="out")mapZoom(1.5);else{UI.map.vb=d.v==="fit"?mapFit(mapItems()):{x:0,y:0,w:MW};mapSetVb();}}});

