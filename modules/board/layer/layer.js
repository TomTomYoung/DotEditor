


//Base->Data->Canvas
export class BaseLayer {
    constructor(name = "") {
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        this.layerType = '';

        //DataLayerはこれすらいらない
        //表示能力としてもってても悪くないのか？
        // this._x = 0;
        // this._y = 0;
        // this._width = width;
        // this._height = height;

        this.visible = true;
        this.opacity = 1;
        this.blendMode = 'normal';
        this.locked = false;        
    }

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

    applyProps(layer){
        layer.visible = this.visible;
        layer.opacity = this.opacity;
        layer.blendMode = this.blendMode;
        layer.locked = this.locked;

    }
}


export class BaseDataLayer extends BaseLayer{

}


export class BaseCanvasLayer extends BaseDataLayer{

}


export class LayerGroup {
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

export function handleClearLayers() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    layerManager.clearLayers(currentLayerBoard);
    currentLayerBoard.draw();
}

export function handleClearCurrentLayer() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    layerManager.clearCurrentLayer(currentLayerBoard);
    currentLayerBoard.draw();
}

export function handleRemoveLayer(){    
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    currentLayerBoard.removeLayer(currentLayerBoard.currentLayerId);
}

//draw不要操作
//Layer以外のリネームができても良い
//ただし下手な場合分けは機能不全を起こす
export function handleRenameCurrentLayer() {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentLayerBoard, currentLayerId, newName);
        layerManager.updateLayerList(currentLayerBoard);
    }
}

//ブレンドモードによってはdrawが必要
export function handleCopyCurrentLayer() {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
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

export function handleMergeCurrentLayer() {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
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

export function handleShowOnlySelectedLayer() {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);

    currentLayerBoard.layers.forEach((layer, index) => {
        layer.visible = (layerManager.layers[index].id=== currentLayerId);
    });
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

export function handleBlendModeSelect(e, layer){
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    layer.blendMode = e.target.value;
    currentLayerBoard.draw();
}

export function handleOpacitySlider(e, id){
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.setLayerOpacity(currentLayerBoard, id, parseFloat(e.target.value));
    currentLayerBoard.draw();
}

//GUI構築はupdateLayerListが行う
export function handleMoveLayerUp(id) {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerUp(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

export function handleMoveLayerDown(id) {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerDown(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

export function handleToggleLayerVisibility(element, layerIndex) {
    const currentLayerBoard = BoardManager.getInstance().getCurrentBoard();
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

