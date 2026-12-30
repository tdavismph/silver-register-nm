// Compares the full example data of this build with an earlier build, so that a change of wording or of screens cannot alter a figure unnoticed.
// Usage: node test/same.js [earlier index.html]     (default: index.html of the last commit)
// ALLOW="p.con,v.pulse" names fields that the new build adds on purpose; they are left out of the comparison.
// A collection that exists only in the new build is listed as new, and is not a failure. Both builds are run on the same day, because the example data follows today's date.
const {chromium}=require(process.env.PW||"playwright"),path=require("path"),fs=require("fs"),cp=require("child_process");
(async()=>{const root=path.resolve(__dirname,".."),now=path.join(root,"index.html");let old=process.argv[2];
  if(!old){old=path.join(require("os").tmpdir(),"silver-nm-earlier.html");fs.writeFileSync(old,cp.execSync("git show HEAD:index.html",{cwd:root,maxBuffer:1<<28}));}
  const allow=(process.env.ALLOW||"").split(",").filter(Boolean),b=await chromium.launch();
  const read=async f=>{const pg=await b.newPage();await pg.goto("file://"+path.resolve(f));
    const r=await pg.evaluate(allow=>{const out={build:BUILD,today:TODAY,sets:{}};
      for(const k of Object.keys(S)){if(!Array.isArray(S[k]))continue;const drop=allow.filter(a=>a.startsWith(k+".")).map(a=>a.slice(k.length+1));
        out.sets[k]=S[k].map(x=>JSON.stringify(x,(key,v)=>key.startsWith("_")||drop.includes(key)?undefined:v));}
      return out;},allow);await pg.close();return r;};
  const A=await read(old),B=await read(now);await b.close();let bad=0;
  console.log("earlier build",A.build,"| this build",B.build,"| example date",B.today);
  for(const k of Object.keys(B.sets)){const a=A.sets[k],c=B.sets[k];if(!a){console.log("  new   ",k,c.length);continue;}
    let i=0;while(i<Math.min(a.length,c.length)&&a[i]===c[i])i++;
    if(a.length===c.length&&i===a.length)console.log("  same  ",k,c.length);
    else{bad++;console.log("  DIFFER",k,a.length,"->",c.length,"first difference at record",i);console.log("    earlier:",(a[i]||"").slice(0,300));console.log("    now:    ",(c[i]||"").slice(0,300));}}
  for(const k of Object.keys(A.sets))if(!B.sets[k]){bad++;console.log("  GONE  ",k);}
  console.log(bad?bad+" collections differ":"example data unchanged");process.exit(bad?1:0);})();
