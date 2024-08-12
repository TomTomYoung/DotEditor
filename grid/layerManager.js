// class LayerManager {

//     constructor() {
//         if (LayerManager.instance) {
//             return LayerManager.instance;
//         }
//         this.layers = [];
//         //this.currentLayerIndex = -1;
//         this.currentLayer = null;
//         this.currentLayerId = -1;
//         this.layerCount = 0;

//         LayerManager.instance = this;
//     }

//     static getInstance() {
//         if (!LayerManager.instance) {
//             LayerManager.instance = new LayerManager();
//         }
//         return LayerManager.instance;
//     }

//     getCurrentLayer() {        
//         return this.currentLayer;
//         //return this.layers[this.currentLayerIndex];
//     }

//     // setCurrentLayerIndex(index) {
//     //     if (index >= 0 && index < this.layers.length) {
//     //         this.currentLayerIndex = index;
//     //     }
//     // }

//     setCurrentLayer(layer, id){
//         this.currentLayer = layer;
//         this.currentLayerId = id;
//     }

//     getLayerCount() {
//         return this.layers.length;
//     }



//     //#region reset/clear

//     reset() {
//         this.layers = [];
//         // this.currentLayerIndex = -1;
//         this.currentLayer = null;
//         this.currentLayerId = -1;
//         this.layerCount = 0;
//     }

//     clearGrid() {
//         this.layers.forEach(layer => {
//             if (layer instanceof Layer) {
//                 layer.cells = layer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
//             } else if (layer instanceof LayerGroup) {
//                 this.clearLayerGroup(layer);
//             }
//         });
//     }

//     clearCurrentLayer() {
//         const currentLayer = this.getCurrentLayer();
//         if (currentLayer && currentLayer instanceof Layer) {
//             currentLayer.cells = currentLayer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
//         }
//     }

//     clearLayerGroup(group) {
//         group.layers.forEach(layer => {
//             if (layer instanceof Layer) {
//                 layer.cells = layer.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
//             } else if (layer instanceof LayerGroup) {
//                 this.clearLayerGroup(layer);
//             }
//         });
//     }
//     //#endregion reset/clear

//     //#region create/add/insert/remove


//     createLayer(rowCount, colCount, name = "", parentId = null) {
//         this.layerCount++;
//         const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
//         if (parentId) {
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 parent.layers.push(layer);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             this.layers.push(layer);
//         }
//         this.currentLayerId = layer.id;
//         this.currentLayer = layer;
//         return { newLayer: layer, newLayerId: layer.id };
//     }

//     createLayerAtNext(rowCount, colCount, name = "", currentId, parentId = null) {
//         this.layerCount++;

//         const current = this.findLayer(currentId);

//         const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
//         if (parentId) {
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 const currentIndex = parent.layers.indexOf(current);
//                 parent.layers.splice(currentIndex, 0, layer);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             const currentIndex = this.layers.indexOf(current);
//             this.layers.splice(currentIndex, 0, layer);

//             //this.layers.push(layer);
//         }
//         this.currentLayerId = layer.id;
//         this.currentLayer = layer;

//         if(!layer||layer.id){
//             new Error("createLayerAtNext failed");
//         }

//         return { newLayer: layer, newLayerId: layer.id };
//     }

//     createLayerGroup(name = "", parentId = null) {
//         this.layerCount++;
//         const group = new LayerGroup(name || `グループ ${this.layerCount}`);
//         if (parentId) {
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 parent.layers.push(group);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             this.layers.push(group);
//         }
//         this.currentLayerId = group.id;
//         this.currentLayer = group;
//         return { newGroup: group, newGroupId: group.id };
//     }

//     createLayerGroupAtNext(name = "", currentId, parentId = null) {
//         this.layerCount++;

//         const current = this.findLayer(currentId);
//         // const current = this.currentLayer.id;
        
//         const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        
//         if (parentId) {//LayerGroupである
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 const index = parent.layers.indexOf(current);
//                 parent.layers.splice(index, 0, group);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             const index = this.layers.indexOf(current);
//             this.layers.splice(index, 0, group);
//         }
//         this.currentLayerId = group.id;
//         this.currentLayer = group;
//         return { newGroup: group, newGroupId: group.id };
//     }


//     //ParentとIndexが既知の時
//     // //Insertと違い、Layer作成から実行
//     createLayerAt(index, rowCount, colCount, name = "", parentId = null) {
//         this.layerCount++;
//         const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
//         if (parentId) {
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 parent.layers.splice(index, 0, layer);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             this.layers.splice(index, 0, layer);
//         }
//         this.currentLayerId = layer.id;
//         this.currentLayer = layer;
//         return { newLayer: layer, newLayerId: layer.id };
//     }

//     //ParentとIndexが既知の時
//     createLayerGroupAt(index, name = "", parentId = null) {
//         this.layerCount++;
//         const group = new LayerGroup(name || `グループ ${this.layerCount}`);
//         if (parentId) {
//             const parent = this.findLayer(parentId);
//             if (parent instanceof LayerGroup) {
//                 parent.layers.splice(index, 0, group);
//             } else {
//                 throw new Error("Parent is not a LayerGroup");
//             }
//         } else {
//             this.layers.splice(index, 0, group);
//         }
//         this.currentLayerId = group.id;
//         this.currentLayer = group;
//         return { newGroup: group, newGroupId: group.id };
//     }

//     insertLayer(parentId, index, layer) {
//         this.layerCount++;
//         const parent = parentId ? this.findLayer(parentId) : this;
//         if (parent instanceof LayerGroup || parent === this) {
//             parent.layers.splice(index, 0, layer);
//             this.currentLayerId = layer.id;
//             this.currentLayer = layer;
//         }
//     }

//     removeLayer(id) {
//         const removeLayerRecursive = (layers) => {
//             for (let i = 0; i < layers.length; i++) {
//                 if (layers[i].id === id) {
//                     layers.splice(i, 1);
//                     return true;
//                 }
//                 if (layers[i] instanceof LayerGroup) {
//                     if (removeLayerRecursive(layers[i].layers)) {
//                         return true;
//                     }
//                 }
//             }
//             return false;
//         };

//         if (removeLayerRecursive(this.layers)) {
//             // レイヤーが削除された場合、現在のレイヤーを更新
//             if (this.currentLayerId === id) {
//                 const flatLayers = this.getFlattenedLayers();
//                 this.currentLayerId = flatLayers.length > 0 ? flatLayers[0].id : null;
//                 this.currentLayer = this.findLayer(this.currentLayerId);
//             }
//         }
//     }





//     //#endregion create/add/insert/remove


//     //#region move

//     // Currentのみの切り替え
//     moveSelectionUp() {
//         const upperLayer = this.getAdjacentLayer(this.currentLayerId, 'up');
//         if (upperLayer) {
//             //this.setCurrentLayer(upperLayer.id);
//             this.currentLayer = upperLayer;
//             this.currentLayerId = upperLayer.id;
//             console.log('Moved selection up to:', upperLayer.name);
//         } else {
//             console.log('Already at the top layer');
//         }
//     }

//     moveSelectionDown() {
//         const lowerLayer = this.getAdjacentLayer(this.currentLayerId, 'down');
//         if (lowerLayer) {
//             // this.setCurrentLayer(lowerLayer.id);
//             this.currentLayer = lowerLayer;
//             this.currentLayerId = lowerLayer.id;            
//             console.log('Moved selection down to:', lowerLayer.name);
//         } else {
//             console.log('Already at the bottom layer');
//         }
//     }    




//     //レイヤーをGroupの末尾に移動
//     moveLayerToGroup(layerId, groupId) {
//         const layer = this.findLayer(layerId);
//         const group = this.findLayer(groupId);

//         if (layer && group instanceof LayerGroup) {
                        
//             this.removeLayer(layerId);
//             group.layers.push(layer);

//             this.currentLayer = layer;
//             this.currentLayerId = layer.id;
//         } else {
//             throw new Error("Invalid layer or group");
//         }
//     }

//     //既存のレイヤーをGroupの指定位置へ移動
//     moveLayerToGroupAt(id, targetParentId, targetIndex) {
//         const layer = this.findLayer(id);
//         if (!layer) return;
//         this.removeLayer(id);
//         //insertはcurrentLayerおよびcurrentLayerIdを更新する
//         this.insertLayer(targetParentId, targetIndex, layer);
//     }    




//     //順序入れ替え
//     //Groupはまたがない
//     moveLayerUp(layerId) {
//         const { layer, parent, index } = this.findLayerAndParent(layerId);
//         if (layer && parent && index > 0) {
//             parent.layers.splice(index, 1);
//             parent.layers.splice(index - 1, 0, layer);
//             this.currentLayer = layer;
//             this.currentLayerId = layerId;
//         } else if (layer && !parent && index > 0) {
//             // ルートレベルのレイヤー移動
//             this.layers.splice(index, 1);
//             this.layers.splice(index - 1, 0, layer);
//             this.currentLayer = layer;
//             this.currentLayerId = layerId;
//         }
//     }

//     moveLayerDown(layerId) {
//         const { layer, parent, index } = this.findLayerAndParent(layerId);
//         if (layer && parent && index < parent.layers.length - 1) {
//             parent.layers.splice(index, 1);
//             parent.layers.splice(index + 1, 0, layer);
//             this.currentLayer = layer;
//             this.currentLayerId = layerId;
//         } else if (layer && !parent && index < this.layers.length - 1) {
//             // ルートレベルのレイヤー移動
//             this.layers.splice(index, 1);
//             this.layers.splice(index + 1, 0, layer);
//             this.currentLayer = layer;
//             this.currentLayerId = layerId;
//         }
//     }

//     //#endregion move

//     //#region 探索/path

//     findLayer(id, layers = this.layers) {
//         for (const layer of layers) {
//             if (layer.id === id) return layer;
//             if (layer instanceof LayerGroup) {
//                 const found = this.findLayer(id, layer.layers);
//                 if (found) return found;
//             }
//         }
//         return null;
//     }

//     findParent(layerId, parent = this) {
//         for (let i = 0; i < parent.layers.length; i++) {
//             if (parent.layers[i].id === layerId) {
//                 return parent;
//             }
//             if (parent.layers[i] instanceof LayerGroup) {
//                 const result = this.findParent(layerId, parent.layers[i]);
//                 if (result) return result;
//             }
//         }
//         return null;
//     }        

//     findLayerAndParent(layerId, parent = this, layers = this.layers) {
//         for (let i = 0; i < layers.length; i++) {
//             if (layers[i].id === layerId) {
//                 return { layer: layers[i], parent, index: i };
//             }
//             if (layers[i] instanceof LayerGroup) {
//                 const result = this.findLayerAndParent(layerId, layers[i], layers[i].layers);
//                 if (result.layer) return result;
//             }
//         }
//         return { layer: null, parent: null, index: -1 };
//     }    

//     // レイヤーの階層構造を考慮したインデックスを取得
//     getLayerPath(id) {
//         const path = [];
//         const findPath = (layers, targetId, currentPath) => {
//             for (let i = 0; i < layers.length; i++) {
//                 const layer = layers[i];
//                 const newPath = [...currentPath, i];
//                 if (layer.id === targetId) {
//                     path.push(...newPath);
//                     return true;
//                 }
//                 if (layer instanceof LayerGroup) {
//                     if (findPath(layer.layers, targetId, newPath)) {
//                         return true;
//                     }
//                 }
//             }
//             return false;
//         };
//         findPath(this.layers, id, []);
//         return path;
//     }

//     // パス（indexのリスト）に基づいてレイヤーを取得
//     getLayerByPath(path) {
//         let current = this.layers;
//         for (const index of path) {
//             if (current[index] instanceof LayerGroup) {
//                 current = current[index].layers;
//             } else {
//                 return current[index];
//             }
//         }
//         return null;
//     }


//     getNext(currentLayerId){
//         return this.getAdjacentLayer(currentLayerId, "down");
//     }

//     //upがindex-1です。
//     getPrev(currentLayerId){
//         return this.getAdjacentLayer(currentLayerId, "up");
//     }

//     //上下のレイヤーを得る
//     getAdjacentLayer(currentLayerId, direction) {
//         const path = this.getLayerPath(currentLayerId);
//         if (path.length === 0) return null;

//         if (direction === 'up') {
//             // 一つ上のレイヤーを取得
//             if (path.length === 1 && path[0] > 0) {
//                 // ルートレベルで上に移動
//                 return this.getLayerByPath([path[0] - 1]);
//             } else if (path.length > 1) {
//                 // グループ内で上に移動
//                 const parentPath = path.slice(0, -1);
//                 const lastIndex = path[path.length - 1];
//                 if (lastIndex > 0) {
//                     return this.getLastDescendant([...parentPath, lastIndex - 1]);
//                 } else {
//                     // グループの親レイヤーを返す
//                     return this.getLayerByPath(parentPath);
//                 }
//             }
//         } else if (direction === 'down') {
//             // 一つ下のレイヤーを取得
//             const nextPath = [...path];
//             nextPath[nextPath.length - 1]++;
//             const nextLayer = this.getLayerByPath(nextPath);
//             if (nextLayer) {
//                 return nextLayer;
//             } else if (path.length > 1) {
//                 // 親グループの次のレイヤーを探す
//                 return this.getNextLayerInParent(path);
//             }
//         }

//         return null;
//     }

//     //深さ優先で最初にたどり着く葉ノード
//     //LayerまたはLayer配列が空のLayerGroup
//     //多分上方向移動時、Groupから抜ける動作
//     getLastDescendant(path) {
//         let layer = this.getLayerByPath(path);
//         while (layer instanceof LayerGroup && layer.layers.length > 0) {
//             path.push(layer.layers.length - 1);
//             layer = layer.layers[layer.layers.length - 1];
//         }
//         return layer;
//     }
//     //多分下方向移動時、Groupから抜ける動作
//     getNextLayerInParent(path) {
//         while (path.length > 1) {
//             path.pop();
//             const nextPath = [...path];
//             nextPath[nextPath.length - 1]++;
//             const nextLayer = this.getLayerByPath(nextPath);
//             if (nextLayer) {
//                 return nextLayer;
//             }
//         }
//         return null;
//     }

//     //配列木構造をフラットな配列に変換する
//     getFlattenedLayers() {
//         const flattenLayers = (layers) => {
//             return layers.reduce((acc, layer) => {
//                 if (layer instanceof LayerGroup) {
//                     return [...acc, ...flattenLayers(layer.layers)];
//                 }
//                 return [...acc, layer];
//             }, []);
//         };
//         return flattenLayers(this.layers);
//     }

//     //#endregion 探索/path






//     //#region lock, Vis, Opacity

//     // setLayerOpacity(index, opacity) {
//     //     if (index >= 0 && index < this.layers.length) {
//     //         this.layers[index].opacity = Math.max(0, Math.min(1, opacity));
//     //     }
//     // }

//     setLayerOpacity(id, opacity) {
//         const layer = this.findLayer(id);
//         if(layer){
//             layer.opacity = Math.max(0, Math.min(1, opacity));
//         }
//     }    

//     // toggleLayerLock(index) {
//     //     if (index >= 0 && index < this.layers.length) {
//     //         this.layers[index].locked = !this.layers[index].locked;
//     //     }
//     // }


//     toggleLayerLock(id) {
//         const layer = this.findLayer(id);
//         if (layer) {
//             layer.locked = !layer.locked;
//         }
//     }    

//     // toggleLayerVisibility(index) {
//     //     if (index >= 0 && index < this.layers.length) {
//     //         this.layers[index].visible = !this.layers[index].visible;
//     //     }
//     // }

//     toggleLayerVisibility(id) {
//         const layer = this.findLayer(id);
//         if (layer) {
//             layer.visible = !layer.visible;
//         }
//     }

//     //#endregion lock, Vis, Opacity




//     renameLayer(layerId, newName) {
//         const layer = this.findLayer(layerId);
//         if (layer) {
//             layer.name = newName;
//             this.updateLayerList(); // UI更新
//         }
//     }

//     copyLayer(layerId) {
//         const originalLayer = this.findLayer(layerId);
//         if (originalLayer && !(originalLayer instanceof LayerGroup)) {
//             const newLayer = new Layer(
//                 originalLayer.cells.length,
//                 originalLayer.cells[0].length,
//                 `${originalLayer.name} (Copy)`
//             );
//             newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
//             newLayer.blendMode = originalLayer.blendMode;
//             newLayer.visible = originalLayer.visible;

//             const { parent } = this.findLayerAndParent(layerId);
//             if (parent) {
//                 parent.layers.push(newLayer);
//             } else {
//                 this.layers.push(newLayer);
//             }

//             this.currentLayerId = newLayer.id;
//             this.currentLayer = newLayer;
//             this.updateLayerList(); // UI更新
//             return newLayer.id;
//         }
//         return null;
//     }

//     mergeLayers(targetLayerId, sourceLayerId) {
//         const targetLayer = this.findLayer(targetLayerId);
//         const sourceLayer = this.findLayer(sourceLayerId);            

//         if (targetLayer && sourceLayer && 
//             !(targetLayer instanceof LayerGroup) && 
//             !(sourceLayer instanceof LayerGroup) && 
//             targetLayerId !== sourceLayerId) {

//             for (let row = 0; row < targetLayer.cells.length; row++) {
//                 for (let col = 0; col < targetLayer.cells[0].length; col++) {
//                     const baseColor = targetLayer.cells[row][col];
//                     const blendColor = sourceLayer.cells[row][col];
//                     targetLayer.cells[row][col] = applyBlendMode(baseColor, blendColor, sourceLayer.blendMode);
//                 }
//             }

//             console.log("remove temae");

//             this.removeLayer(sourceLayerId);
//             this.currentLayerId = targetLayerId;
//             this.currentLayer = targetLayer;
//             this.updateLayerList(); // UI更新
//             return true;
//         }
//         return false;
//     }

//     updateLayerList() {

//         const layerList = document.getElementById('layerList');
//         layerList.innerHTML = '';

//         const createLayerItem = (layer, indent = 0) => {

//             // tab全体
//             const list_tab = document.createElement('li');

//             const content_wrapper = document.createElement('div');
//             content_wrapper.style.paddingLeft = `${indent * 20}px`;
//             list_tab.appendChild(content_wrapper);


            
//             const left_tab = document.createElement('div');            
//             left_tab.style.display = 'flex';
//             left_tab.style.flexDirection = 'row';
//             content_wrapper.appendChild(left_tab);
            

//             //#region 可視性チェックボックス
//             const visibilityCheckbox = document.createElement('div');
//             visibilityCheckbox.className = 'eye';
//             if (!layer.visible) {
//                 visibilityCheckbox.classList.add('closed');
//             }
//             visibilityCheckbox.addEventListener('click', () => handleToggleLayerVisibility(visibilityCheckbox, layer.id));
//             left_tab.appendChild(visibilityCheckbox);

            
//             // //#region 可視性チェックボックス
//             // const visibilityCheckbox = document.createElement('input');
//             // visibilityCheckbox.type = 'checkbox';
//             // //visibilityCheckbox.className = 'layerList-visibility';
//             // visibilityCheckbox.className = 'eye';
//             // visibilityCheckbox.checked = layer.visible;
//             // visibilityCheckbox.addEventListener('change', () => handleToggleLayerVisibility(visibilityCheckbox, layer.id));
//             // left_tab.appendChild(visibilityCheckbox);
//             // //#endregion 可視性チェックボックス

//             //#region レイヤー選択ラジオボタン
//             // const radio = document.createElement('input');
//             // radio.type = 'radio';
//             // radio.name = 'layer';
//             // radio.value = index;
//             // radio.checked = index === this.currentLayerIndex;
//             // radio.addEventListener('change', () => this.setCurrentLayerIndex(index));
//             // left_tab.appendChild(radio);

//             const radio = document.createElement('input');
//             radio.type = 'radio';
//             radio.name = 'layer';            
//             radio.checked = layer.id === this.currentLayerId;
//             radio.addEventListener('change', () => this.setCurrentLayer(layer, layer.id));
//             left_tab.appendChild(radio);            
//             //#endregion レイヤー選択ラジオボタン

//             //#region レイヤー操作ボタン
//             const buttonContainer = document.createElement('div');
//             buttonContainer.className = 'layerList-buttons';

//             const upButton = document.createElement('button');
//             upButton.textContent = '↑';
//             upButton.className = 'layerList-button';
//             upButton.addEventListener('click', () => handleMoveLayerUp(layer.id));
//             buttonContainer.appendChild(upButton);

//             const downButton = document.createElement('button');
//             downButton.textContent = '↓';
//             downButton.className = 'layerList-button';
//             downButton.addEventListener('click', () => handleMoveLayerDown(layer.id));
//             buttonContainer.appendChild(downButton);

//             left_tab.appendChild(buttonContainer);
//             //#endregion レイヤー操作ボタン            

//             // 中央タブ
//             const middle_tab = document.createElement('div');            
//             middle_tab.style.display = 'flex';
//             middle_tab.style.flexDirection = 'column';
//             content_wrapper.appendChild(middle_tab);            

//             // レイヤー名
//             const nameSpan = document.createElement('span');
//             nameSpan.textContent = layer.name;
//             nameSpan.addEventListener('dblclick', () => this.renameLayer(layer.id));
//             middle_tab.appendChild(nameSpan);            

//             // ブレンドモード選択
//             const blendModeSelect = document.createElement('select');
//             blendModeSelect.innerHTML = `
//                 <option value="normal" ${layer.blendMode === 'normal' ? 'selected' : ''}>Normal</option>
//                 <option value="multiply" ${layer.blendMode === 'multiply' ? 'selected' : ''}>Multiply</option>
//                 <option value="screen" ${layer.blendMode === 'screen' ? 'selected' : ''}>Screen</option>
//                 <option value="overlay" ${layer.blendMode === 'overlay' ? 'selected' : ''}>Overlay</option>
//                 <option value="darken" ${layer.blendMode === 'darken' ? 'selected' : ''}>Darken</option>
//                 <option value="lighten" ${layer.blendMode === 'lighten' ? 'selected' : ''}>Lighten</option>
//                 <option value="color-dodge" ${layer.blendMode === 'color-dodge' ? 'selected' : ''}>Color Dodge</option>
//                 <option value="color-burn" ${layer.blendMode === 'color-burn' ? 'selected' : ''}>Color Burn</option>
//                 <option value="hard-light" ${layer.blendMode === 'hard-light' ? 'selected' : ''}>Hard Light</option>
//                 <option value="soft-light" ${layer.blendMode === 'soft-light' ? 'selected' : ''}>Soft Light</option>
//                 <option value="difference" ${layer.blendMode === 'difference' ? 'selected' : ''}>Difference</option>
//                 <option value="exclusion" ${layer.blendMode === 'exclusion' ? 'selected' : ''}>Exclusion</option>
//             `;
//             blendModeSelect.addEventListener('change', (e) =>handleBlendModeSelect(e, layer));
//             middle_tab.appendChild(blendModeSelect);

//             //#region 不透明度スライダー
//             const opacitySlider = document.createElement('input');
//             opacitySlider.type = 'range';
//             opacitySlider.min = '0';
//             opacitySlider.max = '1';
//             opacitySlider.step = '0.1';
//             opacitySlider.value = layer.opacity || 1;
            
//             opacitySlider.addEventListener('input', (e)=>handleOpacitySlider(e, layer.id));
//             middle_tab.appendChild(opacitySlider);
//             //#endregion 不透明度スライダー

//             //#region ロックボタン
//             const lockButton = document.createElement('button');
//             lockButton.textContent = layer.locked ? '🔒' : '🔓';
//             lockButton.addEventListener('click', () => {
//                 this.toggleLayerLock(layer.id);
//                 lockButton.textContent = layer.locked ? '🔒' : '🔓';
//             });
//             //r_tab.appendChild(lockButton);
//             //li.appendChild(lockButton);
//             left_tab.insertBefore(lockButton, buttonContainer);
//             //content_wrapper.insertBefore(lockButton, m_tab);
//             //#endregion ロックボタン
        
//             if (layer instanceof LayerGroup) {
//                 const toggleButton = document.createElement('button');
//                 toggleButton.textContent = layer.expanded ? '▼' : '▶';
//                 toggleButton.addEventListener('click', () => {
//                     layer.expanded = !layer.expanded;
//                     this.updateLayerList();
//                 });
//                 left_tab.appendChild(toggleButton);

//                 if (layer.expanded) {
//                     layer.layers.forEach(subLayer => {
//                         left_tab.appendChild(createLayerItem(subLayer, indent + 1));
//                     });
//                 }
//             }                
//             // // グループ展開/折りたたみボタン
//             // const toggleButton = document.createElement('button');
//             // toggleButton.textContent = layer.expanded ? '▼' : '▶';
//             // toggleButton.addEventListener('click', () => {
//             //     layer.expanded = !layer.expanded;
//             //     this.updateLayerList();
//             // });
//             // content_wrapper.insertBefore(toggleButton, nameSpan);
            
//             //return li;
//             return list_tab;
//         };

//         const renderLayers = (layers, indent = 0) => {
//             layers.forEach((layer, index) => {
//                 const li = createLayerItem(layer, indent);
//                 layerList.appendChild(li);

//                 if (layer.layers && layer.expanded) {
//                     renderLayers(layer.layers, indent + 1);
//                 }
//             });
//         };

//         renderLayers(this.layers);
//     }

//     //#region draw

//     // 再帰的にレイヤーを描画するメソッド
//     drawLayers(ctx) {
//         const drawLayer = (layer) => {
//             if (!layer.visible) return;

//             if (layer instanceof Layer) {
//                 // 通常のレイヤーの描画ロジック
//                 ctx.globalAlpha = layer.opacity;
//                 ctx.globalCompositeOperation = layer.blendMode;
//                 // レイヤーのセルを描画するロジック...
//             } else if (layer instanceof LayerGroup) {
//                 // グループ内のレイヤーを再帰的に描画
//                 layer.layers.forEach(drawLayer);
//             }
//         };

//         this.layers.forEach(drawLayer);
//     }

//     //#endregion draw

// }



class LayerManager {
    constructor(grid) {
        // if (LayerManager.instance) {
        //     return LayerManager.instance;
        // }
        this.grid = grid;
        this.layers = [];
        this.currentLayer = null;
        this.currentLayerId = -1;
        this.layerCount = 0;
        //LayerManager.instance = this;
    }

    // static getInstance(grid) {
    //     if (!LayerManager.instance) {
    //         LayerManager.instance = new LayerManager();
    //     }
    //     return LayerManager.instance;
    // }

    getCurrentLayer() {
        return this.currentLayer;
    }

    setCurrentLayer(layer, id) {
        this.currentLayer = layer;
        this.currentLayerId = id;
    }

    getLayerCount() {
        return this.layers.length;
    }

    reset() {
        this.layers = [];
        this.currentLayer = null;
        this.currentLayerId = -1;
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

    createLayer(rowCount, colCount, name = "", parentId = null) {
        this.layerCount++;
        const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.layers.push(layer);
        }
        this.currentLayerId = layer.id;
        this.currentLayer = layer;
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerAtNext(rowCount, colCount, name = "", currentId, parentId = null) {
        this.layerCount++;
        const current = this.findLayer(currentId);
        const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                const currentIndex = parent.layers.indexOf(current);
                parent.layers.splice(currentIndex, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const currentIndex = this.layers.indexOf(current);
            this.layers.splice(currentIndex, 0, layer);
        }
        this.currentLayerId = layer.id;
        this.currentLayer = layer;
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerGroup(name = "New Group", parentId = null) {
        this.layerCount++;
        const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.layers.push(group);
        }
        this.currentLayerId = group.id;
        this.currentLayer = group;
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAtNext(name = "", currentId, parentId = null) {
        this.layerCount++;
        const current = this.findLayer(currentId);
        const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                const index = parent.layers.indexOf(current);
                parent.layers.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const index = this.layers.indexOf(current);
            this.layers.splice(index, 0, group);
        }
        this.currentLayerId = group.id;
        this.currentLayer = group;
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerAt(index, rowCount, colCount, name = "", parentId = null) {
        this.layerCount++;
        const layer = new Layer(rowCount, colCount, name || `レイヤー ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.layers.splice(index, 0, layer);
        }
        this.currentLayerId = layer.id;
        this.currentLayer = layer;
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerGroupAt(index, name = "", parentId = null) {
        this.layerCount++;
        const group = new LayerGroup(name || `グループ ${this.layerCount}`);
        if (parentId) {
            const parent = this.findLayer(parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.layers.splice(index, 0, group);
        }
        this.currentLayerId = group.id;
        this.currentLayer = group;
        return { newGroup: group, newGroupId: group.id };
    }

    removeLayer(id) {
        const removeLayerRecursive = (layers) => {
            for (let i = 0; i < layers.length; i++) {
                if (layers[i].id === id) {
                    layers.splice(i, 1);
                    return true;
                }
                if (layers[i] instanceof LayerGroup) {
                    if (removeLayerRecursive(layers[i].layers)) {
                        return true;
                    }
                }
            }
            return false;
        };

        if (removeLayerRecursive(this.layers)) {
            if (this.currentLayerId === id) {
                const flatLayers = this.getFlattenedLayers();
                this.currentLayerId = flatLayers.length > 0 ? flatLayers[0].id : null;
                this.currentLayer = this.findLayer(this.currentLayerId);
            }
        }
    }

    moveLayerToGroup(layerId, groupId) {
        const layer = this.findLayer(layerId);
        const group = this.findLayer(groupId);

        if (layer && group instanceof LayerGroup) {
            this.removeLayer(layerId);
            group.layers.push(layer);
            this.currentLayer = layer;
            this.currentLayerId = layer.id;
        } else {
            throw new Error("Invalid layer or group");
        }
    }

    moveLayerToGroupAt(id, targetParentId, targetIndex) {
        const layer = this.findLayer(id);
        if (!layer) return;
        this.removeLayer(id);
        this.insertLayer(targetParentId, targetIndex, layer);
    }

    moveLayerUp(layerId) {
        const { layer, parent, index } = this.findLayerAndParent(layerId);
        if (layer && parent && index > 0) {
            parent.layers.splice(index, 1);
            parent.layers.splice(index - 1, 0, layer);
            this.currentLayer = layer;
            this.currentLayerId = layerId;
        } else if (layer && !parent && index > 0) {
            this.layers.splice(index, 1);
            this.layers.splice(index - 1, 0, layer);
            this.currentLayer = layer;
            this.currentLayerId = layerId;
        }
    }

    moveLayerDown(layerId) {
        const { layer, parent, index } = this.findLayerAndParent(layerId);
        if (layer && parent && index < parent.layers.length - 1) {
            parent.layers.splice(index, 1);
            parent.layers.splice(index + 1, 0, layer);
            this.currentLayer = layer;
            this.currentLayerId = layerId;
        } else if (layer && !parent && index < this.layers.length - 1) {
            this.layers.splice(index, 1);
            this.layers.splice(index + 1, 0, layer);
            this.currentLayer = layer;
            this.currentLayerId = layerId;
        }
    }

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

    findParent(layerId, parent = this) {
        for (let i = 0; i < parent.layers.length; i++) {
            if (parent.layers[i].id === layerId) {
                return parent;
            }
            if (parent.layers[i] instanceof LayerGroup) {
                const result = this.findParent(layerId, parent.layers[i]);
                if (result) return result;
            }
        }
        return null;
    }

    findLayerAndParent(layerId, parent = this, layers = this.layers) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                return { layer: layers[i], parent, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                const result = this.findLayerAndParent(layerId, layers[i], layers[i].layers);
                if (result.layer) return result;
            }
        }
        return { layer: null, parent: null, index: -1 };
    }

    getLayerPath(id) {
        const path = [];
        const findPath = (layers, targetId, currentPath) => {
            for (let i = 0; i < layers.length; i++) {
                const layer = layers[i];
                const newPath = [...currentPath, i];
                if (layer.id === targetId) {
                    path.push(...newPath);
                    return true;
                }
                if (layer instanceof LayerGroup) {
                    if (findPath(layer.layers, targetId, newPath)) {
                        return true;
                    }
                }
            }
            return false;
        };
        findPath(this.layers, id, []);
        return path;
    }

    getLayerByPath(path) {
        let current = this.layers;
        for (const index of path) {
            if (current[index] instanceof LayerGroup) {
                current = current[index].layers;
            } else {
                return current[index];
            }
        }
        return null;
    }

    getAdjacentLayer(currentLayerId, direction) {
        const path = this.getLayerPath(currentLayerId);
        if (path.length === 0) return null;

        if (direction === 'up') {
            if (path.length === 1 && path[0] > 0) {
                return this.getLayerByPath([path[0] - 1]);
            } else if (path.length > 1) {
                const parentPath = path.slice(0, -1);
                const lastIndex = path[path.length - 1];
                if (lastIndex > 0) {
                    return this.getLastDescendant([...parentPath, lastIndex - 1]);
                } else {
                    return this.getLayerByPath(parentPath);
                }
            }
        } else if (direction === 'down') {
            const nextPath = [...path];
            nextPath[nextPath.length - 1]++;
            const nextLayer = this.getLayerByPath(nextPath);
            if (nextLayer) {
                return nextLayer;
            } else if (path.length > 1) {
                return this.getNextLayerInParent(path);
            }
        }

        return null;
    }

    getLastDescendant(path) {
        let layer = this.getLayerByPath(path);
        while (layer instanceof LayerGroup && layer.layers.length > 0) {
            path.push(layer.layers.length - 1);
            layer = layer.layers[layer.layers.length - 1];
        }
        return layer;
    }

    getNextLayerInParent(path) {
        while (path.length > 1) {
            path.pop();
            const nextPath = [...path];
            nextPath[nextPath.length - 1]++;
            const nextLayer = this.getLayerByPath(nextPath);
            if (nextLayer) {
                return nextLayer;
            }
        }
        return null;
    }

    getFlattenedLayers() {
        const flattenLayers = (layers) => {
            return layers.reduce((acc, layer) => {
                if (layer instanceof LayerGroup) {
                    return [...acc, ...flattenLayers(layer.layers)];
                }
                return [...acc, layer];
            }, []);
        };
        return flattenLayers(this.layers);
    }

    setLayerOpacity(id, opacity) {
        const layer = this.findLayer(id);
        if(layer){
            layer.opacity = Math.max(0, Math.min(1, opacity));
        }
    }    

    toggleLayerLock(id) {
        const layer = this.findLayer(id);
        if (layer) {
            layer.locked = !layer.locked;
        }
    }    

    toggleLayerVisibility(id) {
        const layer = this.findLayer(id);
        if (layer) {
            layer.visible = !layer.visible;
        }
    }

    renameLayer(layerId, newName) {
        const layer = this.findLayer(layerId);
        if (layer) {
            layer.name = newName;
            this.updateLayerList(); // UI更新
        }
    }

    copyLayer(layerId) {
        const originalLayer = this.findLayer(layerId);
        if (originalLayer && !(originalLayer instanceof LayerGroup)) {
            const newLayer = new Layer(
                originalLayer.cells.length,
                originalLayer.cells[0].length,
                `${originalLayer.name} (Copy)`
            );
            newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
            newLayer.blendMode = originalLayer.blendMode;
            newLayer.visible = originalLayer.visible;

            const { parent } = this.findLayerAndParent(layerId);
            if (parent) {
                parent.layers.push(newLayer);
            } else {
                this.layers.push(newLayer);
            }

            this.currentLayerId = newLayer.id;
            this.currentLayer = newLayer;
            this.updateLayerList(); // UI更新
            return newLayer.id;
        }
        return null;
    }

    mergeLayers(targetLayerId, sourceLayerId) {
        const targetLayer = this.findLayer(targetLayerId);
        const sourceLayer = this.findLayer(sourceLayerId);            

        if (targetLayer && sourceLayer && 
            !(targetLayer instanceof LayerGroup) && 
            !(sourceLayer instanceof LayerGroup) && 
            targetLayerId !== sourceLayerId) {

            for (let row = 0; row < targetLayer.cells.length; row++) {
                for (let col = 0; col < targetLayer.cells[0].length; col++) {
                    const baseColor = targetLayer.cells[row][col];
                    const blendColor = sourceLayer.cells[row][col];
                    targetLayer.cells[row][col] = applyBlendMode(baseColor, blendColor, sourceLayer.blendMode);
                }
            }

            this.removeLayer(sourceLayerId);
            this.currentLayerId = targetLayerId;
            this.currentLayer = targetLayer;
            this.updateLayerList(); // UI更新
            return true;
        }
        return false;
    }

    updateLayerList() {
        const layerList = document.getElementById('layerList');
        layerList.innerHTML = '';

        const createLayerItem = (layer, indent = 0) => {
            const list_tab = document.createElement('li');

            const content_wrapper = document.createElement('div');
            content_wrapper.style.paddingLeft = `${indent * 20}px`;
            list_tab.appendChild(content_wrapper);

            const left_tab = document.createElement('div');            
            left_tab.style.display = 'flex';
            left_tab.style.flexDirection = 'row';
            content_wrapper.appendChild(left_tab);

            const visibilityCheckbox = document.createElement('div');
            visibilityCheckbox.className = 'eye';
            if (!layer.visible) {
                visibilityCheckbox.classList.add('closed');
            }
            visibilityCheckbox.addEventListener('click', () => this.handleToggleLayerVisibility(visibilityCheckbox, layer.id));
            left_tab.appendChild(visibilityCheckbox);

            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'layer';            
            radio.checked = layer.id === this.currentLayerId;
            radio.addEventListener('change', () => this.setCurrentLayer(layer, layer.id));
            left_tab.appendChild(radio);            

            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'layerList-buttons';

            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'layerList-button';
            upButton.addEventListener('click', () => this.handleMoveLayerUp(layer.id));
            buttonContainer.appendChild(upButton);

            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'layerList-button';
            downButton.addEventListener('click', () => this.handleMoveLayerDown(layer.id));
            buttonContainer.appendChild(downButton);

            left_tab.appendChild(buttonContainer);

            const middle_tab = document.createElement('div');            
            middle_tab.style.display = 'flex';
            middle_tab.style.flexDirection = 'column';
            content_wrapper.appendChild(middle_tab);            

            const nameSpan = document.createElement('span');
            nameSpan.textContent = layer.name;
            nameSpan.addEventListener('dblclick', () => this.renameLayer(layer.id));
            middle_tab.appendChild(nameSpan);            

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
            blendModeSelect.addEventListener('change', (e) => this.handleBlendModeSelect(e, layer));
            middle_tab.appendChild(blendModeSelect);

            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = layer.opacity || 1;
            
            opacitySlider.addEventListener('input', (e) => this.handleOpacitySlider(e, layer.id));
            middle_tab.appendChild(opacitySlider);

            const lockButton = document.createElement('button');
            lockButton.textContent = layer.locked ? '🔒' : '🔓';
            lockButton.addEventListener('click', () => {
                this.toggleLayerLock(layer.id);
                lockButton.textContent = layer.locked ? '🔒' : '🔓';
            });
            left_tab.insertBefore(lockButton, buttonContainer);
        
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
            
            return list_tab;
        };

        const renderLayers = (layers, indent = 0) => {
            layers.forEach((layer, index) => {
                const li = createLayerItem(layer, indent);
                layerList.appendChild(li);

                if (layer.layers && layer.expanded) {
                    renderLayers(layer.layers, indent + 1);
                }
            });
        };

        renderLayers(this.layers);
    }

    handleToggleLayerVisibility(element, layerId) {
        element.classList.toggle('closed');
        this.toggleLayerVisibility(layerId);
        this.updateLayerList();
    }

    handleMoveLayerUp(id) {
        this.moveLayerUp(id);
        this.updateLayerList();
    }

    handleMoveLayerDown(id) {
        this.moveLayerDown(id);
        this.updateLayerList();
    }

    handleBlendModeSelect(e, layer) {
        layer.blendMode = e.target.value;
    }

    handleOpacitySlider(e, id) {
        this.setLayerOpacity(id, parseFloat(e.target.value));
    }

    drawLayers(ctx) {
        const drawLayer = (layer) => {
            if (!layer.visible) return;

            if (layer instanceof Layer) {
                ctx.globalAlpha = layer.opacity;
                ctx.globalCompositeOperation = layer.blendMode;
                // レイヤーのセルを描画するロジック...
                for (let row = 0; row < layer.cells.length; row++) {
                    for (let col = 0; col < layer.cells[row].length; col++) {
                        const color = layer.cells[row][col];
                        if (color.a > 0) {
                            ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                            ctx.fillRect(col * this.grid.cellWidth, row * this.grid.cellHeight, this.grid.cellWidth, this.grid.cellHeight);
                        }
                    }
                }
            } else if (layer instanceof LayerGroup) {
                // グループ内のレイヤーを再帰的に描画
                layer.layers.forEach(drawLayer);
            }
        };

        this.layers.forEach(drawLayer);
    }
}
