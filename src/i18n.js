/* ---------- languages: English and Spanish ---------- */
/* The screens are written in English. After each screen is drawn, every piece of text is looked up in a list of Spanish
   translations (src/es.js), keyed by the English text. Names, numbers and dates are taken out before the lookup and put back
   after it, so "Visit saved for María Romero." is found under "Visit saved for {0}." Answers are saved as codes, never as words,
   so a visit recorded in Spanish counts the same as one in English.
   Each user chooses a language. Questions read aloud to an elder are shown in the elder's preferred language, with the
   user's language underneath when the two differ. A later language needs only another list like ES. */
const LANGS={en:"English",es:"Español"},LANGN={en:"English",es:"Spanish"};
const userLang=()=>(me()&&me().lang)||"en";
const MONES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
let TRN=null,TRNsize=0;const TRC={es:new Map()};
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* The names the app knows, longest first, so that they are kept as they are. Rebuilt when new people are added. */
function trNames(){const n=S.p.length+S.w.length+(S.cen?S.cen.reduce((a,c)=>a+1+(c.people||[]).length,0):0)+(S.kh?S.kh.length:0);if(TRN&&n===TRNsize)return TRN;TRNsize=n;
  const set=new Set();for(const p of S.p)set.add(p.name);for(const w of S.w)set.add(w.name);for(const x of PLACES)set.add(x.n);
  for(const m of CFG.comm){set.add(m.n);set.add(m.hostN);}set.add(CEN.area);set.add(CFG.practice);
  if(S.cen)for(const c of S.cen){if(c.addr)set.add(c.addr);for(const r of c.people||[])if(r.name)set.add(r.name);}
  if(S.kh)for(const h of S.kh){set.add(h.addr);set.add(h.no);for(const r of h.people)set.add(r.name);}
  const a=[...set].filter(x=>x&&x.length>2).sort((x,y)=>y.length-x.length).map(reEsc);
  TRN=new RegExp("(?:"+a.join("|")+")","g");TRC.es.clear();return TRN;}
const MONRE="(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)";
const DATERE=new RegExp(MONRE+" \\d{1,2}, \\d{4}","g"),MRNRE=/\b[A-Z]{2}\d{6}\b|\bML-\d{3}\b/g,NUMRE=/\d+(?:[-.,:\/]\d+)*/g,MONW=new RegExp("\\b"+MONRE+"\\b","g");
/* Takes names, dates and numbers out of a text and returns the lookup key and the parts taken out. */
function trKey(t){const vals=[];let k=t;const put=(re,kind)=>{k=k.replace(re,m=>{vals.push([kind,m]);return String.fromCharCode(0xE000+vals.length-1);});};
  put(DATERE,"d");put(trNames(),"x");put(MRNRE,"x");put(NUMRE,"n");put(MONW,"m");
  // number the parts in reading order
  const order=[];k=k.replace(/[\uE000-\uE0FF]/g,c=>{order.push(vals[c.charCodeAt(0)-0xE000]);return"{"+(order.length-1)+"}";});return{k,vals:order};}
const esDate=s=>{const m=s.match(/(\w{3}) (\d{1,2}), (\d{4})/);return m?(+m[2])+" "+MONES["JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1])/3]+" "+m[3]:s;};
function tr(t,lang){if(!t||lang==="en"||!/[A-Za-z]/.test(t))return t;const D=lang==="es"?ES:null;if(!D)return t;
  const C=TRC[lang];if(C.has(t))return C.get(t);
  const lead=t.match(/^\s*/)[0],tail=t.match(/\s*$/)[0],core=t.trim();let out=t;
  if(D[core]!=null)out=lead+D[core]+tail;
  else if(/\.$/.test(core)&&D[core.slice(0,-1)]!=null)out=lead+D[core.slice(0,-1)]+"."+tail;
  else{const{k,vals}=trKey(core);const s=/^[\s{}\d.,:;·()\-–\/]*$/.test(k)?k:D[k]!=null?D[k]:/\.$/.test(k)&&D[k.slice(0,-1)]!=null?D[k.slice(0,-1)]+".":null;
    if(s!=null)out=lead+s.replace(/\{(\d+)\}/g,(z,i)=>{const v=vals[+i];if(!v)return"";return v[0]==="d"?esDate(v[1]):v[0]==="m"?MONES["JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(v[1])/3]:v[0]==="n"&&lang==="es"&&/^\d+\.\d+$/.test(v[1])?v[1].replace(".",","):v[1];})+tail;
    else{const sp=trSplit(core);   // sentences, or a list joined by the program: translate each part
      if(sp){const tp=sp.parts.map(x=>tr(x,lang));if(tp.some((x,i)=>x!==sp.parts[i]))out=lead+tp.join(sp.sep)+tail;else if(window.__MISS)window.__MISS.add(k);}
      else if(window.__MISS)window.__MISS.add(k);}}
  C.set(t,out);return out;}
/* How a text with no translation of its own is broken into parts: into sentences, then at " · " or "; ", then a label before
   a colon ("Answered No: ..."), then a list joined by commas. */
function trSplit(t){const se=t.split(/(?<=[.?!])\s+(?=[A-Z0-9¿¡])/);if(se.length>1)return{parts:se,sep:" "};
  for(const x of[" · ","; "])if(t.includes(x))return{parts:t.split(x),sep:x};
  const m=t.match(/^([^:]{2,40}): (.+)$/);if(m)return{parts:[m[1],m[2]],sep:": "};
  if(t.includes(", ")&&(t.length<90||t.split(", ").every(x=>x.length<=48&&!/[.?!]$/.test(x))))return{parts:t.split(", "),sep:", "}; /* a longer text only when it is a list of short names */ return null;}
/* Translates everything under el. data-lang on an element sets the language of what is inside it.
   data-say holds English text read aloud: it is shown in the element's language, with the user's language (or data-l2) beneath. */
function translateTree(el){if(!el)return;const ul=userLang();
  if(window.__COLLECT){collectTree(el);}
  for(const s of el.querySelectorAll("[data-say]")){const L1=s.closest("[data-lang]")?.dataset.lang||ul,L2=s.dataset.l2||ul,t=s.dataset.say;
    s.textContent=tr(t,L1);if(L2!==L1){const b=document.createElement("span");b.className="saytr";b.textContent=tr(t,L2);s.appendChild(b);}s.setAttribute("data-done","1");}
  if(ul==="en"&&!el.querySelector('[data-lang="es"]')&&el.closest?.('[data-lang="es"]')==null)return;
  const W=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest("svg,script,style,[data-say],.notr"))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
  const nodes=[];while(W.nextNode())nodes.push(W.currentNode);
  for(const n of nodes){const L=n.parentElement.closest("[data-lang]")?.dataset.lang||ul;if(L==="en")continue;const v=tr(n.nodeValue,L);if(v!==n.nodeValue)n.nodeValue=v;}
  for(const i of el.querySelectorAll("[placeholder],[aria-label],optgroup[label]")){const L=i.closest("[data-lang]")?.dataset.lang||ul;if(L==="en")continue;
    for(const a of["placeholder","aria-label","label"])if(i.hasAttribute(a)&&!(a==="label"&&i.tagName!=="OPTGROUP"))i.setAttribute(a,tr(i.getAttribute(a),L));}}
/* Used only to build the list of texts to translate: records every text on a screen as a lookup key. */
function collectTree(el){const W=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return!p||p.closest("svg,script,style,.notr")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
  const add=t=>{t=(t||"").trim();if(!t||!/[A-Za-z]{2}/.test(t))return;const sp=trSplit(t);if(sp&&sp.sep!==", "){sp.parts.forEach(add);return;}window.__COLLECT.add(trKey(t).k);};
  window.__COLLECTADD=add;
  while(W.nextNode()){const p=W.currentNode.parentElement;if(p.closest("[data-say]"))continue;add(W.currentNode.nodeValue);}
  for(const s of el.querySelectorAll("[data-say]"))add(s.dataset.say);
  for(const i of el.querySelectorAll("[placeholder],[aria-label],optgroup[label]"))add(i.getAttribute("placeholder")||i.getAttribute("aria-label")||i.getAttribute("label"));}
const SAYL={l:null};   // while a visit's questions are drawn: the elder's language
