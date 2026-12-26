// These are ordinary graph recipes. All movement is evaluated in DotEditor's
// sketch worker, including the previews. Coordinates use the 128 px frame.
const phoenix = `// 翼の付け根から風切羽まで、羽ばたきの位相をずらす
void draw(){
  clear();
  float t=TWO_PI*phase;
  int count=int(param("羽の枚数",13,8,18));
  float beat=param("羽ばたき",19,6,23);
  color flame=picker("翼の色",#FF3414);
  float y=4*sin(t*2);
  translate(64,61+y);
  noStroke();
  // 炎の尾
  for(int j=-3;j<=3;j++){
    for(int k=33;k>=0;k--){
      float q=k/33;
      float x=12*j*q+q*9*sin(7*q-t*2+j);
      float h=q*(52-abs(j)*6);
      fill(lerpColor(#FF182B,#FFCE25,1-q),190);
      circle(x,h,1+7*(1-q));
    }
  }
  for(int side=-1;side<=1;side+=2){
    push();
    scale(side,1);
    for(int i=count-1;i>=0;i--){
      float u=i/(count-1);
      float x=53-31*u*u;
      float h=-29+51*u+beat*sin(2*t-1.6*u);
      float bend=-12+beat*0.58*sin(2*t-0.48);
      fill(lerpColor(flame,#FFA519,u*0.64),246);
      beginShape();
      vertex(1,2);
      bezierVertex(10,bend-7,31,bend+u*20,x,h);
      bezierVertex(x-6,h+15,17,10+u*5,2,5);
      endShape(CLOSE);
      fill(lerpColor(#FF8335,#FFF392,u));
      triangle(1,1,13,bend*0.5+10*u,x-3,h+4);
      if(i%2==0)outPoint("火の粉",side*(x-2),h+y-4,0.56+0.35*cos(t*4+i));
    }
    for(int k=0;k<8;k++){
      float u=k/8;
      fill(#FFF085);
      ellipse(6+u*19,1+u*(-11+9*sin(2*t-.4)),7,7-u*5);
    }
    pop();
  }
  glow(#FF8B10,6);
  fill(#FFF5B4);
  ellipse(0,-2,12,28);
  triangle(-4,-6,4,-5,0,38);
  ellipse(1,-16,9,16);
  triangle(-2,-17,-8,-28,2,-20);
  triangle(0,-18,10,-15,4,-13);
  fill(#CC3111);circle(3,-18,2);
  glow(0,0);
  outColor("火花色",#FFE176);
}`;

const frost = `// 一つの枝を六方向に複製。枝先の座標は別の端子へ
void draw(){
  clear();
  translate(64,64);
  float t=phase*TWO_PI;
  float d=param("結晶半径",50,24,54);
  color c=picker("氷の色",#58CAFF);
  noFill();
  for(int j=0;j<6;j++){
    float a=PI*j/3;
    push();
    rotate(a);
    stroke(c);glow(c,5);strokeWeight(2.4);
    line(0,0,d,0);
    line(12,0,18,10.4);line(12,0,18,-10.4);
    noStroke();
    fill(c,82);quad(5,0,d*.57,-5,d*.85,0,d*.57,5);
    for(int k=0;k<4;k++){
      float h=d*(0.31+0.147*k);
      float s=(14-2*k)*(0.81+0.19*sin(t*2-k));
      for(int m=-1;m<=1;m+=2){
        stroke(c);strokeWeight(1.9);
        line(h,0,h+s,m*s);
        stroke(255);strokeWeight(.8);
        line(h,0,h+s,m*s);
        if(k<2)line(h+s*.6,m*s*.6,h+s,m*s*.56);
      }
    }
    stroke(255);line(0,0,d,0);
    fill(255);quad(d-9,0,d-4,-2,d,0,d-4,2);
    pop();
    outPoint("枝先",d*cos(a),d*sin(a),0.78+.25*sin(2*t+j*PI/3+t/6));
  }
  fill(255);noStroke();circle(0,0,6+3*sin(t*3));
  outNumber("回転角",60*phase);
}`;

const butterfly = `// 蝶の左右の翼を同じ模様で描き、羽ばたきで投影幅を変える
void draw(){
  clear();translate(64,64);
  float t=TWO_PI*phase;
  int flap=int(param("羽ばたき",3,1,7));
  color blue=picker("翅の色",#1ABFFF);
  float spread=.32+.68*pow(.5+.5*cos(t*flap),.66);
  rotate(.19*sin(t));
  for(int side=-1;side<=1;side+=2){
    push();scale(spread*side,1);
    noStroke();fill(#252062);
    beginShape();vertex(0,-3);
    bezierVertex(12,-29,44,-38,46,-34);
    bezierVertex(48,-24,41,-4,28,1);
    bezierVertex(42,15,29,25,22,31);
    vertex(22,40);vertex(15,28);
    bezierVertex(6,31,2,14,0,4);endShape(CLOSE);
    for(int i=0;i<6;i++){
      float u=i/5;
      fill(lerpColor(blue,#AE5CFF,u*.78),241);
      beginShape();vertex(2,0);
      bezierVertex(9,-12,21,-23+u*16,41-u*u*15,-30+u*29);
      bezierVertex(45-u*16,-24+u*27,25,-6+u*9,2,0);
      endShape(CLOSE);
      fill(lerpColor(blue,#F449F8,u));
      triangle(3,2,28-16*u,5+u*22,24-16*u,10+u*18);
      fill(#F7E9FF);circle(43-12*u*u,-27+u*23,2.5);
    }
    stroke(#24225F);strokeWeight(.9);
    for(int j=1;j<=5;j++)line(2,1,42-13*j/5,-29+6*j);
    noStroke();fill(#FDDC80);circle(20,19,7);
    fill(#252062);circle(20,19,4);
    fill(#ADFFFF);circle(21,18,1.8);
    fill(blue,170);triangle(2,-2,22,-17,19,-7);
    stroke(#DAE8FF);strokeWeight(.8);noFill();
    bezier(0,-12,3,-19,13,-23,10,-24);
    pop();
  }
  noStroke();fill(#C5F6FF);ellipse(0,0,4,29);circle(0,-12,6);
  outVector("飛行位置",10*sin(t),8*cos(2*t));
  for(int i=0;i<16;i++){
    float u=(phase+i/16)%1;
    outPoint("鱗粉",38*sin(i*13+u)+6*sin(t),-10+64*u,sin(PI*u));
  }
}`;

const cannon = `// 発射中だけ光線を合成し、反動をレンズの位置に返す
void draw(){
  clear();
  float t=phase;
  float kick=constrain(1-abs(t-.4)*9,0,1);
  float power=constrain(min(t*3,(1-t)*6),.16,1);
  float x=30-6*kick;
  color c=picker("主砲色",#1AF1FF);
  translate(x,64);
  noFill();strokeWeight(1.3);
  for(int j=0;j<3;j++){
    stroke(lerpColor(c,#8D41FF,j*.45),power*255);
    float r=22+12*j+6*sin(t*TWO_PI*3+j);
    ellipse(-j*6,0,r*.37,r);
  }
  noStroke();blendMode(ADD);
  for(int i=0;i<10;i++){
    fill(c,25*power);circle(0,0,4+(10-i)*4*power);
  }
  fill(255,255*power);circle(0,0,4+16*power);
  randomSeed(seed);
  for(int j=0;j<28;j++){
    float u=(random(1)+3*t)%1;
    float a=random(TWO_PI);
    stroke(c,210*power*(1-u));strokeWeight(1.3);
    line(22*u*cos(a),51*u*sin(a),20*u*cos(a),42*u*sin(a));
  }
  outImage("集光器");
  clear();noStroke();
  float d=param("ビーム幅",12,4,18)*(1+.16*cos(TWO_PI*8*t));
  float len=constrain((t-.34)*900,0,128-x);
  for(int i=5;i>=1;i--){
    fill(c,44);rect(0,-d*i*.22,len,d*i*.44);
  }
  fill(#FFFFFF);rect(0,-d*.24,len,d*.48);
  stroke(#9E89FF);strokeWeight(1.3);
  for(int m=-1;m<=1;m+=2){
    float y=0;
    for(int i=1;i<=13;i++){
      float z=m*d*random(.55,1.6);
      line((i-1)*len/13,y,i*len/13,z);
      y=z;
    }
  }
  outFlag("照射中", t>.34 && t<.84);
}`;

const water = `// 着水後の経過時間で二次の放物線と同心円を描く
void draw(){
  clear();
  translate(64,87);
  float q=phase;
  float hit=.32;
  float t=(q-hit)/(1-hit);
  color c=picker("水色",#36AAFF);
  float h=param("水柱の高さ",48,18,62);
  noFill();
  for(int j=0;j<3;j++){
    float u=(q+1-hit-j*.115)%1;
    float d=11+101*sqrt(u);
    stroke(c,220*(1-u));strokeWeight(2-u);glow(c,4);
    ellipse(0,0,d,d*.31);
    stroke(255,170*(1-u));strokeWeight(.7);
    arc(0,-1,d-3,d*.3,0,2.4);
  }
  glow(0,0);noStroke();
  if(t<0){
    float v=q/hit;
    float y=-68+64*v*v;
    fill(c);triangle(-6,y,0,y-16,6,y);circle(0,y,13);
    fill(255);ellipse(-2,y-2,3,5);
  }else{
    float r=10+38*t;
    float a=sin(PI*min(t*1.65,1));
    for(int side=-1;side<=1;side+=2){
      push();scale(side,1);
      fill(c,164*(1-t));
      beginShape();vertex(0,4);
      bezierVertex(r*.5,1,r*.65,-5,r,-h*a*.88);
      bezierVertex(r*.91,-2,r+7,0,r+4,1);
      endShape(CLOSE);
      fill(#AFFAFF);
      triangle(r*.53,0,r,-h*a*.9,r*.77,-5*a);
      pop();
    }
    fill(c,210*(1-t));ellipse(0,-h*a*.31,12,h*a*.72);
    fill(#EDFFFF);ellipse(-1,-h*a*.39,3,h*a*.41);
    randomSeed(seed);
    for(int i=0;i<23;i++){
      float u=constrain(t*random(1.03,1.95),0,1);
      float x=random(-53,53)*u;
      float y=-h*4*u*(1-u)*random(.42,1.21);
      outPoint("飛沫",x,23+y,random(.32,1)*sin(u*PI));
    }
  }
}`;

const jelly = `// 傘が縮んだ直後に上昇し、触手は遅れて追従
void draw(){
  clear();
  float t=TWO_PI*phase;
  float p=cos(t*2);
  float w=31+6*p;
  color c=picker("傘の色",#28EAD5);
  translate(64+6*sin(t),54+7*sin(2*t+.65));
  noFill();
  int n=int(param("触手の数",12,6,19));
  for(int i=0;i<n;i++){
    float a=PI*i/(n-1);
    float length=37+17*sin(i*5.2);
    float x=.76*w*cos(a),y=0;
    stroke(lerpColor(c,#CD5CFF,.6+.39*sin(i)),190);
    strokeWeight(1+sin(i)*.48);
    for(int k=1;k<=21;k++){
      float u=k/21;
      float x2=.76*w*cos(a)*(1-.32*u)+u*10*sin(t*2-6*u+i)+4*sin(11*u+t+i);
      float y2=length*u;
      line(x,y,x2,y2);
      x=x2;y=y2;
    }
  }
  noStroke();fill(c,103);
  float h=32-4*p;
  beginShape();vertex(-w,1);
  bezierVertex(-w,-h*1.54,w,-h*1.54,w,1);
  bezierVertex(w,8,-w,8,-w,1);endShape(CLOSE);
  noFill();strokeWeight(1);stroke(c,200);glow(c,4);
  for(int j=-3;j<=3;j++){
    float x=j*w/3;
    bezier(0,-h*1.14,x*.85,-h,x,-13,x,0);
  }
  strokeWeight(2);stroke(#AAFFFF);
  bezier(-w,1,-w,-h*1.54,w,-h*1.54,w,1);
  stroke(#C17CFF);ellipse(0,0,w*2,10);
  fill(#E5FFFF);noStroke();
  for(int k=0;k<13;k++){
    circle(w*cos(PI*k/12),5*sin(PI*k/12),2.5);
  }
  glow(0,0);fill(255,160);ellipse(-w*.45,-h*.83,7,3);
  randomSeed(seed);
  for(int k=0;k<12;k++){
    float u=(phase+random(1))%1;
    outPoint("気泡",random(-54,54),54-108*u,sin(PI*u));
  }
}`;

const hourglass = `// 上下の砂量と落下する粒を分け、最後に全体を反転
void draw(){
  clear();translate(64,64);
  float f=min(1,phase/.79);
  color sand=picker("砂の色",#FFBB44);
  color rim=picker("枠の色",#FFC67A);
  for(int side=-1;side<=1;side+=2){
    push();scale(1,side);
    stroke(#82DFFF);strokeWeight(1.4);fill(#387BCD,58);
    beginShape();vertex(-2,0);
    bezierVertex(-2,-9,-25,-15,-25,-36);
    vertex(25,-36);
    bezierVertex(25,-15,2,-9,2,0);endShape(CLOSE);
    noStroke();fill(rim);
    rect(-31,-44,62,6,2);rect(-26,-38,52,2);
    fill(#99542B);rect(-29,-40,58,2);
    fill(#FFEFAC);rect(-29,-44,58,1.5);
    for(int j=-1;j<=1;j+=2){
      fill(rim);rect(29*j-1.5,-38,3,38);
      circle(29*j,-34,6);circle(29*j,-4,6);
      fill(#FFFADE);circle(29*j-1,-35,2);
    }
    stroke(#BBFFFF,195);strokeWeight(1.5);noFill();
    bezier(-21,-33,-21,-25,-18,-21,-16,-19);
    pop();
  }
  noStroke();
  float a=sqrt(1-f);
  fill(sand);triangle(-20*a,-31*a,20*a,-31*a,0,0);
  fill(#FFF2A7);ellipse(0,-31*a,40*a,3*a);
  // 反転中は砂が首の方へ移動し、次の周の上室に続く
  float slip=constrain((phase-.89)/.11,0,1);
  float base=35-4*slip;
  float edge=(35-16*f)*(1-slip);
  float wide=14*f*(1-slip);
  float peak=(35-25*f)*(1-slip);
  fill(sand);quad(-20,base,20,base,wide,edge,-wide,edge);
  triangle(-wide,edge+.5,0,peak,wide,edge+.5);
  fill(#FFF2A7);ellipse(0,base,40,3*slip);
  triangle(-wide,edge,0,peak,0,peak+2*f*(1-slip));
  if(f<1){
    for(int k=0;k<15;k++){
      float y=(k/15+phase*5)%1;
      outPoint("砂粒",sin(k*2+phase*12),y*(35-25*f),1);
    }
  }
  float rot=constrain((phase-.79)/.21,0,1);
  outNumber("反転",180*rot*rot*(3-2*rot));
}`;

const vortex = `// 高さで半径を変え、手前と奥を明るさで区別
void draw(){
  clear();
  float t=phase*TWO_PI;
  int n=int(param("風の筋",12,5,22));
  color c=picker("風色",#47FF98);
  translate(64,64);
  for(int k=0;k<n;k++){
    float u=(k/n+phase)%1;
    float d=8+42*pow(u,1.3);
    float x=6*sin(t+u*6);
    float y=49-93*u;
    float a=k*2.4-t*3;
    float f=sin(PI*u);
    noFill();stroke(c,f*140);strokeWeight(1+u);
    arc(x,y,2*d,d*.38,a,a+4.2);
    noStroke();fill(c,188*f);
    beginShape();
    for(int j=0;j<=30;j++){
      float q=a+j*.11;
      vertex(x+d*cos(q),y+d*.2*sin(q)-j*.26);
    }
    for(int j=30;j>=0;j--){
      float q=a+j*.11;
      vertex(x+(d-2)*cos(q),y+d*.2*sin(q)-j*.26+sin(j*PI/30)*5);
    }
    endShape(CLOSE);
    stroke(#D5FFFA,230*f);strokeWeight(1);
    line(x+d*cos(a),y+d*.2*sin(a),x+d*cos(a+.29),y+d*.2*sin(a+.29));
    outPoint("舞う葉",x+d*cos(a),y+d*.2*sin(a),f);
  }
  outNumber("葉の向き",phase*720);
}`;
const leaf = `// 一枚の葉を描き、点群上で共有する
void draw(){
  clear();noStroke();
  fill(#B2FF40);
  beginShape();vertex(9,64);
  bezierVertex(43,9,80,28,119,64);
  bezierVertex(76,117,32,90,9,64);
  endShape(CLOSE);
  fill(#279954);triangle(12,64,105,64,58,83);
  stroke(#F0FFD3);strokeWeight(4);line(15,64,105,63);
}`;

const eclipse = `// 光球の周りの磁気ループと、手前を横切る月
void draw(){
  clear();
  float t=TWO_PI*phase;
  color c=picker("コロナ",#FF4D23);
  translate(64,64);
  noFill();blendMode(ADD);
  for(int i=0;i<56;i++){
    float a=i*TWO_PI/56;
    float l=6+16*pow(.5+.5*sin(t*3+i*13),2);
    push();rotate(a);
    stroke(c,163);strokeWeight(.8);
    bezier(34,-2,41+l,-5,35+l,12,32,7);
    stroke(#FFB618,113);line(35,0,37+l*.4,1);
    pop();
  }
  stroke(c);glow(c,9);strokeWeight(6);circle(0,0,72);
  noStroke();fill(#FFAB2E);circle(0,0,71);
  fill(#FFF2BC);circle(0,0,68);
  glow(0,0);
  outImage("太陽");
  clear();blendMode(BLEND);
  fill(#080722);circle(0,0,69);
  noFill();stroke(#AD85FF,194);strokeWeight(1.4);circle(0,0,68);
  stroke(#6342B7,83);strokeWeight(1);
  arc(0,0,62,62,2.3,4.5);
  outVector("月の位置",param("移動距離",18,0,23)*pow(sin(t),3),3*sin(t));
}`;

const lotus = `// 外弁から内弁へ、開く角度を少しずつ遅らせる
void petal(float r,float w,color c){
  noStroke();fill(c,231);
  beginShape();vertex(0,0);
  bezierVertex(-w*.9,-r*.22,-w*.58,-r*.66,0,-r);
  bezierVertex(w*.56,-r*.66,w*.9,-r*.22,0,0);endShape(CLOSE);
  fill(255,74);triangle(0,-2,0,-r,w*.34,-r*.52);
  noFill();stroke(255,150);strokeWeight(.8);
  bezier(0,-r,w*.56,-r*.66,w*.9,-r*.22,0,0);
}
void draw(){
  clear();translate(64,78);
  float t=phase*TWO_PI;
  color c=picker("花の色",#FF387E);
  noFill();strokeWeight(1);
  for(int k=0;k<3;k++){
    float u=(phase+k/3)%1;
    stroke(#6A99FF,160*(1-u));
    ellipse(0,6,57+55*u,13+22*u);
  }
  for(int row=0;row<3;row++){
    float u=.5+.5*sin(t-.55*row);
    for(int k=-3;k<=3;k++){
      push();
      rotate((.16+.42*u)*k*(1-row*.17));
      float r=50-8*row+3*cos(k*3);
      color col=lerpColor(c,#FFF3D4,.13+row*.25-.035*abs(k));
      petal(r,18+7*u,col);
      pop();
    }
  }
  randomSeed(seed);
  for(int j=0;j<20;j++){
    float u=(random(1)+phase)%1;
    outPoint("花粉",random(-45,45)*(.52+.48*u),8-u*64,random(.5,1.5)*sin(u*PI));
  }
}`;

// The main art and its point cloud remain separate until the final blend.
function sparks(graphOf, name, code, port, style, angle = null, light = null) {
    const nodes = [
        ['script', 0, 30, {}, code],
        ['paint', 255, 155, style],
        ['blend', 510, 0],
    ];
    const links = [
        [1, '画像', 3, '背景'],
        [1, port, 2, '点群'],
        [2, '画像', 3, '前景'],
    ];
    if (light) links.push([1, light, 2, '色']);
    if (angle) {
        nodes.push(['move', 765, 55]);
        links.push([3, '画像', 4, '画像'], [1, angle, 4, '角度']);
    }
    nodes.push(['output', 255 * nodes.length, 32]);
    links.push([nodes.length - 1, '画像', nodes.length, '画像']);
    return graphOf(name, nodes, links);
}

export function extraGraphs(graphOf) {
    return [
        sparks(graphOf, '紅蓮の鳳凰', phoenix, '火の粉', { 形: '星', 直径: 8, 発光: 5 }, null, '火花色'),
        sparks(graphOf, '雪華六紋', frost, '枝先', { 形: '星', 直径: 10, 色: '#c5faff', 発光: 6 }, '回転角'),
        graphOf(
            '胡蝶の舞',
            [
                ['script', 0, 60, {}, butterfly],
                ['move', 254, 0],
                ['paint', 254, 282, { 形: '星', 直径: 5, 発光: 5, 色: '#B1A1FF' }],
                ['blend', 508, 116],
                ['output', 758, 153],
            ],
            [
                [1, '画像', 2, '画像'],
                [1, '飛行位置', 2, '移動'],
                [1, '鱗粉', 3, '点群'],
                [2, '画像', 4, '背景'],
                [3, '画像', 4, '前景'],
                [4, '画像', 5, '画像'],
            ],
        ),
        graphOf(
            '雷光砲',
            [
                ['script', 0, 0, {}, cannon],
                ['choose', 253, 202, { オン: 1, オフ: 0 }],
                ['blend', 506, 0],
                ['output', 758, 36],
            ],
            [
                [1, '集光器', 3, '背景'],
                [1, '画像', 3, '前景'],
                [1, '照射中', 2, '条件'],
                [2, '値', 3, '不透明度'],
                [3, '画像', 4, '画像'],
            ],
        ),
        graphOf(
            '水鏡',
            [
                ['script', 0, 0, {}, water],
                ['random', 0, 262, { 個数: 23, 最小: 0.55, 最大: 1.45 }],
                ['scale', 250, 185],
                ['paint', 500, 137, { 形: '円', 色: '#97F8FF', 直径: 5, 発光: 4 }],
                ['blend', 750, 0],
                ['output', 1000, 35],
            ],
            [
                [1, '飛沫', 3, '点群'],
                [2, '数列', 3, '倍率列'],
                [3, '点群', 4, '点群'],
                [1, '画像', 5, '背景'],
                [4, '画像', 5, '前景'],
                [5, '画像', 6, '画像'],
            ],
        ),
        graphOf(
            '深海の灯',
            [
                ['script', 0, 20, {}, jelly],
                ['time', 0, 260],
                ['wave', 255, 268, { 中心: 5, 振幅: 2 }],
                ['paint', 515, 160, { 形: 'リング', 色: '#89D8FF', 発光: 4 }],
                ['blend', 765, 0],
                ['output', 1015, 42],
            ],
            [
                [1, '気泡', 4, '点群'],
                [2, '周期', 3, '周期'],
                [3, '値', 4, '直径'],
                [1, '画像', 5, '背景'],
                [4, '画像', 5, '前景'],
                [5, '画像', 6, '画像'],
            ],
        ),
        sparks(
            graphOf,
            '時の砂',
            hourglass,
            '砂粒',
            { 形: '菱形', 直径: 2.5, 色: '#FFDF69', 発光: 3 },
            '反転',
        ),
        graphOf(
            '翠の竜巻',
            [
                ['script', 0, 0, {}, vortex],
                ['script', 0, 292, {}, leaf],
                ['instance', 276, 186, { 幅: 12 }],
                ['blend', 536, 0, { 方法: '通常' }],
                ['output', 796, 38],
            ],
            [
                [1, '舞う葉', 3, '点群'],
                [1, '葉の向き', 3, '角度'],
                [2, '画像', 3, '原画'],
                [1, '画像', 4, '背景'],
                [3, '画像', 4, '前景'],
                [4, '画像', 5, '画像'],
            ],
        ),
        graphOf(
            '金環日食',
            [
                ['script', 0, 30, {}, eclipse],
                ['move', 260, 180],
                ['blend', 520, 0, { 方法: '通常' }],
                ['output', 780, 44],
            ],
            [
                [1, '画像', 2, '画像'],
                [1, '月の位置', 2, '移動'],
                [1, '太陽', 3, '背景'],
                [2, '画像', 3, '前景'],
                [3, '画像', 4, '画像'],
            ],
        ),
        graphOf(
            '蓮華開花',
            [
                ['script', 0, 0, {}, lotus],
                ['time', 0, 238],
                ['mix', 255, 205, { 始点: '#FFEB64', 終点: '#FF9CFF' }],
                ['paint', 505, 157, { 形: '星', 直径: 5, 発光: 5 }],
                ['blend', 755, 0],
                ['output', 1005, 44],
            ],
            [
                [1, '画像', 5, '背景'],
                [1, '花粉', 4, '点群'],
                [2, '周期', 3, '割合'],
                [3, '色', 4, '色'],
                [4, '画像', 5, '前景'],
                [5, '画像', 6, '画像'],
            ],
        ),
    ];
}
