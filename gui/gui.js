// GUIManager: 全体のGUI管理を担当するシングルトン
class GUIManager {
    constructor() {
        if (GUIManager.instance) {
            return GUIManager.instance;
        }
        GUIManager.instance = this;
        this.windowManager = WindowManager.getInstance();
        //this.initializeGUI();
    }

    static getInstance() {
        if (!GUIManager.instance) {
            GUIManager.instance = new GUIManager();
        }
        return GUIManager.instance;
    }

    initializeGUI() {

        //createWindowForElement(elementId, title)
        this.createWindowForElementById('guiControls', 'GUI Controls');
        this.createWindowForElementById('inputControls', 'Input Controls');
        this.createWindowForElementById('outputControls', 'Output Controls');

        //this.createWindowForElementById('initialGridContainer', 'Grid');
        this.createWindowForElementById('paletteContainer', 'Palette');
        
        this.createWindowForElementById('viewControls', 'View Controls');
        this.createWindowForElementById('layerControls', 'Layer Controls');        
        this.createWindowForElementById('gridControls', 'Grid Controls');

        this.createWindowForElementById('paletteControls', 'Palette Controls');
        this.createWindowForElementById('toolControls', 'Tool Controls');
        this.createWindowForElementById('processingControls', 'Processing Controls');
        this.createWindowForElementById('transformControls', 'Transform Controls');

        this.createWindowForElementById('textControls', 'Text Controls');
        this.createWindowForElementById('vectorControls', 'Vector Controls');

        this.defaultAlign();
    }

    defaultAlign(){
        this.windowManager.arrangeWindowsVerticallyFolded(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
             'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'],
            0,0,250);
        this.windowManager.arrangeWindowsHorizontally(
            ['guiControls', 'initialGridContainer', 'paletteContainer']);

        this.windowManager.dockWindowsVertically(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
                'paletteControls','toolControls','processingControls','transformControls','textControls', 'vectorControls'])
        // this.windowManager.dockWindowsHorizontally(
        //     ['inputControls', 'gridContainer', 'paletteContainer']);
    }

    createWindowForElementById(elementId, title, x = 0, y = 0, width = 400, height = 400) {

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
            const window = this.windowManager.createWindow(x, y, width, height, elementId);
            window.setTitle(title);
            window.setContent(element);
            return window;
        }else{
            console.error(`Element with id "${elementId}" not found.`);
        }
        return null;
    }

    //window-contentにelementを格納する。
    createWindowForElement(element, title, x = 0, y = 0, width = 400, height = 400) {
        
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
            element.id
        );
        window.setTitle(title);
        window.setContent(element);
        return window;
    }    
}


