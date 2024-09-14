
import { LayerManager } from '../layer/layerManager.js';
import { SceneManager } from '../sceneBoard/sceneManager.js';
import { ToolManager } from '../../tool/toolManager.js';

import { ViewManager } from '../../manager/viewManager.js';

//#region Context

export class Context {
    constructor(type, width, height) {
        this.type = type;
        this.width = width;
        this.height = height;
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.style.width = `${this.width}px`;
        this.container.style.height = `${this.height}px`;
        this.container.id = `${this.type}Container_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        return this.container;
    }
}

export class CanvasContext extends Context {
    constructor(width, height) {
        super('canvas', width, height);
        this.canvas = document.createElement('canvas');
        this.canvas.id = `canvas_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.canvas.width = width;
        this.canvas.height = height;
        this.context = this.canvas.getContext("2d");
        this.container = this.createContainer();
        this.container.appendChild(this.canvas);

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));          
        //debug
        // this.canvas.addEventListener('mousedown', (e) => this.logMouseEvent('mousedown', e));
        // this.canvas.addEventListener('mouseup', (e) => this.logMouseEvent('mouseup', e));
        // this.canvas.addEventListener('mousemove', (e) => this.logMouseEvent('mousemove', e));           
    }

    //裏でスポイトが動くと色が白になります。
    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }        

    logMouseEvent(eventType, e) {
        console.log(eventType, {
            which: e.which,
            button: e.button,
            buttons: e.buttons,
            type: e.type,
            target: e.target
        });
    }    
}

export class WebGLContext extends Context {
    constructor(width, height) {
        super('webgl', width, height);
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.context = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        this.container = this.createContainer();
        this.container.appendChild(this.canvas);
    }
}

export class SVGContext extends Context {
    constructor(svgWidth, svgHeight) {
        super('svg', svgWidth, svgHeight);
        this.svgNamespace = "http://www.w3.org/2000/svg";
        this.svg = document.createElementNS(this.svgNamespace, "svg");
        this.svg.setAttribute("width", svgWidth);
        this.svg.setAttribute("height", svgHeight);
        this.container = this.createContainer();
        this.container.appendChild(this.svg);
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

    clear() {
        while (this.svg.firstChild) {
            this.svg.removeChild(this.svg.firstChild);
        }
    }
}

export class AudioContextWrapper extends Context {
    constructor() {
        super('audio', 0, 0); // サイズは不要なので0を設定しています
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
        this.container = this.createContainer(); // オーディオ専用のコンテナ
    }

    playTone(frequency, duration) {
        const oscillator = this.audioContext.createOscillator();
        oscillator.frequency.value = frequency;
        oscillator.connect(this.gainNode);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    clear() {
        this.audioContext.close();
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
    }
}

//#endregion Context

//#region RenderSource

export class RenderSource {
    constructor(type) {
        this.type = type;
        this.manager = type === 'layer' ? LayerManager.getInstance() : SceneManager.getInstance();
    }



    //RenderSourceをholderにするかどうか
    // get sources() {
    //     if(this.type==='layer'){
    //         return this.manager.getLayers(this);
    //     }
    //     return this.manager.getSources(this);
    // }

    // get currentSource() {
    //     return this.manager.getCurrentSource(this);
    // }

    // draw() {
    //     // typeに応じた描画処理を実装します
    // }

    // render() {
    //     // typeに応じたレンダリング処理を実装します
    // }
}

//#endregion RenderSource

//#region Board

export class Board {
    constructor(context, renderSource) {
        this.id = `Board_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.context = context;
        this.renderSource = renderSource;
        //this._toolManager = new ToolManager();

        
    }    

    //#region get/set

    get contextType(){
        return this.context.type;
    }

    get sourceType(){
        return this.renderSource.type;
    }

    // get toolManager(){
    //     return this._toolManager;
    // }

    get width(){
        return this.context.width;
    }
    
    get height(){
        return this.context.height;
    }

    //#endregion get/set

    resize(newWidth, newHeight) {
        this.context.width = newWidth;
        this.context.height = newHeight;
        this.context.container.style.width = `${newWidth}px`;
        this.context.container.style.height = `${newHeight}px`;
    }

    destroy() {
        this.context.container.remove();
        this.context = null;
        this.renderSource = null;
    }


    draw() {

        //子で実装せよ

        // if (this.renderSource.type === 'layer') {
        //     this.renderSource.draw();
        // } else if (this.renderSource.type === 'scene') {
        //     this.renderSource.render();
        // }
    }



}

//#region args

// 共通の引数
const commonArgs = {
    name: "Layer Name",  // オプション、指定しない場合はデフォルト名が使用される
    parentId: "parent_layer_id",  // オプション、親レイヤーグループのID
    index: 0  // オプション、レイヤーを挿入する位置
};

// ピクセルレイヤー
const pixelLayerArgs = {
    ...commonArgs,
    rowCount: 32,
    colCount: 32
};

// ラスターレイヤー
const rasterLayerArgs = {
    ...commonArgs
    // 追加の引数は必要ありません
};

// ベクター2Dレイヤー
const vector2dLayerArgs = {
    ...commonArgs
    // 追加の引数は必要ありません
};

// パレットレイヤー
const paletteLayerArgs = {
    ...commonArgs,
    colorCount: 256
};

// 3Dレイヤー
const threeDLayerArgs = {
    ...commonArgs
    // 追加の引数は必要ありません
};

// アニメーションレイヤー
const animationLayerArgs = {
    ...commonArgs,
    fps: 24
};

// テキストレイヤー
const textLayerArgs = {
    ...commonArgs
    // 追加の引数は必要ありません
};

// 画像レイヤー
const imageLayerArgs = {
    ...commonArgs,
    rowCount: 1,
    colCount: 1
};

// オブジェクトレイヤー
const objectLayerArgs = {
    ...commonArgs,
    rowCount: 32,
    colCount: 32
};

// スタンプレイヤー
const stampLayerArgs = {
    ...commonArgs,
    rowCount: 32,
    colCount: 32
};

//#endregion args

//Context(Canvas)+RenderSource(Layer)
export class CanvasLayerBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new CanvasContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('layer');
        super(context, renderSource);

        this.id = `CanvasLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'canvas';
        // this.sourceType = 'layer';
        this.defaultLayerType = '';//'pixel_data'など
        this.defaultSurfaceLayerType = '';//surfaceに関しては手で作ったほうがまし説。
    }

    //これはBoardごとに必要に応じて作成する必要がある
    makeDefaultLayerArgs(){
        return {
            name: "Layer Name",  // オプション、指定しない場合はデフォルト名が使用される
            parentId: "parent_layer_id",  // オプション、親レイヤーグループのID
            index: 0  // オプション、レイヤーを挿入する位置
        };
    }

    //#region layer add/remove

    addLayer(name = "") {
        //layerManager.createLayer(layerBoard, 'pixel_data', args);
        const { newLayer, newLayerId } = this.layerManager.createLayer(this, this.defaultLayerType, this.makeDefaultLayerArgs());
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newLayer, newLayerId };
    }

    insertLayer(index, name = "") {
        //layerManager.createLayerAt(layerBoard, 'pixel', index, args);
        const { newLayer, newLayerId } = this.layerManager.createLayer(this, this.defaultLayerType, index, this.makeDefaultLayerArgs());
        this.draw();
        this.layerManager.updateLayerList(this);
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

    //#endregion layer

    //#region layer

    getLayer(layerId) {
        return this.layerManager.findLayer(this, layerId);
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    setCurrentLayer(layerId) {
        this.layerManager.setCurrentLayer(this, this.layerManager.findLayer(this, layerId), layerId);
    }

    getSurfaceLayer(){
        return this.surfaceLayer;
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

    //#endregion layer

    //#region get/set

    get layerManager(){
        return this.renderSource.manager;
    }

    get ctx(){
        return this.context.context;
    }

    get canvas(){
        return this.context.canvas;
    }

    get canvasContainer(){
        return this.context.container;
    }    

    //#endregion get/set

    //#region draw/clear

    // draw() {
    //     this.renderSource.draw();
    // }

    surfaceDraw(){
        //子で実装せよ
    }

    draw() {
        const viewManager = ViewManager.getInstance();
        this.clearCanvas();
        viewManager.applyTransform(this, this.ctx);

        this.drawLayers();

        this.surfaceDraw();
        // Surface layer drawing
        //this.surfaceLayer.draw(this.ctx, this);
        // Grid
        // if (this.onGridLine) {
        //     this.drawGridLines();
        // }

        viewManager.restoreTransform(this.ctx);
    }


    drawLayers() {
        this.layerManager.drawLayers(this, this.ctx);
    }

    clear(){
        this.clearData();
        this.clearCanvas();
    }

    clearData(){
        //layerをclearして回るか、
        //layer自体をlayermanagerから消すか
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    //#endregion draw/clear

    static updateDOM(layerBoard){

    }    

}

//Context(Canvas)+RenderSource(Layer)
export class CanvasSceneBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new CanvasContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `CanvasSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'canvas';
        // this.sourceType = 'scene';        
    }

    get sceneManager(){
        return this.renderSource.manager;
    }

    get ctx() {
        return this.context.context;
    }

    get canvas() {
        return this.context.canvas;
    }

    get canvasContainer() {
        return this.context.container;
    }

    get sceneManager() {
        return this.renderSource.manager;
    }


    render() {
        this.renderSource.render();
    }

    static updateDOM(sceneBoard) {
        // DOMの更新処理を実装
    }    
}

//Context(WebGL)+RenderSource(Layer)
export class WebGLLayerBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new WebGLContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `WebGLLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'webgl';
        // this.sourceType = 'layer';  
    }

    get layerManager(){
        return this.renderSource.manager;
    }

    get gl() {
        return this.context.context;
    }

    get canvas() {
        return this.context.canvas;
    }

    get canvasContainer() {
        return this.context.container;
    }

    get layerManager() {
        return this.renderSource.manager;
    }


    draw() {
        this.renderSource.draw();
    }

    static updateDOM(layerBoard) {
        // DOMの更新処理を実装
    }    
}

export class WebGLSceneBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new WebGLContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `WebGLSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'webgl';
        // this.sourceType = 'scene';  
    }

    get sceneManager(){
        return this.renderSource.manager;
    }

    get gl() {
        return this.context.context;
    }

    get canvas() {
        return this.context.canvas;
    }

    get canvasContainer() {
        return this.context.container;
    }

    get sceneManager() {
        return this.renderSource.manager;
    }

    render() {
        this.renderSource.render();
    }

    static updateDOM(sceneBoard) {
        // DOMの更新処理を実装
    }    
}

export class SVGLayerBoard extends Board {
    constructor(svgWidth, svgHeight) {
        const context = new SVGContext(svgWidth, svgHeight);
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `SVGLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'svg';
        // this.sourceType = 'layer';  
    }

    get layerManager(){
        return this.renderSource.manager;
    }

    get svg() {
        return this.context.svg;
    }

    get svgContainer() {
        return this.context.container;
    }

    get layerManager() {
        return this.renderSource.manager;
    }

    draw() {
        this.renderSource.draw();
    }

    static updateDOM(layerBoard) {
        // DOMの更新処理を実装
    }    
}

export class SVGSceneBoard extends Board {
    constructor(svgWidth, svgHeight) {
        const context = new SVGContext(svgWidth, svgHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `SVGSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        // this.contextType = 'svg';
        // this.sourceType = 'scene';  
    }

    get sceneManager(){
        return this.renderSource.manager;
    }

    get svg() {
        return this.context.svg;
    }

    get svgContainer() {
        return this.context.container;
    }

    get sceneManager() {
        return this.renderSource.manager;
    }

    render() {
        this.renderSource.render();
    }

    static updateDOM(sceneBoard) {
        // DOMの更新処理を実装
    }    
}

export class AudioLayerBoard extends Board {
    constructor() {
        const context = new AudioContextWrapper(); // AudioContextWrapperという名前にしています
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `AudioLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'audio';
        // this.sourceType = 'layer';  
    }

    get layerManager(){
        return this.renderSource.manager;
    }

    get audioContext() {
        return this.context.audioContext;
    }

    get gainNode() {
        return this.context.gainNode;
    }

    get audioContainer() {
        return this.context.container;
    }

    get layerManager() {
        return this.renderSource.manager;
    }


    playSound() {
        // レイヤーごとの音声処理を実装する
    }

    static updateDOM(layerBoard) {
        // DOMの更新処理を実装
    }    
}

export class AudioSceneBoard extends Board {
    constructor() {
        const context = new AudioContextWrapper(); // AudioContextWrapperという名前にしています
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `AudioSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        // this.contextType = 'audio';
        // this.sourceType = 'scene';  
    }

    get sceneManager(){
        return this.renderSource.manager;
    }

    get audioContext() {
        return this.context.audioContext;
    }

    get gainNode() {
        return this.context.gainNode;
    }

    get audioContainer() {
        return this.context.container;
    }

    get sceneManager() {
        return this.renderSource.manager;
    }

    playSceneSound() {
        // シーンごとの音声処理を実装する
    }

    static updateDOM(sceneBoard) {
        // DOMの更新処理を実装
    }    
}

//#endregion Board


