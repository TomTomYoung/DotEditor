// modules/manager/eventDispatcher.js

import { ToolManager } from '../tool/toolManager.js';
import { BoardManager } from '../board/layerBoard/boardManager.js';
import { ViewManager } from './viewManager.js';
import { InputManager } from './inputManager.js';

export class EventDispatcher {
    constructor() {
        this.toolManager = ToolManager.getInstance();
        this.boardManager = BoardManager.getInstance();
        this.viewManager = ViewManager.getInstance();
    }

    dispatch(action, e, coordinate, targetDomId) {
        const target = this.getTargetObject(targetDomId);
        const context = this.getCurrentContext(target);

        // if(action==='LeftDown'){
        //     console.log('dispatch_action', action);
        //     console.log('target', target)
        //     console.log('targetDomId', targetDomId);        
        //     console.log('context', context);
        // }

        switch (context) {
            
            case 'normal':
                this.dispatchToTool(action, e, target, coordinate);
                break;
            case 'palette':
                this.dispatchToGrid(action, e, target, coordinate);                
                break;                
            // case 'grid':
            //     this.dispatchToGrid(action, e, target, coordinate);                
            //     break;
            // case 'layerBoard':
            //     this.dispatchToLayerBoard(action, e, target, coordinate);
            //     break;
            default:

                //console.log('dispatchtotool');

                this.dispatchToTool(action, e, target, coordinate);
        }
    }

    // dispatchToTool(action, e, target, coordinate) {
    //     const currentTool = this.toolManager.getCurrentTool();
    //     if (currentTool && currentTool.actionMethods[action]) {
    //         currentTool.actionMethods[action].execute(e, target, coordinate);
    //     }
    // }

    dispatchToTool(action, e, target, coordinate) {
        const currentTool = this.toolManager.getCurrentTool();

        // console.log('currentTool : ', currentTool);
        // console.log('action : ', action);
        // console.log('currentTool.actionMethods[action] : ', currentTool.actionMethods[action]);

        if (currentTool && currentTool.actionMethods[action]) {
            const methodName = currentTool.actionMethods[action].name;
            //const options = currentTool.getFunctionOptions(methodName);

            //const options = currentTool.getTotalOptions(currentTool, methodName);
            const options = this.toolManager.getTotalOptions(currentTool, methodName);

            //console.log('currentTool.actionMethods[action] : ', currentTool.actionMethods[action]);

            currentTool.actionMethods[action].execute(e, target, coordinate, options);
        }
    }    

    //paletteだったらboardのハンドルを起動する
    dispatchToGrid(action, e, target, coordinate) {

        // console.log('dispatchToGrid');
        // // console.log(coordinate);
        // console.log(target);

        if (target && target.handleBoardAction) {
            target.handleBoardAction(action, e, coordinate);
        }
    }

    dispatchToLayerBoard(action, e, target, coordinate) {
        if (target && target.handleLayerBoardAction) {
            target.handleLayerBoardAction(action, e, coordinate);
        }
    }

    getTargetObject(targetDomId) {
        return InputManager.getInstance().getTargetObject(targetDomId);
    }

    getCurrentContext(target) {
        if (target && target.isPalette) {
            return 'palette';
        }        
        if (target && target.isGrid) {
            return 'grid';
        }
        // } else if (target && target instanceof CanvasLayerBoard) {
        //     return 'layerBoard';
        // }
        return 'normal';
    }
}