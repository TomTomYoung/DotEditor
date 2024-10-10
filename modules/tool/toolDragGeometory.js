// modules/tool/toolDragGeometory.js

import { BaseColorTool } from './tool.js';
import { Color } from '../color.js';

//#region Drag Geometory

export class DragGeoTool extends BaseColorTool {
    constructor(name) {
        super(name);
        this.actionTypes = ['LeftDown', 'LeftUp', 'RightClick', 'LeftDrag'];    
        this.isDragging = false;
        this.startCell = null;     
        this.endCell = null;   
        this.mode = 'fill'; // 'fill' or 'outline'

        //functions[]への登録
        this.addFunction('startDrag', this.startDrag.bind(this), 'drag start');        
        this.addFunction('updateRect', this.updateRect.bind(this), 'update rect');
        this.addFunction('endRect', this.endRect.bind(this), 'end rect');      
        this.addFunction('updateRectOutline', this.updateRectOutline.bind(this), 'update rect outline');
        this.addFunction('endRectOutline', this.endRectOutline.bind(this), 'end rect outline');   

        this.addFunction('updateCircle', this.updateCircle.bind(this), 'update circle');
        this.addFunction('endCircle', this.endCircle.bind(this), 'end circle');         
        this.addFunction('updateCircleOutline', this.updateCircleOutline.bind(this), 'update circle outline');
        this.addFunction('endCircleOutline', this.endCircleOutline.bind(this), 'end circle outline');   
        this.addFunction('updateLackCircle', this.updateLackCircle.bind(this), 'update lack circle');
        this.addFunction('endLackCircle', this.endLackCircle.bind(this), 'end lack circle');         

        this.addFunction('updateEllipse', this.updateEllipse.bind(this), 'update ellipse');
        this.addFunction('endEllipse', this.endEllipse.bind(this), 'end ellipse');         
        this.addFunction('updateEllipseOutline', this.updateEllipseOutline.bind(this), 'update ellipse outline');
        this.addFunction('endEllipseOutline', this.endEllipseOutline.bind(this), 'end ellipse outline');         
    }    

    startDrag(e, layerHolder, cell, options) {
        this.isDragging = true;
        this.startCell = cell;        
    }


    //#region update

    //#region update rect

    updateRect(e, layerHolder, cell, options) {
        if (this.isDragging) {

            const currentLayer = layerHolder.getCurrentLayer();
            const surfaceLayer = layerHolder.getSurfaceLayer();
            

            this.endCell = cell;
            
            surfaceLayer.clearCanvas();
            this.drawRect(surfaceLayer, this.startCell, this.endCell, new Color(125,125,125));


            //grid.draw(); // Redraw the grid to show the preview
            //layerHolder.clearSurface();            
            //this.drawSurfaceRect(layerHolder, this.startCell, this.endCell, new Color(125,125,125));
            
            layerHolder.draw();
        }
    }

    endRect(e, layerHolder, cell, options) {

        const currentLayer = layerHolder.getCurrentLayer();
        const surfaceLayer = layerHolder.getSurfaceLayer();
        surfaceLayer.clearCanvas();

        this.endCell = cell;
        //layerHolder.clearSurface();
        this.drawRect(currentLayer, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    updateRectOutline(e, layerHolder, cell, options) {
        if (this.isDragging) {
            this.endCell = cell;

            const currentLayer = layerHolder.getCurrentLayer();
            const surfaceLayer = layerHolder.getSurfaceLayer();
            
            surfaceLayer.clearCanvas();
            this.drawRectOutline(surfaceLayer, this.startCell, this.endCell, new Color(125,125,125));

            // layerHolder.clearSurface();
            // this.drawRectOutline(currentLayer, this.startCell, this.endCell, this.getCurrentColor());
            //this.drawSurfaceRectOutline(layerHolder, this.startCell, this.endCell, new Color(125,125,125));

            layerHolder.draw();
        }
    }

    endRectOutline(e, layerHolder, cell, options) {
        const currentLayer = layerHolder.getCurrentLayer();
        const surfaceLayer = layerHolder.getSurfaceLayer();

        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawRectOutline(currentLayer, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    //#endregion rect

    //#region update circle
    updateCircle(e, layerHolder, cell, options) {
        if (this.isDragging) {
            const currentLayer = layerHolder.getCurrentLayer();
            this.endCell = cell;
            layerHolder.clearSurface();
            this.drawSurfaceCircle(currentLayer, this.startCell, this.endCell, new Color(125, 125, 125));
            layerHolder.draw();
        }
    }
    
    endCircle(e, layerHolder, cell, options) {
        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawCircle(layerHolder, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    updateCircleOutline(e, layerHolder, cell, options) {
        if (this.isDragging) {
            this.endCell = cell;
            layerHolder.clearSurface();
            this.drawSurfaceCircleOutline(layerHolder, this.startCell, this.endCell, new Color(125, 125, 125));
            layerHolder.draw();
        }
    }
    
    endCircleOutline(e, layerHolder, cell, options) {
        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawCircleOutline(layerHolder, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }    

    updateLackCircle(e, layerHolder, cell, options) {
        if (this.isDragging) {
            this.endCell = cell;
            layerHolder.clearSurface();
            this.drawSurfaceLackCircle(layerHolder, this.startCell, this.endCell, new Color(125, 125, 125));
            layerHolder.draw();
        }
    }
    
    endLackCircle(e, layerHolder, cell, options) {
        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawLackCircle(layerHolder, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }    
    //#endregion circle

    //#region update ellipse
    updateEllipse(e, layerHolder, cell, options) {
        if (this.isDragging) {
            this.endCell = cell;
            layerHolder.clearSurface();
            this.drawSurfaceEllipse(layerHolder, this.startCell, this.endCell, new Color(125, 125, 125));
            layerHolder.draw();
        }
    }
    
    endEllipse(e, layerHolder, cell, options) {
        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawEllipse(layerHolder, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }

    updateEllipseOutline(e, layerHolder, cell, options) {
        if (this.isDragging) {
            this.endCell = cell;
            layerHolder.clearSurface();
            this.drawSurfaceEllipseOutline(layerHolder, this.startCell, this.endCell, new Color(125, 125, 125));
            layerHolder.draw();
        }
    }
    
    endEllipseOutline(e, layerHolder, cell, options) {
        this.endCell = cell;
        layerHolder.clearSurface();
        this.drawEllipseOutline(layerHolder, this.startCell, this.endCell, this.getCurrentColor());
        this.startCell = null;
        this.endCell = null;
    }    

    //#endregion update ellipse

    //#endregion update

    //#region rect
    drawRect(gridLayer, startCell, endCell, color, mode = 'fill') {

        if(!startCell){return;}
        //左上が(minCol, minRow)
        //右下が(maxCol, maxRow)となる。
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                if (mode === 'fill' || 
                    row === minRow || row === maxRow || 
                    col === minCol || col === maxCol) {
                    //矩形内全てを走査し
                    //fill, あるいは四辺の場合だけ塗る
                    gridLayer.setColorAtIndex(row, col, color);
                }
            }
        }
    }

    drawRectOutline(gridLayer, startCell, endCell, color) {
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
    
        // 上辺と下辺
        for (let col = minCol; col <= maxCol; col++) {
            gridLayer.setColorAtIndex(minRow, col, color); // 上辺
            gridLayer.setColorAtIndex(maxRow, col, color); // 下辺
        }
    
        // 左辺と右辺
        for (let row = minRow; row <= maxRow; row++) {
            gridLayer.setColorAtIndex(row, minCol, color); // 左辺
            gridLayer.setColorAtIndex(row, maxCol, color); // 右辺
        }
    }    

    drawSurfaceRect(gridLayer, startCell, endCell, color) {
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
    
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                gridLayer.setSurfaceAtIndex(row, col, color);
            }
        }
    }
    
    drawSurfaceRectOutline(gridLayer, startCell, endCell, color) {
        const minRow = Math.min(startCell.row, endCell.row);
        const maxRow = Math.max(startCell.row, endCell.row);
        const minCol = Math.min(startCell.col, endCell.col);
        const maxCol = Math.max(startCell.col, endCell.col);
    
        // 上辺と下辺
        for (let col = minCol; col <= maxCol; col++) {
            gridLayer.setSurfaceAtIndex(minRow, col, color); // 上辺
            gridLayer.setSurfaceAtIndex(maxRow, col, color); // 下辺
        }
    
        // 左辺と右辺
        for (let row = minRow; row <= maxRow; row++) {
            gridLayer.setSurfaceAtIndex(row, minCol, color); // 左辺
            gridLayer.setSurfaceAtIndex(row, maxCol, color); // 右辺
        }
    }
    //#endregion rect

    //#region Circle
    //上下切れる
    drawLackCircle(gridLayer, startCell, endCell, color) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            //-radiusから+radiusまでx++
            //それをy=0からradiusに至るまで
            for (let i = -x; i <= x; i++) {
                gridLayer.setColorAtIndex(startCell.row + y, startCell.col + i, color);
                gridLayer.setColorAtIndex(startCell.row - y, startCell.col + i, color);
            }
            for (let i = -y; i <= y; i++) {
                gridLayer.setColorAtIndex(startCell.row + i, startCell.col + x, color);
                gridLayer.setColorAtIndex(startCell.row + i, startCell.col - x, color);
            }

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }    

    //上下切れる
    drawSurfaceLackCircle(gridLayer, startCell, endCell, color) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));
    
        let x = radius;
        let y = 0;
        let err = 0;
    
        while (x >= y) {
            // 円の輪郭を描画
            //this._plotEllipsePoints(grid, startCell.col, startCell.row, x, y, color);
            
            if (this.mode === 'fill') {
                // 円の内部を塗りつぶす処理
                for (let i = -x; i <= x; i++) {
                    gridLayer.setSurfaceAtIndex(startCell.row + y, startCell.col + i, color);
                    gridLayer.setSurfaceAtIndex(startCell.row - y, startCell.col + i, color);
                }
                for (let i = -y; i <= y; i++) {
                    gridLayer.setSurfaceAtIndex(startCell.row + i, startCell.col + x, color);
                    gridLayer.setSurfaceAtIndex(startCell.row + i, startCell.col - x, color);
                }
            }
    
            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }    

    drawCircle(gridLayer, startCell, endCell, color) {
        this._drawCircle(gridLayer.setColorAtIndex.bind(gridLayer), startCell, endCell, color, true);
    }

    drawCircleOutline(gridLayer, startCell, endCell, color) {
        this._drawCircle(gridLayer.setColorAtIndex.bind(gridLayer), startCell, endCell, color, false);
    }

    drawSurfaceCircle(gridLayer, startCell, endCell, color) {
        this._drawCircle(gridLayer.setSurfaceAtIndex.bind(gridLayer), startCell, endCell, color, true);
    }

    drawSurfaceCircleOutline(gridLayer, startCell, endCell, color) {
        this._drawCircle(gridLayer.setSurfaceAtIndex.bind(gridLayer), startCell, endCell, color, false);
    }

    _drawCircle(plotter, startCell, endCell, color, fill = true) {
        const radius = Math.round(Math.sqrt(
            Math.pow(endCell.col - startCell.col, 2) +
            Math.pow(endCell.row - startCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        const plotAndFill = (x, y) => {
            this._plotCirclePoints(plotter, startCell.col, startCell.row, x, y, color);
            if (fill) {
                this._fillCirclePoints(plotter, startCell.col, startCell.row, x, y, color);
            }
        };

        while (x >= y) {
            plotAndFill(x, y);

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }

    _plotCirclePoints(plotter, x0, y0, x, y, color) {
        plotter(y0 + y, x0 + x, color);
        plotter(y0 + y, x0 - x, color);
        plotter(y0 - y, x0 + x, color);
        plotter(y0 - y, x0 - x, color);
        plotter(y0 + x, x0 + y, color);
        plotter(y0 + x, x0 - y, color);
        plotter(y0 - x, x0 + y, color);
        plotter(y0 - x, x0 - y, color);
    }

    _fillCirclePoints(plotter, x0, y0, x, y, color) {
        for (let i = x0 - x; i <= x0 + x; i++) {
            plotter(y0 + y, i, color);
            plotter(y0 - y, i, color);
        }
        if (x !== y) {
            for (let i = x0 - y; i <= x0 + y; i++) {
                plotter(y0 + x, i, color);
                plotter(y0 - x, i, color);
            }
        }
    }


    // drawCircle(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));

    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    //         if (this.mode === 'fill') {
    //             // 円の内部を塗りつぶす処理
    //             for (let i = startCell.col - x; i <= startCell.col + x; i++) {
    //                 grid.setColorAtIndex(startCell.row + y, i, color);
    //                 grid.setColorAtIndex(startCell.row - y, i, color);
    //             }            
    //             // この部分が修正のポイント
    //             if (x !== y) {
    //                 for (let i = startCell.col - y; i <= startCell.col + y; i++) {
    //                     grid.setColorAtIndex(startCell.row + x, i, color);
    //                     grid.setColorAtIndex(startCell.row - x, i, color);
    //                 }
    //             }
    //         }     

    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }    

    // drawCircleOutline(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));

    //     let x = radius;
    //     let y = 0;
    //     let err = 0;

    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }        

    // drawSurfaceCircle(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));
    
    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    
    //     while (x >= y) {
    //         // 円の輪郭を描画
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);

    //         // 円の内部を塗りつぶす処理
    //         for (let i = startCell.col - x; i <= startCell.col + x; i++) {
    //             grid.setSurfaceAtIndex(startCell.row + y, i, color);
    //             grid.setSurfaceAtIndex(startCell.row - y, i, color);
    //         }
        
    //         // この部分が修正のポイント
    //         if (x !== y) {
    //             for (let i = startCell.col - y; i <= startCell.col + y; i++) {
    //                 grid.setSurfaceAtIndex(startCell.row + x, i, color);
    //                 grid.setSurfaceAtIndex(startCell.row - x, i, color);
    //             }
    //         }     

    //         // if (this.mode === 'fill') {
    //         //     for (let y = -radius; y <= radius; y++) {
    //         //         for (let x = -radius; x <= radius; x++) {
    //         //             if (x * x + y * y <= radius * radius) {
    //         //                 grid.setSurfaceAtIndex(this.startCell.row + y, this.startCell.col + x, new Color(125,125,125));
    //         //             }
    //         //         }
    //         //     }
    //         // }            
    
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }    

    // drawSurfaceCircleOutline(grid, startCell, endCell, color) {
    //     const radius = Math.round(Math.sqrt(
    //         Math.pow(endCell.col - startCell.col, 2) +
    //         Math.pow(endCell.row - startCell.row, 2)
    //     ));
    
    //     let x = radius;
    //     let y = 0;
    //     let err = 0;
    
    //     while (x >= y) {
    //         // 円の輪郭を描画
    //         this._plotCirclePointsSurface(grid, startCell.col, startCell.row, x, y, color);
    
    //         y += 1;
    //         err += 1 + 2 * y;
    //         if (2 * (err - x) + 1 > 0) {
    //             x -= 1;
    //             err += 1 - 2 * x;
    //         }
    //     }
    // }

    // _plotCirclePoints(grid, x0, y0, x, y, color) {
    //     grid.setColorAtIndex(y0 + y, x0 + x, color);
    //     grid.setColorAtIndex(y0 + y, x0 - x, color);
    //     grid.setColorAtIndex(y0 - y, x0 + x, color);
    //     grid.setColorAtIndex(y0 - y, x0 - x, color);
    //     grid.setColorAtIndex(y0 + x, x0 + y, color);
    //     grid.setColorAtIndex(y0 + x, x0 - y, color);
    //     grid.setColorAtIndex(y0 - x, x0 + y, color);
    //     grid.setColorAtIndex(y0 - x, x0 - y, color);
    // }    

    // _plotCirclePointsSurface(grid, x0, y0, x, y, color) {
    //     grid.setSurfaceAtIndex(y0 + y, x0 + x, color);
    //     grid.setSurfaceAtIndex(y0 + y, x0 - x, color);
    //     grid.setSurfaceAtIndex(y0 - y, x0 + x, color);
    //     grid.setSurfaceAtIndex(y0 - y, x0 - x, color);
    //     grid.setSurfaceAtIndex(y0 + x, x0 + y, color);
    //     grid.setSurfaceAtIndex(y0 + x, x0 - y, color);
    //     grid.setSurfaceAtIndex(y0 - x, x0 + y, color);
    //     grid.setSurfaceAtIndex(y0 - x, x0 - y, color);
    // }   

    //#endregion Circle

    //#region Ellipse

    drawEllipse(gridLayer, startCell, endCell, color) {
        this._drawEllipse(gridLayer.setColorAtIndex.bind(gridLayer), startCell, endCell, color, true);
    }

    drawEllipseOutline(gridLayer, startCell, endCell, color) {
        this._drawEllipse(gridLayer.setColorAtIndex.bind(gridLayer), startCell, endCell, color, false);
    }

    drawSurfaceEllipse(gridLayer, startCell, endCell, color) {
        this._drawEllipse(gridLayer.setSurfaceAtIndex.bind(gridLayer), startCell, endCell, color, true);
    }

    drawSurfaceEllipseOutline(gridLayer, startCell, endCell, color) {
        this._drawEllipse(gridLayer.setSurfaceAtIndex.bind(gridLayer), startCell, endCell, color, false);
    }    

    _drawEllipse(plotter, startCell, endCell, color, fill = true) {
        const centerX = Math.round((startCell.col + endCell.col) / 2);
        const centerY = Math.round((startCell.row + endCell.row) / 2);
        const radiusX = Math.floor(Math.abs(endCell.col - startCell.col) / 2);
        const radiusY = Math.floor(Math.abs(endCell.row - startCell.row) / 2);
    
        let x = 0;
        let y = radiusY;
        let radiusXSquare = radiusX * radiusX;
        let radiusYSquare = radiusY * radiusY;
        let dx = 2 * radiusYSquare * x;
        let dy = 2 * radiusXSquare * y;
    
        // 初期の決定パラメータ（整数化）
        let d1 = Math.floor(radiusYSquare - (radiusXSquare * radiusY) + (0.25 * radiusXSquare));
    
        // 第一領域 (Region 1)
        while (dx < dy) {
            this._plotEllipsePoints(plotter, centerX, centerY, x, y, color);
            if(fill){
                this._fillEllipsePoints(plotter, centerX, centerY, x, y, color); // 塗りつぶし
            }
            if (d1 < 0) {
                x++;
                dx += 2 * radiusYSquare;
                d1 += dx + radiusYSquare;
            } else {
                x++;
                y--;
                dx += 2 * radiusYSquare;
                dy -= 2 * radiusXSquare;
                d1 += dx - dy + radiusYSquare;
            }
        }
    
        // 第二領域 (Region 2)
        let d2 = Math.floor((radiusYSquare * (x + 0.5) * (x + 0.5)) + (radiusXSquare * (y - 1) * (y - 1)) - (radiusXSquare * radiusYSquare));
    
        while (y >= 0) {
            this._plotEllipsePoints(plotter, centerX, centerY, x, y, color);
            if(fill){
                this._fillEllipsePoints(plotter, centerX, centerY, x, y, color); // 塗りつぶし
            }
            if (d2 > 0) {
                y--;
                dy -= 2 * radiusXSquare;
                d2 += radiusXSquare - dy;
            } else {
                y--;
                x++;
                dx += 2 * radiusYSquare;
                dy -= 2 * radiusXSquare;
                d2 += dx - dy + radiusXSquare;
            }
        }
    }
    
    _plotEllipsePoints(plotter, centerX, centerY, x, y, color) {
        plotter(centerY + y, centerX + x, color);
        plotter(centerY + y, centerX - x, color);
        plotter(centerY - y, centerX + x, color);
        plotter(centerY - y, centerX - x, color);
    }
    
    _fillEllipsePoints(plotter, centerX, centerY, x, y, color) {
        for (let i = centerX - x; i <= centerX + x; i++) {
            plotter(centerY + y, i, color);
            plotter(centerY - y, i, color);
        }
    }

    // drawEllipse(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePoints(grid, centerX, centerY, x, y, color);
    
    //         // 楕円の内部を塗りつぶす処理
    //         if (this.mode === 'fill') {
    //             for (let i = centerX - x; i <= centerX + x; i++) {
    //                 grid.setColorAtIndex(centerY + y, i, color);
    //                 grid.setColorAtIndex(centerY - y, i, color);
    //             }
    //             if (x !== y) {
    //                 for (let i = centerX - y; i <= centerX + y; i++) {
    //                     grid.setColorAtIndex(centerY + x, i, color);
    //                     grid.setColorAtIndex(centerY - x, i, color);
    //                 }
    //             }
    //         }
    
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawEllipseOutline(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePoints(grid, centerX, centerY, x, y, color);
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawSurfaceEllipse(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
    
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, centerX, centerY, x, y, color);
    
    //         // 楕円の内部を塗りつぶす処理
    //         if (this.mode === 'fill') {
    //             for (let i = centerX - x; i <= centerX + x; i++) {
    //                 grid.setSurfaceAtIndex(centerY + y, i, color);
    //                 grid.setSurfaceAtIndex(centerY - y, i, color);
    //             }
    //             if (x !== y) {
    //                 for (let i = centerX - y; i <= centerX + y; i++) {
    //                     grid.setSurfaceAtIndex(centerY + x, i, color);
    //                     grid.setSurfaceAtIndex(centerY - x, i, color);
    //                 }
    //             }
    //         }
    
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }
    
    // drawSurfaceEllipseOutline(grid, startCell, endCell, color) {
    //     const radiusX = Math.abs(endCell.col - startCell.col);
    //     const radiusY = Math.abs(endCell.row - startCell.row);
    //     const centerX = startCell.col;
    //     const centerY = startCell.row;
    
    //     let x = radiusX;
    //     let y = 0;
    //     let dx = 1 - 2 * radiusX;
    //     let dy = 1;
    //     let err = dx + dy;
        
    //     while (x >= y) {
    //         this._plotCirclePointsSurface(grid, centerX, centerY, x, y, color);
    //         y++;
    //         err += dy;
    //         dy += 2;
    //         if (2 * err + dx > 0) {
    //             x--;
    //             dx += 2;
    //             err += dx;
    //         }
    //     }
    // }    
    
    //#endregion Ellipse

}

// DRectPen tool
export class DragRectPen extends DragGeoTool {
    constructor() {
        super('dragRectPen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateRect');                
        this.setActionMethod('LeftUp', 'endRect');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

// DragRectOutlinePen tool
export class DragRectOutlinePen extends DragGeoTool {
    constructor() {
        super('dragRectOutlinePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateRectOutline');                
        this.setActionMethod('LeftUp', 'endRectOutline');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

// DragCirclePen tool
export class DragCirclePen extends DragGeoTool {
    constructor() {
        super('dragCirclePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateCircle');                
        this.setActionMethod('LeftUp', 'endCircle');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

// DragCircleOutlinePen tool
export class DragCircleOutlinePen extends DragGeoTool {
    constructor() {
        super('dragCircleOutlinePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateCircleOutline');                
        this.setActionMethod('LeftUp', 'endCircleOutline');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}


// DCirclePen tool
export class DragEllipsePen extends DragGeoTool {
    constructor() {
        super('dragEllipsePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateEllipse');                
        this.setActionMethod('LeftUp', 'endEllipse');
        this.setActionMethod('RightClick', 'pickColor'); 
    }             
}

// DragEllipseOutlinePen tool
export class DragEllipseOutlinePen extends DragGeoTool {
    constructor() {
        super('dragEllipseOutlinePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateEllipseOutline');                
        this.setActionMethod('LeftUp', 'endEllipseOutline');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

// DragLackCirclePen tool
export class DragLackCirclePen extends DragGeoTool {
    constructor() {
        super('dragLackCirclePen');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'RightClick'];    
    }

    init(){
        this.setActionMethod('LeftDown', 'startDrag');    
        this.setActionMethod('LeftDrag', 'updateLackCircle');                
        this.setActionMethod('LeftUp', 'endLackCircle');
        this.setActionMethod('RightClick', 'pickColor'); 
    }           
}

//#endregion Drag Geometory
