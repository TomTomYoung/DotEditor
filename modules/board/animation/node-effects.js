import { plumeGraphs, plumePoses } from './node-explosions.js';
import { lightning } from './effects-lightning.js';
import { frost } from './effects-frost.js';
import { slash } from './effects-slash.js';
import { impact } from './effects-impact.js';

// Each exported .nodes.json contains its full sketch, including its drawing helpers.
const common = `float T=0, U=1;
color C=#FFFFFF;
float sat(float x){return constrain(x,0,1);}
float ease(float x){return 1-sq(1-sat(x));}
void dotLight(float x,float y,float s){
  if(s>.01)outPoint("光点",x*U,y*U,s*U);
}
void flare(float x,float y,float r){
  if(r<=.1)return;
  push();translate(x,y);noStroke();blendMode(ADD);
  for(int j=6;j>0;j--){
    fill(C,21);circle(0,0,j*r*.5);
  }
  fill(C,200);circle(0,0,r);
  glow(C,4);fill(255);
  quad(-r*1.82,0,0,-r*.16,r*1.82,0,0,r*.16);
  quad(0,-r*1.32,-r*.18,0,0,r*1.32,r*.18,0);
  pop();
}
`;

function build(graphOf, group, [name, accent, pose, hint, body]) {
    const code =
        common +
        group.helpers +
        `
void draw(){
  clear();randomSeed(seed);
  T=progress;
  U=min(width,height)/128*param("規模",100,25,130)/100;
  C=picker("主色",${accent});
  translate(width/2,height/2);scale(U);
  noFill();noStroke();blendMode(BLEND);strokeWeight(1);
  ${body}
  outColor("光の色",lerpColor(C,#FFFFFF,.57));
  outNumber("残光",sat((1-T)*3.7));
}`;
    const graph = graphOf(
        name,
        [
            ['script', 0, 20, {}, code],
            ['paint', 259, 155, { 形: group.symbol || '星', 直径: 4.5, 発光: 4 }],
            ['blend', 511, 0],
            ['move', 777, 18],
            ['output', 1039, 38],
        ],
        [
            [1, '光点', 2, '点群'],
            [1, '光の色', 2, '色'],
            [1, '画像', 3, '背景'],
            [2, '画像', 3, '前景'],
            [3, '画像', 4, '画像'],
            [1, '残光', 4, '不透明度'],
            [4, '画像', 5, '画像'],
        ],
        48,
    );
    graph.fps = group.fps || 30;
    return graph;
}

export const effectPoses = { ...plumePoses };
for (const set of [lightning, frost, slash, impact]) {
    for (const [name, , pose, hint] of set.presets) effectPoses[name] = [pose, hint];
}
export function makeEffects(graphOf) {
    const plumes = new Map(plumeGraphs(graphOf).map((g) => [g.name, g]));
    function take(name) {
        const g = plumes.get(name);
        if (!g) throw Error(name);
        plumes.delete(name);
        return g;
    }
    const extra = (set) => set.presets.map((preset) => build(graphOf, set, preset));
    const groups = {
        explosions: [
            '火球炸裂',
            '破片爆発',
            '地表爆発',
            '連鎖爆破',
            'きのこ雲',
            '二段爆発',
            '横向き爆発',
            '爆炎の殻',
            '空中炸裂',
            '油槽爆発',
        ].map(take),
        lightning: [take('雷電炸裂'), ...extra(lightning)],
        frost: [take('氷晶破砕'), ...extra(frost)],
        slash: extra(slash),
        impact: extra(impact),
    };
    return { groups, other: [...plumes.values()] };
}
