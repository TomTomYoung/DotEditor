import { CanvasLayerBoard } from '../../layerBoard/context.js';
import { PaletteDataLayer } from './paletteLayer.js';
import { generateRGColorArray, generateGBColorArray, generateBRColorArray, generateHSBColorArray, generateRandomColorArray, applyGaussianNoiseToColorArray } from './paletteGenerator.js';


// class PaletteLayerBoard extends CanvasLayerBoard {
//     constructor(rowCount, colCount, canvasWidth, canvasHeight, id) {
//         super(canvasWidth, canvasHeight, id);
//         this.id = 'palette_' + this.id;
//         this.boardType = 'palette';
//         this.classIdentifier = 'layerBoard';

//         this.rowCount = rowCount;
//         this.colCount = colCount;
//         this._cellWidth = canvasWidth / this.colCount;
//         this._cellHeight = canvasHeight / this.rowCount;

//         this.colors = Array(rowCount * colCount).fill(new Color(255, 255, 255, 255));

//         this.layerManager.layerFactory.createPaletteDataLayer(this, rowCount*colCount, "Background");
//         this.layerManager.updateLayerList(this);
//         this.surfaceLayer = new PaletteDataLayer("Surface Layer", this.width, this.height, rowCount*colCount);        
//     }

//     setColor(index, color) {
//         if (index >= 0 && index < this.colors.length) {
//             this.colors[index] = color;
//             this.draw();
//         }
//     }

//     getColor(index) {
//         if (index >= 0 && index < this.colors.length) {
//             return this.colors[index];
//         }
//         return null;
//     }

//     draw() {
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//         for (let i = 0; i < this.colors.length; i++) {
//             const row = Math.floor(i / this.colCount);
//             const col = i % this.colCount;
//             const color = this.colors[i];
//             this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
//             this.ctx.fillRect(col * this._cellWidth, row * this._cellHeight, this._cellWidth, this._cellHeight);
//         }
//     }
// }



export class PaletteLayerBoard extends CanvasLayerBoard {
    constructor(colorCount, canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = 'palette_' + this.id;
        this.boardType = 'palette';
        this.classIdentifier = 'layerBoard';

        this.colorCount = colorCount;

        this._rowCount = Math.ceil(Math.sqrt(colorCount));
        this._colCount = this._rowCount;

        this._cellWidth = canvasWidth / this._colCount;
        this._cellHeight = canvasHeight / this._colCount;

        //this.layerManager.layerFactory.createPaletteDataLayer(this, colorCount, "Background");
        this.genLayer('initialPalette', 'RG');

        this.layerManager.updateLayerList(this);
        this.surfaceLayer = new PaletteDataLayer("Surface Layer", this.width, this.height, colorCount);
    }

    get cellWidth() { return this._cellWidth; }
    get cellHeight() { return this._cellHeight; }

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

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawLayers();
        if(this.surfaceLayer){
            this.surfaceLayer.draw(this.ctx, this);
        }
    }

    drawLayers() {
        this.layerManager.drawLayers(this, this.ctx);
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