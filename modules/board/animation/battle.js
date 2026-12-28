import { eventList, labels, events, count, step, fields, renderFX } from './battle-model.js';
import { $, dialog } from './workspace.js';
import { frame, track, makeCanvas } from './motion.js';
import { download } from './export.js';
import { drawStrike } from './strike-preview.js';
const number = (id, min, max) => Math.max(min, Math.min(max, Math.round(+$(id).value)));
export function installBattle(api) {
    $('workbuttons').insertAdjacentHTML('beforeend', '<button id="fxLab">戦闘演出</button>');
    const d = dialog(
        'battleDialog',
        '戦闘演出と試し打ち',
        `
    <div class="line"><select id="fxType" aria-label="効果">${labels.map((l) => '<option>' + l + '</option>').join('')}</select><input id="fxColor" type="color" value="#ff912e"><button id="fxReplay">最初から</button><button id="fxStop">停止</button></div>
    <canvas id="arena" width="320" height="128"></canvas><input type="range" min="0" max="23" value="0" id="fxSeek" aria-label="コマ">
    <div class="line"><label>味方 <select id="caster"></select></label><label>敵 <select id="victim"></select></label><output id="fxTime"></output></div>
    <div class="pair">${Object.entries(fields)
        .map(
            ([id, [min, max, value, label]]) =>
                '<label>' +
                label +
                '<input type="range" id="fx' +
                id +
                '" min="' +
                min +
                '" max="' +
                max +
                '" value="' +
                value +
                '"><output id="n' +
                id +
                '"></output></label>',
        )
        .join('')}</div>
    <p id="fxHint"></p><h2>イベントを発生させるコマ</h2><div class="line">${events.map((n, i) => '<label>' + n + ' <input type="number" id="cue' + i + '" value="' + [5, 5, 5, 7][i] + '" min="1" max="24"></label>').join('')}</div>
    <div class="line"><label>試聴用の効果音 <input id="fxSound" type="file" accept="audio/*"></label></div>
    <div class="line"><label>開始 <input id="fxDelay" type="number" min="0" max="60000" value="0"> ms</label><button id="fxNew">新しい作品</button><button id="fxAdd" class="primary">レイヤーに追加</button><button id="fxUpdate">再生成</button></div>
    <p>追加すると現在の絵に重なります。再生成ではそのレイヤーに描いた修正を残します。味方・敵・試聴音は画像に含めません。</p>
    <button id="cueSave">作品全体のイベント JSON を保存</button><button id="cueSend" class="primary">時刻を演出スタジオへ ↗</button><a href="https://tomtomyoung.github.io/AIMusic/wave.html#sync" target="_blank" rel="noopener" style="color:#ffbb75">WAVと同期 ↗</a><p id="fxMsg"></p>`,
    );
    const g = $('arena').getContext('2d');
    let timer, k, paused, cache, opts, img, sound, url;
    const layer = (sel) => api.project().layers[$(sel).selectedIndex - 1];
    function options() {
        opts = { kind: $('fxType').selectedIndex, color: $('fxColor').value };
        for (const [id, [min, max]] of Object.entries(fields)) {
            opts[id] = number('fx' + id, min, max);
            $('n' + id).value = opts[id];
        }
        cache = [];
        $('fxHint').textContent = [4, 11].includes(opts.kind)
            ? '選択コマを素材にします。空のコマでは効果が見えません。'
            : '24コマ・1コマ40ms。オレンジ色の目盛りを動かして確認できます。';
        for (const [key] of Object.entries(fields)) {
            const hide =
                opts.kind === 11
                    ? !['power', 'originX', 'originY'].includes(key)
                    : [1, 2, 3, 9, 10].includes(opts.kind) && ['spread', 'life', 'gravity'].includes(key);
            $('fx' + key).parentNode.hidden = hide;
        }
    }
    function cues() {
        return events.map((type, i) => ({ type, frame: number('cue' + i, 1, count) - 1 }));
    }
    function fx(i) {
        return (cache[i] ??= renderFX(opts, img, i));
    }
    function show(playSound = false) {
        const [hit, se, shake, num] = cues().map((c) => c.frame);
        $('fxSeek').value = k;
        $('fxTime').value = k + 1 + ' / 24　' + k * step + ' ms';
        g.imageSmoothingEnabled = false;
        g.fillStyle = '#101725';
        g.fillRect(0, 0, 320, 128);
        g.save();
        if (k >= shake && k < shake + 4) g.translate(k % 2 ? 3 : -3, 1);
        g.fillStyle = '#223049';
        g.fillRect(0, 93, 320, 35);
        function actor(name, x) {
            const l = layer(name),
                im = l?.frames[k % l.frames.length].image;
            if (im) {
                const scale = 76 / Math.max(im.width, im.height);
                g.drawImage(
                    im,
                    x - (im.width * scale) / 2,
                    95 - im.height * scale,
                    im.width * scale,
                    im.height * scale,
                );
            } else {
                const dummy = makeCanvas(128, 128);
                drawStrike(dummy.getContext('2d'), null, k, [name === 'victim' ? hit : 60, 0, 2, 1, 0]);
                g.drawImage(dummy, x - 64, 5);
            }
        }
        actor('caster', 56 + Math.sin(Math.min(k / (hit + 4), 1) * Math.PI) * 55);
        actor('victim', 240 + (k >= hit && k < hit + 3 ? 5 : 0));
        g.drawImage(fx(k), 176, 0);
        if (k >= num) {
            g.fillStyle = '#fff5b3';
            g.font = 'bold 15px monospace';
            g.fillText('128', 228, 40 - (k - num) * 1.5);
        }
        g.restore();
        if (playSound && se === k && sound) {
            sound.currentTime = 0;
            sound.play().catch(() => ($('fxMsg').textContent = '音声を再生できませんでした'));
        }
    }
    $('fxSound').onchange = () => {
        sound?.pause();
        if (url) URL.revokeObjectURL(url);
        const f = $('fxSound').files[0];
        sound = f ? new Audio((url = URL.createObjectURL(f))) : null;
    };
    $('fxLab').onclick = () => {
        api.pause();
        img = api.selected().image;
        const l = api.current();
        for (const id of ['caster', 'victim'])
            $(id).replaceChildren(
                new Option('練習用'),
                ...api.project().layers.map((x) => new Option(x.name)),
            );
        $('fxUpdate').disabled = !l.fx;
        if (l.fx) {
            const opt = l.fx;
            $('fxType').selectedIndex = opt.kind;
            $('fxColor').value = opt.color;
            for (const id of Object.keys(fields)) $('fx' + id).value = opt[id];
            l.cues.forEach((e, i) => ($('cue' + i).value = e.frame + 1));
            $('fxDelay').value = l.start;
            if (l.texture) img = l.texture;
        }
        $('fxMsg').textContent = '';
        options();
        d.showModal();
        $('fxReplay').click();
        timer = setInterval(() => {
            if (!paused) {
                k = (k + 1) % count;
                show(true);
            }
        }, step);
    };
    $('fxType').onchange = () => {
        const kind = $('fxType').selectedIndex;
        $('fxColor').value = [
            '#ff912e',
            '#89e5ff',
            '#fff09e',
            '#fee69b',
            '#ffc89f',
            '#ff642f',
            '#938b9c',
            '#58baff',
            '#96df57',
            '#40e8ff',
            '#ffedbd',
            '#9ed0ff',
        ][kind];
        options();
        show();
    };
    d.oninput = (e) => {
        if (e.target === $('fxSeek')) {
            k = +$('fxSeek').value;
            paused = true;
            $('fxStop').textContent = '再生';
        } else if (e.target.type === 'range' || e.target.type === 'color') options();
        show();
    };
    $('fxStop').onclick = () => {
        paused = !paused;
        $('fxStop').textContent = paused ? '再生' : '停止';
        if (paused) sound?.pause();
    };
    $('fxReplay').onclick = () => {
        k = 0;
        paused = false;
        $('fxStop').textContent = '停止';
        show(true);
    };
    d.addEventListener('close', () => {
        clearInterval(timer);
        sound?.pause();
    });
    function build(target) {
        const start = number('fxDelay', 0, 60000),
            l = track(
                labels[opts.kind],
                Array.from({ length: count }, (_, i) => frame(fx(i), step)),
            );
        Object.assign(l, { start, fx: opts, cues: cues() });
        if ([4, 11].includes(opts.kind)) l.texture = img;
        if (target === 'new')
            api.replace({ title: l.name, w: 128, h: 128, cols: 6, loop: false, layers: [l] });
        else if (target === 'update') {
            try {
                api.regenerate(l);
            } catch (e) {
                $('fxMsg').textContent = e.message;
                return;
            }
        } else if (!api.add(l)) return;
        d.close();
        $('animateMode').click();
        if (api.project().w < 128 || api.project().h < 128)
            api.notice('効果は128px角です。寸法ボタンで出力枠を広げられます。');
    }
    $('fxNew').onclick = () => build('new');
    $('fxAdd').onclick = () => build('add');
    $('fxUpdate').onclick = () => build('update');
    $('cueSend').onclick = () => {
        const list = eventList(api.project());
        if (!list.length) return ($('fxMsg').textContent = '先に演出を作品に追加してください。');
        if (window.BATTLE_EMBED && window.parent !== window) {
            const origin = window.parent.origin;
            window.parent.postMessage({ type: 'battle-events', list }, origin === 'null' ? '*' : origin);
            return;
        }
        if (!/^https?:$/.test(location.protocol))
            return ($('fxMsg').textContent = 'イベント JSON を保存し、演出スタジオで読み込んでください。');
        const target = window.open('./battle.html?from=dot', '_blank');
        if (!target) return ($('fxMsg').textContent = '新しいタブを開けません。イベント JSON を保存してください。');
        function receive(e) {
            if (e.source !== target || e.origin !== location.origin || e.data?.type !== 'battle-events-ready') return;
            target.postMessage({ type: 'battle-events', list }, location.origin);
            removeEventListener('message', receive);
        }
        addEventListener('message', receive);
        setTimeout(() => removeEventListener('message', receive), 30000);
    };
    $('cueSave').onclick = () => {
        const list = eventList(api.project());
        if (!list.length) return ($('fxMsg').textContent = '先に演出を作品に追加してください。');
        download(new Blob([JSON.stringify(list, null, 2)]), 'events.json');
    };
}
