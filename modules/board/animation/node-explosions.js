import { blastForms } from './blast-forms.js';
// Factory helpers only assemble plain, self-contained, editable sketches.
// Positions are centred on a 128 px square. Heat is paired with emitted points in order.
const common = `float[] heat = new float[384];
int used = 0;
float unit = 1;
float sat(float x){return constrain(x,0,1);}
float ease(float t){return 1-sq(1-sat(t));}

void puff(float x,float y,float r,float h){
  if(r<.35 || used>=384)return;
  outPoint("噴煙",x*unit,y*unit,r*unit);
  heat[used]=max(0,h);
  used++;
}

// 発光する芯と横に伸びる閃光
void flash(float x,float y,float r,color c){
  if(r<.25)return;
  push();
  translate(x,y);noStroke();blendMode(ADD);
  for(int i=8;i>0;i--){
    fill(c,17);circle(0,0,r*i*.48);
  }
  glow(c,4);
  fill(c,200);ellipse(0,0,4*r,.24*r);
  fill(255);circle(0,0,r*.85);
  quad(-2.1*r,0,0,-r*.12,2.1*r,0,0,r*.12);
  quad(0,-r*1.2,-r*.1,0,0,r*1.2,r*.1,0);
  pop();
}
`;

const streaks = `// 一粒ごとに初速と寿命を固定。空気抵抗で減速させ、重力で落とす
void sparks(float x,float y,float age,int count,float reach,float gravity,color c,int key){
  randomSeed(seed+key);
  push();
  blendMode(ADD);noFill();
  for(int i=0;i<count;i++){
    float a=random(TWO_PI),d=random(.46,1)*reach;
    float u=sat(age*random(1.06,1.94));
    float v=max(0,u-random(.03,.17)*(1-u));
    float vx=d*cos(a),vy=d*sin(a);
    float px=x+vx*ease(u),py=y+vy*ease(u)+gravity*u*u;
    float w=random(.65,2.3);
    if(u>=1 || age<=0)continue;
    strokeWeight(w*(1-u)+.2);stroke(c,235*(1-u));
    line(x+vx*ease(v),y+vy*ease(v)+gravity*v*v,px,py);
    stroke(#FFF7CA,255*(1-u*u));point(px,py);
  }
  pop();
}
`;

const fireball = `// 中央の白熱部が先に燃え尽き、周囲に火の塊と黒煙が残る
  int count=int(param("火の塊",19,6,32));
  float lift=param("煙の上昇",14,0,22);
  float spread=ease(t*2.5);
  float core=31*ease(.14+t*4)*sat(1.48-2*t);
  puff(0,-lift*t,core,1.95-2.8*t);
  for(int i=0;i<count;i++){
    float a=TWO_PI*i/count+random(-.24,.24);
    float u=sat((t-random(0,.085))*random(1.03,1.48));
    float d=spread*random(17,36);
    float r=random(16,26)*ease(u*4.1)*pow(1-u,.49);
    float x=d*cos(a)+u*3*cos(3*a);
    float y=d*sin(a)*.88-lift*t;
    puff(x,y,r,random(1.05,1.62)-1.65*u);
    puff(x*.86+5*sin(i),y*.9-4,r*.61,1.36-2*u);
  }
  sparks(0,0,t,66,58,11,c,133);
  flash(0,0,26*sat(1-t*4.6),c);`;

const ring = `// 薄い衝撃波が炎の輪を追い越す。中心はくり抜いたままにする
  int count=int(param("環の粒数",38,16,60));
  float thickness=param("環の太さ",11,4,14);
  float r=4+44*ease(t*1.55);
  for(int i=0;i<count;i++){
    float a=TWO_PI*i/count+.31*t;
    float d=r+random(-2.2,2.2);
    float u=sat(t*random(1.06,1.62));
    float h=1.28-u*1.24+random(-.16,.16);
    puff(d*cos(a),d*sin(a),thickness*random(.52,1.25)*pow(1-u,.57),h);
  }
  noFill();blendMode(ADD);
  for(int k=0;k<3;k++){
    float q=sat((t-.035*k)*1.8);
    float size=10+109*ease(q);
    stroke(c,255*(1-q));strokeWeight(2.5*(1-q)+.25);circle(0,0,size);
    stroke(255,228*(1-q));strokeWeight(.8);circle(0,0,size-2);
  }
  sparks(0,0,t,44,60,0,c,455);
  flash(0,0,25*sat(1-t*6),c);`;

const column = `// 地面の裂け目から断続的に吹き上がる火柱
  int jets=int(param("噴出口",5,1,7));
  float power=param("噴出高度",92,55,96);
  for(int k=0;k<jets;k++){
    float side=(k-(jets-1)*.5)/max(1,(jets-1)*.5);
    for(int j=0;j<11;j++){
      float u=(t-.032*j-.082*abs(side)-random(0,.034))/.56;
      float a=random(-.08,.08)+side*.38;
      float d=power*random(.82,1)*(1-.4*abs(side))*ease(u*1.17);
      float size=random(8,16)*(1-.45*abs(side));
      if(u<=0 || u>=1)continue;
      float x=side*9+a*d+4*sin(7*u+k*2);
      float y=46-d;
      puff(x,y,size*pow(sin(PI*pow(u,.63)),.65),1.11-1.32*u+.09*cos(k));
    }
  }
  // 炎の足元を一つにつなぎ、地表に沿って土煙を広げる
  puff(0,38,14*sat(1.6-t*2.7),1.21-1.25*t);
  for(int j=0;j<22;j++){
    float a=random(TWO_PI),u=sat(t*random(1.05,1.8));
    float r=ease(u*2)*47;
    puff(r*cos(a),45+5*sin(a)-u*9,random(6,11)*(1-u),.94-1.8*u);
  }
  for(int i=0;i<58;i++){
    float u=sat((t-random(0,.19))*random(1.35,2));
    float x=random(-55,55)*u,y=43-4*random(20,92)*u*(1-u);
    stroke(c,245*sin(PI*u));strokeWeight(random(.55,1.7));
    line(x,y,x*.93,y+9*(1-2*u));
  }
  push();translate(0,43);scale(1,.37);
  flash(0,0,23*sat(1-t*2.2),c);pop();`;

const chain = `// 導火線に沿って左から右へ。各爆心の時刻と火花の種を別にする
  int count=int(param("連鎖数",5,3,8));
  float delay=param("点火間隔",.14,.04,.16,.01);
  for(int k=0;k<count;k++){
    randomSeed(seed+47*k);
    float p=k/(count-1);
    float span=min(.62,delay*(count-1));
    float u=(t-p*span)/(1-span);
    float x=-40+80*p,y=17*cos(k*2.72)+random(-5,5);
    if(u<0 || u>=1)continue;
    float radius=.96+.35*sin(p*PI);
    puff(x,y-u*6,13*radius*(1-u),1.45-2.1*u);
    for(int i=0;i<12;i++){
      float a=i*TWO_PI/12;
      float d=radius*random(6,14)*ease(2.3*u);
      float r=radius*random(8,13)*ease(.17+4*u)*sqrt(1-u);
      puff(x+d*cos(a),y+d*sin(a)-10*u,r,random(1.02,1.4)-1.68*u);
    }
    sparks(x,y,u,27,22,5,c,81*k);
    flash(x,y,11*sat(1-u*3),c);
  }`;

const mushroom = `// 柱の上端を巻き込みながら笠を広げ、地面には低い砂煙を残す
  float rise=param("雲の高さ",80,52,85);
  float top=42-rise*ease(t*1.6);
  float wide=param("笠の幅",35,18,39)*ease(t*2.35);
  float fade=pow(sat((1-t)*3.1),.72);
  for(int i=0;i<22;i++){
    float f=i/21;
    float x=sin(f*13-6*t)*(2+4*f)+random(-4,4);
    float y=lerp(44,top,f);
    puff(x,y,random(6,11)*fade*(1+.31*cos(f*6)),1.2-t*2-.47*(1-f));
  }
  puff(0,top+1,19*fade*ease(.22+5*t),1.3-1.9*t);
  for(int i=0;i<48;i++){
    float a=TWO_PI*i/48;
    float u=sat(t*random(1,1.29));
    float roll=a-3*t;
    float x=wide*cos(a)*random(.82,1.08);
    float y=top+7*sin(a)+6*abs(cos(a))+3*cos(roll);
    float r=random(10,18)*ease(.12+t*5)*pow(sat((1-u)*2.3),.6);
    puff(x,y,r,1.32-1.87*t+.21*sin(a)+random(-.17,.21));
  }
  for(int i=0;i<24;i++){
    float x=(i/23-.5)*97*ease(t*2.9);
    puff(x,43+random(-3,4)-9*t,random(5,12)*fade,1.06-t*2.66);
  }
  float u=sat(t*1.72);
  noFill();stroke(c,200*(1-u));strokeWeight(1.9);
  ellipse(0,45,118*ease(u),25*ease(u));
  sparks(0,35,t,34,29,0,c,185);
  push();translate(0,40);scale(1,.45);
  flash(0,0,22*sat(1-t*5),c);pop();`;

const lightning = `// 稲妻は太い放電路から細い枝へ。放電路を数コマずつ保持
  int branches=int(param("放電路",9,4,16));
  float reach=param("放電距離",56,32,58);
  float u=ease(.1+t*4);
  float r=(7+17*u)*(1-t);
  for(int i=0;i<14;i++){
    float a=TWO_PI*i/14;
    puff(.65*r*cos(a),.65*r*sin(a),r*random(.38,.75),1.1-1.25*t);
  }
  puff(0,0,r,1.38-t*1.6);
  blendMode(ADD);
  for(int k=0;k<branches;k++){
    randomSeed(seed+k*37);
    float a=TWO_PI*k/branches+random(-.2,.2);
    float len=reach*random(.63,1)*u;
    float power=pow(sat(1-t*random(1.03,1.62)),.6);
    randomSeed(seed+k*107+floor(frameIndex/3)*43);
    push();rotate(a+.24*t);
    for(int pass=0;pass<2;pass++){
      randomSeed(seed+71*k+131*floor(frameIndex/3));
      float x=0,y=0;
      strokeWeight(pass==0?3.2:1);
      stroke(pass==0?c:#F8FFFF,power*(pass==0?141:255));
      for(int j=1;j<=11;j++){
        float nx=len*j/11,ny=sin(PI*j/12)*random(-9,9);
        line(x,y,nx,ny);
        if(j==6 || j==8){
          float dy=random(-15,15);
          line(x,y,x+5,y+dy*.64);
          line(x+5,y+dy*.64,x+4,y+dy);
          line(x+4,y+dy,x+15,y+dy*1.16);
        }
        x=nx;y=ny;
      }
    }
    pop();
  }
  noFill();strokeWeight(1.4);stroke(#B5FCFF,255*(1-t));
  circle(0,0,r*2.18);
  flash(0,0,19*pow(1-t,2)*(.82+.18*sin(37*t)),c);`;

const ice = `// 結晶を放射状に飛ばす。回転で変わる投影幅で面の明暗を切り替える
  int count=int(param("破片数",22,10,38));
  float size=param("結晶の長さ",22,8,29);
  for(int i=0;i<17;i++){
    float a=TWO_PI*i/17, d=random(9,34)*ease(t*2);
    puff(d*cos(a),d*sin(a),random(9,21)*sat(1-1.74*t),.93-t*1.24);
  }
  for(int k=0;k<count;k++){
    float a=(k+random(-.4,.4))*TWO_PI/count;
    float u=sat(t*random(1.02,1.49));
    float d=random(23,43)*ease(u*1.62);
    float spin=random(-1.8,1.8);
    float len=random(.5,1.04)*size*pow(1-u,.68);
    float face=cos(u*7+4*k);
    float w=len*(.12+.14*abs(face));
    if(len<.1)continue;
    push();translate(d*cos(a),d*sin(a)+17*u*u);
    rotate(a+spin*u);
    noStroke();
    fill(#1361CE);quad(-len*.48,0,-len*.08,-w,len*.89,0,0,w);
    fill(lerpColor(#217EEA,c,.45+.44*face));
    triangle(-len*.05,-w,len*.89,0,0,0);
    fill(lerpColor(c,#FFFFFF,.51-.48*face));triangle(0,0,len*.89,0,0,w);
    fill(#E9FFFF);triangle(-len*.48,0,0,0,0,-w);
    stroke(#D3FFFF,200*(1-u));strokeWeight(.86);
    line(0,-w,len*.89,0);
    pop();
  }
  sparks(0,0,t,70,55,6,c,48);
  flash(0,0,23*sat(1-t*3.2),c);`;

const fireworks = `// 昇り玉の軌跡。開いた火の玉を複数の過去時刻で描いて尾を引く
  int count=int(param("光の筋",48,18,70));
  float gravity=param("垂れ下がり",21,4,23);
  color second=picker("内輪の色",#62DAFF);
  float q=sat(t/.15);
  float y=53-62*ease(q);
  if(t<.19){
    stroke(c,224*sat((.19-t)*18));strokeWeight(2);line(0,y,0,y+min(57-y,19));
    flash(0,y,3,c);
  }
  float age=(t-.15)/.85;
  if(age>=0){
    for(int i=0;i<12;i++){
      float a=i*TWO_PI/12;
      float r=random(0,14)*ease(age*3);
      puff(r*cos(a),-9+r*sin(a)-age*13,random(6,15)*sat(1-age*3),.95-age*2.5);
    }
    blendMode(ADD);noStroke();
    for(int k=0;k<count;k++){
      float a=TWO_PI*(k+random(-.32,.32))/count;
      float d=random(44,55);
      if(k%4==0)d*=.55;
      float u=age*random(1.19,1.47);
      float fall=gravity*random(.68,1);
      color trail=lerpColor(k%4==0?second:c,#FFF280,random(.02,.47));
      float px=0,py=0;
      boolean tail=false;
      for(int j=16;j>=0;j--){
        float v=u-.019*j;
        if(v<0 || v>=1)continue;
        float f=(1-j/17)*sat((1-v)*3);
        float x=d*ease(v*1.12)*cos(a);
        float z=-9+d*ease(v*1.12)*sin(a)+fall*v*v;
        if(tail){
          stroke(trail,150*f);strokeWeight(1.36*f);
          line(px,py,x,z);noStroke();
        }
        px=x;py=z;tail=true;
        fill(trail,122*f);circle(x,z,.75+1.45*f);
        if(j==0){
          fill(255,250*f);circle(x,z,2*f);
          if(k%3==0)flash(x,z,f*(1.64+1.06*cos(32*t+k)),trail);
        }
      }
    }
    flash(0,-9,17*sat(1-4*age),c);
  }`;

const gravity = `// 先に光を吸い込み、中心がつぶれた瞬間に円盤を解放
  int arms=int(param("渦の腕",5,3,8));
  float spin=param("回転",1.2,.3,2,.1);
  float u=sat(t/.46),v=sat((t-.46)/.54);
  float hole=18*pow(sin(PI*u),.57);
  float wave=49*ease(v);
  for(int j=0;j<34;j++){
    float a=TWO_PI*j/34+u*3;
    float d=hole+wave+random(-2,2);
    float r=(5+7*sat(u*1.9))*(1-v);
    puff(d*cos(a),d*sin(a),r,random(.57,1.06)+.65*v-1.22*v*v);
  }
  push();rotate(-.32);
  noFill();blendMode(ADD);
  for(int k=0;k<arms;k++){
    float a=TWO_PI*k/arms+u*spin*TWO_PI;
    float x=0,y=0;
    for(int j=0;j<=32;j++){
      float f=j/32;
      float d=(1-f)*(58-hole)*sqrt(1-u)+hole+wave;
      float b=a+f*2.58+v*3;
      float px=cos(b)*d,py=sin(b)*d*.66;
      stroke(lerpColor(c,#FFFFFF,f*.68),230*sin(PI*f)*(1-u));
      strokeWeight(1+3*f);
      if(j>0)line(x,y,px,py);
      x=px;y=py;
    }
  }
  strokeWeight(1.4);stroke(#F0D5FF,255*(1-v));
  ellipse(0,0,2*wave,2*wave);
  if(hole>.1){
    blendMode(BLEND);
    fill(#070419);glow(c,6);stroke(#FFCCFF);
    circle(0,0,2*hole);
    noFill();stroke(c);strokeWeight(2.6);
    arc(0,0,hole*5.4,hole*1.11,-.6,PI+.6);
    stroke(255);strokeWeight(1.2);
    arc(0,0,hole*5.4,hole*1.15,-.3,PI+.22);
  }
  pop();
  sparks(0,0,v,57,60,0,c,91);
  flash(0,0,26*sat(1-abs(t-.46)*7),c);`;

const venom = `// 毒液が破裂して飛び散り、細かな泡が上昇しながら弾ける
  int drops=int(param("飛び散る粒",27,8,38));
  float lift=param("泡の上昇",33,12,39);
  for(int i=0;i<24;i++){
    float a=random(TWO_PI),u=sat(t*random(1.01,1.65));
    float d=random(8,34)*ease(2*u);
    float r=random(9,19)*ease(.18+u*6)*pow(1-u,.44);
    puff(d*cos(a),8+d*sin(a)*.87-lift*u*.65,r,random(.65,1.15)-.91*u);
  }
  for(int j=0;j<drops;j++){
    float u=sat(t*random(1.06,1.7));
    float a=TWO_PI*j/drops, d=random(30,57);
    float x=cos(a)*d*ease(u*1.52),y=9+sin(a)*d*.64*ease(1.86*u)-64*u*(1-u)+21*u*u;
    float r=random(1,5)*pow(1-u,.65);
    noStroke();fill(#327D20);
    circle(x,y,2*r+1.15*(1-u));
    fill(c);circle(x-.2*r,y-.23*r,r*1.67);
    fill(#F8FFC8);circle(x-r*.39,y-r*.55,r*.65);
    if(j%2==0 && u<.6){
      stroke(c,200*(1-u/.6));strokeWeight(.86*r);line(x,y,x*.79,y*.79);
    }
  }
  for(int i=0;i<19;i++){
    float u=sat((t-random(.08,.39))*random(1.7,2.1));
    float x=random(-42,42)+3*sin(i+9*u),y=random(2,32)-lift*u;
    float r=random(3,9)*pow(sin(u*PI),.64);
    if(r<.1)continue;
    fill(#0C351B,145);stroke(c);strokeWeight(1.3);circle(x,y,2*r);
    noFill();stroke(#F5FFC6);strokeWeight(1);arc(x,y,r*1.32,r*1.32,PI+.17,4.8);
  }
  flash(0,7,19*sat(1-5*t),c);`;

function sketch(body, accent) {
    return (
        common +
        (body.includes('sparks(') ? streaks : '') +
        `
void draw(){
  clear();
  randomSeed(seed);
  used=0;
  float t=progress;
  unit=min(width,height)/128*param("規模",100,25,120)/100;
  color c=picker("閃光色",${accent});
  translate(width/2,height/2);
  scale(unit);
  blendMode(BLEND);
  noStroke();noFill();
  ${body}

  // 炎の濃度と前景を同時にフェードアウト
  outList("温度",heat);
  outNumber("余韻",sat((1-t)*7));
}`
    );
}

const presets = [
    ...blastForms,
    ['火球炸裂', fireball, '#ff5414', '#504855', '#FFAD38', 1.14, '通常', 11, '白熱する芯と黒煙'],
    ['環状衝撃波', ring, '#ff870c', '#8c5050', '#FFD36A', 0.87, '加算', 14, '先行する光の輪'],
    ['火柱噴出', column, '#ff340e', '#50333c', '#FFAC19', 1.12, '加算', 17, '噴き上がる炎と火の粉'],
    ['連鎖爆破', chain, '#ff5809', '#674764', '#FFE354', 1, '加算', 17, '時間差で次々と点火'],
    ['きのこ雲', mushroom, '#ff6a13', '#655461', '#FFB849', 0.95, '加算', 18, '上昇する笠と砂煙'],
    ['雷電炸裂', lightning, '#2948ff', '#35295d', '#438AFF', 1.13, '加算', 12, '枝分かれする放電'],
    ['氷晶破砕', ice, '#2498fa', '#397ba5', '#7BFAFF', 0.73, '通常', 14, '回転しながら飛ぶ結晶'],
    ['星屑花火', fireworks, '#ec3981', '#562f60', '#FF298A', 0.92, '加算', 25, '昇り玉と二重の花'],
    ['重力崩壊', gravity, '#9f27fa', '#442455', '#CD52FF', 0.85, '通常', 13, '吸い込みから反発へ'],
    ['毒液破裂', venom, '#6bc612', '#325539', '#BAFF36', 1.14, '通常', 14, '飛び散る液滴と気泡'],
];

export const plumePoses = Object.fromEntries(
    presets.map(([name, , , , , , , frame, hint]) => [name, [frame, hint]]),
);

export function plumeGraphs(graphOf) {
    return presets.map(([name, body, fire, smoke, accent, rough, mode]) => {
        const graph = graphOf(
            name,
            [
                ['script', 0, 20, {}, sketch(body, accent)],
                ['plume', 267, 221, { 炎色: fire, 煙色: smoke, 半径: 1, 乱れ: rough }],
                ['blend', 552, 0, { 方法: mode }],
                ['output', 813, 36],
            ],
            [
                [1, '噴煙', 2, '点群'],
                [1, '温度', 2, '熱量列'],
                [1, '余韻', 2, '濃度'],
                [2, '画像', 3, '背景'],
                [1, '画像', 3, '前景'],
                [1, '余韻', 3, '不透明度'],
                [3, '画像', 4, '画像'],
            ],
            48,
        );
        graph.fps = 30;
        return graph;
    });
}
