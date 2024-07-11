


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


// document.getElementById('invertBtn').addEventListener('click', () => {
//     const target = getSelectedTarget();
//     if (!target) return;

//     if (target.type === 'grid') {
//         grid.layers.forEach(layer => {
//             layer.cells = layer.cells.map(row => row.map(color => invertColors([color])[0]));
//         });
//         grid.draw();
//     } else if (target.type === 'layer') {
//         const layerIndex = parseInt(target.id.split('_')[1]);
//         grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row => row.map(color => invertColors([color])[0]));
//         grid.draw();
//     } else if (target.type === 'palette') {
//         const palette = paletteManager.getPalette(target.id);
//         if (palette) {
//             palette.setColors(invertColors(palette.colors));
//             updatePaletteDisplay();
//         }
//     }
// });

document.getElementById('invertBtn').addEventListener('click', () => {
    const targetObj = getProcessSelectedTarget();
    if (targetObj) {
        invertColors(targetObj);
    } else {
        alert('Please select a valid target (grid, layer, palette, or selection).');
    }
});

// document.getElementById('colorScaleBtn').addEventListener('click', () => {

//     const target = getSelectedTarget();
//     if (!target) return;

//     const factor = parseFloat(document.getElementById('scaleParam').value);
//     if (isNaN(factor)) {
//         alert('Please enter a valid scale factor');
//         return;
//     }

//     if (target.type === 'grid') {
//         grid.layers.forEach(layer => {
//             layer.cells = layer.cells.map(row => row.map(color => scaleColors([color], factor)[0]));
//         });
//         grid.draw();
//     } else if (target.type === 'layer') {
//         const layerIndex = parseInt(target.id.split('_')[1]);
//         grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row => row.map(color => scaleColors([color], factor)[0]));
//         grid.draw();
//     } else if (target.type === 'palette') {
//         const palette = paletteManager.getPalette(target.id);
//         if (palette) {
//             palette.setColors(scaleColors(palette.colors, factor));
//             updatePaletteDisplay();
//         }
//     }
// });

document.getElementById('colorScaleBtn').addEventListener('click', () => {
    const targetObj = getProcessSelectedTarget();
    if (targetObj) {
        const factor = parseFloat(document.getElementById('scaleParam').value);
        if (isNaN(factor)) {
            alert('Please enter a valid scale factor');
            return;
        }
        if (targetObj.type === 'layer') {
            const layerIndex = layerManager.currentLayerIndex;
            grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row => row.map(color => scaleColors([color], factor)[0]));
            grid.draw();
        }
        else if (targetObj.type === 'palette') {
            //const palette = paletteManager.getPalette(targetObj.id);
            const palette = paletteManager.getCurrentPalette();
            if (palette) {
                palette.setColors(scaleColors(palette.colors, factor));
                paletteManager.updatePaletteDisplay();
            }
        }
        //scaleColors(targetObj, factor);
    } else {
        alert('Please select a valid target (grid, layer, palette, or selection).');
    }
});


// document.getElementById('reduceColorsBtn').addEventListener('click', () => {
//     const target = getSelectedTarget();
//     if (!target) return;

//     const k = parseInt(document.getElementById('reduceParam').value);
//     if (isNaN(k) || k <= 0) {
//         alert('Please enter a valid number of colors');
//         return;
//     }

//     if (target.type === 'grid') {
//         const allColors = grid.layers.flatMap(layer => layer.cells.flat());
//         const reducedColors = reduceColors(allColors, k);
//         let colorIndex = 0;
//         grid.layers.forEach(layer => {
//             layer.cells = layer.cells.map(row => row.map(() => reducedColors[colorIndex++]));
//         });
//         grid.draw();
//     } else if (target.type === 'layer') {
//         const layerIndex = parseInt(target.id.split('_')[1]);
//         const layerColors = grid.layers[layerIndex].cells.flat();
//         const reducedColors = reduceColors(layerColors, k);
//         grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
//             row.map((_, i) => reducedColors[i])
//         );
//         grid.draw();
//     } else if (target.type === 'palette') {
//         const palette = paletteManager.getPalette(target.id);
//         if (palette) {
//             palette.setColors(reduceColors(palette.colors, k));
//             updatePaletteDisplay();
//         }
//     }
// });


document.getElementById('reduceColorsBtn').addEventListener('click', () => {
    const targetObj = getProcessSelectedTarget();
    if (targetObj) {
        const k = parseInt(document.getElementById('reduceParam').value);
        if (isNaN(k) || k <= 0) {
            alert('Please enter a valid number of colors');
            return;
        }
        reduceColors(targetObj, k);
    } else {
        alert('Please select a valid target (grid, layer, palette, or selection).');
    }
});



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

// 新しいボタンのイベントリスナー
document.getElementById('reduceToBtn').addEventListener('click', () => {
    const target = getProcessSelectedTarget();
    if (!target) return;

    const paletteId = document.getElementById('palettePicker').value;
    if (!paletteId) {
        alert('Please select a palette');
        return;
    }

    const palette = paletteManager.getPalette(paletteId);
    if (!palette) return;

    const includeWhite = document.getElementById('includeWhite').checked;

    if (target.type === 'grid') {
        grid.layers.forEach(layer => {
            layer.cells = layer.cells.map(row => row.map(color =>
                reduceTopalette([color], palette.colors, includeWhite)[0]
            ));
        });
        grid.draw();
    } else if (target.type === 'layer') {
        //const layerIndex = parseInt(target.id.split('_')[1]);
        const layerIndex = layerManager.currentLayerIndex;
        grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            row.map(color => reduceTopalette([color], palette.colors, includeWhite)[0])
        );
        grid.draw();
    } else if (target.type === 'palette') {
        const targetPalette = paletteManager.getPalette(target.id);
        if (targetPalette) {
            targetPalette.setColors(reduceTopalette(targetPalette.colors, palette.colors, includeWhite));
            paletteManager.updatePaletteDisplay();
        }
    }
});

document.getElementById('colorRotateBtn').addEventListener('click', () => {
    const target = getProcessSelectedTarget();
    if (!target) return;

    const or = parseInt(document.getElementById('rotateRParam').value);
    const og = parseInt(document.getElementById('rotateGParam').value);
    const ob = parseInt(document.getElementById('rotateBParam').value);
    const angle1 = parseFloat(document.getElementById('rotateAngle1').value) * Math.PI / 180;
    const angle2 = parseFloat(document.getElementById('rotateAngle2').value) * Math.PI / 180;

    const origin = { r: or, g: og, b: ob };

    if (target.type === 'grid') {
        grid.layers.forEach(layer => {
            layer.cells = layer.cells.map(row => row.map(color =>
                rotateColor(color, origin, angle1, angle2)
            ));
        });
        grid.draw();
    } else if (target.type === 'layer') {
        //const layerIndex = parseInt(target.id.split('_')[1]);
        const layerIndex = layerManager.currentLayerIndex;
        grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            row.map(color => rotateColor(color, origin, angle1, angle2))
        );
        grid.draw();
    } else if (target.type === 'palette') {
        const palette = paletteManager.getPalette(target.id);
        if (palette) {
            palette.setColors(palette.colors.map(color => rotateColor(color, origin, angle1, angle2)));
            paletteManager.updatePaletteDisplay();
        }
    }
});

document.getElementById('planeRotateBtn').addEventListener('click', () => {
    const target = getProcessSelectedTarget();
    if (!target) return;

    const plane = document.getElementById('planePicker').value;
    const ox = parseInt(document.getElementById('planeRotateX').value);
    const oy = parseInt(document.getElementById('planeRotateY').value);
    const angle = parseFloat(document.getElementById('planeRotateAngle').value) * Math.PI / 180;

    let rotateFunction;
    let origin;

    switch (plane) {
        case 'rg':
            rotateFunction = rotateRG;
            origin = { r: ox, g: oy };
            break;
        case 'gb':
            rotateFunction = rotateGB;
            origin = { g: ox, b: oy };
            break;
        case 'br':
            rotateFunction = rotateBR;
            origin = { b: ox, r: oy };
            break;
    }

    if (target.type === 'grid') {
        grid.layers.forEach(layer => {
            layer.cells = layer.cells.map(row => row.map(color =>
                rotateFunction(color, origin, angle)
            ));
        });
        grid.draw();
    } else if (target.type === 'layer') {
        //const layerIndex = parseInt(target.id.split('_')[1]);
        const layerIndex = layerManager.currentLayerIndex;
        grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            row.map(color => rotateFunction(color, origin, angle))
        );
        grid.draw();
    } else if (target.type === 'palette') {
        const palette = paletteManager.getPalette(target.id);
        if (palette) {
            palette.setColors(palette.colors.map(color => rotateFunction(color, origin, angle)));
            paletteManager.updatePaletteDisplay();
        }
    }
});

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





// イベントリスナーの設定
document.querySelectorAll('.slider').forEach(slider => {
    slider.addEventListener('input', () => updateSliderValue(slider.id));
});

document.querySelectorAll('.reset-btn').forEach(button => {
    button.addEventListener('click', () => resetSlider(button.dataset.target));
});

document.getElementById('applyColorAdjustment').addEventListener('click', () => {
    const targetObj = getProcessSelectedTarget();
    if (targetObj) {
        applyColorAdjustment(targetObj);
    } else {
        alert('Please select a valid target (grid, layer, palette, or selection).');
    }
});

//#endregion


