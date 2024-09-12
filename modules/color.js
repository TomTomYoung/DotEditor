




//#region Color

export class Color {
    constructor(r, g, b, a = 255) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
}

export function createColorObject(r, g, b) {
    return { r, g, b, a: 255 };
}

export function hexToColor(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return new Color(r, g, b);
}

export function colorToHex(color) {
    return `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`;
}

export function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// RGB値を調整する関数
export function adjustRGB(color, rAdjust, gAdjust, bAdjust) {
    return new Color(
        Math.max(0, Math.min(255, color.r + rAdjust)),
        Math.max(0, Math.min(255, color.g + gAdjust)),
        Math.max(0, Math.min(255, color.b + bAdjust)),
        color.a
    );
}

// RGB から HSB に変換する関数
export function rgbToHsb(r, g, b) {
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
export function hsbToRgb(h, s, v) {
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
export function adjustHSB(color, hAdjust, sAdjust, bAdjust) {
    let [h, s, b] = rgbToHsb(color.r, color.g, color.b);

    h = (h + hAdjust + 360) % 360;
    s = Math.max(0, Math.min(100, s + sAdjust));
    b = Math.max(0, Math.min(100, b + bAdjust));

    const [r, g, b_] = hsbToRgb(h, s, b);
    return new Color(r, g, b_, color.a);
}

export function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    const d = max - min;

    if (max === min) {
        h = s = 0; // 無彩色
    } else {
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h * 360, s * 100, l * 100];
}

export function hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;
    let r, g, b;

    if (s === 0) {
        r = g = b = l; // 無彩色
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hueToRgb(p, q, h + 1 / 3);
        g = hueToRgb(p, q, h);
        b = hueToRgb(p, q, h - 1 / 3);
    }

    return [
        Math.round(r * 255),
        Math.round(g * 255),
        Math.round(b * 255)
    ];
}

export function hueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
}


// function rgbToLab(r, g, b) {
//     function pivotRgb(value) {
//         return value > 0.04045 ? Math.pow((value + 0.055) / 1.055, 2.4) : value / 12.92;
//     }
//     r = pivotRgb(r / 255);
//     g = pivotRgb(g / 255);
//     b = pivotRgb(b / 255);

//     const x = r * 0.4124 + g * 0.3576 + b * 0.1805;
//     const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
//     const z = r * 0.0193 + g * 0.1192 + b * 0.9505;

//     function pivotXYZ(value) {
//         return value > 0.008856 ? Math.pow(value, 1 / 3) : (7.787 * value) + (16 / 116);
//     }

//     const Xn = 0.95047, Yn = 1, Zn = 1.08883;
//     const l = (116 * pivotXYZ(y / Yn)) - 16;
//     const a = 500 * (pivotXYZ(x / Xn) - pivotXYZ(y / Yn));
//     const b = 200 * (pivotXYZ(y / Yn) - pivotXYZ(z / Zn));

//     return [l, a, b];
// }

// function labToRgb(l, a, b) {
//     function pivotLab(value) {
//         return value > 0.206893 ? Math.pow(value, 3) : (value - 16 / 116) / 7.787;
//     }

//     const y = (l + 16) / 116;
//     const x = a / 500 + y;
//     const z = y - b / 200;

//     const Xn = 0.95047, Yn = 1, Zn = 1.08883;
//     const xR = pivotLab(x) * Xn;
//     const yR = pivotLab(y) * Yn;
//     const zR = pivotLab(z) * Zn;

//     function pivotRgb(value) {
//         return value > 0.0031308 ? 1.055 * Math.pow(value, 1 / 2.4) - 0.055 : value * 12.92;
//     }

//     const r = pivotRgb(xR * 3.2406 + yR * -1.5372 + zR * -0.4986);
//     const g = pivotRgb(xR * -0.9689 + yR * 1.8758 + zR * 0.0415);
//     const b = pivotRgb(xR * 0.0557 + yR * -0.2040 + zR * 1.0570);

//     return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
// }


export function rgbToLab(r, g, b) {
    let r1 = r / 255, g1 = g / 255, b1 = b / 255;
    
    r1 = r1 > 0.04045 ? Math.pow((r1 + 0.055) / 1.055, 2.4) : r1 / 12.92;
    g1 = g1 > 0.04045 ? Math.pow((g1 + 0.055) / 1.055, 2.4) : g1 / 12.92;
    b1 = b1 > 0.04045 ? Math.pow((b1 + 0.055) / 1.055, 2.4) : b1 / 12.92;
    
    let x = (r1 * 0.4124 + g1 * 0.3576 + b1 * 0.1805) / 0.95047;
    let y = (r1 * 0.2126 + g1 * 0.7152 + b1 * 0.0722) / 1.00000;
    let z = (r1 * 0.0193 + g1 * 0.1192 + b1 * 0.9505) / 1.08883;
    
    x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
    y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
    z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
    
    return [(116 * y) - 16, 500 * (x - y), 200 * (y - z)];
}

export function labToRgb(l, a, b) {
    let y = (l + 16) / 116;
    let x = a / 500 + y;
    let z = y - b / 200;
    
    let x3 = Math.pow(x, 3);
    let y3 = Math.pow(y, 3);
    let z3 = Math.pow(z, 3);
    
    x = x3 > 0.008856 ? x3 : (x - 16/116) / 7.787;
    y = y3 > 0.008856 ? y3 : (y - 16/116) / 7.787;
    z = z3 > 0.008856 ? z3 : (z - 16/116) / 7.787;
    
    x *= 0.95047;
    y *= 1.00000;
    z *= 1.08883;
    
    let r = x *  3.2406 + y * -1.5372 + z * -0.4986;
    let g = x * -0.9689 + y *  1.8758 + z *  0.0415;
    let b1 = x *  0.0557 + y * -0.2040 + z *  1.0570;
    
    r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
    g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
    b1 = b1 > 0.0031308 ? 1.055 * Math.pow(b1, 1/2.4) - 0.055 : 12.92 * b1;
    
    return [
        Math.max(0, Math.min(255, Math.round(r * 255))),
        Math.max(0, Math.min(255, Math.round(g * 255))),
        Math.max(0, Math.min(255, Math.round(b1 * 255)))
    ];
}

export function rgbToXyz(r, g, b) {
    function pivotRgb(value) {
        return value > 0.04045 ? Math.pow((value + 0.055) / 1.055, 2.4) : value / 12.92;
    }
    r = pivotRgb(r / 255);
    g = pivotRgb(g / 255);
    b = pivotRgb(b / 255);

    const x = r * 0.4124 + g * 0.3576 + b * 0.1805;
    const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
    const z = r * 0.0193 + g * 0.1192 + b * 0.9505;

    return [x, y, z];
}

export function xyzToRgb(x, y, z) {
    const r = x * 3.2406 + y * -1.5372 + z * -0.4986;
    const g = x * -0.9689 + y * 1.8758 + z * 0.0415;
    const b = x * 0.0557 + y * -0.2040 + z * 1.0570;

    function pivotRgb(value) {
        return value > 0.0031308 ? 1.055 * Math.pow(value, 1 / 2.4) - 0.055 : value * 12.92;
    }

    return [Math.round(pivotRgb(r) * 255), Math.round(pivotRgb(g) * 255), Math.round(pivotRgb(b) * 255)];
}

//#endregion



//既にJavaScriptオブジェクトであること
export function convertJsonToColors(jsonData) {
    return jsonData.map(color => new Color(color.r, color.g, color.b, color.a));
}
//既にJavaScript配列であること
export function convertHexToColors(hexArray) {
    return hexArray.map(hex => {
        const [r, g, b] = hexToRgb(hex);
        return new Color(r, g, b);
    });
}

export function convertJsonTextToColors(jsonDataText) {
    const data = JSON.parse(jsonDataText);
    return data.map(color => new Color(color.r, color.g, color.b, color.a));
}

export function hexToRgbArray(hex) {
    hex = hex.replace('#', '');
    let bigint = parseInt(hex, 16);
    let r = (bigint >> 16) & 255;
    let g = (bigint >> 8) & 255;
    let b = bigint & 255;
    return [r, g, b];
}

export function convertHexTextToColors(hexDataText) {
    const data = JSON.parse(hexDataText);
    return data.map(hex => {
        const [r, g, b] = hexToRgbArray(hex);
        return new Color(r, g, b);
    });
}

export function isJsonString(str) {
    try {
        JSON.parse(str);
        return true;
    } catch (e) {
        return false;
    }
}

export function isHexColor(str) {
    const hexRegex = /^#([0-9A-Fa-f]{6})$/;
    return hexRegex.test(str);
}

export function detectInputType(input) {
    if (isJsonString(input)) {
        return 'json';
    } else if (isHexColor(input)) {
        return 'hex';
    } else {
        return 'unknown';
    }
}


