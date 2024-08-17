class InputManager {
    constructor() {
        if (InputManager.instance) {
            return InputManager.instance;
        }
        InputManager.instance = this;

        this.toolManager = ToolManager.getInstance();
        this.targetElements = new Map();
        this.mouseDownTime = 0;
        this.mouseDownPosition = null;
        this.lastClickTime = 0;
        this.isDragging = false;
        this.isWheelDragging = false;
        this.doubleClickDelay = 300; // ミリ秒
        this.clickThreshold = 200; // ミリ秒
        this.distanceThreshold = 5; // ピクセル

        this.setupGlobalEventListeners();
    }    

    static getInstance() {
        if (!InputManager.instance) {
            InputManager.instance = new InputManager();
        }
        return InputManager.instance;
    }

    //一応paletteを扱う能力を持つ。
    // getCoordinate(e, type, element) {
    //     const rect = element.getBoundingClientRect();
    //     const x = e.clientX - rect.left;
    //     const y = e.clientY - rect.top;

    //     switch (type) {
    //         case 'grid':
    //             const grid = GridManager.getInstance().getCurrentGrid();                
    //             return ViewManager.getInstance().screenToGridCoordinate(grid, x, y);
    //         case 'palette':
    //             return { row: Math.floor(y / element.cellHeight), col: Math.floor(x / element.cellWidth) };
    //         default:
    //             return { x, y };
    //     }
    // }

    getCoordinate(e, type, element) {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
    
        switch (type) {
            case 'grid':
                const grid = GridManager.getInstance().getCurrentGrid();                
                return ViewManager.getInstance().screenToGridCoordinate(grid, x, y);
            case 'palette':
                return { row: Math.floor(y / element.cellHeight), col: Math.floor(x / element.cellWidth) };
            case 'canvas':
                return { x, y };
            case 'vector':
                return { x, y };
            default:
                return { x, y };
        }
    }


    // getTargetObject(targetId) {
    //     const target = this.targetElements.get(targetId);
    //     if (!target) return null;

    //     //typeはinputmanager登録時に手で入力するもの
    //     switch (target.type) {
    //         case 'grid':
    //             return GridManager.getInstance().getCurrentGrid();
    //         case 'palette':
    //             return PaletteManager.getInstance().getPalette(targetId);
    //         default:
    //             //例えばtargetIdがcanvas.idならelementはcanvasになる。
    //             return target.element;
    //     }
    // }    

    getTargetObject(targetId) {
        const target = this.targetElements.get(targetId);
        if (!target) return null;
    
        switch (target.type) {
            case 'grid':
                return GridManager.getInstance().getCurrentGrid();
            case 'palette':
                return PaletteManager.getInstance().getPalette(targetId);
            case 'canvas':
                return target.element;
            case 'vector':
                return VectorLayerManager.getInstance().getLayer(targetId);
            case 'selection':
                return SelectionManager.getInstance().getSelection(GridManager.getInstance().getCurrentGrid());
            default:
                return target.element;
        }
    }    

    //#region add/remove

    addTargetElement(id, element, type) {
        if (this.targetElements.has(id)) {
            console.warn(`Element with id ${id} already exists in InputManager.`);
            return;
        }

        const inputState = {
            mouseDown: false,
            mousePosition: { x: 0, y: 0 },
            keys: new Set(),
            modifiers: { ctrl: false, shift: false, alt: false }
        };

        this.targetElements.set(id, { element, type, inputState });
        this.setupElementEventListeners(id, element);
    }

    removeTargetElement(id) {
        if (!this.targetElements.has(id)) {
            console.warn(`Element with id ${id} does not exist in InputManager.`);
            return;
        }
    
        const { element, eventListeners } = this.targetElements.get(id);
        this.removeElementEventListeners(element, eventListeners);
        this.targetElements.delete(id);
    }

    //#endregion add/remove

    //#region EventListeners

    setupGlobalEventListeners() {
        document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleGlobalKeyUp(e));
    }

    setupElementEventListeners(id, element) {
        const handleMouseDown = (e) => this.handleMouseDown(e, id);
        const handleMouseMove = (e) => this.handleMouseMove(e, id);
        const handleMouseUp = (e) => this.handleMouseUp(e, id);
        const handleWheel = (e) => this.handleWheel(e, id);
    
        element.addEventListener('mousedown', handleMouseDown);
        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('mouseup', handleMouseUp);
        element.addEventListener('wheel', handleWheel);
    
        this.targetElements.get(id).eventListeners = {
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

    handleMouseDown(e, targetId) {
        const { element, type, inputState } = this.targetElements.get(targetId);
        const currentTime = new Date().getTime();
        this.mouseDownTime = currentTime;
        this.mouseDownPosition = { x: e.clientX, y: e.clientY };

        inputState.mouseDown = true;
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetId);

        if (e.button === 0) {
            this.dispatchToolAction(`${modifier}LeftDown`, e, coordinate, targetId);
            this.isDragging = true;
        } else if (e.button === 1) {
            this.dispatchToolAction(`${modifier}WheelDown`, e, coordinate, targetId);
            this.isWheelDragging = true;
            this.dispatchToolAction(`${modifier}WheelDragStart`, e, coordinate, targetId);
        } else if (e.button === 2) {
            this.dispatchToolAction(`${modifier}RightDown`, e, coordinate, targetId);
            this.isDragging = true;
        }
    }

    handleMouseMove(e, targetId) {

        //console.log("inputManager.handleMouseMove");
        
        const { element, type, inputState } = this.targetElements.get(targetId);
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetId);

        if (this.isDragging) {
            if (e.buttons === 1) {
                this.dispatchToolAction(`${modifier}LeftDrag`, e, coordinate, targetId);
            } else if (e.buttons === 2) {
                this.dispatchToolAction(`${modifier}RightDrag`, e, coordinate, targetId);
            }
        } else if (this.isWheelDragging) {
            this.dispatchToolAction(`${modifier}WheelDrag`, e, coordinate, targetId);
        } else {
            if (e.buttons === 0) {
                this.dispatchToolAction(`${modifier}Move`, e, coordinate, targetId);
            }
        }
    }

    handleMouseUp(e, targetId) {

        //color pickerがGridに被ってる時など、
        //そのpickerを消去するためにクリックするとupイベントだけ発火する
        if(!this.mouseDownPosition){return;}

        console.log("inputManager.handleMouseUp");

        const { element, type, inputState } = this.targetElements.get(targetId);
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - this.mouseDownTime;
        const coordinate = this.getCoordinate(e, type, element);

        inputState.mouseDown = false;
        this.updateModifiers(e, inputState);

        const modifier = this.getModifierPrefix(targetId);

        const distanceX = Math.abs(e.clientX - this.mouseDownPosition.x);
        const distanceY = Math.abs(e.clientY - this.mouseDownPosition.y);

        const isClick = timeDiff < this.clickThreshold && distanceX < this.distanceThreshold && distanceY < this.distanceThreshold;

        if (e.button === 0) {
            this.dispatchToolAction(`${modifier}LeftUp`, e, coordinate, targetId);

            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    console.log("inputManager.doubleclick");
                    this.dispatchToolAction(`${modifier}LeftDoubleClick`, e, coordinate, targetId);
                    this.lastClickTime = 0; // ダブルクリック後はリセット
                } else {
                    console.log("inputManager.click");
                    this.dispatchToolAction(`${modifier}LeftClick`, e, coordinate, targetId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        } else if (e.button === 1) {
            this.dispatchToolAction(`${modifier}WheelUp`, e, coordinate, targetId);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    this.dispatchToolAction(`${modifier}WheelDoubleClick`, e, coordinate, targetId);
                    this.lastClickTime = 0;
                } else {
                    this.dispatchToolAction(`${modifier}WheelClick`, e, coordinate, targetId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isWheelDragging = false;
            this.dispatchToolAction(`${modifier}WheelDragEnd`, e, coordinate, targetId);
        } else if (e.button === 2) {
            this.dispatchToolAction(`${modifier}RightUp`, e, coordinate, targetId);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    this.dispatchToolAction(`${modifier}RightDoubleClick`, e, coordinate, targetId);
                    this.lastClickTime = 0;
                } else {
                    this.dispatchToolAction(`${modifier}RightClick`, e, coordinate, targetId);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        }

        this.mouseDownTime = 0;
        this.mouseDownPosition = null;
    }

    handleWheel(e, targetId) {
        const { element, type, inputState } = this.targetElements.get(targetId);
        this.updateModifiers(e, inputState);
        const coordinate = this.getCoordinate(e, type, element);

        const modifier = this.getModifierPrefix(targetId);

        if (e.deltaY < 0) {
            this.dispatchToolAction(`${modifier}WheelScrollUp`, e, coordinate, targetId);
        } else {
            this.dispatchToolAction(`${modifier}WheelScrollDown`, e, coordinate, targetId);
        }
    }

    handleGlobalKeyDown(e) {
        this.targetElements.forEach(({ inputState }, targetId) => {
            inputState.keys.add(e.code);
            this.updateModifiers(e, inputState);
            this.dispatchKeyAction('KeyDown', e, targetId);
        });
    }

    handleGlobalKeyUp(e) {
        this.targetElements.forEach(({ inputState }, targetId) => {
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
        const { inputState } = this.targetElements.get(targetId);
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

    dispatchToolAction(action, e, coordinate, targetId) {
        const modifier = this.getModifierPrefix(targetId);
        const fullAction = `${modifier}${action}`;
        const currentTool = this.toolManager.getCurrentTool();
        if (currentTool && currentTool.actionMethods[fullAction]) {
            currentTool.actionMethods[fullAction].execute(e, this.getTargetObject(targetId), coordinate);
        }
    }

    // dispatchKeyAction(action, e, targetId) {
    //     const modifier = this.getModifierPrefix(targetId);
    //     const fullAction = `${modifier}${action}`;
    //     const currentTool = this.toolManager.getCurrentTool();
    //     if (currentTool && currentTool.actionMethods[fullAction]) {
    //         currentTool.actionMethods[fullAction].execute(e);
    //     }
    // }

    dispatchKeyAction(action, e, targetId) {
        const modifier = this.getModifierPrefix(targetId);
        const fullAction = `${modifier}${action}`;
        const currentTool = this.toolManager.getCurrentTool();
        if (currentTool && currentTool.actionMethods[fullAction]) {
            currentTool.actionMethods[fullAction].execute(e, this.getTargetObject(targetId));
        }
    }    

    //#endregion Dispatch

}

