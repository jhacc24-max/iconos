import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import fs from "fs";
const [,,out,only=''] = process.argv; fs.mkdirSync(out,{recursive:true});
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args:[...chromium.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'], headless:true});
const pg = await b.newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto('http://localhost:8765/render.html'); await pg.waitForFunction('window.READY',{timeout:90000});
const ids = await pg.evaluate('MODEL_IDS'); const want = only? only.split(','):ids;
for (const i of want){ if(!ids.includes(i)){console.log('NO',i);continue}
  try{ const u=await pg.evaluate(`renderModel(${JSON.stringify(i)})`); fs.writeFileSync(`${out}/${i}.png`, Buffer.from(u.split(',')[1],'base64')); }catch(e){console.log('ERR',i,String(e).slice(0,200))}}
console.log('errs',errs.slice(0,5)); await b.close();
