const helpers = `
// 打点に向かう線と、そこから伸びる太い角。芯を残して急速に縮める
void hit(float x,float y,float angle,float r,float w,int n,color c){
  if(r<=.05)return;
  push();translate(x,y);rotate(angle);scale(1,w);
  noStroke();
  for(int p=0;p<3;p++){
    float s=p==0?1:(p==1?.81:.56);
    fill(p==0?c:(p==1?lerpColor(c,#FFFFFF,.48):#FFFFFF));
    if(p==0)glow(c,4);else glow(0,0);
    beginShape();
    for(int k=0;k<2*n;k++){
      float a=PI*k/n;
      float d=k%2==0?.79+.21*cos(7.41*k):.36+.07*sin(k*5);
      vertex(r*s*d*cos(a),r*s*d*sin(a));
    }
    endShape(CLOSE);
  }
  pop();
}
void scatter(float x,float y,float t,float reach,float bias){
  if(t<0)return;
  push();noFill();
  for(int j=0;j<23;j++){
    float a=random(TAU),q=sat(t*random(1.01,1.54));
    float d=reach*random(.59,1);
    float dx=d*(cos(a)+bias),dy=d*sin(a);
    float h=ease(q*1.6),f=h-.34*(1-q);
    if(q>=1)continue;
    stroke(C,224*(1-q));strokeWeight(2.1*(1-q));
    line(x+dx*f,y+dy*f,x+dx*h,y+dy*h);
    dotLight(x+dx*h,y+dy*h,1.17*(1-q));
  }
  pop();
}
`;
const presets = [
    [
        '正拳突き',
        '#FF9B15',
        11,
        'まっすぐ突き抜ける衝撃',
        `// 速度線が一点へ集まり、命中後は前へ抜ける
  int rays=int(param("速度線",13,6,20));
  float x=-41+52*ease(T*6);
  for(int i=0;i<rays;i++){
    float y=random(-20,20);
    stroke(C,202*sat(1.25-2*T));strokeWeight(random(.6,3));
    line(-55+random(16),y,x,y*.4);
  }
  hit(x,0,.1,40*ease(.25+5*T)*sat(1.27-2*T),.88,11,C);
  scatter(10,0,T-.09,35,.33);`,
    ],
    [
        '横殴り',
        '#FE5740',
        13,
        '横向きに潰れる打点',
        `// 左側の衝突面が扁平になり、右に押し出される
  float pushDist=param("押し込み",29,16,36);
  float x=-18+pushDist*ease(T*2.85);
  for(int j=0;j<3;j++){
    float u=sat(T*1.26-j*.07);
    noFill();stroke(C,255*(1-u));strokeWeight(4*(1-u));
    ellipse(x+8*j,0,12+15*u,106*ease(2.6*u));
  }
  hit(x-6,0,HALF_PI,45*sat(1.38-2.3*T),.5,10,C);
  scatter(x,0,T,27,.81);`,
    ],
    [
        'アッパー',
        '#FFBB45',
        15,
        '下から突き上げる打点',
        `// 先行する打点と弧状の圧力線
  float h=param("突き上げ",74,36,78);
  float q=ease(T*2.2),y=31-h*q;
  for(int j=-3;j<=3;j++){
    noFill();stroke(C,195*(1-T));strokeWeight(2+.46*j);
    bezier(-36+j*4,49,16+j*9,50,26+j*6,20,2+j*4,y);
  }
  hit(2,y,-HALF_PI,28*sat(1.36-1.65*T),1.13,9,C);
  scatter(1,y,T,20,0);`,
    ],
    [
        '叩きつけ',
        '#F8813A',
        16,
        '地面に響く重い一撃',
        `// 落下軌跡を止めて横向きに圧力を逃がす
  int count=int(param("飛び石",22,6,38));
  float v=sat(T*4.6);
  float y=-35+62*v*v;
  for(int j=-3;j<=3;j++){
    stroke(C,223*sat(1.47-3*T));strokeWeight(2.5);
    line(j*5,max(-52,y-56),j*2,y);
  }
  hit(0,y,0,(19+34*v)*sat(1.58-2*T),.53,13,C);
  float u=sat((T-.21)*1.32);
  noFill();stroke(#FFEDBC,231*(1-u));strokeWeight(2);ellipse(0,31,116*ease(2*u),26*ease(2*u));
  for(int k=0;k<count;k++){
    float x=random(-57,57)*ease(u),z=31-random(12,65)*4*u*(1-u);
    float r=random(2,6)*sin(PI*u);
    noStroke();fill(lerpColor(#AD5444,C,random(1)));triangle(x-r,z,x+r,z+r,x+r*.55,z-r);
    dotLight(x,z,sin(PI*u));
  }`,
    ],
    [
        '連打',
        '#FF7264',
        19,
        '高速で移る打点',
        `// 打点ごとに独立した収縮と飛沫
  int n=int(param("ヒット数",7,3,10));
  for(int j=0;j<n;j++){
    float q=(T-j*.69/n)/.36;
    float x=32*cos(4.3*j+1),y=31*sin(2.29*j);
    if(q<0 || q>1)continue;
    hit(x,y,j*.84,28*sat(1-q),.95,8,j%2==0?C:#FFE86F);
    scatter(x,y,q,23,0);
  }`,
    ],
    [
        '骨砕き',
        '#FFDB84',
        15,
        '打点から走るひび割れ',
        `// 打ち込んだ場所から亀裂が三段に分岐する
  int n=int(param("亀裂の数",9,5,14));
  for(int k=0;k<n;k++){
    float a=TAU*k/n+random(-.25,.25);
    push();rotate(a);
    float len=random(34,54)*ease(T*3);
    float ox=0,oy=0;
    for(int j=1;j<=7;j++){
      float x=len*j/7,y=random(-6,6);
      stroke(C);strokeWeight((8-j)*.58);line(ox,oy,x,y);
      stroke(#26172A);strokeWeight((8-j)*.33);line(ox,oy,x,y);
      if(j==4){
        stroke(C,184);strokeWeight(1.13);line(x,y,x+3,y+12);line(x+3,y+12,x+11,y+15);
      }
      ox=x;oy=y;
    }
    pop();dotLight(len*cos(a),len*sin(a),.68);
  }
  hit(0,0,T,35*sat(1.3-2.49*T),1,10,C);`,
    ],
    [
        '受け止め',
        '#5FDBFF',
        15,
        '盾で弾き返す衝撃',
        `// 多角形の防御面で火花が逆方向へ折れ返る
  int sides=int(param("盾の辺",6,4,9));
  for(int j=0;j<3;j++){
    push();translate(14+j*5,0);scale(.51,1);
    stroke(C,235-60*j);strokeWeight(2.55);
    fill(C,29);beginShape();
    for(int k=0;k<sides;k++){
      float a=TWO_PI*k/sides+.13*sin(22*T);
      vertex(44*cos(a),44*sin(a));
    }
    endShape(CLOSE);pop();
  }
  float x=-38+31*ease(T*6);
  hit(x,0,HALF_PI,36*sat(1.45-2.4*T),.69,10,#FFF39A);
  scatter(-6,0,T,33,-.57);`,
    ],
    [
        '急所打ち',
        '#FD3462',
        12,
        '一点に収束する強打',
        `// 遠くから集中線を集めて四方へ反射
  int count=int(param("集中線",29,12,50));
  for(int j=0;j<count;j++){
    push();rotate(TAU*(j+random(-.3,.3))/count);
    float a=12+38*abs(T-.24),b=random(44,59);
    noStroke();fill(C,172*(1-T));
    triangle(a,0,b,-random(1,3),b,random(1,3));pop();
  }
  hit(0,0,.4,36*sat(1.45-2.62*T),1,9,C);
  push();rotate(-.63);flare(0,0,26*sat(1-abs(T-.26)*3.4));pop();
  scatter(0,0,T-.2,49,0);`,
    ],
    [
        '挟撃',
        '#FFA139',
        14,
        '左右から同時に衝突',
        `// 両側から押しつぶし、上下へ衝撃を逃がす
  float d=param("突進距離",46,25,49)*sq(1-sat(T*3.6));
  for(int side=-1;side<=1;side+=2){
    push();scale(side,1);
    for(int j=-3;j<=3;j++){
      stroke(C,165);strokeWeight(2.1);
      line(54,7*j,6+d,j*2.2);
    }
    hit(6+d,0,HALF_PI,16+17*sat(1-d/13),.6,7,C);
    pop();
  }
  hit(0,0,HALF_PI,55*sat(1-abs(T-.31)*3.1),.33,8,#FFE196);
  scatter(0,0,T-.22,44,0);`,
    ],
    [
        '震脚',
        '#E3A16C',
        19,
        '重い踏み込みと三重の震動',
        `// 接地点を中心に三重の波と土埃が広がる
  float scaleWave=param("波の幅",112,60,116);
  for(int i=0;i<3;i++){
    float q=sat(T*1.36-.134*i);
    stroke(lerpColor(C,#FFFFFF,.3*i),250*(1-q));noFill();strokeWeight(3.2*(1-q));
    ellipse(0,13,scaleWave*ease(q),63*ease(q));
  }
  for(int k=0;k<28;k++){
    float a=TAU*k/28,q=sat(T*random(1.01,1.68));
    float x=47*cos(a)*ease(q),y=13+21*sin(a)*ease(q)-31*sin(q*PI);
    noStroke();fill(C,113*(1-q));circle(x,y,random(5,19)*sin(PI*q));
    dotLight(x,y,.78*sin(PI*q));
  }
  hit(0,13,0,31*sat(1-1.6*T),.68,13,C);`,
    ],
];
export const impact = { helpers, presets, fps: 60, symbol: '菱形' };
