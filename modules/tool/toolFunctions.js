// modules/tool/toolFunctions.js

// class ToolFunction {
//     constructor(name, func, description = '') {
//         this.name = name;
//         this.func = func;
//         this.description = description;
//     }

//     execute(e, grid, cellCoordinate) {
//         return this.func(e, grid, cellCoordinate);
//     }
// }


export class ToolFunction {
    constructor(name, func, description = '') {
        this.name = name;
        this.func = func;
        this.description = description;
    }

    execute(e, target, coordinate) {
        return this.func(e, target, coordinate);
    }
}


export class ToolFunctions {


    static lastX = 0;
    static lastY = 0;
    static zoomFactor = 1.2;
    static panDistance = 20;
    static startAngle = 0;
    static rotationSensitivity = 0.01;//コロコロ基準
    static rotationSnapAngle = Math.PI / 12;//15度固定
    

    // static pickColor(e, grid, cellCoordinate) {

    //     const toolManager = new ToolManager();
    //     const tool = toolManager.currentTool;
    //     const color = grid.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);        

    //     // console.log("pickColor");
    //     // //console.log("tool:"+tool);
    //     // console.log(tool);
    //     // console.log(tool.currentColor);
    //     // console.log(color);
        
    //     if(tool){
    //         tool.currentColor = color;
    //         toolManager.updateCurrentToolDisplay();
    //     }
    // }   

    static startPan(e, grid, cell) {
        ToolFunctions.lastX = e.clientX;
        ToolFunctions.lastY = e.clientY;
    }

    static pan(e, grid, cell) {
        //const viewManager = ViewManager.getInstance(grid);
        const viewManager = grid.viewManager;
        const dx = e.clientX - ToolFunctions.lastX;
        const dy = e.clientY - ToolFunctions.lastY;
        viewManager.pan(grid, -dx / viewManager.viewport.scale, -dy / viewManager.viewport.scale);
        viewManager.updateViewportInfo();
        ToolFunctions.lastX = e.clientX;
        ToolFunctions.lastY = e.clientY;
    }

    static endPan(e, grid, cell) {
        // パン操作終了時の処理（必要であれば）
    }

    static zoomIn(e, grid, cell) {
        //const viewManager = ViewManager.getInstance(grid);
        const viewManager = grid.viewManager;
        const rect = grid.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(grid, ToolFunctions.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo();
    }

    static zoomOut(e, grid, cell) {
        //const viewManager = ViewManager.getInstance(grid);
        const viewManager = grid.viewManager;
        const rect = grid.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(grid, 1 / ToolFunctions.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo();
    }

    static startRotate(e, grid, cell) {
        const rect = grid.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        ToolFunctions.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    }

    static rotate(e, grid, cell) {
        //const viewManager = ViewManager.getInstance(grid);
        const viewManager = grid.viewManager;
        const rect = grid.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const rotationAngle = currentAngle - ToolFunctions.startAngle;
        
        viewManager.rotate(grid, rotationAngle);
        viewManager.updateViewportInfo();
        
        ToolFunctions.startAngle = currentAngle;
    }

    static endRotate(e, grid, cell) {
        // 回転操作終了時の処理（必要であれば）
    }

    static wheelUpRotate(e, grid, cell) {
        e.preventDefault(); // デフォルトのスクロール動作を防止
        //const viewManager = ViewManager.getInstance(grid);        
        const viewManager = grid.viewManager;
        let rotationAngle = e.deltaY * ToolFunctions.rotationSensitivity;        
        // Shiftキーが押されている場合、スナップを適用
        if (e.shiftKey) {
            rotationAngle = Math.round(rotationAngle / ToolFunctions.rotationSnapAngle) * ToolFunctions.rotationSnapAngle;
        }        
        viewManager.rotate(grid, rotationAngle);
        viewManager.updateViewportInfo();
    }  
    static wheelDownRotate(e, grid, cell) {        
        e.preventDefault(); // デフォルトのスクロール動作を防止
        //const viewManager = ViewManager.getInstance(grid);        
        const viewManager = grid.viewManager;
        let rotationAngle = e.deltaY * ToolFunctions.rotationSensitivity;        
        // Shiftキーが押されている場合、スナップを適用
        if (e.shiftKey) {
            rotationAngle = Math.round(rotationAngle / ToolFunctions.rotationSnapAngle) * ToolFunctions.rotationSnapAngle;
        }        
        viewManager.rotate(grid, -rotationAngle);
        viewManager.updateViewportInfo();
    }     
    
    
}//ToolFunctions
