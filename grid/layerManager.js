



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

    incrementLayerCount(grid) {
        const count = this.getLayerCount(grid) + 1;
        this.layerCounts.set(grid.id, count);
        return count;
    }

    //#region get/set

    getLayerCount(grid) {
        if (!this.layerCounts.has(grid.id)) {
            this.layerCounts.set(grid.id, 0);
        }
        return this.layerCounts.get(grid.id);
    }

    getLayers(grid) {
        if (!this.layerSets.has(grid.id)) {
            this.layerSets.set(grid.id, []);
        }
        return this.layerSets.get(grid.id);
    }

    getCurrentLayer(grid) {
        return this.currentLayers.get(grid.id);
    }

    setCurrentLayer(grid, layer) {
        this.currentLayers.set(grid.id, layer);
    }

    getCurrentLayerId(grid) {
        return this.currentLayers.get(grid.id).id;
    }

    //#endregion get/set

    //#region path

    // findLayer(grid, id) {
    //     return this.getLayers(grid).find(layer => layer.id === id);
    // }

    findLayer(grid, id, layers = this.getLayers(grid)) {
        for (const layer of layers) {
            if (layer.id === id) return layer;
            if (layer instanceof LayerGroup) {
                const found = this.findLayer(grid, id, layer.layers);
                if (found) return found;
            }
        }
        return null;
    }    

    // findParent(grid, layerId, layers = this.getLayers(grid)) {
    //     for (let i = 0; i < layers.length; i++) {
    //         if (layers[i].id === layerId) {
    //             return { parent: layers, index: i };
    //         }
    //         if (layers[i] instanceof LayerGroup) {
    //             const result = this.findParent(grid, layerId, layers[i].layers);
    //             if (result) {
    //                 return result;
    //             }
    //         }
    //     }
    //     return null;
    // }

    findParent(grid, layerId, layers = this.getLayers(grid), parent = null) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                // レイヤーが見つかった場合、親LayerGroupとインデックスを返す
                return { parent: parent, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                // レイヤーグループの場合、再帰的に探索
                const result = this.findParent(grid, layerId, layers[i].layers, layers[i]);
                if (result) {
                    return result;
                }
            }
        }
        // レイヤーが見つからない場合は null を返す
        return null;
    }    

    findLayerAndParent(grid, layerId, layers = this.getLayers(grid)) {
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].id === layerId) {
                return { layer: layers[i], parent: layers, index: i };
            }
            if (layers[i] instanceof LayerGroup) {
                const result = this.findLayerAndParent(grid, layerId, layers[i].layers);
                if (result.layer) {
                    return result;
                }
            }
        }
        return { layer: null, parent: null, index: -1 };
    }

    getLayerPath(grid, id) {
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
        findPath(this.getLayers(grid), id, []);
        return path;
    }

    getLayerByPath(grid, path) {
        let current = this.getLayers(grid);
        for (const index of path) {
            if (current[index] instanceof LayerGroup) {
                current = current[index].layers;
            } else {
                return current[index];
            }
        }
        return null;
    }

    getPrev(grid, layerId) {
        const layers = this.getLayers(grid);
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

    getNext(grid, layerId) {
        const layers = this.getLayers(grid);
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

    getAdjacentLayer(grid, layerId, direction) {
        const layers = this.getLayers(grid);
        const flatLayers = this.getFlattenedLayers(grid);
        const currentIndex = flatLayers.findIndex(layer => layer.id === layerId);
    
        if (currentIndex === -1) return null;
    
        if (direction === 'up') {
            return flatLayers[currentIndex - 1] || null;
        } else if (direction === 'down') {
            return flatLayers[currentIndex + 1] || null;
        }
    
        return null;
    }
    
    getFlattenedLayers(grid) {
        const flatten = (layers) => {
            return layers.reduce((acc, layer) => {
                if (layer instanceof LayerGroup) {
                    return [...acc, layer, ...flatten(layer.layers)];
                }
                return [...acc, layer];
            }, []);
        };
    
        return flatten(this.getLayers(grid));
    }    

   //#endregion path

    //#region create / createAt / remove

    // createLayer(grid, rowCount, colCount, name = "") {
    //     const layers = this.getLayers(grid);
    //     const layerCount = this.incrementLayerCount(grid);
    //     const layer = new Layer(rowCount, colCount, name || `Layer ${layerCount}`);
    //     layers.push(layer);
    //     if (!this.getCurrentLayer(grid)) {
    //         this.setCurrentLayer(grid, layer);
    //     }
    //     return { newLayer: layer, newLayerId: layer.id };
    // }

    createLayer(grid, rowCount, colCount, name = "", parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const layer = new GridLayer(rowCount, colCount, grid.width, grid.height, name || `Layer ${layerCount}`);
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(grid).push(layer);
        }
        if (!this.getCurrentLayer(grid)) {
            this.setCurrentLayer(grid, layer);
        }
        return { newLayer: layer, newLayerId: layer.id };
    }    
    
    createLayerAt(grid, index, rowCount, colCount, name = "", parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const layer = new GridLayer(rowCount, colCount, grid.width, grid.height, name || `Layer ${layerCount}`);
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(grid).splice(index, 0, layer);
        }
        return { newLayer: layer, newLayerId: layer.id };
    }

    createLayerAtNext(grid, rowCount, colCount, name = "", currentId, parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const current = this.findLayer(grid, currentId);
        const layer = new GridLayer(rowCount, colCount, grid.width, grid.height, name || `Layer ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                const currentIndex = parent.layers.indexOf(current);
                parent.layers.splice(currentIndex + 1, 0, layer);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(grid);
            const currentIndex = layers.indexOf(current);
            layers.splice(currentIndex + 1, 0, layer);
        }
        
        this.setCurrentLayer(grid, layer);
        return { newLayer: layer, newLayerId: layer.id };
    }


    createLayerGroup(grid, name = "New Group", parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const group = new LayerGroup(name || `Group ${layerCount}`);
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.push(group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            this.getLayers(grid).push(group);
        }
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAt(grid, index, name = "", parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                parent.layers.splice(index, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(grid);
            layers.splice(index, 0, group);
        }
        
        this.setCurrentLayer(grid, group);
        return { newGroup: group, newGroupId: group.id };
    }

    createLayerGroupAtNext(grid, name = "", currentId, parentId = null) {
        const layerCount = this.incrementLayerCount(grid);
        const current = this.findLayer(grid, currentId);
        const group = new LayerGroup(name || `グループ ${layerCount}`);
        
        if (parentId) {
            const parent = this.findLayer(grid, parentId);
            if (parent instanceof LayerGroup) {
                const index = parent.layers.indexOf(current);
                parent.layers.splice(index + 1, 0, group);
            } else {
                throw new Error("Parent is not a LayerGroup");
            }
        } else {
            const layers = this.getLayers(grid);
            const index = layers.indexOf(current);
            layers.splice(index + 1, 0, group);
        }
        
        this.setCurrentLayer(grid, group);
        return { newGroup: group, newGroupId: group.id };
    }    

    removeLayer(grid, id) {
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

        const layers = this.getLayers(grid);
        if (removeLayerRecursive(layers)) {
            if (this.getCurrentLayer(grid).id === id) {
                this.setCurrentLayer(grid, layers[layers.length - 1] || null);
            }
        }
    }   

    //#endregion create

    //#region draw / clear

    // drawLayers(grid, ctx) {
    //     this.getLayers(grid).forEach(layer => {
    //         if (layer.visible) {
    //             ctx.globalAlpha = layer.opacity;
    //             ctx.globalCompositeOperation = layer.blendMode;
    //             for (let row = 0; row < layer.cells.length; row++) {
    //                 for (let col = 0; col < layer.cells[row].length; col++) {
    //                     const color = layer.cells[row][col];
    //                     if (color.a > 0) {
    //                         ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                         ctx.fillRect(col * grid.cellWidth, row * grid.cellHeight, grid.cellWidth, grid.cellHeight);
    //                     }
    //                 }
    //             }
    //         }
    //     });
    // }

    // drawLayers(grid, ctx) {
    //     const drawLayer = (layer) => {
    //         if (!layer.visible) return;
    
    //         if (layer instanceof LayerGroup) {
    //             // If it's a LayerGroup, recursively draw its children
    //             layer.layers.forEach(drawLayer);
    //         } else {
    //             // Regular layer drawing
    //             ctx.globalAlpha = layer.opacity;
    //             ctx.globalCompositeOperation = layer.blendMode;
    //             for (let row = 0; row < layer.cells.length; row++) {
    //                 for (let col = 0; col < layer.cells[row].length; col++) {
    //                     const color = layer.cells[row][col];
    //                     if (color && color.a > 0) {
    //                         ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
    //                         ctx.fillRect(col * grid.cellWidth, row * grid.cellHeight, grid.cellWidth, grid.cellHeight);
    //                     }
    //                 }
    //             }
    //         }
    //     };
    
    //     this.getLayers(grid).forEach(drawLayer);
    // }    

    // clearGrid(grid) {
    //     const clearLayerRecursive = (layer) => {
    //         if (layer instanceof LayerGroup) {
    //             layer.layers.forEach(clearLayerRecursive);
    //         } else {
    //             layer.clear();
    //         }
    //     };
        
    //     this.getLayers(grid).forEach(clearLayerRecursive);
    // }    


    drawLayers(grid, ctx) {
        this.getLayers(grid).forEach(layer => layer.draw(ctx, grid));
    }

    clearGrid(grid) {
        this.getLayers(grid).forEach(layer => layer.clear());
    }    

    clearCurrentLayer(grid) {
        const currentLayer = this.getCurrentLayer(grid);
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

    // moveLayerUp(grid, id) {
    //     const layers = this.getLayers(grid);
    //     const index = layers.findIndex(layer => layer.id === id);
    //     if (index > 0) {
    //         [layers[index], layers[index - 1]] = [layers[index - 1], layers[index]];
    //     }
    // }

    // moveLayerDown(grid, id) {
    //     const layers = this.getLayers(grid);
    //     const index = layers.findIndex(layer => layer.id === id);
    //     if (index < layers.length - 1) {
    //         [layers[index], layers[index + 1]] = [layers[index + 1], layers[index]];
    //     }
    // }

    moveLayerUp(grid, id) {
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
    
        moveUp(this.getLayers(grid), id);
    }
    
    moveLayerDown(grid, id) {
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
    
        moveDown(this.getLayers(grid), id);
    }    

    moveLayerToGroup(grid, layerId, groupId) {
        const layer = this.findLayer(grid, layerId);
        const group = this.findLayer(grid, groupId);

        if (layer && group instanceof LayerGroup) {
            this.removeLayer(grid, layerId);
            group.layers.push(layer);
            this.setCurrentLayer(grid, layer);
        } else {
            throw new Error("Invalid layer or group");
        }
    }    

    //#endregion move

    //#region util

    renameLayer(grid, layerId, newName) {
        const layer = this.findLayer(grid, layerId);
        if (layer) {
            layer.rename(newName);
        }
    }

    setLayerOpacity(grid, id, opacity) {
        const layer = this.findLayer(grid, id);
        if (layer) {
            layer.setOpacity(opacity);
        }
    }

    toggleLayerLock(grid, id) {
        const layer = this.findLayer(grid, id);
        if (layer) {
            layer.locked = !layer.locked;
        }
    }

    toggleLayerVisibility(grid, id) {
        const layer = this.findLayer(grid, id);
        if (layer) {
            layer.toggleVisibility();
        }
    }



    // copyLayer(grid, layerId) {
    //     const originalLayer = this.findLayer(grid, layerId);
    //     if (originalLayer) {
    //         const { newLayer, newLayerId } = this.createLayer(
    //             grid,
    //             originalLayer.cells.length,
    //             originalLayer.cells[0].length,
    //             `${originalLayer.name} (Copy)`
    //         );
    //         newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
    //         newLayer.blendMode = originalLayer.blendMode;
    //         newLayer.visible = originalLayer.visible;
    //         newLayer.opacity = originalLayer.opacity;
    //         return newLayerId;
    //     }
    //     return null;
    // }

    // mergeLayers(grid, targetLayerId, sourceLayerId) {
    //     const targetLayer = this.findLayer(grid, targetLayerId);
    //     const sourceLayer = this.findLayer(grid, sourceLayerId);
    //     if (targetLayer && sourceLayer && targetLayerId !== sourceLayerId) {
    //         for (let row = 0; row < targetLayer.cells.length; row++) {
    //             for (let col = 0; col < targetLayer.cells[0].length; col++) {
    //                 const baseColor = targetLayer.cells[row][col];
    //                 const blendColor = sourceLayer.cells[row][col];
    //                 targetLayer.cells[row][col] = applyBlendMode(baseColor, blendColor, sourceLayer.blendMode);
    //             }
    //         }
    //         this.removeLayer(grid, sourceLayerId);
    //         this.setCurrentLayer(grid, targetLayer);
    //         return true;
    //     }
    //     return false;
    // }


    // copyLayer(grid, layerId) {
    //     const originalLayer = this.findLayer(grid, layerId);
    //     if (!originalLayer) return null;
    
    //     if (originalLayer instanceof LayerGroup) {
    //         // グループのコピー処理
    //         const { newGroup, newGroupId } = this.createLayerGroup(grid, `${originalLayer.name} (Copy)`);
    //         originalLayer.layers.forEach(subLayer => {
    //             const { layer: copiedSubLayer, layerId: copiedSubLayerId } = this.copyLayer(grid, subLayer.id);
    //             // const copiedSubLayerId = this.copyLayer(grid, subLayer.id);
    //             // const copiedSubLayer = this.findLayer(grid, copiedSubLayerId);
    //             newGroup.layers.push(copiedSubLayer);
    //         });
    //         return { layer: newGroup, layerId: newGroupId };
    //     } else {
    //         // 通常のレイヤーのコピー処理
    //         const { newLayer, newLayerId } = this.createLayer(
    //             grid,
    //             originalLayer.cells.length,
    //             originalLayer.cells[0].length,
    //             `${originalLayer.name} (Copy)`
    //         );
    //         newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
    //         newLayer.blendMode = originalLayer.blendMode;
    //         newLayer.visible = originalLayer.visible;
    //         newLayer.opacity = originalLayer.opacity;
    //         return { layer: newLayer, layerId: newLayerId };
    //     }
    // }    

    // copyLayer(grid, layerId) {
    //     const originalLayer = this.findLayer(grid, layerId);
    //     if (!originalLayer) return null;
    
    //     if (originalLayer instanceof LayerGroup) {
    //         const { newGroup, newGroupId } = this.createLayerGroup(grid, `${originalLayer.name} (Copy)`);
    //         originalLayer.layers.forEach(subLayer => {
    //             const { layer: copiedSubLayer, layerId: copiedSubLayerId } = this.copyLayer(grid, subLayer.id);
    //             newGroup.layers.push(copiedSubLayer);
    //         });
    //         return { layer: newGroup, layerId: newGroupId };
    //     } else {
    //         const { newLayer, newLayerId } = this.createLayer(
    //             grid,
    //             originalLayer.cells.length,
    //             originalLayer.cells[0].length,
    //             `${originalLayer.name} (Copy)`
    //         );
    //         newLayer.cells = JSON.parse(JSON.stringify(originalLayer.cells));
    //         newLayer.blendMode = originalLayer.blendMode;
    //         newLayer.visible = originalLayer.visible;
    //         newLayer.opacity = originalLayer.opacity;
    //         return { layer: newLayer, layerId: newLayerId };
    //     }
    // }    

    // mergeLayers(grid, targetLayerId, sourceLayerId) {
    //     const targetLayer = this.findLayer(grid, targetLayerId);
    //     const sourceLayer = this.findLayer(grid, sourceLayerId);
    //     if (!targetLayer || !sourceLayer || targetLayerId === sourceLayerId) return false;
    
    //     if (targetLayer instanceof LayerGroup || sourceLayer instanceof LayerGroup) {
    //         console.warn("Merging layer groups is not supported");
    //         return false;
    //     }
    
    //     const maxRows = Math.max(targetLayer.cells.length, sourceLayer.cells.length);
    //     const maxCols = Math.max(targetLayer.cells[0].length, sourceLayer.cells[0].length);
    
    //     for (let row = 0; row < maxRows; row++) {
    //         for (let col = 0; col < maxCols; col++) {
    //             const baseColor = row < targetLayer.cells.length && col < targetLayer.cells[0].length
    //                 ? targetLayer.cells[row][col]
    //                 : new Color(0, 0, 0, 0);
    //             const blendColor = row < sourceLayer.cells.length && col < sourceLayer.cells[0].length
    //                 ? sourceLayer.cells[row][col]
    //                 : new Color(0, 0, 0, 0);
    //             targetLayer.cells[row][col] = this.applyBlendMode(baseColor, blendColor, sourceLayer.blendMode);
    //         }
    //     }
    
    //     this.removeLayer(grid, sourceLayerId);
    //     this.setCurrentLayer(grid, targetLayer);
    //     return true;
    // }

    copyLayer(grid, layerId) {
        const originalLayer = this.findLayer(grid, layerId);
        if (originalLayer) {
            const copiedLayer = originalLayer.copy();
            this.addLayerToGrid(grid, copiedLayer);
            return copiedLayer.id;
        }
        return null;
    }


    mergeLayers(grid, targetLayerId, sourceLayerId) {
        const targetLayer = this.findLayer(grid, targetLayerId);
        const sourceLayer = this.findLayer(grid, sourceLayerId);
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
            const flattenedCells = this.flattenGroupCells(sourceLayer, grid.rowCount, grid.colCount);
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
    
        this.removeLayer(grid, sourceLayerId);
        this.setCurrentLayer(grid, targetLayer);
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

    // updateLayerList(grid) {
    //     const layerList = document.getElementById('layerList');
    //     layerList.innerHTML = '';
    //     const layers = this.getLayers(grid);
    //     layers.forEach((layer, index) => {
    //         const li = document.createElement('li');
    //         li.innerHTML = `
    //             <input type="checkbox" ${layer.visible ? 'checked' : ''}>
    //             <span>${layer.name}</span>
    //             <button class="moveUp">↑</button>
    //             <button class="moveDown">↓</button>
    //         `;
    //         li.querySelector('input').addEventListener('change', () => this.toggleLayerVisibility(grid, layer.id));
    //         li.querySelector('.moveUp').addEventListener('click', () => this.moveLayerUp(grid, layer.id));
    //         li.querySelector('.moveDown').addEventListener('click', () => this.moveLayerDown(grid, layer.id));
    //         layerList.appendChild(li);
    //     });
    // }

    

    updateLayerList(grid) {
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
                this.toggleLayerVisibility(grid, layer.id);
                this.updateLayerList(grid);
            });
            left_tab.appendChild(visibilityCheckbox);
    
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'layer';
            radio.checked = layer.id === this.getCurrentLayerId(grid);
            radio.addEventListener('change', () => this.setCurrentLayer(grid, layer));
            left_tab.appendChild(radio);
    
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'layerList-buttons';
    
            const upButton = document.createElement('button');
            upButton.textContent = '↑';
            upButton.className = 'layerList-button';
            upButton.addEventListener('click', () => {
                this.moveLayerUp(grid, layer.id);
                this.updateLayerList(grid);
            });
            buttonContainer.appendChild(upButton);
    
            const downButton = document.createElement('button');
            downButton.textContent = '↓';
            downButton.className = 'layerList-button';
            downButton.addEventListener('click', () => {
                this.moveLayerDown(grid, layer.id);
                this.updateLayerList(grid);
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
                    this.renameLayer(grid, layer.id, newName);
                    this.updateLayerList(grid);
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
                this.updateLayerList(grid);
            });
            middle_tab.appendChild(blendModeSelect);
    
            const opacitySlider = document.createElement('input');
            opacitySlider.type = 'range';
            opacitySlider.min = '0';
            opacitySlider.max = '1';
            opacitySlider.step = '0.1';
            opacitySlider.value = layer.opacity || 1;
            opacitySlider.addEventListener('input', (e) => {
                this.setLayerOpacity(grid, layer.id, parseFloat(e.target.value));
                this.updateLayerList(grid);
            });
            middle_tab.appendChild(opacitySlider);
    
            if (layer instanceof LayerGroup) {
                const toggleButton = document.createElement('button');
                toggleButton.textContent = layer.expanded ? '▼' : '►';
                toggleButton.addEventListener('click', () => {
                    layer.expanded = !layer.expanded;
                    this.updateLayerList(grid);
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
    
        const layers = this.getLayers(grid);
        layers.forEach(layer => {
            layerList.appendChild(createLayerItem(layer));
        });
    } 

    reset(grid) {
        this.layerSets.set(grid.id, []);
        this.currentLayers.set(grid.id, null);
        this.layerCounts.set(grid.id, 0);
    }
}

