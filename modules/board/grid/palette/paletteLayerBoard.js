import { CanvasLayerBoard } from '../../layerBoard/layerBoard.js';
import { GridLayerBoard } from '../gridLayerBoard.js';
import { PaletteDataLayer, PaletteCanvasLayer } from './paletteLayer.js';
import { generateRGColorArray, generateGBColorArray, generateBRColorArray, generateHSBColorArray, generateRandomColorArray, applyGaussianNoiseToColorArray } from './paletteGenerator.js';
import { ToolManager } from '../../../tool/toolManager.js';

//import { GUITool } from '../../../tool/viewTool.js';
import { GUITool } from '../../../tool/tool.js';
import { InputManager } from '../../../manager/inputManager.js';

export class PaletteLayerBoard extends GridLayerBoard {
    constructor(canvasWidth, canvasHeight, colorCount, id) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(canvasWidth, canvasHeight, temp_rowCount, temp_colCount, id);

        this.id = 'palette_' + this.id;
        this.boardType = 'palette';
        this.isPalette = true;

        this.classStructure = 'board';

        //this.colorCount = colorCount;

        //this.layerManager.layerFactory.createPaletteDataLayer(this, colorCount, "Background");
        this.genLayer('initialPalette', 'RG');
        //this.surfaceLayer = new PaletteDataLayer("Surface Layer", this.width, this.height, colorCount);
        this.surfaceLayer = new PaletteCanvasLayer("Surface Layer", this.width, this.height, colorCount);

        this.genDefaultColorsMethod = generateRGColorArray;
        //this.defaulotColors = generateRGColorArray(this.rowCount,this.colCount);

    }

    get colorCount(){
        return this.rowCount*this.colCount;
    }

    get defaulotColors(){
        return this.genDefaultColorsMethod(this.rowCount,this.colCount);
    }

    makeDefaultLayerArgs() {
        return {
            ...super.makeDefaultLayerArgs(),
            colorCount: this.colorCount
        };
    }

    setColorAtIndex(index, color) {
        if (index < 0 || index >= this.colorCount) return false;
        
        const currentLayer = this.layerManager.getCurrentLayer(this);
        const action = {
            type: 'setColor',            
            layerId: this.layerManager.getCurrentLayerId(this),
            index,
            oldColor: currentLayer.getColorAtIndex(index),
            newColor: color
        };
        this.addToHistory(action);
        this.applyAction(action);
        
        this.draw();

        return true;
    }    

    // setColor(index, color) {
    //     if (index >= 0 && index < this.colorCount) {
    //         const currentLayer = this.getCurrentLayer();
    //         if (currentLayer instanceof PaletteDataLayer) {
    //             currentLayer.setColorAtIndex(index, color);
    //             this.draw();
    //         }
    //     }
    // }

    getColor(index) {
        if (index >= 0 && index < this.colorCount) {
            const currentLayer = this.getCurrentLayer();
            if (currentLayer instanceof PaletteDataLayer) {
                return currentLayer.getColorAtIndex(index);
            }
        }
        return null;
    }

    resize(newWidth, newHeight, newColorCount) {
        super.resize(newWidth, newHeight);
        this._cellWidth = newWidth / Math.ceil(Math.sqrt(newColorCount));
        this._cellHeight = newHeight / Math.ceil(Math.sqrt(newColorCount));
        this.colorCount = newColorCount;

        this.layerManager.getLayers(this).forEach(layer => {
            if (layer instanceof PaletteDataLayer) {
                layer.resize(newWidth, newHeight, newColorCount);
            }
        });

        this.surfaceLayer.resize(newWidth, newHeight, newColorCount);
        this.draw();
    }

    addLayer(name = "", {colors}={}) {
        //const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteDataLayer(this, this.colorCount, name);
        const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteHoldCanvasLayer(this, this.colorCount, name);

        if(!colors){
            colors = this.defaulotColors;
        }
        newLayer.setColors(colors);

        this.draw();
        this.layerManager.updateDOM();
        return { newLayer, newLayerId };
    }

    setPalette(colors){
        const currentLayer = this.getCurrentLayer();
        currentLayer.colors = colors;
        if(currentLayer instanceof PaletteCanvasLayer){
            currentLayer.render();
        }
        this.draw();
    }

    addPalette(colors){
        const currentLayer = this.getCurrentLayer();

        currentLayer.colors.push(...colors);
        if(currentLayer instanceof PaletteCanvasLayer){
            currentLayer.render();
        }
        this.draw();
    }


    //paletteTypeはColor配列作成用
    genLayer(name = "", paletteType = "default") {
        let colors;
        switch (paletteType) {
            case "RG":
                colors = generateRGColorArray(Math.ceil(Math.sqrt(this.colorCount)), Math.ceil(Math.sqrt(this.colorCount)));
                break;
            case "GB":
                colors = generateGBColorArray(Math.ceil(Math.sqrt(this.colorCount)), Math.ceil(Math.sqrt(this.colorCount)));
                break;
            case "BR":
                colors = generateBRColorArray(Math.ceil(Math.sqrt(this.colorCount)), Math.ceil(Math.sqrt(this.colorCount)));
                break;
            case "HSB":
                colors = generateHSBColorArray(Math.ceil(Math.sqrt(this.colorCount)), Math.ceil(Math.sqrt(this.colorCount)));
                break;
            case "random":
                colors = generateRandomColorArray(this.colorCount);
                break;
            case "gaussianNoise":
                colors = applyGaussianNoiseToColorArray(this.generateDefaultPalette(this.colorCount), 50);
                break;
            default:
                colors = this.generateDefaultPalette(this.colorCount);
        }

        //const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteDataLayer(this, this.colorCount, name);
        const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteHoldCanvasLayer(this, this.colorCount, name);

        newLayer.setColors(colors);        
        this.draw();
        this.layerManager.updateDOM();
        return { newLayer, newLayerId };
    }



    updateDOM() {
        // パレット特有のDOM更新処理をここに実装
    }

    //GridLayerBoardのものをoverride    
    //eventDispatcherが振り分けてくる
    //tool, board, layerなどがハンドラをもつ。
    handleBoardAction(action, e, coordinate) {

        const currentTool = ToolManager.getInstance().getCurrentTool();
        if(currentTool && currentTool instanceof GUITool){
            InputManager.getInstance().eventDispatcher.dispatchToTool(action, e, this, coordinate);
            return;
        }

        const currentLayer = this.getCurrentLayer();
        if(currentLayer&&currentLayer.handleLayerAction){
            currentLayer.handleLayerAction(action, e, coordinate);
        }
    }

    
}