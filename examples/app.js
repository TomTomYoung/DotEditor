import { examples } from './catalog.js';
import { composite, timeline, exposures, makeCanvas } from '../modules/board/animation/motion.js';
import { serialize } from '../modules/board/animation/project.js';
import { write, download } from '../modules/board/animation/export.js';
import { store } from '../modules/board/animation/storage.js';
const $ = (id) => document.getElementById(id),
    view = $('view'),
    ctx = view.getContext('2d');
const element = (tag, text, root) => {
    let el = document.createElement(tag);
    el.textContent = text;
    root.append(el);
    return el;
};
const link = (root, txt, url) => {
    let el = element('a', txt, $(root));
    el.href = url;
    return el;
};
const groups = [...new Set(examples.map((s) => s.group))];
let probe,
    current,
    p,
    line,
    at = 0,
    play = false,
    then = 0,
    group = '',
    page = 0,
    stamp = 0,
    live = 0,
    small = false;
const id = () => location.hash.slice(1);
const result = (msg) => {
    $('status').textContent = msg;
};
const run = (fn) => async () => {
    try {
        await fn();
    } catch (e) {
        result(e.message);
        console.error(e);
    }
};
const address = (i = null) => './animation.html?example=' + current.id + (i == null ? '' : '&part=' + i);
function show(t) {
    at = Math.floor(t);
    composite(ctx, p, line, at);
    $('seek').value = at;
    $('time').value = (at / 1000).toFixed(2) + ' s';
}
function toggle(state) {
    play = state;
    then = performance.now();
    $('play').textContent = play ? '停止' : '再生';
}
function tick(now) {
    if (play && now - then >= 33) {
        show((at + now - then) % line.end);
        then = now;
    }
    requestAnimationFrame(tick);
}
$('play').onclick = () => toggle(!play);
$('seek').oninput = () => {
    toggle(false);
    show(+$('seek').value);
};
function resize() {
    view.style.width = small ? p.w + 'px' : '100%';
    view.style.height = small ? p.h + 'px' : '100%';
    $('size').textContent = small ? '拡大' : '原寸';
}
$('size').onclick = () => {
    small = !small;
    resize();
};
function hit(ev) {
    const rect = view.getBoundingClientRect(),
        s = Math.min(rect.width / p.w, rect.height / p.h);
    const x = Math.floor((ev.clientX - rect.left - rect.width / 2) / s + p.w / 2),
        y = Math.floor((ev.clientY - rect.top - rect.height / 2) / s + p.h / 2);
    if (x < 0 || x >= p.w || y < 0 || y >= p.h) return -1;
    if (!probe || probe.canvas.width !== p.w || probe.canvas.height !== p.h)
        probe = makeCanvas(p.w, p.h).getContext('2d', { willReadFrequently: true });
    for (let i = p.layers.length - 1; i >= 0; i--) {
        const l = p.layers[i];
        if (l.overlay || !l.visible) continue;
        composite(probe, { layers: [l] }, { clocks: [line.clocks[i]] }, at);
        if (probe.getImageData(x, y, 1, 1).data[3] > 18) return i;
    }
    return -1;
}
view.onclick = (e) => {
    const i = hit(e);
    if (i >= 0) location.href = address(i);
};
view.onpointermove = (e) => {
    const i = hit(e);
    view.title = i < 0 ? '' : p.layers[i].name + ' を編集';
};
const select = run(async () => {
    let ticket = ++live;
    toggle(false);
    result('');
    const item = examples.find((s) => s.id === id()) || examples[0];
    const data = await item.build();
    if (ticket !== live) return;
    current = item;
    p = data;
    line = timeline(p);
    view.width = p.w;
    view.height = p.h;
    resize();
    $('title').textContent = p.title;
    document.title = p.title + ' | DotEditor 作例';
    $('tag').textContent = item.group + '　/　' + item.category;
    $('spec').textContent =
        p.w + ' × ' + p.h + ' px　' + p.layers.length + ' 層　' + (line.end / 1000).toFixed(2) + ' 秒';
    $('help').textContent = item.help;
    $('hint').textContent =
        item.group === '画像加工'
            ? '左が元絵、右が加工結果です。クリックして編集できます。'
            : p.layers.length === 1
              ? '絵をクリックすると編集画面が開きます。'
              : '絵の中をクリックすると、その部品を編集できます。';
    $('edit').href = address();
    $('layers').textContent = '部品を編集　' + p.layers.length;
    $('parts').replaceChildren();
    p.layers.forEach((l, i) => link('parts', l.name, address(i)));
    $('chapters').replaceChildren();
    item.variants?.forEach((label, i) => {
        const b = element('button', label, $('chapters'));
        b.classList.toggle('active', p.layers[i].visible);
        b.onclick = () => {
            p.layers.forEach((l, j) => (l.visible = j === i));
            for (const btn of $('chapters').children) btn.classList.toggle('active', btn === b);
            $('edit').href = address() + '&variant=' + i;
            show(at);
        };
    });
    for (const [label, t] of item.chapters || []) {
        let b = element('button', label, $('chapters'));
        b.onclick = () => {
            toggle(false);
            show(t);
        };
    }
    $('more').replaceChildren();
    for (const [label, to] of item.links || []) link('more', label, '#' + to);
    $('seek').max = line.end - 1;
    const still = p.layers.every((l) => l.frames.length === 1);
    $('play').disabled = $('seek').disabled = still;
    show(item.start || 0);
    toggle(!still && !matchMedia('(prefers-reduced-motion: reduce)').matches);
    document
        .querySelectorAll('#grid a')
        .forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + item.id));
});
function filters(choice) {
    group = choice;
    page = 0;
    $('cat').replaceChildren(new Option('全種類', ''));
    for (const c of new Set(examples.filter((s) => !group || s.group === group).map((s) => s.category)))
        $('cat').add(new Option(c, c));
    for (const b of $('groups').children) b.classList.toggle('active', b.value === group);
    const nav = $('groups'),
        selected = nav.querySelector('.active');
    if (selected && nav.scrollWidth > nav.clientWidth)
        nav.scrollLeft += selected.getBoundingClientRect().left - nav.getBoundingClientRect().left - 8;
}
const list = run(async () => {
    let version = ++stamp;
    let q = $('search').value.trim().toLowerCase();
    let items = examples.filter(
        (s) =>
            (!group || s.group === group) &&
            (!$('cat').value || s.category === $('cat').value) &&
            [s.name, s.help, s.group, s.category].join(' ').toLowerCase().includes(q),
    );
    $('count').textContent = (group || '作例一覧') + '　' + items.length + '点';
    const count = Math.max(1, Math.ceil(items.length / 12));
    page = Math.max(0, Math.min(count - 1, page));
    $('page').textContent = page + 1 + ' / ' + count;
    $('prev').disabled = !page;
    $('next').disabled = page + 1 >= count;
    $('grid').replaceChildren();
    if (!items.length) $('grid').textContent = '条件に合う作例がありません。';
    for (const item of items.slice(page * 12, page * 12 + 12)) {
        let a = link('grid', '', '#' + item.id);
        a.toggleAttribute('aria-current', (id() || examples[0].id) === item.id);
        let tile = element('div', '', a);
        tile.className = 'tile';
        element('small', item.category, a);
        a.append(item.name);
        a.onclick = () => window.scrollTo(0, 0);
        const data = await item.build(true);
        if (version !== stamp) return;
        let c = makeCanvas(data.w, data.h),
            tl = timeline(data);
        composite(c.getContext('2d'), data, tl, item.poster ?? item.start ?? Math.floor(tl.end * 0.32));
        c.style.width = Math.min(180, (105 * data.w) / data.h) + 'px';
        tile.append(c);
        await new Promise((resolve) => setTimeout(resolve, 0));
    }
});
for (const g of ['', ...groups]) {
    let b = element('button', g || 'すべて', $('groups'));
    b.value = g;
    const members = examples.filter((s) => !g || s.group === g);
    element('em', ' ' + members.length, b);
    b.onclick = () => {
        filters(g);
        $('search').value = '';
        list();
        location.hash = members[0].id;
    };
}
$('cat').onchange = $('search').oninput = () => {
    page = 0;
    list();
};
$('prev').onclick = () => {
    page--;
    list();
};
$('next').onclick = () => {
    page++;
    list();
};
$('library').onclick = run(async () => {
    const item = {
        title: p.title,
        game: current.category,
        tags: [current.group, current.category],
        star: false,
        parent: null,
        brushes: false,
        node: p.layers.some((l) => l.graph),
        data: new Blob([serialize(p)]),
        thumb: view.toDataURL(),
    };
    await store('library', (s) => s.add(item));
    result(item.title + ' をこのブラウザの素材庫に追加しました。');
});
$('save').onclick = run(async () => {
    const kind = $('type').value,
        proj = p;
    if (kind === 'source') download(new Blob([serialize(proj)]), proj.title + '.dot.json');
    else {
        const cuts = exposures(p, line),
            { blob, ext } = await write(kind, p, line, cuts, Math.min(p.cols, cuts.length), at, result);
        download(blob, proj.title + '.' + ext);
    }
    result('');
});
window.onhashchange = select;
filters(examples.find((s) => s.id === id())?.group || '');
select();
list();
requestAnimationFrame(tick);
