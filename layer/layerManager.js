



class LayerManager {
    constructor() {
        if (LayerManager.instance) {
            return LayerManager.instance;
        }
        LayerManager.instance = this;
        this.layerSets = new Map();
        this.currentLayers = new Map();
        this.layerCounts = new Map();
    }

    static getInstance() {
        if (!LayerManager.instance) {
            LayerManager.instance = new LayerManager();
        }
        return LayerManager.instance;
    }

    incrementLayerCount(layerBoard) {
        const count = this.getLayerCount(layerBoard) + 1;
        this.layerCounts.set(layerBoard.id, count);
        return count;
    }

    //#region get/set


    get layerFactory(){
        return new LayerFactory(this);
    }

    getLayerCount(layerBoard) {
        if (!this.layerCounts.has(layerBoard.id)) {
            this.layerCounts.set(layerBoard.id, 0);
        }
        return this.layerCounts.get(layerBoard.id);
    }

    getLayers(layerBoard) {
        if (!this.layerSets.has(layerBoard.id)) {
            this.layerSets.set(layerBoard.id, []);
        }
        return this.layerSets.get(layerBoard.id);
    }

    getCurrentLayer(layerBoard) {
        return this.currentLayers.get(layerBoard.id);
    }

    setCurrentLayer(layerBoard, layer) {
        this.currentLayers.set(layerBoard.id, layer);
    }

    getCurrentLayerId(layerBoard) {
        return this.currentLayers.get(layerBoard.id).id;
    }

    //#endregion get/set

    //#region path

    findLayer(layerBoard, id, layers = this.getLayers(layerBoard)) {
        for (const layer of layers) {
            if (layer.id === id) return layer;
            if (layer instanceof LayerGroup) {
                const found = this.findLayer(layerBoard, id, layer.layers);
                if (found) return found;
            }
        }
        return null;
    }    

    findParent(layerBoard, layerId, layers = this.getLayers(layerBoard), parent = null) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                // レイヤーが見つかった場合、親LayerGroupとインデックスを返す
                return { parent: parent, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                // レイヤーグループの場合、再帰的に探索
                const result = this.findParent(layerBoard, layerId, layers[i].layers, layers[i]);
                if (result) {
                    return result;
                }
            }
        }
        // レイヤーが見つからない場合は null を返す
        return null;
    }    

    findLayerAndParent(layerBoard, layerId, layers = this.getLayers(layerBoard)) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                return { layer: layers[i], parent: layers, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                const result = this.findLayerAndParent(layerBoard, layerId, layers[i].layers);
                if (result.layer) {
                    return result;
                }
            }
        }
        return { layer: null, parent: null, index: -1 };
    }

    getLayerPath(layerBoard, id) {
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
        findPath(this.getLayers(layerBoard), id, []);
        return path;
    }

    getLayerByPath(layerBoard, path) {
        let current = this.getLayers(layerBoard);
        for (const index of path) {
            if (current[index] instanceof LayerGroup) {
                current = current[index].layers;
            } else {
                return current[index];
            }
        }
        return null;
    }

    getPrev(layerBoard, layerId) {
        const layers = this.getLayers(layerBoard);
        const findPrevInLayers = (layers, targetId) => {
            for (let i = 0; i < layers.length; i++) {
                if (layers[i].id === targetId) {
                    if (i > 0) {
                        return layers[i - 1];
                    }
                    return null;
                }
                if (layers[i] instanceof LayerGroup) {
                    const prevInGroup = findPrevInLayers(layers[i].layers, targetId);
                    if (prevInGroup) {
                        return prevInGroup;
                    }
                }
            }
            return null;
        };

        return findPrevInLayers(layers, layerId);
    }    

    getNext(layerBoard, layerId) {
        const layers = this.getLayers(layerBoard);
        const findNextInLayers = (layers, targetId) => {
            for (let i = 0; i < layers.length; i++) {
                if (layers[i].id === targetId) {
                    if (i < layers.length - 1) {
                        return layers[i + 1];
                    }
                    return null;
                }
                if (layers[i] instanceof LayerGroup) {
                    const nextInGroup = findNextInLayers(layers[i].layers, targetId);
                    if (nextInGroup) {
                        return nextInGroup;
                    }
                    // グループ内で見つからなかった場合、グループの次のレイヤーを返す
                    if (i < layers.length - 1) {
                        return layers[i + 1];
                    }
                }
            }
            return null;
        };

        return findNextInLayers(layers, layerId);
    }   

    getAdjacentLayer(layerBoard, layerId, direction) {
        const layers = this.getLayers(layerBoard);
        const flatLayers = this.getFlattenedLayers(layerBoard);
        const currentIndex = flatLayers.findIndex(layer => layer.id === layerId);
    
        if (currentIndex === -1) return null;
    
        if (direction === 'up') {
            return flatLayers[currentIndex - 1] || null;
        } else if (direction === 'down') {
            return flatLayers[currentIndex + 1] || null;
        }
    
        return null;
    }
    
    getFlattenedLayers(layerBoard) {
        const flatten = (layers) => {
            return layers.reduce((acc, layer) => {
                if (layer instanceof LayerGroup) {
                    return [...acc, layer, ...flatten(layer.layers)];
                }
                return [...acc, layer];
            }, []);
        };
    
        return flatten(this.getLayers(layerBoard));
    }    

   //#endregion path

    //#region create / createAt / remove

    
    // newLayer(layerType, args) {
    //     let layer = null;
    
    //     switch (layerType) {
    //         case 'grid':
    //             layer = new GridDataLayer(
    //                 args.layerBoard.width,
    //                 args.layerBoard.height,
    //                 args.rowCount,
    //                 args.colCount,
    //                 args.name || `Grid Layer ${args.layerCount}`
    //             );
    //             break;
    //         case 'raster':
    //             console.log('raster :', args);
    //             layer = new RasterLayer(                    
    //                 args.layerBoard.width,
    //                 args.layerBoard.height,
    //                 args.name || `Raster Layer ${args.layerCount}`
    //             );
    //             break;
    //         case 'vector':
    //             layer = new VectorLayer(
    //                 args.name || `Vector Layer ${args.layerCount}`
    //             );
    //             break;
    //         case 'palette':
    //             layer = new PaletteLayer(                    
    //                 args.layerBoard.width,
    //                 args.layerBoard.height,
    //                 args.colors,
    //                 args.name || `Palette ${args.layerCount}`
    //             );
    //             break;
    //         case 'threeD':
    //             layer = new ThreeDLayer(
    //                 args.name || `3D Layer ${args.layerCount}`,
    //                 args.layerBoard.width,
    //                 args.layerBoard.height
    //             );
    //             break;
    //         case 'animation':
    //             layer = new AnimationLayer(
    //                 args.name || `Animation ${args.layerCount}`,
    //                 args.layerBoard.width,
    //                 args.layerBoard.height,
    //                 args.fps
    //             );
    //             break;
    //         default:
    //             throw new Error(`Unknown layer type: ${layerType}`);
    //     }
    
    //     return layer;
    // }


    //layerTypeは'grid_data'や'grid_canvas'のように格納される
    newLayer(layerType, args) {
        let layer = null;
    
        const [baseType, variant] = layerType.split('_');
        const isCanvas = variant === 'canvas';

        switch (baseType) {
            case 'grid':
                layer = isCanvas 
                    ? new GridCanvasLayer(
                        args.name || `Grid Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.rowCount,
                        args.colCount                        
                    )
                    : new GridDataLayer(
                        args.name || `Grid Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.rowCount,
                        args.colCount,                        
                    );
                break;
            case 'raster':
                layer = new RasterCanvasLayer(
                    args.name || `Raster Layer ${args.layerCount}`,
                    args.layerBoard.width,
                    args.layerBoard.height,                    
                )
                break;
            case 'vector':
                layer = isCanvas
                    ? new VectorCanvasLayer(
                        args.name || `Vector Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height                        
                    )
                    : new VectorDataLayer(
                        args.name || `Vector Layer ${args.layerCount}`
                    );
                break;
            case 'palette':
                layer = isCanvas
                    ? new PaletteCanvasLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.colors,                        
                    )
                    : new PaletteDataLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.colors,                        
                    );
                break;
            case 'threeD':
                layer = isCanvas
                    ? new ThreeDCanvasLayer(
                        args.name || `3D Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height
                    )
                    : new ThreeDDataLayer(
                        args.name || `3D Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height
                    );
                break;
            case 'animation':
                layer = isCanvas
                    ? new AnimationCanvasLayer(
                        args.name || `Animation ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.fps
                    )
                    : new AnimationDataLayer(
                        args.name || `Animation ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height,
                        args.fps
                    );
                break;
            case 'text':
                layer = isCanvas
                    ? new TextCanvasLayer(
                        args.name || `Text Layer ${args.layerCount}`,
                        args.layerBoard.width,
                        args.layerBoard.height
                    )
                    : new TextDataLayer(
                        args.name || `Text Layer ${args.layerCount}`
                    );
                break;
            default:
                throw new Error(`Unknown layer type: ${layerType}`);
        }
    
        return layer;
    }    
    
    //Group考慮
    createLayer(layerBoard, layerType, args) {
        const layerCount = this.incrementLayerCount(layerBoard);
        const layer = this.newLayer(layerType, {
            layerBoard: layerBoard,
            ...args,
            layerCount: layerCount
        });
    

        if (args.parentId) {
            const parent = this.findLayer(layerBoard, args.parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(args.index || parent.layers.length, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(layerBoard).splice(args.index || this.getLayers(layerBoard).length, 0, layer);
        }

        if (!this.getCurrentLayer(layerBoard)) {
            this.setCurrentLayer(layerBoard, layer);
        }        
    
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerAt(layerBoard, layerType, index, args = {}) {
        const layerCount = this.incrementLayerCount(layerBoard);
        const layer = this.newLayer(layerType, {
            layerBoard: layerBoard,
            ...args,
            layerCount: layerCount
        });
    
        if (args.parentId) {
            const parent = this.findLayer(layerBoard, args.parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(layerBoard).splice(index, 0, layer);
        }
    
        if (!this.getCurrentLayer(layerBoard)) {
            this.setCurrentLayer(layerBoard, layer);
        }
    
        return { newLayer: layer, newLayerId: layer.id };
    }
    
    createLayerAtNext(layerBoard, layerType, currentId, args = {}) {
        const current = this.findLayer(layerBoard, currentId);
        if (!current) {
            throw new Error("Current layer not found");
        }
    
        let index;
        let parent;
    
        if (args.parentId) {
            parent = this.findLayer(layerBoard, args.parentId);
            if (parent instanceof LayerGroup) {
                index = parent.layers.indexOf(current) + 1;
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerBoard);
            index = layers.indexOf(current) + 1;
        }
    
        return this.createLayerAt(layerBoard, layerType, index, {
            ...args,
            parentId: args.parentId || (parent ? parent.id : null)
        });
    }



    createLayerGroup(layerBoard, name = "New Group", parentId = null) {
        const layerCount = this.incrementLayerCount(layerBoard);
        const group = new LayerGroup(name || `Group ${layerCount}`);
        if (parentId) {
            const parent = this.findLayer(layerBoard, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(layerBoard).push(group);
        }
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAt(layerBoard, index, name = "", parentId = null) {
        const layerCount = this.incrementLayerCount(layerBoard);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(layerBoard, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerBoard);
            layers.splice(index, 0, group);
        }
        
        this.setCurrentLayer(layerBoard, group);
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAtNext(layerBoard, name = "", currentId, parentId = null) {
        const layerCount = this.incrementLayerCount(layerBoard);
        const current = this.findLayer(layerBoard, currentId);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(layerBoard, parentId);
            if (parent instanceof LayerGroup) {
                const index = parent.layers.indexOf(current);
                parent.layers.splice(index + 1, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerBoard);
            const index = layers.indexOf(current);
            layers.splice(index + 1, 0, group);
        }
        
        this.setCurrentLayer(layerBoard, group);
        return { newGroup: group, newGroupId: group.id };
    }    

    removeLayer(layerBoard, id) {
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

        const layers = this.getLayers(layerBoard);
        if (removeLayerRecursive(layers)) {
            if (this.getCurrentLayer(layerBoard).id === id) {
                this.setCurrentLayer(layerBoard, layers[layers.length - 1] || null);
            }
        }
    }   

    //#endregion create

    //#region draw / clear

    drawLayers(layerBoard, ctx) {
        this.getLayers(layerBoard).forEach(layer => layer.draw(ctx, layerBoard));
    }

    
    clearLayers(layerBoard) {
        this.getLayers(layerBoard).forEach(layer => layer.clear());
    }    

    clearCurrentLayer(layerBoard) {
        const currentLayer = this.getCurrentLayer(layerBoard);
        if (currentLayer) {
            if (currentLayer instanceof LayerGroup) {
                currentLayer.layers.forEach(layer => layer.clear());
            } else {
                currentLayer.clear();
            }
        }
    }    

    //#endregion draw

    //#region move

    moveLayerUp(layerBoard, id) {
        const moveUp = (layers, targetId) => {
            for (let i = 0; i < layers.length; i++) {
                if (layers[i].id === targetId) {
                    if (i > 0) {
                        [layers[i], layers[i - 1]] = [layers[i - 1], layers[i]];
                    }
                    return true;
                }
                if (layers[i] instanceof LayerGroup) {
                    if (moveUp(layers[i].layers, targetId)) {
                        return true;
                    }
                }
            }
            return false;
        };
    
        moveUp(this.getLayers(layerBoard), id);
    }
    
    moveLayerDown(layerBoard, id) {
        const moveDown = (layers, targetId) => {
            for (let i = 0; i < layers.length; i++) {
                if (layers[i].id === targetId) {
                    if (i < layers.length - 1) {
                        [layers[i], layers[i + 1]] = [layers[i + 1], layers[i]];
                    }
                    return true;
                }
                if (layers[i] instanceof LayerGroup) {
                    if (moveDown(layers[i].layers, targetId)) {
                        return true;
                    }
                }
            }
            return false;
        };
    
        moveDown(this.getLayers(layerBoard), id);
    }    

    moveLayerToGroup(layerBoard, layerId, groupId) {
        const layer = this.findLayer(layerBoard, layerId);
        const group = this.findLayer(layerBoard, groupId);

        if (layer && group instanceof LayerGroup) {
            this.removeLayer(layerBoard, layerId);
            group.layers.push(layer);
            this.setCurrentLayer(layerBoard, layer);
        } else {
            throw new Error("Invalid layer or group");
        }
    }    

    //#endregion move

    //#region util

    renameLayer(layerBoard, layerId, newName) {
        const layer = this.findLayer(layerBoard, layerId);
        if (layer) {
            layer.rename(newName);
        }
    }

    setLayerOpacity(layerBoard, id, opacity) {
        const layer = this.findLayer(layerBoard, id);
        if (layer) {
            layer.setOpacity(opacity);
        }
    }

    toggleLayerLock(layerBoard, id) {
        const layer = this.findLayer(layerBoard, id);
        if (layer) {
            layer.locked = !layer.locked;
        }
    }

    toggleLayerVisibility(layerBoard, id) {
        const layer = this.findLayer(layerBoard, id);
        if (layer) {
            layer.toggleVisibility();
        }
    }

    copyLayer(layerBoard, layerId) {
        const originalLayer = this.findLayer(layerBoard, layerId);
        if (originalLayer) {
            const copiedLayer = originalLayer.copy();
            this.addLayerToGrid(layerBoard, copiedLayer);
            return copiedLayer.id;
        }
        return null;
    }

    mergeLayers(layerBoard, targetLayerId, sourceLayerId) {
        const targetLayer = this.findLayer(layerBoard, targetLayerId);
        const sourceLayer = this.findLayer(layerBoard, sourceLayerId);
        if (!targetLayer || !sourceLayer || targetLayerId === sourceLayerId) return false;
    
        if (targetLayer instanceof LayerGroup && sourceLayer instanceof LayerGroup) {
            // グループ同士のマージ: ソースグループの内容をターゲットグループに移動
            sourceLayer.layers.forEach(layer => {
                targetLayer.layers.push(layer);
            });
        } else if (targetLayer instanceof LayerGroup) {
            // グループに単一レイヤーをマージ: レイヤーをグループに追加
            targetLayer.layers.push(sourceLayer);
        } else if (sourceLayer instanceof LayerGroup) {
            // 単一レイヤーにグループをマージ: グループの内容を平坦化して新しいレイヤーを作成
            const flattenedCells = this.flattenGroupCells(sourceLayer, layerBoard.rowCount, layerBoard.colCount);
            for (let row = 0; row < targetLayer.cells.length; row++) {
                for (let col = 0; col < targetLayer.cells[0].length; col++) {
                    targetLayer.cells[row][col] = this.applyBlendMode(targetLayer.cells[row][col], flattenedCells[row][col], 'normal');
                }
            }
        } else {
            // 単一レイヤー同士のマージ (既存の実装)
            for (let row = 0; row < targetLayer.cells.length; row++) {
                for (let col = 0; col < targetLayer.cells[0].length; col++) {
                    targetLayer.cells[row][col] = this.applyBlendMode(targetLayer.cells[row][col], sourceLayer.cells[row][col], sourceLayer.blendMode);
                }
            }
        }
    
        this.removeLayer(layerBoard, sourceLayerId);
        this.setCurrentLayer(layerBoard, targetLayer);
        return true;
    }
    
    flattenGroupCells(group, rowCount, colCount) {
        const flattenedCells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(0, 0, 0, 0)));
        
        const applyLayer = (layer) => {
            if (layer instanceof LayerGroup) {
                layer.layers.forEach(applyLayer);
            } else {
                for (let row = 0; row < Math.min(rowCount, layer.cells.length); row++) {
                    for (let col = 0; col < Math.min(colCount, layer.cells[0].length); col++) {
                        flattenedCells[row][col] = this.applyBlendMode(flattenedCells[row][col], layer.cells[row][col], layer.blendMode);
                    }
                }
            }
        };
    
        group.layers.forEach(applyLayer);
        return flattenedCells;
    }    

    //#endregion util   

    updateLayerList(layerBoard) {
        const layerList = document.getElementById('layerList');
        layerList.innerHTML = '';
    
        const createLayerItem = (layer, depth = 0) => {
            const li = document.createElement('li');
            li.style.paddingLeft = `${depth * 20}px`;
    
            const content_wrapper = document.createElement('div');
            li.appendChild(content_wrapper);
    
            const left_tab = document.createElement('div');
            left_tab.style.display = 'flex';
            left_tab.style.flexDirection = 'row';
            content_wrapper.appendChild(left_tab);
    
            const visibilityCheckbox = document.createElement('div');
            visibilityCheckbox.className = 'eye';
            if (!layer.visible) {
                visibilityCheckbox.classList.add('closed');
            }
            visibilityCheckbox.addEventListener('click', () => {
                this.toggleLayerVisibility(layerBoard, layer.id);
                this.updateLayerList(layerBoard);
            });
            left_tab.appendChild(visibilityCheckbox);
    
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'layer';
            radio.checked = layer.id === this.getCurrentLayerId(layerBoard);
            radio.addEventListener('change', () => this.setCurrentLayer(layerBoard, layer));
            left_tab.appendChild(radio);
    
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'layerList-buttons';
    
            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'layerList-button';
            upButton.addEventListener('click', () => {
                this.moveLayerUp(layerBoard, layer.id);
                this.updateLayerList(layerBoard);
            });
            buttonContainer.appendChild(upButton);
    
            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'layerList-button';
            downButton.addEventListener('click', () => {
                this.moveLayerDown(layerBoard, layer.id);
                this.updateLayerList(layerBoard);
            });
            buttonContainer.appendChild(downButton);
    
            left_tab.appendChild(buttonContainer);
    
            const middle_tab = document.createElement('div');
            middle_tab.style.display = 'flex';
            middle_tab.style.flexDirection = 'column';
            content_wrapper.appendChild(middle_tab);
    
            const nameSpan = document.createElement('span');
            nameSpan.textContent = layer.name;
            nameSpan.addEventListener('dblclick', () => {
                const newName = prompt('Enter new layer name:', layer.name);
                if (newName) {
                    this.renameLayer(layerBoard, layer.id, newName);
                    this.updateLayerList(layerBoard);
                }
            });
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
            blendModeSelect.addEventListener('change', (e) => {
                layer.blendMode = e.target.value;
                this.updateLayerList(layerBoard);
            });
            middle_tab.appendChild(blendModeSelect);
    
            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = layer.opacity || 1;
            opacitySlider.addEventListener('input', (e) => {
                this.setLayerOpacity(layerBoard, layer.id, parseFloat(e.target.value));
                this.updateLayerList(layerBoard);
            });
            middle_tab.appendChild(opacitySlider);
    
            if (layer instanceof LayerGroup) {
                const toggleButton = document.createElement('button');
                toggleButton.textContent = layer.expanded ? '▼' : '►';
                toggleButton.addEventListener('click', () => {
                    layer.expanded = !layer.expanded;
                    this.updateLayerList(layerBoard);
                });
                left_tab.appendChild(toggleButton);
    
                if (layer.expanded) {
                    const subList = document.createElement('ul');
                    layer.layers.forEach(subLayer => {
                        subList.appendChild(createLayerItem(subLayer, depth + 1));
                    });
                    li.appendChild(subList);
                }
            }
    
            return li;
        };
    
        const layers = this.getLayers(layerBoard);
        layers.forEach(layer => {
            layerList.appendChild(createLayerItem(layer));
        });
    } 

    reset(layerBoard) {
        this.layerSets.set(layerBoard.id, []);
        this.currentLayers.set(layerBoard.id, null);
        this.layerCounts.set(layerBoard.id, 0);
    }
}

