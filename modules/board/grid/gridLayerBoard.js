import { CanvasLayerBoard } from '../layerBoard/layerBoard.js';

import { Color, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../../color.js';

export class GridLayerBoard extends CanvasLayerBoard{
    constructor(canvasWidth, canvasHeight, rowCount, colCount, id) {
        super(canvasWidth, canvasHeight, id);

        this.id = 'grid_' + this.id;
        this.boardType = 'grid';
        this.isGrid = true;

        this._rowCount = rowCount;
        this._colCount = colCount;
        this._cellWidth = canvasWidth / this.colCount;
        this._cellHeight = canvasHeight / this.rowCount;

        this.onGridLine = true;
        //this.gridLineColor = '#000000';
        this.gridLineColor = new Color(0,0,0);
                
        this.gridLineWidth = 1;
        this.isSquareCell = true;
    }

    //これはBoardごとに必要に応じて作成する必要がある
    makeDefaultLayerArgs(){
        return {
            name: "Layer Name",  // オプション、指定しない場合はデフォルト名が使用される
            parentId: "parent_layer_id",  // オプション、親レイヤーグループのID
            index: 0,  // オプション、レイヤーを挿入する位置
            rowCount: this.rowCount,
            colCount: this.colCount            
        };
    }    

    //eventDispatcherが振り分けてくる
    //tool, board, layerなどがハンドラをもつ。
    handleBoardAction(action, e, coordinate) {

        //console.log('handleBoardAction');

        const currentLayer = this.getCurrentLayer();
        if(currentLayer&&currentLayer.handleLayerAction){
            currentLayer.handleLayerAction(action, e, coordinate);
        }
    }


    //#region get/set

    get rowCount(){
        return this._rowCount;
    }

    get colCount(){
        return this._colCount;
    }

    set rowCount(value){
        this._rowCount = value;
    }

    set colCount(value){
        this._colCount = value;
    }    

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    get cellWidth() {
        return this.isSquareCell ? this.lowerEdge : this._cellWidth;
    }

    get cellHeight() {
        return this.isSquareCell ? this.lowerEdge : this._cellHeight;
    }

    get gridWidth() { return this.cellWidth * this.colCount; }

    get gridHeight() { return this.cellHeight * this.rowCount; }

    //#endregion get/set

    //Surface系はdrawしない
    clearSurface(){
        if(this.surfaceLayer){
            this.surfaceLayer.clear();        
        }
    }


    //#region Grid線の描画

    //CanvasLayerDrawのdraw中で実行される
    surfaceDraw(){
        // Surface layer drawing
        if(this.surfaceLayer){
            this.surfaceLayer.draw(this.ctx, this);
        }
        // Grid
        if (this.onGridLine) {
            this.drawGridLines();
        }
    }    

    drawGridLine(sx, sy, ex, ey) {
        this.ctx.strokeStyle = colorToFillStyle(this.gridLineColor);
        this.ctx.lineWidth = this.gridLineWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy);
        this.ctx.lineTo(ex, ey);
        this.ctx.stroke();
    }

    drawGridLines() {
        const we = this.colCount * this.cellWidth;
        const he = this.rowCount * this.cellHeight;

        for (let row = 0; row <= this.rowCount; row++) {
            this.drawGridLine(0, row * this.cellHeight, we, row * this.cellHeight);
        }
        for (let col = 0; col <= this.colCount; col++) {
            this.drawGridLine(col * this.cellWidth, 0, col * this.cellWidth, he);
        }
    }

    //#endregion Grid線の描画

    updateDOM(){
        super.updateDOM();
        this.updateGridSizeInputs();
    }

    updateGridSizeInputs() {
        document.getElementById('rowInput').value = this.rowCount;
        document.getElementById('colInput').value = this.colCount;
        document.getElementById('gridWidth').value = this.width.toFixed(0);
        document.getElementById('gridHeight').value = this.height.toFixed(0);
        document.getElementById('cellWidth').value = (this.width / this.colCount).toFixed(2);
        document.getElementById('cellHeight').value = (this.height / this.rowCount).toFixed(2);
    }    

}