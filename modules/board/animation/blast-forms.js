// Processing bodies for the flame and smoke graph. Energies cool independently.
const fragments = `// 爆心から尾を引く火片。それぞれの着火時刻と冷却速度をずらす
  int count=int(param("破片数",13,6,21));
  float radius=param("飛距離",53,28,55);
  puff(0,0,26*ease(.24+t*5)*pow(1-t,.84),1.6-t*2.48);
  for(int i=0;i<count;i++){
    float a=(i+random(-.35,.35))*TWO_PI/count;
    float d=random(.65,1)*radius;
    float speed=random(1.13,1.72);
    float size=random(4,9);
    for(int j=0;j<9;j++){
      float u=sat(t*speed-j*.038);
      float h=1-j/10;
      if(u<=0)continue;
      float x=d*ease(u*1.49)*cos(a);
      float y=d*ease(u*1.49)*sin(a)+10*u*u;
      puff(x,y,size*sqrt(1-u)*h,1.48-1.37*u-.122*j);
      if(j==0){
        noStroke();fill(255,255*(1-u));circle(x,y,size*(1-u));
      }
    }
  }
  sparks(0,0,t,74,57,5,c,185);
  flash(0,0,25*sat(1-t*5),c);`;

const ground = `// 着弾直後に地面を押し広げ、炎の間から土塊が跳ね上がる
  float reach=param("噴き上げ",73,38,83);
  int rubble=int(param("土塊",36,6,44));
  float u=ease(t*3);
  puff(0,31,21*(1-t),1.6-2.5*t);
  for(int i=0;i<33;i++){
    float a=random(-1,1);
    float b=sat(t*random(1.07,1.72));
    float x=a*44*u, y=35-u*reach*random(.35,1)*(1-.93*abs(a));
    for(int k=0;k<4;k++){
      float f=1-.22*k;
      puff(x*f,35+(y-35)*f,(8+4*f)*sqrt(1-b),1.27-1.9*b+.09*k);
    }
  }
  for(int j=0;j<rubble;j++){
    float q=sat(t*random(1,2));
    float x=53*random(-1,1)*q;
    float y=36-4*random(25,reach+9)*q*(1-q);
    float s=random(1.2,4)*sqrt(1-q);
    if(q>=1)continue;
    push();translate(x,y);rotate(j+q*9);noStroke();
    fill(#452D26);quad(-s,-s,1.4*s,0,s,s,-s,1.1*s);
    fill(#FFBC69);triangle(-s,-s,s,0,-s,0);pop();
  }
  push();translate(0,33);scale(1,.43);
  flash(0,0,26*sat(1-3*t),c);pop();`;

const double = `// 最初の火球の外側で二段目が一斉に爆発
  float delay=param("再爆発",.31,.16,.48,.01);
  int count=int(param("外周の爆心",7,4,10));
  for(int k=0;k<=count;k++){
    float a=TWO_PI*k/count+.22;
    float q=k==0?t/.68:(t-delay)/(.99-delay);
    if(q<0 || q>=1)continue;
    float d=k==0?0:18+18*ease(q*2.1);
    float x=d*cos(a),y=d*sin(a);
    float r=k==0?30:16;
    puff(x,y,r*ease(.24+4*q)*sqrt(1-q),1.74-2.47*q);
    for(int i=0;i<10;i++){
      float f=i*TWO_PI/10;
      float dist=r*ease(q*3)*random(.55,.99);
      puff(x+dist*cos(f),y+dist*sin(f)-6*q,r*.53*sqrt(1-q),random(.91,1.32)-1.47*q);
    }
    flash(x,y,r*.66*sat(1-3*q),c);
  }
  sparks(0,0,t,59,53,5,c,66);`;

const rolling = `// 横へ走る爆風。後方に高温の芯と低い煙の尾が残る
  float spread=param("開き",.51,.15,.72,.01);
  float speed=param("初速",2.2,1.3,3,.1);
  float x= -39+77*ease(t*speed);
  for(int j=0;j<57;j++){
    float s=random(.05,1);
    float q=sat(t*random(1.04,1.38));
    float a=random(-spread,spread);
    float d=(x+39)*s;
    puff(-38+d*cos(a),d*sin(a)-q*9,random(6,16)*pow(1-q,.56),.96+.65*s-q*1.8);
  }
  for(int i=0;i<21;i++){
    float h=random(.57,1.17),y=(x+39)*random(-spread,spread);
    float p=-39+(x+39)*h;
    stroke(c,220*sat(1-1.4*t));strokeWeight(random(.5,2));
    line(p,y,p-24*ease(t*5),y*.76);
  }
  puff(x,0,22*ease(.26+4*t)*(1-t),1.57-t*2);
  flash(-34,0,12*sat(1-4*t),c);`;

const shell = `// 中心から急膨張した火球の殻が、ドーナツ状に裂ける
  float radius=param("爆炎半径",44,26,46);
  float split=param("破裂時刻",.23,.13,.4,.01);
  float u=sat((t-split)/(1-split));
  float r=radius*ease(t*2.4);
  puff(0,0,34*ease(.2+t*5)*sat(1-u*5),1.74-2.9*t);
  for(int i=0;i<42;i++){
    float a=i*TWO_PI/42;
    float d=r*random(.88,1.08);
    float s=pow(sat(1-u*random(1,1.77)),.58);
    float size=12+9*sat(1-4*u);
    puff(d*cos(a),d*sin(a),size*s,random(.94,1.4)-1.4*u);
  }
  noFill();strokeWeight(1.6);stroke(c,190*sat(1-t*1.8));
  circle(0,0,120*ease(t*2.1));
  sparks(0,0,t,49,59,1,c,29);flash(0,0,22*sat(1-t*6),c);`;

const aerial = `// 上空から飛来する光点が中央で炸裂。残り火は弧を描いて落下
  float hit=param("着火時刻",.22,.1,.35,.01);
  int trails=int(param("火の尾",12,5,16));
  float q=sat(t/hit);
  for(int k=0;k<10;k++){
    float a=max(0,q-.037*k);
    puff(-42+42*a,-52+43*a,4*(1-k*.08)*sat(1-3*(t-hit)),1.43-.098*k-2*(t-hit));
  }
  float age=sat((t-hit)/(1-hit));
  if(t<hit) flash(-42+42*q,-52+43*q,5,c);
  else{
    puff(0,-9,28*ease(.28+age*6)*(1-age),1.61-2.4*age);
    for(int j=0;j<trails;j++){
      float vx=random(-52,52),vy=random(-43,-15);
      for(int i=0;i<10;i++){
        float u=sat(age-i*.019);
        if(u<=0)continue;
        puff(vx*ease(1.29*u),-9+vy*ease(1.7*u)+82*u*u,
             (8-.64*i)*sqrt(1-u),1.4-.096*i-1.01*u);
      }
    }
    sparks(0,-9,age,55,53,19,c,40);
    flash(0,-9,25*sat(1-5*age),c);
  }`;

const fuel = `// 油煙を左右に巻き上げ、下に濃い炎を残す
  int count=int(param("火球の数",28,12,42));
  float lift=param("吹き上がり",31,13,35);
  for(int j=0;j<count;j++){
    float s=random(-1,1);
    float q=sat((t-random(0,.095))*random(1.14,1.44));
    float a=4*q+abs(s)*2;
    float d=ease(q*3.5);
    float x=35*s*d+sin(a)*8*s;
    float y=18-d*(lift*random(.5,1.15)+14*(1-abs(s)))+11*cos(a);
    float r=random(14,23)*ease(q*5)*pow(1-q,.34);
    puff(x,y,r,random(.98,1.3)-q*1.63);
    puff(x,22-(31-y)*.46,r*.79,1.28-q*1.13);
  }
  for(int k=0;k<26;k++){
    float a=TWO_PI*k/26;
    float r=49*ease(2.95*t);
    puff(r*cos(a),27+11*sin(a),random(6,11)*sqrt(1-t),1.18-2.4*t);
  }
  sparks(0,14,t,62,48,5,c,47);
  flash(0,17,22*sat(1-t*4),c);`;

export const blastForms = [
    ['破片爆発', fragments, '#ff5c07', '#4b4259', '#FFD781', 1.18, '加算', 13, '火片が尾を引いて飛散'],
    ['地表爆発', ground, '#ff5415', '#765347', '#FFB14E', 1.12, '通常', 13, '土塊と爆炎を噴き上げる'],
    ['二段爆発', double, '#ff4909', '#503b50', '#FFE158', 1.03, '加算', 22, '外周で一斉に誘爆'],
    ['横向き爆発', rolling, '#ff3814', '#70464a', '#FFBB53', 1.06, '加算', 15, '右へ走る爆風と煙'],
    ['爆炎の殻', shell, '#ff750b', '#6d4144', '#FFD876', 1.24, '加算', 18, '膨らんだ火球が裂ける'],
    ['空中炸裂', aerial, '#ff440d', '#675862', '#FFA049', 0.98, '加算', 25, '飛来して炸裂、火の雨'],
    ['油槽爆発', fuel, '#ff3603', '#453a43', '#FF9936', 1.34, '加算', 17, '巻き上がる炎と油煙'],
];
