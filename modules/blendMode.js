
//いまんとこ使ってない


//#region ブレンドモード

export function applyBlendMode(baseColor, blendColor, mode) {
    // Helper function to ensure values are between 0 and 255
    const clamp = (value) => Math.max(0, Math.min(255, value));

    switch (mode) {
        case 'normal':
            return blendColor;

        case 'multiply':
            return new Color(
                clamp((baseColor.r * blendColor.r) / 255),
                clamp((baseColor.g * blendColor.g) / 255),
                clamp((baseColor.b * blendColor.b) / 255),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'screen':
            return new Color(
                clamp(255 - ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(255 - ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(255 - ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'overlay':
            return new Color(
                clamp(baseColor.r < 128 ? (2 * baseColor.r * blendColor.r) / 255 : 255 - 2 * ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(baseColor.g < 128 ? (2 * baseColor.g * blendColor.g) / 255 : 255 - 2 * ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(baseColor.b < 128 ? (2 * baseColor.b * blendColor.b) / 255 : 255 - 2 * ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'darken':
            return new Color(
                Math.min(baseColor.r, blendColor.r),
                Math.min(baseColor.g, blendColor.g),
                Math.min(baseColor.b, blendColor.b),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'lighten':
            return new Color(
                Math.max(baseColor.r, blendColor.r),
                Math.max(baseColor.g, blendColor.g),
                Math.max(baseColor.b, blendColor.b),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'color-dodge':
            return new Color(
                clamp(baseColor.r === 255 ? 255 : Math.min(255, ((blendColor.r * 255) / (255 - baseColor.r)))),
                clamp(baseColor.g === 255 ? 255 : Math.min(255, ((blendColor.g * 255) / (255 - baseColor.g)))),
                clamp(baseColor.b === 255 ? 255 : Math.min(255, ((blendColor.b * 255) / (255 - baseColor.b)))),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'color-burn':
            return new Color(
                clamp(baseColor.r === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.r) * 255) / baseColor.r))),
                clamp(baseColor.g === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.g) * 255) / baseColor.g))),
                clamp(baseColor.b === 0 ? 0 : Math.max(0, (255 - ((255 - blendColor.b) * 255) / baseColor.b))),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'hard-light':
            return new Color(
                clamp(blendColor.r < 128 ? (2 * baseColor.r * blendColor.r) / 255 : 255 - 2 * ((255 - baseColor.r) * (255 - blendColor.r)) / 255),
                clamp(blendColor.g < 128 ? (2 * baseColor.g * blendColor.g) / 255 : 255 - 2 * ((255 - baseColor.g) * (255 - blendColor.g)) / 255),
                clamp(blendColor.b < 128 ? (2 * baseColor.b * blendColor.b) / 255 : 255 - 2 * ((255 - baseColor.b) * (255 - blendColor.b)) / 255),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'soft-light':
            const softLight = (a, b) => {
                if (b < 128) {
                    return (2 * ((a >> 1) + 64)) * (b / 255);
                } else {
                    return 255 - (2 * (255 - ((a >> 1) + 64)) * (255 - b) / 255);
                }
            };
            return new Color(
                clamp(softLight(baseColor.r, blendColor.r)),
                clamp(softLight(baseColor.g, blendColor.g)),
                clamp(softLight(baseColor.b, blendColor.b)),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'difference':
            return new Color(
                clamp(Math.abs(baseColor.r - blendColor.r)),
                clamp(Math.abs(baseColor.g - blendColor.g)),
                clamp(Math.abs(baseColor.b - blendColor.b)),
                Math.max(baseColor.a, blendColor.a)
            );

        case 'exclusion':
            return new Color(
                clamp(baseColor.r + blendColor.r - 2 * baseColor.r * blendColor.r / 255),
                clamp(baseColor.g + blendColor.g - 2 * baseColor.g * blendColor.g / 255),
                clamp(baseColor.b + blendColor.b - 2 * baseColor.b * blendColor.b / 255),
                Math.max(baseColor.a, blendColor.a)
            );

        default:
            return blendColor;
    }
}

//#endregion
