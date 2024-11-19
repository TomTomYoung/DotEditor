
import { LayerManager } from '../layer/layerManager.js';
import { SceneManager } from '../sceneBoard/sceneManager.js';
import { ToolManager } from '../../tool/toolManager.js';
import { ViewManager } from '../../manager/viewManager.js';
import { Board } from './board.js';

//#region Context

export class Context {
    constructor(type, width, height) {
        this.type = type;//canvas, webgl, svg, audio
        this.width = width;
        this.height = height;
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.style.width = `${this.width}px`;
        this.container.style.height = `${this.height}px`;
        this.container.id = `${this.type}container_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        return this.container;
    }

    resize(newWidth, newHeight) {
        this.width = newWidth;
        this.height = newHeight;
        this.container.style.width = `${newWidth}px`;
        this.container.style.height = `${newHeight}px`;
    }

    copy() {
        throw new Error("Copy method must be implemented in subclass");
    }    
}

export class CanvasContext extends Context {
    constructor(width, height) {
        super('canvas', width, height);
        this.canvas = document.createElement('canvas');
        this.identifier = 'canvas_2d_context';
        this.renderingTarget = 'canvas';
        this.canvas.id = `canvas_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.canvas.width = width;
        this.canvas.height = height;
        this.context = this.canvas.getContext("2d");
        this.container = this.createContainer();
        this.container.appendChild(this.canvas);

        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));          
        //debug
        // this.canvas.addEventListener('mousedown', (e) => this.logMouseEvent('mousedown', e));
        // this.canvas.addEventListener('mouseup', (e) => this.logMouseEvent('mouseup', e));
        // this.canvas.addEventListener('mousemove', (e) => this.logMouseEvent('mousemove', e));           
    }

    get renderingTargetId(){
        return this.canvas.id;
    }

    //裏でスポイトが動くと色が白になります。
    handleContextMenu(e) {
        e.preventDefault();
        return false;
    }        

    logMouseEvent(eventType, e) {
        console.log(eventType, {
            which: e.which,
            button: e.button,
            buttons: e.buttons,
            type: e.type,
            target: e.target
        });
    }    

    //転写resize
    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        tempCanvas.getContext('2d').drawImage(this.canvas, 0, 0);

        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.context.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, 0, 0, newWidth, newHeight);
    }

    copy() {
        const newContext = new CanvasContext(this.width, this.height);
        newContext.context.drawImage(this.canvas, 0, 0);
        return newContext;
    }
}

export class WebGLContext extends Context {
    constructor(width, height) {
        super('webgl', width, height);
        this.canvas = document.createElement('canvas');
        this.identifier = 'canvas_webgl_context';
        this.canvas.id = `canvas_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;        
        this.canvas.width = width;
        this.canvas.height = height;
        this.context = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        this.container = this.createContainer();
        this.container.appendChild(this.canvas);
    }

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.canvas.width = newWidth;
        this.canvas.height = newHeight;
        this.context.viewport(0, 0, newWidth, newHeight);
    }

    copy() {
        const newContext = new WebGLContext(this.width, this.height);
        newContext.context.drawImage(this.canvas, 0, 0);
        // WebGL状態のコピーが必要な場合は、ここで追加の処理を行う
        return newContext;
    }
}

export class SVGContext extends Context {
    constructor(svgWidth, svgHeight) {
        super('svg', svgWidth, svgHeight);
        this.svgNamespace = "http://www.w3.org/2000/svg";
        this.svg = document.createElementNS(this.svgNamespace, "svg");
        this.identifier = 'svg_context';
        this.svg.id = `svg_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;                
        this.svg.setAttribute("width", svgWidth);
        this.svg.setAttribute("height", svgHeight);
        this.container = this.createContainer();
        this.container.appendChild(this.svg);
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

    clear() {
        while (this.svg.firstChild) {
            this.svg.removeChild(this.svg.firstChild);
        }
    }

    resize(newWidth, newHeight) {
        super.resize(newWidth, newHeight);
        this.svg.setAttribute("width", newWidth);
        this.svg.setAttribute("height", newHeight);
    }

    copy() {
        const newContext = new SVGContext(this.width, this.height);
        newContext.svg.innerHTML = this.svg.innerHTML;
        return newContext;
    }  
}

export class AudioContextWrapper extends Context {
    constructor() {
        super('audio', 0, 0); // サイズは不要なので0を設定しています
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
        this.container = this.createContainer(); // オーディオ専用のコンテナ
    }

    playTone(frequency, duration) {
        const oscillator = this.audioContext.createOscillator();
        oscillator.frequency.value = frequency;
        oscillator.connect(this.gainNode);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    clear() {
        this.audioContext.close();
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
    }

    resize(newBufferSize) {
        // AudioContextには直接的なリサイズはありませんが、
        // 新しいバッファサイズでScriptProcessorNodeを再作成するなどの処理を行うことができます
    }

    copy() {
        const newContext = new AudioContextWrapper();
        // 現在の状態をコピー（例：ゲインの値など）
        newContext.gainNode.gain.value = this.gainNode.gain.value;
        return newContext;
    }  
}

//#endregion Context

//#region RenderSource

export class RenderSource {
    constructor(type) {
        this.type = type;
        this.manager = type === 'layer' ? LayerManager.getInstance() : SceneManager.getInstance();
    }



    //RenderSourceをholderにするかどうか
    // get sources() {
    //     if(this.type==='layer'){
    //         return this.manager.getLayers(this);
    //     }
    //     return this.manager.getSources(this);
    // }

    // get currentSource() {
    //     return this.manager.getCurrentSource(this);
    // }

    // draw() {
    //     // typeに応じた描画処理を実装します
    // }

    // render() {
    //     // typeに応じたレンダリング処理を実装します
    // }
}

//#endregion RenderSource


