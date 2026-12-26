// The practice target belongs to the gallery only. No target, wait or slow
// motion is baked into the graph, the timeline, or exported sprites.
const dummy = [
    '    oo       oo    ',
    '    oco     oco    ',
    '   oobbooooobboo   ',
    '  ooccccccbbbbboo  ',
    ' oocccccccbbbbbao  ',
    ' occccbbbbbbbbbao  ',
    'occcbbbbbbbbbbbaao ',
    'ocbbbbbbbbbbbbbbao ',
    'obbbboobbbboobbbao ',
    'obbbbwwbbbbwwbbaao ',
    'oabbbwwbbbbwwbbaao ',
    'oaabbbbbbbbbbbaaao ',
    ' oaabbbbbbbbaaaao  ',
    '  oaaaaaaaaaaaao   ',
    '   oooooooooooo    ',
    '   obbao   oabbo   ',
    '   ooooo   ooooo   ',
];
const fills = { o: '#1b223a', a: '#3b4e70', b: '#647fa2', c: '#9eb6d2', w: '#fcfaf1' };
const struck = { o: '#c7e2ff', a: '#322248', b: '#573854', c: '#95617a', w: '#ffe194' };
function target(palette) {
    const c = document.createElement('canvas');
    c.width = 19;
    c.height = 17;
    const g = c.getContext('2d');
    dummy.forEach((row, y) =>
        [...row].forEach((k, x) => {
            if (k === ' ') return;
            g.fillStyle = palette[k];
            g.fillRect(x, y, 1, 1);
        }),
    );
    return c;
}

// Pause on the contact pose. The target takes the impulse when the stop ends,
// then overshoots its resting point once before settling.
let sprites;
export function drawStrike(ctx, image, age, pose) {
    const [contact, , hold, dx, dy, early] = pose;
    sprites ??= [target(fills), target(struck)];
    const at = age - contact;
    const jab = early !== undefined && age >= early && at < 0;
    const lock = jab ? age === early : at >= 0 && at < hold + 1;
    const t = Math.max(0, at - hold);
    const kick = jab
        ? 6 * Math.sin((Math.PI * (age - early)) / (contact - early))
        : t < 22
          ? Math.sin(t * 0.275) * Math.exp(-t * 0.16) * (12 + hold * 4)
          : 0;
    let x = 64 + dx * kick,
        y = 64 + dy * kick;
    if (lock) {
        x += dx * 3;
        y += dy * 3;
    }
    const squash = lock ? 0.18 : 0.009 * kick;
    const shape = Math.abs(dy) > 0.8 ? 1 + squash : 1 - squash;
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.fillStyle = '#24304b';
    ctx.beginPath();
    ctx.ellipse(64, 89, 28, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(kick * dx * 0.017);
    ctx.scale(shape, 1 / shape);
    ctx.drawImage(sprites[Number(lock)], -27, -27, 57, 51);
    ctx.restore();
    if (image) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(image, 0, 0);
        ctx.restore();
    }
}

export function strikePractice(card, age, pose) {
    const frame = card.frames[Math.floor(age)];
    if (frame) {
        if (!card.overlay) card.overlay = document.createElement('canvas');
        if (card.overlay.width !== frame.width) card.overlay.width = card.overlay.height = frame.width;
        card.overlay.getContext('2d').putImageData(frame, 0, 0);
    }
    drawStrike(card.canvas.getContext('2d'), frame ? card.overlay : null, age, pose);
}
