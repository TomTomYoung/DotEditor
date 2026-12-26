// Each example is plain, editable sketch source. Built-in effects and user
// sketches go through the same interpreter, frame buffer and layer commit.
export const examples = [
    [
        '双星の螺旋',
        48,
        24,
        17,
        `// 星の尾を、古い位置から順に重ねる
int arms = param("星の数", 3, 1, 8);
float twist = param("巻き方", 1.15, 0.3, 2, 0.05);
color ice = picker("外側", #36DFFF);
color fire = picker("内側", #AB48FF);

void setup() {
  noStroke();
  blendMode(ADD);
}

void draw() {
  clear();
  translate(width/2, height/2);
  scale(min(width, height) / 180);
  rotate(TWO_PI * phase);
  randomSeed(seed);
  for (int a=0; a<arms; a++) {
    rotate(TWO_PI / arms);
    for (int i=110; i>=0; i--) {
      float t = i / 110;
      float r = 8 + 59 * pow(1-t, 1.6);
      float u = -TWO_PI * t * twist;
      float x = r*cos(u), y = r*sin(u);
      color c = lerpColor(fire, ice, 1-t);
      fill(c, 15);
      circle(x, y, 24 - 11*t);
      fill(c, 140 - 78*t);
      circle(x, y, 6 - 4*t);
      fill(c, random(80,240));
      circle(x+random(-10,10), y+random(-10,10),
             random(0.5, 2.5));
    }
    fill(255);
    ellipse(67, 0, 4, 30);
    ellipse(67, 0, 26, 4);
    circle(67, 0, 10);
  }
  fill(ice, 100);
  for (int r=36; r>0; r-=5) circle(0, 0, r);
  fill(255);
  circle(0, 0, 12);
}`,
    ],
    [
        '花火',
        36,
        24,
        87,
        `// 乱数を巻き戻して、同じ火花の軌跡を描く
int sparks = param("火花", 78, 10, 170);
float gravity = param("重力", 22, 0, 40);
color a = picker("中心", #FFD956);
color b = picker("外周", #FF315F);

void draw() {
  clear();
  noStroke();
  blendMode(ADD);
  translate(width/2, height*0.45);
  scale(min(width, height) / 180);
  randomSeed(seed);
  for (int i=0; i<sparks; i++) {
    float angle = random(TWO_PI);
    float speed = random(20, 72);
    color c = lerpColor(a, b, speed/72);
    for (int j=0; j<10; j++) {
      float t = max(0, progress - j*0.012);
      float r = speed * (1-pow(1-t, 4));
      float x = cos(angle)*r;
      float y = sin(angle)*r + gravity*t*t;
      float f = (1-progress)*(1-j/10);
      fill(c, f*72);
      circle(x,y, 8*f);
      fill(lerpColor(c, #FFFFFF, f), f*255);
      circle(x,y, 3*f+0.5);
    }
  }
}`,
    ],
    [
        '雷の樹',
        30,
        24,
        53,
        `// 枝ごとに角度をずらして再帰描画
int depth = param("分岐の深さ", 5, 2, 7);
float spread = param("開き", 0.5, 0.1, 1, 0.05);
color tint = picker("電光", #7253FF);

void branch(float len, int n) {
  float x=0, y=0;
  for (int k=1; k<=6; k++) {
    float u = random(-len/5, len/5);
    float v = -len * k/6;
    stroke(tint, 64);
    strokeWeight(2*n);
    line(x, y, u, v);
    stroke(lerpColor(tint, #FFFFFF, n/depth));
    strokeWeight(n*0.4);
    line(x, y, u, v);
    x=u; y=v;
  }
  if (n<=1) return;
  translate(x, y);
  for (int j=-1; j<=1; j+=2) {
    pushMatrix();
    rotate(j * random(0.4,1.4)*spread);
    branch(len*0.74, n-1);
    popMatrix();
  }
}

void draw() {
  clear();
  translate(width/2, height*0.90);
  scale(min(width,height)/190);
  randomSeed(seed + floor(frameIndex/3));
  blendMode(ADD);
  branch(48, depth);
}`,
    ],
    [
        '星の噴水',
        60,
        30,
        271,
        `// setup で初期化した配列を次のコマに引き継ぐ
int n = param("粒子数", 108, 8, 220);
float g = param("重力", 0.15, 0.08, 0.3, 0.01);
color c = picker("水の色", #37BFFF);
float[] x = new float[n];
float[] y = new float[n];
float[] vx = new float[n];
float[] vy = new float[n];

void launch(int i) {
  x[i]=0; y[i]=0;
  vx[i]=random(-1.1,1.1);
  vy[i]=-sqrt(2*g*random(42,138));
}

void setup() {
  for(int i=0; i<n; i++) launch(i);
  blendMode(ADD);
  noStroke();
}

void draw() {
  clear();
  translate(width/2, height*0.915);
  scale(min(width,height)/185);
  for(int i=0; i<n; i++) {
    if (i>frameCount*6) continue;
    x[i]+=vx[i];
    y[i]+=vy[i];
    vy[i]+=g;
    if(y[i]>0) launch(i);
    fill(c,50);
    circle(x[i],y[i],9);
    fill(c,240);
    circle(x[i],y[i],4);
    fill(255);
    circle(x[i],y[i],2);
  }
}`,
    ],
    [
        '焔のゆらぎ',
        36,
        24,
        73,
        `// なめらかなノイズで火の輪郭を揺らす
float sway=param("揺らぎ", 23, 0, 38);
int columns=param("細かさ", 44, 12, 72);
color edge=picker("炎", #FF391A);
color core=picker("芯", #FFE843);

void draw() {
  clear();
  noStroke();
  translate(width/2,height*0.86);
  scale(min(width,height)/180);
  float a=TWO_PI*phase;
  for(int j=0; j<7; j++) {
    float k=j/7;
    fill(lerpColor(edge, core, k), 130+100*k);
    beginShape();
    for(int i=0; i<=columns; i++) {
      float u=i/columns;
      float n=noise(u*7, cos(a)+j*0.2, sin(a));
      float h=sin(PI*u)*(70+88*n)*(1-k);
      float wind=noise(h/36,cos(a),sin(a));
      vertex((u-0.5)*96*(1-k*0.65)
          + (wind-0.5)*sway*h/54, -h);
    }
    vertex(0,12-10*k);
    endShape(CLOSE);
  }
}`,
    ],
    [
        '星環の魔法陣',
        60,
        30,
        203,
        `// 多角形の頂点を飛ばしながら結ぶ
int n=param("頂点", 9, 5, 17);
int skip=param("飛ばす数", 3, 1, 6);
color ring=picker("外輪", #FFAC37);
color gem=picker("結晶", #26FFF4);

void draw() {
  clear();
  translate(width/2,height/2);
  scale(min(width,height)/182);
  rotate(phase*TWO_PI);
  noFill();
  blendMode(ADD);
  strokeWeight(1.4);
  stroke(ring);
  glow(ring, 5);
  circle(0,0,156);
  circle(0,0,138);
  circle(0,0,68);
  for(int i=0;i<72;i++) {
    rotate(TWO_PI/72);
    line(0,72,0, i%3==0 ? 78 : 74);
  }
  for(int i=0;i<n;i++) {
    rotate(TWO_PI/n);
    float a=TWO_PI*skip/n;
    stroke(ring);
    line(64,0,64*cos(a),64*sin(a));
    stroke(gem);
    quad(54,0,64,-4,74,0,64,4);
  }
  rotate(-phase*TWO_PI*2);
  glow(gem, 8);
  for(int i=0;i<6;i++) {
    rotate(PI/3);
    triangle(0,0,24,-6,24,6);
  }
}`,
    ],
    [
        '誘爆',
        36,
        24,
        73,
        `// 元の15コマの爆発を配置して時間をずらす
int count=param("爆発の数", 8, 2, 20);
float radius=param("広がり", 42, 0, 54);
float sizePx=param("大きさ", 78, 26, 100);

void draw() {
  clear();
  randomSeed(seed);
  translate(width/2,height/2);
  scale(min(width,height)/192);
  for(int i=0; i<count; i++) {
    float a=TWO_PI*i/count;
    float r=radius*random(0.52,1);
    float start=0.54*i/count;
    explosion(r*cos(a), r*sin(a), sizePx,
              (progress-start)/0.42);
  }
  explosion(0, 0, 1.5*sizePx, (progress-0.4)/0.6);
}`,
    ],
    [
        '基本の円',
        36,
        24,
        1,
        `// 半径を変えて動きを確認
float r = param("半径", 40, 0, 54);
color c = picker("色", #FFAE54);

void setup() {
  noStroke();
  fill(c);
}

void draw() {
  clear();
  translate(width/2, height/2);
  rotate(TWO_PI * phase);
  circle(r, 0, 16);
}`,
    ],
    [
        '新規スケッチ',
        24,
        20,
        1,
        `void setup() {
  noStroke();
}

void draw() {
  clear();
  fill(255);
  circle(width/2, height/2, 24);
}`,
    ],
].map(([name, count, fps, seed, code]) => ({ name, code, count, fps, seed, w: 128, h: 128, values: {} }));
