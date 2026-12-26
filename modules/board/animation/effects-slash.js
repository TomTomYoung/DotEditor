const helpers = `
// 二次曲線の接線から法線を求め、刃先と消えていく尾の間に帯を作る
void blade(float x,float y,float hx,float hy,float ex,float ey,float width,float age,color tint){
  if(age<=0 || age>=1)return;
  float head=ease(age*2.33);
  float tail=sq(sat((age-.30)/.70));
  float size=width*pow(sin(PI*pow(age,.71)),.73);
  push();noStroke();
  for(int pass=0;pass<4;pass++){
    float left=pass==0?-.64:(pass==1?-.46:(pass==2?.05:-.92));
    float right=pass==0?.52:(pass==1?.43:(pass==2?.33:-.86));
    if(pass==0){glow(tint,6);fill(tint,127);}
    if(pass==1){glow(0,0);fill(tint,213);}
    if(pass==2)fill(#FFFFFF,253);
    if(pass==3)fill(tint,211);
    beginShape();
    for(int k=0;k<42;k++){
      float f=k<=20?k/20:(41-k)/20;
      float q=lerp(tail,head,f);
      float px=lerp(lerp(x,hx,q),lerp(hx,ex,q),q);
      float py=lerp(lerp(y,hy,q),lerp(hy,ey,q),q);
      float vx=lerp(hx-x,ex-hx,q),vy=lerp(hy-y,ey-hy,q);
      float m=size*pow(sin(PI*f),.72)*(.47+.85*f)*(k<=20?left:right)/max(1,mag(vx,vy));
      vertex(px-vy*m,py+vx*m);
    }
    endShape(CLOSE);
  }
  pop();
}
void chips(float angle,float t){
  for(int i=0;i<25;i++){
    float q=sat((t-random(0,.24))*random(1.03,1.57));
    float f=random(-1,1)*46,h=random(-33,33)*q;
    float x=cos(angle)*f-h*sin(angle);
    float y=sin(angle)*f+h*cos(angle);
    dotLight(x,y,random(.3,1.2)*sin(PI*q));
  }
}
`;

const presets = [
    [
        '袈裟斬り',
        '#34C5FF',
        18,
        '肩口から斜めに一閃',
        `// 斜めに切り下ろし、刃の後ろに細い残像を残す
  float bend=param("反り",39,4,52);
  blade(-49,-47,bend,-bend,47,49,19,T+.035,C);
  blade(-39,-49,bend+9,-bend,50,34,3,T-.032,#B4FAFF);
  chips(.77,T);`,
    ],
    [
        '水平一文字',
        '#FF9C29',
        16,
        '横に走る居合い抜き',
        `// 一瞬で引き抜いた刃の先を光らせる
  float y=param("高さ",0,-24,24);
  blade(-58,y+6,8,y-11,59,y-3,11,T+.05,C);
  blade(-47,y+12,15,y,46,y+6,2.6,T-.06,#FF482A);
  flare(-48+93*ease(2.31*T),y-3,8*sat(1-T));
  chips(0,T);`,
    ],
    [
        '十字斬り',
        '#FF4579',
        21,
        '二太刀が時間差で交差',
        `// 二撃目が一撃目を横切る
  float delay=param("二撃目",.19,.09,.38,.01);
  blade(-46,-47,6,-8,46,46,13,T+.02,C);
  blade(46,-46,-8,-7,-46,46,16,(T-delay)/(1-delay),#FFD96D);
  flare(0,-4,12*sat(1-abs(T-delay-.19)*5));
  chips(T>delay?-.78:.78,T);`,
    ],
    [
        '三連爪',
        '#C171FF',
        21,
        '三本の爪が平行に走る',
        `// 三筋の爪痕の長さと間隔をずらす
  float gap=param("間隔",14,8,17);
  for(int k=-1;k<=1;k++){
    float f=k*gap*.71;
    blade(-41+f,40+f,-44+f,-41+f,42+f,-38+f,11-abs(k)*2,T-k*.05,C);
  }
  chips(-.78,T);`,
    ],
    [
        '円月斬',
        '#12E9C4',
        26,
        '全周を切り払う回転',
        `// 刃先の角度に合わせて軌跡を巻き取る
  float r=param("半径",40,24,44);
  float a=ease(1.39*T)*TAU*1.32;
  float length=5.68*sat(2*T+.11)*sat((1-T)*2.37);
  push();rotate(a);
  for(int j=0;j<3;j++){
    noStroke();fill(j==0?C:(j==1?#E4FFFF:C),j==2?157:242);
    if(j==0)glow(C,5);else glow(0,0);
    beginShape();
    for(int k=0;k<98;k++){
      float f=k<49?k/48:(97-k)/48;
      float b=-length*f;
      float w=sin(PI*pow(f,.58))*(j==0?16:(j==1?6:1.8));
      float d=r+(j==2?9:0)+(k<49?2:-w);
      vertex(d*cos(b),d*sin(b));
    }
    endShape(CLOSE);
  }
  pop();
  for(int i=0;i<21;i++){
    float b=a-random(.12,5.6),d=r+random(-15,12);
    dotLight(d*cos(b),d*sin(b),random(.4,1.4)*sin(PI*T));
  }`,
    ],
    [
        '斬り上げ',
        '#84EE5E',
        19,
        '下から反り上がる曲線',
        `// 下端からすくい、鋭く振り上げる
  float h=param("軌道の深さ",67,36,77);
  blade(-52,16,46,h,28,-56,23,T+.04,C);
  blade(-37,27,53,49,37,-47,5,T-.065,#FFFA8B);
  chips(-.88,T);`,
    ],
    [
        '唐竹割り',
        '#FF342F',
        16,
        '真上から縦に振り下ろす',
        `// 厚い刃を振り下ろし左右に火花を散らす
  float w=param("刃幅",21,8,27);
  blade(0,-59,-6,-16,0,55,w,T+.044,C);
  for(int s=-1;s<=1;s+=2){
    blade(6*s,-46,23*s,-3,3*s,52,4,T-.04,#FFB459);
  }
  flare(0,42,13*sat(1-abs(T-.43)*5));
  chips(HALF_PI,T);`,
    ],
    [
        '燕返し',
        '#6994FF',
        25,
        '往路と復路で弧を描く',
        `// 切り抜けた先から折り返す
  float delay=param("折り返し",.28,.12,.42,.01);
  blade(-49,29,-2,-56,49,-17,14,T+.045,C);
  blade(49,-17,5,48,-49,-26,12,(T-delay)/(1-delay),#FF5FE8);
  flare(46,-17,7*sat(1-abs(T-delay)*6));
  chips(-.45,T);`,
    ],
    [
        '乱れ斬り',
        '#FFE567',
        22,
        '角度の異なる高速連撃',
        `// 斬りつける角度と中心からの距離を毎回変える
  int n=int(param("斬撃数",8,4,10));
  for(int i=0;i<n;i++){
    float q=(T-.6*i/n)/.46;
    push();rotate(random(PI)+i*2.4);
    float h=random(-19,19);
    blade(-49,h,0,random(-32,32),49,h,random(5,11),q,i%2==0?C:#FF5348);
    pop();
  }
  chips(T*7,T);`,
    ],
    [
        '双牙斬',
        '#FF7349',
        20,
        '両側から挟み切る',
        `// 二振りの曲刀が鏡像を描く
  float opening=param("開き",69,42,76);
  for(int s=-1;s<=1;s+=2){
    push();scale(s,1);
    blade(2,-51,opening,-12,1,52,16,T+.023,C);
    blade(14,-41,opening+12,-2,11,45,3.4,T-.06,#FFF4AD);
    pop();
  }
  chips(HALF_PI,T);
  flare(0,45,8*sat(1-abs(T-.39)*6));`,
    ],
];
export const slash = { helpers, presets, fps: 60 };
