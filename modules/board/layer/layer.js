

import { BoardManager } from '../layerBoard/boardManager.js';
import { LayerManager } from '../layer/layerManager.js';

//Base->Data->Canvas
export class BaseLayer {
    constructor(name = "") {
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        

        this.classStructure = 'layer';//layer, boardなど
        this.layerDataType = '';//data, canvas, palette(paletteHold)など
        this.layerType = '';

        //DataLayerはこれすらいらない(CanvasLayerはもってます。)
        //表示能力としてもってても悪くないのか？
        this._x = 0;
        this._y = 0;
        this._layerWidth = 0;
        this._layerHeight = 0;

        this.visible = true;
        this.opacity = 1;
        this.blendMode = 'normal';
        this.locked = false;        
    }

    get x(){ return this._x; }
    get y(){ return this._y; }
    get layerWidth() { return this._layerWidth; }
    get layerHeight() { return this._layerHeight; }

    draw(ctx, layerBoard) { throw new Error("Method 'draw()' must be implemented."); }
    clear() { throw new Error("Method 'clear()' must be implemented."); }
    resize(width, height) { throw new Error("Method 'resize()' must be implemented."); }

    //#region props
    rename(newName) {
        this.name = newName;
    }

    toggleVisibility() {
        this.visible = !this.visible;
    }

    setOpacity(opacity) {
        this.opacity = Math.max(0, Math.min(1, opacity));
    }

    toggleLock() {
        this.locked = !this.locked;
    }
    //#endregion props

    copy(){
        const copiedLayer = new BaseLayer('copy_'+this.name);
        return this.applyProps(copiedLayer);
    }

    applyProps(layer){
        if(!(layer instanceof BaseLayer)){return;}
        layer.visible = this.visible;
        layer.opacity = this.opacity;
        layer.blendMode = this.blendMode;
        layer.locked = this.locked;
        return layer;
    }
}

//Base->Data
export class BaseDataLayer extends BaseLayer{
    constructor(name = "") {
        super(name);

        this.layerDataType = 'data';
        //なんらかのData構造物をもつ
    }

    getData(){
        //子で実装
    }

    setData(data){
        //子で実装
        //Data構造物を換装する
    }

    copy() {
        // BaseLayerのプロパティをコピー
        const copiedLayer = super.copy(); 

        // Dataの複製
        const copiedData = this.copyData(); 
        copiedLayer.setData(copiedData);

        return copiedLayer;
    }

    copyData(){
        //子で実装
        //Dataの複製をリターンする
    }

    clear(){
        this.clearData();
    }

    clearData(){
        //子で実装
    }
}

//Base->Data->Canvas
export class BaseCanvasLayer extends BaseDataLayer{
    constructor(name = "", width, height) {
        super(name);

        this.layerDataType = 'canvas';

        // this._x = 0;
        // this._y = 0;
        // this._width = width;
        // this._height = height;        

        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');      
        
        this.canvas.id = 'canvas_layer_' + this.id;

        //console.log(this.canvas.id);
    }


    // get x(){ return this._x; }
    // get y(){ return this._y; }
    get canvasWidth() { return this.canvas.width; }
    get canvasHeight() { return this.canvas.height; }


    copy() {
        const copiedLayer = new BaseCanvasLayer('copy_' + this.name, this._width, this._height);
        super.applyProps(copiedLayer); // BaseLayerからのプロパティコピー

        const copiedCanvas = this.copyCanvas(); // Canvasの内容もコピー
        copiedLayer.applayCanvas(copiedCanvas);

        return copiedLayer;
    }

    applyCanvas(layer) {
        if (!(layer instanceof BaseCanvasLayer)) { return; }

        // x, y, width, height をコピー
        layer._x = this._x;
        layer._y = this._y;
        layer._width = this._width;
        layer._height = this._height;

        // Canvasのサイズもコピー
        layer.canvas.width = this.canvas.width;
        layer.canvas.height = this.canvas.height;

        // Canvasの内容を描画
        const newCtx = layer.canvas.getContext('2d');
        newCtx.drawImage(this.canvas, 0, 0);

        return layer;
    }

    copyCanvas() {
        const copiedCanvas = document.createElement('canvas');
        copiedCanvas.width = this.canvas.width;
        copiedCanvas.height = this.canvas.height;
        const copiedCtx = copiedCanvas.getContext('2d');
        copiedCtx.drawImage(this.canvas, 0, 0); // 元のCanvasを新しいCanvasに描画
        return copiedCanvas;
    }

    clear(){
        this.clearData();
        this.clearCanvas();
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);        
    }

    resize(width, height) {
        // 既存のキャンバス内容を保存
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        // 新しいサイズにリサイズ
        this.canvas.width = width;
        this.canvas.height = height;
        this._width = width;
        this._height = height;

        // 保存しておいた内容を新しいキャンバスに再描画
        this.ctx.clearRect(0, 0, width, height); // キャンバスをクリア
        this.ctx.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, 0, 0, width, height); // スケーリングして描画
    }    
}




export class LayerGroup {
    constructor(name = "New Group") {
        this.id = `group_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'group';
        this.classStructure = 'layer';
        
        this.name = name;
        this.layers = [];
        this.visible = true;
        this.expanded = true;
        this.locked = false;
    }

    draw(ctx, layerHolder) {
        if (this.visible) {
            this.layers.forEach(layer => layer.draw(ctx, layerHolder));
        }
    }

    clear(){
        this.clearLayers();
    }

    clearLayers() {
        this.layers.forEach(layer => layer.clear());
    }    

    rename(newName) {
        this.name = newName;
    }

    copy() {
        const newGroup = new LayerGroup(`${this.name} (Copy)`);
        newGroup.layers = this.layers.map(layer => layer.copy());
        newGroup.visible = this.visible;
        newGroup.expanded = this.expanded;
        return newGroup;
    }

    resize(width, height) {
        this.layers.forEach(layer => layer.resize(width, height));
    }

    toggleVisibility() {
        this.visible = !this.visible;
    }

    setOpacity(opacity) {
        this.opacity = Math.max(0, Math.min(1, opacity));
        this.layers.forEach(layer => layer.setOpacity(opacity));
    }



    addLayer(layer) {
        this.layers.push(layer);
    }

    removeLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            return this.layers.splice(index, 1)[0];
        }
        return null;
    }

    removeLayerById(id) {
        this.layers = this.layers.filter(layer => layer.id !== id);
    }    

    //#region move
    moveLayerUp(index) {
        if (index > 0 && index < this.layers.length) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        }
    }

    moveLayerDown(index) {
        if (index >= 0 && index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        }
    }

    moveLayerUpById(id) {
        const index = this.layers.findIndex(layer => layer.id === id);
        if (index > 0) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        }
    }

    moveLayerDown(id) {
        const index = this.layers.findIndex(layer => layer.id === id);
        if (index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        }
    }
    //#endregion move
}

//#region レイヤーハンドラ

export function handleClearLayers() {
    const layerManager = LayerManager.getInstance();
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    layerManager.clearLayers(currentBoard);
    currentBoard.draw();
}

export function handleClearCurrentLayer() {
    const layerManager = LayerManager.getInstance();
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    layerManager.clearCurrentLayer(currentBoard);
    currentBoard.draw();
}

export function handleAddLayer(){
    BoardManager.getInstance().getCurrentBoard().addLayer();
}

export function handleAddLayerGroup(){
    BoardManager.getInstance().getCurrentBoard().addLayerGroup();
}


export function handleRemoveLayer(){    
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    currentBoard.removeLayer(currentBoard.currentLayerId);
}

//draw不要操作
//Layer以外のリネームができても良い
//ただし下手な場合分けは機能不全を起こす
export function handleRenameCurrentLayer() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentBoard);
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentBoard, currentLayerId, newName);
        layerManager.updateDOM();
    }
}

//ブレンドモードによってはdrawが必要
export function handleCopyCurrentLayer() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentBoard);

    //const currentId = layerManager.currentLayerId;
    const { layer, layerId } = layerManager.copyLayer(currentBoard, currentLayerId);
    if (!layerId) {
        layerManager.updateDOM();
        currentBoard.draw();
    }

    //やってもやらいでも
    //layerManager.setCurrentLayer(currentBoard, layer)
}

export function handleMergeCurrentLayer() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();

    const currentLayer = layerManager.getCurrentLayer(currentBoard);
    const currentLayerId = lcurrentLayer.id;
    const {parent, index} = layerManager.findParent(currentBoard, currentLayerId);
    //const parentId = parentLayer.id;

    // let index = -1;
    // if(parentLayer){
    //     index = parentLayer.layers.indexOf(currentLayer);
    // }
    // else{
    //     //最上位
    //     index = currentGrid.layers.indexOf(currentLayer);
    // }

    if (index > 0) {
        if (layerManager.mergeLayers(currentBoard, layerManager.getPrev(currentBoard, currentLayerId).id, currentLayerId)) {
            layerManager.updateDOM();
            currentBoard.draw();
        }
    } else {
        alert('最上位のレイヤーは統合できません。');
    }
}

export function handleShowOnlySelectedLayer() {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentBoard);

    currentBoard.layers.forEach((layer, index) => {
        layer.visible = (layerManager.layers[index].id=== currentLayerId);
    });
    layerManager.updateDOM();
    currentBoard.draw();
}

export function handleBlendModeSelect(e, layer){
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    layer.blendMode = e.target.value;
    currentBoard.draw();
}

export function handleOpacitySlider(e, id){
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.setLayerOpacity(currentBoard, id, parseFloat(e.target.value));
    currentBoard.draw();
}

//GUI構築はupdateLayerListが行う
export function handleMoveLayerUp(id) {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerUp(currentBoard, id);
    layerManager.updateDOM();
    currentBoard.draw();
}

export function handleMoveLayerDown(id) {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerDown(currentBoard, id);
    layerManager.updateDOM();
    currentBoard.draw();
}

export function handleToggleLayerVisibility(element, layerIndex) {
    const currentBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    element.classList.toggle('closed');
    
    //layerIndexはトグルボタンが対応するレイヤーのインデックス。
    //この値はupdateLayerListしか知らない。
    layerManager.toggleLayerVisibility(currentBoard, layerIndex);
    layerManager.updateDOM();
    currentBoard.draw();

    //AIへ。
    //currentLayerは選択中のレイヤーであって
    //Visibilityのオンオフは選択に関係ない
    // const currentIndex = layerManager.currentLayerIndex;
    // layerManager.toggleLayerVisibility(currentIndex);
    // layerManager.updateLayerList();
    // grid.draw();

    //AIへ。
    //ターゲットがなんであろうがトグルボタンはオンオフされる
    //それについては反応しなければならないので場合分けすんな
    // const targetObj = getSelectedTarget();
    // if (targetObj && targetObj.type === 'layer') {
    //     //targetObj.target.visible = !targetObj.target.visible;
    //     const currentIndex = layerManager.currentLayerIndex;
    //     layerManager.toggleLayerVisibility(currentIndex);

    //     layerManager.updateLayerList();
    //     grid.draw();
    // }
}

//#endregion

