// modules/tool/brushTool.js

import { BaseColorTool } from './tool.js';
import { Color } from '../color.js';

export class BrushTool extends BaseColorTool {
    constructor(name, size = 5) {
        super(name);
        this.size = size;
        this.pressure = 0.5;
        this.flow = 0.5;
        this.spacing = 0.25;
        this.lastPoint = null;
    }

    updateBrushSettings(size, pressure, flow, spacing) {
        this.size = size;
        this.pressure = pressure;
        this.flow = flow;
        this.spacing = spacing;
    }

    createBrushMatrix() {
        const matrix = [];
        const radius = this.size / 2;
        for (let y = 0; y < this.size; y++) {
            const row = [];
            for (let x = 0; x < this.size; x++) {
                const distance = Math.sqrt((x - radius) ** 2 + (y - radius) ** 2);
                const intensity = Math.max(0, 1 - distance / radius);
                row.push(intensity * this.pressure * this.flow);
            }
            matrix.push(row);
        }
        return matrix;
    }

    applyBrush(targetLayer, x, y, matrix) {

        console.log('applyBrush');

        const halfSize = Math.floor(this.size / 2);
        for (let by = 0; by < this.size; by++) {
            for (let bx = 0; bx < this.size; bx++) {
                const targetX = x + bx - halfSize;
                const targetY = y + by - halfSize;
                if (this.isValidCoordinate(targetLayer, targetX, targetY)) {
                    const intensity = matrix[by][bx];
                    this.blendColor(targetLayer, targetX, targetY, intensity);
                }
            }
        }
    }

    isValidCoordinate(target, x, y) {
        return x >= 0 && x < target.width && y >= 0 && y < target.height;
    }

    blendColor(targetLayer, x, y, intensity) {
        // 実装はサブクラスで行う
    }

    interpolatePoints(start, end) {
        const points = [];
        const dx = end.x - start.x;
        const dy = end.y - start.y;

        console.log(start);
        console.log(end);        
        console.log(dx);

        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.max(1, Math.floor(distance / (this.size * this.spacing)));
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            points.push({
                x: Math.round(start.x + dx * t),
                y: Math.round(start.y + dy * t)
            });
        }
        return points;
    }
}

// グリッド用ブラシ
export class GridBrushTool extends BrushTool {
    constructor() {
        super('gridBrush');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        this.addFunction('startBrush', this.startBrush.bind(this), 'brush start');
        this.addFunction('continueBrush', this.continueBrush.bind(this), 'brush update');    
        this.addFunction('endBrush', this.endBrush.bind(this), 'brush end');            
    }

    init() {
        this.setActionMethod('LeftDown', 'startBrush');
        this.setActionMethod('LeftDrag', 'continueBrush');
        this.setActionMethod('LeftUp', 'endBrush');
    }

    startBrush(e, layerHolder, cell, functionOptions) {
        this.lastPoint = cell;
        this.applyBrushStroke(layerHolder, cell);
    }

    continueBrush(e, layerHolder, cell, functionOptions) {
        if (this.lastPoint) {
            this.applyBrushStroke(layerHolder, cell);
        }
    }

    endBrush(e, layerHolder, cell, functionOptions) {
        this.lastPoint = null;
    }

    applyBrushStroke(grid, cell) {

        console.log('applyBrushStroke');

        const newLast = {
            x: this.lastPoint.col,
            y: this.lastPoint.row
          }
        const newCurrent = {
            x: cell.col,
            y: cell.row
        }          

        //const points = this.interpolatePoints(this.lastPoint, cell);
        const points = this.interpolatePoints(newLast, newCurrent);
        const matrix = this.createBrushMatrix();
        points.forEach(point => {

            console.log('applyBrushStroke2');

            this.applyBrush(grid, point.x, point.y, matrix);
        });
        this.lastPoint = cell;
        grid.draw();
    }

    blendColor(gridLayer, x, y, intensity) {
        const currentColor = gridLayer.getColorAtIndex(y, x);
        const newColor = new Color(
            Math.round(currentColor.r + (this.currentColor.r - currentColor.r) * intensity),
            Math.round(currentColor.g + (this.currentColor.g - currentColor.g) * intensity),
            Math.round(currentColor.b + (this.currentColor.b - currentColor.b) * intensity),
            Math.round(currentColor.a + (this.currentColor.a - currentColor.a) * intensity)
        );

        //console.log('blendColor');

        gridLayer.setColorAtIndex(y, x, newColor);
    }
}

// // ラスター用ブラシ
// export class RasterBrushTool extends BrushTool {
//     constructor() {
//         super('rasterBrush');
//         this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

//         this.addFunction('startBrush', this.startBrush.bind(this), 'brush start');
//         this.addFunction('continueBrush', this.continueBrush.bind(this), 'brush update');    
//         this.addFunction('endBrush', this.endBrush.bind(this), 'brush end');            
//     }

//     init() {
//         this.setActionMethod('LeftDown', 'startBrush');
//         this.setActionMethod('LeftDrag', 'continueBrush');
//         this.setActionMethod('LeftUp', 'endBrush');
//     }

//     startBrush(e, layerHolder, point, functionOptions) {
//         const currentLayer = layerHolder.getCurrentLayer();

//         this.lastPoint = point;
//         this.applyBrushStroke(currentLayer, point);

//         layerHolder.draw();
//     }

//     continueBrush(e, layerHolder, point, functionOptions) {
//         if (this.lastPoint) {
//             const currentLayer = layerHolder.getCurrentLayer();
//             this.applyBrushStroke(currentLayer, point);
//             layerHolder.draw();
//         }
//     }

//     endBrush(e, layerHolder, point, functionOptions) {
//         this.lastPoint = null;
//     }

//     applyBrushStroke(layer, point) {
//         const points = this.interpolatePoints(this.lastPoint, point);
//         const matrix = this.createBrushMatrix();
//         const ctx = layer.ctx;
//         ctx.save();
//         ctx.globalCompositeOperation = 'source-over';
//         points.forEach(point => {
//             this.applyBrush(layer, point.x, point.y, matrix);
//         });
//         ctx.restore();
//         this.lastPoint = point;
//     }

//     blendColor(layer, x, y, intensity) {
//         const ctx = layer.ctx;
//         const imageData = ctx.getImageData(x, y, 1, 1);
//         const currentColor = {
//             r: imageData.data[0],
//             g: imageData.data[1],
//             b: imageData.data[2],
//             a: imageData.data[3]
//         };
//         const newColor = {
//             r: Math.round(currentColor.r + (this.currentColor.r - currentColor.r) * intensity),
//             g: Math.round(currentColor.g + (this.currentColor.g - currentColor.g) * intensity),
//             b: Math.round(currentColor.b + (this.currentColor.b - currentColor.b) * intensity),
//             a: Math.round(currentColor.a + (this.currentColor.a - currentColor.a) * intensity)
//         };

//         console.log('blendColor', newColor);

//         ctx.fillStyle = `rgba(${newColor.r},${newColor.g},${newColor.b},${newColor.a / 255})`;
//         ctx.fillRect(x, y, 1, 1);
//     }
// }




// // ToolManagerにツールを登録
// const toolManager = ToolManager.getInstance();
// toolManager.registerTool(new GridBrushTool());
// toolManager.registerTool(new RasterBrushTool());