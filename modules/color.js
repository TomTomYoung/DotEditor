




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

//JavaScriptのカラーピッカーはhexかつrgb
export function hexToPicker(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return new Color(r, g, b);

}

export function hexToColor(hex){
    const hexValue = hex.replace('#', '');
    const r = parseInt(hexValue.slice(0, 2), 16);
    const g = parseInt(hexValue.slice(2, 4), 16);
    const b = parseInt(hexValue.slice(4, 6), 16);
    const a = hexValue.length === 8 ? parseInt(hexValue.slice(6, 8), 16) : 255;

    return new Color(r, g, b, a);        
}

//JavaScriptのカラーピッカーはhexかつrgb
export function colorToPicker(color) {
    return `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`;
}

export function colorToHex(color) {
    const rHex = color.r.toString(16).padStart(2, '0');
    const gHex = color.g.toString(16).padStart(2, '0');
    const bHex = color.b.toString(16).padStart(2, '0');
    const aHex = color.a.toString(16).padStart(2, '0');

    return color.a === 255 ? `#${rHex}${gHex}${bHex}` : `#${rHex}${gHex}${bHex}${aHex}`;    
}


// ctx.fillStyle で使用する rgba(r, g, b, a) 形式に変換
export function colorToFillStyle(color) {
    const alpha = (color.a / 255).toFixed(2); // 0~1 に変換
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
}

// rgba(r, g, b, a) 形式から Color オブジェクトに変換
export function fillStyleToColor(rgba) {
    const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([\d\.]+)?\)/);
    if (!match) return null;

    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);
    const a = match[4] ? Math.round(parseFloat(match[4]) * 255) : 255;

    return new Color(r, g, b, a);
}



export function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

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

//#endregion Color


//#region Convert

//#region RGB / HSB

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

export function rgbToHsbArray(r, g, b, a = 255) {
    const [h, s, v] = rgbToHsb(r, g, b);
    return [h, s, v, a]
 
}
export function rgbToHsbObj(r, g, b, a = 255) {
    const [h, s, v] = rgbToHsb(r, g, b);
    return {h, s, v, a};
}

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

export function hsbToRgbArray(h, s, v, a = 255) {
    const [r, g, b] =  hsbToRgb(h, s, v);
    return [r, g, b, a];
}

export function hsbToRgbObj(h, s, v, a = 255) {
    const [r, g, b] = hsbToRgb(h, s, v);
    return {r, g, b, a};
}
//#endregion RGB / HSB 

//#region RGB / HSL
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

export function rgbToHslArray(r, g, b, a = 255) {
    const [h, s, l] = rgbToHsl(r, g, b);
    return [h, s, l, a];
}

export function rgbToHslObj(r, g, b, a = 255) {
    const [h, s, l] = rgbToHsl(r, g, b);
    return { h, s, l, a };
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

export function hslToRgbArray(h, s, l, a = 255) {
    const [r, g, b] = hslToRgb(h, s, l);
    return [r, g, b, a];
}

export function hslToRgbObj(h, s, l, a = 255) {
    const [r, g, b] = hslToRgb(h, s, l);
    return { r, g, b, a };  // アルファチャンネルとして a を追加
}

export function hueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
}

//#endregion RGB / HSL

//#region RGB / Lab

export function rgbToLab(rRgb, gRgb, bRgb) {
    let r1 = rRgb / 255, g1 = gRgb / 255, b1 = bRgb / 255;
    
    r1 = r1 > 0.04045 ? Math.pow((r1 + 0.055) / 1.055, 2.4) : r1 / 12.92;
    g1 = g1 > 0.04045 ? Math.pow((g1 + 0.055) / 1.055, 2.4) : g1 / 12.92;
    b1 = b1 > 0.04045 ? Math.pow((b1 + 0.055) / 1.055, 2.4) : b1 / 12.92;
    
    let x = (r1 * 0.4124 + g1 * 0.3576 + b1 * 0.1805) / 0.95047;
    let y = (r1 * 0.2126 + g1 * 0.7152 + b1 * 0.0722) / 1.00000;
    let z = (r1 * 0.0193 + g1 * 0.1192 + b1 * 0.9505) / 1.08883;
    
    x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
    y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
    z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
    
    let lLab = (116 * y) - 16;
    let aLab = 500 * (x - y);
    let bLab = 200 * (y - z);
    
    return [lLab, aLab, bLab];
}

export function rgbToLabArray(rRgb, gRgb, bRgb, alpha = 255) {
    const[lLab, aLab, bLab] = rgbToLab(rRgb, gRgb, bRgb);
    return [lLab, aLab, bLab, alpha];
}

export function rgbToLabObj(rRgb, gRgb, bRgb, alpha = 255) {
    const [lLab, aLab, bLab] = rgbToLab(rRgb, gRgb, bRgb);
    return { l:lLab, a:aLab, b: bLab ,alpha};
}

export function labToRgb(lLab, aLab, bLab) {
    let y = (lLab + 16) / 116;
    let x = aLab / 500 + y;
    let z = y - bLab / 200;
    
    let x3 = Math.pow(x, 3);
    let y3 = Math.pow(y, 3);
    let z3 = Math.pow(z, 3);
    
    x = x3 > 0.008856 ? x3 : (x - 16/116) / 7.787;
    y = y3 > 0.008856 ? y3 : (y - 16/116) / 7.787;
    z = z3 > 0.008856 ? z3 : (z - 16/116) / 7.787;
    
    x *= 0.95047;
    y *= 1.00000;
    z *= 1.08883;
    
    let rRgb = x *  3.2406 + y * -1.5372 + z * -0.4986;
    let gRgb = x * -0.9689 + y *  1.8758 + z *  0.0415;
    let bRgb = x *  0.0557 + y * -0.2040 + z *  1.0570;
    
    rRgb = rRgb > 0.0031308 ? 1.055 * Math.pow(rRgb, 1/2.4) - 0.055 : 12.92 * rRgb;
    gRgb = gRgb > 0.0031308 ? 1.055 * Math.pow(gRgb, 1/2.4) - 0.055 : 12.92 * gRgb;
    bRgb = bRgb > 0.0031308 ? 1.055 * Math.pow(bRgb, 1/2.4) - 0.055 : 12.92 * bRgb;
    
    return [
        Math.max(0, Math.min(255, Math.round(rRgb * 255))),
        Math.max(0, Math.min(255, Math.round(gRgb * 255))),
        Math.max(0, Math.min(255, Math.round(bRgb * 255)))
    ];
}

export function labToRgbArray(lLab, aLab, bLab, alpha = 255) {
    const [r, g, b] = labToRgb(lLab, aLab, bLab);
    return [r, g, b, alpha];
}

export function labToRgbObj(lLab, aLab, bLab, alpha = 255) {
    const [rRgb, gRgb, bRgb] = labToRgb(lLab, aLab, bLab);
    return { r: rRgb, g: gRgb, b: bRgb, a: alpha };
}

//#endregion RGB / Lab

//#region RGB / XYZ
export function rgbToXyz(r, g, b) {
    function pivotRgb(value) {
        return value > 0.04045 ? Math.pow((value + 0.055) / 1.055, 2.4) : value / 12.92;
    }
    r = pivotRgb(r / 255);
    g = pivotRgb(g / 255);
    b = pivotRgb(b / 255);

    // const x = r * 0.4124 + g * 0.3576 + b * 0.1805;
    // const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
    // const z = r * 0.0193 + g * 0.1192 + b * 0.9505;

    const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
    const y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750;
    const z = r * 0.0193339 + g * 0.1191920 + b * 0.9503041;    

    return [x, y, z];
}

export function rgbToXyzArray(r, g, b, a = 255) {
    const [x,y,z] = rgbToXyz(r, g, b);
    return [x,y,z,a];
}

export function rgbToXyzObj(r, g, b, a = 255) {
    const [x, y, z] = rgbToXyz(r, g, b);
    return { x, y, z, a};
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

export function xyzToRgbArray(x, y, z, a = 255) {
    const[r,g,b] = xyzToRgb(x, y, z);
    return [r,g,b,a];
}

export function xyzToRgbObj(x, y, z, a = 255) {
    const [r, g, b] = xyzToRgb(x, y, z);
    return { r, g, b, a };
}

//#endregion RGB / XYZ


//#endregion Convert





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


