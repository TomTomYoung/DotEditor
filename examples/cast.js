import { image } from './kit.js';
// TomTomYoung/onsen • assets/walkCast.webp, 4 directions, 4 steps
export const names = [
    '悠介',
    '三浦 澪',
    '野中 茜',
    '堤 直美',
    '久野 紫乃',
    '安井 香織',
    '森 吉乃',
    '佐伯 夏帆',
    '緒方 萩乃',
    '伊東 里奈',
    '平松 笑美',
    '浅田 環',
    '真壁 紅子',
    '片桐 藍',
    '笠原 桃',
    '藤森 蘭',
    '桐島 静香',
    '神谷 千景',
    '波多野 泉',
    '大庭 律子',
    '西尾 紬',
    '深沢 渚',
    '根岸 ふみ',
    '小暮 美弥',
    '奥村 玲子',
    '南野 ひかり',
    '荒井 雪',
    '今村 梢',
    '八木 澄子',
    '岸本 翠',
    '黒田 円',
];
let sheet;
export async function actors() {
    if (!sheet) {
        sheet = new Image();
        sheet.src = new URL('./walkCast.webp', import.meta.url);
    }
    await sheet.decode();
    return (person, dir, k, w = 66, h = 84) =>
        image(w, h, ({ c }) => c.drawImage(sheet, (k % 4) * 66, (person * 4 + dir) * 84, 66, 84, 0, 0, w, h));
}
