//#region 選択ツール


class BaseSelectionTool extends BaseTool{
    constructor(name){
        super(name);
        //functions[]への登録
        this.addFunction('addCell', this.addCell.bind(this), 'add cell to selection area');
        this.addFunction('subCell', this.subCell.bind(this), 'sub cell from selection area');
        this.addFunction('toggleCell', this.toggleCell.bind(this), 'toggle cell against selection area');        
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

class RectangleSelectionTool extends BaseTool {
    constructor() {
        super('rectangleSelection');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');
        this.addFunction('updateSelection', this.updateSelection.bind(this), 'update selection');
        this.addFunction('endSelection', this.endSelection.bind(this), 'end selection');        
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
        this.setActionMethod('LeftDrag', 'updateSelection');
        this.setActionMethod('LeftUp', 'endSelection');
    }   

    startSelection(e, layerBoard, cell) {
        SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    }

    updateSelection(e, layerBoard, cell) {
        SelectionManager.getInstance().updateSelection(layerBoard, cell.row, cell.col);
    }

    endSelection(e, layerBoard, cell) {
        SelectionManager.getInstance().endSelection(layerBoard);
    }
}

// 個別セル選択ツール
class IndividualSelectionTool extends BaseTool {
    constructor() {
        super('individualSelection');
        this.actionTypes = ['LeftDown'];

        this.addFunction('startSelection', this.startSelection.bind(this), 'start selection');      
    }

    //Tool交換時setCurrentTool時に動く
    init(){
        //操作と関数の接続
        //コンストラクタでやるとnew ToolManagerでループする           
        this.setActionMethod('LeftDown', 'startSelection');
    }   

    startSelection(e, layerBoard, cell) {
        SelectionManager.getInstance().setSelectionMode('individual');
        SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    }
}

// 投げ縄選択ツール
class LassoSelectionTool extends BaseTool {
    constructor() {
        super('lassoSelection');
    }

    handleMouseDown(e, layerBoard, cell) {
        SelectionManager.getInstance().startSelection(layerBoard, cell.row, cell.col);
    }

    handleMouseMove(e, layerBoard, cell) {
        SelectionManager.getInstance().updateSelection(layerBoard, cell.row, cell.col);
    }

    handleMouseUp(e, layerBoard, cell) {
        SelectionManager.getInstance().endSelection(layerBoard);
    }
}

// 塗りつぶし選択ツール
class FillSelectionTool extends BaseColorTool {
    constructor() {
        super('fillSelection');
    }

    handleMouseDown(e, layerBoard, cell) {
        SelectionManager.getInstance().startSelection(layerBoard,cell.row, cell.col);
        SelectionManager.getInstance().endSelection(layerBoard);
    }
}

//#endregion 選択ツール
