
import { RenderSource } from './context.js';

export class Board {
    constructor(context, renderSource) {
        this.id = `board_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.context = context;
        this.renderSource = renderSource;        

        this.classStructure = 'board';
    }    

    //#region get/set

    get contextType(){
        return this.context.type;
    }

    get sourceType(){
        return this.renderSource.type;
    }

    get width(){
        return this.context.width;
    }
    
    get height(){
        return this.context.height;
    }

    //#endregion get/set

    resize(newWidth, newHeight) {
        //contextは必ずwidth, heightをもつ。
        //少なくとも必ずdivにはwidth, heightがある。
        //contextそれ自体にはあったりなかったりする。
        this.context.resize(newWidth, newHeight);
    }

    copy() {
        const newContext = this.context.copy();
        const newRenderSource = new RenderSource(this.renderSource.type);
        return new Board(newContext, newRenderSource);
    }

    destroy() {
        this.context.container.remove();
        this.context = null;
        this.renderSource = null;
    }

    draw() {
        //子で実装せよ
        // if (this.renderSource.type === 'layer') {
        //     this.renderSource.draw();
        // } else if (this.renderSource.type === 'scene') {
        //     this.renderSource.render();
        // }
    }

    //ボードを捕捉するDOMの情報を更新する
    updateDOM(){
        //子で実装すること
    }
}