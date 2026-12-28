'use strict';
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const path=require('node:url').pathToFileURL(require.resolve('../walk.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:850},hasTouch:width<500});
   p.setDefaultTimeout(3000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(path);
   const click=q=>p.locator(q).first().click();
   const png=await p.evaluate(()=>original.toDataURL().split(',')[1]);
   await p.setInputFiles('#file',{name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await p.waitForTimeout(120);await click('#picks button');await click('#frames button:nth-child(9)');
   assert.equal(await p.isDisabled('#export'),true);
   await click('#accept');
   assert.deepEqual(await p.evaluate(()=>[...frames.keys()].filter(i=>ctx($('sheet')).getImageData(i%4*W,(i>>2)*H,W,H).data.some(v=>v))),[8]);
   await click('#edit');assert.equal(await p.isDisabled('#export'),true);await click('#undo');await click('#accept');
   const save=p.waitForEvent('download');await click('#project');const savedPath=await (await save).path();
   await p.reload();await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:require('node:fs').readFileSync(savedPath)});
   await p.waitForSelector('#frames .ok');assert.equal(await p.evaluate(()=>frames[8].ok),true);
   const out=p.waitForEvent('download');await click('#export');
   const bytes=require('node:fs').readFileSync(await (await out).path());
   assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[264,336]);

   assert.deepEqual(errors,[]);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await p.close();
  }
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
