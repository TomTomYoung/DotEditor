//#region 選択ツール


class BaseSelectionTool extends BaseTool{
    constructor(name){
        super(name);

        this.isSelecting = false;
        this.startCell = null;
        this.endCell = null;

        //functions[]への登録
        this.addFunction('addCell', this.addCell.bind(this), 'add cell to selection area');
        this.addFunction('subCell', this.subCell.bind(this), 'sub cell from selection area');
        this.addFunction('toggleCell', this.toggleCell.bind(this), 'toggle cell against selection area');        

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection area');        
        this.addFunction('endSelection', this.endSelection.bind(this), 'end selection area');        
        this.addFunction('updateRectangleSelection', this.updateRectangleSelection.bind(this), 'update rect selection area');                
        this.addFunction('updateFillSelection', this.updateFillSelection.bind(this), 'update fill selection area');                
    }

    addCell(e, layerHolder, cellCoordinate){    
        const selectionManager = SelectionManager.getInstance();
        selectionManager.addCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);        
    }

    subCell(e, layerHolder, cellCoordinate){     
        const selectionManager = SelectionManager.getInstance();
        selectionManager.subCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    toggleCell(e, layerHolder, cellCoordinate){  
        const selectionManager = SelectionManager.getInstance();
        selectionManager.toggleCell(layerHolder, cellCoordinate.row, cellCoordinate.col);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    startSelection(e, layerHolder, cellCoordinate) {
        const row = cellCoordinate.row;
        const col = cellCoordinate.col;
        this.isSelecting = true;
        this.startCell = { row, col };
        this.endCell = { row, col };

        const selectionManager = SelectionManager.getInstance();
        selectionManager.addCell(layerHolder, row, col);
        
        //const selection = selectionManager.getSelection(layerHolder);
                
        // if (this.selectionMode === 'individual') {
        //     this.toggleCell(grid, row, col);
        //     this.drawSelectionOverlay(grid);
        // } else {
        //     this.updateSelectionArea(grid);
        // }
        selectionManager.drawSelectionOverlay(layerHolder);        
    }     

    endSelection(e, layerHolder, cellCoordinate) {
        this.isSelecting = false;
        const selectionManager = SelectionManager.getInstance();
        //selectionManager.updateSelectionArea(layerHolder);
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    updateRectangleSelection(e, layerHolder, cellCoordinate) {
   
        //console.log('updateRectangleSelection');
        
        // const row = cellCoordinate.row;
        // const col = cellCoordinate.col;        
        // this.endCell = { row, col };
        this.endCell = cellCoordinate;

        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                selection.add(`${row},${col}`);
            }
        }
        selectionManager.drawSelectionOverlay(layerHolder);
    }

    updateFillSelection(e, layerHolder, cellCoordinate) {
        const row = cellCoordinate.row;
        const col = cellCoordinate.col;     
        const selectionManager = SelectionManager.getInstance();
        const selection = selectionManager.getSelection(layerHolder);
        selection.clear();
        const targetColor = layerHolder.getColorAtIndex(row, col);
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= layerHolder.rowCount || c < 0 || c >= layerHolder.colCount) continue;
            if (selection.has(`${r},${c}`)) continue;
            if (!layerHolder.colorEquals(layerHolder.getColorAtIndex(r, c), targetColor)) continue;

            selection.add(`${r},${c}`);
            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }
    }


}

class PointSelectionTool extends BaseSelectionTool {
    constructor() {
        super('pointSelection');        
        this.actionTypes = ['LeftClick', 'RightClick'];                  
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする
        this.setActionMethod('LeftClick', 'addCell');
        this.setActionMethod('RightClick', 'subCell');
    }
}


// 矩形選択ツール

class RectangleSelectionTool extends BaseSelectionTool {
    constructor() {
        super('rectangleSelection');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        // this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');
        // this.addFunction('updateSelection', this.updateSelection.bind(this), 'update selection');
        // this.addFunction('endSelection', this.endSelection.bind(this), 'end selection');        
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
        this.setActionMethod('LeftDrag', 'updateRectangleSelection');
        this.setActionMethod('LeftUp', 'endSelection');
    }   

    // startSelection(e, layerBoard, cell) {
    //     SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    // }

    // updateSelection(e, layerBoard, cell) {
    //     SelectionManager.getInstance().updateSelection(layerBoard, cell.row, cell.col);
    // }

    // endSelection(e, layerBoard, cell) {
    //     SelectionManager.getInstance().endSelection(layerBoard);
    // }
}

// 個別セル選択ツール
class IndividualSelectionTool extends BaseSelectionTool {
    constructor() {
        super('individualSelection');
        this.actionTypes = ['LeftDown'];

        //this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');      
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'toggleSelection');
    }   

    // startSelection(e, layerBoard, cell) {
    //     SelectionManager.getInstance().setSelectionMode('individual');
    //     SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    // }
}

// 投げ縄選択ツール
class LassoSelectionTool extends BaseSelectionTool {
    constructor() {
        super('lassoSelection');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'toggleSelection');
        this.setActionMethod('LeftDrag', 'toggleSelection');
        //this.setActionMethod('LeftDown', 'toggleSelection');
    }       

    // handleMouseDown(e, layerBoard, cell) {
    //     SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    // }

    // handleMouseMove(e, layerBoard, cell) {
    //     SelectionManager.getInstance().updateSelection(layerBoard, cell.row, cell.col);
    // }

    // handleMouseUp(e, layerBoard, cell) {
    //     SelectionManager.getInstance().endSelection(layerBoard);
    // }
}

// 塗りつぶし選択ツール
class FillSelectionTool extends BaseSelectionTool {
    constructor() {
        super('fillSelection');
    }

    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'updateFillSelection');
    }       

    // handleMouseDown(e, layerBoard, cell) {
    //     SelectionManager.getInstance().startSelection(layerBoard,cell.row, cell.col);
    //     SelectionManager.getInstance().endSelection(layerBoard);
    // }
}

//#endregion 選択ツール
