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


        //this.toolOptions = new Map(); // ツールの設定を保存するMap      
        this.toolOptions = {};
        //this.initializeToolOptions();        


        console.log('toolmanager_constructor');

        //操作に紐付いたハンドラ
        this.toolFunctions = {};
        //ツールとメソッド（2値）に紐付いたハンドラ
        this.toolMethodOptions = {};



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


    //#region ToolOptions

    //tool毎の設定を保存
    // initializeToolOptions() {
    //     for (const [toolName, tool] of Object.entries(this.tools)) {
    //         //tool側が設定を持ってる場合
    //         if (tool.getToolOptions) {
    //             // Map
    //             // this.toolOptions.set(toolName, tool.getToolOptions());

    //             this.toolOptions[toolName] = tool.getToolOptions();
    //         }
    //     }
    // }    

    getToolOptions(tool){

        // Mapの場合
        //return this.toolOptions.get(tool.name)||{};

        return this.toolOptions[tool.name]||{}
    }

    getToolOptionsByName(toolName){
        return this.toolOptions[toolName]||{}
    }    

    //完全なる置換、換装
    setToolOptions(tool, toolOptions) {

        // Mapの場合
        // tool.nameをキーとして、toolOptionsを保存する
        // this.toolOptions.set(tool.name, toolOptions);

        this.toolOptions[tool.name] = toolOptions;

        // // 既存のオプションを取得し、スプレッド構文で新しいオプションを上書き
        // const existingOptions = this.toolOptions[tool.name] || {};
        // const updatedOptions = { ...existingOptions, ...toolOptions };
        
        // // 更新したオプションを設定
        // this.toolOptions[tool.name] = updatedOptions;        
    }

    setToolOptionsByName(toolName, toolOptions) {

        console.log('toolmanager_setToolOptionsByName');
        console.log(toolName);
        console.log(toolOptions);

        this.toolOptions[toolName] = toolOptions;     
    }    

    //その参照にあるオブジェクトに対して上書き
    assignToolOptions(tool, newOptions) {
        Object.assign(this.toolOptions[tool.name], newOptions);        
    }    

    //上書きした新規オブジェクトで置換
    spreadMergeToolOptions(tool, newOptions) {
        this.toolOptions[tool.name] = { ...this.toolOptions[tool.name]||{}, ...newOptions };        
    }        

    //#endregion ToolOptions

    //#region ToolFunctions

    getToolFunctions(tool){
        return this.toolFunctions[tool.name]||{};
    }

    setToolFunctions(tool, newFunction){
        this.toolFunctions[tool.name] = newFunction;
    }

    //#endregion ToolFunctions

    //#region MethodOptions

    getMethodOptions(tool, methodName) {
        const methodMap = this.toolMethodOptions[tool.name];
        if (!methodMap) {
            console.error(`Tool "${tool.name}" not found.`);
            return null;
        }
    
        const options = methodMap[methodName];
        if (!options) {
            console.error(`Method "${methodName}" not found in tool "${tool.name}".`);
            return null;
        }
    
        return options;
    }    

    //完全なるオブジェクトの換装
    setMethodOptions(tool, methodName, newOptions) {

        console.log('setMethodOptions');
        console.log(this);
        console.log(this.toolMethodOptions);
        console.log(tool);

        let methodMap = this.toolMethodOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolMethodOptions[tool.name] = methodMap;
            //console.log(`Created new tool "${toolName}".`);
        }

        methodMap[methodName] = newOptions;        
    }    

    //既存の参照にあるオブジェクトを上書き
    assignMethodOptions(tool, methodName, newOptions) {
        let methodMap = this.toolMethodOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolMethodOptions[tool.name] = methodMap;
            //console.log(`Created new tool "${toolName}".`);
        }
        // 既存のオプションを取得し、スプレッド構文で新しいオプションを上書き
        const existingOptions = methodMap[methodName] || {};
        Object.assign(existingOptions, newOptions);
                
        // 更新したオプションを設定(assignなら不要)
        // methodMap[methodName] = existingOptions;                
    }

    //新規オブジェクトを上書き作成して換装
    spreadMergeMethodOptions(tool, methodName, newOptions) {
        let methodMap = this.toolMethodOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolMethodOptions[tool.name] = methodMap;
            //console.log(`Created new tool "${toolName}".`);
        }
    
        //これだとオブジェクトごと換装
        //methodMap.set(methodName, options);
        //console.log(`Options set for tool "${toolName}" and method "${methodName}".`);

        // 既存のオプションを取得し、スプレッド構文で新しいオプションを上書き
        const existingOptions = methodMap[methodName] || {};
        const updatedOptions = { ...existingOptions, ...newOptions };
        
        // 更新したオプションを設定
        methodMap[methodName] = updatedOptions;
        //console.log(`Options set for tool "${toolName}" and method "${methodName}".`);        
    }    

    //#endregion MethodOptions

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
    
    // setCurrentTool(toolName) {
    //     if (this.tools[toolName]) {
    //         this.prevTool = this.currentTool;
    //         this.currentTool.finalize();
    //         this.tools[toolName].init();
    //         this.currentTool = this.tools[toolName];
    //     }
    // }

    getCurrentTool() {
        return this.currentTool;
    }

    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
            this.prevTool = this.currentTool;
            this.currentTool.finalize();
            this.tools[toolName].init();
            this.currentTool = this.tools[toolName];
            this.updateCurrentToolDisplay();
            this.updateToolOptionsUI(toolName);
        }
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

    // updateCurrentToolDisplay() {
    //     const toolInfoElement = document.getElementById('currentToolInfo');
    //     const toolName = this.currentTool.name;
    //     const describe = this.currentTool.describe;

    //     let color = null;
    //     let colorDisplay = '';
    //     if(this.currentTool instanceof Tools.BaseColorTool){
    //         color = this.currentTool.getCurrentColor();
    //         if (color) {
    //             colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
    //             if (color.a !== undefined) {
    //                 colorDisplay += `, A: ${color.a}`;
    //             }
    //         }
    //     }                

    //     let html = `
    //         <strong>Current Tool:</strong> ${toolName}<br>
    //         <strong>Description:</strong> ${describe}<br>
    //         `;
        
    //     if(colorDisplay){
    //         html += `<strong>Color:</strong> ${colorDisplay}`;
    //     }
    //     if(color){
    //         html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
    //     }

    //     //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
    //     // const actionTypes = this.currentTool.actionTypes;
    //     // if(actionTypes){
    //     //     actionTypes.forEach(actionType => {
    //     //         html += `
    //     //             <div>
    //     //                 <label for="${actionType}Method">${actionType}:</label>
    //     //                 <select id="${actionType}Method"></select>
    //     //             </div>
    //     //         `;
    //     //     });
    //     // }

    //     const actionTypes = this.currentTool.actionTypes;
    //     if(actionTypes){
    //         actionTypes.forEach(actionType => {
    //             const methodName = this.currentTool.actionMethods[actionType]?.name;
    //             const options = this.currentTool.getMethodOptions(methodName);
    //             html += `
    //                 <div>
    //                     <label for="${actionType}Method">${actionType}:</label>
    //                     <select id="${actionType}Method"></select>
    //                     <div id="${actionType}Options"></div>
    //                 </div>
    //             `;
    //         });
    //     }

    //     toolInfoElement.innerHTML = html;
    //     this.setupMethodSelectors(this.currentTool);        
    // }    

    // updateCurrentToolDisplay() {
    //     const toolInfoElement = document.getElementById('currentToolInfo');
    //     const toolName = this.currentTool.name;
    //     const describe = this.currentTool.describe;

    //     let color = null;
    //     let colorDisplay = '';

    //     //1.標準の情報を表示
    //     if(this.currentTool instanceof BaseColorTool){
    //         color = this.currentTool.getCurrentColor();
    //         if (color) {
    //             colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
    //             if (color.a !== undefined) {
    //                 colorDisplay += `, A: ${color.a}`;
    //             }
    //         }
    //     }                

    //     let html = `
    //         <strong>Current Tool:</strong> ${toolName}<br>
    //         <strong>Description:</strong> ${describe}<br>
    //         `;
        
    //     if(colorDisplay){
    //         html += `<strong>Color:</strong> ${colorDisplay}`;
    //     }
    //     if(color){
    //         html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
    //     }

    //     // 2.ツール固有の設定UIを追加
    //     if (this.currentTool.createSettingsUI) {
    //         const settingsContainer = document.createElement('div');
    //         settingsContainer.id = 'toolSpecificSettings';
    //         toolInfoElement.appendChild(settingsContainer);
    //         this.currentTool.createSettingsUI(settingsContainer, this.currentTool.getToolOptions(), (newSettings) => {
    //             this.currentTool.applyToolOptions(newSettings);
    //         });
    //     }

    //     //3.アクション（入力デバイスに可能な操作）に応じたハンドラのセレクタ
    //     const actionTypes = this.currentTool.actionTypes;
    //     if(actionTypes){
    //         actionTypes.forEach(actionType => {
    //             const methodName = this.currentTool.actionMethods[actionType]?.name;
    //             const options = this.currentTool.getMethodOptions(methodName);
    //             html += `
    //                 <div>
    //                     <label for="${actionType}Method">${actionType}:</label>
    //                     <select id="${actionType}Method"></select>
    //                     <div id="${actionType}Options"></div>
    //                 </div>
    //             `;
    //         });
    //     }

    //     toolInfoElement.innerHTML = html;
    //     this.setupMethodSelectors(this.currentTool);
        

    // }    

    // updateCurrentToolDisplay() {
    //     const toolInfoElement = document.getElementById('currentToolInfo');
    //     const toolName = this.currentTool.name;
    //     const describe = this.currentTool.describe;

    //     let html = `
    //         <strong>Current Tool:</strong> ${toolName}<br>
    //         <strong>Description:</strong> ${describe}<br>
    //     `;

    //     if (this.currentTool instanceof Tools.BaseColorTool) {
    //         const color = this.currentTool.getCurrentColor();
    //         if (color) {
    //             const colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})${color.a !== undefined ? `, A: ${color.a}` : ''}`;
    //             html += `<strong>Color:</strong> ${colorDisplay}`;
    //             html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
    //         }
    //     }

    //     const actionTypes = this.currentTool.actionTypes;
    //     if (actionTypes) {
    //         actionTypes.forEach(actionType => {
    //             const methodName = this.currentTool.actionMethods[actionType]?.name;
    //             html += `
    //                 <div>
    //                     <label for="${actionType}Method">${actionType}:</label>
    //                     <select id="${actionType}Method"></select>
    //                     <div id="${actionType}Options"></div>
    //                 </div>
    //             `;
    //         });
    //     }

    //     html += '<div id="toolOptionsContainer"></div>';

    //     toolInfoElement.innerHTML = html;
        
    //     //アクション毎のfunctionセレクタを作成
    //     //functionに紐付いたoptionsもここで作成される。
    //     this.setupFunctionSelectors(this.currentTool);
    // }



    updateCurrentToolDisplay() {
        const toolInfoElement = document.getElementById('currentToolInfo');
        const toolName = this.currentTool.name;
        const describe = this.currentTool.describe;
    
        let html = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Description:</strong> ${describe}<br>
        `;
    
        if (this.currentTool instanceof Tools.BaseColorTool) {
            const color = this.currentTool.getCurrentColor();
            if (color) {
                const colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})${color.a !== undefined ? `, A: ${color.a}` : ''}`;
                html += `<strong>Color:</strong> ${colorDisplay}`;
                html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
            }
        }
    
        //ここまで表示用DOM

        //tool用のDOM
        // html += '<div id="toolOptionsContainer"></div>';

        html += `
        <div id="toolOptionsWrapper" style="border: 1px solid black; padding: 10px; margin-top: 10px;">
            <h4 style="margin: 0; padding: 0;">Tool Options</h4>
            <div id="toolOptionsContainer"></div>
        </div>
    `;

        // ハンドラ用のDOM
        // const actionTypes = this.currentTool.actionTypes;
        // if (actionTypes) {
        //     actionTypes.forEach(actionType => {
        //         const methodName = this.currentTool.actionMethods[actionType]?.name;
        //         html += `
        //             <div>
        //                 <label for="${actionType}Method">${actionType}:</label>
        //                 <select id="${actionType}Method"></select>
        //                 <div id="${actionType}Options"></div>
        //             </div>
        //         `;
        //     });
        // }

        // ハンドラ用のDOM
        const actionTypes = this.currentTool.actionTypes;
        if (actionTypes) {
            html += `<div id="actionOptionsWrapper" style="border: 1px solid black; padding: 10px; margin-top: 10px;">
                        <h4 style="margin: 0; padding: 0;">Action Options</h4>`;
            actionTypes.forEach(actionType => {
                const methodName = this.currentTool.actionMethods[actionType]?.name;
                html += `
                    <div>
                        <label for="${actionType}Method">${actionType}:</label>
                        <select id="${actionType}Method"></select>
                        <div id="${actionType}Options"></div>
                    </div>
                `;
            });
            html += `</div>`;
        }
    
        toolInfoElement.innerHTML = html;

        //ここまでDOMの入れ物。
        
  
        // ツール固有の設定UIを追加

        // Map用
        // const toolOptionsContainerDOM = document.getElementById('toolOptionsContainer');
        // if (this.currentTool.getToolOptionsUI) {
        //     const toolOptions = this.toolOptions.get(this.currentTool.name) || this.currentTool.getToolOptions();
        //     this.currentTool.getToolOptionsUI(toolOptionsContainerDOM, toolOptions, (newOptions) => {
        //         this.toolOptions.set(this.currentTool.name, newOptions);
        //         this.currentTool.applyToolOptions(newOptions);
        //     });
        // }




        // const toolOptionsContainerDOM = document.getElementById('toolOptionsContainer');
        // if (this.currentTool.getToolOptionsUI) {

        //     const toolOptions = this.toolOptions[this.currentTool.name]||{};
        //     //const toolOptions = this.toolOptions[this.currentTool.name] || this.currentTool.getToolOptions();
            
        //     this.currentTool.getToolOptionsUI(toolOptionsContainerDOM, toolOptions, (newOptions) => {
        //         this.toolOptions[this.currentTool.name] = newOptions;
        //         //this.currentTool.spreadMergeToolOptions(newOptions);
        //     });
        // }

        this.updateToolOptionsUI(this.currentTool.name);

        // アクション毎のfunctionセレクタを作成
        this.setupFunctionSelectors(this.currentTool);
                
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





    //入力操作毎にDOMを作成する
    setupFunctionSelectors(tool) {
        const actionTypes = tool.actionTypes;
        if(!actionTypes) return;
        actionTypes.forEach(actionType => {
            const selector = document.getElementById(`${actionType}Method`);
            const optionsContainer = document.getElementById(`${actionType}Options`);
            if (selector) {
                selector.innerHTML = this.createSelecterItemsList(tool, actionType);
                selector.addEventListener('change', (e) => {
                    if (e.target.value) {

                        //最終的にやってるのはこれ。
                        //操作と関数の再接続
                        tool.setActionMethod(actionType, e.target.value);
                        this.updateFunctionOptionsUI(tool, e.target.value, optionsContainer);

                    } else {
                        tool.setActionMethod(actionType, null);
                        optionsContainer.innerHTML = '';
                    }
                });
                
                // 初期設定のオプションを表示
                const initialMethod = tool.actionMethods[actionType]?.name;
                if (initialMethod) {
                    this.updateFunctionOptionsUI(tool, initialMethod, optionsContainer);
                }
            }
        });
    }
    //セレクターのリストItemを作成
    createSelecterItemsList(tool, actionType) {
        const selecterItems = [];
        
        // デフォルトのオプションを追加
        selecterItems.push(`<option value="">Select a method</option>`);
    
        const currentFunction = tool.actionMethods[actionType];
    
        // ツール固有の関数を追加
        for (const [name, func] of Object.entries(tool.functions)) {
            const selected = currentFunction && currentFunction.name === name ? 'selected' : '';
            selecterItems.push(`<option value="${name}" ${selected}>${name} - ${func.description}</option>`);
        }
        
        // グローバル関数を追加
        for (const [name, func] of Object.entries(this.globalFunctions)) {
            const selected = currentFunction && currentFunction.name === name ? 'selected' : '';
            selecterItems.push(`<option value="${name}" ${selected}>${name} - ${func.description} (Global)</option>`);
        }
        
        return selecterItems.join('');
    }    



    updateToolOptionsUI(toolName) {
        const toolOptionsContainer = document.getElementById('toolOptionsContainer');
        toolOptionsContainer.innerHTML = ''; // Clear previous settings

        const tool = this.tools[toolName];
        if (tool && tool.getToolOptionsUI) {
            const toolOptions = this.toolOptions[toolName]||{};

            console.log('toolManager_updateToolOptionsUI');
            console.log(toolOptions);

            tool.getToolOptionsUI(toolOptionsContainer, toolOptions, (newOptions) => {                

                console.log('toolManager_updatecallback');
                console.log(toolOptions);
                console.log(newOptions);
                console.log(this);

                this.spreadMergeToolOptions(tool, newOptions);


                //tool.spreadMergeToolOptions(newOptions);


            });
        }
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



    //Toolがハンドラのオプションごとに独自のUIを設定していればそれを使用
    //そうでなければデフォルトのUIを使用
    updateFunctionOptionsUI(tool, methodName, container) {
        container.innerHTML = '';
        const functionOptions = tool.getFunctionOptions(methodName);
        const functionOptionsUI = tool.getFunctionOptionsUI(methodName);
        
        if (functionOptionsUI) {
            functionOptionsUI(container, functionOptions, (newOptions) => {

                //Toolで設定されたUIは、今この部分のcallbackにUIで変更された
                //optionオブジェクトを投げる。ここではtoolに対してそのまま
                //updateFunctionOptionsを適用する。
                //Tool側はもってない情報を引数に取る関数を返すことで
                //例えばcontainerのことを知らなくても知ってるやつにまかすことができる。

                //optionの上書き
                //BaseTool.updateFunctionOptions(functionName, newFunctionOptions)
                //tool.assignFunctionOptions(methodName, newOptions);

                tool.spreadMergeFunctionOptions(methodName, newOptions);
            });
        } else {
            // デフォルトのUI生成（以前の実装）
            for (const [key, value] of Object.entries(functionOptions)) {
                const input = document.createElement('input');
                input.type = typeof value === 'number' ? 'number' : 'text';
                input.value = value;
                input.id = `${methodName}_${key}`;
                
                const label = document.createElement('label');
                label.htmlFor = input.id;
                label.textContent = key;

                input.addEventListener('change', (e) => {
                    const newValue = input.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                    
                    tool.spreadMergeToolOptionsFunctionOptions(methodName, { [key]: newValue });
                    //tool.assignFunctionOptions(methodName, { [key]: newValue });

                });

                container.appendChild(label);
                container.appendChild(input);
            }
        }
    }

}