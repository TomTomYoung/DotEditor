// modules/manager/inputManager.js

import { ToolManager } from '../tool/toolManager.js';
import { BoardManager } from '../board/layerBoard/boardManager.js';
import { ViewManager } from './viewManager.js';
import { EventDispatcher } from './eventDispatcher.js';

export class InputManager {
    constructor() {
        if (InputManager.instance) {
            return InputManager.instance;
        }
        InputManager.instance = this;

        this.toolManager = ToolManager.getInstance();
        this.targetDomElementsMap = new Map();
        this.eventDispatcher = new EventDispatcher();

        this.mouseDownTime = 0;
        this.mouseDownPosition = null;
        this.lastClickTime = 0;
        this.isDragging = false;
        this.isWheelDragging = false;
        this.doubleClickDelay = 300;
        this.clickThreshold = 200;
        this.distanceThreshold = 5;

        this.setupGlobalEventListeners();
    }

    static getInstance() {
        if (!InputManager.instance) {
            InputManager.instance = new InputManager();
        }
        return InputManager.instance;
    }

    //一応paletteを扱う能力を持つ。
    getCoordinate(e, type, element) {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // console.log('getCoordinate, type :', type);
        // console.log('getCoordinate, element :');
        // console.log(element);

        switch (type) {
            case 'pixel':
                const pixel = BoardManager.getInstance().getCurrentBoard();                
                return ViewManager.getInstance().screenToGridCoordinate(pixel, x, y);
            case 'palette':                    
                const grid = BoardManager.getInstance().getCurrentBoard();                
                const {row, col} = ViewManager.getInstance().screenToGridCoordinate(grid, x, y);

                const index = row*grid.colCount+col;
                
                // console.log('index');
                // console.log(index);

                return index;
                
                //return { row: Math.floor(y / element.cellHeight), col: Math.floor(x / element.cellWidth) };
            case 'raster':
                return { x, y };
            case 'vector':
                return { x, y };
            case 'animation':
                return { x, y };
            case '3d':
                return { x, y };
            case 'text':
                return { x, y };             
            default:
                return { x, y };
        }
    }

    //基本はLayerBoardを返す。
    //原理的にはDOMでもLayerBoardでもなんでも返せる
    getTargetObject(targetDomId) {
        const target = this.targetDomElementsMap.get(targetDomId);
        if (!target) return null;
    
        switch (target.type) {
            case 'pixel':                
                return BoardManager.getInstance().getCurrentBoard();
            case 'palette':
                return BoardManager.getInstance().getCurrentBoard();            
            case 'raster':
                return BoardManager.getInstance().getCurrentBoard();
            case 'vector2d':
                return BoardManager.getInstance().getCurrentBoard();
            case 'animation':
                return BoardManager.getInstance().getCurrentBoard();
            case '3d':
                return BoardManager.getInstance().getCurrentBoard();
            case 'text':
                return BoardManager.getInstance().getCurrentBoard();
            

            case 'selection':
                return BoardManager.getInstance().getCurrentBoard();
            default:
                console.warn(`target.type : ${target.type} lost in InputManager.`);
                //return target.element;
        }
    }    

    //#region add/remove

    //domID : canvas.id
    //domElement : canvas
    //type : 'grid'など
    addTargetElement(domID, domElement, type) {
        if (this.targetDomElementsMap.has(domID)) {
            console.warn(`Element with id ${domID} already exists in InputManager.`);
            return;
        }

        const inputState = {
            mouseDown: false,
            mousePosition: { x: 0, y: 0 },
            keys: new Set(),
            modifiers: { ctrl: false, shift: false, alt: false }
        };

        this.targetDomElementsMap.set(domID, { element: domElement, type, inputState });
        this.setupElementEventListeners(domID, domElement);
    }

    removeTargetElement(id) {
        if (!this.targetDomElementsMap.has(id)) {
            console.warn(`Element with id ${id} does not exist in InputManager.`);
            return;
        }
    
        const { element, eventListeners } = this.targetDomElementsMap.get(id);
        this.removeElementEventListeners(element, eventListeners);
        this.targetDomElementsMap.delete(id);
    }

    //#endregion add/remove

    //#region EventListeners

    setupGlobalEventListeners() {
        document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleGlobalKeyUp(e));
    }

    setupElementEventListeners(domID, domElement) {
        const handleMouseDown = (e) => this.handleMouseDown(e, domID);
        const handleMouseMove = (e) => this.handleMouseMove(e, domID);
        const handleMouseUp = (e) => this.handleMouseUp(e, domID);
        // const handleWheel = (e) => this.handleWheel(e, domID);
    
        const handleWheel = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.handleWheel(e, domID);
        };

        domElement.addEventListener('mousedown', handleMouseDown);
        domElement.addEventListener('mousemove', handleMouseMove);
        domElement.addEventListener('mouseup', handleMouseUp);
        // domElement.addEventListener('wheel', handleWheel);
        domElement.addEventListener('wheel', handleWheel, { passive: false, capture: true });

        // wheelイベントをwindowレベルでも捕捉
        // window.addEventListener('wheel', (e) => {
        //     if (e.target === domElement) {
        //         e.preventDefault();
        //         e.stopPropagation();
        //     }
        // }, { passive: false, capture: true });

        this.targetDomElementsMap.get(domID).eventListeners = {
            handleMouseDown,
            handleMouseMove,
            handleMouseUp,
            handleWheel
        };
    }    

    removeElementEventListeners(element, eventListeners) {
        element.removeEventListener('mousedown', eventListeners.handleMouseDown);
        element.removeEventListener('mousemove', eventListeners.handleMouseMove);
        element.removeEventListener('mouseup', eventListeners.handleMouseUp);
        element.removeEventListener('wheel', eventListeners.handleWheel);
    }
    //#endregion EventListeners

    //#region Handle

    handleMouseDown(e, targetDomId) {        
        const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
        const currentTime = new Date().getTime();
        this.mouseDownTime = currentTime;
        this.mouseDownPosition = { x: e.clientX, y: e.clientY };

        inputState.mouseDown = true;
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetDomId);

        if (e.button === 0) {
            this.eventDispatcher.dispatch(`${modifier}LeftDown`, e, coordinate, targetDomId);
            this.isDragging = true;
        } else if (e.button === 1) {
            this.eventDispatcher.dispatch(`${modifier}WheelDown`, e, coordinate, targetDomId);
            this.isWheelDragging = true;
            this.eventDispatcher.dispatch(`${modifier}WheelDragStart`, e, coordinate, targetDomId);
        } else if (e.button === 2) {
            this.eventDispatcher.dispatch(`${modifier}RightDown`, e, coordinate, targetDomId);
            this.isDragging = true;
        }
    }

    handleMouseMove(e, targetDomId) {
        const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetDomId);

        if (this.isDragging) {
            if (e.buttons === 1) {
                this.eventDispatcher.dispatch(`${modifier}LeftDrag`, e, coordinate, targetDomId);
            } else if (e.buttons === 2) {
                this.eventDispatcher.dispatch(`${modifier}RightDrag`, e, coordinate, targetDomId);
            }
        } else if (this.isWheelDragging) {
            this.eventDispatcher.dispatch(`${modifier}WheelDrag`, e, coordinate, targetDomId);
        } else {
            if (e.buttons === 0) {
                this.eventDispatcher.dispatch(`${modifier}Move`, e, coordinate, targetDomId);
            }
        }
    }

    handleMouseUp(e, targetDomId) {
        if (!this.mouseDownPosition) { return; }
        const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - this.mouseDownTime;
        const coordinate = this.getCoordinate(e, type, element);

        inputState.mouseDown = false;
        this.updateModifiers(e, inputState);

        const modifier = this.getModifierPrefix(targetDomId);

        const distanceX = Math.abs(e.clientX - this.mouseDownPosition.x);
        const distanceY = Math.abs(e.clientY - this.mouseDownPosition.y);

        const isClick = timeDiff < this.clickThreshold && distanceX < this.distanceThreshold && distanceY < this.distanceThreshold;

        if (e.button === 0) {
            this.eventDispatcher.dispatch(`${modifier}LeftUp`, e, coordinate, targetDomId);

            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {                    
                    this.eventDispatcher.dispatch(`${modifier}LeftDoubleClick`, e, coordinate, targetDomId);
                    this.lastClickTime = 0;
                } else {
                    this.eventDispatcher.dispatch(`${modifier}LeftClick`, e, coordinate, targetDomId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        } else if (e.button === 1) {
            this.eventDispatcher.dispatch(`${modifier}WheelUp`, e, coordinate, targetDomId);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    this.eventDispatcher.dispatch(`${modifier}WheelDoubleClick`, e, coordinate, targetDomId);
                    this.lastClickTime = 0;
                } else {
                    this.eventDispatcher.dispatch(`${modifier}WheelClick`, e, coordinate, targetDomId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isWheelDragging = false;
            this.eventDispatcher.dispatch(`${modifier}WheelDragEnd`, e, coordinate, targetDomId);
        } else if (e.button === 2) {
            this.eventDispatcher.dispatch(`${modifier}RightUp`, e, coordinate, targetDomId);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    this.eventDispatcher.dispatch(`${modifier}RightDoubleClick`, e, coordinate, targetDomId);
                    this.lastClickTime = 0;
                } else {
                    this.eventDispatcher.dispatch(`${modifier}RightClick`, e, coordinate, targetDomId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        }

        this.mouseDownTime = 0;
        this.mouseDownPosition = null;
    }

    handleWheel(e, targetDomId) {
        const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetDomId);

        if (e.deltaY < 0) {
            this.eventDispatcher.dispatch(`${modifier}WheelScrollUp`, e, coordinate, targetDomId);
        } else {
            this.eventDispatcher.dispatch(`${modifier}WheelScrollDown`, e, coordinate, targetDomId);
        }
    }


    handleGlobalKeyDown(e) {
        if (this.shouldPreventDefault(e)) {
            e.preventDefault();
        }

        this.targetDomElementsMap.forEach(({ inputState }, targetId) => {
            inputState.keys.add(e.code);
            this.updateModifiers(e, inputState);
            this.dispatchKeyAction('KeyDown', e, targetId);
        });
    }

    shouldPreventDefault(e) {
        // ここで特定のキーの組み合わせを定義
        const preventCombinations = [
            { key: 'F', ctrl: true },  // Ctrl+F
            { key: 'D', ctrl: true },  // Ctrl+D            
            { key: 'S', ctrl: true },  // Ctrl+S
            // 他の組み合わせを追加...
        ];

        return preventCombinations.some(combo => 
            e.key.toLowerCase() === combo.key.toLowerCase() &&
            e.ctrlKey === (combo.ctrl || false) &&
            e.shiftKey === (combo.shift || false) &&
            e.altKey === (combo.alt || false)
        );
    }    

    handleGlobalKeyUp(e) {
        this.targetDomElementsMap.forEach(({ inputState }, targetId) => {
            inputState.keys.delete(e.code);
            this.updateModifiers(e, inputState);
            this.dispatchKeyAction('KeyUp', e, targetId);
        });
    }


    //#endregion handle

    //#region Modifiers

    updateModifiers(e, inputState) {
        inputState.modifiers = {
            ctrl: e.ctrlKey,
            shift: e.shiftKey,
            alt: e.altKey
        };
    }

    getModifierPrefix(targetId) {
        const { inputState } = this.targetDomElementsMap.get(targetId);
        const { ctrl, shift, alt } = inputState.modifiers;
        if (ctrl && shift && alt) return 'CtrlShiftAlt';
        if (ctrl && shift) return 'CtrlShift';
        if (ctrl && alt) return 'CtrlAlt';
        if (shift && alt) return 'ShiftAlt';
        if (ctrl) return 'Ctrl';
        if (shift) return 'Shift';
        if (alt) return 'Alt';
        return '';
    }

    //#endregion Modifiers

    //#region Dispatch

    dispatchToolAction(action, e, coordinate, targetDomId) {
        const modifier = this.getModifierPrefix(targetDomId);
        const fullAction = `${modifier}${action}`;
        const currentTool = this.toolManager.getCurrentTool();
        if (currentTool && currentTool.actionMethods[fullAction]) {
            //getTargetObjectは基本的にはLayerBoardを返すが
            //原理的にはDOMでもなんでも返せる
            currentTool.actionMethods[fullAction].execute(e, this.getTargetObject(targetDomId), coordinate);
        }
    }

    dispatchKeyAction(action, e, targetId) {
        const modifier = this.getModifierPrefix(targetId);
        const fullAction = `${modifier}${action}`;

        if (this.shouldPreventDefault(e)) {
            e.preventDefault();
        }

        this.eventDispatcher.dispatch(fullAction, e, null, targetId);
    }
    

    //#endregion Dispatch

}


// export class InputManager {
//     constructor() {
//         if (InputManager.instance) {
//             return InputManager.instance;
//         }
//         InputManager.instance = this;

//         this.toolManager = ToolManager.getInstance();

//         //set(domID, { element: domElement, type, inputState })
//         this.targetDomElementsMap = new Map();

//         this.mouseDownTime = 0;
//         this.mouseDownPosition = null;
//         this.lastClickTime = 0;
//         this.isDragging = false;
//         this.isWheelDragging = false;
//         this.doubleClickDelay = 300; // ミリ秒
//         this.clickThreshold = 200; // ミリ秒
//         this.distanceThreshold = 5; // ピクセル

//         this.setupGlobalEventListeners();
//     }    

//     static getInstance() {
//         if (!InputManager.instance) {
//             InputManager.instance = new InputManager();
//         }
//         return InputManager.instance;
//     }

//     //一応paletteを扱う能力を持つ。
//     getCoordinate(e, type, element) {
//         const rect = element.getBoundingClientRect();
//         const x = e.clientX - rect.left;
//         const y = e.clientY - rect.top;
    
//         switch (type) {
//             case 'pixel':
//                 const pixel = BoardManager.getInstance().getCurrentBoard();                
//                 return ViewManager.getInstance().screenToGridCoordinate(pixel, x, y);
//             case 'palette':                    
//                 return { row: Math.floor(y / element.cellHeight), col: Math.floor(x / element.cellWidth) };
//             case 'raster':
//                 return { x, y };
//             case 'vector':
//                 return { x, y };
//             case 'animation':
//                 return { x, y };
//             case '3d':
//                 return { x, y };
//             case 'text':
//                 return { x, y };             
//             default:
//                 return { x, y };
//         }
//     }

//     //基本はLayerBoardを返す。
//     //原理的にはDOMでもLayerBoardでもなんでも返せる
//     getTargetObject(targetDomId) {
//         const target = this.targetDomElementsMap.get(targetDomId);
//         if (!target) return null;
    
//         switch (target.type) {
//             case 'pixel':                
//                 return BoardManager.getInstance().getCurrentBoard();
//             case 'palette':
//                 return BoardManager.getInstance().getCurrentBoard();            
//             case 'raster':
//                 return BoardManager.getInstance().getCurrentBoard();
//             case 'vector2d':
//                 return BoardManager.getInstance().getCurrentBoard();
//             case 'animation':
//                 return BoardManager.getInstance().getCurrentBoard();
//             case '3d':
//                 return BoardManager.getInstance().getCurrentBoard();
//             case 'text':
//                 return BoardManager.getInstance().getCurrentBoard();
            

//             case 'selection':
//                 return BoardManager.getInstance().getCurrentBoard();
//             default:
//                 console.warn(`target.type : ${target.type} lost in InputManager.`);
//                 //return target.element;
//         }
//     }    

//     //#region add/remove

//     //domID : canvas.id
//     //domElement : canvas
//     //type : 'grid'など
//     addTargetElement(domID, domElement, type) {
//         if (this.targetDomElementsMap.has(domID)) {
//             console.warn(`Element with id ${domID} already exists in InputManager.`);
//             return;
//         }

//         const inputState = {
//             mouseDown: false,
//             mousePosition: { x: 0, y: 0 },
//             keys: new Set(),
//             modifiers: { ctrl: false, shift: false, alt: false }
//         };

//         this.targetDomElementsMap.set(domID, { element: domElement, type, inputState });
//         this.setupElementEventListeners(domID, domElement);
//     }

//     removeTargetElement(id) {
//         if (!this.targetDomElementsMap.has(id)) {
//             console.warn(`Element with id ${id} does not exist in InputManager.`);
//             return;
//         }
    
//         const { element, eventListeners } = this.targetDomElementsMap.get(id);
//         this.removeElementEventListeners(element, eventListeners);
//         this.targetDomElementsMap.delete(id);
//     }

//     //#endregion add/remove

//     //#region EventListeners

//     setupGlobalEventListeners() {
//         document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));
//         document.addEventListener('keyup', (e) => this.handleGlobalKeyUp(e));
//     }

//     setupElementEventListeners(domID, domElement) {
//         const handleMouseDown = (e) => this.handleMouseDown(e, domID);
//         const handleMouseMove = (e) => this.handleMouseMove(e, domID);
//         const handleMouseUp = (e) => this.handleMouseUp(e, domID);
//         const handleWheel = (e) => this.handleWheel(e, domID);
    
//         domElement.addEventListener('mousedown', handleMouseDown);
//         domElement.addEventListener('mousemove', handleMouseMove);
//         domElement.addEventListener('mouseup', handleMouseUp);
//         domElement.addEventListener('wheel', handleWheel);
    
//         this.targetDomElementsMap.get(domID).eventListeners = {
//             handleMouseDown,
//             handleMouseMove,
//             handleMouseUp,
//             handleWheel
//         };
//     }    

//     removeElementEventListeners(element, eventListeners) {
//         element.removeEventListener('mousedown', eventListeners.handleMouseDown);
//         element.removeEventListener('mousemove', eventListeners.handleMouseMove);
//         element.removeEventListener('mouseup', eventListeners.handleMouseUp);
//         element.removeEventListener('wheel', eventListeners.handleWheel);
//     }
//     //#endregion EventListeners

//     //#region Handle

//     handleMouseDown(e, targetDomId) {

//         console.log('handleMouseDown');
        
//         const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
//         const currentTime = new Date().getTime();
//         this.mouseDownTime = currentTime;
//         this.mouseDownPosition = { x: e.clientX, y: e.clientY };

//         inputState.mouseDown = true;
//         inputState.mousePosition = { x: e.clientX, y: e.clientY };
//         this.updateModifiers(e, inputState);
//         const coordinate = this.getCoordinate(e, type, element);

//         const modifier = this.getModifierPrefix(targetDomId);

//         if (e.button === 0) {
//             this.dispatchToolAction(`${modifier}LeftDown`, e, coordinate, targetDomId);
//             this.isDragging = true;
//         } else if (e.button === 1) {
//             this.dispatchToolAction(`${modifier}WheelDown`, e, coordinate, targetDomId);
//             this.isWheelDragging = true;
//             this.dispatchToolAction(`${modifier}WheelDragStart`, e, coordinate, targetDomId);
//         } else if (e.button === 2) {
//             this.dispatchToolAction(`${modifier}RightDown`, e, coordinate, targetDomId);
//             this.isDragging = true;
//         }
//     }

//     handleMouseMove(e, targetDomId) {        
//         const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
//         inputState.mousePosition = { x: e.clientX, y: e.clientY };
//         this.updateModifiers(e, inputState);
//         const coordinate = this.getCoordinate(e, type, element);

//         const modifier = this.getModifierPrefix(targetDomId);

//         if (this.isDragging) {
//             if (e.buttons === 1) {
//                 this.dispatchToolAction(`${modifier}LeftDrag`, e, coordinate, targetDomId);
//             } else if (e.buttons === 2) {
//                 this.dispatchToolAction(`${modifier}RightDrag`, e, coordinate, targetDomId);
//             }
//         } else if (this.isWheelDragging) {
//             this.dispatchToolAction(`${modifier}WheelDrag`, e, coordinate, targetDomId);
//         } else {
//             if (e.buttons === 0) {
//                 this.dispatchToolAction(`${modifier}Move`, e, coordinate, targetDomId);
//             }
//         }
//     }

//     handleMouseUp(e, targetDomId) {

//         //color pickerがGridに被ってる時など、
//         //そのpickerを消去するためにクリックするとupイベントだけ発火する
//         if(!this.mouseDownPosition){return;}
//         const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
//         const currentTime = new Date().getTime();
//         const timeDiff = currentTime - this.mouseDownTime;
//         const coordinate = this.getCoordinate(e, type, element);

//         inputState.mouseDown = false;
//         this.updateModifiers(e, inputState);

//         const modifier = this.getModifierPrefix(targetDomId);

//         const distanceX = Math.abs(e.clientX - this.mouseDownPosition.x);
//         const distanceY = Math.abs(e.clientY - this.mouseDownPosition.y);

//         const isClick = timeDiff < this.clickThreshold && distanceX < this.distanceThreshold && distanceY < this.distanceThreshold;

//         if (e.button === 0) {
//             this.dispatchToolAction(`${modifier}LeftUp`, e, coordinate, targetDomId);

//             if (isClick) {
//                 const timeSinceLastClick = currentTime - this.lastClickTime;
                
//                 if (timeSinceLastClick < this.doubleClickDelay) {                    
//                     this.dispatchToolAction(`${modifier}LeftDoubleClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = 0; // ダブルクリック後はリセット
//                 } else {
//                     this.dispatchToolAction(`${modifier}LeftClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = currentTime;
//                 }
//             }
//             this.isDragging = false;
//         } else if (e.button === 1) {
//             this.dispatchToolAction(`${modifier}WheelUp`, e, coordinate, targetDomId);
//             if (isClick) {
//                 const timeSinceLastClick = currentTime - this.lastClickTime;
                
//                 if (timeSinceLastClick < this.doubleClickDelay) {
//                     this.dispatchToolAction(`${modifier}WheelDoubleClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = 0;
//                 } else {
//                     this.dispatchToolAction(`${modifier}WheelClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = currentTime;
//                 }
//             }
//             this.isWheelDragging = false;
//             this.dispatchToolAction(`${modifier}WheelDragEnd`, e, coordinate, targetDomId);
//         } else if (e.button === 2) {
//             this.dispatchToolAction(`${modifier}RightUp`, e, coordinate, targetDomId);
//             if (isClick) {
//                 const timeSinceLastClick = currentTime - this.lastClickTime;
                
//                 if (timeSinceLastClick < this.doubleClickDelay) {
//                     this.dispatchToolAction(`${modifier}RightDoubleClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = 0;
//                 } else {
//                     this.dispatchToolAction(`${modifier}RightClick`, e, coordinate, targetDomId);
//                     this.lastClickTime = currentTime;
//                 }
//             }
//             this.isDragging = false;
//         }

//         this.mouseDownTime = 0;
//         this.mouseDownPosition = null;
//     }

//     handleWheel(e, targetDomId) {
//         const { element, type, inputState } = this.targetDomElementsMap.get(targetDomId);
//         this.updateModifiers(e, inputState);
//         const coordinate = this.getCoordinate(e, type, element);

//         const modifier = this.getModifierPrefix(targetDomId);

//         if (e.deltaY < 0) {
//             this.dispatchToolAction(`${modifier}WheelScrollUp`, e, coordinate, targetDomId);
//         } else {
//             this.dispatchToolAction(`${modifier}WheelScrollDown`, e, coordinate, targetDomId);
//         }
//     }

//     // handleGlobalKeyDown(e) {
//     //     //(値, key)=({ inputState }, targetId)
//     //     this.targetDomElementsMap.forEach(({ inputState }, targetId) => {
//     //         inputState.keys.add(e.code);
//     //         this.updateModifiers(e, inputState);
//     //         this.dispatchKeyAction('KeyDown', e, targetId);
//     //     });
//     // }

//     handleGlobalKeyDown(e) {
//         // 特定のキーの組み合わせを検出し、デフォルトの動作を防ぐ
//         if (this.shouldPreventDefault(e)) {
//             e.preventDefault();
//         }

//         this.targetDomElementsMap.forEach(({ inputState }, targetId) => {
//             inputState.keys.add(e.code);
//             this.updateModifiers(e, inputState);
//             this.dispatchKeyAction('KeyDown', e, targetId);
//         });
//     }    

//     shouldPreventDefault(e) {
//         // ここで特定のキーの組み合わせを定義
//         const preventCombinations = [
//             { key: 'F', ctrl: true },  // Ctrl+F
//             { key: 'D', ctrl: true },  // Ctrl+D            
//             { key: 'S', ctrl: true },  // Ctrl+S
//             // 他の組み合わせを追加...
//         ];

//         return preventCombinations.some(combo => 
//             e.key.toLowerCase() === combo.key.toLowerCase() &&
//             e.ctrlKey === (combo.ctrl || false) &&
//             e.shiftKey === (combo.shift || false) &&
//             e.altKey === (combo.alt || false)
//         );
//     }    

//     handleGlobalKeyUp(e) {
//         this.targetDomElementsMap.forEach(({ inputState }, targetId) => {
//             inputState.keys.delete(e.code);
//             this.updateModifiers(e, inputState);
//             this.dispatchKeyAction('KeyUp', e, targetId);
//         });
//     }

//     //#endregion handle

//     //#region Modifiers

//     updateModifiers(e, inputState) {
//         inputState.modifiers = {
//             ctrl: e.ctrlKey,
//             shift: e.shiftKey,
//             alt: e.altKey
//         };
//     }

//     getModifierPrefix(targetId) {
//         const { inputState } = this.targetDomElementsMap.get(targetId);
//         const { ctrl, shift, alt } = inputState.modifiers;
//         if (ctrl && shift && alt) return 'CtrlShiftAlt';
//         if (ctrl && shift) return 'CtrlShift';
//         if (ctrl && alt) return 'CtrlAlt';
//         if (shift && alt) return 'ShiftAlt';
//         if (ctrl) return 'Ctrl';
//         if (shift) return 'Shift';
//         if (alt) return 'Alt';
//         return '';
//     }

//     //#endregion Modifiers

//     //#region Dispatch

//     dispatchToolAction(action, e, coordinate, targetDomId) {
//         const modifier = this.getModifierPrefix(targetDomId);
//         const fullAction = `${modifier}${action}`;
//         const currentTool = this.toolManager.getCurrentTool();
//         if (currentTool && currentTool.actionMethods[fullAction]) {
//             //getTargetObjectは基本的にはLayerBoardを返すが
//             //原理的にはDOMでもなんでも返せる
//             currentTool.actionMethods[fullAction].execute(e, this.getTargetObject(targetDomId), coordinate);
//         }
//     }

//     dispatchKeyAction(action, e, targetId) {
//         const target = this.getTargetObject(targetId);
//         if (!target) {
//             const etarget = this.targetDomElementsMap.get(targetId);         
//         }
//         const modifier = this.getModifierPrefix(targetId);
//         const fullAction = `${modifier}${action}`;
//         const currentTool = this.toolManager.getCurrentTool();

//         const method = currentTool.actionMethods[fullAction];

//         // console.log(fullAction);
//         // console.log(method);
//         // console.log(currentTool);
//         // console.log(currentTool.actionMethods);

//         if(currentTool && method){
//             // デフォルトの動作を防ぐ
//             if (this.shouldPreventDefault(e)) {
//                 e.preventDefault();
//             }
//             currentTool.actionMethods[fullAction].execute(e, target);
//         }
//     }    
    

//     //#endregion Dispatch

// }

