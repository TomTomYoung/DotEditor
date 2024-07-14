


class Palette {
    constructor(rowCount, colCount, width, height) {

        this.toolManager = ToolManager.getInstance();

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

        this.canvas.addEventListener('click', this.handleClick.bind(this));
    }


    //#region props
    get width(){
        return this.canvas.width;
    }
    set width(value){
        this.canvas.width=value;
    }

    get height(){
        return this.canvas.height;
    }
    set height(value){
        this.canvas.height=value;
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

    //#region row/col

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
        this.canvas.width = oldCellWidth*newColCount;
        this.canvas.height = oldCellHeight*newRowCount;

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

    handleClick(x, y) {
        const col = Math.floor(x / this.cellWidth);
        const row = Math.floor(y / this.cellHeight);
        const index = row * this.colCount + col;
        if (index < this.colors.length) {
            const selectedColor = this.colors[index];
            this.toolManager.setCurrentColor(selectedColor);
            document.getElementById('colorPicker').value = colorToHex(selectedColor);

            // 色が選択されたことを通知するカスタムイベントを発火
            const event = new CustomEvent('colorSelected', { detail: selectedColor });
            document.dispatchEvent(event);
        }
    }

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

    get currentPaletteIndex(){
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

            // console.log("width : " + palette.canvas.width);
            // console.log("height : " + palette.canvas.height);
            // console.log("domwidth : " + domCanvas.width);
            // console.log("domheight : " + domCanvas.height);                        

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




