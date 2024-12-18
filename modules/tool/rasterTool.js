

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../color.js';
import { Board } from '../board/layerBoard/board.js';
import { PixelDataLayer, PixelCanvasLayer } from '../board/grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../board/raster/rasterLayer.js';
import { GridDrawMethod } from '../board/grid/gridDrawMethod.js';

import { BaseColorTool } from './tool.js';



// Common base tool for raster operations
export class RasterBaseTool extends BaseColorTool {
    constructor(name) {
        super(name);
        this.prevPoint = null;
        this.currentColor = new Color(0, 0, 0, 255);
        this.brushSize = 10;
        this.opacity = 1;
    }
}

export class RasterPenTool extends BaseColorTool {
    constructor(name = 'rasterPen') {
        super(name);
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        
        this.currentColor = new Color(0, 0, 0, 255);
        this.prevPoint = null;
        this.isDrawing = false;

        this.addFunction('startDrawing', this.startDrawing.bind(this), 'Start drawing');
        this.addFunction('continueDrawing', this.continueDrawing.bind(this), 'Continue drawing');
        this.addFunction('endDrawing', this.endDrawing.bind(this), 'End drawing');
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startDrawing');
        this.setActionMethod('LeftDrag', 'continueDrawing');
        this.setActionMethod('LeftUp', 'endDrawing');
    }

    startDrawing(e, layerHolder, coordinate, options) {
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        this.isDrawing = true;
        this.prevPoint = coordinate;
        
        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;
        
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a / 255})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(coordinate.x, coordinate.y);
        ctx.lineTo(coordinate.x, coordinate.y);
        ctx.stroke();
        
        layerHolder.draw();
    }

    continueDrawing(e, layerHolder, coordinate, options) {
        if (!this.isDrawing || !this.prevPoint) return;
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;

        const layer = layerHolder.getCurrentLayer();
        const ctx = layer.ctx;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.currentColor.a / 255})`;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(this.prevPoint.x, this.prevPoint.y);
        ctx.lineTo(coordinate.x, coordinate.y);
        ctx.stroke();

        this.prevPoint = coordinate;
        layerHolder.draw();
    }

    endDrawing(e, layerHolder, coordinate, options) {
        this.isDrawing = false;
        this.prevPoint = null;
    }
}


//this.actionTypes
//this.addFunction
//this.setActionMethod

// Raster brush tool with pressure sensitivity and brush styles
export class RasterBrushTool extends RasterBaseTool {
    constructor(name) {
        super(name || 'rasterBrush');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.brushStyle = 'round'; // round, square, textured
        this.pressureSensitive = true;

        this.addFunction('startStroke', this.startStroke.bind(this), 'Start Stroke');
        this.addFunction('continueStroke', this.continueStroke.bind(this), 'Continue Stroke');
        this.addFunction('endStroke', this.endStroke.bind(this), 'End Stroke');        
    }

    init() {
        super.init();
        this.setActionMethod('LeftDown', 'startStroke', {
            brushStyle: this.brushStyle,
            size: this.brushSize,
            opacity: this.opacity,
            pressureSensitive: this.pressureSensitive
        });
        this.setActionMethod('LeftDrag', 'continueStroke');
        this.setActionMethod('LeftUp', 'endStroke');
    }

    startStroke(e, layerHolder, coordinate, options) {
        if (!(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        console.log('startStroke');

        const layer = layerHolder.getCurrentLayer();
        this.prevPoint = coordinate;
        
        this.drawBrushStroke(layer, coordinate, coordinate, options);
        layerHolder.draw();
    }

    continueStroke(e, layerHolder, coordinate, options) {
        if (!this.prevPoint || !(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        console.log('continueStroke');

        const layer = layerHolder.getCurrentLayer();
        this.drawBrushStroke(layer, this.prevPoint, coordinate, options);
        this.prevPoint = coordinate;
        layerHolder.draw();
    }

    drawBrushStroke(layer, start, end, options) {
        const ctx = layer.ctx;
        ctx.beginPath();
        ctx.lineCap = options.brushStyle;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgba(${this.currentColor.r}, ${this.currentColor.g}, ${this.currentColor.b}, ${this.opacity})`;
        ctx.lineWidth = options.pressureSensitive ? this.brushSize * (end.pressure || 1) : this.brushSize;
        
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
    }

    endStroke() {
        this.prevPoint = null;
    }
}

// Raster eraser tool with variable hardness
export class RasterEraserTool extends RasterBrushTool {
    constructor() {
        super('rasterEraser');
        //this.name = 'rasterEraser';
        this.hardness = 0.5; // 0 = soft, 1 = hard
    }

    drawBrushStroke(layer, start, end, options) {
        const ctx = layer.ctx;
        ctx.globalCompositeOperation = 'destination-out';
        super.drawBrushStroke(layer, start, end, {
            ...options,
            opacity: this.hardness
        });
        ctx.globalCompositeOperation = 'source-over';
    }
}

