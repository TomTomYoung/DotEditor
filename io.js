
//#region I/O

function getTargetSize() {
    const useExistingSize = document.getElementById('useExistingSize').checked;
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split(' ');
    
    if (useExistingSize) {
        if (target === 'layer') {
            return {
                rows: grid.rowCount,
                cols: grid.colCount
            };
        } else if (target === 'palette') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                return {                         
                    // rows: currentPalette.rowCount,
                    // cols: currentPalette.colCount
                    rows: currentPalette ? currentPalette.colCount : 16, // デフォルト値
                    cols: currentPalette ? currentPalette.rowCount : 16 // デフォルト値                       
                };
            }
        }
    }
    
    // If not using existing size or if there's no current palette, use input values
    return {
        rows: parseInt(document.getElementById('inputRows').value),
        cols: parseInt(document.getElementById('inputCols').value)
    };
}

//#region 画像からパレット生成
// 画像から最も頻繁に使用されている色を抽出する関数
// imageData: 画像データ, limit: 抽出する色の数
// function extractColorsFrequency(imageData, limit) {
//     const colorCounts = {};
//     for (let i = 0; i < imageData.data.length; i += 4) {
//         const color = `${imageData.data[i]},${imageData.data[i+1]},${imageData.data[i+2]}`;
//         colorCounts[color] = (colorCounts[color] || 0) + 1;
//     }
//     // 頻度順にソートし、上位limit個の色を返す
//     return Object.entries(colorCounts)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, limit)
//         .map(([color]) => {
//             const [r, g, b] = color.split(',').map(Number);
//             return new Color(r, g, b);
//         });
// }
// // 画像から等間隔で色を抽出する関数
// function extractColorsSkip(imageData, limit) {
//     const colors = extractColorsFrequency(imageData, imageData.width * imageData.height);
//     const skip = Math.max(1, Math.floor(colors.length / limit));
//     return colors.filter((_, index) => index % skip === 0).slice(0, limit);
// }
// // k-meansアルゴリズムを使用して画像から代表的な色を抽出する関数
// function extractColorsKmeans(imageData, k) {
//     const points = [];
//     for (let i = 0; i < imageData.data.length; i += 4) {
//         points.push([imageData.data[i], imageData.data[i+1], imageData.data[i+2]]);
//     }
//     const centroids = simpleKMeans(points, k);
//     return centroids.map(centroid => new Color(Math.round(centroid[0]), Math.round(centroid[1]), Math.round(centroid[2])));
// }




// 画像から最も頻繁に使用されている色を抽出する関数
function extractColorsFrequency(imageData, limit) {
    const colorCounts = {};
    for (let i = 0; i < imageData.data.length; i += 4) {
        const color = `${imageData.data[i]},${imageData.data[i+1]},${imageData.data[i+2]}`;
        colorCounts[color] = (colorCounts[color] || 0) + 1;
    }
    // 頻度順にソートし、上位limit個の色を返す
    return Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([color]) => {
            const [r, g, b] = color.split(',').map(Number);
            return new Color(r, g, b);
        });
}

// 画像から等間隔で色を抽出する関数
function extractColorsSkip(imageData, limit) {
    const colors = extractColorsFrequency(imageData, imageData.width * imageData.height);
    const skip = Math.max(1, Math.floor(colors.length / limit));
    return colors.filter((_, index) => index % skip === 0).slice(0, limit);
}

// k-meansアルゴリズムを使用して画像から代表的な色を抽出する関数
function extractColorsKmeans(imageData, k) {
    const points = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
        points.push([imageData.data[i], imageData.data[i+1], imageData.data[i+2]]);
    }
    const centroids = simpleKMeans(points, k);
    return centroids.map(centroid => new Color(Math.round(centroid[0]), Math.round(centroid[1]), Math.round(centroid[2])));
}


//#endregion

function handleInstantPastedImage(e) {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    processInstant(this);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(blob);
        }
    }
}

// function processInstant(img) {
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split(' ');

//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');

    

//     // let destWidth, destHeight;

//     // if (target === 'layer') {
//     //     destWidth = grid.colCount;
//     //     destHeight = grid.rowCount;
//     // } else if (target === 'palette') {
//     //     const currentPalette = paletteManager.getCurrentPalette();
//     //     destWidth = currentPalette ? currentPalette.colCount : 16; // デフォルト値
//     //     destHeight = currentPalette ? currentPalette.rowCount : 16; // デフォルト値
//     // }

//     let { rows: destHeight, cols: destWidth } = getTargetSize();

//     // // 入力値が無効な場合のフォールバック
//     // if (destWidth <= 0 || isNaN(destWidth)) destWidth = 16;
//     // if (destHeight <= 0 || isNaN(destHeight)) destHeight = 16;
        

//     const aspectRatio = img.width / img.height;
//     const targetAspectRatio = destWidth / destHeight;

//     let srcWidth, srcHeight;

//     if (aspectRatio > targetAspectRatio) {
//         srcWidth = img.width;
//         srcHeight = (srcWidth / destWidth) * destHeight;
//     } else {
//         srcHeight = img.height;
//         srcWidth = (srcHeight / destHeight) * destWidth;
//     }

//     canvas.width = destWidth;
//     canvas.height = destHeight;

//     ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);
//     const imageData = ctx.getImageData(0, 0, destWidth, destHeight);
//     const colors = [];

//     for (let y = 0; y < destHeight; y++) {
//         for (let x = 0; x < destWidth; x++) {
//             const i = (y * destWidth + x) * 4;
//             const r = imageData.data[i];
//             const g = imageData.data[i + 1];
//             const b = imageData.data[i + 2];
//             const color = new Color(r, g, b);
//             colors.push(color);

//             if (target === 'layer') {
//                 if (mode === 'Current') {
//                     grid.setColorAtIndex(y, x, color);
//                 }
//             }
//         }
//     }

//     if (target === 'layer') {
//         if (mode === 'new') {
//             const newLayerIndex = grid.addLayer();
//             const newLayer = grid.getLayer(newLayerIndex);
//             colors.forEach((color, i) => {
//                 const row = Math.floor(i / destWidth);
//                 const col = i % destWidth;

//                 if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
//                     newLayer.cells[row][col] = color;
//                 }                
             
//                 //newLayer.cells[row][col] = color;
//             });
//         }
//         grid.draw();
//     } else if (target === 'palette') {
//         if (mode === 'Current') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.setColors(colors);
//             }
//         } else if (mode === 'new') {
//             paletteManager.addPalette(destHeight, destWidth, 200, 200, '新しいパレット', colors);
//         }
//         paletteManager.updatePaletteDisplay();
//     }
// }

function processInstant(img) {
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split(' ');

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    let { rows: destHeight, cols: destWidth } = getTargetSize();
    const useExistingSize = document.getElementById('useExistingSize').checked;

    if (!useExistingSize) {
        // 入力された行数と列数を使用
        destHeight = parseInt(document.getElementById('inputRows').value);
        destWidth = parseInt(document.getElementById('inputCols').value);

        // グリッドまたはパレットのサイズを変更
        if (target === 'layer') {
            grid.resize(destHeight, destWidth, grid.width, grid.height);
        } else if (target === 'palette') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.resizeGridCount(destHeight, destWidth);
            }
        }
    }
        

    const aspectRatio = img.width / img.height;
    const targetAspectRatio = destWidth / destHeight;

    let srcWidth, srcHeight;

    if (aspectRatio > targetAspectRatio) {
        srcWidth = img.width;
        srcHeight = (srcWidth / destWidth) * destHeight;
    } else {
        srcHeight = img.height;
        srcWidth = (srcHeight / destHeight) * destWidth;
    }

    canvas.width = destWidth;
    canvas.height = destHeight;

    ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);
    const imageData = ctx.getImageData(0, 0, destWidth, destHeight);
    const colors = [];

    for (let y = 0; y < destHeight; y++) {
        for (let x = 0; x < destWidth; x++) {
            const i = (y * destWidth + x) * 4;
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];
            const color = new Color(r, g, b);
            colors.push(color);

            if (target === 'layer') {
                if (mode === 'Current') {
                    grid.setColorAtIndex(y, x, color);
                }
            }
        }
    }

    if (target === 'layer') {
        if (mode === 'new') {
            const {newLayer, newLayerId} = grid.addLayer();
            
            // console.log(newLayerId);
            // console.log(newLayer);
            

            colors.forEach((color, i) => {
                const row = Math.floor(i / destWidth);
                const col = i % destWidth;

                if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
                    newLayer.cells[row][col] = color;
                }                
             
                //newLayer.cells[row][col] = color;
            });
        }
        grid.draw();
    } else if (target === 'palette') {
        if (mode === 'Current') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.setColors(colors);
            }
        } else if (mode === 'new') {
            paletteManager.addPalette(destHeight, destWidth, 200, 200, '新しいパレット', colors);
        }
        paletteManager.updatePaletteDisplay();
    }
}


//#endregion I/O


// 画像入力を処理する関数
function handleImageInput(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        heldImage = new Image();
        heldImage.onload = function() {
            displayThumbnail(this);
        };
        heldImage.src = e.target.result;
    };
    reader.readAsDataURL(file);
}
// サムネイルを表示する関数
function displayThumbnail(img) {
    const thumbnail = document.getElementById('imageThumbnail');
    thumbnail.src = img.src;
    thumbnail.style.display = 'block';
}

function processImageForGridAndPalette(img, method, params) {
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split(' ');

    // console.log(method);
    // console.log(params);

    let imageData, colors;

    if (target === 'layer') {
        // imageData = resizeImage(img, grid.colCount, grid.rowCount);
        if (params.preResize) {
            console.log("resize");
            imageData = resizeImage(img, grid.colCount, grid.rowCount);
        } else {
            console.log("notResize");
            imageData = getImageData(img); // リサイズしない場合は元の画像データを使用
        }        
        colors = extractColors(imageData, method, params);

        if (mode === 'Current') {
            applyColorsToGrid(grid, colors, imageData.width, imageData.height);
        } else if (mode === 'new') {
            const {newLayer, newLayerId} = grid.addLayer();
            applyColorsToGrid(grid, colors, imageData.width, imageData.height, newLayerId);
        }
        grid.draw();
    } else if (target === 'palette') {
        const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
        const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
        
        // imageData = resizeImage(img, paletteColsValue, paletteRowsValue);
        if (params.preResize) {
            imageData = resizeImage(img, grid.colCount, grid.rowCount);
        } else {
            imageData = getImageData(img); // リサイズしない場合は元の画像データを使用
        }        
        colors = extractColors(imageData, method, params);

        if (mode === 'Current') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                applyColorsToPalette(currentPalette, colors, imageData.width, imageData.height);
            }
        } else if (mode === 'new') {
            const newPalette = new Palette(paletteRowsValue, paletteColsValue, 200, 200);
            applyColorsToPalette(newPalette, colors, imageData.width, imageData.height);
            paletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "画像パレット", newPalette.colors);
        }
        paletteManager.updatePaletteDisplay();
    }
}

function applyColorsToPalette(palette, colors, sourceWidth, sourceHeight) {
    const paletteWidth = palette.colCount;
    const paletteHeight = palette.rowCount;
    const newColors = [];

    for (let y = 0; y < paletteHeight; y++) {
        for (let x = 0; x < paletteWidth; x++) {
            const sourceX = Math.floor(x * sourceWidth / paletteWidth);
            const sourceY = Math.floor(y * sourceHeight / paletteHeight);
            const index = sourceY * sourceWidth + sourceX;

            if (index < colors.length) {
                newColors.push(colors[index]);
            } else {
                newColors.push(new Color(255, 255, 255, 0));
            }
        }
    }

    palette.setColors(newColors);
}

function applyColorsToGrid(grid, colors, sourceWidth, sourceHeight, layerIndex = null) {
    const targetLayer = layerIndex !== null ? grid.layers[layerIndex] : grid.currentLayer;

    for (let y = 0; y < sourceHeight; y++) {
        for (let x = 0; x < sourceWidth; x++) {
            const index = y * sourceWidth + x;
            const color = colors[index];

            if (y < grid.rowCount && x < grid.colCount) {
                targetLayer.cells[y][x] = color;
            }
        }
    }
}

//resizeしない場合
//破壊的
// function getImageData(img) {
//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');

//     canvas.width = img.width;
//     canvas.height = img.height;

//     ctx.drawImage(img, 0, 0, img.width, img.height);

//     return ctx.getImageData(0, 0, img.width, img.height);
// }

//resizeしない場合
function getImageData(img) {
    // 元の画像データをコピーするためのキャンバスを作成
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // キャンバスのサイズを画像のサイズに設定
    canvas.width = img.width;
    canvas.height = img.height;

    // キャンバスに画像を描画
    ctx.drawImage(img, 0, 0, img.width, img.height);

    // 描画された画像データを取得して返す
    return ctx.getImageData(0, 0, img.width, img.height);
}
function resizeImage(img, gridWidth, gridHeight) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const aspectRatio = img.width / img.height;
    const gridAspectRatio = gridWidth / gridHeight;

    let srcWidth, srcHeight, destWidth, destHeight;

    if (aspectRatio > gridAspectRatio) {
        destWidth = gridWidth;
        destHeight = Math.min(gridHeight, Math.floor(destWidth / aspectRatio));
    } else {
        destHeight = gridHeight;
        destWidth = Math.min(gridWidth, Math.floor(destHeight * aspectRatio));
    }

    srcWidth = img.width;
    srcHeight = (srcWidth / destWidth) * destHeight;

    canvas.width = destWidth;
    canvas.height = destHeight;

    ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);

    return ctx.getImageData(0, 0, destWidth, destHeight);
}


