// All coordinates and timings in these sketches are authored in a 128px square at 60 Hz.
// The exported .nodes.json contains the complete sketch, including its drawing primitives.
const common = `
color ink, light=#FFFFFF;
float weight, t, end, after;
float unit(float q){return constrain(q,0,1);}
float out(float q){return 1-sq(1-unit(q));}

// A four-point glint, or a short tapered impulse along a local axis.
void glint(float x,float y,float r,float a,color c){
  if(r<.3)return;
  push(); translate(x,y); rotate(a); fill(c);
  beginShape();
  for(int i=0;i<8;i++){
    float d=i%2==0?r:r*.21;
    vertex(cos(i*QUARTER_PI)*d,sin(i*QUARTER_PI)*d);
  }
  endShape(CLOSE); pop();
}
void pointRay(float x,float y,float a,float start,float tip,float w,color c){
  if(w<.13 || tip<=start)return;
  push(); translate(x,y); rotate(a); fill(c);
  float m=lerp(start,tip,.30);
  quad(start,0,m,-w,tip,0,m,w); pop();
}
`;

// A moving segment of a quadratic Bézier, with a cutting edge and a coloured bevel.
// Leading and trailing ends are timed separately, so a cut exits along its path.
const blade = `
void sweep(float ax,float ay,float bx,float by,float cx,float cy,
           float head,float tail,float w,color edge,color core){
  float h=unit(head), l=unit(tail);
  if(h<=l || w<=.18)return;
  for(int pass=0;pass<2;pass++){
    fill(pass==0?edge:core);
    beginShape();
    for(int k=0;k<50;k++){
      float v=(k<25?k:49-k)/24;
      float q=lerp(l,h,v), d=1-q;
      float x=d*d*ax+2*d*q*bx+q*q*cx;
      float y=d*d*ay+2*d*q*by+q*q*cy;
      float dx=d*(bx-ax)+q*(cx-bx),dy=d*(by-ay)+q*(cy-by);
      float profile=4*v*(1-v)*(.50+.88*v);
      float side=k<25?-.42:(pass==0?.58:.21);
      float m=side*w*profile/max(.01,mag(dx,dy));
      vertex(x-dy*m,y+dx*m);
    }
    endShape(CLOSE);
  }
}
`;

const slashes = [
    // name, hint, colour, frames, contact frame, hold, recoil x/y, sketch
    [
        '抜き一閃',
        '横一線に抜き切る',
        '#62EEFF',
        12,
        2,
        1,
        1,
        0,
        `
  float h=out((t+.4)/3), cut=sq(after);
  float w=weight*(1-after)*(t<2?2+2*t:6);
  sweep(-59,3,-1,-1,59,-4,h,cut,w,ink,light);
  float p=unit(1-abs(t-2)/3);
  glint(lerp(-56,42,h),-3,15*p,.16,ink);
  glint(lerp(-56,42,h),-3,10*p,.16,light);`,
    ],
    [
        '青月',
        '刃の腹を大きく見せる',
        '#3086FF',
        18,
        4,
        2,
        0.8,
        0.65,
        `
  float h=out((t+.36)/6), l=pow(after,1.6);
  float w=weight*(1-sq(after))*out((t+1)/5);
  sweep(-48,-35,46,-49,40,44,h,l,21*w,ink,light);
  sweep(-27,-38,46,-50,46,24,h-.10,l+.08,2.5*w,ink,ink);`,
    ],
    [
        '逆薙ぎ',
        '下からすくい上げる',
        '#34EDA7',
        16,
        3,
        2,
        0.68,
        -0.87,
        `
  float h=out((t+.65)/5), l=out(after*.73)*1.1;
  float w=weight*out((t+1)/3)*(1-after);
  sweep(-55,13,10,53,37,-48,h,l,15*w,ink,light);
  if(t>=3)pointRay(12,5,-.93,8+32*after,46,2*w,light);`,
    ],
    [
        '真っ二つ',
        '重い縦斬りを一度止める',
        '#FF493C',
        18,
        3,
        3,
        0,
        1,
        `
  float h=unit(.08+.22*t+.022*sq(t)), l=out(after);
  float w=weight*(1-after)*out((t+.25)/3);
  sweep(-3,-59,-1,-26,2,59,h,l,19*w,ink,light);
  if(t>=3){
    for(int i=-1;i<=1;i+=2)
      pointRay(2,20,HALF_PI-i*.57,5+30*l,35,3*w,ink);
  }`,
    ],
    [
        '燕折り',
        '先端で角度を変えて返す',
        '#FFAD31',
        20,
        6,
        2,
        -1,
        0.27,
        `
  float h=out((t+.4)/3.6), r=out((t-3.2)/3.6);
  float l=out(unit((t-4)/7)), v=weight*(1-after);
  sweep(-41,-37,13,-21,49,-6,h,l,10*v*(1-l),ink,light);
  sweep(49,-6,25,30,-53,26,r,sq(after),14*v*r,ink,light);
  glint(48,-6,10*unit(1-abs(t-3.5)/2),0,light);`,
    ],
    [
        '円抜き',
        '一周して弧がほどける',
        '#45E2DC',
        21,
        5,
        1,
        -1,
        0,
        `
  float h=out((t+.4)/8),len=5.84*h*(1-sq(after));
  float turn=-1.85+TAU*h+.96*after;
  for(int b=0;b<2;b++){
    fill(b==0?ink:light);
    beginShape();
    for(int k=0;k<98;k++){
      float q=(k<=48?k:97-k)/48;
      float a=turn-q*len;
      float w=(k<=48?0:(b==0?17:10))*weight;
      float radius=45-9*q-w*sq(sin(PI*pow(q,.65)))*(1-after);
      vertex(radius*cos(a),radius*sin(a));
    }
    endShape(CLOSE);
  }`,
    ],
    [
        '二枚刃',
        '二筋がわずかにずれて走る',
        '#AC88FF',
        16,
        4,
        1,
        -0.65,
        0.85,
        `
  for(int i=0;i<2;i++){
    float h=out((t+.5-i*1.6)/4), l=unit((t-4-i)/(end-4-i));
    float d=i*15;
    sweep(28+d,-49+i*10,5+d,2,-49+d,35+i*10,h,l,(12-3*i)*weight*(1-l)*h,ink,light);
  }`,
    ],
    [
        '刺突',
        '細い穂先が一気に伸びる',
        '#FFE162',
        13,
        2,
        2,
        1,
        -0.06,
        `
  rotate(-.13);
  float h=unit((t+.5)/3), l=out(after);
  float tip=-45+103*h,base=lerp(-55,tip,l);
  float w=weight*11*h*(1-after);
  fill(ink);quad(base,0,tip-26*h*(1-l),-w,tip,0,tip-26*h*(1-l),w);
  fill(light);quad(base,0,lerp(base,tip,.66),-w*.54,tip,0,lerp(base,tip,.66),w*.54);
  if(t>=2)for(int s=-1;s<=1;s+=2)
    pointRay(14,0,s*.5+PI,3+32*l,38,2.5*(1-l),ink);`,
    ],
    [
        '交差斬',
        '一太刀目を残して交差',
        '#FF5577',
        21,
        7,
        2,
        -0.8,
        0.8,
        `
  float a=out((t+.3)/4), b=out((t-4)/3.6);
  float w=weight*(1-after);
  sweep(-42,-42,14,-1,39,43,a,sq(after),a*w*(14-7*b),ink,light);
  sweep(44,-39,9,6,-43,42,b,sq(after),b*w*15,ink,light);
  glint(4,2,13*unit(1-abs(t-7)/3),0,light);`,
    ],
    [
        '影鎌',
        '黒い鎌が内側へ巻き込む',
        '#F159FF',
        22,
        5,
        3,
        0.84,
        -0.66,
        `
  float h=out((t+.58)/7), l=sq(after);
  float w=weight*(1-after)*out((t+1)/5);
  sweep(43,34,-84,35,-17,-54,h,l,24*w,ink,#180E32);
  sweep(40,36,-94,36,-17,-54,h,l,3.5*w,light,light);
  if(t>3)glint(-29,7,14*unit(1-abs(t-5)/4),-.17,light);`,
    ],
];

// Strikes compress at contact, then open negative space in the centre.
// Detached strokes lose length as they travel instead of fading in place.
const punch = `
void snap(float x,float y,int n,float a,float radius,float waist,float aspect,color c){
  if(radius<.25)return;
  push();translate(x,y);rotate(a);scale(1,aspect);
  for(int layer=0;layer<2;layer++){
    fill(layer==0?c:light);
    beginShape();
    for(int i=0;i<2*n;i++){
      float angle=i*PI/n;
      float d=i%2==0?(.89+.11*cos(i*2.3)):waist;
      float r=d*radius*(layer==0?1:.64);
      vertex(r*cos(angle),r*sin(angle));
    }
    endShape(CLOSE);
  }
  pop();
}
void ring(float x,float y,float r,float width,float aspect,color c){
  if(width<.18 || r<1)return;
  push();translate(x,y);scale(1,aspect);noFill();stroke(c);
  strokeWeight(width);circle(0,0,2*r);pop();
}
`;
const hits = [
    [
        '小突き',
        '小さく鋭い一発',
        '#FFB521',
        12,
        1,
        1,
        0.66,
        0,
        `
  float q=out(after), v=unit(.32+t);
  snap(0,0,4,-.27,30*v*weight*(1-q),.27,1,ink);
  for(int i=0;i<4;i++)
    pointRay(0,0,-.27+i*HALF_PI,7+33*q,41*v,2.7*(1-after),i%2==0?ink:light);`,
    ],
    [
        '弾き',
        '芯が消えて輪だけが残る',
        '#40CEFF',
        16,
        2,
        1,
        0.52,
        -0.43,
        `
  float q=out(after), r=9+36*q;
  if(t>=2)ring(0,0,r,8*weight*(1-q),1,ink);
  glint(0,0,37*out((t+.4)/2.4)*(1-q),.12,light);
  if(t>=2)for(int i=0;i<4;i++)
    pointRay(0,0,QUARTER_PI+i*HALF_PI,8+42*q,32+18*q,2.8*(1-after),ink);`,
    ],
    [
        '打ち抜き',
        '打点が右へ突き抜ける',
        '#FF7444',
        15,
        2,
        2,
        1,
        0,
        `
  float u=out((t+.4)/2.4), q=out(after);
  float x=-29+37*u+24*q;
  for(int i=-1;i<=1;i++)
    pointRay(x,0,PI+i*.22,5+41*q,22+34*u,3.5*(1-after),i==0?light:ink);
  snap(x,0,6,0,38*weight*(1-q)*u,.39,1.14,ink);
  if(t>=2)for(int i=-1;i<=1;i+=2)
    pointRay(x,0,i*.54,8+17*q,26,4*(1-after),ink);`,
    ],
    [
        '鉄槌',
        '真下へ潰して横に逃がす',
        '#FF9933',
        21,
        4,
        3,
        0,
        1,
        `
  float q=out(after), v=unit((t+.6)/4.4);
  float y=-37+54*sq(v);
  pointRay(0,y,-HALF_PI,54*q,16+38*v,9*weight*(1-q),ink);
  pointRay(0,y,-HALF_PI,54*q,16+38*v,4*weight*(1-q),light);
  if(t>=4){
    snap(0,17,6,.02,46*(1-q),.45,.52,ink);
    ring(0,19,13+40*q,6*weight*(1-q),.22,light);
    for(int s=-1;s<=1;s+=2)
      pointRay(0,17,-HALF_PI+s*1.04,8+40*q,52,5*(1-after),ink);
  }`,
    ],
    [
        '芯砕き',
        '重い一発、短い静止',
        '#FF3D38',
        20,
        2,
        4,
        1,
        -0.2,
        `
  float q=out(after), r=unit((t+.5)/2.5);
  if(t<2){fill(ink);circle(0,0,24*r);}
  snap(0,0,7,-.27,min(60,53*weight)*(1-q)*r,.36,1,ink);
  if(t>=2){
    for(int j=0;j<5;j++)
      pointRay(0,0,j*TAU/5+.21,18+38*q,55,4.5*(1-after),ink);
    glint(0,0,37*(1-q),.35,light);
  }`,
    ],
    [
        'かち上げ',
        '縦に伸びながら跳ねる',
        '#FFD040',
        17,
        3,
        2,
        0.24,
        -1,
        `
  float q=out(after), v=out((t+.3)/3.3);
  float y=32-39*v-26*q;
  pointRay(0,y,HALF_PI+.17,4+46*q,16+35*v,10*weight*(1-q),ink);
  pointRay(0,y,HALF_PI+.17,4+46*q,16+35*v,4*(1-q),light);
  snap(0,y,5,-HALF_PI,34*weight*v*(1-q),.37,.87,ink);
  if(t>=3)for(int s=-1;s<=1;s+=2)
    pointRay(s*18,12,-HALF_PI+s*.24,-22+50*q,26+19*q,3*(1-q),ink);`,
    ],
    [
        '受け流し',
        '硬い面から火花が返る',
        '#5BFBDD',
        16,
        2,
        2,
        -0.52,
        0.05,
        `
  float q=out(after),u=out((t+.3)/2.3);
  push();translate(5-23*(1-u),0);rotate(.23);
  float h=51*u*(1-sq(after));
  fill(ink);quad(-6,0,0,-h,2,0,0,h);
  fill(light);quad(-3,0,0,-h,1,0,0,h);
  pop();
  if(t>=2)for(int j=-1;j<=1;j++){
    float a=PI+.23+j*.81;
    pointRay(4,0,a,49*q,53,5.5*weight*(1-after),j==0?light:ink);
  }
  glint(4,0,18*u*(1-q),.22,light);`,
    ],
    [
        'ワンツー',
        '小さく当てて深く入れる',
        '#FF806A',
        22,
        8,
        2,
        1,
        -0.25,
        `
  float first=unit((t-1)/8), q=out(after);
  snap(-16,-10,5,-.24,33*weight*unit(t+.35)*(1-out(first)),.31,1,#FFD966);
  for(int i=0;i<3;i++)
    pointRay(-16,-10,i*TAU/3,33*out(first),34,3*(1-first),#FFD966);
  if(t>5){
    float v=out((t-5)/3);
    snap(11,5,6,.34,42*weight*(1-q)*v,.34,1,ink);
    for(int j=0;j<4;j++)
      pointRay(11,5,j*HALF_PI+.33,5+42*q,47*v,3*(1-after),ink);
  }`,
    ],
    [
        '砕け散り',
        '四片が回転して飛ぶ',
        '#8F9EFF',
        20,
        3,
        2,
        0.8,
        0.6,
        `
  float q=out(after), s=out((t+.5)/3.5);
  for(int i=0;i<4;i++){
    push();rotate(QUARTER_PI+i*HALF_PI);
    translate((13+33*q)*s,0);rotate((i%2==0?1:-1)*q*1.3);
    float w=weight*14*s*(1-after);
    fill(ink);quad(-w,0,-w*.2,-w*.81,w,0,0,w*.81);
    fill(light);triangle(-w,0,-w*.2,-w*.81,w,0);
    pop();
  }
  glint(0,0,44*s*(1-q),.02,light);`,
    ],
    [
        '寸勁',
        '一点から左右に圧が走る',
        '#FFCB47',
        19,
        2,
        3,
        1,
        0,
        `
  float q=out(after);
  if(t<2){ring(0,0,19-7*t,3,1,ink);glint(0,0,5+2*t,0,light);}
  else{
    float w=weight*(1-q);
    fill(light);circle(0,0,26*(1-q));
    for(int i=0;i<2;i++){
      push();rotate(i*PI);
      pointRay(0,0,0,48*q,56,6*w,light);
      pointRay(0,0,.17,38*q,39,2*w,ink);
      pointRay(0,0,-.17,38*q,39,2*w,ink);
      pop();
    }
    ring(0,0,16+29*q,5*weight*pow(1-q,.72),1-.57*q,ink);
  }`,
    ],
];

// Two-stage moves also make the target recoil on the lighter first contact.
const firstContact = { 交差斬: 2, ワンツー: 1 };
export const quickPoses = {};
export function makeStrikes(graphOf) {
    function build(helpers, [name, hint, color, count, contact, stop, dx, dy, body]) {
        // The release is retimed to keep the total clip length constant.
        const code =
            common +
            helpers +
            `
void draw(){
  clear(); noStroke();
  ink=picker("主色",${color});
  weight=param("太さ",100,55,125)/100;
  float rotation=param("角度",0,-180,180);
  float hold=param("止め",${stop},0,5);
  float clock=progress*${count - 1};
  float hit=${contact};
  if(abs(clock-hit)<.00001)clock=hit;
  end=${count - 1 - stop};
  after=unit((clock-hit-hold)/(${count - 1}-hit-hold));
  t=clock<hit ? clock : hit+after*(end-hit);
  if(progress>=1)return;
  translate(width/2,height/2);
  scale(min(width,height)/128);
  rotate(radians(rotation));
  ${body.trim()}
}`;
        const g = graphOf(
            name,
            [
                ['script', 0, 0, {}, code],
                ['output', 270, 42],
            ],
            [[1, '画像', 2, '画像']],
            count,
        );
        g.fps = 60;
        quickPoses[name] = [contact, hint, stop, dx, dy, firstContact[name]];
        return g;
    }
    return {
        quickSlash: slashes.map((item) => build(blade, item)),
        quickHit: hits.map((item) => build(punch, item)),
    };
}
