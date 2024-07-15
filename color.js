




//#region Color

class Color {
    constructor(r, g, b, a = 255) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
}

function createColorObject(r, g, b) {
    return { r, g, b, a: 255 };
}

function hexToColor(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return new Color(r, g, b);
}

function colorToHex(color) {
    return `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`;
}

function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// RGB値を調整する関数
function adjustRGB(color, rAdjust, gAdjust, bAdjust) {
    return new Color(
        Math.max(0, Math.min(255, color.r + rAdjust)),
        Math.max(0, Math.min(255, color.g + gAdjust)),
        Math.max(0, Math.min(255, color.b + bAdjust)),
        color.a
    );
}

// RGB から HSB に変換する関数
function rgbToHsb(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, v = max;

    const d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max === min) {
        h = 0;
    } else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h * 360, s * 100, v * 100];
}

// HSB から RGB に変換する関数
function hsbToRgb(h, s, v) {
    h /= 360;
    s /= 100;
    v /= 100;
    let r, g, b;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
        case 0: r = v, g = t, b = p; break;
        case 1: r = q, g = v, b = p; break;
        case 2: r = p, g = v, b = t; break;
        case 3: r = p, g = q, b = v; break;
        case 4: r = t, g = p, b = v; break;
        case 5: r = v, g = p, b = q; break;
    }

    return [
        Math.round(r * 255),
        Math.round(g * 255),
        Math.round(b * 255)
    ];
}

// HSB値を調整する関数
function adjustHSB(color, hAdjust, sAdjust, bAdjust) {
    let [h, s, b] = rgbToHsb(color.r, color.g, color.b);

    h = (h + hAdjust + 360) % 360;
    s = Math.max(0, Math.min(100, s + sAdjust));
    b = Math.max(0, Math.min(100, b + bAdjust));

    const [r, g, b_] = hsbToRgb(h, s, b);
    return new Color(r, g, b_, color.a);
}

//#endregion



//既にJavaScriptオブジェクトであること
function convertJsonToColors(jsonData) {
    return jsonData.map(color => new Color(color.r, color.g, color.b, color.a));
}
//既にJavaScript配列であること
function convertHexToColors(hexArray) {
    return hexArray.map(hex => {
        const [r, g, b] = hexToRgb(hex);
        return new Color(r, g, b);
    });
}

function convertJsonTextToColors(jsonDataText) {
    const data = JSON.parse(jsonDataText);
    return data.map(color => new Color(color.r, color.g, color.b, color.a));
}

function hexToRgbArray(hex) {
    hex = hex.replace('#', '');
    let bigint = parseInt(hex, 16);
    let r = (bigint >> 16) & 255;
    let g = (bigint >> 8) & 255;
    let b = bigint & 255;
    return [r, g, b];
}

function convertHexTextToColors(hexDataText) {
    const data = JSON.parse(hexDataText);
    return data.map(hex => {
        const [r, g, b] = hexToRgbArray(hex);
        return new Color(r, g, b);
    });
}

function isJsonString(str) {
    try {
        JSON.parse(str);
        return true;
    } catch (e) {
        return false;
    }
}

function isHexColor(str) {
    const hexRegex = /^#([0-9A-Fa-f]{6})$/;
    return hexRegex.test(str);
}

function detectInputType(input) {
    if (isJsonString(input)) {
        return 'json';
    } else if (isHexColor(input)) {
        return 'hex';
    } else {
        return 'unknown';
    }
}


