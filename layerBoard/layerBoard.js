

//#region Primitive Context

class CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        this.id = id || `canvasBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        //#region CanvasおよびDOMをもつ

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.id = 'canvas_'+this.id;
        this.ctx = this.canvas.getContext("2d");

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = '400px'; // 幅を指定
        this.canvasContainer.style.height = '400px'; // 高さを指定
        this.canvasContainer.appendChild(this.canvas);
        this.canvasContainer.id = 'canvasContainer_'+this.id;

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        //#endregion DOM
    }

    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }  
    
    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }    

    resize(newWidth, newHeight) {
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.canvasContainer.style.width = newWidth + 'px';
        this.canvasContainer.style.height = newHeight + 'px';
    }

    destroy() {

        //inputmanagerやwindowにも補足される

        this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
        this.canvas.remove();
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }
        this.ctx = null;
        this.canvas = null;
        this.canvasContainer = null;
    }    

    //LayerBoardを捕捉してるDOMとかの更新
    static updateDOM(layerBoard){
    }    
}

class WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        this.id = id || `webglBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.id = 'webgl_' + this.id;

        this.gl = this.canvas.getContext('webgl');
        if (!this.gl) {
            console.error('WebGL not supported, falling back on experimental-webgl');
            this.gl = this.canvas.getContext('experimental-webgl');
        }

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = `${canvasWidth}px`;
        this.canvasContainer.style.height = `${canvasHeight}px`;
        this.canvasContainer.appendChild(this.canvas);
        this.canvasContainer.id = 'canvasContainer_' + this.id;
    }

    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }  

    resize(newWidth, newHeight) {
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.canvasContainer.style.width = newWidth + 'px';
        this.canvasContainer.style.height = newHeight + 'px';
    }

    destroy() {
        this.canvas.remove();
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }
        this.gl = null;
        this.canvas = null;
        this.canvasContainer = null;
    }
}

class AudioBoard {
    constructor(id) {
        this.id = id || `audioBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        this.audioContainer = document.createElement('div');
        this.audioContainer.id = 'audioContainer_' + this.id;

        // Audio nodes setup can go here
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
    }

    playTone(frequency, duration) {
        const oscillator = this.audioContext.createOscillator();
        oscillator.frequency.value = frequency;
        oscillator.connect(this.gainNode);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    destroy() {
        this.audioContext.close();
        if (this.audioContainer.parentNode) {
            this.audioContainer.parentNode.removeChild(this.audioContainer);
        }
        this.audioContext = null;
        this.audioContainer = null;
    }
}

class SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        this.id = id || `svgBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.svgNamespace = "http://www.w3.org/2000/svg";
        this.svg = document.createElementNS(this.svgNamespace, "svg");
        this.svg.setAttribute("width", svgWidth);
        this.svg.setAttribute("height", svgHeight);
        this.svg.setAttribute("id", "svg_" + this.id);

        this.svgContainer = document.createElement('div');
        this.svgContainer.style.width = `${svgWidth}px`;
        this.svgContainer.style.height = `${svgHeight}px`;
        this.svgContainer.appendChild(this.svg);
        this.svgContainer.id = 'svgContainer_' + this.id;
    }

    createRectangle(x, y, width, height, color) {
        const rect = document.createElementNS(this.svgNamespace, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", width);
        rect.setAttribute("height", height);
        rect.setAttribute("fill", color);
        this.svg.appendChild(rect);
    }

    destroy() {
        this.svg.remove();
        if (this.svgContainer.parentNode) {
            this.svgContainer.parentNode.removeChild(this.svgContainer);
        }
        this.svg = null;
        this.svgContainer = null;
    }
}

//#endregion Primitive Context


//Layerを持つ
class LayerBoard extends CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        super(canvasWidth, canvasHeight, id);
        this.id = id || `layerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();

        //layersを持つことがLayerBoardの意味
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw(){}
}//LayerBoard

//Sceneを持つ
//SceneはLayerも持てる
class SceneBoard extends CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        super(canvasWidth, canvasHeight, id);
        this.id = id || `sceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();

        //layersを持つことがLayerBoardの意味
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get Scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render(){}

}//LayerBoard


class WebGLLayerBoard extends WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = id || `webglLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw() {
        // WebGLを用いて描画処理を行う
    }
}

class WebGLSceneBoard extends WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = id || `webglSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render() {
        // WebGLを用いてシーンをレンダリングする
    }
}

class SVGLayerBoard extends SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        super(svgWidth, svgHeight, id);
        this.id = id || `svgLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw() {
        // SVGを用いて描画処理を行う
    }
}

class SVGSceneBoard extends SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        super(svgWidth, svgHeight, id);
        this.id = id || `svgSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render() {
        // SVGを用いてシーンをレンダリングする
    }
}

class AudioLayerBoard extends AudioBoard {
    constructor(id) {
        super(id);
        this.id = id || `audioLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    playSound() {
        // オーディオを再生する処理
    }
}

class AudioSceneBoard extends AudioBoard {
    constructor(id) {
        super(id);
        this.id = id || `audioSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    playSceneSound() {
        // シーンに関連するオーディオを再生する処理
    }
}




class GridLayerBoard extends LayerBoard{
    static indexCount = 0;
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, id);

        this.indexId = `grid${GridLayerBoard.indexCount}`;  
        GridLayerBoard.indexCount++;
        //this.id = id || `grid_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.id = 'grid_' + this.id;

        this.boardType = 'grid';
        this.classIdentifier = 'layerBoard';

        //#region Manager

        // this.toolManager = ToolManager.getInstance();
        // this.layerManager = LayerManager.getInstance();

        //(Grid, Cnavas), LayerManager>>LayerGroup>>Layer

        //Grid単位
        this.viewManager = new ViewManager();        
        this.viewManager.updateViewportInfo(this);
        //this.viewManager.updateViewportInfoById();

        //Layer単位
        this.transformManager = new TransformManager();        
        this.selectionManager = new SelectionManager();
        //this.copiedSelection = null;
        this.ioManager = new IOManager();   

        //#endregion Manager
        
        //#region CanvasおよびDOMをもつ

        // this.canvas = document.createElement('canvas');
        // this.canvas.width = canvasWidth;
        // this.canvas.height = canvasHeight;
        // this.canvas.id = 'canvas_'+this.id;
        // this.ctx = this.canvas.getContext("2d");

        // this.canvasContainer = document.createElement('div');
        // this.canvasContainer.style.width = '400px'; // 幅を指定
        // this.canvasContainer.style.height = '400px'; // 高さを指定
        // this.canvasContainer.appendChild(this.canvas);
        // this.canvasContainer.id = 'canvasContainer_'+this.id;

        // this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        //#endregion DOM

        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = canvasWidth / this.colCount;
        this._cellHeight = canvasHeight / this.rowCount;
        
        this.cellInitColor = new Color(255, 255, 255, 0);

        this.onGridLine = true;
        this.gridLineColor = '#000000';
        this.gridLineWidth = 1;
        this.isSquareCell = true;

        this.dirtyRegion = new Set();

        this.history = [];
        this.historyIndex = -1;
        
        this.layerManager.layerFactory.createGridDataLayer(this, rowCount, colCount, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new GridDataLayer("Surface Layer", this.width, this.height, rowCount, colCount);
    }

    destroy() {
        // イベントリスナーの削除
        this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
        
        // キャンバスの削除
        this.canvas.remove();
        
        // キャンバスコンテナの削除
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }

        // マネージャーのクリーンアップ
        // if (this.layerManager) {
        //     // LayerManagerのクリーンアップ処理があれば呼び出す
        //     this.layerManager.cleanup();
        // }

        // if (this.selectionManager) {
        //     // SelectionManagerのクリーンアップ処理があれば呼び出す
        //     this.selectionManager.cleanup();
        // }

        // ViewManagerからこのグリッドのビューポートを削除
        ViewManager.getInstance().removeViewport(this.id);

        // その他のリソースの解放
        this.ctx = null;
        this.canvas = null;
        this.canvasContainer = null;
        //this.layerManager = null;
        //this.selectionManager = null;
        this.surfaceLayer = null;
        //this.ioManager = null;

        console.log(`Grid ${this.id} has been destroyed.`);
    }    

    //Img入力
    applyColorsFromImg(extractedColors, sourceImgWidth, sourceImgHeight, layerId = null) {
        const targetLayer = layerId !== null ? this.layerManager.findLayer(this, layerId) : this.layerManager.getCurrentLayer(this);

        if (!targetLayer) {
            throw new Error("Target layer not found");
        }

        for (let y = 0; y < sourceImgHeight; y++) {
            for (let x = 0; x < sourceImgWidth; x++) {
                const index = y * sourceImgWidth + x;
                const color = extractedColors[index];

                if (y < this.rowCount && x < this.colCount) {
                    targetLayer.cells[y][x] = color;
                }
            }
        }

        this.draw(); // グリッドを再描画
    }

    //#region get/set

    // get width() { return this.canvas.width; }
    // get height() { return this.canvas.height; }

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    get cellWidth() {
        return this.isSquareCell ? this.lowerEdge : this._cellWidth;
    }

    get cellHeight() {
        return this.isSquareCell ? this.lowerEdge : this._cellHeight;
    }

    get gridWidth() { return this.cellWidth * this.colCount; }
    get gridHeight() { return this.cellHeight * this.rowCount; }

    //#endregion get/set

    //#region add / insert/ remove

    addLayer(name = "") {
        const { newLayer, newLayerId } = this.layerManager.layerFactory.createGridDataLayer(this, this.rowCount, this.colCount, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newLayer, newLayerId };
    }

    insertLayer(index, name = "") {
        const { newLayer, newLayerId } = this.layerManager.layerFactory.createGridDataLayerAt(this, index, this.rowCount, this.colCount, name);
        this.draw();
        return { newLayer, newLayerId };
    }

    removeLayer(layerId) {
        this.layerManager.removeLayer(this, layerId);
        this.draw();
    }

    addLayerGroup(name = "") {
        const { newGroup, newGroupId } = this.layerManager.createLayerGroup(this, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newGroup, newGroupId };
    }

    insertLayerGroup(index, name = "") {
        const { newGroup, newGroupId } = this.layerManager.createLayerGroupAt(this, index, name);
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newGroup, newGroupId };
    }

    removeLayerGroup(groupId) {
        this.layerManager.removeLayer(this, groupId);
        this.draw();
        this.layerManager.updateLayerList(this);
    }    

    //#endregion add / insert/ remove

    getLayer(layerId) {
        return this.layerManager.findLayer(this, layerId);
    }

    setCurrentLayer(layerId) {
        this.layerManager.setCurrentLayer(this, this.layerManager.findLayer(this, layerId), layerId);
    }

    moveLayerUp(layerId) {
        this.layerManager.moveLayerUp(this, layerId);
        this.draw();
    }

    moveLayerDown(layerId) {
        this.layerManager.moveLayerDown(this, layerId);
        this.draw();
    }

    toggleLayerVisibility(layerId) {
        this.layerManager.toggleLayerVisibility(this, layerId);
        this.draw();
    }

    renameLayer(layerId, newName) {
        this.layerManager.renameLayer(this, layerId, newName);
    }


    //#region History

    applyAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.findLayer(this, action.layerId).cells[action.row][action.col] = action.newColor;
                this.dirtyRegion.add(`${action.row},${action.col}`);
                break;
        }
    }

    addToHistory(action) {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(action);
        this.historyIndex++;
    }

    undo() {
        if (this.historyIndex < 0) return;
        const action = this.history[this.historyIndex];
        this.revertAction(action);
        this.historyIndex--;
        this.draw();
        // this.updateGridOutput();
        GridLayerBoard.updateDOM(this);
    }

    redo() {
        if (this.historyIndex >= this.history.length - 1) return;
        this.historyIndex++;
        const action = this.history[this.historyIndex];
        this.applyAction(action);
        this.draw();
        // this.updateGridOutput();
        GridLayerBoard.updateDOM(this);
    }

    revertAction(action) {
        switch (action.type) {
            case 'setColor':
                this.layerManager.findLayer(this, action.layerId).cells[action.row][action.col] = action.oldColor;
                this.dirtyRegion.add(`${action.row},${action.col}`);
                break;
        }
    }

    //#endregion History

    //#region draw

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {       
        if (!this.isValidIndex(row, col)) return false;        
        if (this.selectionManager.getSelection(this).size > 0 && !this.selectionManager.isSelected(this, row, col)) return false;
        
        const action = {
            type: 'setColor',            
            layerId: this.layerManager.getCurrentLayerId(this),
            row, col,
            oldColor: this.layerManager.getCurrentLayer(this).cells[row][col],
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        //this.updateGridOutput();
        GridLayerBoard.updateDOM(this);
        this.draw();

        return true;
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        return this.layerManager.getCurrentLayer(this).cells[row][col];
    }

    clear() {
        this.ctx.fillStyle = `rgba(${this.cellInitColor.r},${this.cellInitColor.g},${this.cellInitColor.b},${this.cellInitColor.a / 255})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }    

    drawLayers(){
        this.layerManager.drawLayers(this, this.ctx);
    }

    // drawCell(row, col, color) {
    //     this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //     this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    // }

    drawGridLine(sx, sy, ex, ey) {
        this.ctx.strokeStyle = this.gridLineColor;
        this.ctx.lineWidth = this.gridLineWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy);
        this.ctx.lineTo(ex, ey);
        this.ctx.stroke();
    }

    drawGridLines() {
        const we = this.colCount * this.cellWidth;
        const he = this.rowCount * this.cellHeight;

        for (let row = 0; row <= this.rowCount; row++) {
            this.drawGridLine(0, row * this.cellHeight, we, row * this.cellHeight);
        }
        for (let col = 0; col <= this.colCount; col++) {
            this.drawGridLine(col * this.cellWidth, 0, col * this.cellWidth, he);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.viewManager.applyTransform(this, this.ctx);

        this.drawLayers();

        if (this.onGridLine) {
            this.drawGridLines();
        }
        

        // Surface layer drawing
        //this.surfaceLayer.draw(this.ctx, this);

        // for (let row = 0; row < this.rowCount; row++) {
        //     for (let col = 0; col < this.colCount; col++) {
        //         const color = this.surfaceLayer.cells[row][col];
        //         if (color.a > 0) {
        //             this.drawCell(row, col, color);
        //         }
        //     }
        // }

        this.viewManager.restoreTransform(this.ctx);
    }

    //#endregion draw

    setSurfaceAtIndex(row, col, color) {
        row = Math.floor(row);
        col = Math.floor(col);
    
        if (!this.isValidIndex(row, col)) return false; 
        this.surfaceLayer.cells[row][col] = color;
        return true;
    }    

    drawSelectionOverlay() {
        this.surfaceLayer.cells = Array(this.rowCount).fill().map(() => Array(this.colCount).fill(new Color(255, 255, 255, 0)));

        this.selectionManager.getSelection(this).selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.surfaceLayer.cells[row][col] = new Color(0, 0, 0, 128);
        });

        this.draw();
    }       

    //Surface系はdrawしない
    clearSurface(){
        this.surfaceLayer.clear();
        //this.draw();
    }



    resize(newWidth, newHeight, newRowCount, newColCount) {        
        const oldLayers = this.layers;
        const oldRowCount = this.rowCount;
        const oldColCount = this.colCount;

        this.rowCount = newRowCount;
        this.colCount = newColCount;
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this._cellWidth = newWidth / newColCount;
        this._cellHeight = newHeight / newRowCount;

        // surfaceLayerのリサイズ
        const newSurfaceLayer = new GridDataLayer("Surface Layer", this.width, this.height, newRowCount, newColCount);
        for (let r = 0; r < Math.min(oldRowCount, newRowCount); r++) {
            for (let c = 0; c < Math.min(oldColCount, newColCount); c++) {
                newSurfaceLayer.cells[r][c] = this.surfaceLayer.cells[r][c];
            }
        }
        this.surfaceLayer = newSurfaceLayer;

        this.layerManager.reset(this);

        const minRowCount = Math.min(oldRowCount, newRowCount);
        const minColCount = Math.min(oldColCount, newColCount);

        oldLayers.forEach(oldLayer => {
            const {newLayer, newLayerId} = this.layerManager.layerFactory.createGridDataLayer(this, newRowCount, newColCount, oldLayer.name);
            newLayer.blendMode = oldLayer.blendMode;
            newLayer.visible = oldLayer.visible;

            for (let r = 0; r < minRowCount; r++) {
                for (let c = 0; c < minColCount; c++) {
                    newLayer.cells[r][c] = oldLayer.cells[r][c];
                }
            }
        });

        this.dirtyRegion = new Set();
        for (let r = 0; r < this.rowCount; r++) {
            for (let c = 0; c < this.colCount; c++) {
                this.dirtyRegion.add(`${r},${c}`);
            }
        }

        this.draw();
        this.layerManager.updateLayerList(this);
        // this.updateGridOutput();
        GridLayerBoard.updateDOM(this);
    }

    deleteSelection() {

        const selection = this.selectionManager.getSelection(this);
        if (!selection) return;
        selection.forEach(cellKey => {
            const [row, col] = cellKey.split(',').map(Number);
            this.setColorAtIndex(row, col, new Color(255, 255, 255, 0));
        });
        this.draw();
    }    


    //#region DOM update

    static updateDOM(layerBoard) {
        const jsonOutput = layerBoard.ioManager.exportAsJson(layerBoard);
        const hexOutput = layerBoard.ioManager.exportAsHexArray(layerBoard);
        document.getElementById('jsonOutput').value = jsonOutput;
        document.getElementById('hexOutput').value = hexOutput;

        GridLayerBoard.updateGridSizeInputs(layerBoard);
        GridLayerBoard.updateGridSelector();        
    }

    static updateGridSizeInputs(grid) {
        document.getElementById('rowInput').value = grid.rowCount;
        document.getElementById('colInput').value = grid.colCount;
        document.getElementById('gridWidth').value = grid.width.toFixed(0);
        document.getElementById('gridHeight').value = grid.height.toFixed(0);
        document.getElementById('cellWidth').value = (grid.width / grid.colCount).toFixed(2);
        document.getElementById('cellHeight').value = (grid.height / grid.rowCount).toFixed(2);
    }    

    static updateGridSelector() {
        const gridSelector = document.getElementById('gridSelector')
        gridSelector.innerHTML = '';
        
        // LayerBoardridManager = LayerBoardManager.getInstance();
        const gridIds = layerBoardManager.getAllLayerBoardIds();

        // グリッドの選択肢を生成
        gridIds.forEach(id => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `Grid ${id}`;
            gridSelector.appendChild(option);
        });

        // 現在のグリッドを選択状態にする
        const currentGridId = layerBoardManager.getCurrentLayerBoard().id;
        gridSelector.value = currentGridId;
    }    

    //#endregion DOM update

    appendTo(container) {
        container.appendChild(this.canvas);
    }
}//Grid



class AnimationLayerBoard extends LayerBoard {
    constructor(frameCount, canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'animation_' + this.id;
        this.boardType = 'animation';
        this.classIdentifier = 'layerBoard';

        this.frameCount = frameCount;
        this.currentFrame = 0;
        this.frames = Array(frameCount).fill().map(() => new GridDataLayer("Frame Layer", canvasWidth, canvasHeight, 1, 1));
        this.isPlaying = false;
        this.fps = 24;


        this.layerManager.layerFactory.createAnimationDataLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new AnimationDataLayer("Surface Layer", this.width, this.height);         
    }

    addFrame(index) {
        const newFrame = new GridDataLayer(`Frame ${this.frames.length}`, this.canvas.width, this.canvas.height, 1, 1);
        if (index !== undefined && index >= 0 && index <= this.frames.length) {
            this.frames.splice(index, 0, newFrame);
        } else {
            this.frames.push(newFrame);
        }
        this.frameCount = this.frames.length;
    }

    removeFrame(index) {
        if (index >= 0 && index < this.frames.length) {
            this.frames.splice(index, 1);
            this.frameCount = this.frames.length;
        }
    }

    play() {
        if (!this.isPlaying) {
            this.isPlaying = true;
            this.animate();
        }
    }

    stop() {
        this.isPlaying = false;
    }

    animate() {
        if (this.isPlaying) {
            this.draw();
            this.currentFrame = (this.currentFrame + 1) % this.frameCount;
            setTimeout(() => this.animate(), 1000 / this.fps);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const currentFrameLayer = this.frames[this.currentFrame];
        currentFrameLayer.draw(this.ctx, this);
    }
}

class RasterLayerBoard extends LayerBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'raster_' + this.id;
        this.boardType = 'raster';
        this.classIdentifier = 'layerBoard';

        //this.layerManager.layerFactory.createRasterCanvasLayer(this, "Raster Layer");

        this.layerManager.layerFactory.createRasterCanvasLayer(this, "Background");
        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new RasterCanvasLayer("Surface Layer", this.width, this.height);         
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.layerManager.drawLayers(this, this.ctx);
    }

    applyFilter(filterFunction) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        filterFunction(imageData);
        this.ctx.putImageData(imageData, 0, 0);
    }
}









class LayerBoardUtilities {
    static applyRasterFilter(layerBoard, filterFunction) {
        if (layerBoard instanceof RasterLayerBoard) {
            layerBoard.applyFilter(filterFunction);
        } else {
            console.warn('ApplyFilter is only applicable to RasterLayerBoard');
        }
    }

    static addVectorShape(layerBoard, shape) {
        if (layerBoard instanceof VectorLayerBoard) {
            layerBoard.addShape(shape);
        } else {
            console.warn('AddShape is only applicable to VectorLayerBoard');
        }
    }

    static add3DObject(layerBoard, object) {
        if (layerBoard instanceof ThreeDLayerBoard) {
            layerBoard.addObject(object);
        } else {
            console.warn('AddObject is only applicable to ThreeDLayerBoard');
        }
    }
}
