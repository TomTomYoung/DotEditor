import { newRig, paint, motions, names, directions, palette } from './actor-model.js';
import { $, dialog } from './workspace.js';
import { makeCanvas, track, frame } from './motion.js';
import { download } from './export.js';
const options = (a) => a.map((s) => '<option>' + s + '</option>').join('');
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
