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


    //#region Object形式

    // ヘルパー関数: レイヤーをエクスポート用データに変換
    _exportLayerData(layer) {
        return {
            name: layer.name,
            visible: layer.visible,
            cells: layer.cells.map(row => row.map(color => ({
                r: color.r,
                g: color.g,
                b: color.b,
                a: color.a
            })))
        };
    }

    // ヘルパー関数: レイヤーデータをインポート
    _importLayerData(layerData, grid) {
        const layerManager = LayerManager.getInstance();
        const { newLayer } = layerManager.layerFactory.createPixelDataLayer(
            grid,
            layerData.cells.length,
            layerData.cells[0].length,
            layerData.name
        );
        newLayer.visible = layerData.visible;
        newLayer.cells = layerData.cells.map(row => row.map(colorData => new Color(
            colorData.r,
            colorData.g,
            colorData.b,
            colorData.a
        )));
        return newLayer;
    }

    // レイヤー単位のエクスポート
    exportGridLayerAsJson(gridLayer) {
        const layerData = this._exportLayerData(gridLayer);

        // ヘッダー情報を追加
        const exportData = {
            header: {
                version: 1.0,
                date: new Date().toISOString(),
                layerType: 'GridLayer'
            },
            data: layerData
        };

        return JSON.stringify(exportData);
    }

    // レイヤー単位のインポート
    importJsonToGridLayer(gridLayer, jsonString) {
        const parsedJson = JSON.parse(jsonString);
        const data = parsedJson.data; // データ部分のみを取得

        // 既存のレイヤーにデータを適用
        gridLayer.name = data.name;
        gridLayer.visible = data.visible;
        gridLayer.cells = data.cells.map(row => row.map(colorData => new Color(
            colorData.r,
            colorData.g,
            colorData.b,
            colorData.a
        )));
    }

    // ボードのエクスポート
    exportBoardAsJson(gridBoard) {
        const layerManager = LayerManager.getInstance();
        const layers = layerManager.getLayers(gridBoard);

        // 各レイヤーをエクスポート用データに変換
        // オブジェクトのリストに
        const data = layers.map(layer => this._exportLayerData(layer));

        // ヘッダー情報を追加
        const exportData = {
            header: {
                version: 1.0,
                date: new Date().toISOString(),
                gridSize: {
                    width: gridBoard.width,
                    height: gridBoard.height
                }
            },
            data: data
        };
        return JSON.stringify(exportData);
    }

    // ボードのインポート
    importBoardFromJson(gridBoard, jsonString) {
        const parsedJson = JSON.parse(jsonString);
        const data = parsedJson.data; // データ部分のみを取得

        const layerManager = LayerManager.getInstance();
        layerManager.clearLayers(gridBoard);

        // 各レイヤーデータをインポート
        data.forEach(layerData => {
            this._importLayerData(layerData, gridBoard);
        });

        gridBoard.draw();
    }

    //#endregion Object

    //#region Hex

    // ヘルパー関数: レイヤーをHex形式のデータに変換
    _exportLayerToHexArray(layer) {
        return layer.cells.map(row => row.map(color => 
            `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`
        ));
    }

    // レイヤー単位のHexエクスポート
    exportGridLayerAsHexArray(gridLayer) {
        const hexArray = this._exportLayerToHexArray(gridLayer);

        // ヘッダー情報を追加
        const exportData = {
            header: {
                version: 1.0,
                date: new Date().toISOString(),
                layerType: 'GridLayer',
                gridSize: {
                    width: gridLayer.cells[0].length,
                    height: gridLayer.cells.length
                }
            },
            data: hexArray
        };

        return JSON.stringify(exportData);
    }

    // Hex形式のインポート（レイヤー単位）
    importHexArrayToGridLayer(gridLayer, hexArrayString) {
        const parsedJson = JSON.parse(hexArrayString);
        const hexArray = parsedJson.data; // データ部分のみを取得

        // Hex値をColorオブジェクトに変換
        gridLayer.cells = hexArray.map(row => row.map(hex => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return new Color(r, g, b, 255);
        }));
    }

    // 現在のレイヤーのHexエクスポート
    exportBoardAsHexArray(gridBoard) {
        const layerManager = LayerManager.getInstance();
        const currentLayer = layerManager.getCurrentLayer(gridBoard);

        return this.exportGridLayerAsHexArray(currentLayer);
    }

    // Hex形式のインポート（現在のレイヤーに適用）
    importBoardFromHexArray(gridBoard, hexArrayString) {
        const layerManager = LayerManager.getInstance();
        const currentLayer = layerManager.getCurrentLayer(gridBoard);

        this.importHexArrayToGridLayer(currentLayer, hexArrayString);
        gridBoard.draw();
    }

    //#endregion Hex

    //Canvas基準, scale=1はキャンバスのサイズ
    //レイヤーのcellsを新規ctxに描き込む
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

    //Canvas基準, scale=1はキャンバスのサイズ
    //レイヤーをボードのctxに描き込む
    exportBoardAsImage(gridBoard, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = gridBoard.width * scale;
        canvas.height = gridBoard.height * scale;
        const ctx = canvas.getContext('2d');

        // スケーリングを適用
        ctx.scale(scale, scale);

        const layers = gridBoard.layerManager.getLayers(gridBoard);
        layers.forEach(layer => {
            if (layer.visible) {
                // 各レイヤーのdrawメソッドを使用
                layer.draw(ctx, gridBoard);
            }
        });

        return canvas.toDataURL();
    }    


    //Grid基準, scale=1は1Pixel
    exportGridLayerAsGridPixel(gridLayer, scale = 1) {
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

    //Grid基準, scale=1は1Pixel
    exportBoardAsGridPixel(gridBoard, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = gridBoard.colCount * scale;
        canvas.height = gridBoard.rowCount * scale;
        const ctx = canvas.getContext('2d');

        const layers = gridBoard.layerManager.getLayers(gridBoard);
        layers.forEach(layer => {
            if (layer.visible) {
                for (let row = 0; row < layer.rowCount; row++) {
                    for (let col = 0; col < layer.colCount; col++) {
                        const color = layer.cells[row][col];
                        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                        ctx.fillRect(col * scale, row * scale, scale, scale);
                    }
                }
            }
        });

        return canvas.toDataURL();
    }



    // exportGridLayerAsJson(gridLayer) {
    //     const data = {
    //         name: gridLayer.name,
    //         visible: gridLayer.visible,
    //         cells: gridLayer.cells.map(row => row.map(color => ({
    //             r: color.r,
    //             g: color.g,
    //             b: color.b,
    //             a: color.a
    //         })))
    //     };
    //     return JSON.stringify(data);
    // }

    // importJsonToGridLayer(gridLayer, jsonString) {
    //     const data = JSON.parse(jsonString);
    //     gridLayer.name = data.name;
    //     gridLayer.visible = data.visible;
    //     gridLayer.cells = data.cells.map(row => row.map(colorData => new Color(
    //         colorData.r,
    //         colorData.g,
    //         colorData.b,
    //         colorData.a
    //     )));
    // }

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

    // exportAsJson(grid) {
    //     const layerManager = LayerManager.getInstance();
    //     const data = layerManager.getLayers(grid).map(layer => ({
    //         name: layer.name,
    //         visible: layer.visible,
    //         cells: layer.cells.map(row => row.map(color => ({
    //             r: color.r,
    //             g: color.g,
    //             b: color.b,
    //             a: color.a
    //         })))
    //     }));
        
    //     // ヘッダー情報を追加
    //     const exportData = {
    //         header: {
    //             version: 1.0,
    //             date: new Date().toISOString(),
    //             gridSize: {
    //                 width: grid.width,
    //                 height: grid.height
    //             }
    //         },
    //         data: data
    //     };
    //     return JSON.stringify(exportData);        
    // }
    
    // importFromJson(grid, jsonString) {
    //     const parsedJson = JSON.parse(jsonString);
    //     const data = parsedJson.data; // データ部分のみを取得
    
    //     const layerManager = LayerManager.getInstance();
    //     layerManager.clearLayers(grid);
    //     data.forEach(layerData => {
    //         const { newLayer } = layerManager.layerFactory.createPixelDataLayer(
    //             grid,
    //             layerData.cells.length,
    //             layerData.cells[0].length,
    //             layerData.name
    //         );
    //         newLayer.visible = layerData.visible;
    //         newLayer.cells = layerData.cells.map(row => row.map(colorData => new Color(
    //             colorData.r,
    //             colorData.g,
    //             colorData.b,
    //             colorData.a
    //         )));
    //     });
    //     grid.draw();
    // }

    // exportAsHexArray(grid) {
    //     const layerManager = LayerManager.getInstance();
    //     const currentLayer = layerManager.getCurrentLayer(grid);
    
    //     // 各セルの色をHex形式に変換
    //     const hexArray = currentLayer.cells.map(row => row.map(color => 
    //         `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`
    //     ));
    
    //     // ヘッダー情報を追加
    //     const exportData = {
    //         header: {
    //             version: 1.0,
    //             date: new Date().toISOString(),
    //             gridSize: {
    //                 width: grid.width,
    //                 height: grid.height
    //             }
    //         },
    //         data: hexArray
    //     };
    
    //     return JSON.stringify(exportData);
    // }
    
    // importFromHexArray(grid, hexArrayString) {
    //     const parsedJson = JSON.parse(hexArrayString);
    //     const hexArray = parsedJson.data; // データ部分のみを取得
    
    //     const colors = hexArray.flat().map(hex => {
    //         const r = parseInt(hex.slice(1, 3), 16);
    //         const g = parseInt(hex.slice(3, 5), 16);
    //         const b = parseInt(hex.slice(5, 7), 16);
    //         return new Color(r, g, b, 255);
    //     });
    
    //     const layerManager = LayerManager.getInstance();
    //     const layer = layerManager.getCurrentLayer(grid);
    
    //     // 色データをセルに適用
    //     let index = 0;
    //     for (let row = 0; row < layer.cells.length; row++) {
    //         for (let col = 0; col < layer.cells[row].length; col++) {
    //             if (index < colors.length) {
    //                 layer.cells[row][col] = colors[index];
    //                 index++;
    //             }
    //         }
    //     }
    //     grid.draw();
    // }
    
    // exportAsJson(grid) {
    //     const layerManager = LayerManager.getInstance();
    //     const data = layerManager.getLayers(grid).map(layer => ({
    //         name: layer.name,
    //         visible: layer.visible,
    //         cells: layer.cells.map(row => row.map(color => ({
    //             r: color.r,
    //             g: color.g,
    //             b: color.b,
    //             a: color.a
    //         })))
    //     }));
    //     return JSON.stringify(data);        
    // }
    // //だめ
    // importFromJson(grid, jsonString) {
    //     const data = JSON.parse(jsonString);
    //     const layerManager = LayerManager.getInstance();
    //     layerManager.clearLayers(grid);
    //     data.forEach(layerData => {
    //         const layer = layerManager.layerFactory.createPixelDataLayer(grid, layerData.cells.length, layerData.cells[0].length, layerData.name).newLayer;
    //         layer.visible = layerData.visible;
    //         layer.cells = layerData.cells.map(row => row.map(colorData => new Color(
    //             colorData.r,
    //             colorData.g,
    //             colorData.b,
    //             colorData.a
    //         )));
    //     });
    //     grid.draw();
    // }

    // exportAsHexArray(grid) {
    //     const layerManager = LayerManager.getInstance();
    //     const currentLayer = layerManager.getCurrentLayer(grid);
    //     return JSON.stringify(currentLayer.cells.flat().map(color => 
    //         `#${color.r.toString(16).padStart(2, '0')}${color.g.toString(16).padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`
    //     ));
    // }

    // importFromHexArray(grid, hexArray) {
    //     const colors = JSON.parse(hexArray).map(hex => {
    //         const r = parseInt(hex.slice(1, 3), 16);
    //         const g = parseInt(hex.slice(3, 5), 16);
    //         const b = parseInt(hex.slice(5, 7), 16);
    //         return new Color(r, g, b, 255);
    //     });

    //     const layerManager = LayerManager.getInstance();
    //     const layer = layerManager.getCurrentLayer(grid);
    //     for (let i = 0; i < colors.length && i < layer.cells.length * layer.cells[0].length; i++) {
    //         const row = Math.floor(i / layer.cells[0].length);
    //         const col = i % layer.cells[0].length;
    //         layer.cells[row][col] = colors[i];
    //     }
    //     grid.draw();
    // }


    //#region Raster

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

    //#endregion Raster

}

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

// apply targetに応じたDOMの表示制御を行う関数
export function updateInputControlsDisplay() {
        
    const applyTarget = document.getElementById('inputControlsApplyTargetSelect').value.toLowerCase();

    // ボードセレクタの表示制御 
    // ->layer
    // ->palette(primitive)
    // ->それ以外
    if (applyTarget.includes('layer')) {

        document.getElementById('inputControlsBoardSelectorContainer').style.display = 'block';        
        let boardSelecterValue = document.getElementById('inputControlsBoardSelector').value;        
        if(boardSelecterValue==="current_board"){
            const currentBoard = BoardManager.getInstance().getCurrentBoard();
            boardSelecterValue = currentBoard.id;
        }

        // ->grid
        // ->raster
        // ->それ以外

        // サイズオプションの表示制御
        if (boardSelecterValue.includes('grid') || boardSelecterValue.includes('raster')) {
            document.getElementById('inputControlsSizeOption').style.display = 'block';                     
            document.getElementById('inputControlsReferToSizeContainer').style.display = 'block';
        } else {
            // 現状想定していないboardならだいたい非表示

            document.getElementById('inputControlsSizeOption').style.display = 'none';                     

            // document.getElementById('inputControlsMaintainInputAspectRatioContainer').style.display = 'none';                     
            // document.getElementById('inputControlsIgnoreBoardResizeContainer').style.display = 'none';                     
            // document.getElementById('inputControlsReferToSizeContainer').style.display = 'none';
            // document.getElementById('inputGridSizeContainer').style.display = 'none';
            // document.getElementById('inputImageSizeContainer').style.display = 'none';                
        }

        const sizeOption = document.getElementById('inputControlsSizeOption');
        if(!sizeOption||sizeOption.style.display === 'none'){return;}

        const inputControlsReferToSizeValue = document.getElementById('inputControlsReferToSizeSelecter').value;
        if (inputControlsReferToSizeValue === 'board' || inputControlsReferToSizeValue === 'input'){
            document.getElementById('inputControlsMaintainInputAspectRatioContainer').style.display = 'block';  
            document.getElementById('inputControlsIgnoreBoardResizeContainer').style.display = 'block';  
        }else{
            document.getElementById('inputControlsMaintainInputAspectRatioContainer').style.display = 'none'; 
            document.getElementById('inputControlsIgnoreBoardResizeContainer').style.display = 'none';        
        }   

        if (inputControlsReferToSizeValue === 'input') {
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
                document.getElementById('inputControlsReferToSizeContainer').style.display = 'none';
                document.getElementById('inputGridSizeContainer').style.display = 'none';
                document.getElementById('inputImageSizeContainer').style.display = 'none';
            }                
        } else {
            // input以外の値の場合はどちらのサイズコンテナも非表示
            document.getElementById('inputGridSizeContainer').style.display = 'none';
            document.getElementById('inputImageSizeContainer').style.display = 'none';
        }//input size        
    }



    if (applyTarget.includes('palette')) {
        document.getElementById('inputControlsBoardSelectorContainer').style.display = 'none';
        document.getElementById('inputControlsSizeOption').style.display = 'none';

        // document.getElementById('inputControlsMaintainInputAspectRatioContainer').style.display = 'none';   
        // document.getElementById('inputControlsIgnoreBoardResizeContainer').style.display = 'none';                        
        // document.getElementById('inputControlsReferToSizeContainer').style.display = 'none';
        // document.getElementById('inputGridSizeContainer').style.display = 'none';
        // document.getElementById('inputImageSizeContainer').style.display = 'none';
    }
}

//extractとるけどinstantは使わない
function parseDOMInputs() {
    const config = {};

    //画像適用対象（Layer,(Primitive Palette））/ (current, new)
    config.targetOption = document.getElementById('inputControlsApplyTargetSelect').value.toLowerCase();
    [config.target, config.mode] = config.targetOption.split('_');

    //boardSelectorValueは最終的にBoardIDを含む
    // config.boardSelectorValue = document.getElementById('inputControlsBoardSelector').value;
    // if(config.boardSelectorValue === 'current_board'){
    //     const currentBoard = BoardManager.getInstance().getCurrentBoard();
    //     config.boardSelectorValue = currentBoard.id;
    // }    

    const boardSelectorElement = document.getElementById('inputControlsBoardSelector');
    // セレクタが表示されている場合にのみ処理を実行
    if (boardSelectorElement && boardSelectorElement.style.display !== 'none') {
        config.boardSelectorValue = boardSelectorElement.value;
        if (config.boardSelectorValue === 'current_board') {
            const currentBoard = BoardManager.getInstance().getCurrentBoard();
            config.boardSelectorValue = currentBoard.id;
        }
    }

    //糖衣
    //こっちを使うこと
    config.targetBoardID = config.boardSelectorValue;


    const sizeOptionElement = document.getElementById('inputControlsReferToSizeSelecter');
    if (sizeOptionElement && sizeOptionElement.style.display !== 'none') {
        config.sizeOption = document.getElementById('inputControlsReferToSizeSelecter').value;
        config.maintainAspectRatio = document.getElementById('inputControlsMaintainInputAspectRatio').checked;
        config.ignoreBoardResize = document.getElementById('inputControlsIgnoreBoardResize').checked;
        if (config.sizeOption === 'input') {
            if (config.targetBoardID.includes('grid')) {
                config.inputRows = parseInt(document.getElementById('inputGridRows').value);
                config.inputCols = parseInt(document.getElementById('inputGridCols').value);
            } else if (config.targetBoardID.includes('raster')) {
                config.inputWidth = parseInt(document.getElementById('inputImageWidth').value);
                config.inputHeight = parseInt(document.getElementById('inputImageHeight').value);
            }
        }
    }


    // config.sizeOption = document.getElementById('inputControlsReferToSizeSelecter').value;
    // //console.log(config.sizeOption);
    // //config.sizeOption = document.querySelector('input[name="inputSizeOption"]:checked').value;
    // config.maintainAspectRatio = document.getElementById('inputControlsMaintainInputAspectRatio').checked;
    // config.ignoreBoardResize = document.getElementById('inputControlsIgnoreBoardResize').checked;
    // if (config.sizeOption === 'input') {
    //     if (config.targetBoardID.includes('grid')) {
    //         config.inputRows = parseInt(document.getElementById('inputGridRows').value);
    //         config.inputCols = parseInt(document.getElementById('inputGridCols').value);
    //     } else if (config.targetBoardID.includes('raster')) {
    //         config.inputWidth = parseInt(document.getElementById('inputImageWidth').value);
    //         config.inputHeight = parseInt(document.getElementById('inputImageHeight').value);
    //     }
    // }


    config.method = document.getElementById('inputControlsExtractMethod').value;
    config.methodParams = getExtractMethodParams(config.method);

    return config;
}

export function getExtractMethodParams(method) {
    let params = {};
    switch (method) {
        case 'simple':
            break;
        case 'average':
            params.blockWidth = parseInt(document.getElementById('blockWidth').value);
            params.blockHeight = parseInt(document.getElementById('blockHeight').value);            
            break;
        case 'dithering':            
            const ditheringReference = document.getElementById('ditheringReferenceSelect').value;
            params.palette = ExtractFunctions.getDitheringPaletteColors(ditheringReference);
            break;
        case 'frequency':
            params.limit = parseInt(document.getElementById('colorCount').value);
            break;
        case 'skip':
            params.limit = parseInt(document.getElementById('skipFactor').value);            
            break;
        case 'kmeans':
            params.k = parseInt(document.getElementById('kValue').value);            
            break;
    }
    return params;
}

//#region hold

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
    const thumbnail = document.getElementById('inputControlsImageThumbnail');
    thumbnail.src = img.src;
    thumbnail.style.display = 'block';
}

//#endregion hold

export function handleInstantPastedImage(e) {    
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    // ここでconfigを取得してImageProcessorを呼び出す
                    const config = parseDOMInputs();
                    ImageProcessor.processImage(this, config);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(blob);
        }
    }
}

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

export class ImageProcessor {
    
    static processImage(img, config) {

        console.log('ok');

        const { method, methodParams } = config;


        // 出力対象ボードを特定
        const targetBoard = this.determineTargetBoard(config);
        if (!targetBoard && config.target === 'layer') {
            console.error('ターゲットボードの決定に失敗しました');
            return;
        }

        // 最終出力サイズの決定
        const dimensions = this.determineDimensions(config, img);
        if (!dimensions) {
            console.error('サイズの決定に失敗しました');
            return;
        }

        //必要ならリサイズ
        if (config.target === 'layer') {
            this.resizeBoardIfNeeded(config, targetBoard, dimensions);
        }

        //ImageData作成
        const imageData = this.prepareImageData(img, dimensions, config);
        if (!imageData || imageData.width === 0 || imageData.height === 0) {
            throw new Error('画像データの準備に失敗しました');
        }

        // 画像データの内容をチェック
        //this.validateImageData(imageData);
        
        if (config.target === 'layer' && config.targetBoardID.includes('raster')) {
            this.applyRasterImage(config, imageData, targetBoard, dimensions);
        } else {
            const colors = this.extractColors(imageData, method, methodParams);
            console.log('Extracted colors count:', colors.length);
            this.applyToTarget(config, colors, dimensions.width, dimensions.height);
        }

        console.log('Image processing completed successfully');
    }    

    static validateImageData(imageData) {
        // ImageDataの内容をチェック
        let nonEmptyPixels = 0;
        for (let i = 0; i < imageData.data.length; i += 4) {
            if (imageData.data[i] !== 0 || imageData.data[i+1] !== 0 || 
                imageData.data[i+2] !== 0 || imageData.data[i+3] !== 0) {
                nonEmptyPixels++;
            }
        }
        console.log(`Non-empty pixels: ${nonEmptyPixels} out of ${imageData.width * imageData.height}`);
        if (nonEmptyPixels === 0) {
            throw new Error('画像データが空です');
        }
    }    
    
    static determineTargetBoard(config) {
        const boardManager = BoardManager.getInstance();
        let selectedBoardId = config.targetBoardID;
        if (selectedBoardId === 'current_board') {
            const currentBoard = boardManager.getCurrentBoard();
            selectedBoardId = currentBoard.id;
        }
        const targetBoard = boardManager.getBoard(selectedBoardId);
        return targetBoard;
    }

    static determineDimensions(config, img) {
        let finalSize = {};

        if (config.target === 'layer') {
            const targetBoard = this.determineTargetBoard(config);
            const isGrid = config.targetBoardID.includes('grid');

            if (config.sizeOption === 'original') {
                finalSize = { width: img.width, height: img.height };
            } else if (config.sizeOption === 'board') {
                finalSize = isGrid 
                    ? { width: targetBoard.colCount, height: targetBoard.rowCount }
                    : { width: targetBoard.width, height: targetBoard.height };
            } else if (config.sizeOption === 'input') {
                finalSize = isGrid
                    ? { width: config.inputCols, height: config.inputRows }
                    : { width: config.inputWidth, height: config.inputHeight };
            }
        } else if (config.target === 'palette') {
            const primitivePaletteManager = PrimitivePaletteManager.getInstance();
            const currentPalette = primitivePaletteManager.getCurrentPalette();
            finalSize = { 
                width: currentPalette ? currentPalette.colCount : config.inputCols,
                height: currentPalette ? currentPalette.rowCount : config.inputRows
            };
        }

        if (config.maintainAspectRatio) {
            finalSize = this.adjustSizeForAspectRatio(img, finalSize);
        }

        return finalSize;
    }

    static adjustSizeForAspectRatio(img, targetSize) {
        const imgAspect = img.width / img.height;
        const targetAspect = targetSize.width / targetSize.height;

        if (imgAspect > targetAspect) {
            return { width: targetSize.width, height: Math.round(targetSize.width / imgAspect) };
        } else {
            return { width: Math.round(targetSize.height * imgAspect), height: targetSize.height };
        }
    }


    static resizeBoardIfNeeded(config, targetBoard, dimensions) {
        // ボードサイズを無視する場合はリサイズしない
        if (config.ignoreBoardResize) {
            return;
        }
    
        const needsResize = targetBoard.width !== dimensions.width || targetBoard.height !== dimensions.height;
    
        switch (config.sizeOption) {
            case 'original':
                // 入力画像のサイズを使用する場合、必要ならリサイズする
                if (needsResize) {
                    this.resizeBoard(config, targetBoard, dimensions);
                }
                break;
    
            case 'board':
                // ボードサイズを使用する場合
                if (config.maintainAspectRatio && needsResize) {
                    // アスペクト比維持によってサイズが変更された場合のみリサイズ
                    this.resizeBoard(config, targetBoard, dimensions);
                }
                break;
    
            case 'input':
                // 入力サイズを使用する場合、必要ならリサイズする
                if (needsResize) {
                    this.resizeBoard(config, targetBoard, dimensions);
                }
                break;
        }
    }

    static resizeBoard(config, targetBoard, dimensions) {
        if (config.targetBoardID.includes('grid')){
        //if (targetBoard.boardType === 'grid') {
            console.log('Resizing grid board:', {
                oldDimensions: { width: targetBoard.width, height: targetBoard.height, rows: targetBoard.rowCount, cols: targetBoard.colCount },
                newDimensions: { rows: dimensions.height, cols: dimensions.width }
            });
            
            // dimensions の width と height を行数と列数として使用
            const newRowCount = dimensions.height;
            const newColCount = dimensions.width;
            
            // 新しい幅と高さを計算
            const newWidth = newColCount * targetBoard.cellWidth;
            const newHeight = newRowCount * targetBoard.cellHeight;
            
            targetBoard.resize(newWidth, newHeight, newRowCount, newColCount);
        } else {
            console.log('Resizing non-grid board:', {
                oldDimensions: { width: targetBoard.width, height: targetBoard.height },
                newDimensions: { width: dimensions.width, height: dimensions.height }
            });
            
            targetBoard.resize(dimensions.width, dimensions.height);
        }
    }    

    // 画像データの準備（アスペクト比の維持を強化）
    // static prepareImageData(img, dimensions, config) {
    //     const canvas = document.createElement('canvas');
    //     const ctx = canvas.getContext('2d');

    //     let destWidth = dimensions.width;
    //     let destHeight = dimensions.height;

    //     canvas.width = destWidth;
    //     canvas.height = destHeight;

    //     let drawWidth = destWidth;
    //     let drawHeight = destHeight;
    //     let offsetX = 0;
    //     let offsetY = 0;

    //     if (config.maintainAspectRatio) {
    //         const imageAspectRatio = img.width / img.height;
    //         const canvasAspectRatio = destWidth / destHeight;

    //         if (imageAspectRatio > canvasAspectRatio) {
    //             drawHeight = destWidth / imageAspectRatio;
    //             offsetY = (destHeight - drawHeight) / 2;
    //         } else {
    //             drawWidth = destHeight * imageAspectRatio;
    //             offsetX = (destWidth - drawWidth) / 2;
    //         }
    //     }

    //     ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    //     return ctx.getImageData(0, 0, destWidth, destHeight);
    // }


    // static prepareImageData(img, dimensions, config) {
    //     const canvas = document.createElement('canvas');
    //     const ctx = canvas.getContext('2d');
    //     canvas.width = dimensions.width;
    //     canvas.height = dimensions.height;

    //     if (config.maintainAspectRatio) {
    //         const scale = Math.min(dimensions.width / img.width, dimensions.height / img.height);
    //         const scaledWidth = img.width * scale;
    //         const scaledHeight = img.height * scale;
    //         const offsetX = (dimensions.width - scaledWidth) / 2;
    //         const offsetY = (dimensions.height - scaledHeight) / 2;

    //         ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);
    //     } else {
    //         ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height);
    //     }

    //     return ctx.getImageData(0, 0, dimensions.width, dimensions.height);
    // }

    static prepareImageData(img, dimensions) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
    
        // 画像を指定されたサイズにリサイズして描画
        ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height);
    
        return ctx.getImageData(0, 0, dimensions.width, dimensions.height);
    }

    // 画像から色を抽出するメソッド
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


    static applyRasterImage(config, imageData, targetBoard, dimensions) {
        const canvas = document.createElement('canvas');
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imageData, 0, 0);

        if (config.mode === 'current') {
            const layer = targetBoard.getCurrentLayer();
            layer.clearCanvas();
            layer.ctx.drawImage(canvas, 0, 0, targetBoard.width, targetBoard.height);
        } else if (config.mode === 'new') {
            const { newLayer } = targetBoard.addLayer("Raster Image");
            newLayer.ctx.drawImage(canvas, 0, 0, targetBoard.width, targetBoard.height);
        }
        targetBoard.draw();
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

            console.log('applyToGrid');
            console.log(colors);
            console.log(width);
            console.log(height);
            
            selectedGrid.applyColorsFromImg(colors, width, height);
        } else if (config.mode === 'new') {
            selectedGrid.addLayer("Image Layer");
            selectedGrid.applyColorsFromImg(colors, width, height);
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
            const paletteRowsValue = height;
            const paletteColsValue = width;
            const newPalette = new PrimitivePalette(paletteRowsValue, paletteColsValue, 200, 200);
            newPalette.applyColorsFromImg(colors, width, height);
            primitivePaletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
        } else {
            throw new Error("無効なパレットモードです");
        }
        primitivePaletteManager.updatePaletteDisplay();
    }

    // ラスターボードへの適用
    // static applyCanvasToTarget(config, imageData, targetBoard, dimensions) {
    //     const canvas = document.createElement('canvas');
    //     canvas.width = imageData.width;
    //     canvas.height = imageData.height;
    //     const ctx = canvas.getContext('2d');
    //     ctx.putImageData(imageData, 0, 0);

    //     if (config.mode === 'current') {
    //         const layerContext = targetBoard.getCurrentLayer().getContext();
    //         if (layerContext) {
    //             layerContext.clearRect(0, 0, targetBoard.width, targetBoard.height);
    //             layerContext.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, targetBoard.width, targetBoard.height);
    //         }
    //     } else if (config.mode === 'new') {
    //         const { newLayer } = targetBoard.addLayer();
    //         const layerContext = newLayer.getContext();
    //         if (layerContext) {
    //             layerContext.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, targetBoard.width, targetBoard.height);
    //         }
    //     }
    //     targetBoard.draw();
    // }

    // // 色の適用
    // static applyToTarget(config, colors, width, height) {
    //     if (config.target === 'layer') {
    //         this.applyToGrid(config, colors, width, height);
    //     } else if (config.target === 'palette') {
    //         this.applyToPalette(config, colors, width, height);
    //     } else {
    //         throw new Error("無効なターゲットオプションです");
    //     }
    // }

    // // グリッドへの適用
    // static applyToGrid(config, colors, width, height) {
    //     const boardManager = BoardManager.getInstance();
    //     const selectedGrid = boardManager.getCurrentBoard();

    //     if (config.mode === 'current') {
    //         selectedGrid.applyColorsFromImg(colors, width, height);
    //     } else if (config.mode === 'new') {
    //         selectedGrid.addLayer("Image Layer");
    //         selectedGrid.applyColorsFromImg(colors, width, height);
    //     } else {
    //         throw new Error("無効なレイヤーモードです");
    //     }
    //     selectedGrid.draw();
    // }

    // // パレットへの適用
    // static applyToPalette(config, colors, width, height) {
    //     const primitivePaletteManager = PrimitivePaletteManager.getInstance();

    //     if (config.mode === 'current') {
    //         const currentPalette = primitivePaletteManager.getCurrentPalette();
    //         if (currentPalette) {
    //             currentPalette.applyColorsFromImg(colors, width, height);
    //         } else {
    //             throw new Error("現在のパレットがありません");
    //         }
    //     } else if (config.mode === 'new') {
    //         const paletteRowsValue = parseInt(document.getElementById("paletteRows").value);
    //         const paletteColsValue = parseInt(document.getElementById("paletteCols").value);
    //         const newPalette = new PrimitivePalette(paletteRowsValue, paletteColsValue, 200, 200);
    //         newPalette.applyColorsFromImg(colors, width, height);
    //         primitivePaletteManager.addPalette(paletteRowsValue, paletteColsValue, 200, 200, "Image Palette", newPalette.colors);
    //     } else {
    //         throw new Error("無効なパレットモードです");
    //     }
    //     primitivePaletteManager.updatePaletteDisplay();
    // }
}





// 新しい関数（新型）
function parseInput(input) {
    try {
        const parsedInput = JSON.parse(input);
        if (parsedInput.header && parsedInput.data) {
            // JSONオブジェクト形式
            return { type: 'json', data: parsedInput };
        } else if (Array.isArray(parsedInput)) {
            if (typeof parsedInput[0] === 'string') {
                // Hex配列
                return { type: 'hexArray', data: parsedInput };
            } else if (typeof parsedInput[0] === 'object') {
                // ColorオブジェクトまたはRGB(A)オブジェクトの配列
                return { type: 'colorArray', data: parsedInput };
            }
        }
        throw new Error('認識できない入力形式です。');
    } catch (e) {
        throw new Error('無効な入力形式です: ' + e.message);
    }
}

export function handleLoadString2Target() {
    const input = document.getElementById('stringInput').value.trim();
    const targetOption = document.getElementById('inputTargetSelect').value;
    const boardManager = BoardManager.getInstance();
    const selectedGridId = document.getElementById('inputControlsBoardSelector').value;
    const selectedGrid = boardManager.getBoard(selectedGridId === 'current_board' ? boardManager.getCurrentBoard().id : selectedGridId);
    const ioManager = IOManager.getInstance();

    try {
        const { type, data } = parseInput(input);
        const [target, mode] = targetOption.split('_');

        switch (target) {
            case 'layer':
                let targetLayer;
                if (mode === 'Current') {
                    targetLayer = selectedGrid.getCurrentLayer();
                    if (!targetLayer) throw new Error('現在のレイヤーが見つかりません。');
                } else if (mode === 'new') {
                    const { newLayer } = selectedGrid.addLayer();
                    targetLayer = newLayer;
                }

                switch (type) {
                    case 'json':
                        ioManager.importJsonToGridLayer(targetLayer, JSON.stringify(data.data[0]));
                        break;
                    case 'hexArray':
                        ioManager.importHexArrayToGridLayer(targetLayer, JSON.stringify({ data: data }));
                        break;
                    case 'colorArray':
                        const colors = data.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                        for (let i = 0; i < colors.length && i < targetLayer.cells.length * targetLayer.cells[0].length; i++) {
                            const row = Math.floor(i / targetLayer.cells[0].length);
                            const col = i % targetLayer.cells[0].length;
                            targetLayer.setColorAtIndex(row, col, colors[i]);
                        }
                        break;
                }
                selectedGrid.draw();
                //alert(`${mode === 'Current' ? '現在の' : '新しい'}レイヤーに色が適用されました。`);
                break;

            case 'palette':
                const primitivePaletteManager = PrimitivePaletteManager.getInstance();
                let colors;
                switch (type) {
                    case 'json':
                        colors = data.data[0].cells.flat().map(c => new Color(c.r, c.g, c.b, c.a));
                        break;
                    case 'hexArray':
                        colors = data.map(hexToPicker);
                        break;
                    case 'colorArray':
                        colors = data.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                        break;
                }
                
                if (mode === 'Current') {
                    const currentPalette = primitivePaletteManager.getCurrentPalette();
                    if (currentPalette) {
                        currentPalette.setColors(colors);
                        //alert('現在のパレットに色が適用されました。');
                    } else {
                        throw new Error('現在のパレットが見つかりません。');
                    }
                } else if (mode === 'new') {
                    const rowCount = Math.ceil(Math.sqrt(colors.length));
                    const colCount = Math.ceil(colors.length / rowCount);
                    primitivePaletteManager.addPalette(rowCount, colCount, 200, 200, '新しいパレット', colors);
                    //alert('新しいパレットが作成され、色が適用されました。');
                }
                primitivePaletteManager.updatePaletteDisplay();
                break;

            default:
                throw new Error('無効なターゲットオプションです。');
        }
    } catch (error) {
        alert(error.message);
    }
}

export function handLoadString2CurrentLayer() {
    const input = document.getElementById('stringInput').value.trim();
    const boardManager = BoardManager.getInstance();
    const currentBoard = boardManager.getCurrentBoard();
    const ioManager = IOManager.getInstance();

    try {
        const { type, data } = parseInput(input);
        const currentLayer = currentBoard.getCurrentLayer();
        
        if (!currentLayer) {
            throw new Error('現在のレイヤーが見つかりません。');
        }

        switch (type) {
            case 'json':
                // JSONデータから最初のレイヤーを取得
                const layerData = data.data[0];
                ioManager.importJsonToGridLayer(currentLayer, JSON.stringify({ data: layerData }));
                break;
            case 'hexArray':
                ioManager.importHexArrayToGridLayer(currentLayer, JSON.stringify({ data: data }));
                break;
            case 'colorArray':
                const colors = data.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                for (let i = 0; i < colors.length && i < currentLayer.cells.length * currentLayer.cells[0].length; i++) {
                    const row = Math.floor(i / currentLayer.cells[0].length);
                    const col = i % currentLayer.cells[0].length;
                    currentLayer.setColorAtIndex(row, col, colors[i]);
                }
                break;
        }
        
        currentBoard.draw();
        //alert('現在のレイヤーに色が適用されました。');
    } catch (error) {
        alert(error.message);
    }
}

export function handleLoadString2CurrentBoard() {
    const input = document.getElementById('stringInput').value.trim();
    const boardManager = BoardManager.getInstance();
    const currentBoard = boardManager.getCurrentBoard();
    const ioManager = IOManager.getInstance();

    try {
        const { type, data } = parseInput(input);
        
        switch (type) {
            case 'json':
                ioManager.importBoardFromJson(currentBoard, JSON.stringify(data));
                break;
            case 'hexArray':
            case 'colorArray':
                const colors = type === 'hexArray' ? data.map(hexToPicker) : 
                    data.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                const newLayerData = {
                    header: {
                        version: 1.0,
                        date: new Date().toISOString(),
                        gridSize: {
                            width: currentBoard.colCount,
                            height: currentBoard.rowCount
                        }
                    },
                    data: [{
                        name: "Imported Layer",
                        visible: true,
                        cells: Array(currentBoard.rowCount).fill().map(() => 
                            Array(currentBoard.colCount).fill().map(() => colors.shift() || new Color(255, 255, 255, 0))
                        )
                    }]
                };
                ioManager.importBoardFromJson(currentBoard, JSON.stringify(newLayerData));
                break;
        }
        
        currentBoard.draw();
        //alert('ボードにデータが適用されました。');
    } catch (error) {
        alert(error.message);
    }
}


