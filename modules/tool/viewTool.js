// modules/tool/viewTool.js

import { GUITool } from './tool.js';
import { ViewFunctions } from './toolFunctions.js';


//#region View

// class MagnifierTool extends BaseTool {
//     constructor() {
//         super('magnifier');
//         this.isZoomingIn = true;
//         this.zoomFactor = 1.2;
//     }

//     handleMouseDown(e, grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         const rect = grid.canvas.getBoundingClientRect();

//         // マウスの位置をキャンバス上の座標に変換
//         const canvasX = e.clientX - rect.left;
//         const canvasY = e.clientY - rect.top;

//         // キャンバス座標をグリッド座標に変換
//         const gridX = canvasX / viewManager.viewport.scale + viewManager.viewport.x;
//         const gridY = canvasY / viewManager.viewport.scale + viewManager.viewport.y;

//         const factor = this.isZoomingIn ? this.zoomFactor : 1 / this.zoomFactor;
//         viewManager.zoom(factor, gridX, gridY);
//         viewManager.updateViewportInfo();

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseMove(e, grid, cell) {
//         // マウスの移動中は特に何もしない
//     }

//     handleMouseUp(e, grid, cell) {
//         // マウスを離した時も特に何もしない
//     }

//     toggleZoomMode() {
//         this.isZoomingIn = !this.isZoomingIn;
//     }

//     setZoomFactor(factor) {
//         if (factor > 1) {
//             this.zoomFactor = factor;
//         }
//     }
// }


// export class GUITool extends BaseTool{
//     constructor(name){
//         super(name);
//     }   
// }

export class ZoomTool extends GUITool {
    constructor() {
        super('zoom');
        this.zoomFactor = 1.1;
        this.actionTypes = ['LeftClick','RightClick','WheelScrollUp','WheelScrollDown'];
        // this.addFunction('zoomIn', ToolFunctions.zoomIn.bind(this), 'Zoom in');
        // this.addFunction('zoomOut', ToolFunctions.zoomOut.bind(this), 'Zoom out');
    }

    init() {
        this.initFunctions();
    }

    initFunctions(){

        //1.ToolManagerにGlobalFunctionとして関数を登録する
        //2.actionTypes ツールに可能なアクション・操作を設定する
        //3.アクションと関数を接続する
        this.setActionMethod('LeftClick', 'zoomIn');
        this.setActionMethod('RightClick', 'zoomOut');
        this.setActionMethod('WheelScrollUp', 'zoomIn');
        this.setActionMethod('WheelScrollDown', 'zoomOut');        
    }

    // zoomIn(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    // zoomOut(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(1 / this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    setZoomFactor(factor) {
        if (factor > 1) {
            ViewManager.zoomFactor = factor;
        }
    }    

    initZoomFactor(){
        ViewManager.zoomFactor = 1.1;
    }
}

export class PanTool extends GUITool {
    constructor() {
        super('pan');
        this.actionTypes = ['LeftDown','LeftDrag','LeftUp','WheelDragStart', 'WheelDrag', 'WheelDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDown', 'startPan');
        this.setActionMethod('LeftDrag', 'pan');
        this.setActionMethod('LeftUp', 'endPan');
        this.setActionMethod('WheelDragStart', 'startPan');
        this.setActionMethod('WheelDrag', 'pan');
        this.setActionMethod('WheelDragEnd', 'endPan');
    }
}

export class RotationTool extends GUITool {
    constructor() {
        super('rotation');
        this.actionTypes = ['WheelScrollUp', 'LeftDragStart', 'LeftDrag', 'LeftDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDragStart', 'startRotate');
        this.setActionMethod('LeftDrag', 'rotate');
        this.setActionMethod('LeftDragEnd', 'endRotate');
        this.setActionMethod('WheelScrollUp', 'wheelUpRotate')
        this.setActionMethod('WheelScrollDown', 'wheelDownRotate')
    }
}


// class PanTool extends BaseTool {
//     constructor() {
//         super('pan');
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }

//     handleMouseDown(e, grid, cell) {
//         this.isPanning = true;
//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;
//     }

//     handleMouseMove(e, grid, cell) {
//         if (!this.isPanning) return;

//         const viewManager = ViewManager.getInstance(grid);
//         const dx = e.clientX - this.lastClientX;
//         const dy = e.clientY - this.lastClientY;

//         // ViewManager のスケールを考慮してパン量を調整
//         const scaledDx = dx / viewManager.viewport.scale;
//         const scaledDy = dy / viewManager.viewport.scale;

//         viewManager.pan(-scaledDx, -scaledDy);
//         viewManager.updateViewportInfo();

//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseUp(e, grid, cell) {
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }
// }

// class RotationTool extends BaseTool {
//     constructor() {
//         super('rotation');
//         this.startAngle = 0;
//     }

//     handleMouseDown(e, grid, cell) {
//         const rect = grid.canvas.getBoundingClientRect();
//         const centerX = rect.left + rect.width / 2;
//         const centerY = rect.top + rect.height / 2;
//         this.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//     }

//     handleMouseMove(e, grid, cell) {
//         if (grid.isDrawing) {
//             const rect = grid.canvas.getBoundingClientRect();
//             const centerX = rect.left + rect.width / 2;
//             const centerY = rect.top + rect.height / 2;
//             const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//             const rotationAngle = currentAngle - this.startAngle;
            
//             viewManager.rotate(rotationAngle);
//             viewManager.updateViewportInfo();
            
//             this.startAngle = currentAngle;
//         }
//     }

//     handleMouseUp(e, grid, cell) {
//         grid.isDrawing = false;
//     }
// }

//#endregion View
