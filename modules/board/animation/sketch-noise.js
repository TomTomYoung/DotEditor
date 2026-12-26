const { floor } = Math;
const lerp = (a, b, u) => a + (b - a) * u;
export function generator(seed) {
    let state = seed >>> 0;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}
// Smoothly interpolated lattice noise with independent random and noise seeds.
export function field(seed) {
    const rand = generator(seed);
    const table = Float32Array.from({ length: 4096 }, rand);
    function sample(x, y, z) {
        const X = floor(x),
            Y = floor(y),
            Z = floor(z);
        const f = (t) => t * t * (3 - 2 * t),
            u = f(x - X),
            v = f(y - Y);
        const row = (i) => lerp(table[i & 4095], table[(i + 1) & 4095], u);
        const plane = (i) => lerp(row(i), row(i + 37), v);
        const i = X + 37 * Y + 733 * Z;
        return lerp(plane(i), plane(i + 733), f(z - Z));
    }
    return (x, y = 0, z = 0) =>
        sample(x, y, z) * 0.65 + sample(2 * x, 2 * y, 2 * z) * 0.25 + sample(4 * x, 4 * y, 4 * z) * 0.1;
}
