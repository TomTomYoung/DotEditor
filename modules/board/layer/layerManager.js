import { LayerFactory } from './layerFactory.js';
import { PixelDataLayer, PixelCanvasLayer } from '../grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../raster/rasterLayer.js';
import { LayerGroup } from './layer.js';
import { AnimationCanvasLayer, AnimationDataLayer } from '../animation/animationLayer.js';

import { Vector2DCanvasLayer, Vector2DDataLayer } from '../vector/vector2DLayer.js';
import { PaletteCanvasLayer, PaletteDataLayer, PaletteHoldCanvasLayer, PaletteHoldDataLayer } from '../grid/palette/paletteLayer.js';
import { ThreeDCanvasLayer, ThreeDDataLayer } from '../threeD/threeDLayer.js';
import { TextCanvasLayer, TextDataLayer } from '../text/textLayer.js';

import { Color } from '../../color.js';
import { BoardManager } from '../layerBoard/boardManager.js';

export class LayerManager {
    constructor() {
        if (LayerManager.instance) {
            return LayerManager.instance;
        }
        LayerManager.instance = this;

        //LayerHolder(Board, Scene) to Layers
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

    incrementLayerCount(layerHolder) {
        const count = this.getLayerCount(layerHolder) + 1;
        this.layerCounts.set(layerHolder.id, count);
        return count;
    }

    //#region get/set

    get layerFactory(){
        return new LayerFactory(this);
    }

    getLayerCount(layerHolder) {
        if (!this.layerCounts.has(layerHolder.id)) {
            this.layerCounts.set(layerHolder.id, 0);
        }
        return this.layerCounts.get(layerHolder.id);
    }

    getLayers(layerHolder) {
        if (!this.layerSets.has(layerHolder.id)) {
            this.layerSets.set(layerHolder.id, []);
        }
        return this.layerSets.get(layerHolder.id);
    }



    getCurrentLayer(layerHolder) {
        return this.currentLayers.get(layerHolder.id);
    }

    setCurrentLayer(layerHolder, layer) {
        this.currentLayers.set(layerHolder.id, layer);
    }

    getCurrentLayerId(layerHolder) {
        return this.currentLayers.get(layerHolder.id).id;
    }

    //#endregion get/set

    //#region path

    findLayer(layerHolder, id, layers = this.getLayers(layerHolder)) {
        for (const layer of layers) {
            if (layer.id === id) return layer;
            if (layer instanceof LayerGroup) {
                const found = this.findLayer(layerHolder, id, layer.layers);
                if (found) return found;
            }
        }
        return null;
    }    

    findParent(layerHolder, layerId, layers = this.getLayers(layerHolder), parent = null) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                // レイヤーが見つかった場合、親LayerGroupとインデックスを返す
                return { parent: parent, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                // レイヤーグループの場合、再帰的に探索
                const result = this.findParent(layerHolder, layerId, layers[i].layers, layers[i]);
                if (result) {
                    return result;
                }
            }
        }
        // レイヤーが見つからない場合は null を返す
        return null;
    }    

    findLayerAndParent(layerHolder, layerId, layers = this.getLayers(layerHolder)) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                return { layer: layers[i], parent: layers, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                const result = this.findLayerAndParent(layerHolder, layerId, layers[i].layers);
                if (result.layer) {
                    return result;
                }
            }
        }
        return { layer: null, parent: null, index: -1 };
    }

    getLayerPath(layerHolder, id) {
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
        findPath(this.getLayers(layerHolder), id, []);
        return path;
    }

    getLayerByPath(layerHolder, path) {
        let current = this.getLayers(layerHolder);
        for (const index of path) {
            if (current[index] instanceof LayerGroup) {
                current = current[index].layers;
            } else {
                return current[index];
            }
        }
        return null;
    }

    getPrev(layerHolder, layerId) {
        const layers = this.getLayers(layerHolder);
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

    getNext(layerHolder, layerId) {
        const layers = this.getLayers(layerHolder);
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

    getAdjacentLayer(layerHolder, layerId, direction) {
        const layers = this.getLayers(layerHolder);
        const flatLayers = this.getFlattenedLayers(layerHolder);
        const currentIndex = flatLayers.findIndex(layer => layer.id === layerId);
    
        if (currentIndex === -1) return null;
    
        if (direction === 'up') {
            return flatLayers[currentIndex - 1] || null;
        } else if (direction === 'down') {
            return flatLayers[currentIndex + 1] || null;
        }
    
        return null;
    }
    
    getFlattenedLayers(layerHolder) {
        const flatten = (layers) => {
            return layers.reduce((acc, layer) => {
                if (layer instanceof LayerGroup) {
                    return [...acc, layer, ...flatten(layer.layers)];
                }
                return [...acc, layer];
            }, []);
        };
    
        return flatten(this.getLayers(layerHolder));
    }    

   //#endregion path

    //#region create / createAt / remove

    //layerTypeは'grid_data'や'grid_canvas'のように格納される
    newLayer(layerType, args) {
        let layer = null;
    
        const [baseType, variant] = layerType.split('_');
        const isCanvas = variant === 'canvas';

        switch (baseType) {
            case 'pixel':
                layer = isCanvas 
                    ? new PixelCanvasLayer(
                        args.name || `Pixel Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount                        
                    )
                    : new PixelDataLayer(
                        args.name || `Pixel Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount,                        
                    );
                break;
            case 'palette':
                layer = isCanvas
                    ? new PaletteCanvasLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.colorCount,                        
                    )
                    : new PaletteDataLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.colorCount,                        
                    );
                break;  
            case 'palettehold':
                layer = isCanvas
                    ? new PaletteHoldCanvasLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.colorCount,                        
                    )
                    : new PaletteHoldDataLayer(
                        args.name || `Palette ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.colorCount,                        
                    );
                break;                 
                
            case 'image':
                layer = isCanvas
                    ? new ImageCanvasLayer(
                        args.name || `Image Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    )
                    : new ImageDataLayer(
                        args.name || `Image Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    );
                break;
            case 'object':
                layer = isCanvas
                    ? new ObjectCanvasLayer(
                        args.name || `Object Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    )
                    : new ObjectDataLayer(
                        args.name || `Object Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    );
                break;
            case 'stamp':
                layer = isCanvas
                    ? new StampCanvasLayer(
                        args.name || `Stamp Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    )
                    : new StampDataLayer(
                        args.name || `Stamp Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.rowCount,
                        args.colCount
                    );
                break;
            case 'raster':
                layer = new RasterCanvasLayer(
                    args.name || `Raster Layer ${args.layerCount}`,
                    args.layerHolder.width,
                    args.layerHolder.height,                    
                )
                break;
            case 'vector2d':
                layer = isCanvas
                    ? new Vector2DCanvasLayer(
                        args.name || `Vector2D Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height                        
                    )
                    : new Vector2DDataLayer(
                        args.name || `Vector2D Layer ${args.layerCount}`
                    );
                break;
            case 'threeD':
                layer = isCanvas
                    ? new ThreeDCanvasLayer(
                        args.name || `3D Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height
                    )
                    : new ThreeDDataLayer(
                        args.name || `3D Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height
                    );
                break;
            case 'animation':
                layer = isCanvas
                    ? new AnimationCanvasLayer(
                        args.name || `Animation ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.fps
                    )
                    : new AnimationDataLayer(
                        args.name || `Animation ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height,
                        args.fps
                    );
                break;
            case 'text':
                layer = isCanvas
                    ? new TextCanvasLayer(
                        args.name || `Text Layer ${args.layerCount}`,
                        args.layerHolder.width,
                        args.layerHolder.height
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
    createLayer(layerHolder, layerType, args) {
        const layerCount = this.incrementLayerCount(layerHolder);
        const layer = this.newLayer(layerType, {
            layerHolder: layerHolder,
            ...args,
            layerCount: layerCount
        });
    
        if (args.parentId) {
            const parent = this.findLayer(layerHolder, args.parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(args.index || parent.layers.length, 0, layer);
            } else {
                this.getLayers(layerHolder).splice(args.index || this.getLayers(layerHolder).length, 0, layer);            
            }
        } else {
            this.getLayers(layerHolder).splice(args.index || this.getLayers(layerHolder).length, 0, layer);
        }

        if (!this.getCurrentLayer(layerHolder)) {
            this.setCurrentLayer(layerHolder, layer);
        }        
    
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerAt(layerHolder, layerType, index, args = {}) {
        const layerCount = this.incrementLayerCount(layerHolder);
        const layer = this.newLayer(layerType, {
            layerHolder: layerHolder,
            ...args,
            layerCount: layerCount
        });
    
        if (args.parentId) {
            const parent = this.findLayer(layerHolder, args.parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(layerHolder).splice(index, 0, layer);
        }
    
        if (!this.getCurrentLayer(layerHolder)) {
            this.setCurrentLayer(layerHolder, layer);
        }
    
        return { newLayer: layer, newLayerId: layer.id };
    }
    
    createLayerAtNext(layerHolder, layerType, currentId, args = {}) {
        const current = this.findLayer(layerHolder, currentId);
        if (!current) {
            throw new Error("Current layer not found");
        }
    
        let index;
        let parent;
    
        if (args.parentId) {
            parent = this.findLayer(layerHolder, args.parentId);
            if (parent instanceof LayerGroup) {
                index = parent.layers.indexOf(current) + 1;
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerHolder);
            index = layers.indexOf(current) + 1;
        }
    
        return this.createLayerAt(layerHolder, layerType, index, {
            ...args,
            parentId: args.parentId || (parent ? parent.id : null)
        });
    }



    createLayerGroup(layerHolder, name = "New Group", parentId = null) {
        const layerCount = this.incrementLayerCount(layerHolder);
        const group = new LayerGroup(name || `Group ${layerCount}`);
        if (parentId) {
            const parent = this.findLayer(layerHolder, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(layerHolder).push(group);
        }
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAt(layerHolder, index, name = "", parentId = null) {
        const layerCount = this.incrementLayerCount(layerHolder);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(layerHolder, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerHolder);
            layers.splice(index, 0, group);
        }
        
        this.setCurrentLayer(layerHolder, group);
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAtNext(layerHolder, name = "", currentId, parentId = null) {
        const layerCount = this.incrementLayerCount(layerHolder);
        const current = this.findLayer(layerHolder, currentId);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(layerHolder, parentId);
            if (parent instanceof LayerGroup) {
                const index = parent.layers.indexOf(current);
                parent.layers.splice(index + 1, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(layerHolder);
            const index = layers.indexOf(current);
            layers.splice(index + 1, 0, group);
        }
        
        this.setCurrentLayer(layerHolder, group);
        return { newGroup: group, newGroupId: group.id };
    }    

    removeLayer(layerHolder, id) {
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

        const layers = this.getLayers(layerHolder);
        if (removeLayerRecursive(layers)) {
            if (this.getCurrentLayer(layerHolder).id === id) {
                this.setCurrentLayer(layerHolder, layers[layers.length - 1] || null);
            }
        }
    }   

    //#endregion create

    //#region draw / clear

    drawLayers(layerHolder, ctx) {
        this.getLayers(layerHolder).forEach(layer => layer.draw(ctx, layerHolder));
    }

    clearLayers(layerHolder) {
        this.getLayers(layerHolder).forEach(layer => layer.clear());
    }    

    clearCurrentLayer(layerHolder) {
        const currentLayer = this.getCurrentLayer(layerHolder);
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

    moveLayerUp(layerHolder, id) {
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
    
        moveUp(this.getLayers(layerHolder), id);
    }
    
    moveLayerDown(layerHolder, id) {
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
    
        moveDown(this.getLayers(layerHolder), id);
    }    

    moveLayerToGroup(layerHolder, layerId, groupId) {
        const layer = this.findLayer(layerHolder, layerId);
        const group = this.findLayer(layerHolder, groupId);

        if (layer && group instanceof LayerGroup) {
            this.removeLayer(layerHolder, layerId);
            group.layers.push(layer);
            this.setCurrentLayer(layerHolder, layer);
        } else {
            throw new Error("Invalid layer or group");
        }
    }    

    //#endregion move

    //#region util

    renameLayer(layerHolder, layerId, newName) {
        const layer = this.findLayer(layerHolder, layerId);
        if (layer) {
            layer.rename(newName);
        }
    }

    setLayerOpacity(layerHolder, id, opacity) {
        const layer = this.findLayer(layerHolder, id);
        if (layer) {
            layer.setOpacity(opacity);
        }
    }

    toggleLayerLock(layerHolder, id) {
        const layer = this.findLayer(layerHolder, id);
        if (layer) {
            layer.locked = !layer.locked;
        }
    }

    toggleLayerVisibility(layerHolder, id) {
        const layer = this.findLayer(layerHolder, id);
        if (layer) {
            layer.toggleVisibility();
        }
    }

    copyLayer(layerHolder, layerId) {
        const originalLayer = this.findLayer(layerHolder, layerId);
        if (originalLayer) {
            const copiedLayer = originalLayer.copy();
            this.addLayerToGrid(layerHolder, copiedLayer);
            return copiedLayer.id;
        }
        return null;
    }

    mergeLayers(layerHolder, targetLayerId, sourceLayerId) {
        const targetLayer = this.findLayer(layerHolder, targetLayerId);
        const sourceLayer = this.findLayer(layerHolder, sourceLayerId);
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
            const flattenedCells = this.flattenGroupCells(sourceLayer, layerHolder.rowCount, layerHolder.colCount);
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
    
        this.removeLayer(layerHolder, sourceLayerId);
        this.setCurrentLayer(layerHolder, targetLayer);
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


    updateDOM(){
        this.updateCurrentLayerInfo();
        this.updateCurrentLayerList();
    }


    updateCurrentLayerInfo() {

        const currentBoard = BoardManager.getInstance().currentBoard;
        const currentLayer = this.getCurrentLayer(currentBoard);
        if(!currentLayer){return;}

        const layerInfoElement = document.getElementById('currentLayerInfo');

        const makeCurrentLayerDisplayDOM = () => {
   
            let html = '';
    
            // layerInfoのDOM
            html += `
                <strong>Current Layer ID:</strong> ${currentLayer.id}<br> 
                <strong>Current Layer Name:</strong> ${currentLayer.name}<br>
                <strong>Current ClassStructure:</strong> ${currentLayer.classStructure}<br>
                <strong>Current LayerDataType:</strong> ${currentLayer.layerDataType}<br>
                <strong>Current LayerType:</strong> ${currentLayer.layerType}<br>
            `;
    
            return html;
        }

        let html = makeCurrentLayerDisplayDOM();        
        layerInfoElement.innerHTML = html;
    }       

    updateCurrentLayerList() {
        const layerList = document.getElementById('layerControlsLayerList');
        layerList.innerHTML = '';
    
        const createLayerItem = (layerHolder, layer, depth = 0) => {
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
                                
                //ここでlayerHolderを使った場合
                //最後にupdateLayerListを使用したlayerHolderが記録され
                //他がupdateLayerListを使用しない限り
                //ボタンクリックのたびに記録されたlayerHolderが呼び出されると思われる。

                const layerManager = LayerManager.getInstance();
                const currentBoard = BoardManager.getInstance().currentBoard;
                
                layerManager.toggleLayerVisibility(currentBoard, layer.id);
                layerManager.updateDOM();
                currentBoard.draw();
            });
            left_tab.appendChild(visibilityCheckbox);
    
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'layer';
            radio.checked = layer.id === this.getCurrentLayerId(layerHolder);
            radio.addEventListener('change', () => this.setCurrentLayer(layerHolder, layer));
            left_tab.appendChild(radio);
    
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'layerControlsLayerList-buttons';
    
            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'layerControlsLayerList-button';
            upButton.addEventListener('click', () => {

                const layerManager = LayerManager.getInstance();
                const currentBoard = BoardManager.getInstance().currentBoard;
                this.moveLayerUp(currentBoard, layer.id);
                this.updateDOM();
                currentBoard.draw();

                // this.moveLayerUp(layerHolder, layer.id);
                // this.updateLayerList(layerHolder);
            });
            buttonContainer.appendChild(upButton);
    
            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'layerControlsLayerList-button';
            downButton.addEventListener('click', () => {

                const layerManager = LayerManager.getInstance();
                const currentBoard = BoardManager.getInstance().currentBoard;
                this.moveLayerDown(currentBoard, layer.id);
                this.updateDOM();
                currentBoard.draw();

                // this.moveLayerDown(layerHolder, layer.id);
                // this.updateLayerList(layerHolder);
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
                    const layerManager = LayerManager.getInstance();
                    const currentBoard = BoardManager.getInstance().currentBoard;  
                    this.renameLayer(currentBoard, layer.id, newName);
                    this.updateDOM();       

                    // this.renameLayer(layerHolder, layer.id, newName);
                    // this.updateLayerList(layerHolder);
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
                this.updateDOM();
                currentBoard.draw();

                // layer.blendMode = e.target.value;
                // this.updateLayerList(layerHolder);
            });
            middle_tab.appendChild(blendModeSelect);
    
            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = layer.opacity || 1;
            opacitySlider.addEventListener('input', (e) => {

                const layerManager = LayerManager.getInstance();
                const currentBoard = BoardManager.getInstance().currentBoard;  
                this.setLayerOpacity(currentBoard, layer.id, parseFloat(e.target.value));
                this.updateDOM();      
                currentBoard.draw();      
                // this.setLayerOpacity(layerHolder, layer.id, parseFloat(e.target.value));
                // this.updateLayerList(layerHolder);
            });
            middle_tab.appendChild(opacitySlider);
    
            if (layer instanceof LayerGroup) {
                const toggleButton = document.createElement('button');
                toggleButton.textContent = layer.expanded ? '▼' : '►';
                toggleButton.addEventListener('click', () => {
                    
                    layer.expanded = !layer.expanded;
                    this.updateDOM();
                    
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
    
        const currentBoard = BoardManager.getInstance().currentBoard; 
        const layers = this.getLayers(currentBoard);
        layers.forEach(layer => {
            layerList.appendChild(createLayerItem(currentBoard, layer));
        });
    } 

    reset(layerHolder) {
        this.layerSets.set(layerHolder.id, []);
        this.currentLayers.set(layerHolder.id, null);
        this.layerCounts.set(layerHolder.id, 0);
    }
}
