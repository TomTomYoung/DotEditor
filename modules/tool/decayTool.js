// modules/tool/decayTool.js

import { BaseColorTool } from './tool.js';
import { Color } from '../color.js';

export class DecayMatrix {
    constructor(size, decayFunction) {
        this.size = size;
        this.matrix = this.createMatrix(size, decayFunction);
    }

    createMatrix(size, decayFunction) {
        const matrix = [];
        const center = Math.floor(size / 2);
        for (let y = 0; y < size; y++) {
            const row = [];
            for (let x = 0; x < size; x++) {
                const distance = Math.sqrt((x - center) ** 2 + (y - center) ** 2);
                row.push(decayFunction(distance, center));
            }
            matrix.push(row);
        }
        return matrix;
    }

    static gaussianDecay(distance, radius) {
        const sigma = radius / 3;
        return Math.exp(-(distance ** 2) / (2 * sigma ** 2));
    }

    static linearDecay(distance, radius) {
        return Math.max(0, 1 - distance / radius);
    }

    static easeOutQuad(distance, radius) {
        const t = distance / radius;
        return 1 - t * t;
    }
}

export class DecayBaseTool extends BaseColorTool {
    constructor(name, matrixSize = 5) {
        super(name);
        this.decayMatrix = new DecayMatrix(matrixSize, DecayMatrix.gaussianDecay);
        this.pressureTime = 0;
        this.maxPressureTime = 2000; // 2秒で最大圧力に達する
    }

    init() {
        super.init();
    }

    applyDecayColor(grid, centerX, centerY) {
        const matrixSize = this.decayMatrix.size;
        const halfSize = Math.floor(matrixSize / 2);

        for (let y = 0; y < matrixSize; y++) {
            for (let x = 0; x < matrixSize; x++) {
                const gridX = centerX - halfSize + x;
                const gridY = centerY - halfSize + y;

                if (grid.isValidIndex(gridY, gridX)) {
                    const decayFactor = this.decayMatrix.matrix[y][x];
                    const pressureFactor = Math.min(this.pressureTime / this.maxPressureTime, 1);
                    const finalDecay = 1 - (1 - decayFactor) * (1 - pressureFactor);

                    const originalColor = grid.getColorAtIndex(gridY, gridX);
                    const newColor = this.blendColors(originalColor, this.currentColor, finalDecay);
                    grid.setColorAtIndex(gridY, gridX, newColor);
                }
            }
        }
    }

    blendColors(color1, color2, factor) {
        return new Color(
            Math.round(color1.r + (color2.r - color1.r) * factor),
            Math.round(color1.g + (color2.g - color1.g) * factor),
            Math.round(color1.b + (color2.b - color1.b) * factor),
            Math.round(color1.a + (color2.a - color1.a) * factor)
        );
    }

    updatePressure(startTime) {
        this.pressureTime = Math.min(Date.now() - startTime, this.maxPressureTime);
    }
}

export class DecayPointTool extends DecayBaseTool {
    constructor() {
        super('decayPoint');
        this.actionTypes = ['LeftDown', 'LeftDrag'];
        this.startTime = 0;

        this.addFunction('startDecayPoint', this.startDecayPoint.bind(this), 'DecayPoint start');
        this.addFunction('updateDecayPoint', this.updateDecayPoint.bind(this), 'DecayPoint update');        
    }

    init() {
        super.init();

        this.setActionMethod('LeftDown', 'startDecayPoint');
        this.setActionMethod('LeftDrag', 'updateDecayPoint');
    }

    startDecayPoint(e, layerHolder, cell, options) {
        this.startTime = Date.now();
        this.updateDecayPoint(e, layerHolder, cell);
    }

    updateDecayPoint(e, layerHolder, cell, options) {
        this.updatePressure(this.startTime);
        this.applyDecayColor(layerHolder, cell.col, cell.row);
        layerHolder.draw();
    }
}

export class DecayPenTool extends DecayBaseTool {
    constructor() {
        super('decayPen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
        this.isDrawing = false;
        this.lastCell = null;
        this.startTime = 0;

        this.addFunction('startDecayPen', this.startDecayPen.bind(this), 'DecayPen start');
        this.addFunction('drawDecayPen', this.drawDecayPen.bind(this), 'decayPen draw');
        this.addFunction('endDecayPen', this.endDecayPen.bind(this), 'decayPen end');        
    }

    init() {
        super.init();

        this.setActionMethod('LeftDown', 'startDecayPen');
        this.setActionMethod('LeftDrag', 'drawDecayPen');
        this.setActionMethod('LeftUp', 'endDecayPen');
    }

    startDecayPen(e, layerHolder, cell, options) {
        this.isDrawing = true;
        this.lastCell = cell;
        this.startTime = Date.now();
        this.updateDecayPoint(e, layerHolder, cell);
    }

    updateDecayPoint(e, layerHolder, cell, options) {
        this.updatePressure(this.startTime);
        this.applyDecayColor(layerHolder, cell.col, cell.row);
        layerHolder.draw();
    }

    drawDecayPen(e, layerHolder, cell, options) {
        if (this.isDrawing && this.lastCell) {
            this.updatePressure(this.startTime);
            this.drawDecayLine(layerHolder, this.lastCell, cell);
            this.lastCell = cell;
            layerHolder.draw();
        }
    }

    endDecayPen(e, layerHolder, cell, options) {
        this.isDrawing = false;
        this.lastCell = null;
    }

    drawDecayLine(grid, startCell, endCell) {
        const dx = Math.abs(endCell.col - startCell.col);
        const dy = Math.abs(endCell.row - startCell.row);
        const sx = startCell.col < endCell.col ? 1 : -1;
        const sy = startCell.row < endCell.row ? 1 : -1;
        let err = dx - dy;

        let x = startCell.col;
        let y = startCell.row;

        while (true) {
            this.applyDecayColor(grid, x, y);

            if (x === endCell.col && y === endCell.row) break;

            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x += sx;
            }
            if (e2 < dx) {
                err += dx;
                y += sy;
            }
        }
    }
}

// // ToolManagerにツールを登録
// const toolManager = ToolManager.getInstance();
// toolManager.registerTool(new DecayPointTool());
// toolManager.registerTool(new DecayPenTool());