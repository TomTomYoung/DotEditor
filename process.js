


class ProcessingTarget {
    constructor(id, name, type) {
        this.id = id;
        this.name = name;
        this.type = type; // 'grid', 'layer', or 'palette'
    }
}

//これは不要
function updateProcessTargetSelect() {
    const select = document.getElementById('processTargetSelect');
    select.innerHTML = '<option value="">Select target</option>';

    const options = [
        { value: 'grid_main', text: 'Main Grid' },
        { value: 'current_layer', text: 'Current Layer' },
        { value: 'current_palette', text: 'Current Palette' },
        { value: 'selection', text: 'Selection' },
        { value: 'layer', text: 'Specific Layer' },
        { value: 'palette', text: 'Specific Palette' }
    ];

    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.text;
        select.appendChild(optionElement);
    });

    // デフォルト値を設定
    select.value = 'current_layer';  // 例として 'current_layer' を初期値に設定

    // レイヤーとパレットの選択用入力フィールドを追加
    const container = select.parentElement;
    const layerInput = document.createElement('input');
    layerInput.id = 'layerIdInput';
    layerInput.type = 'number';
    layerInput.placeholder = 'Layer ID';
    layerInput.style.display = 'none';
    container.appendChild(layerInput);

    const paletteInput = document.createElement('input');
    paletteInput.id = 'paletteIdInput';
    paletteInput.type = 'text';
    paletteInput.placeholder = 'Palette ID';
    paletteInput.style.display = 'none';
    container.appendChild(paletteInput);

    select.addEventListener('change', () => {
        layerInput.style.display = select.value === 'layer' ? 'inline' : 'none';
        paletteInput.style.display = select.value === 'palette' ? 'inline' : 'none';
    });
}

function getProcessSelectedTarget() {
    const target = document.getElementById('processTargetSelect').value;

    switch (target) {
        case 'grid_main':
            return { type: 'grid', target: grid.layers };
        case 'current_layer':
            return { type: 'layer', target: grid.currentLayer };
        case 'current_palette':
            return { type: 'palette', target: paletteManager.getCurrentPalette() };
        case 'selection':
            return { type: 'selection', target: grid.selectionManager.selection };
        case 'layer':
            const layerId = parseInt(document.getElementById('layerIdInput').value);
            return { type: 'layer', target: grid.getLayer(layerId) };
        case 'palette':
            const paletteId = document.getElementById('paletteIdInput').value;
            return { type: 'palette', target: paletteManager.getPalette(paletteId) };
        default:
            return null;
    }
}


// 色の明るさを調整する関数
// colors: 色の配列, factor: 明るさの調整係数（1より大きいと明るく、1より小さいと暗く）
function scaleColors(colors, factor) {
    return colors.map(color => new Color(
        Math.min(255, Math.max(0, Math.round(color.r * factor))),
        Math.min(255, Math.max(0, Math.round(color.g * factor))),
        Math.min(255, Math.max(0, Math.round(color.b * factor))),
        color.a
    ));
}
// 色を反転させる関数
// function invertColors(colors) {
//     return colors.map(color => new Color(255 - color.r, 255 - color.g, 255 - color.b, color.a));
// }

function invertColors(targetObj) {
    function invert(color) {
        return new Color(255 - color.r, 255 - color.g, 255 - color.b, color.a);
    }

    switch (targetObj.type) {
        case 'grid':
            targetObj.target.forEach(layer => {
                layer.cells = layer.cells.map(row => row.map(invert));
            });
            grid.draw();
            break;
        case 'layer':
            targetObj.target.cells = targetObj.target.cells.map(row => row.map(invert));
            grid.draw();
            break;
        case 'palette':
            if (targetObj.target) {
                targetObj.target.setColors(targetObj.target.colors.map(invert));
                paletteManager.updatePaletteDisplay();
            }
            break;
        case 'selection':
            if (targetObj.target) {
                for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                    for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                        grid.currentLayer.cells[row][col] = invert(grid.currentLayer.cells[row][col]);
                    }
                }
                grid.draw();
            }
            break;
    }
}
// k-meansアルゴリズムを使用して色数を減らす関数
// colors: 元の色の配列, k: 減らしたい色の数
//背景白ならその白も要素に含まれる
//計算後はソートされる
function reduceColors(colors, k) {
    const points = colors.map(color => [color.r, color.g, color.b]);
    const centroids = simpleKMeans(points, k);
    return colors.map(color => {
        const nearest = centroids.reduce((prev, curr) =>
            (euclideanDistance([color.r, color.g, color.b], prev) < euclideanDistance([color.r, color.g, color.b], curr)) ? prev : curr
        );
        return new Color(Math.round(nearest[0]), Math.round(nearest[1]), Math.round(nearest[2]), color.a);
    });
}

//#region Process追加部

// パレットを参照して減色する関数
function reduceTopalette(colors, paletteColors, includeWhite = true) {
    const referenceColors = includeWhite ? paletteColors : paletteColors.filter(c => !(c.r === 255 && c.g === 255 && c.b === 255));
    return colors.map(color => {
        let minDistance = Infinity;
        let closestColor = color;
        for (let paletteColor of referenceColors) {
            const distance = colorDistance(color, paletteColor);
            if (distance < minDistance) {
                minDistance = distance;
                closestColor = paletteColor;
            }
        }
        return closestColor;
    });
}

// 色空間における回転処理
function rotateColor(color, origin, angle1, angle2) {
    let { r, g, b } = color;
    let { r: or, g: og, b: ob } = origin;

    // 原点を中心に移動
    r -= or;
    g -= og;
    b -= ob;

    // 3D回転行列を適用
    const cosA = Math.cos(angle1);
    const sinA = Math.sin(angle1);
    const cosB = Math.cos(angle2);
    const sinB = Math.sin(angle2);

    const newR = r * cosA * cosB - g * sinA + b * cosA * sinB;
    const newG = r * sinA * cosB + g * cosA + b * sinA * sinB;
    const newB = -r * sinB + b * cosB;

    // 元の位置に戻す
    return new Color(
        Math.round(Math.min(255, Math.max(0, newR + or))),
        Math.round(Math.min(255, Math.max(0, newG + og))),
        Math.round(Math.min(255, Math.max(0, newB + ob))),
        color.a
    );
}

// RG平面上での回転
function rotateRG(color, origin, angle) {
    let { r, g, b } = color;
    let { r: or, g: og } = origin;

    // 原点を中心に移動
    r -= or;
    g -= og;

    // 2D回転行列を適用
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const newR = r * cos - g * sin;
    const newG = r * sin + g * cos;

    // 元の位置に戻す
    return new Color(
        Math.round(Math.min(255, Math.max(0, newR + or))),
        Math.round(Math.min(255, Math.max(0, newG + og))),
        b,
        color.a
    );
}

// GB平面上での回転
function rotateGB(color, origin, angle) {
    let { r, g, b } = color;
    let { g: og, b: ob } = origin;

    g -= og;
    b -= ob;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const newG = g * cos - b * sin;
    const newB = g * sin + b * cos;

    return new Color(
        r,
        Math.round(Math.min(255, Math.max(0, newG + og))),
        Math.round(Math.min(255, Math.max(0, newB + ob))),
        color.a
    );
}

// BR平面上での回転
function rotateBR(color, origin, angle) {
    let { r, g, b } = color;
    let { b: ob, r: or } = origin;

    b -= ob;
    r -= or;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const newB = b * cos - r * sin;
    const newR = b * sin + r * cos;

    return new Color(
        Math.round(Math.min(255, Math.max(0, newR + or))),
        g,
        Math.round(Math.min(255, Math.max(0, newB + ob))),
        color.a
    );
}

// 色間の距離を計算する補助関数
function colorDistance(color1, color2) {
    const rDiff = color1.r - color2.r;
    const gDiff = color1.g - color2.g;
    const bDiff = color1.b - color2.b;
    return Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
}


//いらんと思う
// パレット選択のためのSelect要素を更新する関数
// function updatePalettePicker() {
//     const select = document.getElementById('palettePicker');
//     select.innerHTML = '<option value="">Select palette</option>';
//     paletteManager.palettes.forEach(({ id, name }) => {
//         const option = document.createElement('option');
//         option.value = id;
//         option.textContent = name;
//         select.appendChild(option);
//     });
// }



// スライダーの値を更新する関数
function updateSliderValue(sliderId) {
    const slider = document.getElementById(sliderId);
    const valueSpan = document.getElementById(sliderId.replace('Slider', 'Value'));
    valueSpan.textContent = slider.value;
}

// スライダーをリセットする関数
function resetSlider(sliderId) {
    const slider = document.getElementById(sliderId);
    slider.value = 0;
    updateSliderValue(sliderId);
}


// 色調整を適用する関数
// function applyColorAdjustment(target) {
//     const rAdjust = parseInt(document.getElementById('redSlider').value);
//     const gAdjust = parseInt(document.getElementById('greenSlider').value);
//     const bAdjust = parseInt(document.getElementById('blueSlider').value);
//     const hAdjust = parseInt(document.getElementById('hueSlider').value);
//     const sAdjust = parseInt(document.getElementById('saturationSlider').value);
//     const vAdjust = parseInt(document.getElementById('brightnessSlider').value);

//     if (target.type === 'grid') {
//         grid.layers.forEach(layer => {
//             layer.cells = layer.cells.map(row => row.map(color => {
//                 color = adjustRGB(color, rAdjust, gAdjust, bAdjust);
//                 return adjustHSB(color, hAdjust, sAdjust, vAdjust);
//             }));
//         });
//         grid.draw();
//     } else if (target.type === 'layer') {
//         const layerIndex = parseInt(target.id.split('_')[1]);
//         grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
//             row.map(color => {
//                 color = adjustRGB(color, rAdjust, gAdjust, bAdjust);
//                 return adjustHSB(color, hAdjust, sAdjust, vAdjust);
//             })
//         );
//         grid.draw();
//     } else if (target.type === 'palette') {
//         const palette = paletteManager.getPalette(target.id);
//         if (palette) {
//             palette.setColors(palette.colors.map(color => {
//                 color = adjustRGB(color, rAdjust, gAdjust, bAdjust);
//                 return adjustHSB(color, hAdjust, sAdjust, vAdjust);
//             }));
//             updatePaletteDisplay();
//         }
//     }
// }


function applyColorAdjustment(targetObj) {
    const rAdjust = parseInt(document.getElementById('redSlider').value);
    const gAdjust = parseInt(document.getElementById('greenSlider').value);
    const bAdjust = parseInt(document.getElementById('blueSlider').value);
    const hAdjust = parseInt(document.getElementById('hueSlider').value);
    const sAdjust = parseInt(document.getElementById('saturationSlider').value);
    const vAdjust = parseInt(document.getElementById('brightnessSlider').value);

    function adjustColor(color) {
        color = adjustRGB(color, rAdjust, gAdjust, bAdjust);
        return adjustHSB(color, hAdjust, sAdjust, vAdjust);
    }

    switch (targetObj.type) {
        case 'grid':
            targetObj.target.forEach(layer => {
                layer.cells = layer.cells.map(row => row.map(adjustColor));
            });
            grid.draw();
            break;
        case 'layer':
            targetObj.target.cells = targetObj.target.cells.map(row => row.map(adjustColor));
            grid.draw();
            break;
        case 'palette':
            if (targetObj.target) {
                targetObj.target.setColors(targetObj.target.colors.map(adjustColor));
                paletteManager.updatePaletteDisplay();
            }
            break;
        case 'selection':
            if (targetObj.target) {
                for (let row = targetObj.target.minRow; row <= targetObj.target.maxRow; row++) {
                    for (let col = targetObj.target.minCol; col <= targetObj.target.maxCol; col++) {
                        grid.currentLayer.cells[row][col] = adjustColor(grid.currentLayer.cells[row][col]);
                    }
                }
                grid.draw();
            }
            break;
    }
}




//#endregion


