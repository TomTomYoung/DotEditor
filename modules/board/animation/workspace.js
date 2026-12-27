import { makeCanvas, frame, track } from './motion.js';
import { restore, serialize } from './project.js';
import { records, checkpoint } from './storage.js';
export const $ = (id) => document.getElementById(id);
export const baseColors =
    '#151827 #41435e #848ba4 #c8cfe3 #ffffff #573847 #ac5455 #f07460 #ffaf32 #ffe489 #a6df75 #3cbb84 #236d70 #3bcdd4 #5493ed #4856a3 #754773 #bd76d6 #ff94aa #ffdfc2'.split(
        ' ',
    );
export function dialog(id, name, markup) {
    const d = document.createElement('dialog');
    d.className = 'workDialog';
    d.id = id;
    d.innerHTML = '<h2>' + name + '<button title="閉じる">閉じる ×</button></h2>' + markup;
    d.querySelector('button').onclick = () => d.close();
    document.body.append(d);
    return d;
}
export function workspace(api) {
    const { project, edit, selected, setMode, pause, replace, notice } = api;
    const left = document.querySelector('.left'),
        right = document.querySelector('.right');
    const layers = document.querySelector('.layers');
    right.prepend(layers);
    left.insertAdjacentHTML(
        'afterbegin',
        `<section id="toolshelf"><h2>ツール</h2>
    <div id="brushes" class="pair"></div><div id="commands"></div></section>
    <section id="workspaces"><h2>制作</h2><div id="workbuttons"></div></section>
    <section class="utility"><button id="recovery">履歴・復元</button><small id="sync">自動保存</small></section>`,
    );
    document.querySelector('.mode').outerHTML =
        '<nav id="modebar"><button id="dotMode">ドット絵</button><button id="animateMode">アニメ</button></nav>';
    $('editor')?.setAttribute('href', './classic.html');
    if ($('editor')) $('editor').textContent = '旧版・実験ツール ↗';
    $('compareEffects')
        ?.closest('section')
        .insertAdjacentHTML(
            'beforebegin',
            '<section class="direct"><a href="./examples.html">作例アトリエ</a><a href="./examples.html#hinata">ひなた湯の一日</a><a target="_blank" rel="noopener" href="./gallery.html">比較ギャラリー 140作例 ↗</a><a target="_blank" rel="noopener" href="./animation.html?pick=4#painted-slash">画像で編集「燕折り」↗</a><a target="_blank" rel="noopener" href="./animation.html?pick=4#quick-hit">ノードで編集「芯砕き」↗</a></section>',
        );
    const direct = left.querySelector('.direct');
    if (direct) {
        const shortcuts = document.createElement('nav');
        shortcuts.id = 'samplesNav';
        shortcuts.append(...direct.children);
        direct.remove();
        document.querySelector('header').after(shortcuts);
    }
    for (const id of ['pen', 'eraser', 'move']) $('brushes').append($(id));
    $('eraser').append('消す');
    $('eraser').classList.add('withText');
    $('brushes').insertAdjacentHTML('beforeend', '<button id="pick" title="色を拾う (I)">スポイト</button>');
    $('commands').innerHTML = '<button id="clearInk">コマを消去</button>';
    $('workbuttons').innerHTML = '<button id="vectorMode">ベクター図形</button>';
    layers
        .querySelector('h2')
        .insertAdjacentHTML('beforeend', '<button id="blank" title="透明なレイヤーを追加">＋ 空白</button>');
    $('blank').onclick = () =>
        api.add({
            ...track('レイヤー ' + (project().layers.length + 1), [
                frame(makeCanvas(project().w, project().h), selected().ms),
            ]),
            hold: true,
        });
    $('clearInk').onclick = () =>
        edit(() => {
            const f = selected();
            api.mark(f);
            f.image = makeCanvas(f.image.width, f.image.height);
            delete f.shape;
        });
    const tools = document.querySelector('.tools');
    tools.prepend($('ink'));
    $('ink').insertAdjacentHTML(
        'afterend',
        '<output id="hex"></output><button id="gridToggle" aria-pressed="true">格子</button>',
    );
    right.insertAdjacentHTML(
        'afterbegin',
        '<section id="colors"><h2>パレット<button id="addColor">＋ 描画色</button></h2><div id="swatches"></div></section>',
    );
    $('gridToggle').onclick = () => {
        $('gridToggle').ariaPressed = String($('gridToggle').ariaPressed !== 'true');
        api.adjust();
    };
    function palette() {
        $('hex').textContent = $('ink').value.toUpperCase();
        const colors = project().palette || baseColors;
        $('swatches').replaceChildren(
            ...colors.map((c, i) => {
                const b = document.createElement('button');
                b.style.background = c;
                b.title = c + '　右クリックで色を外す';
                b.ariaLabel = c;
                b.ariaPressed = String($('ink').value === c);
                b.onclick = () => {
                    $('ink').value = c;
                    $('ink').dispatchEvent(new Event('input'));
                };
                b.oncontextmenu = (e) => {
                    e.preventDefault();
                    if (colors.length > 1) edit(() => (project().palette = colors.filter((_, j) => j !== i)));
                };
                return b;
            }),
        );
    }
    $('ink').addEventListener('input', palette);
    $('addColor').onclick = () => {
        const colors = project().palette || baseColors;
        if (colors.length >= 256) return notice('最大256色です');
        edit(() => (project().palette = [...new Set([...colors, $('ink').value])]));
    };
    function draw(active) {
        document.body.classList.toggle('drawing', active);
        $('dotMode').ariaPressed = String(active);
        $('animateMode').ariaPressed = String(!active);
        setMode(active ? 'pen' : 'move');
    }
    $('dotMode').onclick = () => draw(true);
    $('animateMode').onclick = () => draw(false);
    const modal = dialog(
        'backups',
        '作業履歴',
        '<p>このタブの操作を選んで戻せます。</p><div id="steps"></div><h3>このブラウザの自動保存・最新12件</h3><div id="checkpoints"></div>',
    );
    let timer,
        last = 0;
    function autosave() {
        const v = api.version();
        clearTimeout(timer);
        if (last === v) {
            $('sync').textContent = last ? '自動保存済み' : '自動保存';
            return;
        }
        $('sync').textContent = '保存待ち';
        timer = setTimeout(save, 750);
    }
    async function save() {
        const version = api.version();
        if (version === last || api.busy()) return;
        try {
            const p = project(),
                data = new Blob([serialize(p)]);
            if (data.size > 150000000) throw Error();
            await checkpoint({ title: p.title, time: Date.now(), data });
            last = version;
            if (version === api.version()) $('sync').textContent = '自動保存済み';
        } catch {
            $('sync').textContent = '自動保存失敗・手動保存してください';
        }
    }
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearTimeout(timer);
            save();
        }
    });
    $('recovery').onclick = async () => {
        pause();
        modal.showModal();
        $('steps').replaceChildren(
            ...api.history().map((s, i) => {
                const b = document.createElement('button');
                b.textContent =
                    '戻る　' + (i + 1) + '操作前　' + s.p.title + ' ／ ' + s.p.layers[s.index].name;
                b.onclick = () => {
                    modal.close();
                    for (let j = 0; j <= i; j++) $('undo').click();
                };
                return b;
            }),
        );
        if (!$('steps').childElementCount) $('steps').textContent = 'このタブにはまだ操作がありません。';
        try {
            const items = await records('drafts');
            $('checkpoints').replaceChildren(
                ...items.reverse().map((item) => {
                    const b = document.createElement('button');
                    b.textContent = new Date(item.time).toLocaleString('ja-JP') + '　' + item.title;
                    b.onclick = async () => {
                        try {
                            const p = await restore(item.data);
                            modal.close();
                            replace(p);
                            notice('復元しました。元に戻すこともできます');
                        } catch (e) {
                            b.textContent = e.message;
                        }
                    };
                    return b;
                }),
            );
            if (!items.length) $('checkpoints').textContent = '保存された作品はありません。';
        } catch {
            $('checkpoints').textContent = 'このブラウザでは自動保存を利用できません。';
        }
    };
    const menu = dialog('quickMenu', '選択コマ', '<div class="pair"></div>');
    for (const [label, id] of Object.entries({
        複製: 'cloneFrame',
        空のコマを追加: 'addFrame',
        消去: 'clearInk',
        削除: 'removeFrame',
        前へ: 'prev',
        次へ: 'next',
        元に戻す: 'undo',
        やり直す: 'redo',
    })) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => {
            menu.close();
            $(id).click();
        };
        menu.lastChild.append(b);
    }
    $('view').oncontextmenu = (e) => {
        e.preventDefault();
        pause();
        menu.showModal();
    };
    const shapes = dialog(
        'shapes',
        'ベクター図形',
        `<p>図形を新しいレイヤーに作成します。選択中の図形は数値で再編集できます。</p>
    <div class="row"><select id="kindV"><option>矩形</option><option>楕円</option><option>直線</option></select><input id="inkV" type="color" aria-label="色"><label><input type="checkbox" id="fillV">塗る</label></div>
    <div class="pair">${['左端', '上端', '幅', '高さ', '線幅'].map((s, i) => '<label>' + s + '<input type="number" id="v' + i + '" min="0" max="4096"></label>').join('')}</div>
    <canvas id="shapePreview"></canvas><button id="placeV" class="primary"></button>`,
    );
    let updating;
    $('vectorMode').onclick = () => {
        pause();
        const p = project(),
            s = selected().shape;
        updating = !!s;
        $('kindV').selectedIndex = s?.type ?? 1;
        $('inkV').value = s?.color || $('ink').value;
        $('fillV').checked = s?.fill ?? true;
        (s?.values || [p.w / 4, p.h / 4, p.w / 2, p.h / 2, 1]).forEach(
            (n, i) => ($('v' + i).value = Math.round(n)),
        );
        $('placeV').textContent = updating ? '図形を更新' : 'レイヤーを追加';
        shapes.showModal();
        preview();
    };
    function preview() {
        const p = project(),
            c = $('shapePreview');
        c.width = p.w;
        c.height = p.h;
        const g = c.getContext('2d'),
            type = $('kindV').selectedIndex,
            fill = $('fillV').checked,
            color = $('inkV').value;
        const values = Array.from({ length: 5 }, (_, i) =>
            Math.min(4096, Math.max(i < 2 ? 0 : 1, Math.round(+$('v' + i).value))),
        );
        const [x, y, w, h, width] = values;
        g.strokeStyle = g.fillStyle = color;
        g.lineWidth = width;
        if (!type) g.rect(x, y, w, h);
        else if (type === 1) g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        else {
            g.moveTo(x, y);
            g.lineTo(x + w, y + h);
        }
        if (fill && type !== 2) g.fill();
        else g.stroke();
        return { type, fill, color, values };
    }
    shapes.oninput = preview;
    $('placeV').onclick = () => {
        const shape = preview(),
            f = { ...frame(makeCanvas(project().w, project().h), selected().ms), shape };
        f.image.getContext('2d').drawImage($('shapePreview'), 0, 0);
        shapes.close();
        if (updating) edit(() => Object.assign(selected(), f, { key: selected().key }));
        else api.add({ ...track('図形', [f]), hold: true });
    };
    return {
        draw,
        refresh() {
            palette();
            autosave();
        },
    };
}
