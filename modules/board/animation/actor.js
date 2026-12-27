import { $, dialog } from './workspace.js';
import { makeCanvas, track, frame } from './motion.js';
import { download } from './export.js';
const motions = ['待機', '歩行', '走行', '攻撃', '被弾', '死亡'];
const names = ['頭', '髪', '胴体', '左腕', '右腕', '左脚', '右脚', '武器'];
const directions = ['正面', '右', '背面', '左', '右下', '右上', '左上', '左下'];
const palette = ['#4053ac', '#f78e4b', '#42b593', '#dd5571', '#2a345e'];
const options = (a) => a.map((s) => '<option>' + s + '</option>').join('');
export function validRig(r) {
    if (
        !r ||
        ![4, 8].includes(r.dirs) ||
        !Number.isInteger(r.move) ||
        !motions[r.move] ||
        !Array.isArray(r.parts) ||
        r.parts.length !== 8 ||
        !Array.isArray(r.keys) ||
        r.keys.length !== 4
    )
        return false;
    return (
        r.parts.every(
            (p) =>
                p &&
                /^#[a-f0-9]{6}$/i.test(p.c) &&
                Number.isInteger(p.style) &&
                p.style >= 0 &&
                p.style <= 2 &&
                (!p.image ||
                    (p.image.length === 32 * 32 * 4 &&
                        Array.isArray(p.image) &&
                        p.image.every(Number.isFinite))),
        ) &&
        r.keys.every(
            (k) =>
                Array.isArray(k) &&
                k.length === 8 &&
                k.every((v) => Number.isInteger(v) && Math.abs(v) <= 180),
        )
    );
}
function newRig() {
    return {
        dirs: 4,
        move: 1,
        parts: ['#ffd7ad', '#354b87', '#db5657', '#ef7b67', '#ef7b67', '#373c60', '#373c60', '#fae1a0'].map(
            (c) => ({ c, style: 0 }),
        ),
        keys: Array.from({ length: 4 }, () => Array(8).fill(0)),
    };
}
const sprites = new WeakMap();
function paint(r, d, f, guide = false) {
    const c = makeCanvas(66, 84),
        g = c.getContext('2d');
    const side = d === 1 || d === 3,
        back = [2, 5, 6].includes(d),
        diag = d >= 4;
    const wave = [0, 1, 0, -1][f],
        run = r.move === 2,
        walk = run || r.move === 1;
    const bob = walk ? Math.abs(wave) * (run ? 4 : 2) : r.move === 0 && f === 2 ? 1 : 0;
    const swing = walk ? wave * (run ? 42 : 22) : 0;
    const hit = r.move === 3 ? [12, 100, -60, -24][f] : 0;
    const fall = r.move === 5 ? [0, 20, 55, 90][f] : 0;
    const offset = r.move === 4 ? [0, 6, 3, 0][f] : 0;
    const ink = '#191936';
    function rect(x, y, w, h, color) {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
    }
    function box(x, y, w, h, color) {
        rect(x, y, w, h, ink);
        rect(x + 2, y + 2, w - 4, h - 4, color);
    }
    function joint(i, x, y, angle, fn, child) {
        const p = r.parts[i];
        g.save();
        g.translate(x, y);
        g.rotate(((angle + r.keys[f][i]) * Math.PI) / 180);
        if (p.image) {
            if (!sprites.has(p.image)) {
                const im = makeCanvas(32, 32);
                im.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.image), 32, 32), 0, 0);
                sprites.set(p.image, im);
            }
            g.drawImage(sprites.get(p.image), -16, i < 2 ? -27 : i === 7 ? -29 : -4);
        } else fn(p.c, p.style);
        if (child) child();
        if (guide) {
            rect(-2, -2, 5, 5, ink);
            rect(-1, -1, 3, 3, '#47ffb5');
        }
        g.restore();
    }
    g.imageSmoothingEnabled = false;
    g.translate(33, 79);
    if ([3, 6, 7].includes(d)) g.scale(-1, 1);
    if (fall) {
        g.translate(-Math.round(fall / 3), 0);
        g.rotate((fall * Math.PI) / 180);
        g.scale(0.8, 0.8);
    }
    g.translate(0, -22);
    for (const a of [-1, 1]) {
        const theta = a * swing,
            dx = side ? 0 : a * 6;
        const dy = walk && wave * a > 0 ? (run ? 6 : 3) : 0;
        joint(a === 1 ? 5 : 6, dx, -dy, theta, (col, style) => {
            const len = Math.round(22 / Math.cos((theta * Math.PI) / 180));
            box(-5, 0, 10, len - 2, col);
            box(-5, len - 8, side ? 15 : 12, 8, style === 0 ? '#593640' : style === 1 ? col : '#deae50');
        });
    }
    joint(
        2,
        0,
        -bob,
        offset + (run ? 8 : 0),
        (col, style) => {
            box(-11, -23, 22, 25, col);
            rect(-7, -21, 14, 3, '#ffd680');
            rect(-10, -5, 20, 4, ink);
            rect(-2, -5, 5, 4, '#fad979');
            if (style === 1) box(-14, -3, 28, 10, col);
            if (style === 2) rect(-8, -18, 16, 10, '#afb8d8');
        },
        () => {
            const arm = (a) =>
                joint(
                    a === 1 ? 3 : 4,
                    (side ? 3 : 12) * a,
                    -19,
                    -a * swing + (a === 1 ? hit : 0) - a * 6,
                    (col, style) => {
                        box(-5, -2, 10, style === 2 ? 20 : 14, col);
                        box(-4, 12, 9, 9, style === 1 ? '#71525e' : '#ffcb98');
                    },
                    a === 1
                        ? () =>
                              joint(7, 2, 18, 15, (col, style) => {
                                  if (style === 2) return;
                                  box(-3, -22, 6, 23, col);
                                  box(-7, -5, 14, 6, '#bc7147');
                                  if (style === 1) box(-7, -22, 14, 10, col);
                              })
                        : null,
                );
            arm(-1);
            joint(
                0,
                0,
                -21,
                0,
                (skin, style) => {
                    box(-15, -27, 30, 26, skin);
                    if (!back) {
                        for (const x of side ? [9] : diag ? [-3, 9] : [-8, 6]) {
                            rect(x, -14, 4, 7, ink);
                            rect(x, -14, 2, 2, '#fff');
                        }
                        rect(side ? 11 : diag ? 3 : -2, -5, 4, 2, '#b45353');
                        if (style === 1) rect(-12, -7, 24, 2, '#f59182');
                        if (style === 2) rect(-13, -16, 26, 4, ink);
                    }
                },
                () =>
                    joint(1, 0, 0, 0, (hair, style) => {
                        box(-17, -32, 34, 15, hair);
                        rect(-12, -35, 24, 5, ink);
                        rect(-10, -33, 20, 6, hair);
                        rect(-10, -28, 12, 3, '#ffffff55');
                        rect(-17, -22, side ? 16 : 6, style === 1 ? 28 : 17, hair);
                        if (!side) rect(12, -22, 5, style === 1 ? 28 : 17, hair);
                        if (back) rect(-14, -22, 28, 20, hair);
                        if (style === 2) box(-23, -26, 10, 16, hair);
                    }),
            );
            arm(1);
        },
    );
    return c;
}
export function installActor(api) {
    $('workbuttons').insertAdjacentHTML('beforeend', '<button id="actor">キャラクター</button>');
    const dlg = dialog(
        'actorDialog',
        'キャラクターと歩行シート',
        `
    <div class="line"><button id="rigTab">関節で作る</button><button id="sheetTab">シートを確認</button><button id="walkImport">歩行画像を開く</button></div>
    <div id="rigPanel"><div class="line"><select aria-label="動作" id="rigMotion">${options(motions)}</select><select id="rigDirs"><option>4方向</option><option>8方向</option></select><label><input id="bones" type="checkbox" checked>関節</label><button id="rigPlay">停止</button></div>
    <div id="poses"></div>
    <div class="line"><label>部位 <select id="part">${options(names)}</select></label><input type="color" id="cloth" aria-label="部位の色"><select id="look"></select>
    <button id="partFrom" title="現在のコマを32px角に収めます">選択コマを使う</button><button id="partReset">標準に戻す</button></div>
    <div class="line"><label>コマ <select id="rigFrame">${options([1, 2, 3, 4])}</select></label><label>角度 <input id="joint" type="range" min="-180" max="180"></label><output id="jointOut"></output><button id="clonePose">次へ複製</button></div>
    <p>緑の点が回転の中心です。胴体に頭と腕、頭に髪、左腕に武器が追従します。角度は選んだコマの全方向に反映されます。</p>
    <div class="line"><button id="savePose">動作を控える</button><button id="readPose">他の人物の動作を使う</button><button id="variation">衣装の色違い</button></div>
    <div class="line"><button id="buildRig" class="primary">シートを新規作成</button><button id="updateRig">選択シートを更新</button></div></div>
    <div id="sheetPanel" hidden><p id="actorInfo"></p>
    <div class="line"><select id="sheetDir" aria-label="方向"></select><select id="sheetStep" aria-label="コマ">${options([1, 2, 3, 4])}</select><button id="actorEdit">選択コマを描き直す</button></div>
    <div id="cast"></div><div class="line"><button id="mirrorActor">選択人物の右向きから左向きを作る</button><button id="saveCast" class="primary">シート PNG</button></div></div>
    <p id="rigMsg" role="status"></p>`,
    );
    let rig, step, playing, tab, timer, actor, dirs, cast, pose;
    const ix = (id) => $(id).selectedIndex;
    const part = () => rig.parts[ix('part')];
    const say = (s) => ($('rigMsg').textContent = s);
    const labels = [
        '顔・頬紅・覆面',
        '短髪・長髪・結び髪',
        '上着・スカート・鎧',
        '袖・手袋・長袖',
        '袖・手袋・長袖',
        '靴・同色・金具',
        '靴・同色・金具',
        '剣・槌・なし',
    ];
    function controls() {
        $('rigMotion').selectedIndex = rig.move;
        $('rigDirs').selectedIndex = rig.dirs === 4 ? 0 : 1;
        $('cloth').value = part().c;
        $('look').innerHTML = options(labels[ix('part')].split('・'));
        $('look').selectedIndex = part().style;
        $('joint').value = rig.keys[ix('rigFrame')][ix('part')];
        $('jointOut').value = $('joint').value + '°';
        $('rigPlay').textContent = playing ? '停止' : '再生';
    }
    function preview() {
        const group = $('poses');
        if (group.childElementCount !== rig.dirs) {
            group.replaceChildren(
                ...directions.slice(0, rig.dirs).map((n) => {
                    const item = document.createElement('div');
                    item.append(makeCanvas(66, 84), n);
                    return item;
                }),
            );
        }
        group.querySelectorAll('canvas').forEach((v, i) => {
            const g = v.getContext('2d');
            g.clearRect(0, 0, 66, 84);
            g.drawImage(paint(rig, i, step, $('bones').checked), 0, 0);
        });
    }
    function sheet() {
        const l = api.current(),
            frames = l.frames;
        dirs = l.rig?.dirs || 4;
        cast = frames.length / (dirs * 4);
        const ok =
            Number.isInteger(cast) &&
            cast >= 1 &&
            frames.every((f) => f.image.width === 66 && f.image.height === 84);
        $('actorInfo').textContent = ok
            ? cast + '人 × ' + dirs + '方向 × 4コマ ｜ 足元の線を基準に確認できます。'
            : '66 × 84 px の4方向・各4コマのシートを開いてください。湯けむり団地は264 × 10,416 px、31人分を自動分割します。';
        for (const e of $('sheetPanel').children) if (e.id !== 'actorInfo') e.hidden = !ok;
        if (!ok) {
            cast = 0;
            return;
        }
        $('sheetDir').replaceChildren(...directions.slice(0, dirs).map((n) => new Option(n)));
        actor = Math.floor(api.chosen() / (dirs * 4));
        $('sheetDir').selectedIndex = Math.floor(api.chosen() / 4) % dirs;
        $('sheetStep').selectedIndex = api.chosen() % 4;
        $('cast').replaceChildren(
            ...Array.from({ length: cast }, (_, i) => {
                const b = document.createElement('button');
                b.append(makeCanvas(66, 84), cast === 31 ? (i ? '住人 ' + i : '主人公') : '人物 ' + (i + 1));
                b.onclick = () => {
                    actor = i;
                    showCast();
                };
                return b;
            }),
        );
        showCast();
    }
    function showCast() {
        Array.from($('cast').children).forEach((b, i) => {
            const g = b.firstChild.getContext('2d');
            g.clearRect(0, 0, 66, 84);
            b.ariaPressed = String(i === actor);
            g.drawImage(api.current().frames[(i * dirs + ix('sheetDir')) * 4 + step].image, 0, 0);
            g.fillStyle = '#ffaf3299';
            g.fillRect(0, 79, 66, 1);
        });
    }
    function show(t) {
        tab = t;
        $('sheetTab').ariaPressed = String(t);
        $('rigTab').ariaPressed = String(!t);
        $('sheetPanel').hidden = !t;
        $('rigPanel').hidden = t;
        say('');
        if (t) sheet();
        else {
            controls();
            preview();
        }
    }
    $('actor').onclick = () => {
        api.pause();
        step = 0;
        playing = true;
        const l = api.current();
        rig = structuredClone(l.rig || newRig());
        $('updateRig').disabled = !l.rig;
        dlg.showModal();
        show(!l.rig && l.frames.length % 16 === 0 && l.frames[0].image.width === 66);
        timer = setInterval(() => {
            if (tab || playing) {
                step = (step + 1) % 4;
                if (tab) {
                    if (cast) showCast();
                } else preview();
            }
        }, 140);
    };
    dlg.addEventListener('close', () => clearInterval(timer));
    $('rigTab').onclick = () => show(false);
    $('sheetTab').onclick = () => show(true);
    $('walkImport').onclick = () => {
        dlg.close();
        $('import').click();
        $('files').click();
    };
    $('actorEdit').onclick = () => {
        dlg.close();
        api.jump((actor * dirs + ix('sheetDir')) * 4 + ix('sheetStep'));
        $('dotMode').click();
    };
    $('mirrorActor').onclick = () => {
        const frames = api.current().frames;
        api.edit(() => {
            for (let i = 0; i < 4; i++) {
                const c = makeCanvas(66, 84),
                    g = c.getContext('2d');
                g.translate(66, 0);
                g.scale(-1, 1);
                g.drawImage(frames[(actor * dirs + 1) * 4 + i].image, 0, 0);
                frames[(actor * dirs + 3) * 4 + i].image = c;
            }
        });
        say('左向き4コマを更新しました。閉じてから元に戻せます。');
    };
    $('saveCast').onclick = () => {
        const c = makeCanvas(264, cast * dirs * 84),
            g = c.getContext('2d');
        if (c.height > 16384) return say('シートの高さが16,384pxを超えます。');
        api.current().frames.forEach((f, i) => g.drawImage(f.image, (i % 4) * 66, Math.floor(i / 4) * 84));
        c.toBlob((b) => (b ? download(b, 'walkCast.png') : say('シートを保存できませんでした')));
    };
    $('part').onchange = controls;
    $('rigPlay').onclick = () => {
        playing = !playing;
        controls();
    };
    $('rigFrame').onchange = () => {
        playing = false;
        step = ix('rigFrame');
        controls();
        preview();
    };
    $('joint').oninput = () => {
        rig.keys[ix('rigFrame')][ix('part')] = +$('joint').value;
        $('rigFrame').onchange();
    };
    $('clonePose').onclick = () => {
        let i = ix('rigFrame');
        rig.keys[(i + 1) % 4] = [...rig.keys[i]];
        $('rigFrame').selectedIndex = (i + 1) % 4;
        $('rigFrame').onchange();
    };
    $('rigMotion').onchange = () => {
        rig.move = ix('rigMotion');
        preview();
    };
    $('rigDirs').onchange = () => {
        rig.dirs = ix('rigDirs') ? 8 : 4;
        preview();
    };
    $('cloth').oninput = () => {
        part().c = $('cloth').value;
        preview();
    };
    $('look').onchange = () => {
        part().style = ix('look');
        preview();
    };
    $('bones').onchange = preview;
    $('partFrom').onclick = () => {
        const im = api.selected().image,
            c = makeCanvas(32, 32),
            g = c.getContext('2d'),
            s = 32 / Math.max(im.width, im.height);
        g.imageSmoothingEnabled = false;
        g.drawImage(im, (32 - im.width * s) / 2, (32 - im.height * s) / 2, im.width * s, im.height * s);
        part().image = Array.from(g.getImageData(0, 0, 32, 32).data);
        preview();
        say('選択コマを部位に割り当てました。色・形の設定は標準パーツに適用します。');
    };
    $('partReset').onclick = () => {
        rig.parts[ix('part')] = newRig().parts[ix('part')];
        controls();
        preview();
    };
    $('savePose').onclick = () => {
        pose = structuredClone({ keys: rig.keys, move: rig.move });
        say('このタブに動作を控えました。別の人物を開いて使えます。');
    };
    $('readPose').onclick = () => {
        if (!pose) return say('先に動作を控えてください');
        Object.assign(rig, structuredClone(pose));
        controls();
        preview();
    };
    $('variation').onclick = () => {
        const col = palette[(palette.indexOf(rig.parts[2].c) + 1) % palette.length];
        for (const i of [2, 3, 4]) rig.parts[i].c = col;
        controls();
        preview();
    };
    function build(update) {
        const layer = track(
            motions[rig.move],
            Array.from({ length: rig.dirs * 4 }, (_, i) =>
                frame(paint(rig, Math.floor(i / 4), i % 4), rig.move === 2 ? 85 : 140),
            ),
        );
        layer.rig = structuredClone(rig);
        if (update)
            api.edit(() => {
                api.current().frames = layer.frames;
                api.current().rig = layer.rig;
                api.project().cols = 4;
            });
        else
            api.replace({ title: '人物・' + layer.name, w: 66, h: 84, cols: 4, loop: true, layers: [layer] });
        dlg.close();
        api.notice('シートを作成しました。キャラクター → シートを確認 で方向別に再生できます。');
    }
    $('buildRig').onclick = () => build(false);
    $('updateRig').onclick = () => build(true);
}
