// Deliberately small Processing dialect. Parse into closures over sketch scopes.
// No eval, DOM, host objects, property access or unbounded user loops.
const types = new Set(
    'void float double int boolean color String char long let const var function'.split(' '),
);
const precedence = {
    '=': 1,
    '+=': 1,
    '-=': 1,
    '*=': 1,
    '/=': 1,
    '%=': 1,
    '?': 2,
    '||': 3,
    '&&': 4,
    '==': 5,
    '!=': 5,
    '<': 6,
    '>': 6,
    '<=': 6,
    '>=': 6,
    '+': 7,
    '-': 7,
    '*': 8,
    '/': 8,
    '%': 8,
};
function fail(line, message) {
    throw Error(line + ' 行目　' + message);
}
export function tokenize(source) {
    const tokens = [];
    const pattern =
        /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[\da-fA-F]{6}\b|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?[fF]?|[\p{L}_$][\p{L}\p{N}_$]*|==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|%=|&&|\|\||./guy;
    let line = 1;
    for (const [value] of source.matchAll(pattern)) {
        if (!/^\s|^\/\/|^\/\*/.test(value)) tokens.push({ value, line });
        line += value.split('\n').length - 1;
    }
    tokens.push({ value: '', line });
    return tokens;
}
const scope = (parent) => Object.create(parent);
function binary(op, a, b, line) {
    if (Array.isArray(a) || Array.isArray(b)) fail(line, '配列には添字を指定してください');
    switch (op) {
        case '+': {
            const v = a + b;
            if (typeof v === 'string' && v.length > 4096) fail(line, '文字列が長すぎます');
            return v;
        }
        case '-':
            return a - b;
        case '*':
            return a * b;
        case '/':
            return a / b;
        case '%':
            return a % b;
        case '==':
            return a === b;
        case '!=':
            return a !== b;
        case '<':
            return a < b;
        case '>':
            return a > b;
        case '<=':
            return a <= b;
        case '>=':
            return a >= b;
    }
    fail(line, '演算子を確認してください');
}

export function compileSketch(source, api, globals) {
    const tokens = tokenize(source),
        functions = new Map(),
        root = scope(null);
    const steps = 1500000;
    let pos = 0,
        depth = 0,
        budget = steps,
        allocated = 0;
    const at = () => tokens[pos].value;
    const eat = (s) => at() === s && !!++pos;
    function need(s) {
        if (!eat(s))
            fail(
                tokens[pos].line,
                '「' + s + '」が必要です。' + (at() ? '「' + at() + '」の前を確認してください' : ''),
            );
    }
    function name() {
        if (!/^[\p{L}_$]/u.test(at())) fail(tokens[pos].line, '名前が必要です');
        return tokens[pos++].value;
    }
    function spend(line) {
        if (--budget < 0) fail(line, '1 コマの計算量を超えました。ループの終了条件を確認してください');
    }
    function call(id, args, line) {
        spend(line);
        if (functions.has(id)) {
            if (depth >= 48) fail(line, '関数の呼び出しが深すぎます');
            const { params, body } = functions.get(id),
                local = scope(root);
            if (params.length !== args.length) fail(line, id + ' の引数は ' + params.length + ' 個です');
            params.forEach((key, i) => (local[key] = args[i]));
            depth++;
            const out = body(local);
            depth--;
            return out?.value;
        }
        if (!Object.hasOwn(api, id)) fail(line, '未定義の関数 ' + id + '()');
        if (id !== 'outList' && args.some(Array.isArray)) fail(line, '配列には添字を指定してください');
        try {
            return api[id](...args);
        } catch (e) {
            fail(line, e.message);
        }
    }
    function variable(id, line) {
        function owner(env) {
            for (let p = env; p; p = Object.getPrototypeOf(p)) if (Object.hasOwn(p, id)) return p;
        }
        const read = (env) => {
            const p = owner(env);
            if (p) return p[id];
            if (Object.hasOwn(globals, id)) return globals[id];
            fail(line, '未定義の変数 ' + id);
        };
        read.ref = (env) => {
            const p = owner(env);
            if (!p) fail(line, '代入できません　' + id);
            return [p, id];
        };
        return read;
    }
    function write(left, op, right, line, post = false) {
        if (!left.ref) fail(line, '変数か配列の要素に代入してください');
        return (env) => {
            const [obj, key] = left.ref(env),
                old = obj[key],
                v = right(env);
            if (Array.isArray(obj) && Array.isArray(v)) fail(line, '一次元配列のみ使えます');
            obj[key] = op === '=' ? v : binary(op[0], old, v, line);
            return post ? old : obj[key];
        };
    }
    function argumentList(item, end) {
        const a = [];
        if (!eat(end)) {
            do {
                a.push(item());
            } while (eat(','));
            need(end);
        }
        return a;
    }
    function primary() {
        const { value: s, line } = tokens[pos];
        if (eat('(')) {
            const v = expr();
            need(')');
            return v;
        }
        if (eat('-') || eat('+') || eat('!')) {
            const v = expr(9);
            return (env) => (s === '!' ? !v(env) : s === '-' ? -v(env) : +v(env));
        }
        if (eat('++') || eat('--')) return write(expr(9), s, () => 1, line);
        if (eat('new')) {
            if (!types.has(name())) fail(line, '数値配列を指定してください');
            need('[');
            const size = expr();
            need(']');
            return (env) => {
                const n = size(env);
                if (!Number.isInteger(n) || n < 0 || n > 65536 || (allocated += n) > 2000000)
                    fail(line, '配列の要素数が範囲外です');
                return new Array(n).fill(0);
            };
        }
        if (eat('[') || eat('{')) {
            const list = argumentList(() => expr(), s === '[' ? ']' : '}');
            return (env) => {
                if ((allocated += list.length) > 2000000) fail(line, '配列の要素数が範囲外です');
                const values = list.map((v) => v(env));
                if (values.some(Array.isArray)) fail(line, '一次元配列のみ使えます');
                return values;
            };
        }
        if (/^\d|^\.\d/.test(s)) {
            pos++;
            const n = Number(s.replace(/[fF]$/, ''));
            return () => n;
        }
        if (s[0] === '#') {
            pos++;
            return () => s;
        }
        if (/^["']/.test(s)) {
            if (s.length < 2) fail(line, '文字列を閉じてください');
            pos++;
            const text = s.slice(1, -1).replace(/\\(.)/g, '$1');
            return () => text;
        }
        if (eat('true') || eat('false')) return () => s === 'true';
        const id = name();
        if (eat('(')) {
            const args = argumentList(() => expr(), ')');
            return (env) =>
                call(
                    id,
                    args.map((v) => v(env)),
                    line,
                );
        }
        const read = variable(id, line);
        if (eat('.')) {
            need('length');
            return (env) => read(env)?.length || 0;
        }
        if (!eat('[')) return read;
        const idx = expr();
        need(']');
        const access = (env) => {
            const [arr, i] = access.ref(env);
            return arr[i];
        };
        access.ref = (env) => {
            const arr = read(env),
                i = idx(env);
            if (!Array.isArray(arr) || !Number.isInteger(i) || i < 0 || i >= arr.length)
                fail(line, id + ' の添字が範囲外です');
            return [arr, i];
        };
        return access;
    }
    function expr(min = 1) {
        let v = primary();
        if (at() === '++' || at() === '--') {
            const { value, line } = tokens[pos++];
            v = write(v, value, () => 1, line, true);
        }
        while (Object.hasOwn(precedence, at()) && precedence[at()] >= min) {
            const { value: op, line } = tokens[pos++],
                p = precedence[op],
                left = v;
            if (op === '?') {
                const yes = expr();
                need(':');
                const no = expr(2);
                v = (env) => (left(env) ? yes(env) : no(env));
            } else {
                const right = expr(p === 1 ? 1 : p + 1);
                if (p === 1) v = write(left, op, right, line);
                else if (op === '&&') v = (env) => left(env) && right(env);
                else if (op === '||') v = (env) => left(env) || right(env);
                else v = (env) => binary(op, left(env), right(env), line);
            }
        }
        return v;
    }
    function type() {
        const kind = name();
        if (eat('[')) need(']');
        return kind;
    }
    function declaration(global) {
        const kind = type(),
            id = name();
        if (global && eat('(')) {
            const params = argumentList(() => {
                if (types.has(at())) type();
                return name();
            }, ')');
            if (functions.has(id)) fail(tokens[pos].line, id + ' が重複しています');
            need('{');
            const body = block();
            functions.set(id, { params, body });
            return () => {};
        }
        const defs = [];
        let key = id;
        do {
            if (defs.length) key = name();
            if (eat('[')) need(']');
            const init = eat('=') ? expr() : () => (kind === 'boolean' ? false : 0);
            defs.push([key, init]);
        } while (eat(','));
        need(';');
        return (env) => {
            for (const [id, v] of defs) env[id] = v(env);
        };
    }
    function statement(global = false, loop = false) {
        const { line } = tokens[pos];
        if (eat(';')) return () => {};
        if (eat('{')) {
            const body = block(false, loop);
            return (env) => body(scope(env));
        }
        if (eat('if')) {
            need('(');
            const cond = expr();
            need(')');
            const yes = statement(false, loop),
                no = eat('else') ? statement(false, loop) : () => {};
            return (env) => (cond(env) ? yes(env) : no(env));
        }
        const forLoop = eat('for');
        if (forLoop || eat('while')) {
            need('(');
            const init = forLoop ? statement() : () => {};
            const cond = at() === ';' ? () => true : expr();
            if (forLoop) need(';');
            const next = at() === ')' ? () => {} : expr();
            need(')');
            const body = statement(false, true);
            return (parent) => {
                const env = scope(parent);
                init(env);
                while (cond(env)) {
                    spend(line);
                    const result = body(env);
                    if (result?.kind === 'break') break;
                    if (result?.kind === 'return') return result;
                    next(env);
                }
            };
        }
        if (eat('return')) {
            const v = at() === ';' ? () => {} : expr();
            need(';');
            return (env) => ({ kind: 'return', value: v(env) });
        }
        if (loop && (at() === 'break' || at() === 'continue')) {
            const kind = name();
            need(';');
            return () => ({ kind });
        }
        if (types.has(at()) && tokens[pos + 1].value !== '(') return declaration(global);
        const v = expr();
        need(';');
        return (env) => {
            v(env);
        };
    }
    function block(global = false, loop = false) {
        const stmts = [];
        while (at() && at() !== '}') stmts.push(statement(global, loop));
        if (!global) need('}');
        return (env) => {
            for (const s of stmts) {
                const result = s(env);
                if (result) return result;
            }
        };
    }
    const init = block(true);
    if (at()) fail(tokens[pos].line, '余分な「}」があります');
    if (!functions.has('draw') && !functions.has('setup')) fail(1, 'void draw() { … } を定義してください');
    init(root);
    if (functions.has('setup')) call('setup', [], 1);
    return () => {
        budget = steps;
        if (functions.has('draw')) call('draw', [], 1);
    };
}
