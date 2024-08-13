


class Layer {
    constructor(rowCount, colCount, name = "") {

        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.identifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
        this.name = name;
        this.blendMode = 'normal';
        this.visible = true;
        this.opacity = 1;
        this.locked = false;

        this.rowCount = rowCount;
        this.colCount = colCount;
    }

    clear(){
        this.cells = Array(this.rowCount).fill().map(() => Array(this.colCount).fill(new Color(255, 255, 255, 0)));
    }
}

class LayerGroup {
    constructor(name = "New Group") {
        this.id = `group_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        this.name = name;
        this.layers = [];
        this.visible = true;
        this.expanded = true;
        this.locked = false;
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


function handleClearGrid() {
    const layerManager = LayerManager.getInstance();
    layerManager.clearGrid();
    grid.draw();
}

function handleClearCurrentLayer() {
    const layerManager = LayerManager.getInstance();
    layerManager.clearCurrentLayer();
    grid.draw();
}

//draw不要操作
//Layer以外のリネームができても良い
//ただし下手な場合分けは機能不全を起こす
function handleRenameCurrentLayer() {

    const currentId = layerManager.currentLayerId;
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentId, newName);
        layerManager.updateLayerList();
    }

    // const targetObj = getSelectedTarget();
    // if (targetObj && targetObj.type === 'layer') {
    //     const index = layerManager.layers.indexOf(targetObj.target);
    //     const newName = prompt('新しいレイヤー名を入力してください:', targetObj.target.name);
    //     if (newName) {
    //         layerManager.renameLayer(index, newName);
    //         layerManager.updateLayerList();
    //     }
    // } else {
    //     alert('レイヤーの名前変更は特定のレイヤーを選択している場合のみ可能です。');
    // }
}
//ブレンドモードによってはdrawが必要
function handleCopyCurrentLayer() {
    const currentId = layerManager.currentLayerId;
    const newIndex = layerManager.copyLayer(currentId);
    if (newIndex !== -1) {
        layerManager.updateLayerList();
        grid.draw();
    }
}

function handleMergeCurrentLayer() {
    
    const current = layerManager.currentLayer;
    const currentId = layerManager.currentLayerId;
    const parent = layerManager.findParent(currentId);
    const parentId = parent.id;

    let index = -1;
    if(parent){
        index = parent.layers.indexOf(current);
    }
    else{
        index = this.layers.indexOf(current);
    }

    if (index > 0) {
        if (layerManager.mergeLayers(layerManager.getPrev(currentId).id, currentId)) {
            layerManager.updateLayerList();
            grid.draw();
        }
    } else {
        alert('最上位のレイヤーは統合できません。');
    }
}

function handleShowOnlySelectedLayer() {
    layerManager.layers.forEach((layer, index) => {
        layer.visible = (layerManager.layers[index].id=== layerManager.currentLayerId);
    });
    layerManager.updateLayerList();
    grid.draw();
}


function handleBlendModeSelect(e, layer){
    layer.blendMode = e.target.value;
    grid.draw();
}

function handleOpacitySlider(e, id){
    layerManager.setLayerOpacity(id, parseFloat(e.target.value));
    grid.draw();
}

//GUI構築はupdateLayerListが行う
function handleMoveLayerUp(id) {
    layerManager.moveLayerUp(id);
    layerManager.updateLayerList();
    grid.draw();
}

function handleMoveLayerDown(id) {
    layerManager.moveLayerDown(id);
    layerManager.updateLayerList();
    grid.draw();
}

function handleToggleLayerVisibility(element, layerIndex) {

    element.classList.toggle('closed');

    // console.log('Before toggle:', element.className);
    // element.classList.toggle('closed');
    // setTimeout(() => {
    //     console.log('After toggle:', element.className);
    // }, 0);
    
    //layerIndexはトグルボタンが対応するレイヤーのインデックス。
    //この値はupdateLayerListしか知らない。
    layerManager.toggleLayerVisibility(layerIndex);
    layerManager.updateLayerList();
    grid.draw();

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

