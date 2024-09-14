// GridMixin.js


// 後世のために保存しなさい。
//#region Baseがwidth, heightを持っているという単純なケース
// export const SimpleGridMixin = Base => class extends Base {
//     constructor(name, width, height, rowCount, colCount) {
//         // Baseクラスのコンストラクタを呼び出し、widthとheightを渡す
//         super(name, width, height);

//         this._rowCount = rowCount;
//         this._colCount = colCount;
//         this.isSquareCell = true;

//         // セルのサイズを計算
//         this._cellWidth = this.width / colCount;
//         this._cellHeight = this.height / rowCount;
//     }

//     //#region get / set

//     get rowCount() { return this._rowCount; }
//     get colCount() { return this._colCount; }

//     // 常にsuperからwidthを取得
//     get width() {
//         return super.width;
//     }

//     // 常にsuperからheightを取得
//     get height() {
//         return super.height;
//     }

//     get cellWidth() { return this.isSquareCell ? this.lowerEdge : this._cellWidth; }
//     get cellHeight() { return this.isSquareCell ? this.lowerEdge : this._cellHeight; }

//     get lowerEdge() {
//         const cw = this.width / this.colCount;
//         const ch = this.height / this.rowCount;
//         return Math.min(cw, ch);
//     }

//     //#endregion get / set
// }
//#endregion

// Baseがwidth, heightを持っている場合と持っていない場合に対応するケース
export const GridMixin = Base => class extends Base {
    constructor(name, width, height, rowCount, colCount) {
        super(name, width, height);

        // プロトタイプチェーンを使ってwidth, heightが存在するかをチェック
        if (!Object.getPrototypeOf(this).hasOwnProperty('width')) {
            this._width = width; // Baseクラスがwidthを持っていない場合
        }
        if (!Object.getPrototypeOf(this).hasOwnProperty('height')) {
            this._height = height; // Baseクラスがheightを持っていない場合
        }

        this._rowCount = rowCount;
        this._colCount = colCount;
        this.isSquareCell = true;

        // セルのサイズを計算
        this._cellWidth = this.width / colCount;
        this._cellHeight = this.height / rowCount;
    }

    //#region get / set

    get rowCount() { return this._rowCount; }
    get colCount() { return this._colCount; }

    get width() {
        // プロトタイプチェーンをたどって、'width'が存在するかチェック
        return Object.getPrototypeOf(this).hasOwnProperty('width') ? super.width : this._width;
    }
    
    get height() {
        return Object.getPrototypeOf(this).hasOwnProperty('height') ? super.height : this._height;
    }

    get cellWidth() { return this.isSquareCell ? this.lowerEdge : this._cellWidth; }
    get cellHeight() { return this.isSquareCell ? this.lowerEdge : this._cellHeight; }

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    //#endregion get / set
}
