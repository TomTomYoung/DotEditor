// modules/tool/toolManager.js

import * as Tools from './tool.js';
import * as SelectionTools from './selectionTool.js';
import * as BrushTools from './brushTool.js';
import * as DecayTools from './decayTool.js';
import * as DragGeoTools from './toolDragGeometory.js';
import * as ViewTools from './viewTool.js';

import * as TextTools from '../board/text/textTool.js';
import * as VectorTools from '../board/vector/vectorTool.js';

import { ViewFunctions } from './toolFunctions.js';
import { ToolFunction } from './toolFunctions.js';

import { Color, colorToHex } from '../color.js';

export class ToolManager {
    constructor() {
        if (ToolManager.instance) {
            return ToolManager.instance;
        }
        
        this.tools = {
            gridPoint: new Tools.GridPointTool(),
            gridPen: new Tools.GridPenTool(),

            gridEdge: new Tools.GridEdgeTool(),
            gridEdgePen: new Tools.GridEdgePenTool(),
            gridEdgeTwoPoint: new Tools.GridEdgeTwoPointTool(),//2点
            gridEdgeThreePoint: new Tools.GridEdgeThreePointTool(),//3点
            gridEdgeFourPoint: new Tools.GridEdgeFourPointTool(),//4点
            gridEdgeNPoint: new Tools.GridEdgeNPointTool(),//N点

            gridWidePen: new Tools.GridWidePenTool(),
            gridEraser: new Tools.GridEraserTool(),
            gridLine: new Tools.GridLineTool(),
            gridFill: new Tools.GridFillTool(),         
            eyedropper: new Tools.EyedropperTool(),   
            stamp: new Tools.StampTool(),
            domPicker: new Tools.DOMPickerTool(),

            dragRectPen: new DragGeoTools.DragRectPen(),
            dragRectOutlinePen: new DragGeoTools.DragRectOutlinePen(),
            dragLackCirclePen: new DragGeoTools.DragLackCirclePen(),
            dragCirclePen: new DragGeoTools.DragCirclePen(),
            dragCircleOutlinePen: new DragGeoTools.DragCircleOutlinePen(),
            dragEllipseOutlinePen: new DragGeoTools.DragEllipseOutlinePen(),
            dragEllipsePen: new DragGeoTools.DragEllipsePen(),

            pointSelection: new SelectionTools.PointSelectionTool(),
            penSelection: new SelectionTools.PenSelectionTool(),
            rectangleSelection: new SelectionTools.RectangleSelectionTool(),
            individualSelection: new SelectionTools.IndividualSelectionTool(),
            fillSelection: new SelectionTools.FillSelectionTool(),
            lassoSelection: new SelectionTools.LassoSelectionTool(),        

            zoom: new ViewTools.ZoomTool(),
            pan: new ViewTools.PanTool(),
            rotate: new ViewTools.RotationTool(),

            

            textTool: new TextTools.TextTool(),
            textLayerTool: new TextTools.TextLayerTool(),

            vectorPen: new VectorTools.VectorPenTool(),


            decayPoint: new DecayTools.DecayPointTool(),
            decayPen: new DecayTools.DecayPenTool(),
            gridBrush: new BrushTools.GridBrushTool(),
            rasterBrush: new BrushTools.RasterBrushTool()
        };

        this.currentTool = this.tools.gridPen;        
        this.prevTool = null;

        this.globalFunctions = {};
        this.initGlobalFunctions();
        ToolManager.instance = this;

        //ToolManager.instance = this;の前に配置すると
        //initがToolManagerを呼びだした時にシングルトンが完成せずループする。
        this.currentTool.init();
    }

    static getInstance() {
        if (!ToolManager.instance) {
            ToolManager.instance = new ToolManager();
        }
        return ToolManager.instance;
    }

    initGlobalFunctions(){        

        //this.registerGlobalFunction('pickColor', ToolFunctions.pickColor, 'Pick color from grid');

        // 既存のパン関連の関数登録
        this.registerGlobalFunction('startPan', ViewFunctions.startPan, 'Start panning');
        this.registerGlobalFunction('pan', ViewFunctions.pan, 'Pan the view');
        this.registerGlobalFunction('endPan', ViewFunctions.endPan, 'End panning');

        // ズーム関連の関数登録
        this.registerGlobalFunction('zoomIn', ViewFunctions.zoomIn, 'Zoom in');
        this.registerGlobalFunction('zoomOut', ViewFunctions.zoomOut, 'Zoom out');

        // 回転関連の関数登録
        this.registerGlobalFunction('startRotate', ViewFunctions.startRotate, 'Start rotating');
        this.registerGlobalFunction('rotate', ViewFunctions.rotate, 'Rotate the view');
        this.registerGlobalFunction('endRotate', ViewFunctions.endRotate, 'End rotating');
        
        this.registerGlobalFunction('wheelUpRotate', ViewFunctions.wheelUpRotate, 'wheel rotating');
        this.registerGlobalFunction('wheelDownRotate', ViewFunctions.wheelDownRotate, 'wheel rotating');
    }

    registerGlobalFunction(name, func, description = '') {
        this.globalFunctions[name] = new ToolFunction(name, func, description);
    }

    getGlobalFunction(name) {
        return this.globalFunctions[name];
    }    

    registerTool(tool) {
        this.tools[tool.name] = tool;
    }

    getTool(name) {
        return this.tools[name];
    }
    
    //#region get/set
    
    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
            this.prevTool = this.currentTool;
            this.currentTool.finalize();
            this.tools[toolName].init();
            this.currentTool = this.tools[toolName];
        }
    }

    getCurrentTool() {
        return this.currentTool;
    }

    setCurrentColor(color) {
        this.currentTool.setCurrentColor(color);
    }

    getCurrentColor() {
        return this.currentTool.getCurrentColor();
    }

    getPrevTool(){
        return this.prevTool;
    }

    getPrevColor(){
        return this.prevTool.getCurrentColor();
    }

    //#endregion get/set

    //ハンドラでやってもよいが、拡張考えるならマネージャー
    updateToolButtonStates() {
        const currentTool = this.getCurrentTool().name;
        document.querySelectorAll('.toolSelectButton').forEach(button => {
            const toolName = button.dataset.tool;
            button.classList.toggle('active', toolName === currentTool);
        });
        this.updateCurrentToolDisplay();
    }    

    updateCurrentToolDisplay() {
        const toolInfoElement = document.getElementById('currentToolInfo');
        const toolName = this.currentTool.name;
        const describe = this.currentTool.describe;

        let color = null;
        let colorDisplay = '';
        if(this.currentTool instanceof Tools.BaseColorTool){
            color = this.currentTool.getCurrentColor();
            if (color) {
                colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
                if (color.a !== undefined) {
                    colorDisplay += `, A: ${color.a}`;
                }
            }
        }                

        let html = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Description:</strong> ${describe}<br>
            `;
        
        if(colorDisplay){
            html += `<strong>Color:</strong> ${colorDisplay}`;
        }
        if(color){
            html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
        }

        //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        // const actionTypes = this.currentTool.actionTypes;
        // if(actionTypes){
        //     actionTypes.forEach(actionType => {
        //         html += `
        //             <div>
        //                 <label for="${actionType}Method">${actionType}:</label>
        //                 <select id="${actionType}Method"></select>
        //             </div>
        //         `;
        //     });
        // }

        const actionTypes = this.currentTool.actionTypes;
        if(actionTypes){
            actionTypes.forEach(actionType => {
                const methodName = this.currentTool.actionMethods[actionType]?.name;
                const options = this.currentTool.getMethodOptions(methodName);
                html += `
                    <div>
                        <label for="${actionType}Method">${actionType}:</label>
                        <select id="${actionType}Method"></select>
                        <div id="${actionType}Options"></div>
                    </div>
                `;
            });
        }

        toolInfoElement.innerHTML = html;
        this.setupMethodSelectors(this.currentTool);        
    }    

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }    

    // createOptionsList(tool) {
    //     const options = [];
        
    //     // デフォルトのオプションを追加
    //     options.push(`<option value="">Select a method</option>`);

    //     // ツール固有の関数を追加
    //     for (const [name, func] of Object.entries(tool.functions)) {
    //         options.push(`<option value="${name}">${name} - ${func.description}</option>`);
    //     }
        
    //     // グローバル関数を追加
    //     for (const [name, func] of Object.entries(this.globalFunctions)) {
    //         options.push(`<option value="${name}">${name} - ${func.description} (Global)</option>`);
    //     }
        
    //     return options.join('');
    // }//createOptionsList

    createOptionsList(tool, actionType) {
        const options = [];
        
        // デフォルトのオプションを追加
        options.push(`<option value="">Select a method</option>`);
    
        const currentMethod = tool.actionMethods[actionType];
    
        // ツール固有の関数を追加
        for (const [name, func] of Object.entries(tool.functions)) {
            const selected = currentMethod && currentMethod.name === name ? 'selected' : '';
            options.push(`<option value="${name}" ${selected}>${name} - ${func.description}</option>`);
        }
        
        // グローバル関数を追加
        for (const [name, func] of Object.entries(this.globalFunctions)) {
            const selected = currentMethod && currentMethod.name === name ? 'selected' : '';
            options.push(`<option value="${name}" ${selected}>${name} - ${func.description} (Global)</option>`);
        }
        
        return options.join('');
    }    

    // setupMethodSelectors(tool) {
        
    //     //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        
    //     const actionTypes = tool.actionTypes;
    //     if(!actionTypes){return;}

    //     actionTypes.forEach(actionType => {
    //         const selector = document.getElementById(`${actionType}Method`);
    //         if (selector) {
    //             selector.innerHTML = this.createOptionsList(tool, actionType);
                
    //             selector.addEventListener('change', (e) => {
    //                 if (e.target.value) {
    //                     tool.setActionMethod(actionType, e.target.value);
    //                 } else {
    //                     tool.setActionMethod(actionType, null); // メソッドをクリア
    //                 }
    //             });
    //         }
    //     });        
    // }//setupMethodSelectors

    // setupMethodSelectors(tool) {
    //     const actionTypes = tool.actionTypes;
    //     if(!actionTypes) return;    
    //     actionTypes.forEach(actionType => {
    //         const selector = document.getElementById(`${actionType}Method`);
    //         if (selector) {
    //             selector.innerHTML = this.createOptionsList(tool, actionType);                
    //             selector.addEventListener('change', (e) => {
    //                 if (e.target.value) {
    //                     tool.setActionMethod(actionType, e.target.value);
    //                 } else {
    //                     tool.setActionMethod(actionType, null); // メソッドをクリア
    //                 }
    //             });
    //         }
    //     });        
    // }//setupMethodSelectors
    setupMethodSelectors(tool) {
        const actionTypes = tool.actionTypes;
        if(!actionTypes) return;
        actionTypes.forEach(actionType => {
            const selector = document.getElementById(`${actionType}Method`);
            const optionsContainer = document.getElementById(`${actionType}Options`);
            if (selector) {
                selector.innerHTML = this.createOptionsList(tool, actionType);
                selector.addEventListener('change', (e) => {
                    if (e.target.value) {
                        tool.setActionMethod(actionType, e.target.value);
                        this.setupOptionsUI(tool, e.target.value, optionsContainer);
                    } else {
                        tool.setActionMethod(actionType, null);
                        optionsContainer.innerHTML = '';
                    }
                });
                
                // 初期設定のオプションを表示
                const initialMethod = tool.actionMethods[actionType]?.name;
                if (initialMethod) {
                    this.setupOptionsUI(tool, initialMethod, optionsContainer);
                }
            }
        });
    }

    // setupOptionsUI(tool, methodName, container) {
    //     container.innerHTML = '';
    //     const options = tool.getMethodOptions(methodName);
    //     for (const [key, value] of Object.entries(options)) {
    //         const input = document.createElement('input');
    //         input.type = typeof value === 'number' ? 'number' : 'text';
    //         input.value = value;
    //         input.id = `${methodName}_${key}`;
            
    //         const label = document.createElement('label');
    //         label.htmlFor = input.id;
    //         label.textContent = key;

    //         input.addEventListener('change', (e) => {
    //             const newValue = input.type === 'number' ? parseFloat(e.target.value) : e.target.value;
    //             tool.updateMethodOptions(methodName, { [key]: newValue });
    //         });

    //         container.appendChild(label);
    //         container.appendChild(input);
    //     }
    // }    

 
    //Toolが独自のUIを設定していればそれを使用
    //そうでなければデフォルトのUIを使用
    setupOptionsUI(tool, methodName, container) {
        container.innerHTML = '';
        const options = tool.getMethodOptions(methodName);
        const optionUI = tool.getOptionUI(methodName);
        
        if (optionUI) {
            optionUI(container, options, (newOptions) => {
                tool.updateMethodOptions(methodName, newOptions);
            });
        } else {
            // デフォルトのUI生成（以前の実装）
            for (const [key, value] of Object.entries(options)) {
                const input = document.createElement('input');
                input.type = typeof value === 'number' ? 'number' : 'text';
                input.value = value;
                input.id = `${methodName}_${key}`;
                
                const label = document.createElement('label');
                label.htmlFor = input.id;
                label.textContent = key;

                input.addEventListener('change', (e) => {
                    const newValue = input.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                    tool.updateMethodOptions(methodName, { [key]: newValue });
                });

                container.appendChild(label);
                container.appendChild(input);
            }
        }
    }

}