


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
}

// class ImageProcessor {

//     // 抽出方法に基づいて色を抽出する関数
//     static extractColors(imageData, method, params) {
//         const { width, height, data } = imageData;
//         let colors = [];

//         switch (method) {
//             case 'simple':
//                 colors = ExtractFunctions.extractColorsSimple(imageData);
//                 break;
//             case 'average':
//                 colors = ExtractFunctions.extractColorsAverage(imageData, params.blockWidth, params.blockHeight);
//                 break;            
//             case 'dithering':
//                 colors = ExtractFunctions.extractColorsWithDithering(imageData, params.palette);
//                 break;

//             case 'frequency':
//                 colors = ExtractFunctions.extractColorsFrequency(imageData, params.limit);
//                 break;
//             case 'skip':
//                 colors = ExtractFunctions.extractColorsSkip(imageData, params.limit);
//                 break;
//             case 'kmeans':
//                 colors = ExtractFunctions.extractColorsKmeans(imageData, params.k);
//                 break;
//             default:
//                 console.error('Unknown extraction method');
//                 return [];
//         }

//         return colors;
//     }

//     //ImageDataオブジェクトを返す
//     static getImageData(img) {
//         // 元の画像データをコピーするためのキャンバスを作成
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
    
//         // キャンバスのサイズを画像のサイズに設定
//         canvas.width = img.width;
//         canvas.height = img.height;
    
//         // キャンバスに画像を描画
//         ctx.drawImage(img, 0, 0, img.width, img.height);
    
//         // 描画された画像Pixelデータ(ImageDataオブジェクト)を取得して返す
//         return ctx.getImageData(0, 0, img.width, img.height);
//     }

//     //リサイズされたImageDataオブジェクトを返す
//     static resizeImage(img, gridWidth, gridHeight) {
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
//         const aspectRatio = img.width / img.height;
//         const gridAspectRatio = gridWidth / gridHeight;
    
//         let srcWidth, srcHeight, destWidth, destHeight;
    
//         if (aspectRatio > gridAspectRatio) {
//             destWidth = gridWidth;
//             destHeight = Math.min(gridHeight, Math.floor(destWidth / aspectRatio));
//         } else {
//             destHeight = gridHeight;
//             destWidth = Math.min(gridWidth, Math.floor(destHeight * aspectRatio));
//         }
    
//         srcWidth = img.width;
//         srcHeight = (srcWidth / destWidth) * destHeight;
    
//         canvas.width = destWidth;
//         canvas.height = destHeight;
    
//         ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);
    
//         return ctx.getImageData(0, 0, destWidth, destHeight);
//     }

// }

// GridProcessor.js
class GridProcessor {
    static processForGrid(grid, img, method, params, mode) {

        //Pixelデータ(ImageDataオブジェクト)の取得
        const imageData = params.preResize ? 
            ImageProcessor.resizeImage(img, grid.colCount, grid.rowCount) : 
            ImageProcessor.getImageData(img);
        
        //色の抽出関数。Pixelの総数は同数、または基本的には減る。
        const colors = ImageProcessor.extractColors(imageData, method, params);

        if (mode === 'Current') {
            grid.applyColorsFromImg(colors, imageData.width, imageData.height);
        } else if (mode === 'new') {
            const newLayerId = grid.addLayer("Image Layer");
            grid.applyColorsFromImg(colors, imageData.width, imageData.height, newLayerId);
        } else {
            throw new Error("Invalid layer mode");
        }
    }
}

// PaletteProcessor.js
class PaletteProcessor {
    static processForPalette(img, method, params, mode) {
        const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
        const paletteColsValue = parseInt(document.getElementById("paletteCols").value);        
        
        const imageData = params.preResize ? 
            ImageProcessor.resizeImage(img, paletteColsValue, paletteRowsValue) : 
            ImageProcessor.getImageData(img);
        
        const colors = ImageProcessor.extractColors(imageData, method, params);

        if (mode === 'Current') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.applyColorsFromImg(colors, imageData.width, imageData.height);
            } else {
                throw new Error("No current palette available");
            }
        } else if (mode === 'new') {
            const newPalette = new Palette(paletteRowsValue, paletteColsValue, 200, 200);
            newPalette.applyColorsFromImg(colors, imageData.width, imageData.height);
            paletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
        } else {
            throw new Error("Invalid palette mode");
        }
        paletteManager.updatePaletteDisplay();
    }
}

class ExtractFunctions{

    // そのまま抽出。ただし事前にリサイズ関数が挟まる（シンプルな方法）
    // つまりImageDataからColor配列を作成するだけの関数。
    // 動作: 画像内の各ピクセルをそのまま抽出します。
    // 結果: 生成されるColorオブジェクトの数は、元の画像のピクセル数と同じです。
    static extractColorsSimple(imageData) {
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
    // 動作: 指定されたblockWidthとblockHeightのブロックごとに平均色を計算し、その平均色を抽出します。
    // 結果: 生成されるColorオブジェクトの数は、元の画像のピクセル数よりも少なくなります。
    // 具体的には、各ブロックが複数のピクセルを包含するため、全体の色数が減少します。
    static extractColorsAverage(imageData, blockWidth, blockHeight) {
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
    // 動作: ディザリングを適用しながら各ピクセルを処理します。
    // 結果: 生成されるColorオブジェクトの数は、元の画像のピクセル数と同じです。
    static extractColorsWithDithering(imageData, palette) {
        const colors = [];
        const error = new Array(imageData.width * imageData.height * 3).fill(0);

        for (let y = 0; y < imageData.height; y++) {
            for (let x = 0; x < imageData.width; x++) {
                const i = (y * imageData.width + x) * 4;
                const r = imageData.data[i] + error[(y * imageData.width + x) * 3];
                const g = imageData.data[i + 1] + error[(y * imageData.width + x) * 3 + 1];
                const b = imageData.data[i + 2] + error[(y * imageData.width + x) * 3 + 2];

                const closestColor = ExtractFunctions.findClosestColor(r, g, b, palette);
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

    static findClosestColor(r, g, b, palette) {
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
    static getDitheringPaletteColors(ditheringReference) {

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
    // 動作: 画像内で最も頻繁に使用されている色を抽出します。
    // 結果: 指定されたlimitに応じて、生成されるColorオブジェクトの数は変動しますが、
    // 一般的にはピクセル数よりも少なくなります。
    static extractColorsFrequency(imageData, limit) {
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
    // 動作: 等間隔で色を抽出します。
    // 結果: 指定されたlimitに応じて、生成されるColorオブジェクトの数は
    // ピクセル数よりも少なくなります。
    static extractColorsSkip(imageData, limit) {
        const colors = ExtractFunctions.extractColorsFrequency(imageData, imageData.width * imageData.height);
        const skip = Math.max(1, Math.floor(colors.length / limit));
        return colors.filter((_, index) => index % skip === 0).slice(0, limit);
    }

    // k-meansアルゴリズムを使用して画像から代表的な色を抽出する関数
    // 動作: k-meansアルゴリズムを使用して代表的な色を抽出します。
    // 結果: 指定されたkの値に応じて、生成されるColorオブジェクトの数はピクセル数よりも少なくなります。
    static extractColorsKmeans(imageData, k) {
        const points = [];
        for (let i = 0; i < imageData.data.length; i += 4) {
            points.push([imageData.data[i], imageData.data[i+1], imageData.data[i+2]]);
        }
        const centroids = simpleKMeans(points, k);
        return centroids.map(centroid => new Color(Math.round(centroid[0]), Math.round(centroid[1]), Math.round(centroid[2])));
    }
}//ExtractFunctions

//#region I/O


document.getElementById('exportBtn').addEventListener('click', () => {
    
    
    // グリッドセレクターから選択されたグリッドを取得
    const gridManager = GridManager.getInstance();
    // const selectedGridId = document.getElementById('gridSelector').value;
    // const selectedGrid = gridManager.getGrid(selectedGridId);     

    const dataURL = IOManager.getInstance().exportAsImage(gridManager.currentGrid, gridManager.currentGrid.cellWidth);

    //const dataURL = gridManager.currentGrid.export(gridManager.currentGrid.cellWidth);
    //window.open(dataURL);

    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'exported_image.png'; // ダウンロードするファイル名を指定
    document.body.appendChild(link); // リンクを一時的にドキュメントに追加
    link.click(); // リンクをクリックしてダウンロードを開始
    document.body.removeChild(link); // リンクをドキュメントから削除
});

document.getElementById('exportPixelBtn').addEventListener('click', () => {
    
    // グリッドセレクターから選択されたグリッドを取得
    const gridManager = GridManager.getInstance();
    // const selectedGridId = document.getElementById('gridSelector').value;
    // const selectedGrid = gridManager.getGrid(selectedGridId);        
    
    const dataURL = IOManager.getInstance().exportAsImage(gridManager.currentGrid, 1);

    //const dataURL = gridManager.currentGrid.export(1);
    //window.open(dataURL);

    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'exported_pixel_image.png'; // ダウンロードするファイル名を指定
    document.body.appendChild(link); // リンクを一時的にドキュメントに追加
    link.click(); // リンクをクリックしてダウンロードを開始
    document.body.removeChild(link); // リンクをドキュメントから削除
});


//#region 即時貼付プロセス型ハンドラ

function handleInstantPastedImage(e) {    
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

    //セレクタがパレット選んでてもGridの選択は外れてないという考えか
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

//#endregion 即時貼付型ハンドラ

//#region 画像保持プロセス型ハンドラ

function handleHeldImage(file) {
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

//#endregion 画像保持型ハンドラ


//#region 旧版
// //processInputImageForGridAndPaletteの前
// //methodおよびそのパラメータを回収する。
// function handleHeldingImageProcess(){
//     if (heldImage) {
        
//         const method = document.getElementById('extractMethod').value;
//         let params = {};

//         switch (method) {
//             case 'simple':
//                 params.preResize = document.querySelector('#simpleParams .preResize').checked; 
//                 break;                
//             case 'average':
//                 params.blockWidth = parseInt(document.getElementById('blockWidth').value);
//                 params.blockHeight = parseInt(document.getElementById('blockHeight').value);
//                 params.preResize = document.querySelector('#averageParams .preResize').checked; 
//                 break;                
//             case 'dithering':
                
//                 params.preResize = document.querySelector('#ditheringParams .preResize').checked; 
//                 const ditheringReference = document.getElementById('ditheringReferenceSelect').value;                    
//                 params.palette = ExtractFunctions.getDitheringPaletteColors(ditheringReference);
//                 break;

//             case 'frequency':
//                 params.limit = parseInt(document.getElementById('colorCount').value);
//                 params.preResize = document.querySelector('#frequencyParams .preResize').checked; 
//                 break;
//             case 'skip':
//                 params.limit = parseInt(document.getElementById('skipFactor').value);
//                 params.preResize = document.querySelector('#skipParams .preResize').checked; 
//                 break;
//             case 'kmeans':
//                 params.k = parseInt(document.getElementById('kValue').value);
//                 params.preResize = document.querySelector('#kmeansParams .preResize').checked; 
//                 break;
//         }
//         processInputImageForGridAndPalette(heldImage, method, params);
//     } else {
//         alert('Please select or paste an image first.');
//     }        
// }

// //入力画像をGridとPaletteに対して適用する処理
// // function processInputImageForGridAndPalette(img, method, params) {
// //     const targetOption = document.getElementById('inputTargetSelect').value;
// //     const [target, mode] = targetOption.split('_');

// //     let imageData, colors;

// //     if (target === 'layer') {
// //         if (params.preResize) {
// //             imageData = resizeImage(img, grid.colCount, grid.rowCount);
// //         } else {
// //             imageData = getImageData(img); // リサイズしない場合は元の画像データを使用
// //         }        
// //         colors = extractColors(imageData, method, params);

// //         if (mode === 'Current') {
// //             applyColorsToGrid(grid, colors, imageData.width, imageData.height);
// //         } else if (mode === 'new') {
// //             const {newLayer, newLayerId} = grid.addLayer();
// //             applyColorsToGrid(grid, colors, imageData.width, imageData.height, newLayerId);
// //         }
// //         grid.draw();
// //     } else if (target === 'palette') {
// //         const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
// //         const paletteColsValue = parseInt(document.getElementById("paletteCols").value);        
// //         if (params.preResize) {
// //             imageData = resizeImage(img, grid.colCount, grid.rowCount);
// //         } else {
// //             imageData = getImageData(img); // リサイズしない場合は元の画像データを使用
// //         }        
// //         colors = extractColors(imageData, method, params);

// //         if (mode === 'Current') {
// //             const currentPalette = paletteManager.getCurrentPalette();
// //             if (currentPalette) {
// //                 applyColorsToPalette(currentPalette, colors, imageData.width, imageData.height);
// //             }
// //         } else if (mode === 'new') {
// //             const newPalette = new Palette(paletteRowsValue, paletteColsValue, 200, 200);
// //             applyColorsToPalette(newPalette, colors, imageData.width, imageData.height);
// //             paletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "画像パレット", newPalette.colors);
// //         }
// //         paletteManager.updatePaletteDisplay();
// //     }
// // }//processInputImageForGridAndPalette


// // function processInputImageForGridAndPalette(img, method, params) {
// //     const targetOption = document.getElementById('inputTargetSelect').value;
// //     const [target, mode] = targetOption.split('_');

// //     const gridManager = GridManager.getInstance();
// //     const gridSelector = document.getElementById('gridSelector');
// //     const selectedGridId = gridSelector.value;
// //     const selectedGrid = gridManager.getGrid(selectedGridId);

// //     if (!selectedGrid) {
// //         alert("No grid is selected or the selected grid doesn't exist.");
// //         return;
// //     }

// //     let imageData, colors;

// //     try {
// //         if (target === 'layer') {
// //             if (params.preResize) {
// //                 imageData = resizeImage(img, selectedGrid.colCount, selectedGrid.rowCount);
// //             } else {
// //                 imageData = getImageData(img);
// //             }        
// //             colors = extractColors(imageData, method, params);

// //             if (mode === 'Current') {
// //                 applyColorsToGrid(selectedGrid, colors, imageData.width, imageData.height);
// //             } else if (mode === 'new') {
// //                 const newLayerId = selectedGrid.addLayer("Image Layer");
// //                 applyColorsToGrid(selectedGrid, colors, imageData.width, imageData.height, newLayerId);
// //             } else {
// //                 throw new Error("Invalid layer mode");
// //             }
// //             selectedGrid.draw();
// //         } else if (target === 'palette') {
// //             const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
// //             const paletteColsValue = parseInt(document.getElementById("paletteCols").value);        
// //             if (params.preResize) {
// //                 imageData = resizeImage(img, paletteColsValue, paletteRowsValue);
// //             } else {
// //                 imageData = getImageData(img);
// //             }        
// //             colors = extractColors(imageData, method, params);

// //             if (mode === 'Current') {
// //                 const currentPalette = paletteManager.getCurrentPalette();
// //                 if (currentPalette) {
// //                     applyColorsToPalette(currentPalette, colors, imageData.width, imageData.height);
// //                 } else {
// //                     throw new Error("No current palette available");
// //                 }
// //             } else if (mode === 'new') {
// //                 const newPalette = new Palette(paletteRowsValue, paletteColsValue, 200, 200);
// //                 applyColorsToPalette(newPalette, colors, imageData.width, imageData.height);
// //                 paletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
// //             } else {
// //                 throw new Error("Invalid palette mode");
// //             }
// //             paletteManager.updatePaletteDisplay();
// //         } else {
// //             throw new Error("Invalid target option");
// //         }
// //     } catch (error) {
// //         console.error("Error processing image:", error);
// //         alert(`An error occurred while processing the image: ${error.message}`);
// //     }
// // }


// // main.js

// //入力画像をGridとPaletteに対して適用する処理
// //別にこの関数自体はheldImage限定ではない。
// function processInputImageForGridAndPalette(img, method, params) {
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');

//     const gridManager = GridManager.getInstance();
//     const gridSelector = document.getElementById('gridSelector');
//     const selectedGridId = gridSelector.value;
//     const selectedGrid = gridManager.getGrid(selectedGridId);

//     if (!selectedGrid && target === 'layer') {
//         alert("No grid is selected or the selected grid doesn't exist.");
//         return;
//     }

//     try {
//         if (target === 'layer') {
//             GridProcessor.processForGrid(selectedGrid, img, method, params, mode);
//         } else if (target === 'palette') {
//             PaletteProcessor.processForPalette(img, method, params, mode);
//         } else {
//             throw new Error("Invalid target option");
//         }
//     } catch (error) {
//         console.error("Error processing image:", error);
//         alert(`An error occurred while processing the image: ${error.message}`);
//     }
// }

//#endregion 旧版

//#endregion I/O



//現状、グリッド側のリサイズ工程は無い
class ImageProcessor {
    static processImage(img, method, params, targetInfo) {
        const { target, mode, dimensions } = this.organizeTargetInfo(targetInfo);
        const imageData = this.prepareImageData(img, params.preResize, dimensions);
        const colors = this.extractColors(imageData, method, params);
        this.applyToTarget(target, mode, colors, imageData.width, imageData.height);
    }

    static organizeTargetInfo(targetInfo) {
        return {
            target: targetInfo.target,
            mode: targetInfo.mode,
            dimensions: targetInfo.dimensions
        };
    }

    static prepareImageData(img, shouldResize, dimensions) {
        if (shouldResize) {
            return this.resizeImage(img, dimensions.width, dimensions.height);
        } else {
            return this.getImageData(img);
        }
    }

    static getImageData(img) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0, img.width, img.height);
        return ctx.getImageData(0, 0, img.width, img.height);
    }

    static resizeImage(img, targetWidth, targetHeight) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const aspectRatio = img.width / img.height;
        const targetAspectRatio = targetWidth / targetHeight;

        let srcWidth, srcHeight, destWidth, destHeight;

        if (aspectRatio > targetAspectRatio) {
            destWidth = targetWidth;
            destHeight = Math.min(targetHeight, Math.floor(destWidth / aspectRatio));
        } else {
            destHeight = targetHeight;
            destWidth = Math.min(targetWidth, Math.floor(destHeight * aspectRatio));
        }

        srcWidth = img.width;
        srcHeight = (srcWidth / destWidth) * destHeight;

        canvas.width = destWidth;
        canvas.height = destHeight;

        ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);

        return ctx.getImageData(0, 0, destWidth, destHeight);
    }

    static extractColors(imageData, method, params) {
        switch (method) {
            case 'simple':
                return ExtractFunctions.extractColorsSimple(imageData);
            case 'average':
                return ExtractFunctions.extractColorsAverage(imageData, params.blockWidth, params.blockHeight);
            case 'dithering':
                return ExtractFunctions.extractColorsWithDithering(imageData, params.palette);
            case 'frequency':
                return ExtractFunctions.extractColorsFrequency(imageData, params.limit);
            case 'skip':
                return ExtractFunctions.extractColorsSkip(imageData, params.limit);
            case 'kmeans':
                return ExtractFunctions.extractColorsKmeans(imageData, params.k);
            default:
                throw new Error('Unknown extraction method');
        }
    }

    static applyToTarget(target, mode, colors, width, height) {
        if (target === 'layer') {
            this.applyToGrid(mode, colors, width, height);
        } else if (target === 'palette') {
            this.applyToPalette(mode, colors, width, height);
        } else {
            throw new Error("Invalid target option");
        }
    }

    static applyToGrid(mode, colors, width, height) {
        const gridManager = GridManager.getInstance();
        const selectedGrid = gridManager.getCurrentGrid();

        if (mode === 'Current') {
            selectedGrid.applyColorsFromImg(colors, width, height);
        } else if (mode === 'new') {
            const newLayerId = selectedGrid.addLayer("Image Layer");
            selectedGrid.applyColorsFromImg(colors, width, height, newLayerId);
        } else {
            throw new Error("Invalid layer mode");
        }
        selectedGrid.draw();
    }

    static applyToPalette(mode, colors, width, height) {
        const paletteManager = PaletteManager.getInstance();
        
        if (mode === 'Current') {
            const currentPalette = paletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.applyColorsFromImg(colors, width, height);
            } else {
                throw new Error("No current palette available");
            }
        } else if (mode === 'new') {
            const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
            const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
            const newPalette = new Palette(paletteRowsValue, paletteColsValue, 200, 200);
            newPalette.applyColorsFromImg(colors, width, height);
            paletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
        } else {
            throw new Error("Invalid palette mode");
        }
        paletteManager.updatePaletteDisplay();
    }

    // 各抽出メソッドの実装（extractColorsSimple, extractColorsAverage, etc.）
    // これらのメソッドは既存のコードをそのまま使用できます
}

// Event listener for the process button
document.getElementById('processInputImageButton').addEventListener('click', handleHeldingImageProcess);

function handleHeldingImageProcess() {
    if (heldImage) {
        const method = document.getElementById('extractMethod').value;
        let params = getMethodParams(method);
        processInputImageForGridAndPalette(heldImage, method, params);
    } else {
        alert('Please select or paste an image first.');
    }
}

function getMethodParams(method) {
    let params = {};
    switch (method) {
        case 'simple':
            params.preResize = document.querySelector('#simpleParams .preResize').checked;
            break;
        case 'average':
            params.blockWidth = parseInt(document.getElementById('blockWidth').value);
            params.blockHeight = parseInt(document.getElementById('blockHeight').value);
            params.preResize = document.querySelector('#averageParams .preResize').checked;
            break;
        case 'dithering':
            params.preResize = document.querySelector('#ditheringParams .preResize').checked;
            const ditheringReference = document.getElementById('ditheringReferenceSelect').value;
            params.palette = ExtractFunctions.getDitheringPaletteColors(ditheringReference);
            break;
        case 'frequency':
            params.limit = parseInt(document.getElementById('colorCount').value);
            params.preResize = document.querySelector('#frequencyParams .preResize').checked;
            break;
        case 'skip':
            params.limit = parseInt(document.getElementById('skipFactor').value);
            params.preResize = document.querySelector('#skipParams .preResize').checked;
            break;
        case 'kmeans':
            params.k = parseInt(document.getElementById('kValue').value);
            params.preResize = document.querySelector('#kmeansParams .preResize').checked;
            break;
    }
    return params;
}

function getTargetDimensions(target, mode) {
    const useExistingSize = document.getElementById('useExistingSize').checked;

    if (useExistingSize) {
        if (target === 'layer') {
            const gridManager = GridManager.getInstance();
            const selectedGrid = gridManager.getCurrentGrid();
            return { width: selectedGrid.colCount, height: selectedGrid.rowCount };
        } else if (target === 'palette') {
            const currentPalette = PaletteManager.getInstance().getCurrentPalette();
            if (currentPalette) {
                return {
                    width: currentPalette.colCount,
                    height: currentPalette.rowCount
                };
            }
        }
    }

    // If not using existing size or if there's no current palette
    return {
        width: parseInt(document.getElementById("inputCols").value),
        height: parseInt(document.getElementById("inputRows").value)
    };
}

function processInputImageForGridAndPalette(img, method, params) {
    const targetOption = document.getElementById('inputTargetSelect').value;
    const [target, mode] = targetOption.split('_');
    
    const dimensions = getTargetDimensions(target, mode);
    
    const targetInfo = { target, mode, dimensions };
    
    try {
        ImageProcessor.processImage(img, method, params, targetInfo);
    } catch (error) {
        console.error("Error processing image:", error);
        alert(`An error occurred while processing the image: ${error.message}`);
    }
}








