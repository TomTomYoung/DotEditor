


// GridMixin.js
export const GridMixin = Base => class extends Base {
    constructor(name, width, height, rowCount, colCount) {
        super(name);

        // グリッドのプロパティ
        this._rowCount = rowCount;
        this._colCount = colCount;
        this._width = width;
        this._height = height;
        this.isSquareCell = true;

        this._cellWidth = width / colCount;  // 初期値
        this._cellHeight = height / rowCount; // 初期値        
    }

    //#region get / set

    get rowCount(){ return this._rowCount; }
    get colCount(){ return this._colCount; }
    get width(){ return this._width; }
    get height(){ return this._height; }

    get cellWidth() { return this.isSquareCell ? this.lowerEdge : this._cellWidth; }
    get cellHeight() { return this.isSquareCell ? this.lowerEdge : this._cellHeight; }

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    //#endregion get / set

    // isValidIndex(row, col) {
    //     return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    // }
}
