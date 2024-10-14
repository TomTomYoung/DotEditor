// modules/tool/toolFunctions.js

import { ViewManager } from '../manager/viewManager.js';
import { BoardManager } from '../board/layerBoard/boardManager.js';


// export class ToolFunction {
//     constructor(name, func, description = '') {
//         this.name = name;
//         this.func = func;
//         this.description = description;
//     }

//     execute(e, target, coordinate) {
//         return this.func(e, target, coordinate);
//     }
// }

export class ToolFunction {
    constructor(name, func, description = '') {
        this.name = name;
        this.func = func;
        this.description = description;
    }

    execute(e, target, coordinate, functionOptions) {
        //toolOptionsはツール固有だからtoolから見ればいつでも取得できる
        //functionOptionsは操作に紐付いてるからinputManagerおよびeventDispatcherから
        //発行してもらう
        return this.func(e, target, coordinate, functionOptions);
    }
}


export class ViewFunctions {


    // static lastX = 0;
    // static lastY = 0;
    // static zoomFactor = 1.2;
    // static panDistance = 20;
    // static startAngle = 0;
    // static rotationSensitivity = 0.01;//コロコロ基準
    // static rotationSnapAngle = Math.PI / 12;//15度固定


    static startPan(e, board, coordinate, functionOptions) {
        ViewManager.lastX = e.clientX;
        ViewManager.lastY = e.clientY;
    }

    //tool用：マウス座標取るのでDOMボタンで操作するハンドラとは中身が異なる。
    static pan(e, board, coordinate, functionOptions) {
        const viewManager = ViewManager.getInstance();      
        const dx = e.clientX - ViewManager.lastX;
        const dy = e.clientY - ViewManager.lastY;
        viewManager.pan(board, -dx / viewManager.getViewport(board).scale, -dy / viewManager.getViewport(board).scale);
        viewManager.updateViewportInfo(board);
        ViewManager.lastX = e.clientX;
        ViewManager.lastY = e.clientY;
    }

    static endPan(e, board, coordinate, functionOptions) {
        // パン操作終了時の処理（必要であれば）
    }

    //tool用：マウス座標取るのでDOMボタンで操作するハンドラとは中身が異なる。
    static zoomIn(e, board, coordinate, functionOptions) {
        // const boardManager = BoardManager.getInstance();        
        // const board = boardManager.getCurrentBoard();          
        
        const viewManager = ViewManager.getInstance();      

        const rect = board.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(board, ViewManager.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo(board);
    }

    //tool用：マウス座標取るのでDOMボタンで操作するハンドラとは中身が異なる。
    static zoomOut(e, board, coordinate, functionOptions) {
        // const boardManager = BoardManager.getInstance();        
        // const board = boardManager.getCurrentBoard();    
        
        const viewManager = ViewManager.getInstance();      

        const rect = board.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(board, 1 / ViewManager.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo(board);
    }

    static startRotate(e, board, coordinate, functionOptions) {
        const rect = board.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        ViewManager.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    }

    //tool用：マウス座標取るのでDOMボタンで操作するハンドラとは中身が異なる。
    static rotate(e, board, coordinate, functionOptions) {
        // const boardManager = BoardManager.getInstance();           
        // const board = boardManager.getCurrentBoard();    

        const viewManager = ViewManager.getInstance();   

        const rect = board.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const rotationAngle = currentAngle - ViewManager.startAngle;
        
        viewManager.rotate(board, rotationAngle);
        viewManager.updateViewportInfo(board);
        
        ViewManager.startAngle = currentAngle;
    }

    static endRotate(e, board, coordinate, functionOptions) {
        // 回転操作終了時の処理（必要であれば）
    }

    static wheelUpRotate(e, board, coordinate, functionOptions) {
        e.preventDefault(); // デフォルトのスクロール動作を防止
        e.stopPropagation();  // イベントの伝播を止める
        
        // const boardManager = BoardManager.getInstance();        
        // const board = boardManager.getCurrentBoard();           
        
        const viewManager = ViewManager.getInstance();      

        let rotationAngle = e.deltaY * ViewManager.rotationSensitivity;        
        // Shiftキーが押されている場合、スナップを適用
        if (e.shiftKey) {
            rotationAngle = Math.round(rotationAngle / ViewManager.rotationSnapAngle) * ViewManager.rotationSnapAngle;
        }        
        viewManager.rotate(board, rotationAngle);
        viewManager.updateViewportInfo(board);
    }  
    static wheelDownRotate(e, board, coordinate, functionOptions) {        
        e.preventDefault(); // デフォルトのスクロール動作を防止
        e.stopPropagation();  // イベントの伝播を止める

        // const boardManager = BoardManager.getInstance();         
        // const board = boardManager.getCurrentBoard();           
        
        const viewManager = ViewManager.getInstance();     

        let rotationAngle = e.deltaY * ViewManager.rotationSensitivity;        
        // Shiftキーが押されている場合、スナップを適用
        if (e.shiftKey) {
            rotationAngle = Math.round(rotationAngle / ViewManager.rotationSnapAngle) * ViewManager.rotationSnapAngle;
        }        
        viewManager.rotate(board, -rotationAngle);
        viewManager.updateViewportInfo(board);
    }     
    
    
}//ToolFunctions
