import { library, schema, types, categories, makeNode, connect } from './node-model.js';
const $ = (id) => document.getElementById(id);
export function el(tag, cls, text) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) element.textContent = text;
    return element;
}
export function installBoard(ui) {
    const board = $('ngBoard'),
        scene = $('ngScene'),
        blocks = $('ngBlocks'),
        svg = $('ngLinks'),
        inspector = $('ngInspector');
    let scale = 1,
        ox = 0,
        oy = 0,
        drag,
        waiting;
    const nodeEls = new Map(),
        ports = new Map(),
        slot = (id, dir, k) => JSON.stringify([id, dir, k]);
    const selected = () => ui.graph.nodes.find((n) => n.id === ui.id);
    const coords = (e) => {
        const r = board.getBoundingClientRect();
        return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale];
    };
    const color = (element, type) => element.style.setProperty('--dot', types[type][1]);
    const paintHeader = (element, spec) => element.style.setProperty('--head', categories[spec.category]);
    for (const [type, [name]] of Object.entries(types)) {
        const item = el('span', '', name);
        color(item, type);
        $('ngLegend').append(item);
    }
    function transform() {
        scene.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + scale + ')';
        const unit = scale < 0.6 ? 44 : 22;
        board.style.backgroundSize = unit * scale + 'px ' + unit * scale + 'px';
        board.style.backgroundPosition = ox + 'px ' + oy + 'px';
        $('ngFit').textContent = Math.round(scale * 100) + '% · 全体';
    }
    function fit() {
        const list = ui.graph.nodes,
            w = board.clientWidth,
            h = board.clientHeight;
        if (!list.length || !w || !h) return;
        const x = Math.min(...list.map((n) => n.x)),
            y = Math.min(...list.map((n) => n.y));
        const dx = Math.max(...list.map((n) => n.x + 190)) - x;
        const dy = Math.max(...list.map((n) => n.y + nodeEls.get(n.id).offsetHeight)) - y;
        scale = Math.max(0.12, Math.min(1.18, (w - 42) / dx, (h - 40) / dy));
        ox = (w - dx * scale) / 2 - x * scale;
        oy = (h - dy * scale) / 2 - y * scale;
        transform();
    }
    function zoom(factor, x = board.clientWidth / 2, y = board.clientHeight / 2) {
        const next = Math.min(2.5, Math.max(0.12, scale * factor));
        ox = x - ((x - ox) * next) / scale;
        oy = y - ((y - oy) * next) / scale;
        scale = next;
        transform();
    }
    board.onwheel = (e) => {
        if (e.target.matches('input,select')) {
            e.preventDefault();
            return;
        }
        e.preventDefault();
        const r = board.getBoundingClientRect();
        zoom(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top);
    };
    $('ngOut').onclick = () => zoom(0.8);
    $('ngIn').onclick = () => zoom(1.25);
    $('ngFit').onclick = fit;
    function pos(port) {
        const e = port.button,
            r = e.getBoundingClientRect(),
            s = scene.getBoundingClientRect();
        return [(r.x + r.width / 2 - s.x) / scale, (r.y + r.height / 2 - s.y) / scale];
    }
    function curve([ax, ay], [bx, by], type, ghost = false) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = Math.max(40, Math.abs(bx - ax) * 0.45);
        path.setAttribute(
            'd',
            'M' +
                ax +
                ' ' +
                ay +
                ' C' +
                (ax + d) +
                ' ' +
                ay +
                ' ' +
                (bx - d) +
                ' ' +
                by +
                ' ' +
                bx +
                ' ' +
                by,
        );
        path.setAttribute('stroke', types[type][1]);
        path.style.opacity = ghost ? 1 : 0.85;
        if (ghost) path.setAttribute('stroke-dasharray', '6 4');
        svg.append(path);
    }
    function wires(cursor) {
        svg.replaceChildren();
        for (const [id, a, j, b] of ui.graph.links) {
            const from = ports.get(slot(id, 'output', a)),
                to = ports.get(slot(j, 'input', b));
            curve(pos(from), pos(to), from.type);
        }
        if (waiting && cursor) {
            const p = pos(waiting);
            if (waiting.dir === 'output') curve(p, cursor, waiting.type, true);
            else curve(cursor, p, waiting.type, true);
        }
    }
    function select(id) {
        if (ui.id === id) return;
        nodeEls.get(ui.id)?.classList.remove('active');
        ui.id = id;
        nodeEls.get(id)?.classList.add('active');
        inspect();
    }
    function removeWire(id, key) {
        ui.change((g) => {
            g.links = g.links.filter((l) => l[2] !== id || l[3] !== key);
        });
    }
    function mark(port) {
        waiting = port;
        board.classList.toggle('linking', !!port);
        for (const p of ports.values()) {
            p.button.classList.toggle('wait', p === port);
            p.button.classList.toggle(
                'match',
                !!port && p.type === port.type && p.dir !== port.dir && p.id !== port.id,
            );
        }
        if (port) ui.note(types[port.type][0] + ' の端子を選択　／　Esc で解除');
        wires();
    }
    function finish(target) {
        const first = waiting;
        mark(null);
        if (!target || target === first) {
            ui.status();
            return;
        }
        if (target.dir === first.dir) {
            mark(target);
            return;
        }
        const [a, b] = first.dir === 'output' ? [first, target] : [target, first];
        ui.change((g) => connect(g, [a.id, a.key, b.id, b.key]));
    }
    function socket(n, dir, key, type) {
        const button = el('button', 'ngPort');
        const port = { id: n.id, dir, key, type, button };
        button.dataset.port = key;
        button.title = (dir === 'output' ? '出力' : '入力') + '　' + key + '（' + types[type][0] + '）';
        button.setAttribute('aria-label', button.title);
        color(button, type);
        ports.set(slot(n.id, dir, key), port);
        button.onpointerdown = (e) => {
            e.stopPropagation();
            if (e.button !== 0 || drag) return;
            e.preventDefault();
            select(n.id);
            if (waiting) {
                finish(port);
                return;
            }
            mark(port);
            drag = { kind: 'wire', id: e.pointerId, start: [e.clientX, e.clientY] };
            board.setPointerCapture(e.pointerId);
        };
        button.onclick = (e) => {
            if (e.detail === 0) {
                if (waiting) finish(port);
                else mark(port);
            }
        };
        return button;
    }
    function field(n, key, info) {
        const box = el('div', 'ngControl');
        const parts = info.type === 'vector' ? 2 : 1;
        for (let i = 0; i < parts; i++) {
            const input = el(info.options ? 'select' : 'input');
            if (info.options) for (const opt of info.options) input.add(new Option(opt, opt));
            else
                input.type = { number: 'number', vector: 'number', flag: 'checkbox', color: 'color' }[
                    info.type
                ];
            input.setAttribute('aria-label', key + (parts === 2 ? [' X', ' Y'][i] : ''));
            input.dataset.field = slot(n.id, key, i);
            if (input.type === 'number')
                Object.assign(input, {
                    step: info.step || 0.1,
                    min: info.min ?? -10000,
                    max: info.max ?? 10000,
                });
            const prop = info.type === 'flag' ? 'checked' : 'value';
            const get = () => (parts === 2 ? n.values[key][i] : n.values[key]);
            input[prop] = get();
            // Older presets may carry fractional values finer than the declared step.
            // Keep the exact value editable instead of rounding it on the slider.
            if (input.type === 'number') {
                const value = input.value;
                for (const v of [parts === 2 ? info.value[i] : info.value, value]) {
                    input.value = v;
                    if (input.validity.stepMismatch) {
                        const places = Math.max(
                            ...[v, input.min, input.step].map((x) => (String(x).split('.')[1] || '').length),
                        );
                        input.step = places ? '1e-' + places : '1';
                        if (input.validity.stepMismatch) input.step = 'any';
                    }
                }
                input.value = value;
            }
            let recorded = false;
            input.oninput = () => {
                if (input.type === 'number' && (input.value === '' || !input.validity.valid)) return;
                if (!recorded) {
                    ui.remember();
                    recorded = true;
                }
                const v = input.type === 'number' ? +input.value : input[prop];
                if (parts === 2) n.values[key][i] = v;
                else n.values[key] = v;
                for (const peer of $('nodes').querySelectorAll('[data-field]')) {
                    if (peer !== input && peer.dataset.field === input.dataset.field) peer[prop] = v;
                }
                ui.schedule();
            };
            input.onchange = input.onblur = () => {
                recorded = false;
                input[prop] = get();
            };
            box.append(input);
        }
        return box;
    }
    function inputs(n, spec, side = false) {
        const rows = [];
        for (const [key, info] of Object.entries(spec.inputs)) {
            const row = el('div', side ? 'ngField' : 'ngCell input'),
                label = el('span', 'ngName', key);
            label.title = key;
            const link = ui.graph.links.find((l) => l[2] === n.id && l[3] === key);
            if (!side && !info.options) row.append(socket(n, 'input', key, info.type));
            row.append(label);
            if (link) {
                if (side) {
                    const hint = el('span', 'ngHint', '#' + link[0] + ' · ' + link[1]);
                    color(hint, info.type);
                    hint.title = hint.textContent;
                    row.append(hint);
                } else {
                    const cut = el('button', 'ngCut', '×');
                    cut.title = key + ' の接続を外す';
                    cut.onclick = () => removeWire(n.id, key);
                    row.append(cut);
                }
            } else if (info.value !== undefined) row.append(field(n, key, info));
            else if (side) row.append(el('span', 'ngHint', '未接続'));
            rows.push(row);
        }
        return rows;
    }
    // Reuse the same validated inputs and undo boundaries as the node inspector.
    function adjust(n, key, info) {
        const row = el('div', 'ngField'),
            label = el('span', 'ngName', key);
        label.title = key;
        const box = field(n, key, info);
        const input = box.firstElementChild;
        if (input.type === 'number' && info.type === 'number' && info.max - info.min <= 360) {
            const slider = el('input');
            slider.type = 'range';
            slider.setAttribute('aria-label', key + 'を調整');
            for (const k of ['min', 'max', 'step', 'value']) slider[k] = input[k];
            slider.dataset.field = input.dataset.field;
            slider.oninput = () => {
                input.value = slider.value;
                input.oninput();
            };
            slider.onchange = input.onchange;
            box.prepend(slider);
        } else if (input.type === 'color') {
            const hex = el('input');
            hex.setAttribute('aria-label', key + 'のカラーコード');
            hex.maxLength = 7;
            hex.spellcheck = false;
            hex.dataset.field = input.dataset.field;
            hex.value = input.value;
            hex.onchange = () => {
                const value = hex.value.trim().replace(/^#/, '');
                if (/^[0-9a-f]{6}$/i.test(value) && '#' + value.toLowerCase() !== input.value) {
                    input.value = '#' + value;
                    input.oninput();
                    input.onchange();
                }
                hex.value = input.value;
            };
            hex.onkeydown = (e) => {
                if (e.key === 'Enter') hex.blur();
            };
            box.append(hex);
        }
        row.append(label, box);
        return row;
    }
    function quickFields(reset) {
        waiting = null;
        const panel = $('ngFields');
        const expanded = new Map([...panel.children].map((e) => [e.dataset.id, e.open]));
        const top = reset ? 0 : panel.scrollTop;
        panel.replaceChildren();
        for (const n of ui.graph.nodes) {
            const spec = schema(n);
            const fields = Object.entries(spec.inputs).filter(
                ([key, info]) =>
                    info.value !== undefined && !ui.graph.links.some((l) => l[2] === n.id && l[3] === key),
            );
            if (!fields.length && n.kind !== 'script') continue;
            const group = el('details');
            group.dataset.id = n.id;
            const main = n.kind === 'script' || n.kind === 'plume';
            group.open =
                (!reset ? expanded.get(String(n.id)) : undefined) ?? (main || !panel.childElementCount);
            const heading = el('summary', '', n.kind === 'script' ? '基本設定' : spec.name);
            if (ui.graph.nodes.some((other) => other.kind === n.kind && other.id !== n.id))
                heading.append(el('small', '', '#' + n.id));
            group.append(heading);
            for (const [key, info] of fields) group.append(adjust(n, key, info));
            if (n.kind === 'script') group.append(editButton(n));
            panel.append(group);
        }
        if (!panel.childElementCount)
            panel.append(el('p', '', 'ノードで部品を追加すると、設定を変更できます。'));
        panel.scrollTop = top;
    }
    function editButton(n) {
        const b = el('button', 'ngEdit', 'コードを編集');
        b.onclick = () => ui.openScript(n);
        return b;
    }
    function inspect() {
        inspector.replaceChildren();
        const n = selected();
        $('ngDelete').disabled = $('ngCopy').disabled = !n || n.kind === 'output';
        if (!n) {
            inspector.append(el('p', '', 'ノードを選ぶと設定を変更できます。'));
            return;
        }
        const spec = schema(n);
        const heading = el('div', 'ngTitle', spec.name + '　#' + n.id);
        paintHeader(heading, spec);
        inspector.append(heading, ...inputs(n, spec, true));
        if (n.kind === 'script') {
            inspector.append(editButton(n), el('p', '', '出力　' + Object.keys(spec.outputs).join('・')));
        } else if (n.kind === 'time')
            inspector.append(
                el('p', '', '周期は 0 以上 1 未満、進行度は 0 から 1、角度は 0° 以上 360° 未満です。'),
            );
        else if (n.kind === 'spell')
            inspector.append(
                el('p', '', '自動再生を外すと進行度でコマを指定できます。隕石の着弾は前面に含まれます。'),
            );
        else if (n.kind === 'output')
            inspector.append(el('p', '', 'ここに接続した画像をプレビューし、タイムラインへ送ります。'));
    }
    function place(block, n) {
        block.style.transform = 'translate(' + n.x + 'px,' + n.y + 'px)';
    }
    function render() {
        waiting = null;
        drag = null;
        board.classList.remove('linking');
        ports.clear();
        nodeEls.clear();
        blocks.replaceChildren();
        for (const n of ui.graph.nodes) {
            const spec = schema(n),
                block = el('div', 'ngBlock');
            block.dataset.id = n.id;
            block.dataset.kind = n.kind;
            block.classList.toggle('active', n.id === ui.id);
            place(block, n);
            nodeEls.set(n.id, block);
            const h = el('div', 'ngHead', spec.name);
            h.append(el('small', '', '#' + n.id));
            paintHeader(block, spec);
            block.append(h);
            for (const [key, type] of Object.entries(spec.outputs)) {
                const row = el('div', 'ngCell output'),
                    label = el('span', 'ngName', key);
                label.title = key;
                row.append(label, socket(n, 'output', key, type));
                block.append(row);
            }
            block.append(...inputs(n, spec));
            if (n.kind === 'script') block.append(editButton(n));
            blocks.append(block);
        }
        inspect();
        wires();
    }
    board.onpointerdown = (e) => {
        if (e.button !== 0 || drag) return;
        if (waiting) {
            mark(null);
            ui.status();
        }
        const block = e.target.closest('.ngBlock');
        if (block) select(Number(block.dataset.id));
        if (block && !e.target.closest('.ngHead')) return;
        if (!block) select(null);
        e.preventDefault();
        const n = selected();
        drag = {
            id: e.pointerId,
            kind: block ? 'node' : 'pan',
            start: [e.clientX, e.clientY],
            origin: block ? [n.x, n.y] : [ox, oy],
        };
        board.setPointerCapture(e.pointerId);
    };
    board.onpointermove = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.start[0],
            dy = e.clientY - drag.start[1];
        if (Math.hypot(dx, dy) < 3 && !drag.moved) return;
        if (drag.kind === 'node' && !drag.moved) ui.remember();
        drag.moved = true;
        if (drag.kind === 'wire') {
            wires(coords(e));
            return;
        }
        if (drag.kind === 'pan') {
            ox = drag.origin[0] + dx;
            oy = drag.origin[1] + dy;
            transform();
            return;
        }
        const n = selected();
        n.x = Math.round(drag.origin[0] + dx / scale);
        n.y = Math.round(drag.origin[1] + dy / scale);
        place(nodeEls.get(n.id), n);
        wires();
    };
    board.onpointerup = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const link = drag.kind === 'wire' && drag.moved;
        drag = null;
        if (link) {
            const button = document.elementFromPoint(e.clientX, e.clientY)?.closest('.ngPort');
            finish([...ports.values()].find((p) => p.button === button));
        }
    };
    board.onpointercancel = () => {
        drag = null;
        mark(null);
        ui.status();
    };
    function add(kind, copy) {
        ui.change((g) => {
            const id = Math.max(...g.nodes.map((n) => n.id)) + 1;
            const candidate = copy
                ? structuredClone(copy)
                : makeNode(
                      id,
                      kind,
                      (board.clientWidth / 2 - ox) / scale - 95,
                      (board.clientHeight / 2 - oy) / scale - 100,
                  );
            candidate.id = id;
            const collides = (x, y) =>
                g.nodes.some(
                    (n) =>
                        Math.abs(n.x - x) < 220 &&
                        y + 240 > n.y &&
                        y < n.y + nodeEls.get(n.id).offsetHeight + 25,
                );
            const origin = candidate.x;
            if (g.nodes.length === 1) {
                candidate.x = g.nodes[0].x - 530;
                candidate.y = g.nodes[0].y;
            }
            for (let i = 1; i <= g.nodes.length * 2 + 1 && collides(candidate.x, candidate.y); i++) {
                candidate.x = origin + Math.ceil(i / 2) * 255 * (i % 2 ? -1 : 1);
            }
            g.nodes.push(candidate);
            ui.id = id;
        });
        const n = selected();
        if (
            n &&
            (ox + n.x * scale < 0 ||
                oy + n.y * scale < 0 ||
                ox + (n.x + 190) * scale > board.clientWidth ||
                oy + (n.y + 125) * scale > board.clientHeight)
        )
            fit();
    }
    $('ngCopy').onclick = () => {
        if (selected()) add(selected().kind, selected());
    };
    $('ngDelete').onclick = () =>
        ui.change((g) => {
            g.nodes = g.nodes.filter((n) => n.id !== ui.id);
            g.links = g.links.filter((l) => l[0] !== ui.id && l[2] !== ui.id);
            ui.id = null;
        });
    const menu = $('ngMenu'),
        search = $('ngSearch');
    function catalog() {
        const items = $('ngItems');
        items.replaceChildren();
        for (const [kind, spec] of Object.entries(library)) {
            if (
                kind === 'output' ||
                !(kind + spec.category + spec.name).includes(search.value.trim().toLowerCase())
            )
                continue;
            const b = el('button', '', spec.name);
            paintHeader(b, spec);
            b.title = spec.category;
            b.dataset.add = kind;
            b.onclick = () => {
                menu.hidden = true;
                add(kind);
            };
            items.append(b);
        }
    }
    $('ngAdd').onclick = () => {
        menu.hidden = !menu.hidden;
        if (!menu.hidden) {
            search.value = '';
            catalog();
            search.focus();
        }
    };
    search.oninput = catalog;
    search.onkeydown = (e) => {
        if (e.key === 'Enter') $('ngItems').firstElementChild?.click();
    };
    $('nodes').addEventListener('pointerdown', (e) => {
        if (!e.target.closest('#ngMenu,#ngAdd')) menu.hidden = true;
    });
    $('nodes').addEventListener('cancel', (e) => {
        if (!menu.hidden || waiting) {
            e.preventDefault();
            menu.hidden = true;
            drag = null;
            mark(null);
            ui.status();
        }
    });
    new ResizeObserver(() => {
        if ($('nodes').open && ui.graph) fit();
    }).observe(board);
    return { render, fit, quickFields };
}
