
//#region Primitive Context

class CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        this.id = id || `canvasBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        //#region CanvasおよびDOMをもつ

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.id = 'canvas_'+this.id;
        this.ctx = this.canvas.getContext("2d");

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = '400px'; // 幅を指定
        this.canvasContainer.style.height = '400px'; // 高さを指定
        this.canvasContainer.appendChild(this.canvas);
        this.canvasContainer.id = 'canvasContainer_'+this.id;

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        //#endregion DOM
    }

    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }  
    
    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }    

    resize(newWidth, newHeight) {
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.canvasContainer.style.width = newWidth + 'px';
        this.canvasContainer.style.height = newHeight + 'px';
    }

    destroy() {

        //inputmanagerやwindowにも補足される

        this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
        this.canvas.remove();
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }
        this.ctx = null;
        this.canvas = null;
        this.canvasContainer = null;
    }    

    //LayerBoardを捕捉してるDOMとかの更新
    static updateDOM(layerBoard){
    }    
}

class WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        this.id = id || `webglBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.canvas = document.createElement('canvas');
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.id = 'webgl_' + this.id;

        this.gl = this.canvas.getContext('webgl');
        if (!this.gl) {
            console.error('WebGL not supported, falling back on experimental-webgl');
            this.gl = this.canvas.getContext('experimental-webgl');
        }

        this.canvasContainer = document.createElement('div');
        this.canvasContainer.style.width = `${canvasWidth}px`;
        this.canvasContainer.style.height = `${canvasHeight}px`;
        this.canvasContainer.appendChild(this.canvas);
        this.canvasContainer.id = 'canvasContainer_' + this.id;
    }

    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }  

    resize(newWidth, newHeight) {
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.canvasContainer.style.width = newWidth + 'px';
        this.canvasContainer.style.height = newHeight + 'px';
    }

    destroy() {
        this.canvas.remove();
        if (this.canvasContainer.parentNode) {
            this.canvasContainer.parentNode.removeChild(this.canvasContainer);
        }
        this.gl = null;
        this.canvas = null;
        this.canvasContainer = null;
    }
}

class AudioBoard {
    constructor(id) {
        this.id = id || `audioBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        this.audioContainer = document.createElement('div');
        this.audioContainer.id = 'audioContainer_' + this.id;

        // Audio nodes setup can go here
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
    }

    playTone(frequency, duration) {
        const oscillator = this.audioContext.createOscillator();
        oscillator.frequency.value = frequency;
        oscillator.connect(this.gainNode);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    destroy() {
        this.audioContext.close();
        if (this.audioContainer.parentNode) {
            this.audioContainer.parentNode.removeChild(this.audioContainer);
        }
        this.audioContext = null;
        this.audioContainer = null;
    }
}

class SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        this.id = id || `svgBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.svgNamespace = "http://www.w3.org/2000/svg";
        this.svg = document.createElementNS(this.svgNamespace, "svg");
        this.svg.setAttribute("width", svgWidth);
        this.svg.setAttribute("height", svgHeight);
        this.svg.setAttribute("id", "svg_" + this.id);

        this.svgContainer = document.createElement('div');
        this.svgContainer.style.width = `${svgWidth}px`;
        this.svgContainer.style.height = `${svgHeight}px`;
        this.svgContainer.appendChild(this.svg);
        this.svgContainer.id = 'svgContainer_' + this.id;
    }

    createRectangle(x, y, width, height, color) {
        const rect = document.createElementNS(this.svgNamespace, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", width);
        rect.setAttribute("height", height);
        rect.setAttribute("fill", color);
        this.svg.appendChild(rect);
    }

    destroy() {
        this.svg.remove();
        if (this.svgContainer.parentNode) {
            this.svgContainer.parentNode.removeChild(this.svgContainer);
        }
        this.svg = null;
        this.svgContainer = null;
    }
}

//#endregion Primitive Context


//Layerを持つ
class LayerBoard extends CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        super(canvasWidth, canvasHeight, id);
        this.id = id || `layerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();

        //layersを持つことがLayerBoardの意味
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw(){}
}//LayerBoard

//Sceneを持つ
//SceneはLayerも持てる
class SceneBoard extends CanvasBoard {
    constructor(canvasWidth, canvasHeight, id){
        super(canvasWidth, canvasHeight, id);
        this.id = id || `sceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();

        //layersを持つことがLayerBoardの意味
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get Scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render(){}

}//LayerBoard


class WebGLLayerBoard extends WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = id || `webglLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw() {
        // WebGLを用いて描画処理を行う
    }
}

class WebGLSceneBoard extends WebGLBoard {
    constructor(canvasWidth, canvasHeight, id) {
        super(canvasWidth, canvasHeight, id);
        this.id = id || `webglSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render() {
        // WebGLを用いてシーンをレンダリングする
    }
}

class SVGLayerBoard extends SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        super(svgWidth, svgHeight, id);
        this.id = id || `svgLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    draw() {
        // SVGを用いて描画処理を行う
    }
}

class SVGSceneBoard extends SVGBoard {
    constructor(svgWidth, svgHeight, id) {
        super(svgWidth, svgHeight, id);
        this.id = id || `svgSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    render() {
        // SVGを用いてシーンをレンダリングする
    }
}

class AudioLayerBoard extends AudioBoard {
    constructor(id) {
        super(id);
        this.id = id || `audioLayerBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.layerManager = LayerManager.getInstance();
    }

    //#region Current Layer

    get layers(){
        return this.layerManager.getLayers(this);
    }

    get currentLayer(){
        return this.getCurrentLayer();
    }

    get currentLayerId(){
        return this.currentLayer.id;
    }

    getCurrentLayer(){
        return this.layerManager.getCurrentLayer(this);
    }

    //#endregion Current Layer

    playSound() {
        // オーディオを再生する処理
    }
}

class AudioSceneBoard extends AudioBoard {
    constructor(id) {
        super(id);
        this.id = id || `audioSceneBoard_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.toolManager = ToolManager.getInstance();
        this.sceneManager = SceneManager.getInstance();
    }

    //#region Current Scene

    get scenes(){
        return this.sceneManager.getScenes(this);
    }

    get currentScene(){
        return this.getCurrentScene();
    }

    get currentSceneId(){
        return this.currentScene.id;
    }

    getCurrentScene(){
        return this.sceneManager.getCurrentScene(this);
    }

    //#endregion Current Scene

    playSceneSound() {
        // シーンに関連するオーディオを再生する処理
    }
}
