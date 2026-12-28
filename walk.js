'use strict';
const $=id=>document.getElementById(id),W=66,H=84,dirs=['正面','右','背面','左'];
const canvas=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
const copy=c=>{const a=canvas();ctx(a).drawImage(c,0,0);return a};
const hex=rgb=>'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('');
const dist=(a,b)=>a.reduce((d,n,k)=>d+(n-b[k])**2,0);
let original,picks,frames,chosen=0,active=0,stroke=null;
const status=t=>$('status').textContent=t;
function extract(source){
  const w=source.width,h=source.height,g=ctx(source),img=g.getImageData(0,0,w,h),d=img.data;
  let left=w,right=-1,top=h,bottom=-1;
  for(let i=0;i<w*h;i++){
    const p=i*4,x=i%w,y=Math.floor(i/w);
    if(d[p+3]<80||($('paper').checked&&d[3]>79&&Math.abs(d[p]-d[0])+Math.abs(d[p+1]-d[1])+Math.abs(d[p+2]-d[2])<35)){d[p+3]=0;continue}
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
  }
  if(right<left)throw Error('人物を抽出できません。背景の指定を確認してください。');
  const crop=canvas(right-left+1,bottom-top+1);ctx(crop).putImageData(img,-left,-top);
  return {crop,bottom};
}
// Split the widest colour range at its population median.
function palette(colors,n){
  const boxes=[colors];
  while(boxes.length<n){
    let best=0,index=-1,axis=0;
    boxes.forEach((box,i)=>{
      for(let k=0;k<3;k++){
        const ch=box.map(c=>c[k]),score=(Math.max(...ch)-Math.min(...ch))*Math.sqrt(ch.length);
        if(score>best){best=score;axis=k;index=i}
      }
    });
    if(index===-1)break;
    const box=boxes[index].sort((a,b)=>a[axis]-b[axis]),b=box.splice(box.length>>1);
    boxes.push(b);
  }
  return boxes.map(box=>[0,1,2].map(k=>Math.round(box.reduce((a,c)=>a+c[k],0)/box.length)));
}
function shrink(crop,n,wide,outline){
  const c=canvas(),g=ctx(c),s=Math.min(60/(crop.width*wide),76/crop.height);
  const w=Math.max(1,Math.round(crop.width*wide*s)),h=Math.max(1,Math.round(crop.height*s)),y0=80-h;
  g.imageSmoothingQuality='high';g.drawImage(crop,Math.floor((W-w)/2),y0,w,h);
  const im=g.getImageData(0,0,W,H),d=im.data,colors=[];
  for(let p=0;p<d.length;p+=4)if(d[p+3]>=80)colors.push([d[p],d[p+1],d[p+2]]);
  if(!colors.length)throw Error('縮小後に表示できる画素がありません。');
  const pal=palette(colors,n),ink=pal.slice().sort((a,b)=>a.reduce((s,v)=>s+v)-b.reduce((s,v)=>s+v))[0];
  let foot=0;
  for(let p=0;p<d.length;p+=4){
    if(d[p+3]<80){d[p+3]=0;continue}
    foot=Math.floor(p/4/W);
    const rgb=[d[p],d[p+1],d[p+2]],near=pal.reduce((a,b)=>dist(rgb,b)<dist(rgb,a)?b:a);
    const border=[-4,4,-4*W,4*W].some(k=>d[p+k+3]<80);
    d.set(outline&&border?ink:near,p);d[p+3]=255;
  }
  g.putImageData(im,0,0);
  return {c,pal:[...new Set(pal.map(hex))],y0,foot};
}
function pose(pick,i){
  const {c,y0,foot}=pick,dir=i>>2,step=i%4,side=dir===1||dir===3;
  const out=canvas(),g=ctx(out),src=ctx(c).getImageData(0,0,W,H).data,dst=g.createImageData(W,H);
  const stride=[0,1,0,-1][step],hair=[];
  for(let y=y0;y<y0+(foot-y0)*.09;y++)for(let x=0;x<W;x++){
    const p=(y*W+x)*4;if(src[p+3])hair.push(src.slice(p,p+4));
  }
  const back=hair[Math.floor(hair.length/2)];
  for(let y=y0;y<=foot;y++)for(let x=0;x<W;x++){
    const p=(y*W+x)*4;if(!src[p+3])continue;
    const part=(y-y0)/Math.max(1,foot-y0),leg=Math.max(0,(part-.64)/.36);
    const lift=(x<W/2?1:-1)*stride;
    const dx=side?Math.round(33+(x-33)*.72+lift*leg*5+(part<.25?1:0)):x;
    const xx=dir===2||dir===3?W-1-dx:dx;
    const yy=y-Math.round(Math.max(0,lift)*leg*3+(1-leg)*Math.abs(stride));
    if(xx<0||xx>=W||yy<0||yy>=H)continue;
    const hide=dir===2&&part<.29&&back&&src[p-1]&&src[p+7];
    dst.data.set(hide?back:src.subarray(p,p+4),(yy*W+xx)*4);
  }
  g.putImageData(dst,0,0);return {c:out,ok:false};
}
function remake(src){
  const {crop,bottom}=extract(src),next=[shrink(crop,12,1,false),shrink(crop,16,1,true),shrink(crop,8,1.23,true)];
  original=src;picks=next;choose(1);
  status('切り抜き '+crop.width+' × '+crop.height+' px ／ 足元 y = '+bottom+' px。縮小案を選ぶと16コマを作り直します。');
}
function allowChange(){return !frames?.some(f=>f.ok||f.edited)||confirm('確定と手直しを破棄して作り直しますか？')}
function choose(i){chosen=i;frames=Array.from({length:16},(_,k)=>pose(picks[i],k));active=0;render()}
function render(){
  $('picks').replaceChildren(...picks.map((p,i)=>{
    const b=document.createElement('button');b.setAttribute('aria-pressed',i===chosen);b.append(p.c,['原比率','輪郭強調','幅広'][i]+'・'+p.pal.length+'色');
    b.onclick=()=>{if(i!==chosen&&allowChange())choose(i)};return b;
  }));
  $('swatches').replaceChildren('採用色',...picks[chosen].pal.map(color=>{
    const b=document.createElement('button');b.title=color;b.style.background=color;b.setAttribute('aria-label',color);
    b.onclick=()=>{$('ink').value=color;$('erase').checked=false};return b;
  }));
  $('frames').replaceChildren(...frames.map((f,i)=>{
    const b=document.createElement('button');b.append(f.c,dirs[i>>2]+(i%4+1)+(f.ok?' ✓':' 案'));
    b.className=f.ok?'ok':'';b.setAttribute('aria-pressed',i===active);b.onclick=()=>{active=i;render()};return b;
  }));
  const f=frames[active];$('current').textContent=dirs[active>>2]+' '+(active%4+1)+' ／ '+(f.ok?'確定':'候補');
  $('accept').textContent=f.ok?'確定を取り消す':'このコマを確定';$('undo').disabled=!f.prev;
  ctx($('edit')).clearRect(0,0,W,H);ctx($('edit')).drawImage(f.c,0,0);
  const sheet=ctx($('sheet'));sheet.clearRect(0,0,W*4,H*4);
  frames.forEach((v,k)=>{if(v.ok)sheet.drawImage(v.c,k%4*W,(k>>2)*H)});
  const count=frames.filter(f=>f.ok).length;$('count').value=count+' / 16 コマ確定';$('export').disabled=!count;
}
$('accept').onclick=()=>{frames[active].ok=!frames[active].ok;render()};
function modify(){const f=frames[active];f.prev=copy(f.c);f.ok=false;f.edited=true;return f}
$('undo').onclick=()=>{const f=frames[active];if(f.prev){f.c=f.prev;delete f.prev;f.ok=false;render()}};
const pad=$('edit');
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);modify();stroke={};pad.onpointermove(e)};
pad.onpointermove=e=>{
  if(!stroke)return;
  const x=Math.floor(e.offsetX*W/pad.clientWidth),y=Math.floor(e.offsetY*H/pad.clientHeight);
  const dx=x-(stroke.x??x),dy=y-(stroke.y??y),n=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(const c of [pad,frames[active].c]){
    const g=ctx(c);g.fillStyle=$('ink').value;
    for(let j=0;j<n;j++)g[$('erase').checked?'clearRect':'fillRect'](Math.round(x-dx*j/n),Math.round(y-dy*j/n),1,1);
  }
  stroke={x,y};
};
pad.onpointercancel=pad.onpointerup=()=>{stroke=null;render()};
function download(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
$('export').onclick=()=>$('sheet').toBlob(blob=>download(blob,'walk.png'));
$('project').onclick=()=>download(new Blob([JSON.stringify({format:'walk/1',source:original.toDataURL(),paper:$('paper').checked,chosen,
  frames:frames.map(f=>({ok:f.ok,png:f.c.toDataURL()}))})],{type:'application/json'}),'walk.json');
async function image(file){
  if(typeof file==='string'){
    if(!file.startsWith('data:image/png;base64,'))throw Error('PNGデータが必要です。');
    file=await (await fetch(file)).blob();
  }
  const img=await createImageBitmap(file),s=Math.min(1,2048/Math.max(img.width,img.height)),c=canvas(Math.max(1,Math.round(img.width*s)),Math.max(1,Math.round(img.height*s)));
  ctx(c).drawImage(img,0,0,c.width,c.height);img.close();return c;
}
$('open').onclick=()=>$('file').click();$('replace').onclick=()=>$('patch').click();
for(const id of ['file','patch'])$(id).onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(id==='patch'){
      const idx=active,c=await image(f);if(idx!==active)return;
      const g=ctx(modify().c);g.clearRect(0,0,W,H);g.drawImage(c,0,0,W,H);render();return;
    }
    if(!allowChange())return;
    if(/\.json$/i.test(f.name)){
      const data=JSON.parse(await f.text());
      if(data.format!=='walk/1'||![0,1,2].includes(data.chosen)||data.frames.length!==16)throw Error('作業JSONを確認してください。');
      const loaded=await Promise.all(data.frames.map(async entry=>{
        const c=await image(entry.png);if(c.width!==W||c.height!==H)throw Error('コマの大きさが違います。');
        return {c,ok:entry.ok===true,edited:true};
      }));
      $('paper').checked=!!data.paper;remake(await image(data.source));frames=loaded;chosen=data.chosen;render();status('作業を復元しました。');
    }else remake(await image(f));
  }catch(error){status('読込失敗。'+error.message)}
};
$('remake').onclick=()=>{try{if(allowChange())remake(original)}catch(e){status(e.message)}};
function demo(){
  const c=canvas(96,140),g=ctx(c);
  for(const [color,x,y,w,h] of [['#242c4b',26,5,44,39],['#ecb891',29,18,38,26],['#302747',34,26,6,5],['#302747',56,26,6,5],['#4f80be',24,44,48,54],['#ecb891',15,50,9,42],['#ecb891',72,50,9,42],['#374256',27,98,18,37],['#374256',51,98,18,37],['#d07963',24,49,48,7]]){
    g.fillStyle=color;g.fillRect(x,y,w,h);
  }
  $('paper').checked=false;remake(c);
}
$('demo').onclick=()=>{if(allowChange())demo()};demo();
