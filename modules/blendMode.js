
import { Color, rgbToHslObj, rgbToHslObj } from './color.js';


//#region ブレンドモード

export function applyBlendToArrays(baseArray, supplyArray, mode) {
    const resultArray = [];

    const minLength = Math.min(baseArray.length, supplyArray.length);

    // supplyArray の要素を baseArray に適用
    for (let i = 0; i < minLength; i++) {
        resultArray.push(applyBlendMode(baseArray[i], supplyArray[i], mode));
    }

    // supplyArray が baseArray より小さい場合、残りの baseArray の要素をそのままコピー
    if (baseArray.length > supplyArray.length) {
        for (let i = minLength; i < baseArray.length; i++) {
            resultArray.push(baseArray[i]);
        }
    }

    return resultArray;
}

export function applyBlendMode(baseColor, blendColor, mode) {
    // Helper function to ensure values are between 0 and 255
    //const clamp = (value) => Math.max(0, Math.min(255, value));
    const clamp = (value) => Math.round(Math.max(0, Math.min(255, value)));
    const blendedAlpha = baseColor.a + blendColor.a * (1 - baseColor.a / 255);

    switch (mode) {
        case 'normal':
            return blendColor;

        case 'multiply':

            return new Color(
                clamp((baseColor.r * blendColor.r) / 255),
                clamp((baseColor.g * blendColor.g) / 255),
                clamp((baseColor.b * blendColor.b) / 255),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'screen':
            return new Color(
                clamp(255 - ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(255 - ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(255 - ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'overlay':
            return new Color(
                clamp(baseColor.r < 128 ? (2 * baseColor.r * blendColor.r) / 255 : 255 - 2 * ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(baseColor.g < 128 ? (2 * baseColor.g * blendColor.g) / 255 : 255 - 2 * ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(baseColor.b < 128 ? (2 * baseColor.b * blendColor.b) / 255 : 255 - 2 * ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'darken':
            return new Color(
                Math.min(baseColor.r, blendColor.r),
                Math.min(baseColor.g, blendColor.g),
                Math.min(baseColor.b, blendColor.b),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'lighten':
            return new Color(
                Math.max(baseColor.r, blendColor.r),
                Math.max(baseColor.g, blendColor.g),
                Math.max(baseColor.b, blendColor.b),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'color-dodge':
            return new Color(
                clamp(baseColor.r === 255 ? 255 : Math.min(255, ((blendColor.r * 255) / (255 - baseColor.r)))),
                clamp(baseColor.g === 255 ? 255 : Math.min(255, ((blendColor.g * 255) / (255 - baseColor.g)))),
                clamp(baseColor.b === 255 ? 255 : Math.min(255, ((blendColor.b * 255) / (255 - baseColor.b)))),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'color-burn':
            return new Color(
                clamp(baseColor.r === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.r) * 255) / baseColor.r))),
                clamp(baseColor.g === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.g) * 255) / baseColor.g))),
                clamp(baseColor.b === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.b) * 255) / baseColor.b))),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'hard-light':
            return new Color(
                clamp(blendColor.r < 128 ? (2 * baseColor.r * blendColor.r) / 255 : 255 - 2 * ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(blendColor.g < 128 ? (2 * baseColor.g * blendColor.g) / 255 : 255 - 2 * ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(blendColor.b < 128 ? (2 * baseColor.b * blendColor.b) / 255 : 255 - 2 * ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        // case 'soft-light':
        //     const softLight = (a, b) => {
        //         if (b < 128) {
        //             return (2 * ((a >> 1) + 64)) * (b / 255);
        //         } else {
        //             return 255 - (2 * (255 - ((a >> 1) + 64)) * (255 - b) / 255);
        //         }
        //     };
        //     return new Color(
        //         clamp(softLight(baseColor.r, blendColor.r)),
        //         clamp(softLight(baseColor.g, blendColor.g)),
        //         clamp(softLight(baseColor.b, blendColor.b)),
        //         blendedAlpha
        //         //Math.max(baseColor.a, blendColor.a)
        //     );

        case 'soft-light':
            const softLight = (b, s) => {
                b /= 255;
                s /= 255;
                let result;
                if (s < 0.5) {
                    result = b - (1 - 2 * s) * b * (1 - b);
                } else {
                    result = b + (2 * s - 1) * (Math.sqrt(b) - b);
                }
                return clamp(result * 255);
            };
            return new Color(
                softLight(baseColor.r, blendColor.r),
                softLight(baseColor.g, blendColor.g),
                softLight(baseColor.b, blendColor.b),
                blendedAlpha
            );

        case 'difference':
            return new Color(
                clamp(Math.abs(baseColor.r - blendColor.r)),
                clamp(Math.abs(baseColor.g - blendColor.g)),
                clamp(Math.abs(baseColor.b - blendColor.b)),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'exclusion':
            return new Color(
                clamp(baseColor.r + blendColor.r - 2 * baseColor.r * blendColor.r / 255),
                clamp(baseColor.g + blendColor.g - 2 * baseColor.g * blendColor.g / 255),
                clamp(baseColor.b + blendColor.b - 2 * baseColor.b * blendColor.b / 255),
                blendedAlpha
                //Math.max(baseColor.a, blendColor.a)
            );

        case 'hue':
        case 'saturation':
        case 'color':
        case 'luminosity': {
            // ベースカラーとブレンドカラーをHSLに変換
            const baseHSL = rgbToHslObj(baseColor.r, baseColor.g, baseColor.b, baseColor.a);
            const blendHSL = rgbToHslObj(blendColor.r, blendColor.g, blendColor.b, baseColor.a);

            let resultHSL = { h: baseHSL.h, s: baseHSL.s, l: baseHSL.l, a:baseHSL.a};

            if (mode === 'hue') {
                resultHSL.h = blendHSL.h;
            } else if (mode === 'saturation') {
                resultHSL.s = blendHSL.s;
            } else if (mode === 'color') {
                resultHSL.h = blendHSL.h;
                resultHSL.s = blendHSL.s;
            } else if (mode === 'luminosity') {
                resultHSL.l = blendHSL.l;
            }


            // アルファ値のブレンド
            resultHSL.a = baseColor.a + blendColor.a * (1 - baseColor.a / 255);
            // HSLからRGBに再変換
            const resultRGB = hslToRgbObj(resultHSL.h, resultHSL.s, resultHSL.l, resultHSL.a);

            return new Color(
                clamp(resultRGB.r),
                clamp(resultRGB.g),
                clamp(resultRGB.b),
                clamp(resultRGB.a)
            );
        }

        default:
            return blendColor;
    }//applyBlendMode
}

//#endregion
