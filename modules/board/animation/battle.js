import { $, dialog } from './workspace.js';
import { frame, track, makeCanvas, timing } from './motion.js';
import { download } from './export.js';
import { drawStrike } from './strike-preview.js';
const labels = [
    '火花',
    '剣閃',
    '飛翔体',
    '光輪・閃光',
    '破片',
    '炎',
    '煙',
    '水しぶき',
    '毒霧',
    '波紋',
    '衝撃波',
    '画像の歪み',
];
const events = ['命中', '効果音', '画面振動', 'ダメージ表示'];
const number = (id, min, max) => Math.max(min, Math.min(max, Math.round(+$(id).value)));
const count = 24,
    step = 40;
const fields = {
    amount: [1, 160, 45, '粒子数'],
    power: [1, 100, 58, '初速'],
    gravity: [-80, 120, 45, '重力'],
    spread: [1, 360, 280, '拡散角'],
    life: [2, 24, 18, '寿命'],
    originX: [0, 128, 64, '発生 X'],
    originY: [0, 128, 64, '発生 Y'],
    bloom: [0, 24, 7, '発光'],
};
export function renderFX(opts, im, k) {
    let seed = 799;
    const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const c = makeCanvas(128, 128),
        g = c.getContext('2d'),
        t = k / (count - 1);
    const { kind, color, power, amount, spread, life, gravity, originX: x, originY: y, bloom } = opts;
    if (t === 1) return c;
    g.imageSmoothingEnabled = false;
    g.translate(x, y);
    g.shadowColor = g.strokeStyle = g.fillStyle = color;
    g.shadowBlur = bloom;
    g.globalAlpha = Math.min(1, (1 - t) * 3);
    if ([1, 2, 3, 9, 10].includes(kind)) {
        for (let n = 0; n < Math.min(amount, 10); n++) {
            const u = t - n * 0.025;
            if (u < 0) continue;
            const r = power * (1 - (1 - u) ** 2),
                a = u * Math.PI * 1.5;
            g.globalAlpha = (1 - n / 10) * (1 - u) ** 1.3;
            g.strokeStyle = n ? color : '#ffffed';
            g.lineWidth = Math.max(1, (1 - u) * (kind === 10 ? 10 : 4));
            g.beginPath();
            if (kind === 1) g.arc(0, 0, power * 0.72, a - 1.1, a + 0.5);
            else if (kind === 2) {
                g.moveTo(-power + 2 * u * power, -30 * Math.sin(u * Math.PI));
                g.lineTo(-power + 2 * u * power + 10, -29 * Math.sin(u * Math.PI));
            } else if (kind === 9) g.ellipse(0, 0, r, r * 0.42, 0, 0, 2 * Math.PI);
            else g.arc(0, 0, r, 0, 2 * Math.PI);
            g.stroke();
        }
        if (kind === 3 && k < 5) {
            g.globalAlpha = (5 - k) / 6;
            g.fillStyle = 'white';
            g.fillRect(-x, -y, 128, 128);
        }
    } else if (kind === 11) {
        for (let i = 0; i < 128; i++) {
            const dx = Math.sin(i / 8 - t * 14) * power * (1 - t) * 0.25;
            g.drawImage(
                im,
                0,
                (i * im.height) / 128,
                im.width,
                im.height / 128,
                Math.round(dx) - 64,
                i - 64,
                128,
                1,
            );
        }
    } else {
        const mist = kind === 5 || kind === 6 || kind === 8;
        for (let i = 0; i < amount; i++) {
            const angle = ((random() - 0.5) * spread * Math.PI) / 180 - Math.PI / 2,
                speed = power * (0.18 + random() * 0.92);
            const u = (k - random() * (mist ? 11 : 3)) / life,
                drift = random() * 6.28,
                scale = 1 + random() * 3;
            if (u < 0 || u >= 1) continue;
            const a = Math.cos(angle) * speed * u,
                b = Math.sin(angle) * speed * u + gravity * u * u;
            g.globalAlpha = (1 - u) * (mist ? 0.58 : 1) * Math.min(1, (1 - t) * 5);
            if (kind === 4) {
                const grid = Math.ceil(Math.sqrt(amount)),
                    ix = i % grid,
                    iy = Math.floor(i / grid);
                g.save();
                g.translate(((ix + 0.5) * 72) / grid - 36 + a, ((iy + 0.5) * 72) / grid - 36 + b);
                g.rotate(u * drift * 2);
                g.drawImage(
                    im,
                    (ix * im.width) / grid,
                    (iy * im.height) / grid,
                    im.width / grid,
                    im.height / grid,
                    -36 / grid,
                    -36 / grid,
                    72 / grid,
                    72 / grid,
                );
                g.restore();
            } else if (mist) {
                const fire = kind === 5;
                g.fillStyle = fire && u < 0.27 ? '#fff8bc' : color;
                g.beginPath();
                g.arc(
                    a * 0.48 + Math.sin(drift + u * 7) * 7,
                    -speed * u + gravity * u * u * 0.2,
                    scale * (fire ? 4 - 3 * u : 1 + 4 * u),
                    0,
                    2 * Math.PI,
                );
                g.fill();
            } else {
                g.lineWidth = scale;
                g.strokeStyle = i % 5 ? color : '#fff';
                g.beginPath();
                g.moveTo(a, b);
                g.lineTo(a * 0.85, b - (Math.sin(angle) * speed + 2 * gravity * u) * 0.11);
                g.stroke();
            }
        }
    }
    return c;
}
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
    <button id="cueSave">作品全体のイベント JSON を保存</button><p id="fxMsg"></p>`,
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
                api.updateFX(l);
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
    $('cueSave').onclick = () => {
        const list = eventList(api.project());
        if (!list.length) return ($('fxMsg').textContent = '先に演出を作品に追加してください。');
        download(new Blob([JSON.stringify(list, null, 2)]), 'events.json');
    };
}
export function eventList(p) {
    return p.layers
        .flatMap((l, i) => {
            const c = timing(l.frames);
            return !l.visible
                ? []
                : (l.cues || [])
                      .filter((e) => e.frame < c.starts.length)
                      .map((e) => ({ layer: i, name: l.name, ...e, ms: l.start + c.starts[e.frame] }));
        })
        .sort((a, b) => a.ms - b.ms);
}
export function validFX(l) {
    return (
        l.fx &&
        Number.isInteger(l.fx.kind) &&
        !!labels[l.fx.kind] &&
        /^#[a-f0-9]{6}$/i.test(l.fx.color) &&
        Object.entries(fields).every(
            ([id, [min, max]]) => Number.isInteger(l.fx[id]) && l.fx[id] >= min && l.fx[id] <= max,
        ) &&
        Array.isArray(l.cues) &&
        l.cues.length === 4 &&
        l.cues.every(
            (e, i) => e?.type === events[i] && Number.isInteger(e.frame) && e.frame >= 0 && e.frame < 24,
        )
    );
}
