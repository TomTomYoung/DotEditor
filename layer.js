


class Layer {
    constructor(rowCount, colCount, name = "") {
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
        this.name = name;
        this.blendMode = 'normal';
        this.visible = true;
        this.opacity = 1;
        this.locked = false;
    }
}

class LayerGroup {
    constructor(name = "New Group") {
        this.id = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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

class LayerManager {

    constructor() {
        if (LayerManager.instance) {
            return LayerManager.instance;
        }
        this.layers = [];
        this.currentLayerIndex = -1;
        this.layerCount = 0;

        LayerManager.instance = this;
    }

    static getInstance() {
        if (!LayerManager.instance) {
            LayerManager.instance = new LayerManager();
        }
        return LayerManager.instance;
    }

    getCurrentLayer() {
        return this.layers[this.currentLayerIndex];
    }

    setCurrentLayerIndex(index) {
        if (index >= 0 && index < this.layers.length) {
            this.currentLayerIndex = index;
        }
    }

    getLayerCount() {
        return this.layers.length;
    }



    //#region reset/clear

    reset() {
        this.layers = [];
        this.currentLayerIndex = -1;
        this.layerCount = 0;
    }

    clearGrid() {
        this.layers.forEach(layer => {
            if (layer instanceof Layer) {
                layer.cells = layer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
            } else if (layer instanceof LayerGroup) {
                this.clearLayerGroup(layer);
            }
        });
    }

    clearCurrentLayer() {
        const currentLayer = this.getCurrentLayer();
        if (currentLayer && currentLayer instanceof Layer) {
            currentLayer.cells = currentLayer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
        }
    }

    clearLayerGroup(group) {
        group.layers.forEach(layer => {
            if (layer instanceof Layer) {
                layer.cells = layer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
            } else if (layer instanceof LayerGroup) {
                this.clearLayerGroup(layer);
            }
        });
    }
    //#endregion reset/clear

    //#region create/add/insert/remove
    //末尾に作成
    createLayer(rowCount, colCount, name = "") {
        this.layerCount++;
        const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
        this.layers.push(layer);
        this.currentLayerIndex = this.layers.length - 1;
        return {newLayer:layer, newLayerIndex:this.currentLayerIndex};
    }
    //指定位置に作成
    createLayerAt(index, rowCount, colCount, name = "") {
        this.layerCount++;
        const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
        this.layers.splice(index, 0, layer);
        this.currentLayerIndex = index;
        return {newLayer:layer, newLayerIndex:this.currentLayerIndex};
    }
    createLayerGroup(name = "") {        
        this.layerCount++;
        const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        this.layers.push(group);
        return this.layers.length - 1;
    }
    createLayerGroupAt(index, name = "") {        
        this.layerCount++;
        const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        this.layers.splice(index, 0, group);
        this.currentLayerIndex = index;
        return {newLayer:group, newLayerIndex:this.currentLayerIndex};

        // this.layers.push(group);
        // return this.layers.length - 1;
    }    

    addLayerToGroup(layerIndex, groupIndex) {
        if (layerIndex >= 0 && layerIndex < this.layers.length &&
            groupIndex >= 0 && groupIndex < this.layers.length &&
            this.layers[groupIndex] instanceof LayerGroup) {
            const layer = this.layers.splice(layerIndex, 1)[0];
            this.layers[groupIndex].addLayer(layer);
        }
    }

    InsertLayer(index, layer){
        this.layerCount++;
        this.layers.splice(index, 0, layer);
        this.currentLayerIndex = index;
    }

    removeLayer(index) {
        if (this.layers.length > 1 && index >= 0 && index < this.layers.length) {
            this.layers.splice(index, 1);
            this.currentLayerIndex = Math.min(this.currentLayerIndex, this.layers.length - 1);
        }
    }
    removeLayerById(id) {
        this.layers = this.layers.filter(layer => {
            if (layer instanceof LayerGroup) {
                layer.removeLayerById(id);
                return true;
            }
            //当該id以外を返す（結果当該idを削除）
            return layer.id !== id;
        });
        //currentLayerIdが存在する場合
        // if (this.currentLayerId === id) {
        //     this.currentLayerId = this.layers[0]?.id || null;
        // }
    }

    //#endregion create/add/insert/remove

    findLayer(id, layers = this.layers) {
        for (const layer of layers) {
            if (layer.id === id) return layer;
            if (layer instanceof LayerGroup) {
                const found = this.findLayer(id, layer.layers);
                if (found) return found;
            }
        }
        return null;
    }

    //#region move

    //ボタン用
    moveLayerUp(index) {
        if (index > 0 && index < this.layers.length) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
            this.currentLayerIndex = index - 1;
        }
    }
    //ボタン用
    moveLayerDown(index) {
        if (index >= 0 && index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
            this.currentLayerIndex = index + 1;
        }
    }

    //ドラッグアンドドロップ用
    moveLayer(draggedId, targetId) {
        const draggedLayer = this.findLayer(draggedId);
        const targetLayer = this.findLayer(targetId);

        if (!draggedLayer || !targetLayer) return;

        // 同じ親内での移動
        const parent = this.findParent(draggedId) || this;
        const draggedIndex = parent.layers.indexOf(draggedLayer);
        const targetIndex = parent.layers.indexOf(targetLayer);

        if (draggedIndex !== -1 && targetIndex !== -1) {
            parent.layers.splice(draggedIndex, 1);
            parent.layers.splice(targetIndex, 0, draggedLayer);
        }

        this.updateLayerList();
    }    

    findParent(layerId, parent = this) {
        for (const layer of parent.layers) {
            if (layer.id === layerId) return parent;
            if (layer instanceof LayerGroup) {
                const found = this.findParent(layerId, layer);
                if (found) return found;
            }
        }
        return null;
    }

    moveLayerToGroup(layerId, groupId) {
        const layer = this.findLayer(layerId);
        const group = this.findLayer(groupId);
        
        if (layer && group instanceof LayerGroup) {
            // レイヤーを元の位置から削除
            this.removeLayerById(layerId);
            // グループに追加
            group.addLayer(layer);
            this.updateLayerList();
        }
    }

    
    //#endregion move



    //#region lock, Vis, Opacity

    setLayerOpacity(index, opacity) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].opacity = Math.max(0, Math.min(1, opacity));
        }
    }

    toggleLayerLock(index) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].locked = !this.layers[index].locked;
        }
    }

    toggleLayerLockById(id) {
        const layer = this.findLayer(id);
        if (layer) {
            layer.locked = !layer.locked;
        }
    }    

    toggleLayerVisibility(index) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].visible = !this.layers[index].visible;
        }
    }

    toggleLayerVisibilityById(id) {
        const layer = this.findLayer(id);
        if (layer) {
            layer.visible = !layer.visible;
        }
    }

    //#endregion lock, Vis, Opacity




    renameLayer(index, newName) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].name = newName;
        }
    }

    copyLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            const originalLayer = this.layers[index];
            const newLayer = new Layer(originalLayer.cells.length, originalLayer.cells[0].length, `${originalLayer.name} (Copy)`);
            newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
            newLayer.blendMode = originalLayer.blendMode;
            newLayer.visible = originalLayer.visible;
            this.layers.push(newLayer);
            return this.layers.length - 1; // 新しいレイヤーのインデックスを返す
        }
        return -1;
    }

    mergeLayers(targetIndex, sourceIndex) {
        if (targetIndex >= 0 && targetIndex < this.layers.length &&
            sourceIndex >= 0 && sourceIndex < this.layers.length &&
            targetIndex !== sourceIndex) {
            const targetLayer = this.layers[targetIndex];
            const sourceLayer = this.layers[sourceIndex];

            for (let row = 0; row < targetLayer.cells.length; row++) {
                for (let col = 0; col < targetLayer.cells[0].length; col++) {
                    const baseColor = targetLayer.cells[row][col];
                    const blendColor = sourceLayer.cells[row][col];
                    targetLayer.cells[row][col] = applyBlendMode(baseColor, blendColor, sourceLayer.blendMode);
                }
            }

            this.layers.splice(sourceIndex, 1);
            this.currentLayerIndex = targetIndex;
            return true;
        }
        return false;
    }

    updateLayerList() {

        const layerList = document.getElementById('layerList');
        layerList.innerHTML = '';

        const createLayerItem = (layer, index, indent = 0) => {

            // tab全体
            const list_tab = document.createElement('li');

            const content_wrapper = document.createElement('div');
            content_wrapper.style.paddingLeft = `${indent * 20}px`;
            list_tab.appendChild(content_wrapper);


            
            const left_tab = document.createElement('div');            
            left_tab.style.display = 'flex';
            left_tab.style.flexDirection = 'row';
            content_wrapper.appendChild(left_tab);
            

            //#region 可視性チェックボックス
            const visibilityCheckbox = document.createElement('input');
            visibilityCheckbox.type = 'checkbox';
            visibilityCheckbox.className = 'layerList-visibility';
            visibilityCheckbox.checked = layer.visible;
            visibilityCheckbox.addEventListener('change', () => handleToggleLayerVisibility(index));
            left_tab.appendChild(visibilityCheckbox);
            //#endregion 可視性チェックボックス

            //#region レイヤー選択ラジオボタン
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'layer';
            radio.value = index;
            radio.checked = index === this.currentLayerIndex;
            radio.addEventListener('change', () => this.setCurrentLayerIndex(index));
            left_tab.appendChild(radio);
            //#endregion レイヤー選択ラジオボタン

            //#region レイヤー操作ボタン
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'layerList-buttons';

            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'layerList-button';
            upButton.addEventListener('click', () => handleMoveLayerUp(index));
            buttonContainer.appendChild(upButton);

            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'layerList-button';
            downButton.addEventListener('click', () => handleMoveLayerDown(index));
            buttonContainer.appendChild(downButton);

            left_tab.appendChild(buttonContainer);
            //#endregion レイヤー操作ボタン            

            // 中央タブ
            const middle_tab = document.createElement('div');            
            middle_tab.style.display = 'flex';
            middle_tab.style.flexDirection = 'column';
            content_wrapper.appendChild(middle_tab);            

            // レイヤー名
            const nameSpan = document.createElement('span');
            nameSpan.textContent = layer.name;
            nameSpan.addEventListener('dblclick', () => this.renameLayer(index));
            middle_tab.appendChild(nameSpan);            

            // ブレンドモード選択
            const blendModeSelect = document.createElement('select');
            blendModeSelect.innerHTML = `
                <option value="normal" ${layer.blendMode === 'normal' ? 'selected' : ''}>Normal</option>
                <option value="multiply" ${layer.blendMode === 'multiply' ? 'selected' : ''}>Multiply</option>
                <option value="screen" ${layer.blendMode === 'screen' ? 'selected' : ''}>Screen</option>
                <option value="overlay" ${layer.blendMode === 'overlay' ? 'selected' : ''}>Overlay</option>
                <option value="darken" ${layer.blendMode === 'darken' ? 'selected' : ''}>Darken</option>
                <option value="lighten" ${layer.blendMode === 'lighten' ? 'selected' : ''}>Lighten</option>
                <option value="color-dodge" ${layer.blendMode === 'color-dodge' ? 'selected' : ''}>Color Dodge</option>
                <option value="color-burn" ${layer.blendMode === 'color-burn' ? 'selected' : ''}>Color Burn</option>
                <option value="hard-light" ${layer.blendMode === 'hard-light' ? 'selected' : ''}>Hard Light</option>
                <option value="soft-light" ${layer.blendMode === 'soft-light' ? 'selected' : ''}>Soft Light</option>
                <option value="difference" ${layer.blendMode === 'difference' ? 'selected' : ''}>Difference</option>
                <option value="exclusion" ${layer.blendMode === 'exclusion' ? 'selected' : ''}>Exclusion</option>
            `;
            blendModeSelect.addEventListener('change', (e) =>handleBlendModeSelect(e, layer));
            middle_tab.appendChild(blendModeSelect);

            //#region 不透明度スライダー
            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = layer.opacity || 1;
            
            opacitySlider.addEventListener('input', (e)=>handleOpacitySlider(e, index));
            middle_tab.appendChild(opacitySlider);
            //#endregion 不透明度スライダー

            //#region ロックボタン
            const lockButton = document.createElement('button');
            lockButton.textContent = layer.locked ? '🔒' : '🔓';
            lockButton.addEventListener('click', () => {
                this.toggleLayerLock(index);
                lockButton.textContent = layer.locked ? '🔒' : '🔓';
            });
            //r_tab.appendChild(lockButton);
            //li.appendChild(lockButton);
            left_tab.insertBefore(lockButton, buttonContainer);
            //content_wrapper.insertBefore(lockButton, m_tab);
            //#endregion ロックボタン
        
            if (layer instanceof LayerGroup) {
                const toggleButton = document.createElement('button');
                toggleButton.textContent = layer.expanded ? '▼' : '▶';
                toggleButton.addEventListener('click', () => {
                    layer.expanded = !layer.expanded;
                    this.updateLayerList();
                });
                left_tab.appendChild(toggleButton);

                if (layer.expanded) {
                    layer.layers.forEach(subLayer => {
                        left_tab.appendChild(createLayerItem(subLayer, indent + 1));
                    });
                }
            }                
            // // グループ展開/折りたたみボタン
            // const toggleButton = document.createElement('button');
            // toggleButton.textContent = layer.expanded ? '▼' : '▶';
            // toggleButton.addEventListener('click', () => {
            //     layer.expanded = !layer.expanded;
            //     this.updateLayerList();
            // });
            // content_wrapper.insertBefore(toggleButton, nameSpan);
            
            //return li;
            return list_tab;
        };

        const renderLayers = (layers, indent = 0) => {
            layers.forEach((layer, index) => {
                const li = createLayerItem(layer, index, indent);
                layerList.appendChild(li);

                if (layer.layers && layer.expanded) {
                    renderLayers(layer.layers, indent + 1);
                }
            });
        };

        renderLayers(this.layers);
    }

    //#region draw

    // 再帰的にレイヤーを描画するメソッド
    drawLayers(ctx) {
        const drawLayer = (layer) => {
            if (!layer.visible) return;

            if (layer instanceof Layer) {
                // 通常のレイヤーの描画ロジック
                ctx.globalAlpha = layer.opacity;
                ctx.globalCompositeOperation = layer.blendMode;
                // レイヤーのセルを描画するロジック...
            } else if (layer instanceof LayerGroup) {
                // グループ内のレイヤーを再帰的に描画
                layer.layers.forEach(drawLayer);
            }
        };

        this.layers.forEach(drawLayer);
    }

    //#endregion draw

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

    const currentIndex = layerManager.currentLayerIndex;
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentIndex, newName);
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
    const currentIndex = layerManager.currentLayerIndex;
    const newIndex = layerManager.copyLayer(currentIndex);
    if (newIndex !== -1) {
        layerManager.updateLayerList();
        grid.draw();
    }
}

function mergeCurrentLayer() {
    const currentIndex = layerManager.currentLayerIndex;
    if (currentIndex > 0) {
        if (layerManager.mergeLayers(currentIndex - 1, currentIndex)) {
            layerManager.updateLayerList();
            grid.draw();
        }
    } else {
        alert('最上位のレイヤーは統合できません。');
    }
}

function handleShowOnlySelectedLayer() {
    layerManager.layers.forEach((layer, index) => {
        layer.visible = (index === layerManager.currentLayerIndex);
    });
    layerManager.updateLayerList();
    grid.draw();
}


function handleBlendModeSelect(e, layer){
    layer.blendMode = e.target.value;
    grid.draw();
}

function handleOpacitySlider(e, index){
    layerManager.setLayerOpacity(index, parseFloat(e.target.value));
    grid.draw();
}

//GUI構築はupdateLayerListが行う
function handleMoveLayerUp(layerIndex) {
    layerManager.moveLayerUp(layerIndex);
    layerManager.updateLayerList();
    grid.draw();
}

function handleMoveLayerDown(layerIndex) {
    layerManager.moveLayerDown(layerIndex);
    layerManager.updateLayerList();
    grid.draw();
}

function handleToggleLayerVisibility(layerIndex) {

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

