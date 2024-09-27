import { Color, createColorObject } from '../../../color.js';


//#region パレット

//#region 色空間

// //パレット生成
// function generateRGColorArray(rRowCount, gColCount) {
//     const colorArray = [];
//     for (let r = 0; r < rRowCount; r++) {
//         for (let g = 0; g < gColCount; g++) {
//             const rValue = Math.round((r / (rRowCount - 1)) * 255);
//             const gValue = Math.round((g / (gColCount - 1)) * 255);
//             colorArray.push(createColorObject(rValue, gValue, 0));
//         }
//     }
//     return colorArray;
// }
// //パレット生成
// function generateGBColorArray(gRowCount, bColCount) {
//     const colorArray = [];
//     for (let g = 0; g < gRowCount; g++) {
//         for (let b = 0; b < bColCount; b++) {
//             const gValue = Math.round((g / (gRowCount - 1)) * 255);
//             const bValue = Math.round((b / (bColCount - 1)) * 255);
//             colorArray.push(createColorObject(0, gValue, bValue));
//         }
//     }
//     return colorArray;
// }
// //パレット生成
// function generateBRColorArray(bRowCount, rColCount) {
//     const colorArray = [];
//     for (let b = 0; b < bRowCount; b++) {
//         for (let r = 0; r < rColCount; r++) {
//             const bValue = Math.round((b / (bRowCount - 1)) * 255);
//             const rValue = Math.round((r / (rColCount - 1)) * 255);
//             colorArray.push(createColorObject(rValue, 0, bValue));
//         }
//     }
//     return colorArray;
// }

export function generateRGColorArray(rRowCount, gColCount, rstart = 0, rend = 255, gstart = 0, gend = 255) {
    const colorArray = [];
    for (let r = 0; r < rRowCount; r++) {
        for (let g = 0; g < gColCount; g++) {
            const rValue = Math.round(rstart + (r / (rRowCount - 1)) * (rend - rstart));
            const gValue = Math.round(gstart + (g / (gColCount - 1)) * (gend - gstart));
            colorArray.push(createColorObject(rValue, gValue, 0));
        }
    }
    return colorArray;
}

export function generateGBColorArray(gRowCount, bColCount, gstart = 0, gend = 255, bstart = 0, bend = 255) {
    const colorArray = [];
    for (let g = 0; g < gRowCount; g++) {
        for (let b = 0; b < bColCount; b++) {
            const gValue = Math.round(gstart + (g / (gRowCount - 1)) * (gend - gstart));
            const bValue = Math.round(bstart + (b / (bColCount - 1)) * (bend - bstart));
            colorArray.push(createColorObject(0, gValue, bValue));
        }
    }
    return colorArray;
}

export function generateBRColorArray(bRowCount, rColCount, bstart = 0, bend = 255, rstart = 0, rend = 255) {
    const colorArray = [];
    for (let b = 0; b < bRowCount; b++) {
        for (let r = 0; r < rColCount; r++) {
            const bValue = Math.round(bstart + (b / (bRowCount - 1)) * (bend - bstart));
            const rValue = Math.round(rstart + (r / (rColCount - 1)) * (rend - rstart));
            colorArray.push(createColorObject(rValue, 0, bValue));
        }
    }
    return colorArray;
}

// function generateHSBColorArray(hueCount, saturationCount) {
//     const colorArray = [];
//     for (let h = 0; h < hueCount; h++) {
//         for (let s = 0; s < saturationCount; s++) {
//             const hue = (h / (hueCount - 1)) * 360;
//             const saturation = (s / (saturationCount - 1)) * 100;
//             const [r, g, b] = hsbToRgb(hue, saturation, 100);
//             colorArray.push(new Color(r, g, b));
//         }
//     }
//     return colorArray;
// }

export function generateHSBColorArray(hRowCount, sColCount, v = 100, hstart = 0, hend = 360, sstart = 0, send = 1) {
    const colorArray = [];
    for (let h = 0; h < hRowCount; h++) {
        for (let s = 0; s < sColCount; s++) {
            const hValue = hstart + (h / (hRowCount - 1)) * (hend - hstart);
            const sValue = sstart + (s / (sColCount - 1)) * (send - sstart);
            colorArray.push(hsbToRgbArray(hValue, sValue, v));
        }
    }
    return colorArray;
}

// lRowCount は明度の分割数。
// abColCount はaとbの範囲内の分割数。
// lstart, lend は明度Lの範囲 (通常は0〜100)。
// astart, aend はaの範囲 (-128〜127)。
// bstart, bend はbの範囲 (-128〜127)。
export function generateLabColorArray(lRowCount, abColCount, lstart = 0, lend = 100, astart = -128, aend = 127, bstart = -128, bend = 127) {
    const colorArray = [];
    for (let l = 0; l < lRowCount; l++) {
        for (let ab = 0; ab < abColCount; ab++) {
            const lValue = lstart + (l / (lRowCount - 1)) * (lend - lstart);
            const aValue = astart + (ab / (abColCount - 1)) * (aend - astart);
            const bValue = bstart + (ab / (abColCount - 1)) * (bend - bstart);
            colorArray.push(labToRgbArray(lValue, aValue, bValue));
        }
    }
    return colorArray;
}

// hRowCount: 色相（H）の分割数
// slColCount: 彩度（S）と明度（L）の分割数
// hstart, hend: 色相（H）の範囲（0〜360）
// sstart, send: 彩度（S）の範囲（0〜100）
// lstart, lend: 明度（L）の範囲（0〜100）
export function generateHslColorArray(hRowCount, slColCount, hstart = 0, hend = 360, sstart = 0, send = 1, lstart = 0, lend = 1) {
    const colorArray = [];
    for (let h = 0; h < hRowCount; h++) {
        for (let sl = 0; sl < slColCount; sl++) {
            const hValue = hstart + (h / (hRowCount - 1)) * (hend - hstart);
            const sValue = sstart + (sl / (slColCount - 1)) * (send - sstart);
            const lValue = lstart + (sl / (slColCount - 1)) * (lend - lstart);
            colorArray.push(hslToRgbArray(hValue, sValue, lValue));
        }
    }
    return colorArray;
}

//#endregion 色空間

//#region ノイズ

// 一次元ガウスノイズを生成する関数(ボックスミュラー)
// 二つの独立した一様分布の乱数 $U_1$ と $U_2$ を生成します（コードでは Math.random() を使用）。
// これらを用いて、標準正規分布（平均0、分散1）に従う乱数 $Z_0$ を生成します。
// 最後に、所望の平均 $\mu$ と標準偏差 $\sigma$ に調整します。
export function generateGaussianNoise(mean, stdDev) {
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return z0 * stdDev + mean;
}

//一次元配列->二次元化
// function generate2DGaussianNoise(width, height, stdDev) {
//     const noise = Array(height).fill().map(() => Array(width).fill().map(() => generateGaussianNoise(0, stdDev)));
//     return noise;
// }
//一次元ガウスノイズの配列返す
export function generateGaussianArray(mean, stdDev, length) {
    const noiseArray = [];
    for (let i = 0; i < length; i++) {
        noiseArray.push(generateGaussianNoise(mean, stdDev));
    }
    return noiseArray;
}
//ヒスト化
export function toHistogram(data) {
    const numBins = data.length;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const binWidth = (max - min) / numBins;

    const histogram = Array(numBins).fill(0);

    data.forEach(value => {
        const binIndex = Math.min(
            numBins - 1,
            Math.floor((value - min) / binWidth)
        );
        histogram[binIndex]++;
    });

    return histogram;
}

export function createHistogram(data, numBins) {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const binWidth = (max - min) / numBins;

    // ヒストグラムの配列を初期化
    const histogram = Array(numBins).fill(0);

    // データをヒストグラムに分配
    data.forEach(value => {
        const binIndex = Math.min(
            numBins - 1, // 上限を設定
            Math.floor((value - min) / binWidth)
        );
        histogram[binIndex]++;
    });

    return histogram;
}
//0-1化
export function normalizeArray(array) {
    const min = Math.min(...array);
    const max = Math.max(...array);

    return array.map(value => (value - min) / (max - min));
}

//#region ガウス亜種

//出力0-1線形変換
// 簡単で計算が速い
// -3 から +3 の範囲を 0 から 1 にマッピング
// 範囲外の値はクリッピングされる
export function gaussianTo01Linear(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return Math.max(0, Math.min(1, (noise + 3) / 6));
}

//累積分布関数
// 統計的に正確な変換
// 常に0-1の範囲に収まる
// 計算コストが少し高い
export function gaussianTo01CDF(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 0.5 * (1 + erf((noise - mean) / (stdDev * Math.sqrt(2))));
}

// Error function (erf) approximation
export function erf(x) {
    const sign = (x >= 0) ? 1 : -1;
    const t = 1.0 / (1.0 + 0.3275911 * Math.abs(x));
    const y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sign * y;
}

//タンジェント
// 滑らかな変換
// 常に0-1の範囲に収まる
// 中央付近の変化が線形変換よりも大きい
export function gaussianTo01Tan(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 0.5 + Math.atan(noise / 2) / Math.PI;
}

//シグモイド
// S字カーブの変換
// 常に0-1の範囲に収まる
// 中央付近の変化が大きく、端の方が緩やか
export function gaussianTo01Sigmoid(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 1 / (1 + Math.exp(-noise));
}

//#endregion

//#endregion

// ランダムな色配列を生成する関数
export function generateRandomColorArray(count) {
    return Array(count).fill().map(() => new Color(
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256)
    ));
}

// 一次元色配列にガウスノイズを適用する関数
export function applyGaussianNoiseToColorArray(colors, stdDev) {
    return colors.map(color => new Color(
        Math.max(0, Math.min(255, Math.round(color.r + generateGaussianNoise(0, stdDev)))),
        Math.max(0, Math.min(255, Math.round(color.g + generateGaussianNoise(0, stdDev)))),
        Math.max(0, Math.min(255, Math.round(color.b + generateGaussianNoise(0, stdDev))))
    ));
}

//数式準拠
export function gauss2D(x, y, centerX, centerY, sigma) {
    const dx = x - centerX;
    const dy = y - centerY;
    const exponent = -(dx * dx + dy * dy) / (2 * sigma * sigma);
    return Math.exp(exponent);
}

export function applyGaussian2DNoiseToColorArray(rows, cols, centerX, centerY, sigma) {
    const colors = [];
    let min = Infinity;
    let max = -Infinity;

    // ガウス値を生成し、最小値と最大値を記録
    const gaussValues = [];
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const value = gauss2D(x, y, centerX, centerY, sigma);
            gaussValues.push(value);
            min = Math.min(min, value);
            max = Math.max(max, value);
        }
    }

    // ガウス値を-3から3の範囲にスケーリングし、色に変換
    for (const value of gaussValues) {
        const scaled = -3 + (value - min) / (max - min) * 6;
        const intensity = Math.round((scaled + 3) / 6 * 255);
        colors.push(new Color(intensity, intensity, intensity));
    }

    return colors;
}

// 一次元パーリンノイズを生成する関数
export function generatePerlinNoise1D(size, octaves = 4, persistence = 0.5) {
    const noise = Array(size).fill(0);
    for (let octave = 0; octave < octaves; octave++) {
        const frequency = 1 << octave;
        const amplitude = persistence ** octave;
        for (let i = 0; i < size; i++) {
            const sample = (i / size) * frequency;
            const left = Math.floor(sample);
            const right = (left + 1) % size;
            const t = sample - left;
            noise[i] += (lerp(Math.random(), Math.random(), t) * amplitude);
        }
    }
    return noise;
}

// 二次元パーリンノイズを生成する関数
export function generatePerlinNoise2D(width, height, octaves = 4, persistence = 0.5) {
    const noise = Array(height).fill().map(() => Array(width).fill(0));
    for (let octave = 0; octave < octaves; octave++) {
        const frequency = 1 << octave;
        const amplitude = persistence ** octave;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const sampleX = (x / width) * frequency;
                const sampleY = (y / height) * frequency;
                const left = Math.floor(sampleX);
                const top = Math.floor(sampleY);
                const right = (left + 1) % width;
                const bottom = (top + 1) % height;
                const tx = sampleX - left;
                const ty = sampleY - top;
                const topLeft = Math.random();
                const topRight = Math.random();
                const bottomLeft = Math.random();
                const bottomRight = Math.random();
                noise[y][x] += (bilerp(topLeft, topRight, bottomLeft, bottomRight, tx, ty) * amplitude);
            }
        }
    }
    return noise;
}

// 線形補間関数
function lerp(a, b, t) {
    return a + t * (b - a);
}

// 双線形補間関数
function bilerp(tl, tr, bl, br, tx, ty) {
    const top = lerp(tl, tr, tx);
    const bottom = lerp(bl, br, tx);
    return lerp(top, bottom, ty);
}





// 一次元ガウスノイズを生成する関数(ボックスミュラー)をB値に用いる
//generateGaussianRGBPaletteに統合された
//mean128であるから128を中心に分散する
// function generateRGPlaneWithGaussianB(rows, cols, bMean = 128, bStdDev = 50) {
//     const colors = [];
//     for (let r = 0; r < rows; r++) {
//         for (let c = 0; c < cols; c++) {
//             const rValue = Math.round((r / (rows - 1)) * 255);
//             const gValue = Math.round((c / (cols - 1)) * 255);
//             const bValue = Math.max(0, Math.min(255, Math.round(generateGaussianNoise(bMean, bStdDev))));
//             colors.push(new Color(rValue, gValue, bValue));
//         }
//     }
//     return colors;
// }

//任意の値をボックスミュラー
export function generateGaussianRGBPalette(rows, cols, mean, stdDev, applyToR, applyToG, applyToB) {
    const colors = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let rValue = Math.round((r / (rows - 1)) * 255);
            let gValue = Math.round((c / (cols - 1)) * 255);
            let bValue = Math.round((r + c) / (rows + cols - 2) * 255);

            if (applyToR) {
                rValue = Math.max(0, Math.min(255, Math.round(generateGaussianNoise(mean, stdDev))));
            }
            if (applyToG) {
                gValue = Math.max(0, Math.min(255, Math.round(generateGaussianNoise(mean, stdDev))));
            }
            if (applyToB) {
                bValue = Math.max(0, Math.min(255, Math.round(generateGaussianNoise(mean, stdDev))));
            }

            colors.push(new Color(rValue, gValue, bValue));
        }
    }
    return colors;
}


export function generateRGPlaneWithGaussianHistB(rows, cols, bMean = 128, bStdDev = 50) {
    const length = rows * cols;
    //一次元ガウシアン
    const bValues = normalizeArray(toHistogram(generateGaussianArray(bMean, bStdDev, length)));

    const colors = [];
    let index = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const rValue = Math.round((r / (rows - 1)) * 255);
            const gValue = Math.round((c / (cols - 1)) * 255);
            const bValue = 255 * bValues[index++];
            colors.push(new Color(rValue, gValue, bValue));
        }
    }
    return colors;
}

//任意の値をガウシアンヒスト（これを正規化して0-1としてから*255）とする
export function generateRGPlaneWithGaussianHist(rows, cols, mean = 128, stdDev = 50, applyToR, applyToG, applyToB) {
    const length = rows * cols;
    const rValues = applyToR ? normalizeArray(toHistogram(generateGaussianArray(mean, stdDev, length))) : null;
    const gValues = applyToG ? normalizeArray(toHistogram(generateGaussianArray(mean, stdDev, length))) : null;
    const bValues = applyToB ? normalizeArray(toHistogram(generateGaussianArray(mean, stdDev, length))) : null;

    const colors = [];
    let index = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const rValue = applyToR ? 255 * rValues[index] : Math.round((r / (rows - 1)) * 255);
            const gValue = applyToG ? 255 * gValues[index] : Math.round((c / (cols - 1)) * 255);
            const bValue = applyToB ? 255 * bValues[index] : Math.round(((r + c) / (rows + cols - 2)) * 255);
            colors.push(new Color(rValue, gValue, bValue));
            index++;
        }
    }
    return colors;
}

export function generateRGPlaneWithGaussianHistB2D(rows, cols, centerR, centerG, sigma) {
    const colors = [];
    const maxDistance = Math.sqrt(Math.pow(rows / 2, 2) + Math.pow(cols / 2, 2));

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const rValue = Math.round((r / (rows - 1)) * 255);
            const gValue = Math.round((c / (cols - 1)) * 255);

            // 中心からの距離を計算
            const dr = r - centerR;
            const dg = c - centerG;
            const distance = Math.sqrt(dr * dr + dg * dg);

            // ガウス関数を使用してB値を計算
            const gaussianValue = Math.exp(-(distance * distance) / (2 * sigma * sigma));

            // B値を0-255の範囲にスケーリング
            const bValue = Math.round(gaussianValue * 255);

            colors.push(new Color(rValue, gValue, bValue));
        }
    }

    return colors;
}




//#endregion

