

function initHandler(){


    //#region GUI

    document.getElementById('resizeBarVisibility').addEventListener('change', (e) => {
        windowManager.setResizeBarVisibility(e.target.checked);
    });
    document.getElementById('resizeBarEnabled').addEventListener('change', (e) => {
        windowManager.setResizeEnabled(e.target.checked);
    });

    // スタイル制御のハンドラー
    document.getElementById('setBarBackgroundColor').addEventListener('click', () => {
        const value = document.getElementById('barBackgroundColorInput').value;
        windowManager.setBarBackgroundColor(value);
    });

    
    document.getElementById('setBackgroundColor').addEventListener('click', () => {
        const value = document.getElementById('backgroundColorInput').value;
        windowManager.setBackgroundColor(value);
    });

    document.getElementById('setBorderWidth').addEventListener('click', () => {
        const value = document.getElementById('borderWidthInput').value;
        windowManager.setBorderWidth(value);
    });

    document.getElementById('setBorderStyle').addEventListener('click', () => {
        const value = document.getElementById('borderStyleInput').value;
        windowManager.setBorderStyle(value);
    });
    document.getElementById('setBorderColor').addEventListener('click', () => {
        const value = document.getElementById('borderColorInput').value;
        windowManager.setBorderColor(value);
    });


    //#endregion GUI

    //#region Top
    document.getElementById('colorPicker').addEventListener('input', (event) => {
        const newColor = hexToColor(event.target.value);
        toolManager.setCurrentColor(newColor);
        toolManager.updateCurrentToolDisplay();
    });

    document.getElementById('undoBtn').addEventListener('click', () => grid.undo());

    document.getElementById('redoBtn').addEventListener('click', () => grid.redo());

    document.getElementById('exportBtn').addEventListener('click', () => {
        const dataURL = grid.export(grid.cellWidth);
        window.open(dataURL);
    });

    document.getElementById('exportPixelBtn').addEventListener('click', () => {
        const dataURL = grid.export(1);
        window.open(dataURL);
    });

    //#endregion Top


    //#region I/O

    document.getElementById('inputTargetSelect').addEventListener('change', function() {
        if (this.value.includes('layer')) {
            document.getElementById('gridSelectorContainer').style.display = 'block';
            GridManager.updateGridSelector();
        } else {
            document.getElementById('gridSelectorContainer').style.display = 'none';
        }
    });

    document.getElementById('instantImagePasteArea').addEventListener('paste', handleInstantPastedImage);

    // tempImagePasteAreaのペーストイベントリスナー
    document.getElementById('tempImagePasteArea').addEventListener('paste', (e) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                handleHeldImage(blob);
            }
        }
    });

    // imageInputの変更イベントリスナー
    document.getElementById('imageInput').addEventListener('change', (event) => {
        if (event.target.files && event.target.files[0]) {
            handleHeldImage(event.target.files[0]);
        }
    });




    document.getElementById('extractMethod').addEventListener('change', function() {
        const method = this.value;
        document.querySelectorAll('#methodParams > div').forEach(div => div.style.display = 'none');
        document.getElementById(`${method}Params`).style.display = 'block';
        // if (method !== 'simple') {
        //     document.getElementById(`${method}Params`).style.display = 'block';
        // }
    });

    // document.getElementById('processInputImageButton').addEventListener('click', () => {
    //     if (heldImage) {
    //         const method = document.getElementById('extractMethod').value;
    //         let params = {};

    //         // console.log(method);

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
    //                 params.palette = getDitheringPaletteColors(ditheringReference);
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
    // });

    document.getElementById('processInputImageButton').addEventListener('click',handleHeldingImageProcess);





    document.getElementById('loadStringButton').addEventListener('click', () => {
        const input = document.getElementById('stringInput').value.trim();
        const targetOption = document.getElementById('inputTargetSelect').value;

        let colors;
        try {
            const parsedInput = JSON.parse(input);

            if (Array.isArray(parsedInput)) {
                if (typeof parsedInput[0] === 'string') {
                    // hex形式の配列
                    colors = parsedInput.map(hexToColor);
                } else if (typeof parsedInput[0] === 'number') {
                    // 2値形式の配列
                    colors = parsedInput.map(v => v === 0 ? new Color(255, 255, 255, 255) : new Color(0, 0, 0, 255));
                } else if (typeof parsedInput[0] === 'object') {
                    // オブジェクト形式の配列
                    colors = parsedInput.map(c => new Color(c.r, c.g, c.b, c.a !== undefined ? c.a : 255));
                } else {
                    throw new Error('配列の要素が認識できない形式です。');
                }
            } else {
                throw new Error('入力は配列形式である必要があります。');
            }
        } catch (e) {
            alert('無効な入力形式です: ' + e.message);
            return;
        }
        const [target, mode] = targetOption.split('_');

        switch (target) {
            case 'layer':
                if (mode === 'Current') {
                    // 現在のレイヤーに適用
                    const currentLayer = grid.currentLayer;
                    
                    //console.log(currentLayer);

                    if (currentLayer) {
                        for (let i = 0; i < colors.length && i < currentLayer.cells.length * currentLayer.cells[0].length; i++) {
                            const row = Math.floor(i / currentLayer.cells[0].length);
                            const col = i % currentLayer.cells[0].length;
                            currentLayer.cells[row][col] = colors[i];
                        }
                        grid.draw();
                    }
                } else if (mode === 'new') {
                    // 新しいレイヤーを作成して色を適用
                    const {newLayer, newLayerId} = grid.addLayer();                    
                    for (let i = 0; i < colors.length && i < newLayer.cells.length * newLayer.cells[0].length; i++) {
                        const row = Math.floor(i / newLayer.cells[0].length);
                        const col = i % newLayer.cells[0].length;
                        newLayer.cells[row][col] = colors[i];
                    }
                    grid.draw();
                }
                break;

            case 'palette':
                if (mode === 'Current') {
                    // 現在のパレットに適用
                    const currentPalette = paletteManager.getCurrentPalette();
                    if (currentPalette) {
                        currentPalette.setColors(colors);
                        paletteManager.updatePaletteDisplay();
                    }
                } else if (mode === 'new') {
                    // 新しいパレットを作成して色を適用
                    const rowCount = Math.ceil(Math.sqrt(colors.length));
                    const colCount = Math.ceil(colors.length / rowCount);
                    paletteManager.addPalette(rowCount, colCount, 200, 200, '新しいパレット', colors);
                    paletteManager.updatePaletteDisplay();
                }
                break;
        }
    });

    document.getElementById('copyJsonBtn').addEventListener('click', () => {
        const output = document.getElementById('jsonOutput');
        output.select();
        document.execCommand('copy');
        alert("カラーオブジェクトデータがクリップボードにコピーされました！");
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const output = document.getElementById('jsonOutput').value;
        const blob = new Blob([output], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grid_colors.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('copyHexBtn').addEventListener('click', () => {
        const output = document.getElementById('hexOutput');
        output.select();
        document.execCommand('copy');
        alert("16進数配列データがクリップボードにコピーされました！");
    });

    document.getElementById('exportHexBtn').addEventListener('click', () => {
        const output = document.getElementById('hexOutput').value;
        const blob = new Blob([output], {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grid_colors_hex.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    //#endregion I/O



    //#region Convolution

    document.getElementById('applyFilterBtn').addEventListener('click', applyFilter);
    document.querySelectorAll('.filterBtn').forEach(btn => {
        btn.addEventListener('click', (e) => outputFilterToTextArea(e.target.dataset.filter));
    });

    document.getElementById('generateGaussianBtn').addEventListener('click', () => {
        const size = parseInt(document.getElementById('gaussianSize').value);
        const sigma = parseFloat(document.getElementById('gaussianSigma').value);

        try {
            const gaussianFilter = generateGaussianFilter(size, sigma);
            const filterText = gaussianFilter.map(row => row.map(v => v.toFixed(6)).join(', ')).join('\n');
            document.getElementById('filterInput').value = filterText;
        } catch (error) {
            alert(error.message);
        }
    });    
    //#endregion Convolution

    //#region Shift


    // Event listeners
    document.getElementById('applyShiftBtn').addEventListener('click', () => {
        const input = document.getElementById('shiftInput').value.split(',').map(Number);
        const direction = document.getElementById('shiftDirection').value;
        shiftGrid(grid, input, direction);
    });

    document.getElementById('applyColorAdjustBtn').addEventListener('click', () => {
        const input = JSON.parse(document.getElementById('colorAdjustInput').value);
        const channel = document.getElementById('colorChannel').value;
        adjustColor(grid, input, channel);
    });

    document.getElementById('generateArrayBtn').addEventListener('click', () => {
        const type = document.getElementById('arrayType').value;
        const size = parseInt(document.getElementById('arraySize').value);
        const param1 = parseFloat(document.getElementById('arrayParam1').value);
        const param2 = parseFloat(document.getElementById('arrayParam2').value);
        const dimension = document.getElementById('arrayDimension').value;
        
        const result = dimension === '1d' 
            ? generateArray1D(type, size, param1, param2)
            : generateArray2D(type, size, param1, param2);
        
        document.getElementById('generatedArrayOutput').value = JSON.stringify(result);
    });

    //#endregion Shift

    //#region View Controls

    document.getElementById('rotateClockwise').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        const angle = parseFloat(document.getElementById('rotationAngle').value) * Math.PI / 180;
        viewManager.rotate(grid, angle);
        viewManager.updateViewportInfo();
    });
    
    document.getElementById('rotateCounterClockwise').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        const angle = parseFloat(document.getElementById('rotationAngle').value) * Math.PI / 180;
        viewManager.rotate(grid, -angle);
        viewManager.updateViewportInfo();
    });



    //#region zoom
    document.getElementById('zoomFactor').addEventListener('change', (e)=>{
        const zoomFactor = parseFloat(e.target.value); 
        ToolFunctions.zoomFactor = zoomFactor;
    });
    document.getElementById('zoomIn').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        const zoomFactor = parseFloat(document.getElementById('zoomFactor').value);        
        viewManager.zoom(grid, zoomFactor, grid.width / 2, grid.height / 2);
        viewManager.updateViewportInfo();
    });
    document.getElementById('zoomOut').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        const zoomFactor = parseFloat(document.getElementById('zoomFactor').value);
        viewManager.zoom(grid, 1 / zoomFactor, grid.width / 2, grid.height / 2);
        viewManager.updateViewportInfo();
    });    
    //#endregion zoom

    //#region pan
    document.getElementById('panDistance').addEventListener('change', (e)=>{
        const panDistance = parseInt(e.target.value); 
        ToolFunctions.panDistance = panDistance;
    });

    //const panDistance = () => parseInt(document.getElementById('panDistance').value);

    document.getElementById('panLeft').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        viewManager.pan(grid, -ToolFunctions.panDistance, 0);
        viewManager.updateViewportInfo();
    });

    document.getElementById('panRight').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        viewManager.pan(grid, ToolFunctions.panDistance, 0);
        viewManager.updateViewportInfo();
    });

    document.getElementById('panUp').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        viewManager.pan(grid, 0, -ToolFunctions.panDistance);
        viewManager.updateViewportInfo();
    });

    document.getElementById('panDown').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        viewManager.pan(grid, 0, ToolFunctions.panDistance);
        viewManager.updateViewportInfo();
    });
    //#endregion pan

    document.getElementById('resetView').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        viewManager.reset(grid);
        viewManager.updateViewportInfo();
    });

    document.getElementById('zoomTool').addEventListener('click', () => {
        toolManager.setCurrentTool('zoom');
        
    });

    document.getElementById('panTool').addEventListener('click', () => {
        toolManager.setCurrentTool('pan');
    });

    document.getElementById('rotateTool').addEventListener('click', () => {
        toolManager.setCurrentTool('rotate');
    });
    //#endregion View Controls

    //#region Palette

    document.getElementById('addRGPlaneGaussianHistB2DPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const centerR = rows / 2;
        const centerG = cols / 2;
        const sigma = Math.min(rows, cols) / 6; // この値を調整して濃淡の広がりを制御

        const colors = generateRGPlaneWithGaussianHistB2D(rows, cols, centerR, centerG, sigma);
        const name = `Concentric Gaussian RG Plane Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    // document.getElementById('addRGPlaneGaussianHistBPaletteBtn').addEventListener('click', () => {
    //     const rows = parseInt(document.getElementById('paletteRows').value);
    //     const cols = parseInt(document.getElementById('paletteCols').value);
    //     const bMean = 128; // Bチャンネルの平均値（0-255の範囲で調整可能）
    //     const bStdDev = 50; // Bチャンネルの標準偏差（調整可能）

    //     const colors = generateRGPlaneWithGaussianHistB(rows, cols, bMean, bStdDev);
    //     const name = `RG Plane with Gaussian Hist B Palette ${paletteManager.nextId}`;
    //     paletteManager.addPalette(rows, cols, 200, 200, name, colors);
    //     paletteManager.updatePaletteDisplay();
    // });    
    document.getElementById('addRGPlaneGaussianHistBPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, false, false, true);
        const name = `RG Plane with Gaussian Hist B Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianHistRPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, true, false, false);
        const name = `GB Plane with Gaussian Hist R Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });   
    document.getElementById('addBRPlaneGaussianHistGPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, false, true, false);
        const name = `BR Plane with Gaussian Hist G Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });           


    //任意
    document.getElementById('addGaussianRGBHistPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const applyToR = document.getElementById('applyToR').checked;
        const applyToG = document.getElementById('applyToG').checked;
        const applyToB = document.getElementById('applyToB').checked;
    
        const colors = generateRGPlaneWithGaussianHist(rows, cols, mean, stdDev, applyToR, applyToG, applyToB);
        const name = `Gaussian RGB Histogram Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });    

    //#region Gaussian Value
    // document.getElementById('addRGPlaneGaussianBPaletteBtn').addEventListener('click', () => {
    //     const rows = parseInt(document.getElementById('paletteRows').value);
    //     const cols = parseInt(document.getElementById('paletteCols').value);
    //     const bMean = 128; // Bチャンネルの平均値（0-255の範囲で調整可能）
    //     const bStdDev = 50; // Bチャンネルの標準偏差（調整可能）

    //     const colors = generateRGPlaneWithGaussianB(rows, cols, bMean, bStdDev);
    //     const name = `RG Plane with Gaussian B Palette ${paletteManager.nextId}`;
    //     paletteManager.addPalette(rows, cols, 200, 200, name, colors);
    //     paletteManager.updatePaletteDisplay();
    // });
    document.getElementById('addRGPlaneGaussianBPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, false, false, true);
        const name = `RG Plane with Gaussian B Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });    
    document.getElementById('addGBPlaneGaussianRPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, true, false, false);
        const name = `GB Plane with Gaussian R Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });        
    document.getElementById('addBRPlaneGaussianGPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);

        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, false, true, false);
        const name = `BR Plane with Gaussian G Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });        

    document.getElementById('addGaussianRGBPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const mean = parseInt(document.getElementById('gaussianMean').value);
        const stdDev = parseInt(document.getElementById('gaussianStdDev').value);
        const applyToR = document.getElementById('applyToR').checked;
        const applyToG = document.getElementById('applyToG').checked;
        const applyToB = document.getElementById('applyToB').checked;
    
        const colors = generateGaussianRGBPalette(rows, cols, mean, stdDev, applyToR, applyToG, applyToB);
        const name = `Gaussian RGB Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });
    //#endregion Gaussian Value

    document.getElementById('add1DPerlinNoisePaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const noise = generatePerlinNoise1D(rows * cols);
        const colors = noise.map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `1D Perlin Noise Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('add2DPerlinNoisePaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const noise = generatePerlinNoise2D(cols, rows);
        const colors = noise.flat().map(n => new Color(
            Math.floor(n * 255),
            Math.floor(n * 255),
            Math.floor(n * 255)
        ));
        const name = `2D Perlin Noise Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });



    document.getElementById('add2DGaussianNoisePaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const centerR = rows / 2;
        const centerG = cols / 2;
        const sigma = Math.min(rows, cols) / 4; // この値を調整して濃淡の広がりを制御

        //const noisyColors = apply2DGaussianNoiseToColorArray(rows, cols, centerR, centerG, sigma);
        const noisyColors = applyGaussian2DNoiseToColorArray(rows, cols, centerR, centerG, sigma);
        const name = `2D Gaussian Noise Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, noisyColors);
        paletteManager.updatePaletteDisplay();
    });



    // ボタンとハンドラーの追加
    document.getElementById('addRandomPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateRandomColorArray(rows * cols);
        const name = `Random Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('add1DGaussianNoisePaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const baseColors = generateRGColorArray(rows, cols);
        const noisyColors = applyGaussianNoiseToColorArray(baseColors, 20);
        const name = `1D Gaussian Noise Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, noisyColors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateRGColorArray(rows, cols);
        const name = `RG Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('setRGPaletteBtn').addEventListener('click', () => {
        //row, colパレットから取得
        const palette = paletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        paletteManager.clearPalettes();

        const colors = generateRGColorArray(rows, cols);
        const name = `RB Palette ${paletteManager.nextId}`;

        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addGBPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateGBColorArray(rows, cols);
        const name = `GB Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('setGBPaletteBtn').addEventListener('click', () => {

        //row, col入力
        // const rows = parseInt(document.getElementById('paletteRows').value);
        // const cols = parseInt(document.getElementById('paletteCols').value);

        //row, colパレットから取得
        const palette = paletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        paletteManager.clearPalettes();

        const colors = generateGBColorArray(rows, cols);
        const name = `GB Palette ${paletteManager.nextId}`;

        //これでもいいがIDがごちゃる
        // paletteManager.replaceColors(colors);

        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addBRPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateBRColorArray(rows, cols);
        const name = `BR Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('setBRPaletteBtn').addEventListener('click', () => {
        //row, colパレットから取得
        const palette = paletteManager.getCurrentPalette();
        const rows = palette.rowCount;
        const cols = palette.colCount;

        paletteManager.clearPalettes();

        const colors = generateBRColorArray(rows, cols);
        const name = `BR Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGBSplitPaletteButton').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = [
            ...generateRGColorArray(rows, cols),
            ...generateGBColorArray(rows, cols),
            ...generateBRColorArray(rows, cols)
        ];
        const name = `RGB Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows * 3, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addRGBSetPaletteButton').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const rgcolors = generateRGColorArray(rows, cols);
        const rgname = `RG Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, rgname, rgcolors);
        const gbcolors = generateGBColorArray(rows, cols);
        const gbname = `GB Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, gbname, gbcolors);
        const brcolors = generateBRColorArray(rows, cols);
        const brname = `BR Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, brname, brcolors);                
        paletteManager.updatePaletteDisplay();        
    
    });

    document.getElementById('addHSBPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);
        const colors = generateHSBColorArray(rows, cols);
        const name = `HSB Palette ${paletteManager.nextId}`;
        paletteManager.addPalette(rows, cols, 200, 200, name, colors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('addBlankPaletteBtn').addEventListener('click', () => {
        const rows = parseInt(document.getElementById('paletteRows').value);
        const cols = parseInt(document.getElementById('paletteCols').value);

        if (isNaN(rows) || isNaN(cols) || rows <= 0 || cols <= 0) {
            alert("行数と列数に有効な正の数を入力してください。");
            return;
        }

        const blankColors = Array(rows * cols).fill(new Color(255, 255, 255, 255));
        const name = `palette_${paletteManager.nextId}`;
        const newPaletteId = paletteManager.addPalette(rows, cols, 200, 200, name, blankColors);
        paletteManager.updatePaletteDisplay();
    });

    document.getElementById('paletteContainer').addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-palette-btn')) {
            const id = e.target.dataset.id;
            paletteManager.removePalette(id);
            paletteManager.updatePaletteDisplay();
        }
    });

    //#endregion Palette

    //#region Palette Size

    document.getElementById('updatePaletteCountSizeBtn').addEventListener('click', handleUpdatePaletteCountSize);
    document.getElementById('updatePaletteSizeBtn').addEventListener('click', handleUpdatePaletteSize);
    document.getElementById('updatePaletteCellSizeBtn').addEventListener('click', handleUpdatePaletteCellSize);
    document.getElementById('showPaletteGridLines').addEventListener('change', togglePaletteGridLines);
    document.getElementById('paletteGridLineOpacity').addEventListener('input', updatePaletteGridLineOpacity);

    //#endregion Palette Size



    //#region Grid Controls


    document.getElementById('gridTargetSelect').addEventListener('change', handleTargetChange);

    document.getElementById('newGridBtn').addEventListener('click', handleNewGrid);
    document.getElementById('deleteGridBtn').addEventListener('click', handleDeleteGrid);




    document.getElementById('isSquareCell').addEventListener('change', function() {
        grid.isSquareCell = this.checked;
    });
    document.getElementById('showGridLines').addEventListener('change', toggleGridLines);
    
    document.getElementById('gridLineOpacity').addEventListener('input', updateGridLineOpacity);

    document.getElementById('gridResizeButton').addEventListener('click', handleUpdateGridSize);
    document.getElementById('cellResizeButton').addEventListener('click', handleUpdateCellSize);

    document.getElementById('addRowColButton').addEventListener('click', handleAddRowCol);
    document.getElementById('cellResizeLTButton').addEventListener('click', handleUpdateGridCountSize);
    document.getElementById('anchorResizeButton').addEventListener('click', handleAnchorResizeGrid);

    // Ensure only one checkbox is checked in each direction selector
    document.querySelectorAll('.direction-selector').forEach(selector => {
        selector.addEventListener('change', (event) => {
            if (event.target.checked) {
                selector.querySelectorAll('input').forEach(checkbox => {
                    if (checkbox !== event.target) checkbox.checked = false;
                });
            }
        });
    });
    // Initialize with center checkbox checked for resize
    document.getElementById('resizeCenter').checked = true;

    //#endregion Grid Controls

    //#region Process

    document.getElementById('invertBtn').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            invertColors(targetObj);
        } else {
            alert('Please select a valid target (grid, layer, palette, or selection).');
        }
    });

    document.getElementById('colorScaleBtn').addEventListener('click', () => {
        const targetObj = getProcessSelectedTarget();
        if (targetObj) {
            const factor = parseFloat(document.getElementById('scaleParam').value);
            if (isNaN(factor)) {
                alert('Please enter a valid scale factor');
                return;
            }
            if (targetObj.type === 'layer') {
                //const layerIndex = layerManager.currentLayerIndex;
                grid.currentLayer.cells = grid.layers[layerIndex].cells.map(row => row.map(color => scaleColors([color], factor)[0]));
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
            //const layerIndex = layerManager.currentLayerIndex;
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
                row.map(color => reduceTopalette([color], palette.colors, includeWhite)[0])
            );
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => reduceTopalette([color], palette.colors, includeWhite)[0])
            // );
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
            //const layerIndex = layerManager.currentLayerIndex;
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => rotateColor(color, origin, angle1, angle2))
            // );
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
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
            // const layerIndex = layerManager.currentLayerIndex;
            // grid.layers[layerIndex].cells = grid.layers[layerIndex].cells.map(row =>
            //     row.map(color => rotateFunction(color, origin, angle))
            // );
            grid.currentLayer.cells = grid.currentLayer.cells.map(row =>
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

    //#endregion Process

    //#region Transform

    document.getElementById('translateBtn').addEventListener('click', () => {
        const dx = parseInt(document.getElementById('translateX').value);
        const dy = parseInt(document.getElementById('translateY').value);
        const target = getProcessSelectedTarget();
        if (target) {
            transformManager.translate(target, dx, dy);
            grid.draw();
        }
    });

    document.getElementById('scaleBtn').addEventListener('click', () => {
        const originX = parseInt(document.getElementById('scaleOriginX').value);
        const originY = parseInt(document.getElementById('scaleOriginY').value);
        const scaleX = parseFloat(document.getElementById('scaleX').value);
        const scaleY = parseFloat(document.getElementById('scaleY').value);
        const target = getProcessSelectedTarget();
        if (target) {
            transformManager.scale(target, originY, originX, scaleX, scaleY);
            grid.draw();
        }
    });

    document.getElementById('rotateBtn').addEventListener('click', () => {
        const grid = gridManager.getCurrentGrid();
        const originX = parseInt(document.getElementById('rotateOriginX').value);
        const originY = parseInt(document.getElementById('rotateOriginY').value);
        const angle = parseFloat(document.getElementById('rotateAngle').value) * Math.PI / 180;
        const target = getProcessSelectedTarget();
        if (target) {
            transformManager.rotate(grid, target, originY, originX, angle);
            grid.draw();
        }
    });

    document.getElementById('flipBtn').addEventListener('click', () => {
        const x1 = parseInt(document.getElementById('flipX1').value);
        const y1 = parseInt(document.getElementById('flipY1').value);
        const x2 = parseInt(document.getElementById('flipX2').value);
        const y2 = parseInt(document.getElementById('flipY2').value);
        const target = getProcessSelectedTarget();
        if (target) {
            transformManager.flip(target, x1, y1, x2, y2);
            grid.draw();
        }
    });

    document.getElementById('deleteSelectionBtn').addEventListener('click', () => {
        grid.deleteSelection();
    });
    // JavaScript にイベントリスナーを追加
    document.getElementById('copySelectionBtn').addEventListener('click', () => {
        grid.copiedSelection = grid.selectionManager.copySelection();
    });

    document.getElementById('pasteSelectionBtn').addEventListener('click', () => {
        if (grid.copiedSelection) {
            const targetRow = parseInt(prompt("Enter target row:", "0"));
            const targetCol = parseInt(prompt("Enter target column:", "0"));
            grid.selectionManager.pasteSelection(grid.copiedSelection, targetRow, targetCol);
        }
    });

    //#endregion Transform

    document.querySelectorAll('.toolSelectButton').forEach(btn => {
        btn.addEventListener('click', (event) => {
            const clickedButton = event.currentTarget;
            //カスタムデータ属性
            const toolName = clickedButton.dataset.tool;
            toolManager.setCurrentTool(toolName);

            //CSSのtoggle, CurrentToolのdisplay
            toolManager.updateToolButtonStates();
        });
    });

    document.getElementById('clearSelectionBtn').addEventListener('click', () => {
        grid.selectionManager.clearSelection();
        grid.draw();        
    });    

}//initHandler
