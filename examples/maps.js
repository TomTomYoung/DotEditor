import { project, entry, image, seq, full } from './kit.js';
import { frame, track } from '../modules/board/animation/motion.js';
import { render, tile } from '../modules/board/animation/terrain-model.js';
import { icon } from './basics.js';
// Each instruction paints a rectangle or a furnished room at x,y,w,h.
// H houses have a door, F is a floor, X the local prop. Coordinates use base 20.
const plans = [
    [0, 17, '城下町', 'P80 3a P05 i2 H11 53 Hc1 53 H17 43 Hd7 43 T60 13 Tb0 11 X95 11'],
    [0, 12, '王宮', 'F00 ia W00 i1 W01 19 Wh1 19 H51 83 P84 26 A15 42 Ad5 42 X82 21'],
    [0, 15, '教会', 'T00 ia W40 a9 F51 87 P80 2a F24 e2 S62 23 Sa2 23 X81 21'],
    [0, 64, '酒場', 'W00 ia F11 g8 P22 e1 S24 22 S74 22 Sc4 22 S27 31 Sc7 31 X32 b1 D89 21'],
    [0, 0, '鍛冶屋', 'P06 i2 H11 54 H91 74 Lb2 32 X74 12 T28 41 Xg6 12'],
    [0, 25, '港市場', 'A00 ia P03 i3 P35 24 Pb4 26 P05 14 H11 43 H71 43 Hd1 43 X24 d1'],
    [0, 73, '妖精の森', 'T00 ia F13 g4 F51 85 A62 63 P85 25 X24 12 Xe4 12 X91 11'],
    [0, 22, '盗賊の砦', 'W10 g9 F21 e7 H51 74 P85 25 D88 21 W23 22 We3 22 X35 21 Xd6 21'],
    [0, 65, '魔法図書館', 'W00 ia F11 g8 S12 52 Sb2 52 S16 52 Sb6 52 P70 4a X84 22'],
    [0, 84, '空中庭園', 'A00 ia F11 64 Fa1 74 P24 e1 F56 84 T22 41 Tb2 52 X96 12'],
    [1, 71, '深い森林', 'T00 ia F13 f4 F52 63 A80 2a P05 i1 X35 11 Xc5 11'],
    [2, 74, '雪山の峠', 'W00 ia P01 62 P42 25 P46 a2 Pc3 33 Pe2 42 T80 32 X85 11 T18 62'],
    [3, 75, '砂漠のオアシス', 'A52 85 A41 32 T35 22 T92 11 Pd0 1a X12 11 Xe5 12 X27 11'],
    [1, 89, '南の海岸', 'A00 ia F00 8a F81 36 F77 22 P20 1a T43 13 X86 11 Xe3 11'],
    [1, 70, '大滝', 'W00 i4 A60 63 A53 84 A17 g3 P05 i1 T13 22 Tf2 22 X95 11'],
    [1, 79, '湿原', 'A00 ia F11 54 Fc5 53 F66 63 P44 b1 Pc2 14 X22 22 X77 11 Xh1 11'],
    [1, 78, '竹林の細道', 'X00 ia P30 14 P33 b1 Pd3 14 P57 91 P58 12 A02 23 Te0 44'],
    [2, 71, '氷河湖', 'A00 ia F00 i2 F08 i2 F01 45 Fc4 63 F74 42 P72 12 X83 12'],
    [3, 77, '峡谷', 'W00 ia A30 2a F00 24 F65 c5 P12 e1 Pd2 17 X73 11 Xa8 11'],
    [1, 76, '野営地', 'T00 ia F32 c6 P04 i2 H41 43 Hc6 43 X74 21 Xb4 11'],
    [4, 22, '洞窟', 'W00 ia F11 64 F82 93 F26 e3 P62 44 P80 13 F94 24 Xf3 11 X27 11'],
    [4, 51, '地下墓地', 'W00 ia F11 g8 P80 2a P04 i2 X22 41 Xc2 41 X27 41 Xc7 41'],
    [4, 71, '火山洞', 'L00 ia F01 43 F51 62 Fd0 52 P32 c1 P72 26 P47 d1 F28 43 X66 11'],
    [4, 77, '古代遺跡', 'W00 ia P11 g8 W22 e6 F43 a4 W74 42 P80 14 P87 23 X53 11 Xc6 11'],
    [4, 23, '地下水路', 'P00 ia A02 i2 A06 i2 A80 2a P34 c2 P51 16 Pd4 15 X95 11'],
    [4, 57, '毒の沼', 'A00 ia P21 f1 P14 f1 P87 91 P21 14 Pe1 14 P84 16 X43 11 X75 11 Xa8 11'],
    [4, 19, '機関室', 'W00 ia P11 43 P72 54 Pb1 51 P51 21 P45 44 Pc5 53 P85 41 X82 21 Xd6 11'],
    [4, 55, '封印祭壇', 'L00 ia F32 c6 W43 a4 P60 6a P14 g2 X84 22 W71 11 Wa8 11'],
    [4, 9, '罠の回廊', 'W00 ia P11 g1 P12 16 P17 f1 Pf3 15 P33 d1 P34 12 P35 a1 X81 11 X77 11 X65 11'],
    [4, 53, '竜の巣', 'L00 ia F21 e7 W12 34 We2 34 P75 45 X82 22 X55 11 Xc5 11'],
    [5, 86, 'ひばり団地', 'P04 i2 P90 1a H10 73 Hb0 63 H17 73 Hb7 63 T14 42 X95 11'],
    [5, 80, '駅前商店街', 'P03 i4 H00 43 H50 43 Ha0 43 Hf0 33 H17 43 H77 43 Hd7 43 X74 11'],
    [
        5,
        64,
        '学校の教室',
        'W00 ia F11 g8 S41 a1 X23 41 X73 41 Xc3 41 X25 41 X75 41 Xc5 41 X28 41 X78 41 Dg9 11',
    ],
    [5, 67, '山の温泉', 'T00 ia P12 g7 A23 64 Aa3 54 H70 43 X88 21 T16 12 Tf2 13'],
    [5, 82, '環状道路', 'P00 ia F22 e6 P40 2a P92 26 H62 43 X31 11 Xg6 11'],
    [5, 86, '電車のホーム', 'P00 ia W03 i1 W06 i1 F04 i2 X34 51 H91 63 S18 61'],
    [5, 61, '団地の居間', 'W00 ia F11 g8 S21 41 Sc1 41 W72 17 D75 11 Xc3 11 S96 42 S23 33'],
    [5, 27, 'コンビニ', 'P00 ia W10 g8 F21 e6 S32 82 S55 82 Se2 15 X23 11 D77 21'],
    [5, 71, '河川敷', 'A02 i4 P01 i1 P06 i1 P60 2a T38 51 Tc8 41 Xh6 11 X14 11'],
    [5, 68, '銭湯の脱衣所', 'W00 ia F11 g8 S11 72 Sa1 72 S45 a1 X23 13 Xf3 13 D89 21'],
    [6, 83, '宇宙船の艦橋', 'W00 ia P32 c7 S41 a1 S44 32 Sb4 32 P80 2a X85 21'],
    [6, 20, '実験研究所', 'P00 ia W06 71 Wa6 81 A22 32 A82 32 Ad2 32 X32 11 X92 11 Xe2 11'],
    [6, 84, '機械都市', 'W00 ia P02 i2 P06 i1 P40 2a Pd0 1a H60 53 H77 43 X94 11'],
    [6, 87, '発射基地', 'P00 ia A01 24 Ag1 24 W51 85 P71 45 X72 32 L77 43'],
    [6, 77, '核融合炉', 'W00 ia L21 e8 P04 i2 P80 2a F63 64 X84 22'],
    [6, 99, '冷凍睡眠室', 'W00 ia P11 g8 A12 g1 A17 g1 X22 31 X82 31 Xd7 31 D09 11'],
    [6, 89, '水中ドーム', 'A00 ia P22 e6 W32 c1 W37 c1 P60 2a X63 22 Xa5 11'],
    [6, 81, '格納庫', 'P00 ia S01 25 Sg1 25 L31 16 Le1 16 X51 32 Xa1 32 X55 32 Xa5 32'],
    [6, 26, '軌道駅', 'W00 ia P12 g6 A04 i1 P70 4a S42 11 Sc7 11 X83 21'],
    [6, 98, '電脳空間', 'L00 ia P01 i1 P31 16 P37 91 Pb1 16 Pg0 1a F73 62 X83 21'],
    [7, 60, '廃病院', 'W00 ia F11 g8 P04 i2 W51 13 Wb1 13 W76 13 X22 21 Xe1 21 X97 21'],
    [7, 64, '旧校舎', 'W00 ia F11 g8 P01 i1 W63 16 Wb3 16 X25 31 X87 21 Xe4 12 D65 11'],
    [7, 61, '廃団地', 'F00 ia H00 64 H70 64 He0 44 P05 i1 P90 1a Tb6 74 X26 11'],
    [7, 51, '霧の墓地', 'T00 ia F11 g8 X22 51 Xc2 41 X25 31 Xa6 51 P80 1a P04 i1'],
    [7, 66, '時計塔', 'W00 ia P11 g8 W22 e6 P33 c4 W44 a2 P84 23 X91 11'],
    [7, 69, '地下実験棟', 'W00 ia F21 e8 L33 45 Lb3 45 P80 2a X92 11 Xe7 11'],
    [7, 68, '鏡の間', 'W00 ia P11 g8 X12 g1 X17 g1 X13 14 Xg3 14 D89 21'],
    [7, 29, '夜の森', 'T00 ia F21 35 F64 63 P05 a1 P90 1a A92 73 X93 11'],
    [7, 24, '閉鎖駅', 'F00 ia P01 i3 W04 i1 A05 i2 P07 i2 X21 11 X91 11 Xg1 11'],
    [7, 23, '呪いの屋敷', 'W00 ia F11 g8 W41 18 Wd1 18 P04 i2 H60 63 S87 22 X94 11'],
];
function build([theme, prop, name, plan]) {
    const im = icon(prop, 16),
        m = { theme, cells: Array(180).fill(0), day: 0, weather: theme === 2 ? 2 : theme === 7 ? 1 : 0 };
    const set = (x, y, v) => {
        if (x < 18 && y < 10) m.cells[y * 18 + x] = v;
    };
    for (let [, op, rect, extent] of plan.matchAll(/([A-Z])([0-9a-j]{2}) ([0-9a-j]{2})/g)) {
        const [x, y, w, h] = [...(rect + extent)].map((n) => parseInt(n, 20));
        for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) {
                const cell =
                    op === 'H'
                        ? j < h - 1
                            ? 6
                            : i === Math.floor(w / 2)
                              ? 8
                              : i % 2
                                ? 7
                                : 5
                        : 'FALPTWSDX'.indexOf(op);
                set(x + i, y + j, op === 'X' ? 9 : op === 'D' ? 8 : cell);
            }
    }
    const p = project(name, 288, 160);
    p.cols = 4;
    for (let day of [0, 2]) {
        const terrain = { ...m, day },
            l = track(
                day ? '夜景' : '昼景',
                seq(8, (i) => {
                    const canvas = render(terrain, i, im),
                        ctx = canvas.getContext('2d');
                    const site = m.cells.indexOf(9);
                    if (site >= 0) {
                        ctx.fillStyle = day ? '#ffc357' : '#fffbdc';
                        const x = (site % 18) * 16 + 12,
                            y = Math.floor(site / 18) * 16 + 8 - Math.abs(i - 4);
                        ctx.fillRect(x - 2, y, 5, 1);
                        ctx.fillRect(x, y - 2, 1, 5);
                    }
                    return frame(canvas, 150);
                }),
            );
        Object.assign(l, { terrain, texture: im, visible: !day });
        p.layers.push(l);
    }
    const tiles = full(p, 'タイルセット', 1, 150, ({ c }) => {
        for (let i = 0; i < 10; i++) tile(c, i * 16, 0, i, 15, 0, im, theme);
    });
    tiles.frames[0].image = image(160, 16, ({ c }) => c.drawImage(tiles.frames[0].image, 0, 0));
    tiles.visible = false;
    return p;
}
export const maps = plans.map((plan, i) =>
    entry(
        'map-' + i,
        plan[2],
        '背景',
        ['ファンタジー', '自然', 'ダンジョン', '現代日本', 'SF', 'ホラー'][Math.floor(i / 10)],
        '16pxのタイルを18×10に配置。地形編集でマスを塗り替え、昼景と夜景を切り替えます。8コマの背景とタイルセットを個別に開けます。',
        () => build(plan),
        { variants: ['昼景', '夜景', 'タイルセット'] },
    ),
);
