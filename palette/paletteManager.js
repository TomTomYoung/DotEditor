class PaletteManager {

    constructor() {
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

    addPalette(rowCount, colCount, canvasWidth, canvasHeight, name, colors) {
        // const id = `palette_${this.nextId++}`;
        const newPalette = new Palette(rowCount, colCount, canvasWidth, canvasHeight);
        const id = newPalette.id;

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

    // clearPaletteControlsUI() {
    //     document.getElementById('paletteWidth').value = '';
    //     document.getElementById('paletteHeight').value = '';
    //     document.getElementById('paletteRows').value = '';
    //     document.getElementById('paletteCols').value = '';
    // }

    // updatePaletteControlsUI(palette) {
    //     if (!palette) return;
    //     document.getElementById('paletteWidth').value = palette.width;
    //     document.getElementById('paletteHeight').value = palette.height;
    //     document.getElementById('paletteRows').value = palette.rowCount;
    //     document.getElementById('paletteCols').value = palette.colCount;
    // }




    updatePaletteSizeInputs(palette) {
        document.getElementById('paletteRowInput').value = palette.rowCount;
        document.getElementById('paletteColInput').value = palette.colCount;
        document.getElementById('paletteWidth').value = palette.width;
        document.getElementById('paletteHeight').value = palette.height;
        document.getElementById('paletteCellWidth').value = (palette.width / palette.colCount).toFixed(2);
        document.getElementById('paletteCellHeight').value = (palette.height / palette.rowCount).toFixed(2);
    }



}
