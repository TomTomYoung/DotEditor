import { $, dialog, baseColors } from './workspace.js';
import { store, records } from './storage.js';
import { serialize, restore } from './project.js';
import { timeline, exposures, composite, makeCanvas } from './motion.js';
import { write, download } from './export.js';
import { zipSync, strToU8 } from './codecs.js';
import { eventList } from './battle-model.js';
import { player } from './unity.js';

const encode = (obj) => strToU8(JSON.stringify(obj, null, 2));
async function batch(items, kind, info) {
    const files = {},
        manifest = [];
    if (kind === 'unity') {
        files['DotEditorClip.cs'] = strToU8(player);
        files['使い方.txt'] = strToU8(
            '各フォルダの sheet.png を元寸法で読み込み、圧縮とミップマップをオフにします。SpriteRenderer に DotEditorClip を追加し、sheet.png と clip.json を割り当ててください。',
        );
    }
    let bytes = 0;
    for (const item of items) {
        info(item.title + ' を書き出しています…');
        const p = await restore(item.data),
            line = timeline(p),
            cuts = exposures(p, line),
            cols = Math.min(cuts.length, p.cols);
        const key = 'dot_' + item.id,
            dir = key + '/';
        const details = {
            id: item.id,
            key,
            title: item.title,
            game: item.game,
            tags: item.tags,
            parent: item.parent,
            columns: cols,
            width: p.w,
            height: p.h,
            ms: cuts.map((c) => c.ms),
            loop: p.loop,
            events: eventList(p),
        };
        manifest.push(details);
        files[dir + 'clip.json'] = encode(details);
        if (kind === 'source') files[dir + key + '.dot.json'] = new Uint8Array(await item.data.arrayBuffer());
        else {
            const blob = (await write('png', p, line, cuts, cols, 0, () => {})).blob;
            files[dir + 'sheet.png'] = new Uint8Array(await blob.arrayBuffer());
            if (kind !== 'unity') {
                const frames = {};
                cuts.forEach((cut, i) => {
                    frames['f' + i] = {
                        frame: { x: (i % cols) * p.w, y: Math.floor(i / cols) * p.h, w: p.w, h: p.h },
                        rotated: false,
                        trimmed: false,
                        sourceSize: { w: p.w, h: p.h },
                        spriteSourceSize: { x: 0, y: 0, w: p.w, h: p.h },
                        duration: cut.ms,
                    };
                });
                const names = Object.keys(frames);
                const atlas = {
                    frames,
                    meta: {
                        image: 'sheet.png',
                        format: 'RGBA8888',
                        size: { w: p.w * cols, h: p.h * Math.ceil(cuts.length / cols) },
                        scale: '1',
                    },
                };
                if (kind === 'pixi') {
                    atlas.animations = { [key]: names };
                    files[dir + 'play.js'] = strToU8(`export async function play(PIXI, stage) {
 const atlas = await PIXI.Assets.load(new URL('./atlas.json', import.meta.url).href);
 const sprite = new PIXI.AnimatedSprite(atlas.animations.${key}.map((texture,i)=>({texture,time:${JSON.stringify(details.ms)}[i]})));
 sprite.loop=${p.loop}; stage.addChild(sprite); sprite.play(); return sprite;
}`);
                } else {
                    const ms = line.end / cuts.length;
                    files[dir + 'animation.json'] = encode({
                        anims: [
                            {
                                key,
                                frameRate: 1000 / ms,
                                frames: names.map((frame, i) => ({ key, frame, duration: cuts[i].ms })),
                                repeat: p.loop ? -1 : 0,
                            },
                        ],
                    });
                    files[dir + 'play.js'] = strToU8(`export function preload(scene){
 const path=new URL('./', import.meta.url).href;
 scene.load.atlas('${key}',path+'sheet.png',path+'atlas.json');
 scene.load.animation('${key}-anim',path+'animation.json');
}
export function create(scene,x,y){
 return scene.add.sprite(x,y,'${key}','f0').play('${key}');
}`);
                }
                files[dir + 'atlas.json'] = encode(atlas);
            }
        }
        bytes += files[dir + 'sheet.png']?.length || item.data.size;
        if (bytes > 180000000) throw Error('180 MB を超えます。選択を分けてください。');
    }
    files['manifest.json'] = encode(manifest);
    download(
        new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }),
        'DotEditor-' + kind + '.zip',
    );
}
function thumbnail(p) {
    const c = makeCanvas(96, 96),
        g = c.getContext('2d'),
        source = makeCanvas(p.w, p.h);
    const line = timeline(p);
    const scale = 96 / Math.max(p.w, p.h);
    g.imageSmoothingEnabled = false;
    for (const fraction of [0.35, 0.5, 0, 0.75]) {
        composite(source.getContext('2d'), p, line, line.end * fraction);
        g.drawImage(source, (96 - p.w * scale) / 2, (96 - p.h * scale) / 2, p.w * scale, p.h * scale);
        if (g.getImageData(0, 0, 96, 96).data.some((v, i) => i % 4 === 3 && v)) break;
    }
    return c.toDataURL();
}
export function installLibrary(api) {
    $('workbuttons').insertAdjacentHTML('beforeend', '<button id="assets">素材ライブラリ</button>');
    const d = dialog(
        'assetsDialog',
        '素材ライブラリ',
        `
    <p>このブラウザに保存します。別の端末には「編集用データ」を書き出し、ZIP内の .dot.json を本体で開いてください。</p>
    <div id="register"><input id="assetTitle" maxlength="64" aria-label="素材名" placeholder="素材名"><input id="assetTags" maxlength="150" aria-label="タグ" placeholder="タグ（空白区切り）"><input id="assetGame" maxlength="100" aria-label="使用ゲーム" placeholder="使用ゲーム"><button id="assetAdd" class="primary">作品を登録</button></div>
    <div class="line"><input id="assetQuery" placeholder="名前・ゲーム・タグで検索"><label><input id="onlyStars" type="checkbox">お気に入り</label><button id="checkAll">表示分を選択</button><output id="assetTotal"></output></div>
    <div id="shelf"></div>
    <div id="detail" hidden>
    <div id="versions"></div><div class="line"><button id="openAsset">作品を開く</button><button id="pasteAsset">レイヤーを追加</button><button id="useColors">パレットを取得</button><button id="useTips">ブラシを取得</button><button id="useGraph">ノードを取得</button></div>
    <div class="line"><button id="derive">現在の作品を派生登録</button><button id="metaEdit">タグ・ゲームを変更</button><button id="removeAsset">削除</button></div>
    </div>
    <div class="line"><select id="batchKind" aria-label="出力形式"><option value="source">編集用データ</option><option value="phaser">Phaser 3</option><option value="pixi">PixiJS</option><option value="unity">Unity</option></select><button id="batch" class="primary">選択分を一括出力</button><output id="assetStatus"></output></div>`,
    );
    let items = [],
        focus,
        chosen = new Set(),
        matches = [],
        busy = false;
    const say = (s) => ($('assetStatus').textContent = s);
    const clean = (x) => x.toLowerCase().normalize('NFKC');
    const get = () => items.find((x) => x.id === focus);
    const tags = () =>
        $('assetTags')
            .value.trim()
            .split(/[ ,、　]+/)
            .filter(Boolean);
    function picture(item) {
        const im = new Image();
        im.src = item.thumb;
        im.alt = item.title;
        im.loading = 'lazy';
        return im;
    }
    function render() {
        const query = clean($('assetQuery').value).split(/\s+/);
        matches = items.filter(
            (i) =>
                (!$('onlyStars').checked || i.star) &&
                query.every((t) => clean([i.title, i.game, ...i.tags].join(' ')).includes(t)),
        );
        $('shelf').replaceChildren(
            ...matches.map((item) => {
                const card = document.createElement('div'),
                    box = document.createElement('input'),
                    star = document.createElement('button'),
                    open = document.createElement('button'),
                    sub = document.createElement('small');
                box.type = 'checkbox';
                box.checked = chosen.has(item.id);
                box.ariaLabel = '出力 ' + item.title;
                box.onchange = () => {
                    if (box.checked) chosen.add(item.id);
                    else chosen.delete(item.id);
                    count();
                };
                star.textContent = item.star ? '★' : '☆';
                star.title = 'お気に入り';
                star.onclick = () =>
                    run(async () => {
                        await store('library', (s) => s.put({ ...item, star: !item.star }));
                        await reload();
                    });
                open.append(picture(item), item.title);
                open.ariaPressed = String(item.id === focus);
                open.onclick = () => {
                    focus = item.id;
                    render();
                };
                sub.textContent = [item.game, ...item.tags].filter(Boolean).join(' ・ ');
                card.append(box, star, open, sub);
                return card;
            }),
        );
        if (!matches.length)
            $('shelf').textContent = items.length
                ? '該当する素材はありません。'
                : '現在の作品を登録すると、ここから他の作品に取り込めます。';
        if (!matches.some((i) => i.id === focus)) focus = null;
        const item = get();
        $('detail').hidden = !item;
        if (item) {
            const parent = items.find((i) => i.id === item.parent);
            $('versions').replaceChildren();
            for (const x of [parent, item].filter(Boolean))
                $('versions').append(picture(x), (x === item ? '選択中　' : '派生元　') + x.title);
            $('useTips').disabled = !item.brushes;
            $('useGraph').disabled = !item.node;
        }
        count();
    }
    function count() {
        $('assetTotal').textContent = matches.length + ' 件表示 ／ ' + chosen.size + ' 件選択';
        $('batch').disabled = !chosen.size;
        $('checkAll').textContent =
            matches.length && matches.every((i) => chosen.has(i.id)) ? '表示分を解除' : '表示分を選択';
    }
    async function reload() {
        items = (await records('library')).reverse();
        render();
    }
    async function run(action) {
        if (busy) return;
        busy = true;
        say('');
        try {
            await action();
        } catch (e) {
            say('処理できませんでした。' + e.message);
        } finally {
            busy = false;
        }
    }
    $('assets').onclick = () => {
        api.pause();
        $('assetTitle').value = api.project().title;
        $('assetTags').value = '';
        $('assetGame').value = '';
        $('assetQuery').value = '';
        $('onlyStars').checked = false;
        focus = null;
        chosen.clear();
        d.showModal();
        run(reload);
    };
    function add(parent = null) {
        return run(async () => {
            const p = api.project(),
                data = new Blob([serialize(p)]);
            if (data.size > 150000000) throw Error('作品が大きすぎます');
            const item = {
                title: $('assetTitle').value.trim() || p.title,
                tags: tags(),
                game: $('assetGame').value.trim(),
                data,
                star: false,
                thumb: thumbnail(p),
                parent,
                brushes: !!p.brushes?.length,
                node: p.layers.some((l) => l.graph),
            };
            focus = await store('library', (s) => s.add(item));
            chosen.add(focus);
            $('assetQuery').value = '';
            $('onlyStars').checked = false;
            await reload();
            say('登録しました');
        });
    }
    $('assetAdd').onclick = () => add();
    $('derive').onclick = () => add(focus);
    $('assetQuery').oninput = $('onlyStars').onchange = render;
    $('checkAll').onclick = () => {
        const all = matches.every((i) => chosen.has(i.id));
        for (const item of matches)
            if (all) chosen.delete(item.id);
            else chosen.add(item.id);
        render();
    };
    $('metaEdit').onclick = () =>
        run(async () => {
            const item = get(),
                text = prompt('タグを空白で区切って入力', item.tags.join(' '));
            if (text === null) return;
            const game = prompt('使用ゲーム', item.game);
            if (game === null) return;
            await store('library', (s) => s.put({ ...item, game, tags: text.split(/\s+/).filter(Boolean) }));
            await reload();
        });
    $('removeAsset').onclick = () =>
        run(async () => {
            if (!confirm(get().title + ' をこのブラウザの素材ライブラリから削除しますか？')) return;
            await store('library', (s) => s.delete(focus));
            chosen.delete(focus);
            focus = null;
            await reload();
        });
    function use(id, action) {
        $(id).onclick = () =>
            run(async () => {
                const p = await restore(get().data);
                action(p);
                d.close();
            });
    }
    use('openAsset', (p) => api.replace(p));
    use('pasteAsset', (p) => api.append(p.layers));
    use('useColors', (p) => api.edit(() => (api.project().palette = [...(p.palette || baseColors)])));
    use('useTips', (p) => {
        const brushes = [...(api.project().brushes || []), ...p.brushes];
        if (brushes.length > 32) throw Error('ブラシの合計が32件を超えます。');
        api.edit(() => (api.project().brushes = brushes));
    });
    use('useGraph', (p) => api.append(p.layers.filter((l) => l.graph)));
    $('batch').onclick = () =>
        run(async () => {
            const list = items.filter((item) => chosen.has(item.id));
            if (!list.length) return;
            try {
                $('batch').disabled = true;
                await batch(list, $('batchKind').value, say);
                say(list.length + ' 件を出力しました');
            } finally {
                count();
            }
        });
}
