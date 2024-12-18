// modules/tool/toolManager.js

import * as Tools from './tool.js';
import * as DOMTools from './domTool.js';
import * as GridTools from './gridTool.js';
import * as RasterTools from './rasterTool.js';
import * as SelectionTools from './selectionTool.js';
import * as TextureTools from './textureTool.js';
import * as BrushTools from './brushTool.js';
import * as DecayTools from './decayTool.js';
import * as DragGeoTools from './toolDragGeometory.js';
import * as ViewTools from './viewTool.js';

import * as TextTools from '../board/text/textTool.js';
import * as VectorTools from '../board/vector/vectorTool.js';

import { ViewFunctions } from './toolFunctions.js';
import { ToolFunction } from './toolFunctions.js';

import { Color, colorToPicker } from '../color.js';

export class ToolManager {
    constructor() {
        if (ToolManager.instance) {
            return ToolManager.instance;
        }
        
        this.tools = {
            gridPoint: new GridTools.GridPointTool(),
            gridPen: new GridTools.GridPenTool(),

            gridEdge: new GridTools.GridEdgeTool(),
            gridEdgePen: new GridTools.GridEdgePenTool(),
            gridEdgeTwoPoint: new GridTools.GridEdgeTwoPointTool(),//2点
            gridEdgeThreePoint: new GridTools.GridEdgeThreePointTool(),//3点
            gridEdgeFourPoint: new GridTools.GridEdgeFourPointTool(),//4点
            gridEdgeNPoint: new GridTools.GridEdgeNPointTool(),//N点

            gridWidePen: new GridTools.GridWidePenTool(),
            gridEraser: new GridTools.GridEraserTool(),
            gridLine: new GridTools.GridLineTool(),
            gridFill: new GridTools.GridFillTool(),         
            eyedropper: new Tools.EyedropperTool(),   
            stamp: new Tools.StampTool(),
            domPicker: new DOMTools.DOMPickerTool(),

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


            rasterPen: new RasterTools.RasterPenTool(),
            rasterEraser: new RasterTools.RasterEraserTool(),
            rasterBrush: new RasterTools.RasterBrushTool(),
            textureBrush: new TextureTools.TextureBrushTool(),

            vectorPen: new Tools.VectorPenTool(),
            vectorShape: new Tools.VectorShapeTool(),

        };

        this.currentTool = this.tools.gridPen;        
        this.prevTool = null;

        this.globalFunctions = {};
        this.initGlobalFunctions();
        ToolManager.instance = this;


        //this.toolOptions = new Map(); // ツールの設定を保存するMap      
        this.toolOptions = {};
        //this.initializeToolOptions();        


        //console.log('toolmanager_constructor');

        //操作に紐付いたハンドラ
        this.toolFunctions = {};
        //ツールとメソッド（2値）に紐付いたハンドラ
        this.toolFunctionOptions = {};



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

    getTotalOptions(tool, methodname){
        //return {...this.getToolOptions(tool)||{}, ...this.getMethodOptions(tool, methodname)||{}};

        const toolOptions = this.getToolOptions(tool);
        const methodOptions = this.getMethodOptions(tool, methodname);
        
        return {
            ...(toolOptions && typeof toolOptions === 'object' ? toolOptions : {}),
            ...(methodOptions && typeof methodOptions === 'object' ? methodOptions : {})
        };        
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

        // console.log('toolmanager_setToolOptionsByName');
        // console.log(toolName);
        // console.log(toolOptions);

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
        const methodMap = this.toolFunctionOptions[tool.name];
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

        // console.log('setMethodOptions');
        // console.log(this);
        // console.log(this.toolFunctionOptions);
        // console.log(tool);

        let methodMap = this.toolFunctionOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolFunctionOptions[tool.name] = methodMap;
            //console.log(`Created new tool "${toolName}".`);
        }

        methodMap[methodName] = newOptions;        
    }    

    //既存の参照にあるオブジェクトを上書き
    assignMethodOptions(tool, methodName, newOptions) {
        let methodMap = this.toolFunctionOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolFunctionOptions[tool.name] = methodMap;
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

        console.log('spreadMergeMethodOptions',tool);
        console.log('spreadMergeMethodOptions',methodName);
        console.log('spreadMergeMethodOptions',newOptions);        

        let methodMap = this.toolFunctionOptions[tool.name];
        // ツールが存在しない場合は新しく作成
        if (!methodMap) {
            methodMap = {};
            this.toolFunctionOptions[tool.name] = methodMap;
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
        
        console.log('updatedOptions',updatedOptions);  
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
            //this.updateToolOptionsUI(toolName);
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
    
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToPicker(color);
        }
    }    

    updateCurrentToolDisplay() {

        //console.log('updateCurrentToolDisplay');

        //DOMのガワのみ
        const toolInfoElement = document.getElementById('currentToolInfo');
        //DOMの中身
        let html = this.makeDisplayDOM();        
        toolInfoElement.innerHTML = html;

        // ツールオプション
        this.updateToolOptionsUI(this.currentTool.name);

        // 操作に紐付いたハンドラごとのオプション
        // アクション毎のfunctionセレクタを作成
        this.setupFunctionSelectors(this.currentTool);
    }   

    makeDisplayDOM(){
        const toolName = this.currentTool.name;
        const describe = this.currentTool.describe;

        let html = '';

        // toolInfoのDOM
        html += `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Description:</strong> ${describe}<br>
        `;
    
        if (this.currentTool instanceof Tools.BaseColorTool) {
            const color = this.currentTool.getCurrentColor();
            if (color) {
                const colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})${color.a !== undefined ? `, A: ${color.a}` : ''}`;
                html += `<strong>Color:</strong> ${colorDisplay}<br>`;
                html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
            }
        }

        // toolOption用のDOM
        html += `
            <div id="toolOptionsWrapper" style="border: 1px solid black; padding: 10px; margin-top: 10px;">
                <h4 style="margin: 0; padding: 0;">Tool Options</h4>
                <div id="toolOptionsContainer"></div>
            </div>
        `;        

        // ハンドラOption用のDOM
        const actionTypes = this.currentTool.actionTypes;
        if (actionTypes) {
            html += `
                <div 
                    id="actionOptionsWrapper"
                    style="display: flex;
                     flex-direction: column;
                      border: 1px solid black;
                      padding: 10px;
                      margin-top: 10px;">
                
                <h4 style="margin: 0; padding: 0;">Action Options</h4>`;

            //ハンドラオプション毎の入れ物DOM作成
            actionTypes.forEach(actionType => {
                const methodName = this.currentTool.actionMethods[actionType]?.name;
                html += `
                    <div>
                        <label for="${actionType}Method">${actionType}:</label>
                        <select id="${actionType}Method"></select>
                        <div id="${actionType}Options" style="display: flex; flex-direction: column;border: 1px solid black;"></div>                        
                    </div>
                `;
            });

            //actionOptionsWrapperを閉じる
            html += `</div>`;
        }

        return html;
    }

    updateToolOptionsUI(toolName) {
        const toolOptionsContainer = document.getElementById('toolOptionsContainer');

        //こいつ消し過ぎ
        //この関数使うのはupdateCurrentToolDisplayなので既に新規作成である。
        //toolOptionsContainer.innerHTML = ''; // Clear previous settings

        //以下、toolからUI呼び出してcontainerにappendChild
        //EdgeMethodの初期値がLineなのか？html消すとそれに戻っちゃう。

        const tool = this.tools[toolName];
        if (tool && tool.getToolOptionsUI) {
            const toolOptions = this.toolOptions[toolName]||{};            
            tool.getToolOptionsUI(toolOptionsContainer, toolOptions, (newOptions) => {   
                
                // console.log('toolmanager_getToolOptionsUI');
                // console.log(this);
                // console.log(tool);
                // console.log(toolOptions);
                // console.log(newOptions);
                

                this.spreadMergeToolOptions(tool, newOptions);

                //呼ばないかんのはわかるが、
                //呼ばなかった時のバグり方が意味わからん
                //spreadMergeToolOptionsのみだと、toolManagerのoptionsは更新されるが
                //DOMのハンドラ内の値は古いまま保持される？

                //ハンドラ内で都度新しいOptionsを呼び出すか

                //Optionsを変更した場合（上記spreadMergeToolOptions）
                //ハンドラを再構築してそれらのOptionsを最新にする必要がある。

                //オートは危険
                //this.updateCurrentToolDisplay();
            });
        }
    }

    //入力操作（アクション）毎に作成されたセレクタに対して
    //リスト（接続されるfunction==ハンドラのリスト）をセットアップ
    setupFunctionSelectors(tool) {
        
        //可能な操作
        const actionTypes = tool.actionTypes;
        
        if(!actionTypes) return;
        actionTypes.forEach(actionType => {
            const handlerSelector = document.getElementById(`${actionType}Method`);
            const optionsContainer = document.getElementById(`${actionType}Options`);
            if (handlerSelector) {

                // セレクタの選択肢一つ毎に、それ用のoption設定が接続される。
                // セレクタの選択肢のことをoptionと言うので、以下それと区別するため
                // セレクタの選択肢のことは選択肢という。

                // まず選択肢DOMつくる。
                handlerSelector.innerHTML = this.createSelecterItemsList(tool, actionType);

                // セレクタのchangeイベント
                // changeした時の接続
                handlerSelector.addEventListener('change', (e) => {
                    if (e.target.value) {

                        //最終的にやってるのはこれ。
                        //操作と関数の再接続
                        tool.setActionMethod(actionType, e.target.value);
                        //this.updateFunctionOptionsUI(tool, e.target.value, optionsContainer);
                        const toolManager = ToolManager.getInstance();
                        toolManager.updateFunctionOptionsUI(tool, e.target.value, optionsContainer);

                    } else {
                        tool.setActionMethod(actionType, null);
                        optionsContainer.innerHTML = '';
                    }
                });
                
                // 最初の接続
                // 選択肢に紐付いた初期設定のオプションを表示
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
            
            //${selected} : htmlブール属性
            //${name} - ${func.description} : 表示テキスト
            const selected = currentFunction && currentFunction.name === name ? 'selected' : '';
            selecterItems.push(`<option value="${name}" ${selected}>${name} - ${func.description}</option>`);
        }
        
        // グローバル関数を追加
        for (const [name, func] of Object.entries(this.globalFunctions)) {
            const selected = currentFunction && currentFunction.name === name ? 'selected' : '';
            selecterItems.push(`<option value="${name}" ${selected}>${name} - ${func.description} (Global)</option>`);
        }
        
        //join : 配列の要素を指定した区切り文字で結合した文字列を返す。
        //この場合空文字。区切り文字無し。
        return selecterItems.join('');
    }    

    //Toolがハンドラのオプションごとに独自のUIを設定していればそれを使用
    //そうでなければデフォルトのUIを使用
    updateFunctionOptionsUI(tool, methodName, optionsContainer) {
        optionsContainer.innerHTML = '';
        const functionOptions = tool.getFunctionOptions(methodName);
        const functionOptionsUI = tool.getFunctionOptionsUI(methodName);
        
        if (functionOptionsUI) {
            functionOptionsUI(optionsContainer, functionOptions, (newFunctionOptions) => {

                //ここはoption更新callback

                //Toolで設定されたUIは、今この部分のcallbackにUIで変更された
                //optionオブジェクトを投げる。ここではtoolに対してそのまま
                //updateFunctionOptionsを適用する。
                //Tool側はもってない情報を引数に取る関数を返すことで
                //例えばcontainerのことを知らなくても知ってるやつにまかすことができる。

                //optionの上書き
                //BaseTool.updateFunctionOptions(functionName, newFunctionOptions)
                //tool.assignFunctionOptions(methodName, newOptions);

                //tool.spreadMergeFunctionOptions(methodName, newFunctionOptions);

                this.spreadMergeMethodOptions(tool, methodName, newFunctionOptions);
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
                    
                    //tool.spreadMergeFunctionOptions(methodName, { [key]: newValue });
                    //tool.assignFunctionOptions(methodName, { [key]: newValue });

                    this.spreadMergeMethodOptions(tool, methodName, { [key]: newValue });

                });

                optionsContainer.appendChild(label);
                optionsContainer.appendChild(input);
            }
        }
    }




}