// class InputManager {
//     constructor() {
//         if (InputManager.instance) {
//             return InputManager.instance;
//         }
//         InputManager.instance = this;

//         this.toolManager = ToolManager.getInstance();
//         this.viewManager = ViewManager.getInstance();
//         this.inputState = {
//             mouseDown: false,
//             mousePosition: { x: 0, y: 0 },
//             keys: new Set(),
//             modifiers: { ctrl: false, shift: false, alt: false }
//         };
//         this.targetElements = new Map();
//         this.setupGlobalEventListeners();
//     }

//     static getInstance() {
//         if (!InputManager.instance) {
//             InputManager.instance = new InputManager();
//         }
//         return InputManager.instance;
//     }

//     addTargetElement(id, element, type) {
//         this.targetElements.set(id, { element, type });
//         this.setupElementEventListeners(id, element);
//     }

//     setupGlobalEventListeners() {
//         document.addEventListener('keydown', this.handleKeyDown.bind(this));
//         document.addEventListener('keyup', this.handleKeyUp.bind(this));
//     }

//     setupElementEventListeners(id, element) {
//         element.addEventListener('mousedown', (e) => this.handleMouseDown(e, id));
//         element.addEventListener('mousemove', (e) => this.handleMouseMove(e, id));
//         element.addEventListener('mouseup', (e) => this.handleMouseUp(e, id));
//         element.addEventListener('wheel', (e) => this.handleWheel(e, id));
//     }

//     handleMouseDown(e, targetId) {
//         this.inputState.mouseDown = true;
//         this.inputState.mousePosition = { x: e.clientX, y: e.clientY };
//         this.updateModifiers(e);
//         const coordinate = this.getCoordinate(e, targetId);
//         this.dispatchToolAction('Down', e, coordinate, targetId);
//     }

//     handleMouseMove(e, targetId) {
//         this.inputState.mousePosition = { x: e.clientX, y: e.clientY };
//         this.updateModifiers(e);
//         const coordinate = this.getCoordinate(e, targetId);
//         if (this.inputState.mouseDown) {
//             this.dispatchToolAction('Drag', e, coordinate, targetId);
//         } else {
//             this.dispatchToolAction('Move', e, coordinate, targetId);
//         }
//     }

//     handleMouseUp(e, targetId) {
//         this.inputState.mouseDown = false;
//         this.updateModifiers(e);
//         const coordinate = this.getCoordinate(e, targetId);
//         this.dispatchToolAction('Up', e, coordinate, targetId);
//     }

//     handleWheel(e, targetId) {
//         this.updateModifiers(e);
//         const coordinate = this.getCoordinate(e, targetId);
//         this.dispatchToolAction(e.deltaY < 0 ? 'WheelUp' : 'WheelDown', e, coordinate, targetId);
//     }

//     handleKeyDown(e) {
//         this.inputState.keys.add(e.code);
//         this.updateModifiers(e);
//         this.dispatchKeyAction('KeyDown', e);
//     }

//     handleKeyUp(e) {
//         this.inputState.keys.delete(e.code);
//         this.updateModifiers(e);
//         this.dispatchKeyAction('KeyUp', e);
//     }

//     updateModifiers(e) {
//         this.inputState.modifiers = {
//             ctrl: e.ctrlKey,
//             shift: e.shiftKey,
//             alt: e.altKey
//         };
//     }

//     getCoordinate(e, targetId) {
//         const target = this.targetElements.get(targetId);
//         if (!target) return null;

//         const rect = target.element.getBoundingClientRect();
//         const x = e.clientX - rect.left;
//         const y = e.clientY - rect.top;

//         switch (target.type) {
//             case 'grid':
//                 return this.viewManager.screenToGridCoordinate(x, y);
//             case 'palette':
//                 return { row: Math.floor(y / target.element.cellHeight), col: Math.floor(x / target.element.cellWidth) };
//             default:
//                 return { x, y };
//         }
//     }

//     dispatchToolAction(action, e, coordinate, targetId) {
//         const button = e.button === 0 ? 'Left' : e.button === 2 ? 'Right' : 'Middle';
//         const modifier = this.getModifierPrefix();
//         const fullAction = `${modifier}${button}${action}`;
        
//         const currentTool = this.toolManager.getCurrentTool();
//         if (currentTool.actionMethods[fullAction]) {
//             currentTool.actionMethods[fullAction].execute(e, this.getTargetObject(targetId), coordinate);
//         }
//     }

//     dispatchKeyAction(action, e) {
//         const modifier = this.getModifierPrefix();
//         const fullAction = `${modifier}${action}`;

//         const currentTool = this.toolManager.getCurrentTool();
//         if (currentTool.actionMethods[fullAction]) {
//             currentTool.actionMethods[fullAction].execute(e);
//         }
//     }

//     getModifierPrefix() {
//         const { ctrl, shift, alt } = this.inputState.modifiers;
//         if (ctrl && shift && alt) return 'CtrlShiftAlt';
//         if (ctrl && shift) return 'CtrlShift';
//         if (ctrl && alt) return 'CtrlAlt';
//         if (shift && alt) return 'ShiftAlt';
//         if (ctrl) return 'Ctrl';
//         if (shift) return 'Shift';
//         if (alt) return 'Alt';
//         return '';
//     }

//     getTargetObject(targetId) {
//         const target = this.targetElements.get(targetId);
//         if (!target) return null;

//         switch (target.type) {
//             case 'grid':
//                 return this.viewManager.grid;
//             case 'palette':
//                 return PaletteManager.getInstance().getPalette(targetId);
//             default:
//                 return target.element;
//         }
//     }
// }


class InputManager {
    constructor() {
        if (InputManager.instance) {
            return InputManager.instance;
        }
        InputManager.instance = this;

        this.toolManager = ToolManager.getInstance();
        this.gridInputs = new Map(); // グリッドごとの入力状態を管理
    }

    static getInstance() {
        if (!InputManager.instance) {
            InputManager.instance = new InputManager();
        }
        return InputManager.instance;
    }

    addGrid(gridId, grid) {
        if (this.gridInputs.has(gridId)) {
            console.warn(`Grid with id ${gridId} already exists in InputManager.`);
            return;
        }

        const inputState = {
            mouseDown: false,
            mousePosition: { x: 0, y: 0 },
            keys: new Set(),
            modifiers: { ctrl: false, shift: false, alt: false }
        };

        this.gridInputs.set(gridId, { grid, inputState });
        this.setupEventListeners(gridId, grid);
    }

    removeGrid(gridId) {
        if (!this.gridInputs.has(gridId)) {
            console.warn(`Grid with id ${gridId} does not exist in InputManager.`);
            return;
        }

        const { grid } = this.gridInputs.get(gridId);
        this.removeEventListeners(grid.canvas);
        this.gridInputs.delete(gridId);
    }

    setupEventListeners(gridId, grid) {
        const canvas = grid.canvas;
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e, gridId));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e, gridId));
        canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e, gridId));
        canvas.addEventListener('wheel', (e) => this.handleWheel(e, gridId));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e, gridId));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e, gridId));
    }

    removeEventListeners(canvas) {
        // Remove all event listeners
        // Note: This is a simplified version. In a real implementation, you might want to keep references to the bound functions.
        canvas.removeEventListener('mousedown', this.handleMouseDown);
        canvas.removeEventListener('mousemove', this.handleMouseMove);
        canvas.removeEventListener('mouseup', this.handleMouseUp);
        canvas.removeEventListener('wheel', this.handleWheel);
    }

    handleMouseDown(e, gridId) {
        const { grid, inputState } = this.gridInputs.get(gridId);
        inputState.mouseDown = true;
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const cellCoordinate = this.getCellCoordinate(e, grid);
        this.dispatchToolAction('Down', e, grid, cellCoordinate);
    }

    handleMouseMove(e, gridId) {
        const { grid, inputState } = this.gridInputs.get(gridId);
        inputState.mousePosition = { x: e.clientX, y: e.clientY };
        this.updateModifiers(e, inputState);
        const cellCoordinate = this.getCellCoordinate(e, grid);
        if (inputState.mouseDown) {
            this.dispatchToolAction('Drag', e, grid, cellCoordinate);
        } else {
            this.dispatchToolAction('Move', e, grid, cellCoordinate);
        }
    }

    handleMouseUp(e, gridId) {
        const { grid, inputState } = this.gridInputs.get(gridId);
        inputState.mouseDown = false;
        this.updateModifiers(e, inputState);
        const cellCoordinate = this.getCellCoordinate(e, grid);
        this.dispatchToolAction('Up', e, grid, cellCoordinate);
    }

    handleWheel(e, gridId) {
        const { grid, inputState } = this.gridInputs.get(gridId);
        this.updateModifiers(e, inputState);
        const cellCoordinate = this.getCellCoordinate(e, grid);
        this.dispatchToolAction(e.deltaY < 0 ? 'WheelUp' : 'WheelDown', e, grid, cellCoordinate);
    }

    handleKeyDown(e, gridId) {
        const { inputState } = this.gridInputs.get(gridId);
        inputState.keys.add(e.code);
        this.updateModifiers(e, inputState);
    }

    handleKeyUp(e, gridId) {
        const { inputState } = this.gridInputs.get(gridId);
        inputState.keys.delete(e.code);
        this.updateModifiers(e, inputState);
    }

    updateModifiers(e, inputState) {
        inputState.modifiers = {
            ctrl: e.ctrlKey,
            shift: e.shiftKey,
            alt: e.altKey
        };
    }

    getCellCoordinate(e, grid) {
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        return grid.viewManager.screenToGridCoordinate(x, y);
    }

    dispatchToolAction(action, e, grid, cellCoordinate) {
        const button = e.button === 0 ? 'Left' : e.button === 2 ? 'Right' : 'Middle';
        const modifier = this.getModifierPrefix(grid.id);
        const fullAction = `${modifier}${button}${action}`;
        
        const currentTool = this.toolManager.getCurrentTool();
        if (currentTool && currentTool.actionMethods[fullAction]) {
            currentTool.actionMethods[fullAction].execute(e, grid, cellCoordinate);
        }
    }

    getModifierPrefix(gridId) {
        const { inputState } = this.gridInputs.get(gridId);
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
}