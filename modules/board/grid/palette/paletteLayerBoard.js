import { CanvasLayerBoard } from '../../layerBoard/context.js';
import { GridLayerBoard } from '../gridLayerBoard.js';
import { PaletteDataLayer } from './paletteLayer.js';
import { generateRGColorArray, generateGBColorArray, generateBRColorArray, generateHSBColorArray, generateRandomColorArray, applyGaussianNoiseToColorArray } from './paletteGenerator.js';

export class PaletteLayerBoard extends GridLayerBoard {
    constructor(canvasWidth, canvasHeight, colorCount, id) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(canvasWidth, canvasHeight, temp_rowCount, temp_colCount, id);

        this.id = 'palette_' + this.id;
        this.boardType = 'palette';
        this.classIdentifier = 'layerBoard';

        this.colorCount = colorCount;

        // this._rowCount = Math.ceil(Math.sqrt(colorCount));
        // this._colCount = this._rowCount;
        // this._cellWidth = canvasWidth / this._colCount;
        // this._cellHeight = canvasHeight / this._colCount;

        //this.layerManager.layerFactory.createPaletteDataLayer(this, colorCount, "Background");
        this.genLayer('initialPalette', 'RG');

        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new PaletteDataLayer("Surface Layer", this.width, this.height, colorCount);
    }

    // get cellWidth() { return this._cellWidth; }
    // get cellHeight() { return this._cellHeight; }

    setColor(index, color) {
        if (index >= 0 && index < this.colorCount) {
            const currentLayer = this.getCurrentLayer();
            if (currentLayer instanceof PaletteDataLayer) {
                currentLayer.setColorAtIndex(index, color);
                this.draw();
            }
        }
    }

    getColor(index) {
        if (index >= 0 && index < this.colorCount) {
            const currentLayer = this.getCurrentLayer();
            if (currentLayer instanceof PaletteDataLayer) {
                return currentLayer.getColorAtIndex(index);
            }
        }
        return null;
    }

    //BaseBoardのdraw中で実行される
    // surfaceDraw(){
    //     // Surface layer drawing
    //     this.surfaceLayer.draw(this.ctx, this);
    //     // Grid
    //     if (this.onGridLine) {
    //         this.drawGridLines();
    //     }
    // }    

    // draw() {
    //     this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    //     this.drawLayers();
    //     if(this.surfaceLayer){
    //         this.surfaceLayer.draw(this.ctx, this);
    //     }
    // }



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

    addLayer(name = "") {
        const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteDataLayer(this, this.colorCount, name);
        this.draw();
        this.layerManager.updateLayerList(this);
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

        const { newLayer, newLayerId } = this.layerManager.layerFactory.createPaletteDataLayer(this, this.colorCount, name);
        newLayer.setColors(colors);        
        this.draw();
        this.layerManager.updateLayerList(this);
        return { newLayer, newLayerId };
    }

    addPalette(colors){

    }

    static updateDOM(paletteLayerBoard) {
        // パレット特有のDOM更新処理をここに実装
    }
}