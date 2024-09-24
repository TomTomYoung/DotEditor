// modules/manager/ioManager.js

import { Color } from '../color.js';
import { LayerManager } from '../board/layer/layerManager.js';
import { BoardManager } from '../board/layerBoard/boardManager.js';
import { PrimitivePaletteManager } from '../primitivePalette/primitivePaletteManager.js';

export class IOManager {
    constructor() {
        if (IOManager.instance) {
            return IOManager.instance;
        }
        IOManager.instance = this;

        this.heldImage = null;
    }

    static getInstance() {
        if (!IOManager.instance) {
            IOManager.instance = new IOManager();
        }
        return IOManager.instance;
    }

    exportGridLayerAsJson(gridLayer) {
        const data = {
            name: gridLayer.name,
            visible: gridLayer.visible,
            cells: gridLayer.cells.map(row => row.map(color => ({
                r: color.r,
                g: color.g,
                b: color.b,
                a: color.a
            })))
        };
        return JSON.stringify(data);
    }

    importJsonToGridLayer(gridLayer, jsonString) {
        const data = JSON.parse(jsonString);
        gridLayer.name = data.name;
        gridLayer.visible = data.visible;
        gridLayer.cells = data.cells.map(row => row.map(colorData => new Color(
            colorData.r,
            colorData.g,
            colorData.b,
            colorData.a
        )));
    }

    exportGridLayerAsImage(gridLayer, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = gridLayer.colCount * scale;
        canvas.height = gridLayer.rowCount * scale;
        const ctx = canvas.getContext('2d');

        for (let row = 0; row < gridLayer.rowCount; row++) {
            for (let col = 0; col < gridLayer.colCount; col++) {
                const color = gridLayer.cells[row][col];
                ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                ctx.fillRect(col * scale, row * scale, scale, scale);
            }
        }

        return canvas.toDataURL();
    }


    // exportAsImage(grid, scale = 1) {
    //     const canvas = document.createElement('canvas');
    //     canvas.width = grid.colCount * scale;
    //     canvas.height = grid.rowCount * scale;
    //     const ctx = canvas.getContext('2d');

    //     const layerManager = LayerManager.getInstance();
    //     layerManager.getLayers(grid).forEach(layer => {
    //         if (layer.visible) {
    //             for (let row = 0; row < grid.rowCount; row++) {
    //                 for (let col = 0; col < grid.colCount; col++) {
    //                     const color = layer.cells[row][col];
    //                     ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                     ctx.fillRect(col * scale, row * scale, scale, scale);
    //                 }
    //             }
    //         }
    //     });

    //     return canvas.toDataURL();
    // }

    exportAsImage(grid, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = grid.width * scale;
        canvas.height = grid.height * scale;
        const ctx = canvas.getContext('2d');

        // スケーリングを適用
        ctx.scale(scale, scale);

        const layers = grid.layerManager.getLayers(grid);
        layers.forEach(layer => {
            if (layer.visible) {
                // 各レイヤーのdrawメソッドを使用
                layer.draw(ctx, grid);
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


    //だめ
    importFromJson(grid, jsonString) {
        const data = JSON.parse(jsonString);
        const layerManager = LayerManager.getInstance();
        layerManager.clearLayers(grid);
        data.forEach(layerData => {
            const layer = layerManager.layerFactory.createPixelDataLayer(grid, layerData.cells.length, layerData.cells[0].length, layerData.name).newLayer;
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

    exportRasterLayerAsImage(rasterLayer) {
        // rasterLayer.canvasを直接使用
        return rasterLayer.canvas.toDataURL();
    }

    importImageToRasterLayer(rasterLayer, imageData) {
        const img = new Image();
        img.onload = () => {
            rasterLayer.ctx.drawImage(img, 0, 0, rasterLayer.width, rasterLayer.height);
        };
        img.src = imageData;
    }


}

// GridProcessor.js
export class GridProcessor {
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
}//GridProcessor

// PaletteProcessor.js
export class PaletteProcessor {
    static processForPalette(img, method, params, mode) {
        const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
        const paletteColsValue = parseInt(document.getElementById("paletteCols").value);        
        
        const imageData = params.preResize ? 
            ImageProcessor.resizeImage(img, paletteColsValue, paletteRowsValue) : 
            ImageProcessor.getImageData(img);
        
        const colors = ImageProcessor.extractColors(imageData, method, params);

        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        if (mode === 'Current') {
            const currentPalette = primitivePaletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.applyColorsFromImg(colors, imageData.width, imageData.height);
            } else {
                throw new Error("No current palette available");
            }
        } else if (mode === 'new') {
            const newPalette = new PrimitivePalette(paletteRowsValue, paletteColsValue, 200, 200);
            newPalette.applyColorsFromImg(colors, imageData.width, imageData.height);
            primitivePaletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
        } else {
            throw new Error("Invalid palette mode");
        }
        primitivePaletteManager.updatePaletteDisplay();
    }
}//PaletteProcessor

export class ExtractFunctions{

    static extractColors(imageData, method, params) {
        switch (method) {
            case 'simple':
                return this.extractColorsSimple(imageData);
            case 'average':
                return this.extractColorsAverage(imageData, params.blockWidth, params.blockHeight);
            case 'dithering':
                return this.extractColorsWithDithering(imageData, params.palette);
            case 'frequency':
                return this.extractColorsFrequency(imageData, params.limit);
            case 'skip':
                return this.extractColorsSkip(imageData, params.limit);
            case 'kmeans':
                return this.extractColorsKmeans(imageData, params.k);
            default:
                throw new Error('Unknown extraction method');
        }
    }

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
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        if(ditheringReference==="currentPalette"){        
            return primitivePaletteManager.getCurrentPalette().colors;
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


// ラジオボタンとボードセレクタの表示制御を行う関数
export function updateInputSizeDisplay() {
    const selectedValue = document.getElementById('inputTargetSelect').value.toLowerCase();

    // ボードセレクタの表示制御
    if (selectedValue.includes('layer')) {
        document.getElementById('boardSelectorContainer').style.display = 'block';

        let boardSelecterValue = document.getElementById('boardSelector').value.toLowerCase();
        if(boardSelecterValue==="current_board"){
            const currentBoard = BoardManager.getInstance().getCurrentBoard();
            boardSelecterValue = currentBoard.id.toLowerCase();
        }

        // ラジオボタンの表示制御
        if (boardSelecterValue.includes('grid') || boardSelecterValue.includes('raster')) {
            document.getElementById('sizeRadioContainer').style.display = 'block';
        } else {
                // 現状想定していないboardならだいたい非表示
            document.getElementById('maintainInputAspectRatioContainer').style.display = 'none';                     
            document.getElementById('sizeRadioContainer').style.display = 'none';
            document.getElementById('inputGridSizeContainer').style.display = 'none';
            document.getElementById('inputImageSizeContainer').style.display = 'none';                
        }

        // ラジオボタンの選択状態を取得
        const selectedRadio = document.querySelector('input[name="inputSizeOption"]:checked');
        if (selectedRadio && selectedRadio.value === 'board') {
            document.getElementById('maintainInputAspectRatioContainer').style.display = 'block';  
        }else{
            document.getElementById('maintainInputAspectRatioContainer').style.display = 'none';        
        }   

        if (selectedRadio && selectedRadio.value === 'input') {
            // gridの場合
            if (boardSelecterValue.includes('grid')) {
                document.getElementById('inputGridSizeContainer').style.display = 'block';
                document.getElementById('inputImageSizeContainer').style.display = 'none';
            }
            // rasterの場合
            else if (boardSelecterValue.includes('raster')) {
                document.getElementById('inputImageSizeContainer').style.display = 'block';
                document.getElementById('inputGridSizeContainer').style.display = 'none';
            } 
            else {               
                document.getElementById('sizeRadioContainer').style.display = 'none';
                document.getElementById('inputGridSizeContainer').style.display = 'none';
                document.getElementById('inputImageSizeContainer').style.display = 'none';
            }                
        } else {
            // ラジオボタンが他の値の場合はどちらのサイズコンテナも非表示
            document.getElementById('inputGridSizeContainer').style.display = 'none';
            document.getElementById('inputImageSizeContainer').style.display = 'none';
        }
    } else {
        document.getElementById('boardSelectorContainer').style.display = 'none';
        document.getElementById('maintainInputAspectRatioContainer').style.display = 'none';                        
        document.getElementById('sizeRadioContainer').style.display = 'none';
        document.getElementById('inputGridSizeContainer').style.display = 'none';
        document.getElementById('inputImageSizeContainer').style.display = 'none';
    }
}

//#region config ver

export function handleInstantPastedImage(e) {    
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

// DOMからの入力を解析し、設定オブジェクトを作成
// function parseDOMInputs() {
//     const config = {};
//     config.targetOption = document.getElementById('inputTargetSelect').value;
//     [config.target, config.mode] = config.targetOption.split('_');
//     config.boardSelectorValue = document.getElementById('boardSelector').value.toLowerCase();
//     if(config.boardSelectorValue==='current_board'){
//         const currentBoard = BoardManager.getInstance().getCurrentBoard();
//         config.boardSelectorValue = currentBoard.id.toLowerCase();
//     }    

//     config.sizeOption = document.querySelector('input[name="inputSizeOption"]:checked').value;
//     config.maintainAspectRatio = document.getElementById('maintainInputAspectRatio').checked;

//     if (config.sizeOption === 'input') {
//         if (config.boardSelectorValue.includes('grid')) {
//             config.inputRows = parseInt(document.getElementById('inputGridRows').value);
//             config.inputCols = parseInt(document.getElementById('inputGridCols').value);
//         } else if (config.boardSelectorValue.includes('raster')) {
//             config.inputWidth = parseInt(document.getElementById('inputImageWidth').value);
//             config.inputHeight = parseInt(document.getElementById('inputImageHeight').value);
//         }
//     }
//     return config;
// }


//extractとるけどinstantは使わない
function parseDOMInputs() {
    const config = {};
    config.targetOption = document.getElementById('inputTargetSelect').value;
    [config.target, config.mode] = config.targetOption.split('_');
    config.boardSelectorValue = document.getElementById('boardSelector').value.toLowerCase();
    if(config.boardSelectorValue === 'current_board'){
        const currentBoard = BoardManager.getInstance().getCurrentBoard();
        config.boardSelectorValue = currentBoard.id.toLowerCase();
    }    

    config.sizeOption = document.querySelector('input[name="inputSizeOption"]:checked').value;
    config.maintainAspectRatio = document.getElementById('maintainInputAspectRatio').checked;

    if (config.sizeOption === 'input') {
        if (config.boardSelectorValue.includes('grid')) {
            config.inputRows = parseInt(document.getElementById('inputGridRows').value);
            config.inputCols = parseInt(document.getElementById('inputGridCols').value);
        } else if (config.boardSelectorValue.includes('raster')) {
            config.inputWidth = parseInt(document.getElementById('inputImageWidth').value);
            config.inputHeight = parseInt(document.getElementById('inputImageHeight').value);
        }
    }

    config.method = document.getElementById('extractMethod').value;
    config.methodParams = getMethodParams(config.method);

    return config;
}

// 対象のボードを特定
function determineTargetBoard(config) {
    const boardManager = BoardManager.getInstance();
    let selectedBoardId = document.getElementById('boardSelector').value;
    if(selectedBoardId==='current_board'){
        const currentBoard = BoardManager.getInstance().getCurrentBoard();
        selectedBoardId = currentBoard.id;
    }
    const targetBoard = boardManager.getBoard(selectedBoardId);

    if (!targetBoard) {
        console.log('determineTargetBoard');
        console.log(selectedBoardId);
        console.error('No board selected');
        return null;
    }
    return targetBoard;
}

// 最終的なサイズを決定
function determineFinalSize(config, img, targetBoard) {
    let finalSize = {};

    if (config.boardSelectorValue.includes('grid')) {
        let rows, cols;

        //gridかつoriginalは、入力自体がドット絵である場合
        if (config.sizeOption === 'original') {
            rows = img.height;
            cols = img.width;
        } else if (config.sizeOption === 'board') {
            //GridBoardを参照する
            if (config.target === 'layer') {
                rows = targetBoard.rowCount;
                cols = targetBoard.colCount;
            //PrimitivePaletteを参照する
            } else if (config.target === 'palette') {
                const primitivePaletteManager = PrimitivePaletteManager.getInstance();
                const currentPalette = primitivePaletteManager.getCurrentPalette();
                if (currentPalette) {
                    rows = currentPalette.rowCount;
                    cols = currentPalette.colCount;
                } else {
                    rows = 16;
                    cols = 16;
                }
            }
        //DOMから入力
        } else if (config.sizeOption === 'input') {
            rows = config.inputRows;
            cols = config.inputCols;
        }

        if (config.maintainAspectRatio) {
            const imageAspectRatio = img.width / img.height;
            const targetAspectRatio = cols / rows;
            if (imageAspectRatio > targetAspectRatio) {
                rows = Math.round(cols / imageAspectRatio);
            } else {
                cols = Math.round(rows * imageAspectRatio);
            }
        }

        finalSize.rows = rows;
        finalSize.cols = cols;
    } else if (config.boardSelectorValue.includes('raster')) {
        let width, height;

        if (config.sizeOption === 'original') {
            width = img.width;
            height = img.height;
        } else if (config.sizeOption === 'board') {
            if (config.target === 'layer') {
                width = targetBoard.width;
                height = targetBoard.height;
            }
        } else if (config.sizeOption === 'input') {
            width = config.inputWidth;
            height = config.inputHeight;
        }

        if (config.maintainAspectRatio) {

            console.log(config.maintainAspectRatio);
            console.log(width);
            console.log(height);

            const imageAspectRatio = img.width / img.height;
            const targetAspectRatio = width / height;
            if (imageAspectRatio > targetAspectRatio) {
                height = Math.round(width / imageAspectRatio);
            } else {
                width = Math.round(height * imageAspectRatio);
            }

            console.log(width);
            console.log(height);
        }

        finalSize.width = width;
        finalSize.height = height;
    } else {
        console.error('Unsupported board type for size determination');
        console.error(config.boardSelectorValue);
        return null;
    }

    return finalSize;
}

function isRasterLayer(config){
    if (config.target === 'layer' && config.boardSelectorValue.toLowerCase().includes('raster')){            
        return true;
    }
}

function isGridLayer(config){
    if (config.target === 'layer' && config.boardSelectorValue.toLowerCase().includes('grid')){            
        return true;
    }
}

// 必要に応じてボードをリサイズ
function resizeBoardIfNeeded(config, targetBoard, finalSize) {
    if (config.sizeOption === 'original'){        
        if (isRasterLayer(config)){            
            targetBoard.resize(finalSize.width, finalSize.height, targetBoard.rowCount, targetBoard.colCount);            
        }
    }
    else if (config.sizeOption === 'input') {
        if (isGridLayer(config)) {            
            targetBoard.resize(targetBoard.width, targetBoard.height, finalSize.rows, finalSize.cols);
        } else if (isRasterLayer(config)) {
            targetBoard.resize(finalSize.width, finalSize.height, targetBoard.rowCount, targetBoard.colCount);
        } else if (config.target === 'palette') {
            const primitivePaletteManager = PrimitivePaletteManager.getInstance();
            const currentPalette = primitivePaletteManager.getCurrentPalette();
            if (currentPalette) {
                if (config.boardSelectorValue.includes('grid')) {
                    currentPalette.resizeGridCount(finalSize.rows, finalSize.cols);
                }
            }
        }
    }
}

// キャンバスを準備し、画像を描画
function prepareCanvasAndDrawImage(img, finalSize, config) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    let destWidth, destHeight;
    if (config.boardSelectorValue.includes('grid')) {
        destWidth = finalSize.cols;
        destHeight = finalSize.rows;
    } else if (config.boardSelectorValue.includes('raster')) {
        destWidth = finalSize.width;
        destHeight = finalSize.height;
    } else {
        console.error('Unsupported board type for drawing');
        return null;
    }

    canvas.width = destWidth;
    canvas.height = destHeight;

    let drawWidth = destWidth;
    let drawHeight = destHeight;
    let offsetX = 0;
    let offsetY = 0;

    // if (config.maintainAspectRatio) {

    //     const imageAspectRatio = img.width / img.height;
    //     const canvasAspectRatio = destWidth / destHeight;

    //     if (imageAspectRatio > canvasAspectRatio) {
    //         drawHeight = destWidth / imageAspectRatio;
    //         offsetY = (destHeight - drawHeight) / 2;
    //     } else {
    //         drawWidth = destHeight * imageAspectRatio;
    //         offsetX = (destWidth - drawWidth) / 2;
    //     }

    //     console.log('config.maintainAspectRatio');
    //     console.log(drawWidth);
    //     console.log(drawHeight);
    // }

    console.log('config.maintainAspectRatio');
    console.log(drawWidth);
    console.log(drawHeight);    

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    return { canvas, ctx };
}

// キャンバスから色データを抽出(単純)
function extractColorsFromCanvas(canvas, ctx) {
    const destWidth = canvas.width;
    const destHeight = canvas.height;

    const imageData = ctx.getImageData(0, 0, destWidth, destHeight);
    const colors = [];

    for (let y = 0; y < destHeight; y++) {
        for (let x = 0; x < destWidth; x++) {
            const i = (y * destWidth + x) * 4;
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];
            const a = imageData.data[i + 3];
            const color = new Color(r, g, b, a);
            colors.push(color);
        }
    }
    return colors;
}

// 色データをターゲットに適用
function applyColorsToTarget(config, colors, targetBoard, finalSize) {
    const primitivePaletteManager = PrimitivePaletteManager.getInstance();
    const destWidth = finalSize.cols || finalSize.width;
    const destHeight = finalSize.rows || finalSize.height;

    if (config.target === 'layer') {
        if (config.boardSelectorValue.includes('grid')) {
            // グリッドの場合の処理（変更なし）
            if (config.mode === 'Current') {
                colors.forEach((color, index) => {
                    const row = Math.floor(index / destWidth);
                    const col = index % destWidth;
                    targetBoard.setColorAtIndex(row, col, color);
                });
            } else if (config.mode === 'new') {
                const { newLayer, newLayerId } = targetBoard.addLayer();
                colors.forEach((color, index) => {
                    const row = Math.floor(index / destWidth);
                    const col = index % destWidth;
                    if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
                        newLayer.cells[row][col] = color;
                    }
                });
            }
            targetBoard.draw();
        }
        // } else if (config.boardSelectorValue.includes('raster')) {
        //     // ラスタの場合の処理（修正）
        //     if (config.mode === 'Current') {
        //         // 現在のレイヤーに直接画像を描画
        //         const layerContext = targetBoard.getCurrentLayer().getContext();
        //         if (layerContext) {
        //             layerContext.clearRect(0, 0, targetBoard.width, targetBoard.height);
        //             layerContext.drawImage(img, 0, 0, img.width, img.height, 0, 0, targetBoard.width, targetBoard.height);
        //         }
        //     } else if (config.mode === 'new') {
        //         // 新しいレイヤーを追加して画像を描画
        //         const { newLayer, newLayerId } = targetBoard.addLayer();
        //         const layerContext = newLayer.getContext();
        //         if (layerContext) {
        //             layerContext.drawImage(img, 0, 0, img.width, img.height, 0, 0, targetBoard.width, targetBoard.height);
        //         }
        //     }
        //     targetBoard.draw();
        // }
    } else if (config.target === 'palette') {
        // パレットの場合の処理（変更なし）
        if (config.mode === 'Current') {
            const currentPalette = primitivePaletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.setColors(colors);
            }
        } else if (config.mode === 'new') {
            primitivePaletteManager.addPalette(destHeight, destWidth, 200, 200, '新しいパレット', colors);
        }
        primitivePaletteManager.updatePaletteDisplay();
    }
}

function applyCanvasToTarget(config, targetBoard, finalSize, canvas){
    // ラスタの場合の処理（修正）
    if (config.mode === 'Current') {
        // 現在のレイヤーに直接画像を描画
        const layerContext = targetBoard.getCurrentLayer().getContext();
        if (layerContext) {
            layerContext.clearRect(0, 0, targetBoard.width, targetBoard.height);
            layerContext.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, finalSize.width, finalSize.height);
        }
    } else if (config.mode === 'new') {
        // 新しいレイヤーを追加して画像を描画
        const { newLayer, newLayerId } = targetBoard.addLayer();
        const layerContext = newLayer.getContext();
        if (layerContext) {
            layerContext.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, finalSize.width, finalSize.height);
        }
    }
    targetBoard.draw();    
}

// 全体のプロセスをまとめた関数
export function processInstant(sourceImg) {
    const config = parseDOMInputs();

    // 対象のボードを特定
    const targetBoard = determineTargetBoard(config);
    if (!targetBoard) {
        return;
    }
    // 最終的なサイズを決定
    const finalSize = determineFinalSize(config, sourceImg, targetBoard);
    if (!finalSize) {
        return;
    }

    // 必要に応じてボードをリサイズ
    resizeBoardIfNeeded(config, targetBoard, finalSize);
    // キャンバスを準備し、画像を描画
    const { canvas, ctx } = prepareCanvasAndDrawImage(sourceImg, finalSize, config);

    // グリッドやパレットの場合のみ、作成したキャンバスから色を抽出
    // ラスターならそのまま作成したキャンバスをターゲットに描き込む
    let colors = [];
    if (config.boardSelectorValue.includes('grid') || config.target === 'palette') {
        //単純抽出
        colors = extractColorsFromCanvas(canvas, ctx);
        applyColorsToTarget(config, colors, targetBoard, finalSize);
    } else if(config.boardSelectorValue.includes('raster')){
        applyCanvasToTarget(config, targetBoard, finalSize, canvas);
    }
    

    //applyColorsToTarget(config, colors, targetBoard, finalSize, img);
}

// 色データをターゲットに適用
// function applyColorsToTarget(config, colors, targetBoard, finalSize) {
//     const primitivePaletteManager = PrimitivePaletteManager.getInstance();
//     const destWidth = finalSize.cols || finalSize.width;
//     const destHeight = finalSize.rows || finalSize.height;

//     if (config.target === 'layer') {
//         if (config.mode === 'Current') {
//             if (config.boardSelectorValue.includes('grid')) {
//                 colors.forEach((color, index) => {
//                     const row = Math.floor(index / destWidth);
//                     const col = index % destWidth;
//                     targetBoard.setColorAtIndex(row, col, color);
//                 });
//             } else if (config.boardSelectorValue.includes('raster')) {
//                 colors.forEach((color, index) => {
//                     const y = Math.floor(index / destWidth);
//                     const x = index % destWidth;
//                     targetBoard.setPixelAt(y, x, color);
//                 });
//             }
//         } else if (config.mode === 'new') {
//             const { newLayer } = targetBoard.addLayer();
//             if (config.boardSelectorValue.includes('grid')) {
//                 colors.forEach((color, index) => {
//                     const row = Math.floor(index / destWidth);
//                     const col = index % destWidth;
//                     if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
//                         newLayer.cells[row][col] = color;
//                     }
//                 });
//             } else if (config.boardSelectorValue.includes('raster')) {
//                 colors.forEach((color, index) => {
//                     const y = Math.floor(index / destWidth);
//                     const x = index % destWidth;
//                     targetBoard.setPixelAt(y, x, color);
//                 });
//             }
//         }
//         targetBoard.draw();
//     } else if (config.target === 'palette') {
//         if (config.mode === 'Current') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.setColors(colors);
//             }
//         } else if (config.mode === 'new') {
//             primitivePaletteManager.addPalette(destHeight, destWidth, 200, 200, '新しいパレット', colors);
//         }
//         primitivePaletteManager.updatePaletteDisplay();
//     }
// }

// 全体のプロセスをまとめた関数
// export function processInstant(img) {
//     const config = parseDOMInputs();

//     // 対象のボードを特定
//     const targetBoard = determineTargetBoard(config);
//     if (!targetBoard) {
//         return;
//     }
//     // 最終的なサイズを決定
//     const finalSize = determineFinalSize(config, img, targetBoard);
//     if (!finalSize) {
//         return;
//     }

//     // 必要に応じてボードをリサイズ
//     resizeBoardIfNeeded(config, targetBoard, finalSize);
//     // キャンバスを準備し、画像を描画
//     const { canvas, ctx } = prepareCanvasAndDrawImage(img, finalSize, config);
//     // キャンバスから色データを抽出
//     const colors = extractColorsFromCanvas(canvas, ctx);
//     // 色データをターゲットに適用
//     applyColorsToTarget(config, colors, targetBoard, finalSize);
// }

//#endregion config ver


//#region 即時貼付プロセス型ハンドラ

// export function handleInstantPastedImage(e) {    
//     const items = e.clipboardData.items;
//     for (let i = 0; i < items.length; i++) {
//         if (items[i].type.indexOf('image') !== -1) {
//             const blob = items[i].getAsFile();
//             const reader = new FileReader();
//             reader.onload = function(event) {
//                 const img = new Image();
//                 img.onload = function() {
//                     //thisはonload発行するimg
//                     processInstant(this);
//                 };
//                 img.src = event.target.result;
//             };
//             reader.readAsDataURL(blob);
//         }
//     }
// }

// export function getTargetSize(selectedGrid) {
//     const primitivePaletteManager = PrimitivePaletteManager.getInstance();
//     const useExistingSize = document.getElementById('useExistingSize').checked;
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');
    
//     if (useExistingSize) {
//         if (target === 'layer') {
//             return {
//                 rows: selectedGrid.rowCount,
//                 cols: selectedGrid.colCount
//             };
//         } else if (target === 'palette') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 return {                         
//                     rows: currentPalette ? currentPalette.colCount : 16,
//                     cols: currentPalette ? currentPalette.rowCount : 16                      
//                 };
//             }
//         }
//     }
    
//     return {
//         rows: parseInt(document.getElementById('inputGridRows').value),
//         cols: parseInt(document.getElementById('inputGridCols').value)
//     };
// }

// export function processInstant(img) {
//     const primitivePaletteManager = PrimitivePaletteManager.getInstance();
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');

//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');

//     // グリッドセレクターから選択されたグリッドを取得
//     const boardManager = BoardManager.getInstance();
//     const selectedGridId = document.getElementById('boardSelector').value;
//     const selectedGrid = boardManager.getBoard(selectedGridId);

//     //セレクタがパレット選んでてもGridの選択は外れてないという考えか
//     if (!selectedGrid) {
//         console.error('No grid selected');
//         return;
//     }

//     //#region グリッドのリサイズ

//     let { rows: destGridHeight, cols: destGridWidth } = getTargetSize(selectedGrid);

//     const useExistingSize = document.getElementById('useExistingSize').checked;
//     if (!useExistingSize) {
//         if (target === 'layer') {
//             selectedGrid.resize(destGridHeight, destGridWidth, selectedGrid.width, selectedGrid.height);
//         } else if (target === 'palette') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.resizeGridCount(destGridHeight, destGridWidth);
//             }
//         }
//     }
        
//     //#endregion グリッドのリサイズ
        
//     //#region キャンバスのリサイズ

//     const imageAspectRatio = img.width / img.height;
//     const targetGridAspectRatio = destGridWidth / destGridHeight;

//     let srcWidth, srcHeight;

//     if (imageAspectRatio > targetGridAspectRatio) {
//         srcWidth = img.width;
//         srcHeight = (srcWidth / destGridWidth) * destGridHeight;
//     } else {
//         srcHeight = img.height;
//         srcWidth = (srcHeight / destGridHeight) * destGridWidth;
//     }

//     canvas.width = destGridWidth;
//     canvas.height = destGridHeight;

//     ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destGridWidth, destGridHeight);
    
//     //#endregion キャンバスのリサイズ
    
//     //#region 色データの適用
    
//     const imageData = ctx.getImageData(0, 0, destGridWidth, destGridHeight);
//     const colors = [];

//     for (let y = 0; y < destGridHeight; y++) {
//         for (let x = 0; x < destGridWidth; x++) {
//             const i = (y * destGridWidth + x) * 4;
//             const r = imageData.data[i];
//             const g = imageData.data[i + 1];
//             const b = imageData.data[i + 2];
//             const color = new Color(r, g, b);
//             colors.push(color);

//             if (target === 'layer' && mode === 'Current') {
//                 selectedGrid.setColorAtIndex(y, x, color);
//             }
//         }
//     }

//     if (target === 'layer') {
//         if (mode === 'new') {
//             const {newLayer, newLayerId} = selectedGrid.addLayer();            
//             colors.forEach((color, i) => {
//                 const row = Math.floor(i / destGridWidth);
//                 const col = i % destGridWidth;
//                 if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
//                     newLayer.cells[row][col] = color;
//                 }                             
//             });
//         }
//         selectedGrid.draw();
//     } else if (target === 'palette') {
//         if (mode === 'Current') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.setColors(colors);
//             }
//         } else if (mode === 'new') {
//             primitivePaletteManager.addPalette(destGridHeight, destGridWidth, 200, 200, '新しいパレット', colors);
//         }
//         primitivePaletteManager.updatePaletteDisplay();
//     }

//     //#endregion 色データの適用
// }

// export function determineFinalSize(img, selectedGrid, boardSelectorValue) {
//     const maintainAspectRatio = document.getElementById('maintainInputAspectRatio').checked;
//     const sizeOption = document.querySelector('input[name="inputSizeOption"]:checked').value;
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');

//     let finalSize = {};

//     if (boardSelectorValue.includes('grid')) {
//         // Gridバージョン
//         let rows, cols;

//         if (sizeOption === 'original') {
//             // 入力画像のサイズを使用
//             rows = img.height;
//             cols = img.width;
//         } else if (sizeOption === 'board') {
//             // 出力先ボードのサイズを使用
//             if (target === 'layer') {
//                 rows = selectedGrid.rowCount;
//                 cols = selectedGrid.colCount;
//             } else if (target === 'palette') {
//                 const primitivePaletteManager = PrimitivePaletteManager.getInstance();
//                 const currentPalette = primitivePaletteManager.getCurrentPalette();
//                 if (currentPalette) {
//                     rows = currentPalette.rowCount;
//                     cols = currentPalette.colCount;
//                 } else {
//                     // デフォルトサイズ
//                     rows = 16;
//                     cols = 16;
//                 }
//             }
//         } else if (sizeOption === 'input') {
//             // ユーザーが入力したサイズを使用
//             rows = parseInt(document.getElementById('inputGridRows').value);
//             cols = parseInt(document.getElementById('inputGridCols').value);
//         }

//         if (maintainAspectRatio) {
//             // アスペクト比を維持してサイズを調整
//             const imageAspectRatio = img.width / img.height;
//             const targetAspectRatio = cols / rows;
//             if (imageAspectRatio > targetAspectRatio) {
//                 // 列数に基づいて行数を調整
//                 rows = Math.round(cols / imageAspectRatio);
//             } else {
//                 // 行数に基づいて列数を調整
//                 cols = Math.round(rows * imageAspectRatio);
//             }
//         }

//         finalSize = { rows, cols };

//     } else if (boardSelectorValue.includes('raster')) {
//         // Imageバージョン
//         let width, height;

//         if (sizeOption === 'original') {
//             // 入力画像のサイズを使用
//             width = img.width;
//             height = img.height;
//         } else if (sizeOption === 'board') {
//             // 出力先ボードのサイズを使用
//             if (target === 'layer') {
//                 width = selectedGrid.width;
//                 height = selectedGrid.height;
//             }
//         } else if (sizeOption === 'input') {
//             // ユーザーが入力したサイズを使用
//             width = parseInt(document.getElementById('inputImageWidth').value);
//             height = parseInt(document.getElementById('inputImageHeight').value);
//         }

//         if (maintainAspectRatio) {
//             // アスペクト比を維持してサイズを調整
//             const imageAspectRatio = img.width / img.height;
//             const targetAspectRatio = width / height;
//             if (imageAspectRatio > targetAspectRatio) {
//                 // 幅に基づいて高さを調整
//                 height = Math.round(width / imageAspectRatio);
//             } else {
//                 // 高さに基づいて幅を調整
//                 width = Math.round(height * imageAspectRatio);
//             }
//         }

//         finalSize = { width, height };

//     } else {
//         console.error('Unsupported board type for size determination');
//         return null;
//     }

//     return finalSize;
// }

// export function processInstant(img) {
//     const primitivePaletteManager = PrimitivePaletteManager.getInstance();
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');

//     const boardSelectorValue = document.getElementById('boardSelector').value.toLowerCase();

//     const boardManager = BoardManager.getInstance();
//     const selectedGridId = document.getElementById('boardSelector').value;
//     const selectedGrid = boardManager.getBoard(selectedGridId);

//     if (!selectedGrid) {
//         console.error('No grid selected');
//         return;
//     }

//     const finalSize = determineFinalSize(img, selectedGrid, boardSelectorValue);
//     if (!finalSize) {
//         return;
//     }

//     let destWidth, destHeight;
//     if (boardSelectorValue.includes('grid')) {
//         destWidth = finalSize.cols;
//         destHeight = finalSize.rows;
//     } else if (boardSelectorValue.includes('raster')) {
//         destWidth = finalSize.width;
//         destHeight = finalSize.height;
//     } else {
//         console.error('Unsupported board type for drawing');
//         return;
//     }

//     // グリッドまたはボードのリサイズ
//     const sizeOption = document.querySelector('input[name="inputSizeOption"]:checked').value;
//     if (sizeOption === 'input') {
//         if (target === 'layer') {
//             if (boardSelectorValue.includes('grid')) {
//                 selectedGrid.resize(destHeight, destWidth, selectedGrid.width, selectedGrid.height);
//             } else if (boardSelectorValue.includes('raster')) {
//                 selectedGrid.resize(selectedGrid.rowCount, selectedGrid.colCount, destWidth, destHeight);
//             }
//         } else if (target === 'palette') {
//             // パレットのリサイズ処理
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 if (boardSelectorValue.includes('grid')) {
//                     currentPalette.resizeGridCount(destHeight, destWidth);
//                 }
//             }
//         }
//     }

//     // キャンバスの準備
//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');
//     canvas.width = destWidth;
//     canvas.height = destHeight;

//     // アスペクト比を考慮して画像を描画
//     const maintainAspectRatio = document.getElementById('maintainInputAspectRatio').checked;
//     let drawWidth = destWidth;
//     let drawHeight = destHeight;
//     let offsetX = 0;
//     let offsetY = 0;

//     if (maintainAspectRatio) {
//         const imageAspectRatio = img.width / img.height;
//         const canvasAspectRatio = destWidth / destHeight;

//         if (imageAspectRatio > canvasAspectRatio) {
//             // 画像がキャンバスより横長
//             drawHeight = destWidth / imageAspectRatio;
//             offsetY = (destHeight - drawHeight) / 2;
//         } else {
//             // 画像がキャンバスより縦長
//             drawWidth = destHeight * imageAspectRatio;
//             offsetX = (destWidth - drawWidth) / 2;
//         }
//     }

//     ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

//     // 画像データの取得
//     const imageData = ctx.getImageData(0, 0, destWidth, destHeight);
//     const colors = [];

//     for (let y = 0; y < destHeight; y++) {
//         for (let x = 0; x < destWidth; x++) {
//             const i = (y * destWidth + x) * 4;
//             const r = imageData.data[i];
//             const g = imageData.data[i + 1];
//             const b = imageData.data[i + 2];
//             const a = imageData.data[i + 3];
//             const color = new Color(r, g, b, a);
//             colors.push(color);

//             if (target === 'layer' && mode === 'Current') {
//                 if (boardSelectorValue.includes('grid')) {
//                     selectedGrid.setColorAtIndex(y, x, color);
//                 } else if (boardSelectorValue.includes('raster')) {
//                     selectedGrid.setPixelAt(y, x, color);
//                 }
//             }
//         }
//     }

//     // ターゲットへのカラー適用
//     if (target === 'layer') {
//         if (mode === 'new') {
//             const { newLayer } = selectedGrid.addLayer();
//             colors.forEach((color, i) => {
//                 const row = Math.floor(i / destWidth);
//                 const col = i % destWidth;
//                 if (boardSelectorValue.includes('grid')) {
//                     if (row < newLayer.cells.length && col < newLayer.cells[row].length) {
//                         newLayer.cells[row][col] = color;
//                     }
//                 } else if (boardSelectorValue.includes('raster')) {
//                     selectedGrid.setPixelAt(row, col, color);
//                 }
//             });
//         }
//         selectedGrid.draw();
//     } else if (target === 'palette') {
//         if (mode === 'Current') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.setColors(colors);
//             }
//         } else if (mode === 'new') {
//             primitivePaletteManager.addPalette(destHeight, destWidth, 200, 200, '新しいパレット', colors);
//         }
//         primitivePaletteManager.updatePaletteDisplay();
//     }
// }

//#endregion 即時貼付型ハンドラ

//#region 画像保持プロセス型ハンドラ



export function handleHeldImage(file) {
    const ioManager = IOManager.getInstance();
    const reader = new FileReader();
    reader.onload = function(e) {
        ioManager.heldImage = new Image();
        ioManager.heldImage.onload = function() {
            displayThumbnail(this);
        };
        ioManager.heldImage.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// サムネイルを表示する関数
export function displayThumbnail(img) {
    const thumbnail = document.getElementById('imageThumbnail');
    thumbnail.src = img.src;
    thumbnail.style.display = 'block';
}

//#endregion 画像保持型ハンドラ

//#endregion I/O




// export function handleHeldingImageProcess() {
//     const ioManager = IOManager.getInstance();
//     if (ioManager.heldImage) {
//         const config = parseDOMInputs();
//         processHeldImage(ioManager.heldImage, config);
//     } else {
//         alert('Please select or paste an image first.');
//     }
// }

export function handleHeldingImageProcess() {
    const ioManager = IOManager.getInstance();
    if (ioManager.heldImage) {
        const config = parseDOMInputs();
        //processInputImage(ioManager.heldImage, config);
        ImageProcessor.processImage(ioManager.heldImage, config);
    } else {
        alert('まず画像を選択または貼り付けてください。');
    }
}

// processInputImage 関数を修正して config を使用
function processInputImage(img, config) {
    try {
        ImageProcessor.processImage(img, config);
    } catch (error) {
        console.error("画像処理中にエラーが発生しました:", error);
        alert(`画像処理中にエラーが発生しました: ${error.message}`);
    }
}







export function getMethodParams(method) {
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

// function getMethodParams(method) {
//     let params = {};
//     switch (method) {
//         case 'simple':
//             break;
//         case 'average':
//             params.blockWidth = parseInt(document.getElementById('blockWidth').value);
//             params.blockHeight = parseInt(document.getElementById('blockHeight').value);
//             break;
//         case 'dithering':
//             const ditheringReference = document.getElementById('ditheringReferenceSelect').value;
//             params.palette = ExtractFunctions.getDitheringPaletteColors(ditheringReference);
//             break;
//         case 'frequency':
//             params.limit = parseInt(document.getElementById('colorCount').value);
//             break;
//         case 'skip':
//             params.limit = parseInt(document.getElementById('skipFactor').value);
//             break;
//         case 'kmeans':
//             params.k = parseInt(document.getElementById('kValue').value);
//             break;
//     }
//     return params;
// }

// function processHeldImage(img, config) {
//     // Determine target board
//     const targetBoard = determineTargetBoard(config);
//     if (!targetBoard) {
//         return;
//     }

//     // Determine final size
//     const finalSize = determineFinalSize(config, img, targetBoard);
//     if (!finalSize) {
//         return;
//     }

//     // Resize board if needed
//     resizeBoardIfNeeded(config, targetBoard, finalSize);

//     // Prepare canvas and draw image
//     const { canvas, ctx } = prepareCanvasAndDrawImage(img, finalSize, config);

//     // Process the image based on the target type
//     if (config.boardSelectorValue.includes('grid') || config.target === 'palette') {
//         const colors = extractColorsFromCanvas(canvas, ctx);
//         applyColorsToTarget(config, colors, targetBoard, finalSize);
//     } else if (config.boardSelectorValue.includes('raster')) {
//         applyCanvasToTarget(config, targetBoard, finalSize, canvas);
//     }
// }

// export function getTargetDimensions(target, mode) {
//     const useExistingSize = document.getElementById('useExistingSize').checked;

//     if (useExistingSize) {
//         if (target === 'layer') {
//             const boardManager = BoardManager.getInstance();
//             const selectedGrid = boardManager.getCurrentBoard();
//             return { width: selectedGrid.colCount, height: selectedGrid.rowCount };
//         } else if (target === 'palette') {
//             const currentPalette = PrimitivePaletteManager.getInstance().getCurrentPalette();
//             if (currentPalette) {
//                 return {
//                     width: currentPalette.colCount,
//                     height: currentPalette.rowCount
//                 };
//             }
//         }
//     }

//     // If not using existing size or if there's no current palette
//     return {
//         width: parseInt(document.getElementById("inputGridCols").value),
//         height: parseInt(document.getElementById("inputGridRows").value)
//     };
// }

// export function processInputImageForGridAndPalette(img, method, params) {
//     const targetOption = document.getElementById('inputTargetSelect').value;
//     const [target, mode] = targetOption.split('_');
    
//     const dimensions = getTargetDimensions(target, mode);
    
//     const targetInfo = { target, mode, dimensions };
    
//     try {
//         ImageProcessor.processImage(img, method, params, targetInfo);
//     } catch (error) {
//         console.error("Error processing image:", error);
//         alert(`An error occurred while processing the image: ${error.message}`);
//     }
// }

//現状、グリッド側のリサイズ工程は無い
// export class ImageProcessor {
//     static processImage(img, method, params, targetInfo) {
//         const { target, mode, dimensions } = this.organizeTargetInfo(targetInfo);
//         const imageData = this.prepareImageData(img, params.preResize, dimensions);
//         const colors = this.extractColors(imageData, method, params);
//         this.applyToTarget(target, mode, colors, imageData.width, imageData.height);
//     }

//     static organizeTargetInfo(targetInfo) {
//         return {
//             target: targetInfo.target,
//             mode: targetInfo.mode,
//             dimensions: targetInfo.dimensions
//         };
//     }

//     static prepareImageData(img, shouldResize, dimensions) {
//         if (shouldResize) {
//             return this.resizeImage(img, dimensions.width, dimensions.height);
//         } else {
//             return this.getImageData(img);
//         }
//     }

//     static getImageData(img) {
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
//         canvas.width = img.width;
//         canvas.height = img.height;
//         ctx.drawImage(img, 0, 0, img.width, img.height);
//         return ctx.getImageData(0, 0, img.width, img.height);
//     }

//     static resizeImage(img, targetWidth, targetHeight) {
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
//         const aspectRatio = img.width / img.height;
//         const targetAspectRatio = targetWidth / targetHeight;

//         let srcWidth, srcHeight, destWidth, destHeight;

//         if (aspectRatio > targetAspectRatio) {
//             destWidth = targetWidth;
//             destHeight = Math.min(targetHeight, Math.floor(destWidth / aspectRatio));
//         } else {
//             destHeight = targetHeight;
//             destWidth = Math.min(targetWidth, Math.floor(destHeight * aspectRatio));
//         }

//         srcWidth = img.width;
//         srcHeight = (srcWidth / destWidth) * destHeight;

//         canvas.width = destWidth;
//         canvas.height = destHeight;

//         ctx.drawImage(img, 0, 0, srcWidth, srcHeight, 0, 0, destWidth, destHeight);

//         return ctx.getImageData(0, 0, destWidth, destHeight);
//     }

//     static extractColors(imageData, method, params) {
//         switch (method) {
//             case 'simple':
//                 return ExtractFunctions.extractColorsSimple(imageData);
//             case 'average':
//                 return ExtractFunctions.extractColorsAverage(imageData, params.blockWidth, params.blockHeight);
//             case 'dithering':
//                 return ExtractFunctions.extractColorsWithDithering(imageData, params.palette);
//             case 'frequency':
//                 return ExtractFunctions.extractColorsFrequency(imageData, params.limit);
//             case 'skip':
//                 return ExtractFunctions.extractColorsSkip(imageData, params.limit);
//             case 'kmeans':
//                 return ExtractFunctions.extractColorsKmeans(imageData, params.k);
//             default:
//                 throw new Error('Unknown extraction method');
//         }
//     }

//     static applyToTarget(target, mode, colors, width, height) {
//         if (target === 'layer') {
//             this.applyToGrid(mode, colors, width, height);
//         } else if (target === 'palette') {
//             this.applyToPalette(mode, colors, width, height);
//         } else {
//             throw new Error("Invalid target option");
//         }
//     }

//     static applyToGrid(mode, colors, width, height) {
//         const boardManager = BoardManager.getInstance();
//         const selectedGrid = boardManager.getCurrentBoard();

//         if (mode === 'Current') {
//             selectedGrid.applyColorsFromImg(colors, width, height);
//         } else if (mode === 'new') {
//             const newLayerId = selectedGrid.addLayer("Image Layer");
//             selectedGrid.applyColorsFromImg(colors, width, height, newLayerId);
//         } else {
//             throw new Error("Invalid layer mode");
//         }
//         selectedGrid.draw();
//     }

//     static applyToPalette(mode, colors, width, height) {
//         const primitivePaletteManager = PrimitivePaletteManager.getInstance();
        
//         if (mode === 'Current') {
//             const currentPalette = primitivePaletteManager.getCurrentPalette();
//             if (currentPalette) {
//                 currentPalette.applyColorsFromImg(colors, width, height);
//             } else {
//                 throw new Error("No current palette available");
//             }
//         } else if (mode === 'new') {
//             const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
//             const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
//             const newPalette = new PrimitivePalette(paletteRowsValue, paletteColsValue, 200, 200);
//             newPalette.applyColorsFromImg(colors, width, height);
//             primitivePaletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
//         } else {
//             throw new Error("Invalid palette mode");
//         }
//         primitivePaletteManager.updatePaletteDisplay();
//     }

//     // 各抽出メソッドの実装（extractColorsSimple, extractColorsAverage, etc.）
//     // これらのメソッドは既存のコードをそのまま使用できます
// }


export class ImageProcessor {
    static processImage(img, config) {
        const { method, methodParams } = config;
        const dimensions = this.determineDimensions(config, img);

        const imageData = this.prepareImageData(img, methodParams.preResize, dimensions, config);
        const colors = this.extractColors(imageData, method, methodParams);
        this.applyToTarget(config, colors, dimensions.width, dimensions.height);
    }

    static determineDimensions(config, img) {
        if (config.sizeOption === 'input') {
            if (config.boardSelectorValue.includes('grid')) {
                return { width: config.inputCols, height: config.inputRows };
            } else if (config.boardSelectorValue.includes('raster')) {
                return { width: config.inputWidth, height: config.inputHeight };
            }
        } else if (config.sizeOption === 'board') {
            if (config.boardSelectorValue.includes('grid')) {
                const boardManager = BoardManager.getInstance();
                const selectedGrid = boardManager.getCurrentBoard();
                return { width: selectedGrid.colCount, height: selectedGrid.rowCount };
            } else if (config.boardSelectorValue.includes('raster')) {
                const rasterBoard = RasterBoardManager.getInstance().getBoard(config.boardSelectorValue);
                return { width: rasterBoard.width, height: rasterBoard.height };
            }
        } else if (config.sizeOption === 'image') {
            return { width: img.width, height: img.height };
        } else {
            throw new Error("無効なサイズオプションです");
        }
    }

    static prepareImageData(img, shouldResize, dimensions, config) {
        if (shouldResize) {
            return this.resizeImage(img, dimensions.width, dimensions.height, config);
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

    static resizeImage(img, targetWidth, targetHeight, config) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        let destWidth = targetWidth;
        let destHeight = targetHeight;

        if (config.maintainAspectRatio) {
            const aspectRatio = img.width / img.height;
            const targetAspectRatio = targetWidth / targetHeight;

            if (aspectRatio > targetAspectRatio) {
                destHeight = Math.floor(targetWidth / aspectRatio);
            } else {
                destWidth = Math.floor(targetHeight * aspectRatio);
            }
        }

        canvas.width = destWidth;
        canvas.height = destHeight;

        ctx.drawImage(img, 0, 0, destWidth, destHeight);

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
                throw new Error('未知の抽出方法です');
        }
    }

    static applyToTarget(config, colors, width, height) {
        if (config.target === 'layer') {
            this.applyToGrid(config, colors, width, height);
        } else if (config.target === 'palette') {
            this.applyToPalette(config, colors, width, height);
        } else {
            throw new Error("無効なターゲットオプションです");
        }
    }

    static applyToGrid(config, colors, width, height) {
        const boardManager = BoardManager.getInstance();
        const selectedGrid = boardManager.getCurrentBoard();

        if (config.mode === 'current') {
            selectedGrid.applyColorsFromImg(colors, width, height);
        } else if (config.mode === 'new') {
            const newLayerId = selectedGrid.addLayer("Image Layer");
            selectedGrid.applyColorsFromImg(colors, width, height, newLayerId);
        } else {
            throw new Error("無効なレイヤーモードです");
        }
        selectedGrid.draw();
    }

    static applyToPalette(config, colors, width, height) {
        const primitivePaletteManager = PrimitivePaletteManager.getInstance();

        if (config.mode === 'current') {
            const currentPalette = primitivePaletteManager.getCurrentPalette();
            if (currentPalette) {
                currentPalette.applyColorsFromImg(colors, width, height);
            } else {
                throw new Error("現在のパレットがありません");
            }
        } else if (config.mode === 'new') {
            const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
            const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
            const newPalette = new PrimitivePalette(paletteRowsValue, paletteColsValue, 200, 200);
            newPalette.applyColorsFromImg(colors, width, height);
            primitivePaletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
        } else {
            throw new Error("無効なパレットモードです");
        }
        primitivePaletteManager.updatePaletteDisplay();
    }
}



