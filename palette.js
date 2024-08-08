



class StampPalette {
    constructor(rowCount, colCount, cellWidth, cellHeight) {
        this.rowCount = rowCount;
        this.colCount = colCount;
        this.cellWidth = cellWidth;
        this.cellHeight = cellHeight;
        this.stamps = Array(rowCount * colCount).fill(null);
        this.canvas = document.createElement('canvas');
        this.canvas.width = colCount * cellWidth;
        this.canvas.height = rowCount * cellHeight;
        this.ctx = this.canvas.getContext('2d');
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', this.handleClick.bind(this));
    }

    setStamp(index, stampData) {
        this.stamps[index] = stampData;
        this.drawThumbnail(index);
    }

    drawThumbnail(index) {
        const stampData = this.stamps[index];
        if (!stampData) return;

        const row = Math.floor(index / this.colCount);
        const col = index % this.colCount;
        const thumbnailCanvas = document.createElement('canvas');
        thumbnailCanvas.width = this.cellWidth;
        thumbnailCanvas.height = this.cellHeight;
        const thumbnailCtx = thumbnailCanvas.getContext('2d');

        const stampRows = stampData.length;
        const stampCols = stampData[0].length;
        const cellWidth = this.cellWidth / stampCols;
        const cellHeight = this.cellHeight / stampRows;

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const color = stampData[i][j];
                thumbnailCtx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
                thumbnailCtx.fillRect(j * cellWidth, i * cellHeight, cellWidth, cellHeight);
            }
        }

        this.ctx.drawImage(thumbnailCanvas, col * this.cellWidth, row * this.cellHeight);
    }

    handleClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        const index = row * this.colCount + col;

        if (this.stamps[index]) {
            let currentTool = null;
            const toolManager = ToolManager.getInstance();
            if (toolManager) {                
                currentTool = toolManager.getCurrentTool();
            }
            if (currentTool instanceof StampTool) {                
                currentTool.setStampData(this.stamps[index]);
            }
        }
    }

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}


class Palette {
    constructor(rowCount, colCount, width, height) {

        this.toolManager = ToolManager.getInstance();

        //このキャンバス自体はイベントを発火できないので注意
        //DOMキャンバスからイベントを転送すること
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext("2d");

        this.rowCount = rowCount;
        this.colCount = colCount;
        // this.cellWidth = width / this.colCount;
        // this.cellHeight = height / this.rowCount;

        this.colors = [];

        this.isSquareCell = true;

        //実Canvasにだけ登録しても意味ない
        //DOM Canvas側に登録すること
        //現状DOM Canvas側からイベントを転送してきてるので動く
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        this.canvas.addEventListener('contextmenu', this.handleContextMenu.bind(this));
    }


    //#region props

    get width() {
        return this.canvas.width;
    }
    set width(value) {
        this.canvas.width = value;
    }

    get height() {
        return this.canvas.height;
    }
    set height(value) {
        this.canvas.height = value;
    }

    // get cellWidth(){
    //     return this.width/this.colCount;
    // }
    // get cellHeight(){
    //     return this.height/this.rowCount;
    // }

    get cellWidth() {
        if (this.isSquareCell) {
            return Math.min(this.width / this.colCount, this.height / this.rowCount);
        }
        return this.width / this.colCount;
    }

    get cellHeight() {
        if (this.isSquareCell) {
            return Math.min(this.width / this.colCount, this.height / this.rowCount);
        }
        return this.height / this.rowCount;
    }

    //#endregion

    //#region add remove row/col

    //末尾に追加
    addRow(addCount = 1) {
        const newRowColors = Array(this.colCount * addCount).fill(new Color(255, 255, 255, 255));
        this.colors = [...this.colors, ...newRowColors];
        this.rowCount += addCount;
        this.draw();
    }
    //末尾に追加
    //二次元構造を維持
    //色配列に定点ごとに追加する
    addCol(addCount = 1) {
        const newColors = [];
        for (let i = 0; i < this.colors.length; i++) {
            newColors.push(this.colors[i]);
            if ((i + 1) % this.colCount === 0) {
                for (let j = 0; j < addCount; j++) {
                    newColors.push(new Color(255, 255, 255, 255)); // 白色を追加
                }
            }
        }
        this.colCount += addCount;
        this.colors = newColors;
        this.draw();
    }

    addRowCol(addRowCount, addColCount) {
        this.addRow(addRowCount);
        this.addCol(addColCount);
    }

    insertRow(rowIndex, addCount = 1) {
        const newRowColors = Array(this.colCount * addCount).fill(new Color(255, 255, 255, 255));
        this.colors.splice(rowIndex * this.colCount, 0, ...newRowColors);
        this.rowCount += addCount;
        this.draw();
    }

    insertCol(colIndex, addCount = 1) {
        const newColors = [];
        for (let i = 0; i < this.colors.length; i++) {
            if (i % this.colCount === colIndex) {
                for (let j = 0; j < addCount; j++) {
                    newColors.push(new Color(255, 255, 255, 255)); // 白色を挿入
                }
            }
            newColors.push(this.colors[i]);
        }
        this.colCount += addCount;
        this.colors = newColors;
        this.draw();
    }

    removeRow(rowIndex, removeCount = 1) {
        const startIndex = rowIndex * this.colCount;
        const endIndex = startIndex + (removeCount * this.colCount);
        this.colors.splice(startIndex, endIndex - startIndex);
        this.rowCount -= removeCount;
        this.draw();
    }

    removeCol(colIndex, removeCount = 1) {
        const newColors = this.colors.filter((_, index) => {
            const col = index % this.colCount;
            return col < colIndex || col >= colIndex + removeCount;
        });
        this.colCount -= removeCount;
        this.colors = newColors;
        this.draw();
    }
    //#endregion

    //#region resize

    //パレットの二次元構造を維持したresize
    //二次元構造を維持しない、とは。
    //色配列の要素数を単純に変更するresizeで、これは
    //簡単にいうとパレットの色がずれる。
    //また、DOMPaletteのCanvasには関与しないため注意が必要。
    resizeGridCount(newRowCount, newColCount) {
        // 現在の行数と列数を保存
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;
        const oldCellWidth = this.cellWidth;
        const oldCellHeight = this.cellHeight;

        // 行数の調整
        if (newRowCount > oldRowCount) {
            // 行を追加
            this.addRow(newRowCount - oldRowCount);
        } else if (newRowCount < oldRowCount) {
            // 行を削除
            this.removeRow(newRowCount, oldRowCount - newRowCount);
        }

        // 列数の調整
        if (newColCount > oldColCount) {
            // 列を追加
            this.addCol(newColCount - oldColCount);
        } else if (newColCount < oldColCount) {
            // 列を削除
            this.removeCol(newColCount, oldColCount - newColCount);
        }

        // 新しいサイズに合わせてcanvasを調整
        this.canvas.width = oldCellWidth * newColCount;
        this.canvas.height = oldCellHeight * newRowCount;

        // this.パレットを再描画
        this.draw();
    }

    //row, colはデータ構造に関係なく、
    //パレットに必要なのは色配列のサイズである。
    //draw時はcolのみ必要。
    resizeColorArray(newRowCount, newColCount, newWidth, newHeight) {

        const oldColors = this.colors;
        // this.rowCount = newRowCount;
        // this.colCount = newColCount;
        // this.colors = Array(this.rowCount * this.colCount).fill(new Color(255, 255, 255, 255));

        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.colors = Array(this.rowCount * this.colCount).fill(new Color(255, 255, 255, 255));

        // 古い色データを可能な限り保持
        for (let i = 0; i < Math.min(this.colors.length, oldColors.length); i++) {
            this.colors[i] = oldColors[i];
        }

        // this.cellWidth = this.canvas.width / this.colCount;
        // this.cellHeight = this.canvas.height / this.rowCount;

        this.draw(); // パレットを再描画
    }

    //#endregion resize

    setColors(colors) {
        this.colors = colors.slice(0, this.rowCount * this.colCount);
        this.draw();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        //canvas
        for (let i = 0; i < this.colors.length; i++) {
            const row = Math.floor(i / this.colCount);
            const col = i % this.colCount;
            const color = this.colors[i];

            this.ctx.fillStyle = `rgb(${color.r},${color.g},${color.b})`;
            this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
        }

        //line
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.colCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellWidth, 0);
            this.ctx.lineTo(i * this.cellWidth, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i <= this.rowCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellHeight);
            this.ctx.lineTo(this.canvas.width, i * this.cellHeight);
            this.ctx.stroke();
        }
    }

    //#region handle
    
    //DOMパレットにイベントリスナを登録し、そこから転送しないと機能しない
    handleContextMenu(e) {
        e.preventDefault();  // コンテキストメニューの表示を防ぐ
        return false;
    }

    //DOMパレットにイベントリスナを登録し、そこから転送しないと機能しない
    handleClick(x, y) {
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        const index = row * this.colCount + col;
        if (index < this.colors.length) {
            const selectedColor = this.colors[index];
            this.toolManager.setCurrentColor(selectedColor);
            document.getElementById('colorPicker').value = colorToHex(selectedColor);
            toolManager.updateCurrentToolDisplay();

            // 色が選択されたことを通知するカスタムイベントを発火
            const event = new CustomEvent('colorSelected', { detail: selectedColor });
            document.dispatchEvent(event);
        }
    }

    //#endregion handle

    appendTo(container) {
        container.appendChild(this.canvas);
    }

}//Palette

class PaletteManager {

    constructor() {

        // console.log("ok");

        if (PaletteManager.instance) {
            return PaletteManager.instance;
        }
        this.palettes = [];
        this.nextId = 1;
        this.currentPaletteId = null;
        PaletteManager.instance = this;
    }

    static getInstance() {
        if (!PaletteManager.instance) {
            PaletteManager.instance = new PaletteManager();
        }
        return PaletteManager.instance;
    }

    get currentPaletteIndex() {
        return this.palettes.indexOf(this.getCurrentPalette());
    }

    getPalette(id) {
        return this.palettes.find(p => p.id === id)?.palette;
    }

    setCurrentPalette(id) {
        if (this.palettes.some(p => p.id === id)) {
            this.currentPaletteId = id;
        }
    }

    getCurrentPalette() {
        return this.getPalette(this.currentPaletteId);
    }

    addPalette(rowCount, colCount, w, h, name, colors) {
        const id = `palette_${this.nextId++}`;
        const newPalette = new Palette(rowCount, colCount, w, h);

        //drawもやる
        newPalette.setColors(colors);

        this.palettes.push({ id, name, palette: newPalette });
        if (this.currentPaletteId === null) {
            this.currentPaletteId = id;
        }
        return id;
    }

    addBlankPalette(rowCount, colCount, w, h, name) {
        const blankColors = Array(rowCount * colCount).fill(new Color(255, 255, 255, 255));
        return this.addPalette(rowCount, colCount, w, h, name, blankColors);
    }

    removePalette(id) {
        this.palettes = this.palettes.filter(p => p.id !== id);
        if (this.currentPaletteId === id) {
            this.currentPaletteId = this.palettes.length > 0 ? this.palettes[0].id : null;
        }
    }

    addColorsToPalette(colors) {
        const currentPalette = this.getCurrentPalette();
        if (currentPalette) {
            const newColors = [...currentPalette.colors, ...colors];
            currentPalette.setColors(newColors);
        }
    }

    replaceColors(colors) {
        const currentPalette = this.getCurrentPalette();
        if (currentPalette) {
            currentPalette.setColors(colors);
        }
    }

    clearPalettes() {
        this.palettes = [];
        this.currentPaletteId = null;
    }

    //DOMとしてのPalette
    createDOMPalette(id, name, width = 200, height = 200) {
        const domPalette = document.createElement('div');
        domPalette.className = 'palette-item';
        domPalette.style.display = 'flex';
        domPalette.style.flexDirection = 'column';
        domPalette.style.alignItems = 'center'; // 中央揃え

        const h4 = document.createElement('h4');
        h4.textContent = name;
        h4.style.margin=0;
        domPalette.appendChild(h4);

        const canvas = document.createElement('canvas');
        canvas.className = 'palette-canvas';//このCSSによってstyle.width, style.heightが設定される。
        canvas.width = width;
        canvas.height = height;
        canvas.dataset.id = id;
        domPalette.appendChild(canvas);

        const button = document.createElement('button');
        button.className = 'remove-palette-btn';
        button.dataset.id = id;
        button.textContent = 'Remove';
        domPalette.appendChild(button);

        return domPalette;
    }

    //managerからパレットを取り出し、新規にCanvasを含むDOMを作成して
    //そこにパレットからCanvasをコピー、DOMをコンテナに突っ込んでいく
    updatePaletteDisplay() {
        const container = document.getElementById('paletteContainer');
        container.innerHTML = '';
        this.palettes.forEach(({ id, name, palette }) => {

            //表示用DOMCanvas
            const newDOMPalette = this.createDOMPalette(id, name, palette.canvas.width, palette.canvas.height);
            container.appendChild(newDOMPalette);

            const domCanvas = newDOMPalette.querySelector('canvas');
            domCanvas.getContext('2d').drawImage(palette.canvas, 0, 0);

            //CSSをパレットに合わせる場合
            domCanvas.style.width = `${palette.canvas.width}px`;
            domCanvas.style.height = `${palette.canvas.height}px`;

            // チェックボックスを追加
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = id === this.currentPaletteId;
            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    this.setCurrentPalette(id);
                    this.updatePaletteDisplay(); // 他のチェックボックスの状態を更新
                }
            });
            newDOMPalette.insertBefore(checkbox, newDOMPalette.firstChild);

            // 表示用のCanvasにイベントリスナーを追加
            domCanvas.addEventListener('click', (event) => {
                const rect = domCanvas.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                // クリックイベントをPaletteオブジェクトに渡す
                palette.handleClick(x, y);
            });

            domCanvas.addEventListener('contextmenu', (e) => palette.handleContextMenu(e));
        });
    }


}

//パレット生成
function generateRGColorArray(rRowCount, gColCount) {
    const colorArray = [];
    for (let r = 0; r < rRowCount; r++) {
        for (let g = 0; g < gColCount; g++) {
            const rValue = Math.round((r / (rRowCount - 1)) * 255);
            const gValue = Math.round((g / (gColCount - 1)) * 255);
            colorArray.push(createColorObject(rValue, gValue, 0));
        }
    }
    return colorArray;
}
//パレット生成
function generateGBColorArray(gRowCount, bColCount) {
    const colorArray = [];
    for (let g = 0; g < gRowCount; g++) {
        for (let b = 0; b < bColCount; b++) {
            const gValue = Math.round((g / (gRowCount - 1)) * 255);
            const bValue = Math.round((b / (bColCount - 1)) * 255);
            colorArray.push(createColorObject(0, gValue, bValue));
        }
    }
    return colorArray;
}
//パレット生成
function generateBRColorArray(bRowCount, rColCount) {
    const colorArray = [];
    for (let b = 0; b < bRowCount; b++) {
        for (let r = 0; r < rColCount; r++) {
            const bValue = Math.round((b / (bRowCount - 1)) * 255);
            const rValue = Math.round((r / (rColCount - 1)) * 255);
            colorArray.push(createColorObject(rValue, 0, bValue));
        }
    }
    return colorArray;
}



//#region パレット
// HSBからRGBに変換する関数（既存のhsbToRgb関数を使用）

function generateHSBColorArray(hueCount, saturationCount) {
    const colorArray = [];
    for (let h = 0; h < hueCount; h++) {
        for (let s = 0; s < saturationCount; s++) {
            const hue = (h / (hueCount - 1)) * 360;
            const saturation = (s / (saturationCount - 1)) * 100;
            const [r, g, b] = hsbToRgb(hue, saturation, 100);
            colorArray.push(new Color(r, g, b));
        }
    }
    return colorArray;
}


//#region ノイズ

// 一次元ガウスノイズを生成する関数(ボックスミュラー)
// 二つの独立した一様分布の乱数 $U_1$ と $U_2$ を生成します（コードでは Math.random() を使用）。
// これらを用いて、標準正規分布（平均0、分散1）に従う乱数 $Z_0$ を生成します。
// 最後に、所望の平均 $\mu$ と標準偏差 $\sigma$ に調整します。
function generateGaussianNoise(mean, stdDev) {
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
function generateGaussianArray(mean, stdDev, length) {
    const noiseArray = [];
    for (let i = 0; i < length; i++) {
        noiseArray.push(generateGaussianNoise(mean, stdDev));
    }
    return noiseArray;
}
//ヒスト化
function toHistogram(data) {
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

function createHistogram(data, numBins) {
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
function normalizeArray(array) {
    const min = Math.min(...array);
    const max = Math.max(...array);

    return array.map(value => (value - min) / (max - min));
}

//#region ガウス亜種

//出力0-1線形変換
// 簡単で計算が速い
// -3 から +3 の範囲を 0 から 1 にマッピング
// 範囲外の値はクリッピングされる
function gaussianTo01Linear(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return Math.max(0, Math.min(1, (noise + 3) / 6));
}

//累積分布関数
// 統計的に正確な変換
// 常に0-1の範囲に収まる
// 計算コストが少し高い
function gaussianTo01CDF(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 0.5 * (1 + erf((noise - mean) / (stdDev * Math.sqrt(2))));
}

// Error function (erf) approximation
function erf(x) {
    const sign = (x >= 0) ? 1 : -1;
    const t = 1.0 / (1.0 + 0.3275911 * Math.abs(x));
    const y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sign * y;
}

//タンジェント
// 滑らかな変換
// 常に0-1の範囲に収まる
// 中央付近の変化が線形変換よりも大きい
function gaussianTo01Tan(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 0.5 + Math.atan(noise / 2) / Math.PI;
}

//シグモイド
// S字カーブの変換
// 常に0-1の範囲に収まる
// 中央付近の変化が大きく、端の方が緩やか
function gaussianTo01Sigmoid(mean, stdDev) {
    const noise = generateGaussianNoise(mean, stdDev);
    return 1 / (1 + Math.exp(-noise));
}

//#endregion

//#endregion

// ランダムな色配列を生成する関数
function generateRandomColorArray(count) {
    return Array(count).fill().map(() => new Color(
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256),
        Math.floor(Math.random() * 256)
    ));
}

// 一次元色配列にガウスノイズを適用する関数
function applyGaussianNoiseToColorArray(colors, stdDev) {
    return colors.map(color => new Color(
        Math.max(0, Math.min(255, Math.round(color.r + generateGaussianNoise(0, stdDev)))),
        Math.max(0, Math.min(255, Math.round(color.g + generateGaussianNoise(0, stdDev)))),
        Math.max(0, Math.min(255, Math.round(color.b + generateGaussianNoise(0, stdDev))))
    ));
}

//数式準拠
function gauss2D(x, y, centerX, centerY, sigma) {
    const dx = x - centerX;
    const dy = y - centerY;
    const exponent = -(dx * dx + dy * dy) / (2 * sigma * sigma);
    return Math.exp(exponent);
}

function applyGaussian2DNoiseToColorArray(rows, cols, centerX, centerY, sigma) {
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
function generatePerlinNoise1D(size, octaves = 4, persistence = 0.5) {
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
function generatePerlinNoise2D(width, height, octaves = 4, persistence = 0.5) {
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
function generateGaussianRGBPalette(rows, cols, mean, stdDev, applyToR, applyToG, applyToB) {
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


function generateRGPlaneWithGaussianHistB(rows, cols, bMean = 128, bStdDev = 50) {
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
function generateRGPlaneWithGaussianHist(rows, cols, mean = 128, stdDev = 50, applyToR, applyToG, applyToB) {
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


// function generateRGPlaneWithGaussianHistB2D(rows, cols, meanVector, covMatrix) {
//     // 二次元ガウシアンノイズを生成
//     const bValues2D = normalize2DArray(toHistogram2D(generate2DGaussianArray(meanVector, covMatrix, rows, cols)));

//     const numBins = rows * cols;

//     const min = Math.min(...bValues2D);
//     const max = Math.max(...bValues2D);
//     const binWidth = (max - min) / numBins;
//     const histogram = Array(numBins).fill(0);

//     bValues2D.forEach(value => {
//         const binIndex = Math.min(
//             numBins - 1,
//             Math.floor((value - min) / binWidth)
//         );
//         histogram[binIndex]++;
//     });

//     const normalizedHistogram = histogram.map(value => (value - Math.min(...histogram)) / (Math.max(...histogram) - Math.min(...histogram)));

//     // 正規化されたヒストグラムを使用してカラー配列を生成
//     const colors = [];
//     let index = 0;

//     for (let r = 0; r < rows; r++) {
//         for (let c = 0; c < cols; c++) {
//             const rValue = Math.round((r / (rows - 1)) * 255);
//             const gValue = Math.round((c / (cols - 1)) * 255);
//             const bValue = 255 * normalizedHistogram[index++];
//             colors.push(new Color(rValue, gValue, bValue));
//         }
//     }

//     return colors;
// }

// document.getElementById('addRGPlaneGaussianHistB2DPaletteBtn').addEventListener('click', () => {
//     const rows = parseInt(document.getElementById('paletteRows').value);
//     const cols = parseInt(document.getElementById('paletteCols').value);
//     const meanVector = [128, 128]; // Bチャンネルの平均値（0-255の範囲で調整可能）
//     const covMatrix = [[50, 0], [0, 50]]; // Bチャンネルの共分散行列

//     const colors = generateRGPlaneWithGaussianHistB2D(rows, cols, meanVector, covMatrix);
//     const name = `RG Plane with Gaussian Hist B Palette ${paletteManager.nextId}`;
//     paletteManager.addPalette(rows, cols, 200, 200, name, colors);
//     updatePaletteDisplay();
// });

// function generateRGPlaneWithGaussianHistB2D(rows, cols, meanVector, covMatrix) {
//     // 二次元ガウシアンノイズを生成し、ヒストグラム化して正規化
//     const gaussianNoise = generate2DGaussianArray(meanVector, covMatrix, rows, cols);
//     const histogram = toHistogram2D(gaussianNoise);
//     const normalizedHistogram = normalize2DArray([histogram])[0]; // 2D配列として正規化し、1D配列に戻す

//     // 正規化されたヒストグラムを使用してカラー配列を生成
//     const colors = [];
//     let index = 0;

//     for (let r = 0; r < rows; r++) {
//         for (let c = 0; c < cols; c++) {
//             const rValue = Math.round((r / (rows - 1)) * 255);
//             const gValue = Math.round((c / (cols - 1)) * 255);
//             const bValue = Math.round(normalizedHistogram[index % normalizedHistogram.length] * 255);
//             colors.push(new Color(rValue, gValue, bValue));
//             index++;
//         }
//     }

//     return colors;
// }

// document.getElementById('addRGPlaneGaussianHistB2DPaletteBtn').addEventListener('click', () => {
//     const rows = parseInt(document.getElementById('paletteRows').value);
//     const cols = parseInt(document.getElementById('paletteCols').value);
//     const meanVector = [128, 128]; // Bチャンネルの平均値（0-255の範囲で調整可能）
//     const covMatrix = [[2500, 0], [0, 2500]]; // Bチャンネルの共分散行列 (50^2 = 2500)

//     const colors = generateRGPlaneWithGaussianHistB2D(rows, cols, meanVector, covMatrix);
//     const name = `RG Plane with Gaussian Hist B Palette ${paletteManager.nextId}`;
//     paletteManager.addPalette(rows, cols, 200, 200, name, colors);
//     updatePaletteDisplay();
// });

function generateRGPlaneWithGaussianHistB2D(rows, cols, centerR, centerG, sigma) {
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




