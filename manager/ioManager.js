


// class IOManager {
//     constructor(grid) {
//         this.grid = grid;
//     }

//     // 画像出力
//     exportAsImage(scale = 1) {
//         const canvas = document.createElement('canvas');
//         canvas.width = this.grid.colCount * scale;
//         canvas.height = this.grid.rowCount * scale;
//         const ctx = canvas.getContext('2d');

//         this.grid.layerManager.layers.forEach(layer => {
//             if (layer.visible) {
//                 for (let row = 0; row < this.grid.rowCount; row++) {
//                     for (let col = 0; col < this.grid.colCount; col++) {
//                         const color = layer.cells[row][col];
//                         ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
//                         ctx.fillRect(col * scale, row * scale, scale, scale);
//                     }
//                 }
//             }
//         });

//         return canvas.toDataURL();
//     }

//     // 画像入力
//     importImage(imageData, method = 'simple') {
//         // 画像データを解析してグリッドに適用するロジック
//         // methodに応じて異なる処理を行う（例：simple, average, dithering等）
//     }

//     // JSON形式でエクスポート
//     exportAsJson() {
//         const data = this.grid.layerManager.layers.map(layer => ({
//             name: layer.name,
//             visible: layer.visible,
//             cells: layer.cells.map(row => row.map(color => ({
//                 r: color.r,
//                 g: color.g,
//                 b: color.b,
//                 a: color.a
//             })))
//         }));
//         return JSON.stringify(data);
//     }

//     // JSON形式でインポート
//     importFromJson(jsonString) {
//         const data = JSON.parse(jsonString);
//         this.grid.layerManager.layers = data.map(layerData => {
//             const layer = new Layer(layerData.cells.length, layerData.cells[0].length, layerData.name);
//             layer.visible = layerData.visible;
//             layer.cells = layerData.cells.map(row => row.map(colorData => new Color(
//                 colorData.r,
//                 colorData.g,
//                 colorData.b,
//                 colorData.a
//             )));
//             return layer;
//         });
//         this.grid.layerManager.currentLayerIndex = 0;
//         this.grid.draw();
//     }

//     // 16進数形式でエクスポート
//     exportAsHexArray() {
//         return JSON.stringify(this.grid.layerManager.getCurrentLayer().cells.flat().map(color => 
//             `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`
//         ));
//     }

//     // 16進数形式でインポート
//     importFromHexArray(hexArray) {
//         const colors = JSON.parse(hexArray).map(hex => {
//             const r = parseInt(hex.slice(1, 3), 16);
//             const g = parseInt(hex.slice(3, 5), 16);
//             const b = parseInt(hex.slice(5, 7), 16);
//             return new Color(r, g, b, 255);
//         });

//         const layer = this.grid.layerManager.getCurrentLayer();
//         for (let i = 0; i < colors.length && i < layer.cells.length * layer.cells[0].length; i++) {
//             const row = Math.floor(i / layer.cells[0].length);
//             const col = i % layer.cells[0].length;
//             layer.cells[row][col] = colors[i];
//         }
//         this.grid.draw();
//     }
// }



class IOManager {
    constructor() {
        if (IOManager.instance) {
            return IOManager.instance;
        }
        IOManager.instance = this;
    }

    static getInstance() {
        if (!IOManager.instance) {
            IOManager.instance = new IOManager();
        }
        return IOManager.instance;
    }

    exportAsImage(grid, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = grid.colCount * scale;
        canvas.height = grid.rowCount * scale;
        const ctx = canvas.getContext('2d');

        const layerManager = LayerManager.getInstance();
        layerManager.getLayers(grid).forEach(layer => {
            if (layer.visible) {
                for (let row = 0; row < grid.rowCount; row++) {
                    for (let col = 0; col < grid.colCount; col++) {
                        const color = layer.cells[row][col];
                        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                        ctx.fillRect(col * scale, row * scale, scale, scale);
                    }
                }
            }
        });

        return canvas.toDataURL();
    }

    exportAsJson(grid) {
        const layerManager = LayerManager.getInstance();
        const data = layerManager.getLayers(grid).map(layer => ({
            name: layer.name,
            visible: layer.visible,
            cells: layer.cells.map(row => row.map(color => ({
                r: color.r,
                g: color.g,
                b: color.b,
                a: color.a
            })))
        }));
        return JSON.stringify(data);
    }

    importFromJson(grid, jsonString) {
        const data = JSON.parse(jsonString);
        const layerManager = LayerManager.getInstance();
        layerManager.clearLayers(grid);
        data.forEach(layerData => {
            const layer = layerManager.createLayer(grid, layerData.cells.length, layerData.cells[0].length, layerData.name).newLayer;
            layer.visible = layerData.visible;
            layer.cells = layerData.cells.map(row => row.map(colorData => new Color(
                colorData.r,
                colorData.g,
                colorData.b,
                colorData.a
            )));
        });
        grid.draw();
    }

    exportAsHexArray(grid) {
        const layerManager = LayerManager.getInstance();
        const currentLayer = layerManager.getCurrentLayer(grid);
        return JSON.stringify(currentLayer.cells.flat().map(color => 
            `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`
        ));
    }

    importFromHexArray(grid, hexArray) {
        const colors = JSON.parse(hexArray).map(hex => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return new Color(r, g, b, 255);
        });

        const layerManager = LayerManager.getInstance();
        const layer = layerManager.getCurrentLayer(grid);
        for (let i = 0; i < colors.length && i < layer.cells.length * layer.cells[0].length; i++) {
            const row = Math.floor(i / layer.cells[0].length);
            const col = i % layer.cells[0].length;
            layer.cells[row][col] = colors[i];
        }
        grid.draw();
    }

    processInputImageForGridAndPalette(image, method, params, grid, paletteManager) {
        const imageData = this.getImageData(image, params.preResize ? grid.colCount : null, params.preResize ? grid.rowCount : null);
        const colors = this.extractColors(imageData, method, params);

        const targetOption = document.getElementById('inputTargetSelect').value;
        const [target, mode] = targetOption.split('_');

        if (target === 'layer') {
            const layerManager = LayerManager.getInstance();
            if (mode === 'Current') {
                this.applyColorsToGrid(grid, colors, imageData.width, imageData.height);
            } else if (mode === 'new') {
                const { newLayer } = layerManager.createLayer(grid, grid.rowCount, grid.colCount, 'Image Layer');
                this.applyColorsToGrid(grid, colors, imageData.width, imageData.height, newLayer.id);
            }
            grid.draw();
        } else if (target === 'palette') {
            const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
            const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
            if (mode === 'Current') {
                const currentPalette = paletteManager.getCurrentPalette();
                if (currentPalette) {
                    this.applyColorsToPalette(currentPalette, colors, imageData.width, imageData.height);
                }
            } else if (mode === 'new') {
                const newPalette = paletteManager.createPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette");
                this.applyColorsToPalette(newPalette, colors, imageData.width, imageData.height);
            }
            paletteManager.updatePaletteDisplay();
        }
    }

    getImageData(img, targetWidth, targetHeight) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (targetWidth && targetHeight) {
            const aspectRatio = img.width / img.height;
            const targetAspectRatio = targetWidth / targetHeight;

            let width, height;
            if (aspectRatio > targetAspectRatio) {
                width = targetWidth;
                height = width / aspectRatio;
            } else {
                height = targetHeight;
                width = height * aspectRatio;
            }

            canvas.width = targetWidth;
            canvas.height = targetHeight;
            ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, width, height);
        } else {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0, img.width, img.height);
        }

        return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    extractColors(imageData, method, params) {
        // 既存の extractColors 関数の実装をここに配置
        // method に応じて異なる色抽出アルゴリズムを呼び出す
    }

    applyColorsToGrid(grid, colors, sourceWidth, sourceHeight, layerId = null) {
        const layerManager = LayerManager.getInstance();
        const targetLayer = layerId ? layerManager.findLayer(grid, layerId) : layerManager.getCurrentLayer(grid);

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

    applyColorsToPalette(palette, colors, sourceWidth, sourceHeight) {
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
}



//#region extract


// 抽出方法に基づいて色を抽出する関数
function extractColors(imageData, method, params) {
    const { width, height, data } = imageData;
    let colors = [];

    switch (method) {
        case 'simple':
            colors = extractColorsSimple(imageData);
            break;
        case 'average':
            colors = extractColorsAverage(imageData, params.blockWidth, params.blockHeight);
            break;            
        case 'dithering':
            colors = extractColorsWithDithering(imageData, params.palette);
            break;

        case 'frequency':
            colors = extractColorsFrequency(imageData, params.limit);
            break;
        case 'skip':
            colors = extractColorsSkip(imageData, params.limit);
            break;
        case 'kmeans':
            colors = extractColorsKmeans(imageData, params.k);
            break;
        default:
            console.error('Unknown extraction method');
            return [];
    }

    return colors;
}



// そのまま抽出。ただし事前にリサイズ関数が挟まる（シンプルな方法）
function extractColorsSimple(imageData) {

    // console.log("ok");

    const colors = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
        colors.push(new Color(
            imageData.data[i],
            imageData.data[i + 1],
            imageData.data[i + 2],
            imageData.data[i + 3]
        ));
    }
    return colors;
}

// 平均色を使用する方法
function extractColorsAverage(imageData, blockWidth, blockHeight) {
    const colors = [];
    for (let y = 0; y < imageData.height; y += blockHeight) {
        for (let x = 0; x < imageData.width; x += blockWidth) {
            let r = 0, g = 0, b = 0, a = 0, count = 0;
            for (let dy = 0; dy < blockHeight && y + dy < imageData.height; dy++) {
                for (let dx = 0; dx < blockWidth && x + dx < imageData.width; dx++) {
                    const i = ((y + dy) * imageData.width + (x + dx)) * 4;
                    r += imageData.data[i];
                    g += imageData.data[i + 1];
                    b += imageData.data[i + 2];
                    a += imageData.data[i + 3];
                    count++;
                }
            }
            colors.push(new Color(
                Math.round(r / count),
                Math.round(g / count),
                Math.round(b / count),
                Math.round(a / count)
            ));
        }
    }
    return colors;
}

// ディザリングを適用する方法
function extractColorsWithDithering(imageData, palette) {
    const colors = [];
    const error = new Array(imageData.width * imageData.height * 3).fill(0);

    for (let y = 0; y < imageData.height; y++) {
        for (let x = 0; x < imageData.width; x++) {
            const i = (y * imageData.width + x) * 4;
            const r = imageData.data[i] + error[(y * imageData.width + x) * 3];
            const g = imageData.data[i + 1] + error[(y * imageData.width + x) * 3 + 1];
            const b = imageData.data[i + 2] + error[(y * imageData.width + x) * 3 + 2];

            const closestColor = findClosestColor(r, g, b, palette);
            colors.push(closestColor);

            const er = r - closestColor.r;
            const eg = g - closestColor.g;
            const eb = b - closestColor.b;

            if (x + 1 < imageData.width) {
                error[(y * imageData.width + x + 1) * 3] += er * 7 / 16;
                error[(y * imageData.width + x + 1) * 3 + 1] += eg * 7 / 16;
                error[(y * imageData.width + x + 1) * 3 + 2] += eb * 7 / 16;
            }
            if (y + 1 < imageData.height) {
                if (x > 0) {
                    error[((y + 1) * imageData.width + x - 1) * 3] += er * 3 / 16;
                    error[((y + 1) * imageData.width + x - 1) * 3 + 1] += eg * 3 / 16;
                    error[((y + 1) * imageData.width + x - 1) * 3 + 2] += eb * 3 / 16;
                }
                error[((y + 1) * imageData.width + x) * 3] += er * 5 / 16;
                error[((y + 1) * imageData.width + x) * 3 + 1] += eg * 5 / 16;
                error[((y + 1) * imageData.width + x) * 3 + 2] += eb * 5 / 16;
                if (x + 1 < imageData.width) {
                    error[((y + 1) * imageData.width + x + 1) * 3] += er * 1 / 16;
                    error[((y + 1) * imageData.width + x + 1) * 3 + 1] += eg * 1 / 16;
                    error[((y + 1) * imageData.width + x + 1) * 3 + 2] += eb * 1 / 16;
                }
            }
        }
    }
    return colors;
}

function findClosestColor(r, g, b, palette) {
    let minDistance = Infinity;
    let closestColor = null;
    for (const color of palette) {
        const distance = Math.sqrt(
            Math.pow(r - color.r, 2) +
            Math.pow(g - color.g, 2) +
            Math.pow(b - color.b, 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            closestColor = color;
        }
    }
    return closestColor;
}

// パレットの色を取得する関数
function getDitheringPaletteColors(ditheringReference) {

    if(ditheringReference==="currentPalette"){        
        return paletteManager.getCurrentPalette().colors;
    }
    
    const inputText = document.getElementById('stringInput').value;
    //const textType = detectInputType(inputText)
    
    if(ditheringReference==="jsonInput"){
        console.log("json");
        return convertJsonTextToColors(inputText);
    }
    else if(ditheringReference==="hexInput"){
        console.log("hex");
        return convertHexTextToColors(inputText);
    }

    // デフォルトのパレット色を返す（例）
    return [
        new Color(0, 0, 0),
        new Color(255, 255, 255),
        new Color(255, 0, 0),
        new Color(0, 255, 0),
        new Color(0, 0, 255),
        // ... 他の色 ...
    ];
}



// 頻度：画像から最も頻繁に使用されている色を抽出する関数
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

//#region I/O

//即時貼り付けハンドラ
function handleInstantPastedImage(e) {

    //console.log("ok");
    
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    //thisはonload発行するimg
                    processInstant(this);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(blob);
        }
    }
}

// function getTargetSize() {
//     const useExistingSize = document.getElementById('useExistingSize').checked;
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');
    
//     //既存のGridサイズ、あるいはパレットサイズ
//     if (useExistingSize) {
//         if (target === 'layer') {
//             return {
//                 rows: grid.rowCount,
//                 cols: grid.colCount
//             };
//         } else if (target === 'palette') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 return {                         
//                     // rows: currentPalette.rowCount,
//                     // cols: currentPalette.colCount
//                     rows: currentPalette ? currentPalette.colCount : 16, // デフォルト値
//                     cols: currentPalette ? currentPalette.rowCount : 16 // デフォルト値                       
//                 };
//             }
//         }
//     }//if (useExistingSize)
    
//     // If not using existing size or if there's no current palette, use input values
//     return {
//         rows: parseInt(document.getElementById('inputRows').value),
//         cols: parseInt(document.getElementById('inputCols').value)
//     };
// }

//即時貼り付け
// function processInstant(img) {

//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');

//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');

//     //#region グリッドのリサイズ

//     //既存のサイズ
//     //オブジェクトの分割代入
//     //getTargetSize()関数が返すオブジェクトから rows と cols プロパティを取り出し、
//     //それらを destHeight と destWidth という新しい変数に割り当て
//     let { rows: destGridHeight, cols: destGridWidth } = getTargetSize();

//     //inputからサイズを入力（resizeが発生する）
//     const useExistingSize = document.getElementById('useExistingSize').checked;
//     if (!useExistingSize) {

//         // getTargetSizeは!useExistingSizeならinputからとる
//         // つまり以下2行は不要
//         // destHeight = parseInt(document.getElementById('inputRows').value);
//         // destWidth = parseInt(document.getElementById('inputCols').value);

//         // グリッドまたはパレットのサイズを変更
//         if (target === 'layer') {
//             grid.resize(destGridHeight, destGridWidth, grid.width, grid.height);
//         } else if (target === 'palette') {
//             const currentPalette = paletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.resizeGridCount(destGridHeight, destGridWidth);
//             }
//         }
//     }
        
//     //#endregion グリッドのリサイズ
        
//     //#region キャンバスのリサイズ

//     //aspectRatioが大きい=横に長い
//     const imageAspectRatio = img.width / img.height;
//     const targetGridAspectRatio = destGridWidth / destGridHeight;

//     //sourceから切り取るサイズ
//     let srcWidth, srcHeight;

//     //この場合、比が違っても強引に圧縮される。
//     //横長を正方形グリッドに当てた場合、横が詰められる
//     // srcWidth = img.width;
//     // srcHeight = img.height;


//     //比が維持される。
//     //pixelキャンバスが正方の場合、
//     //destGridWidthとdestGridHeightは打ち消し合って
//     //結果srcHeight=srcWidthとなって正方になる。
//     //入力画像のほうが横に長い場合
//     if (imageAspectRatio > targetGridAspectRatio) {
//         srcWidth = img.width;
//         srcHeight = (srcWidth / destGridWidth) * destGridHeight;
//         // 画像を切り取る範囲が画像を超えた場合
//         // この処理はブラウザがやる
//         // if (srcHeight > img.height) {
//         //     srcHeight = img.height;
//         //     srcWidth = (srcHeight / destGridHeight) * destGridWidth;
//         // }
//     //pixelキャンバスのほうが横に長い場合
//     } else {
//         srcHeight = img.height;
//         srcWidth = (srcHeight / destGridHeight) * destGridWidth;
//         // if (srcWidth > img.width) {
//         //     srcWidth = img.width;
//         //     srcHeight = (srcWidth / destGridWidth) * destGridHeight;
//         // }
//     }

//     //キャンバスサイズの確定。
//     //このキャンバスはpixel単位である。極めて小さい。
//     canvas.width = destGridWidth;
//     canvas.height = destGridHeight;

//     //確定したキャンバスに画像を書き込む。
//     //画像からpixel単位キャンバスへの拡大縮小（基本縮小）が発生する。
//     // image: 描画する画像オブジェクト。
//     // sx: 画像の切り取り開始位置の x 座標。
//     // sy: 画像の切り取り開始位置の y 座標。
//     // sWidth: 切り取る画像の幅。
//     // sHeight: 切り取る画像の高さ。
//     // dx: 描画先のキャンバスの x 座標。
//     // dy: 描画先のキャンバスの y 座標。
//     // dWidth: キャンバス上での描画幅。
//     // dHeight: キャンバス上での描画高さ。
//     ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destGridWidth, destGridHeight);
    
//     //#endregion キャンバスのリサイズ
    
//     //#region 色データの適用
    
//     const imageData = ctx.getImageData(0, 0, destGridWidth, destGridHeight);
//     const colors = [];

//     //以下はグリッドやパレットで処理しても良い
//     //pixelキャンバスから色データ引っこ抜いてgridに描画してもらう。
//     for (let y = 0; y < destGridHeight; y++) {
//         for (let x = 0; x < destGridWidth; x++) {
//             const i = (y * destGridWidth + x) * 4;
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
//             const {newLayer, newLayerId} = grid.addLayer();            
//             colors.forEach((color, i) => {
//                 const row = Math.floor(i / destGridWidth);
//                 const col = i % destGridWidth;
//                 if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
//                     newLayer.cells[row][col] = color;
//                 }                             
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
//             paletteManager.addPalette(destGridHeight, destGridWidth, 200, 200, '新しいパレット', colors);
//         }
//         paletteManager.updatePaletteDisplay();
//     }

//     //#endregion 色データの適用

// }


function getTargetSize(selectedGrid) {
    const useExistingSize = document.getElementById('useExistingSize').checked;
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split('_');
    
    if (useExistingSize) {
        if (target === 'layer') {
            return {
                rows: selectedGrid.rowCount,
                cols: selectedGrid.colCount
            };
        } else if (target === 'palette') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                return {                         
                    rows: currentPalette ? currentPalette.colCount : 16,
                    cols: currentPalette ? currentPalette.rowCount : 16                      
                };
            }
        }
    }
    
    return {
        rows: parseInt(document.getElementById('inputRows').value),
        cols: parseInt(document.getElementById('inputCols').value)
    };
}

function processInstant(img) {
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split('_');

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // グリッドセレクターから選択されたグリッドを取得
    const gridManager = GridManager.getInstance();
    const selectedGridId = document.getElementById('gridSelector').value;
    const selectedGrid = gridManager.getGrid(selectedGridId);

    if (!selectedGrid) {
        console.error('No grid selected');
        return;
    }

    //#region グリッドのリサイズ

    let { rows: destGridHeight, cols: destGridWidth } = getTargetSize(selectedGrid);

    const useExistingSize = document.getElementById('useExistingSize').checked;
    if (!useExistingSize) {
        if (target === 'layer') {
            selectedGrid.resize(destGridHeight, destGridWidth, selectedGrid.width, selectedGrid.height);
        } else if (target === 'palette') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.resizeGridCount(destGridHeight, destGridWidth);
            }
        }
    }
        
    //#endregion グリッドのリサイズ
        
    //#region キャンバスのリサイズ

    const imageAspectRatio = img.width / img.height;
    const targetGridAspectRatio = destGridWidth / destGridHeight;

    let srcWidth, srcHeight;

    if (imageAspectRatio > targetGridAspectRatio) {
        srcWidth = img.width;
        srcHeight = (srcWidth / destGridWidth) * destGridHeight;
    } else {
        srcHeight = img.height;
        srcWidth = (srcHeight / destGridHeight) * destGridWidth;
    }

    canvas.width = destGridWidth;
    canvas.height = destGridHeight;

    ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destGridWidth, destGridHeight);
    
    //#endregion キャンバスのリサイズ
    
    //#region 色データの適用
    
    const imageData = ctx.getImageData(0, 0, destGridWidth, destGridHeight);
    const colors = [];

    for (let y = 0; y < destGridHeight; y++) {
        for (let x = 0; x < destGridWidth; x++) {
            const i = (y * destGridWidth + x) * 4;
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];
            const color = new Color(r, g, b);
            colors.push(color);

            if (target === 'layer' && mode === 'Current') {
                selectedGrid.setColorAtIndex(y, x, color);
            }
        }
    }

    if (target === 'layer') {
        if (mode === 'new') {
            const {newLayer, newLayerId} = selectedGrid.addLayer();            
            colors.forEach((color, i) => {
                const row = Math.floor(i / destGridWidth);
                const col = i % destGridWidth;
                if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
                    newLayer.cells[row][col] = color;
                }                             
            });
        }
        selectedGrid.draw();
    } else if (target === 'palette') {
        if (mode === 'Current') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.setColors(colors);
            }
        } else if (mode === 'new') {
            paletteManager.addPalette(destGridHeight, destGridWidth, 200, 200, '新しいパレット', colors);
        }
        paletteManager.updatePaletteDisplay();
    }

    //#endregion 色データの適用
}

// 画像保持型ハンドラ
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

//入力画像をGridとPaletteに対して適用する処理
function processInputImageForGridAndPalette(img, method, params) {
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split('_');

    let imageData, colors;

    if (target === 'layer') {
        if (params.preResize) {
            imageData = resizeImage(img, grid.colCount, grid.rowCount);
        } else {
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
}//processInputImageForGridAndPalette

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



//#endregion I/O