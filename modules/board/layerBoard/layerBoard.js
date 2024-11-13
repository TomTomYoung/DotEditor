

import { Board } from './board.js';
import { CanvasContext, RenderSource } from './context.js';
import { ViewManager } from '../../manager/viewManager.js';


//#region Board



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

        this.id = `canvaslayerboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    get layers(){
        return this.layerManager.getLayers(this);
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

        console.log('CanvasLayerBoard.draw');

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

        this.updateDOM();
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

    updateDOM(){

    }    

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.resize === 'function') {
                layer.resize(newWidth, newHeight);
            }
        });
        if (this.surfaceLayer && typeof this.surfaceLayer.resize === 'function') {
            this.surfaceLayer.resize(newWidth, newHeight);
        }
        this.draw();
    }

    copy() {
        const newBoard = super.copy();
        newBoard.defaultLayerType = this.defaultLayerType;
        newBoard.defaultSurfaceLayerType = this.defaultSurfaceLayerType;
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.copy === 'function') {
                newBoard.layerManager.addLayer(newBoard, layer.copy());
            }
        });
        if (this.surfaceLayer && typeof this.surfaceLayer.copy === 'function') {
            newBoard.surfaceLayer = this.surfaceLayer.copy();
        }
        return newBoard;
    }    

}

//Context(Canvas)+RenderSource(Layer)
export class CanvasSceneBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new CanvasContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `canvassceneboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.sceneManager.getScenes(this).forEach(scene => {
            if (typeof scene.resize === 'function') {
                scene.resize(newWidth, newHeight);
            }
        });
        this.render();
    }

    copy() {
        const newBoard = super.copy();
        this.sceneManager.getScenes(this).forEach(scene => {
            if (typeof scene.copy === 'function') {
                newBoard.sceneManager.addScene(newBoard, scene.copy());
            }
        });
        return newBoard;
    }    
}

//Context(WebGL)+RenderSource(Layer)
export class WebGLLayerBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new WebGLContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `webgllayerboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.resize === 'function') {
                layer.resize(newWidth, newHeight);
            }
        });
        this.draw();
    }

    copy() {
        const newBoard = super.copy();
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.copy === 'function') {
                newBoard.layerManager.addLayer(newBoard, layer.copy());
            }
        });
        return newBoard;
    }    
}

export class WebGLSceneBoard extends Board {
    constructor(canvasWidth, canvasHeight) {
        const context = new WebGLContext(canvasWidth, canvasHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `webglsceneboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    
}

export class SVGLayerBoard extends Board {
    constructor(svgWidth, svgHeight) {
        const context = new SVGContext(svgWidth, svgHeight);
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `svglayerboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    
    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.resize === 'function') {
                layer.resize(newWidth, newHeight);
            }
        });
        this.draw();
    }

    copy() {
        const newBoard = super.copy();
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.copy === 'function') {
                newBoard.layerManager.addLayer(newBoard, layer.copy());
            }
        });
        return newBoard;
    }

}

export class SVGSceneBoard extends Board {
    constructor(svgWidth, svgHeight) {
        const context = new SVGContext(svgWidth, svgHeight);
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `svgsceneboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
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

    updateDOM() {
        // DOMの更新処理を実装
    }    
}

export class AudioLayerBoard extends Board {
    constructor() {
        const context = new AudioContextWrapper(); // AudioContextWrapperという名前にしています
        const renderSource = new RenderSource('layer');
        super(context, renderSource);
        this.id = `audiolayerboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    

    resize(newBufferSize) {
        super.resize(newBufferSize);
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.resize === 'function') {
                layer.resize(newBufferSize);
            }
        });
    }

    copy() {
        const newBoard = super.copy();
        this.layerManager.getLayers(this).forEach(layer => {
            if (typeof layer.copy === 'function') {
                newBoard.layerManager.addLayer(newBoard, layer.copy());
            }
        });
        return newBoard;
    }    
}

export class AudioSceneBoard extends Board {
    constructor() {
        const context = new AudioContextWrapper(); // AudioContextWrapperという名前にしています
        const renderSource = new RenderSource('scene');
        super(context, renderSource);
        this.id = `audiosceneboard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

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

    updateDOM() {
        // DOMの更新処理を実装
    }    
}

//#endregion Board




export class LayerBoardUtilities {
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
