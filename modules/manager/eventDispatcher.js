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

        switch (context) {
            case 'normal':
                this.dispatchToTool(action, e, target, coordinate);
                break;
            case 'palette':
                this.dispatchToPalette(action, e, target, coordinate);
                break;
            case 'layerBoard':
                this.dispatchToLayerBoard(action, e, target, coordinate);
                break;
            default:
                this.dispatchToTool(action, e, target, coordinate);
        }
    }

    dispatchToTool(action, e, target, coordinate) {
        const currentTool = this.toolManager.getCurrentTool();
        if (currentTool && currentTool.actionMethods[action]) {
            currentTool.actionMethods[action].execute(e, target, coordinate);
        }
    }

    dispatchToPalette(action, e, target, coordinate) {
        if (target && target.handlePaletteAction) {
            target.handlePaletteAction(action, e, coordinate);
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
        if (target && target.boardType === 'palette') {
            return 'palette';
        }
        // } else if (target && target instanceof CanvasLayerBoard) {
        //     return 'layerBoard';
        // }
        return 'normal';
    }
}