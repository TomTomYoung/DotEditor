const helpers = `
// 放電路に垂直な方向へ中間点をずらし、数コマごとに枝を張り替える
void arcBolt(float x,float y,float a,float b,float w,float zig,int key){
  if(w<.08)return;
  float len=dist(x,y,a,b);
  if(len<1)return;
  float nx=(y-b)/len,ny=(a-x)/len;
  int count=max(4,int(len/5));
  push();blendMode(ADD);noFill();
  for(int pass=0;pass<3;pass++){
    randomSeed(seed+key*371+43*floor(frameIndex/3));
    float px=x,py=y;
    stroke(pass==2?#F9FFFF:C,pass==0?51:(pass==1?182:244));
    strokeWeight(w*(pass==0?5:(pass==1?2.2:.83)));
    for(int i=1;i<=count;i++){
      float f=i/count;
      float off=random(-zig,zig)*pow(sin(PI*f),.48);
      float q=lerp(x,a,f)+nx*off,r=lerp(y,b,f)+ny*off;
      line(px,py,q,r);
      if(i%5==2 && i<count-1 && pass>0){
        float s=(random(1)>.5?1:-1)*zig;
        float u=q+s*nx+ny*4,v=r+s*ny-nx*4;
        strokeWeight(.44*w);
        line(q,r,u,v);line(u,v,u+nx*s*.78-ny*1.5,v+ny*s*.78+nx*1.5);
        strokeWeight(w*(pass==1?2.2:.83));
      }
      px=q;py=r;
    }
  }
  pop();
  dotLight(a,b,w*.61);
}
`;

const presets = [
    [
        '落雷',
        '#427aff',
        13,
        '上空から分岐して着地',
        `// 本流の先端が地面に届いたところで光る
  float w=param("雷の太さ",2.9,1,5);
  float u=ease(T*5);
  float y=-51+93*u;
  float p=.71+.29*sin(34*T);
  arcBolt(10,-51,-6,y,w*p,4+8*u,3);
  if(T>.06)arcBolt(8,-24,36,lerp(-24,13,u),1.36*p,7,1);
  if(T>.09)arcBolt(-8,3,-42,lerp(3,33,u),1.15*p,6,8);
  if(T>.15){
    flare(-6,42,13*p);
    noFill();stroke(C,192);strokeWeight(1.4);ellipse(-6,43,72*p,9);
    for(int j=0;j<18;j++){
      float v=(T*2+j/18)%1;
      dotLight(-6+38*sin(54*j)*v,43-14*sin(PI*v),1-v);
    }
  }`,
    ],
    [
        '双極放電',
        '#00CFFF',
        19,
        '二極の間を飛ぶ火花',
        `// 両側の電極から中央へ
  int n=int(param("放電本数",4,1,6));
  float d=47*ease(.25+T*4);
  for(int j=0;j<n;j++){
    float y=22*sin(T*13+TWO_PI*j/n);
    arcBolt(-d,0,0,y,1.1,7,j);
    arcBolt(0,y,d,0,1.1,7,20+j);
  }
  for(int s=-1;s<=1;s+=2){
    flare(s*d,0,8+sin(19*T));
    noFill();stroke(C,177);strokeWeight(1.4);ellipse(s*d,0,14,46);
  }`,
    ],
    [
        '連鎖電撃',
        '#D682FF',
        25,
        '標的を順番に伝導',
        `// 一つ前の着点から次の着点へ
  int n=int(param("中継点",5,3,7));
  float px=-51,py=30;
  for(int i=1;i<=n;i++){
    float u=sat(T*2.2*n-i+1);
    float x=102*i/n-51,y=(i%2==0?1:-1)*(25+9*sin(i*4));
    if(u>0){
      arcBolt(px,py,lerp(px,x,u),lerp(py,y,u),1.77,6,i*9);
      flare(px,py,5+2*sin(18*T-i));
      if(i==n)flare(x,y,6);
    }
    px=x;py=y;
  }`,
    ],
    [
        '電磁環',
        '#548FFF',
        19,
        '輪の上を走る稲妻',
        `// 輪の受け渡し点を回転
  float radius=param("半径",41,20,46)*ease(.21+T*3);
  for(int j=0;j<10;j++){
    float a=T*2.9+TWO_PI*j/10,b=a+TWO_PI/10;
    arcBolt(radius*cos(a),radius*sin(a),radius*cos(b),radius*sin(b),1.6,7,j);
    if(j%2==0)flare(radius*cos(a),radius*sin(a),5);
  }
  noFill();stroke(C,125);strokeWeight(1.2);
  circle(0,0,2*radius-8);circle(0,0,2*radius+7);`,
    ],
    [
        '球電',
        '#709FFF',
        15,
        '球面に沿うアーク',
        `// 球面上を滑る経線と中心核
  int n=int(param("経線",7,3,10));
  float r=36+4*cos(T*16);
  noStroke();
  for(int i=1;i<=7;i++){fill(C,17);circle(0,0,r*i*.29);}
  for(int i=0;i<n;i++){
    float a=T*6+i*TWO_PI/n;
    float x=r*cos(a),y=8*sin(a);
    arcBolt(0,-r,x,y,1+.46*sin(a),4.4,i);
    arcBolt(x,y,0,r,1+.46*sin(a),4.4,i+20);
  }
  noFill();stroke(C);strokeWeight(1.7);circle(0,0,2*r);
  flare(0,0,10+4*sin(13*T));`,
    ],
    [
        '雷の檻',
        '#9A6EFF',
        20,
        '円周を囲む電柱',
        `// 手前と奥で太さを変える
  int n=int(param("電柱数",6,3,9));
  for(int s=-1;s<=1;s+=2){
    noFill();stroke(C);strokeWeight(2);ellipse(0,s*36,84,22);
  }
  for(int k=0;k<n;k++){
    float a=T*3.2+k*TWO_PI/n;
    float x=42*cos(a),z=sin(a);
    arcBolt(x,-36+11*z,x,36+11*z,1.5+.58*z,6,k);
    flare(x,36+11*z,4);
  }`,
    ],
    [
        '昇雷',
        '#FFBB24',
        18,
        '地を走り上方へ放電',
        `// 地面の裂け目から扇状に逆放電
  int n=int(param("枝数",6,3,9));
  float u=ease(T*3);
  for(int j=0;j<n;j++){
    float a=j/(n-1)-.5;
    float y=42-u*(91-53*abs(a)+6*sin(j));
    arcBolt(0,42,91*a*u,y,1.54,6+3*cos(j),j);
  }
  arcBolt(-52,43,52,43,1.66,4,15);
  flare(0,42,13);`,
    ],
    [
        '螺旋雷',
        '#1FFFC6',
        23,
        '絡み合う二本の放電',
        `// 二重らせんの節点を結ぶ
  float turns=param("巻き数",1.6,.7,3,.1);
  for(int side=-1;side<=1;side+=2){
    for(int i=0;i<14;i++){
      float a=turns*TWO_PI*i/14+T*11;
      float b=a+turns*TWO_PI/14;
      arcBolt(side*25*cos(a),7*i-49,side*25*cos(b),7*i-42,1.38+.5*side*sin(a),3.4,i+18*side);
    }
  }
  flare(0,0,7);`,
    ],
    [
        '雷雲連撃',
        '#678EFF',
        21,
        '雲から落ちる複数の雷',
        `// 雲底の各放電に短い時間差をつける
  int n=int(param("雷の数",5,3,7));
  noStroke();
  for(int i=0;i<23;i++){
    float x=41*sin(i*8+T),y=-33+6*cos(4*i+T*3);
    fill(lerpColor(#1F2258,C,.27+.24*cos(i+T*13)),222);circle(x,y,19+9*sin(i));
  }
  for(int k=0;k<n;k++){
    float f=(k/(n-1)-.5)*81;
    float u=sat((T-.057*k)*1.62);
    if(u<=0 || u>=1)continue;
    float y=-24+67*ease(4*u);
    arcBolt(f,-33,f+5*cos(k),y,.45+1.8*sin(PI*u),6,k+1);
    flare(f+5*cos(k),y,6*sin(PI*u));
  }`,
    ],
];
export const lightning = { helpers, presets };
