// gui.js

import { WindowManager } from './windowManager.js';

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

    initializeGUI() {

        //createWindowForElementById(elementId, windowName, title, x = 0, y = 0, width = 400, height = 400) {

        //createWindowForElement(elementId, title)
        this.createWindowForElementById('guiControls', 'guiControls', 'GUI Controls');
        this.createWindowForElementById('inputControls', 'inputControls', 'Input Controls');
        this.createWindowForElementById('outputControls', 'outputControls', 'Output Controls');

        //this.createWindowForElementById('initialGridContainer', 'Grid');
        this.createWindowForElementById('primitivePaletteContainer', 'primitivePaletteContainer', 'Primitive Palette');
        
        this.createWindowForElementById('viewControls', 'viewControls', 'View Controls');
        this.createWindowForElementById('layerControls', 'layerControls', 'Layer Controls');        
        this.createWindowForElementById('gridControls', 'gridControls', 'Grid Controls');

        this.createWindowForElementById('paletteControls', 'paletteControls', 'Palette Controls');
        this.createWindowForElementById('toolControls', 'toolControls', 'Tool Controls');
        this.createWindowForElementById('processingControls', 'processingControls', 'Processing Controls');
        this.createWindowForElementById('transformControls', 'transformControls', 'Transform Controls');

        this.createWindowForElementById('textControls', 'textControls', 'Text Controls');
        this.createWindowForElementById('vectorControls', 'vectorControls', 'Vector Controls');

        this.defaultAlign();
    }

    defaultAlign(){
        this.windowManager.arrangeWindowsVerticallyFolded(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
             'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'],
            0,0,250);
        this.windowManager.arrangeWindowsHorizontally(
            ['guiControls', 'initialGridContainer', 'primitivePaletteContainer']);

        this.windowManager.dockWindowsVertically(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
                'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'])
        // this.windowManager.dockWindowsHorizontally(
        //     ['inputControls', 'gridContainer', 'paletteContainer']);
    }

    createWindowForElementById(elementId, windowName, title, x = 0, y = 0, width = 400, height = 400) {

        //elementは基本的にはcontainerのdiv要素
        //(DOM)container.id===(Class)window.idとなる。
        //window.idはalignなどで用いる。
        const element = document.getElementById(elementId);        
        if (element) {
            // const rect = element.getBoundingClientRect();
            // const window = this.windowManager.createWindow(                
            //     rect.left,
            //     rect.top,
            //     rect.width,
            //     rect.height,
            //     elementId
            // );

            // console.log(windowName);
            // console.log(x);
            // console.log(y);
            

            const window = this.windowManager.createWindow(x, y, width, height, windowName);
            window.setTitle(title);
            window.setContent(element);
            return window;
        }else{
            console.error(`Element with id "${elementId}" not found.`);
        }
        return null;
    }

    //window-contentにelementを格納する。
    createWindowForElement(element, windowName, title, x = 0, y = 0, width = 400, height = 400) {
        
        //レンダリングされてないと0をだす可能性がある。
        //const rect = element.getBoundingClientRect();

        //window.elementがdivであり、これはwindowManagerのcontainer(mainContainer)に格納される。
        //createWindowForElementByIdすると
        //window.elementの子であるwindow-contentにid指定されたDOMが格納される。
        const window = this.windowManager.createWindow(            
            x,  // left
            y,  // top
            width,
            height,
            windowName            
        );
        window.setTitle(title);
        window.setContent(element);
        return window;
    }    
}


