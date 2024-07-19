


class Tool {
    constructor(name, color = new Color(0, 0, 0)) {
        this.name = name;
        this.currentColor = color;
    }

    use(grid, x, y) {
        // このメソッドは各ツールで上書きされます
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
            //selection: new Tool('selection'),
            eyedropper: new Tool('eyedropper'),
            rectangleSelection: new Tool('rectangleSelection'),
            individualSelection: new Tool('individualSelection'),
            fillSelection: new Tool('fillSelection'),
            lassoSelection: new Tool('lassoSelection')            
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


    updateCurrentToolDisplay() {
        const toolName = this.currentTool.name;
        const color = this.currentTool.getColor();
        const toolInfoElement = document.getElementById('currentToolInfo');
        
        let colorDisplay = '';
        if (color) {
            colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
            if (color.a !== undefined) {
                colorDisplay += `, A: ${color.a}`;
            }
        }

        toolInfoElement.innerHTML = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Color:</strong> ${colorDisplay}
            <div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>
        `;
    }

}


// スポイトツールの実装
class Eyedropper extends Tool {
    constructor() {
        super('eyedropper');
    }

    use(grid, x, y) {
        const color = grid.getColorAtIndex(y, x);
        if (color) {
            ToolManager.getInstance().setCurrentColor(color);
            ToolManager.getInstance().updateCurrentToolDisplay();
        }
    }
}
