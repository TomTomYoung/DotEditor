

class BaseLayer {
    constructor(name = "") {
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        this.layerType = '';

        this.visible = true;
        this.opacity = 1;
        this.blendMode = 'normal';
    }

    draw(ctx, grid) { throw new Error("Method 'draw()' must be implemented."); }
    clear() { throw new Error("Method 'clear()' must be implemented."); }
    resize(width, height) { throw new Error("Method 'resize()' must be implemented."); }
}



class RasterCanvasLayer extends BaseLayer {
    constructor(name, width, height) {        
        super(name);
        this.layerType = 'raster';
        this.classIdentifier = 'layer';

        //独自のcanvasを持つ（gridやpaletteはデータのみでcanvasを持たない）
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');        
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);

        //console.log('raster');
    }

    clear(){
        this.clearCanvas();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    resize(width, height) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.putImageData(imageData, 0, 0);
    }
}


class AnimationDataLayer extends BaseLayer {
    constructor(name, width, height, fps = 24) {
        super(name);
        this.layerType = 'animation';
        this.classIdentifier = 'layer';

        this.width = width;
        this.height = height;
        this.fps = fps;
        this.frames = [];
        this.currentFrame = 0;
        this.isPlaying = false;
        this.lastFrameTime = 0;
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        if (this.frames.length > 0) {
            ctx.drawImage(this.frames[this.currentFrame], 0, 0);
        }

        if (this.isPlaying) {
            const currentTime = Date.now();
            if (currentTime - this.lastFrameTime > 1000 / this.fps) {
                this.currentFrame = (this.currentFrame + 1) % this.frames.length;
                this.lastFrameTime = currentTime;
            }
        }
    }

    clear() {
        this.frames = [];
        this.currentFrame = 0;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        // Resize all frames
        this.frames = this.frames.map(frame => {
            const resizedFrame = document.createElement('canvas');
            resizedFrame.width = width;
            resizedFrame.height = height;
            resizedFrame.getContext('2d').drawImage(frame, 0, 0, width, height);
            return resizedFrame;
        });
    }

    addFrame(frame) {
        this.frames.push(frame);
    }

    removeFrame(index) {
        this.frames.splice(index, 1);
    }

    play() {
        this.isPlaying = true;
        this.lastFrameTime = Date.now();
    }

    pause() {
        this.isPlaying = false;
    }

    setFPS(fps) {
        this.fps = fps;
    }
}

class AnimationCanvasLayer extends BaseLayer {
    constructor(name, width, height, fps = 24) {
        super(name);
        this.layerType = 'animation';
        this.classIdentifier = 'layer';
        this.width = width;
        this.height = height;
        this.fps = fps;
        this.frames = [];
        this.currentFrame = 0;
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    render() {
        if (this.frames.length > 0) {
            this.ctx.globalAlpha = this.opacity;
            this.ctx.globalCompositeOperation = this.blendMode;
            this.ctx.drawImage(this.frames[this.currentFrame], 0, 0);
        }
    }


    clear() {
        this.frames = [];
        this.currentFrame = 0;        
        this.clearCanvas()
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }


    copy() {
        const newLayer = new AnimationCanvasLayer(`${this.name} (Copy)`, this.width, this.height, this.fps);
        newLayer.frames = this.frames.map(frame => {
            const newCanvas = document.createElement('canvas');
            newCanvas.width = this.width;
            newCanvas.height = this.height;
            newCanvas.getContext('2d').drawImage(frame, 0, 0);
            return newCanvas;
        });
        newLayer.currentFrame = this.currentFrame;
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}





class LayerGroup {
    constructor(name = "New Group") {
        this.id = `group_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'group';
        this.classIdentifier = 'layer';
        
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

function handleClearLayers() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layerManager.clearLayers(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleClearCurrentLayer() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layerManager.clearCurrentLayer(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleRemoveLayer(){    
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    currentLayerBoard.removeLayer(currentLayerBoard.currentLayerId);
}

//draw不要操作
//Layer以外のリネームができても良い
//ただし下手な場合分けは機能不全を起こす
function handleRenameCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentLayerBoard, currentLayerId, newName);
        layerManager.updateLayerList(currentLayerBoard);
    }
}

//ブレンドモードによってはdrawが必要
function handleCopyCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);

    //const currentId = layerManager.currentLayerId;
    const { layer, layerId } = layerManager.copyLayer(currentLayerBoard, currentLayerId);
    if (!layerId) {
        layerManager.updateLayerList(currentLayerBoard);
        currentLayerBoard.draw();
    }

    //やってもやらいでも
    //layerManager.setCurrentLayer(currentLayerBoard, layer)
}

function handleMergeCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();

    const currentLayer = layerManager.getCurrentLayer(currentLayerBoard);
    const currentLayerId = lcurrentLayer.id;
    const {parent, index} = layerManager.findParent(currentLayerBoard, currentLayerId);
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
        if (layerManager.mergeLayers(currentLayerBoard, layerManager.getPrev(currentLayerBoard, currentLayerId).id, currentLayerId)) {
            layerManager.updateLayerList(currentLayerBoard);
            currentLayerBoard.draw();
        }
    } else {
        alert('最上位のレイヤーは統合できません。');
    }
}

function handleShowOnlySelectedLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);

    currentLayerBoard.layers.forEach((layer, index) => {
        layer.visible = (layerManager.layers[index].id=== currentLayerId);
    });
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleBlendModeSelect(e, layer){
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layer.blendMode = e.target.value;
    currentLayerBoard.draw();
}

function handleOpacitySlider(e, id){
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.setLayerOpacity(currentLayerBoard, id, parseFloat(e.target.value));
    currentLayerBoard.draw();
}

//GUI構築はupdateLayerListが行う
function handleMoveLayerUp(id) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerUp(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleMoveLayerDown(id) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerDown(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleToggleLayerVisibility(element, layerIndex) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    element.classList.toggle('closed');
    
    //layerIndexはトグルボタンが対応するレイヤーのインデックス。
    //この値はupdateLayerListしか知らない。
    layerManager.toggleLayerVisibility(currentLayerBoard, layerIndex);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();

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

