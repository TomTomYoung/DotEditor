const helpers = `
// 幾つかの面を持つ氷の柱。角度が0のとき上に伸びる
void prism(float x,float y,float a,float r,float w,float light){
  if(r<.15)return;
  push();translate(x,y);rotate(a);
  noStroke();fill(#143579);
  quad(0,0,-w,-.24*r,0,-r,w,-.19*r);
  fill(lerpColor(#1857C8,C,.46+.24*light));
  triangle(0,0,-w,-.24*r,0,-r);
  fill(lerpColor(C,#FFFFFF,.62-.24*light));
  triangle(0,-.11*r,0,-r,w,-.19*r);
  fill(#528EFF,211);triangle(0,0,-w,-.24*r,w,-.19*r);
  fill(255,174);triangle(0,-.67*r,-.62*w,-.38*r,.54*w,-.49*r);
  stroke(#D9FFFF,202);strokeWeight(.84);
  line(-w,-.24*r,0,-r);line(0,-r,w,-.19*r);
  pop();
}
void snow(float wind,int count){
  randomSeed(seed+87);
  for(int i=0;i<count;i++){
    float u=(random(1)+T*random(.6,1.43))%1;
    float x=random(-46,46)+wind*(u-.5)+sin(i+u*6)*4;
    dotLight(x,-53+106*u,random(.29,1.17)*sin(PI*u));
  }
}
`;

const presets = [
    [
        '氷柱落とし',
        '#61DFFF',
        17,
        '上空から鋭い氷柱が落下',
        `// 長い氷柱が時間差で落下し、地表で割れる
  int n=int(param("氷柱数",7,3,10));
  for(int i=0;i<n;i++){
    float x=90*i/(n-1)-45;
    float q=sat((T-.05*i)*1.6);
    float r=random(24,53)*sat((1-q)*6);
    float y=-52+98*sat(q*q*2.3);
    prism(x,max(-54,y-r),PI,min(r,54+y),7,cos(i));
    if(q>.64)flare(x,45,6*sat((1-q)*5));
  }
  snow(8,49);`,
    ],
    [
        '氷の壁',
        '#46C9F7',
        25,
        '足元から氷壁がせり出す',
        `// 中央の結晶から左右へ隆起
  int n=int(param("柱の数",9,4,12));
  for(int j=0;j<n;j++){
    float f=2*j/(n-1)-1;
    float q=ease(3.4*T-abs(f)*.85);
    float h=q*(81-32*abs(f)+9*cos(5*j));
    prism(f*41,43-.13*h,.17*f,h,12,sin(7*j));
    prism(f*43,44,.31*f,h*.46,10,cos(j));
  }
  noFill();stroke(C,164);ellipse(0,42,114,18);
  snow(-9,38);`,
    ],
    [
        '霜の六花',
        '#70EAFF',
        29,
        '枝分かれして育つ霜',
        `// 六本の主枝に、成長の遅い側枝を付ける
  int n=int(param("枝の段数",6,3,8));
  float r=50*ease(T*1.6);
  push();rotate(T*.58);
  for(int i=0;i<6;i++){
    rotate(PI/3);
    strokeWeight(3.4);stroke(C);glow(C,4);line(0,0,0,-r);
    strokeWeight(1.04);stroke(255);line(0,0,0,-r);
    for(int j=0;j<n;j++){
      float d=7+j*38/n;
      float h=(15-8*j/n)*sat((r-d)/10);
      if(h<=0)continue;
      for(int s=-1;s<=1;s+=2){
        strokeWeight(1.62);stroke(#BFFFFF);line(0,-d,s*h,-d-h);
        line(.56*s*h,-d-.56*h,s*h,-d-h*.52);
      }
    }
    prism(0,0,0,r*.67,6,.21);
  }
  pop();snow(0,24);flare(0,0,6);`,
    ],
    [
        '吹雪の渦',
        '#8CEBFF',
        20,
        '雪片を巻き上げる旋風',
        `// 高さごとに渦半径と奥行きを変える
  float speed=param("風速",2.5,1,5,.1);
  for(int i=0;i<10;i++){
    float u=(i/10+T)%1;
    float y=47-89*u,r=9+36*u;
    float a=T*speed*6+i;
    noFill();strokeWeight(1+3*sin(PI*u));
    stroke(C,169*sin(PI*u));arc(0,y,2*r,15,a,a+4.81);
    stroke(255,233*sin(PI*u));strokeWeight(1);
    arc(0,y-3,2*r,15,a+.3,a+3.7);
    prism(r*cos(a),y+6*sin(a),a+.61,11,3,sin(a));
  }
  snow(13,74);`,
    ],
    [
        '凍結球',
        '#288FFF',
        21,
        '球面を走る氷の亀裂',
        `// 内側から凍り、ひびが外へ伝わる
  float r=param("球の半径",39,22,46)*ease(T*4+.12);
  noStroke();fill(#173470);circle(0,0,2*r);
  for(int j=0;j<18;j++){
    float a=TWO_PI*j/18,b=TWO_PI*(j+1)/18;
    float x=r*cos(a),y=r*sin(a);
    fill(lerpColor(#183878,C,.42+.31*sin(j*4+T*5)));
    triangle(0,0,x,y,r*cos(b),r*sin(b));
  }
  for(int k=0;k<7;k++){
    push();rotate(k*TAU/7);
    float px=0,py=0;
    for(int j=1;j<=6;j++){
      float q=sat(2*T-j*.082);
      float x=random(-5,5)*q,y=-r*(j/6)*q;
      stroke(255,201);strokeWeight(1.26);line(px,py,x,y);
      line(x,y,x+5*q,y+q*3);px=x;py=y;
    }
    pop();
  }
  noFill();strokeWeight(2);stroke(#C3FFFF);glow(C,6);
  circle(0,0,2*r);arc(0,0,r*1.72,r*1.72,3.6,4.44);
  glow(0,0);snow(0,23);`,
    ],
    [
        '冷気の息',
        '#75E6FF',
        22,
        '扇状に広がる氷霧',
        `// 風下ほど流線間隔が広がる
  int n=int(param("流線",26,10,39));
  for(int k=0;k<n;k++){
    float u=(T*1.4+random(1))%1;
    float s=random(-1,1),x=-51+u*98,y=s*46*pow(u,1.25);
    noFill();strokeWeight(1+5*u);
    stroke(C,126*sin(PI*u));bezier(-47,0,-17,y*.04,x-14,y*1.16,x,y);
    prism(x,y,1.57+s*.5,9*sin(PI*u),2,cos(k));
    dotLight(x,y,sin(PI*u));
  }
  flare(-48,0,7);`,
    ],
    [
        '氷輪の花',
        '#6CCFFF',
        23,
        '二層の氷刃が開く',
        `// 内外で逆向きに回転
  int n=int(param("花弁",12,6,16));
  for(int i=0;i<n;i++){
    float a=TWO_PI*i/n;
    prism(0,0,a+T*1.3,(45+7*cos(i*3))*ease(T*3),9,cos(a));
  }
  for(int j=0;j<6;j++)prism(0,0,PI*j/3-T,30*ease(3*T-.43),6,-1);
  flare(0,0,8);snow(0,31);`,
    ],
    [
        '凍土の波',
        '#46D6F7',
        24,
        '地表を走る凍結前線',
        `// 氷の波紋が通った場所に杭を残す
  int n=int(param("氷の杭",16,8,22));
  float r=52*ease(T*1.47);
  noFill();stroke(C);strokeWeight(2);ellipse(0,17,2*r,r*.86);
  for(int i=0;i<n;i++){
    float a=TAU*i/n;
    float q=ease((T-i*.018)*2.2);
    float x=r*.87*cos(a),y=18+r*.42*sin(a);
    prism(x,y,.22*cos(a),random(17,41)*q,6,cos(4*a));
    dotLight(x,y,q*.89);
  }
  prism(0,22,.06,70*ease(T*3),14,.3);snow(0,18);`,
    ],
    [
        '霰の群れ',
        '#86EBFF',
        26,
        '氷粒が斜めに降り注ぐ',
        `// 角張った粒と斜めの尾
  int n=int(param("霰の数",32,10,48));
  for(int j=0;j<n;j++){
    float u=(random(1)+T*random(.9,2.1))%1;
    float x=random(-34,34)+17-34*u, y=-51+98*u;
    float r=random(2,7)*sin(PI*u);
    stroke(C,159*sin(PI*u));strokeWeight(r*.57);line(x,y,x+4*r*.36,y-r*4);
    prism(x,y+r,0,2*r,r*.74,cos(j));dotLight(x,y,r*.076);
  }
  snow(-20,28);`,
    ],
];
export const frost = { helpers, presets };
