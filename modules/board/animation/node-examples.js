import { makeStrikes } from './quick-strikes.js';
import { makeEffects } from './node-effects.js';
import { makeNode } from './node-model.js';
import { examples } from './sketch-examples.js';
import { extraGraphs } from './node-samples.js';

export const starCode = `// 中心を原点に、光の軌道と星を別々に作る
void draw() {
  clear();
  float r = param("半径",43,5,54);
  float t = TWO_PI * phase;
  float s = min(width, height) / 128;
  int n = int(param("頂点",9,3,24));
  translate(width/2, height/2);
  scale(s);
  rotate(t);
  noFill();
  blendMode(ADD);
  stroke(#347CFF, 145);
  glow(#1780FF, 5);
  strokeWeight(0.8);
  for (int j=0; j<4; j++) {
    beginShape();
    for (int i=0; i<240; i++) {
      float a = i*TWO_PI/240;
      float d = (r-9) * (0.73+0.23*cos(n*a+t*2+j*0.4));
      vertex(d*cos(a),d*sin(a));
    }
    endShape(CLOSE);
  }
  for (int k=0; k<n; k++) {
    float a = k*TWO_PI/n;
    float d = r+3*cos(3*t);
    stroke(#FFC474, 160);
    line(d*cos(a), d*sin(a), d*cos(a+2*TWO_PI/n), d*sin(a+2*TWO_PI/n));
    outPoint("星の位置", s*d*cos(a+t), s*d*sin(a+t),
             1+0.28*sin(t*3+a*2));
  }
  stroke(#FFE099);
  circle(0,0,2*d2(r,t));
  circle(0,0,2*d2(r,t)+5);
  stroke(#66FFFF);
  circle(0,0,18+4*sin(2*t));
  noStroke();
  fill(#A9FFFF);
  ellipse(0,0,25,3);
  ellipse(0,0,3,25);
  outColor("星の色",lerpColor(#48FCFF,#FFB1EC,0.5+0.5*sin(t)));
  outNumber("光の幅", s*(13+4*cos(3*t)));
}
float d2(float r, float t) {
  return r+3*cos(3*t);
}`;
const dust = `// ひとつの点群から、別の画像を2枚出力
void draw() {
  clear();
  translate(width/2,height/2);
  blendMode(ADD);
  noStroke();
  for(int i=0;i<pointCount("粒子");i++){
    float x=pointX("粒子",i);
    float y=pointY("粒子",i);
    fill(#AC43FF,80);
    circle(x,y,10);
  }
  outImage("光の粒");
  clear();
  for(int i=0;i<pointCount("粒子");i++){
    float x=pointX("粒子",i);
    float y=pointY("粒子",i);
    fill(#7AFFFF);
    ellipse(x,y,2,7);
    ellipse(x,y,7,2);
  }
  outImage("十字の星");
}`;
const sizes = `// 配列とベクトルを同時に出す
float[] sizes = new float[64];
void draw(){
  float t=TWO_PI*phase;
  for(int i=0;i<64;i++){
    sizes[i]=0.7+0.55*sin(t*2+i*0.41);
  }
  outList("波",sizes);
  outVector("変位",6*cos(t),6*sin(t));
}`;
export function graphOf(name, nodes, links, count = 48) {
    return {
        version: 1,
        name,
        w: 128,
        h: 128,
        count,
        fps: 24,
        seed: 17,
        nodes: nodes.map((args, i) => makeNode(i + 1, ...args)),
        links,
    };
}
export function fromSketch(recipe) {
    const g = graphOf(
        recipe.name,
        [
            ['script', 0, 0, recipe.values, recipe.code],
            ['output', 280, 45],
        ],
        [[1, '画像', 2, '画像']],
    );
    for (const k of ['w', 'h', 'fps', 'seed', 'count']) g[k] = recipe[k];
    return g;
}
export const sampleGraphs = extraGraphs(graphOf);
export const { groups: effectGroups, other: otherGraphs } = makeEffects(graphOf);
export const explosionGraphs = effectGroups.explosions;
export const quickGroups = makeStrikes(graphOf);
export const groupNames = {
    explosions: '爆発',
    lightning: '雷',
    frost: '冷気',
    slash: '斬撃',
    impact: '打撃',
    originals: '作例',
    quickSlash: 'シンプル斬撃',
    quickHit: 'シンプル打撃',
};
export const sampleGroups = { ...effectGroups, originals: sampleGraphs, ...quickGroups };
export function groupOf(graph) {
    return Object.keys(sampleGroups).find((key) => sampleGroups[key].includes(graph));
}
export const graphExamples = [
    graphOf(
        '星の紋章',
        [
            ['script', 0, 36, { 半径: 43, 頂点: 9 }, starCode],
            ['paint', 265, 155, { 形: '星', 発光: 7 }],
            ['blend', 530, 0],
            ['output', 790, 30],
        ],
        [
            [1, '星の位置', 2, '点群'],
            [1, '星の色', 2, '色'],
            [1, '光の幅', 2, '直径'],
            [1, '画像', 3, '背景'],
            [2, '画像', 3, '前景'],
            [3, '画像', 4, '画像'],
        ],
    ),
    graphOf(
        '光の波紋',
        [
            ['time', 0, 0],
            ['ring', 245, 40, { 個数: 32, 半径: 40 }],
            ['warp', 490, 80, { 強さ: 11, 周波数: 1.18 }],
            ['paint', 730, 0, { 形: '菱形', 色: '#ffb758', 直径: 8, 発光: 7 }],
            ['path', 730, 290, { 色: '#e44c9c', 太さ: 1.8 }],
            ['blend', 985, 150],
            ['output', 1235, 185],
        ],
        [
            [1, '角度', 2, '角度'],
            [2, '点群', 3, '点群'],
            [1, '周期', 3, '位相'],
            [3, '点群', 4, '点群'],
            [3, '点群', 5, '点群'],
            [5, '画像', 6, '背景'],
            [4, '画像', 6, '前景'],
            [6, '画像', 7, '画像'],
        ],
    ),
    graphOf(
        '星屑の渦',
        [
            ['time', 0, 0],
            ['scatter', 0, 242, { 個数: 60, 半径: 53 }],
            ['transform', 258, 150],
            ['script', 520, 116, {}, dust],
            ['blend', 780, 150],
            ['output', 1045, 195],
        ],
        [
            [1, '角度', 3, '角度'],
            [2, '点群', 3, '点群'],
            [3, '点群', 4, '粒子'],
            [4, '光の粒', 5, '背景'],
            [4, '十字の星', 5, '前景'],
            [5, '画像', 6, '画像'],
        ],
        72,
    ),
    graphOf(
        '星の格子',
        [
            ['script', 0, 205, {}, sizes],
            ['grid', 0, 0, { 列: 8, 行: 8, 間隔: [13, 13] }],
            ['scale', 255, 30],
            ['transform', 510, 120],
            ['paint', 770, 40, { 形: '星', 色: '#9f80ff', 発光: 6, 直径: 12 }],
            ['output', 1025, 75],
        ],
        [
            [1, '波', 3, '倍率列'],
            [2, '点群', 3, '点群'],
            [3, '点群', 4, '点群'],
            [1, '変位', 4, '移動'],
            [4, '点群', 5, '点群'],
            [5, '画像', 6, '画像'],
        ],
    ),
    graphOf(
        '爆発の輪',
        [
            ['time', 0, 0],
            ['math', 260, 0, { B: 48 }],
            ['ring', 509, 0, { 個数: 12 }],
            ['burst', 510, 250, { 大きさ: 118 }],
            ['instance', 768, 120, { 幅: 35 }],
            ['output', 1025, 160],
        ],
        [
            [1, '進行度', 2, 'A'],
            [2, '値', 3, '半径'],
            [1, '進行度', 4, '進行度'],
            [3, '点群', 5, '点群'],
            [4, '画像', 5, '原画'],
            [5, '画像', 6, '画像'],
        ],
        24,
    ),
    fromSketch(examples[0]),
    ...sampleGraphs,
    ...Object.values(effectGroups).flat(),
    ...otherGraphs,
    ...Object.values(quickGroups).flat(),
    graphOf('新規グラフ', [['output', 550, 160]], []),
];
