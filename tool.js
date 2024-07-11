


class Tool {
    constructor(name, color = new Color(0, 0, 0)) {
        this.name = name;
        this.currentColor = color;
    }

    setColor(color) {
        this.currentColor = color;
    }

    getColor() {
        return this.currentColor;
    }
}
// ToolManager クラス
class ToolManager {
    constructor() {
        if (ToolManager.instance) {
            return ToolManager.instance;
        }
        this.tools = {
            pen: new Tool('pen'),
            eraser: new Tool('eraser', new Color(255, 255, 255, 0)),
            line: new Tool('line'),
            point: new Tool('point'),
            fill: new Tool('fill'),
            selection: new Tool('selection')
        };
        this.currentTool = this.tools.pen;
        ToolManager.instance = this;
    }

    static getInstance() {
        if (!ToolManager.instance) {
            ToolManager.instance = new ToolManager();
        }
        return ToolManager.instance;
    }

    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
            this.currentTool = this.tools[toolName];
        }
    }

    getCurrentTool() {
        return this.currentTool;
    }

    setCurrentColor(color) {
        this.currentTool.setColor(color);
    }

    getCurrentColor() {
        return this.currentTool.getColor();
    }
}
