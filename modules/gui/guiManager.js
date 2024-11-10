// gui.js

import { WindowManager } from './windowManager.js';
import { ViewManager } from '../manager/viewManager.js';
import { BoardManager } from '../board/layerBoard/boardManager.js';

export class GUIManager {
    constructor() {
        if (GUIManager.instance) {
            return GUIManager.instance;
        }
        GUIManager.instance = this;
        this.windowManager = WindowManager.getInstance();
    }

    static getInstance() {
        if (!GUIManager.instance) {
            GUIManager.instance = new GUIManager();
        }
        return GUIManager.instance;
    }

    createInitialBoards() {
        const boardManager = BoardManager.getInstance();
        const lbfactory = boardManager.layerBoardFactory;
        let x = 200, y = 20;
        const canvasWidth = 400, canvasHeight = 400;
        const rowCount = 20, colCount = 20;
    
        const { gridBoard, window: gridWindow } = lbfactory.createGridWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            rowCount:rowCount, colCount:colCount, 
            name:'initialGridContainer', groupName:'initialContainers'});
        gridBoard.draw();
        x += 20; y += 20;
    
        const { paletteBoard, window: paletteWindow } = lbfactory.createPaletteWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            colorCount:rowCount * colCount,
            name:'initialPaletteContainer', groupName:'initialContainers'});
        paletteBoard.draw();
        x += 20; y += 20;
    
        const { rasterBoard, window: canvasWindow } = lbfactory.createRasterWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            name:'initialCanvasContainer', groupName:'initialContainers'});
        rasterBoard.draw();
        x += 20; y += 20;
    
        const { vectorBoard, window: vectorWindow } = lbfactory.createVector2DWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            name:'initialVectorContainer', groupName:'initialContainers'});
        vectorBoard.draw();
        x += 20; y += 20;
    
        const { threeDBoard, window: threeDWindow } = lbfactory.createThreeDWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            name:'initial3dContainer', groupName:'initialContainers'});
        threeDBoard.draw();
        x += 20; y += 20;
    
        const { textBoard, window: textWindow } = lbfactory.createTextWithWindow({
            x:x, y:y,
            canvasWidth:canvasWidth, canvasHeight:canvasHeight,
            name:'initialTextContainer', groupName:'initialContainers'});
        textBoard.draw();
    
        BoardManager.getInstance().updateDOM();
        ViewManager.getInstance().updateViewportInfo(BoardManager.getInstance().getCurrentBoard());
    }

    initializeDOMGUI() {

        //createWindowForElementById(elementId, windowName, title, x = 0, y = 0, width = 400, height = 400) {

        //createWindowForElement(elementId, title)
        // this.createWindowForElementById({elementId : 'guiControls', windowName : 'guiControls', title : 'GUI Controls', groupName : 'domgui' });
        // this.createWindowForElementById('inputControls', 'inputControls', 'Input Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('outputControls', 'outputControlsg', 'Output Controls', { groupName : 'domgui' });

        // //this.createWindowForElementById('initialGridContainer', 'Grid');
        // this.createWindowForElementById('primitivePaletteContainer', 'primitivePaletteContainer', 'Primitive Palette');
        
        // this.createWindowForElementById('viewControls', 'viewControls', 'View Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('layerControls', 'layerControls', 'Layer Controls', { groupName : 'domgui' });        
        // this.createWindowForElementById('gridControls', 'gridControls', 'Grid Controls', { groupName : 'domgui' });

        // this.createWindowForElementById('paletteControls', 'paletteControls', 'Palette Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('toolControls', 'toolControls', 'Tool Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('processingControls', 'processingControls', 'Processing Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('transformControls', 'transformControls', 'Transform Controls', { groupName : 'domgui' });

        // this.createWindowForElementById('textControls', 'textControls', 'Text Controls', { groupName : 'domgui' });
        // this.createWindowForElementById('vectorControls', 'vectorControls', 'Vector Controls', { groupName : 'domgui' });

        this.createWindowForElementById({elementId: 'guiControls', windowName: 'guiControls', title: 'GUI Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'inputControls', windowName: 'inputControls', title: 'Input Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'outputControls', windowName: 'outputControls', title: 'Output Controls', groupName: 'domgui' });
        

        //primitivePaletteはBoardじゃなくてDOMのかたまり

        // this.createWindowForElementById({elementId: 'initialGridContainer', windowName: 'Grid'});
        const primPaletteWindow = this.createWindowForElementById({elementId: 'primitivePaletteContainer', windowName: 'primitivePaletteContainer', title: 'Primitive Palette' });
        console.log(primPaletteWindow.id);
        // primPaletteWindow.id += '_primitive';
        // console.log(primPaletteWindow.id);
        this.windowManager.addWindowToGroup(primPaletteWindow, 'initialContainers');
        
        this.createWindowForElementById({elementId: 'viewControls', windowName: 'viewControls', title: 'View Controls', groupName: 'domgui' });
        
        this.createWindowForElementById({elementId: 'boardControls', windowName: 'boardControls', title: 'Board Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'layerControls', windowName: 'layerControls', title: 'Layer Controls', groupName: 'domgui' });


        this.createWindowForElementById({elementId: 'gridControls', windowName: 'gridControls', title: 'Grid Controls', groupName: 'domgui' });
        
        this.createWindowForElementById({elementId: 'paletteControls', windowName: 'paletteControls', title: 'Palette Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'toolControls', windowName: 'toolControls', title: 'Tool Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'processingControls', windowName: 'processingControls', title: 'Processing Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'transformControls', windowName: 'transformControls', title: 'Transform Controls', groupName: 'domgui' });
        
        this.createWindowForElementById({elementId: 'textControls', windowName: 'textControls', title: 'Text Controls', groupName: 'domgui' });
        this.createWindowForElementById({elementId: 'vectorControls', windowName: 'vectorControls', title: 'Vector Controls', groupName: 'domgui' });
        

        this.defaultAlign();
    }

    defaultAlign(){
        this.windowManager.arrangeWindowsVerticallyFolded(
            ['guiControls', 'inputControls','outputControls','viewControls','boardControls', 'layerControls','gridControls',
             'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'],
            {originX:0,originY:0,width:200});
        // this.windowManager.arrangeWindowsHorizontally(
        //     ['guiControls', 'initialGridContainer', 'primitivePaletteContainer']);

        this.windowManager.dockWindowsVertically(
            ['guiControls', 'inputControls','outputControls','viewControls','boardControls','layerControls','gridControls',
                'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'])
        // this.windowManager.dockWindowsHorizontally(
        //     ['inputControls', 'gridContainer', 'paletteContainer']);


        this.windowManager.arrangeGroup(
            'initialContainers',
             {direction: 'horizontal', 
             originX:200, originY:0, 
             width:200, height:200, 
             gap:0, folded:false, 
             col:4
            });

    }

    createWindowForElementById({
        elementId,
        windowName,
        title,
        groupName,
        x = 0,
        y = 0, 
        width = 400,
        height = 400
    }={}) {

        //elementは基本的にはcontainerのdiv要素
        //(DOM)container.id===(Class)window.idとなる。
        //window.idはalignなどで用いる。
        const element = document.getElementById(elementId);        
        if (element) {

            const window = this.windowManager.createWindow({
                x:x, 
                y:y, 
                width:width,
                height:height,
                name:windowName,
                groupName:groupName
            });
            window.setTitle(title);
            window.setContent(element);
            return window;
        }else{
            console.error(`Element with id "${elementId}" not found.`);
        }
        return null;
    }

    //window-contentにelementを格納する。
    createWindowForElement({
        element = null,
        windowName,
        title,
        x = 0,
        y = 0,
        width = 400,
        height = 400,
        groupName
    }={}) {
        
        if(element==null){
            return null;
        }

        //レンダリングされてないと0をだす可能性がある。
        //const rect = element.getBoundingClientRect();

        //window.elementがdivであり、これはwindowManagerのcontainer(mainContainer)に格納される。
        //createWindowForElementByIdすると
        //window.elementの子であるwindow-contentにid指定されたDOMが格納される。
        const window = this.windowManager.createWindow({
            x:x,  // left
            y:y,  // top
            width:width,
            height:height,
            name:windowName,
            groupName:groupName            
        });
        window.setTitle(title);
        window.setContent(element);
        return window;
    }    


    static updateDOM(){
        GUIManager.updateGroupSelect();
    }

    static updateGroupSelect() {
        const groupSelect = document.getElementById('windowGroupSelect');
        groupSelect.innerHTML = '';
        const windowManager = WindowManager.getInstance();
        windowManager.windowGroups.forEach((_, groupName) => {
            const option = document.createElement('option');
            option.value = groupName;
            option.textContent = groupName;
            groupSelect.appendChild(option);
        });
    }
}


export function handleApplyArrangeGroup() {
    const windowManager = WindowManager.getInstance();
    const groupName = document.getElementById('windowGroupSelect').value;
    const options = {
        direction: document.getElementById('windowArrangeDirection').value,
        originX: parseInt(document.getElementById('windowArrangeOriginX').value),
        originY: parseInt(document.getElementById('windowArrangeOriginY').value),
        width: parseInt(document.getElementById('windowArrangeWidth').value) || undefined,
        height: parseInt(document.getElementById('windowArrangeHeight').value) || undefined,
        gap: parseInt(document.getElementById('windowArrangeGap').value),
        folded: document.getElementById('windowArrangeFolded').checked,
        col: parseInt(document.getElementById('windowArrangeCol').value) || undefined,
        row: parseInt(document.getElementById('windowArrangeRow').value) || undefined
    };
    windowManager.arrangeGroup(groupName, options);
}
