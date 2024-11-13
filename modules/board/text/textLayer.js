import { BaseLayer } from '../layer/layer.js';


export class BaseTextLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'text';
        this.classStructure = 'layer';
        this.id = `textlayer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // 共通のメソッド
    // applyStyles(ctx, styles) {
    //     styles.forEach(style => {
    //         if (style.color) ctx.fillStyle = style.color;
    //         if (style.font) ctx.font = style.font;
    //         // 他のスタイルプロパティも適用可能
    //     });
    // }


    get textObjects(){
        return this.getTextObjectsForLayer();
    }

    getTextObjectsForLayer() {
        const textManager = TextManager.getInstance();
        return textManager.getTextObjectsForLayer(this.id);
    }

    // 抽象メソッド
    render() {
        //ctxに描き込むメソッド。
        //dataはboardのctxに
        //canvasは自身のctxに描き込む
        throw new Error('renderText method must be implemented in child class');
    }

    copy() {
        throw new Error('copy method must be implemented in child class');
    }

    resize(width, height) {
        throw new Error('resize method must be implemented in child class');
    }

    clear() {
        throw new Error('clear method must be implemented in child class');
    }
}

export class TextDataLayer extends BaseTextLayer {
    constructor(name) {
        super(name);
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}

        this.render(ctx);
    }

    // render(ctx) {
    //     const textObjects = this.getTextObjectsForLayer();
    //     const textManager = TextManager.getInstance();

    //     textObjects.forEach(textObject => {
    //         const font = textManager.getFont(textObject.id);
    //         const styles = textManager.getStylesForTextObject(textObject.id);

    //         ctx.font = font;
    //         ctx.fillStyle = 'black'; // デフォルトの色

    //         let currentIndex = 0;
    //         for (let i = 0; i < textObject.text.length; i++) {
    //             const char = textObject.text[i];
    //             const activeStyles = styles.filter(style => 
    //                 style.startIndex <= currentIndex && style.endIndex > currentIndex
    //             );

    //             this.applyStyles(ctx, activeStyles);
    //             ctx.fillText(char, textObject.x + ctx.measureText(textObject.text.substring(0, i)).width, textObject.y);

    //             currentIndex++;
    //         }
    //     });
    // }

    render(ctx) {
        const textObjects = this.getTextObjectsForLayer();
        const textManager = TextManager.getInstance();

        textObjects.forEach(textObject => {
            const font = textManager.getFont(textObject.id);
            const styles = textManager.getStylesForTextObject(textObject.id);

            ctx.font = font;
            ctx.fillStyle = 'black'; // デフォルトの色

            const lines = textObject.text.split('\n');
            const lineHeight = parseInt(font);

            lines.forEach((line, lineIndex) => {
                let currentIndex = textObject.text.indexOf(line);
                let x = textObject.x;

                for (let i = 0; i < line.length; i++) {
                    const char = line[i];

                    //iが適用対象であるスタイルを抽出
                    const activeStyles = styles.filter(style => 
                        style.startIndex <= currentIndex && style.endIndex > currentIndex
                    );

                    textManager.applyStyles(ctx, activeStyles);
                    ctx.fillText(char, x, textObject.y + lineHeight * (lineIndex + 1));

                    x += ctx.measureText(char).width;
                    currentIndex++;
                }
            });
        });
    }

    copy() {
        const newLayer = new TextDataLayer(this.name + ' (Copy)');
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        
        textObjects.forEach(textObject => {
            const newTextObjectId = textManager.createTextObject(textObject.text, textObject.x, textObject.y);
            textManager.assignToLayer(newTextObjectId, newLayer.id);
            textManager.setFont(newTextObjectId, textManager.getFont(textObject.id));
            const styles = textManager.getStylesForTextObject(textObject.id);
            styles.forEach(style => textManager.addStyle(newTextObjectId, style.startIndex, style.endIndex, style));
        });

        return newLayer;
    }

    resize(width, height) {
        // TextDataLayerの場合、特に何もする必要がない
    }

    clear(){
        this.clearData();
    }

    clearData() {
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        textObjects.forEach(textObject => {
            textManager.deleteTextObject(textObject.id);
        });
    }
}

export class TextCanvasLayer extends BaseTextLayer {
    constructor(name, width, height) {
        super(name);
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}
        
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    // render() {
    //     const textObjects = this.getTextObjectsForLayer();
    //     const textManager = TextManager.getInstance();

    //     this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    //     textObjects.forEach(textObject => {
    //         const font = textManager.getFont(textObject.id);
    //         const styles = textManager.getStylesForTextObject(textObject.id);

    //         this.ctx.font = font;
    //         this.ctx.fillStyle = 'black'; // デフォルトの色

    //         let currentIndex = 0;
    //         for (let i = 0; i < textObject.text.length; i++) {
    //             const char = textObject.text[i];
    //             const activeStyles = styles.filter(style => 
    //                 style.startIndex <= currentIndex && style.endIndex > currentIndex
    //             );

    //             this.applyStyles(this.ctx, activeStyles);
    //             this.ctx.fillText(char, textObject.x + this.ctx.measureText(textObject.text.substring(0, i)).width, textObject.y);

    //             currentIndex++;
    //         }
    //     });
    // }

    render() {
        const textObjects = this.getTextObjectsForLayer();
        const textManager = TextManager.getInstance();

        textObjects.forEach(textObject => {
            const font = textManager.getFont(textObject.id);
            const styles = textManager.getStylesForTextObject(textObject.id);

            this.ctx.font = font;
            this.ctx.fillStyle = 'black'; // デフォルトの色

            const lines = textManager.getLines(textObject.id);
            const lineHeight = textManager.getLineHeight(textObject.id);

            //const lines = textObject.text.split('\n');
            // const lineHeight = parseInt(font);

            lines.forEach((line, lineIndex) => {
                let currentIndex = textObject.text.indexOf(line);
                let x = textObject.x;

                for (let i = 0; i < line.length; i++) {
                    const char = line[i];
                    const activeStyles = styles.filter(style => 
                        style.startIndex <= currentIndex && style.endIndex > currentIndex
                    );

                    textManager.applyStyles(this.ctx, activeStyles);
                    this.ctx.fillText(char, x, textObject.y + lineHeight * (lineIndex + 1));

                    x += this.ctx.measureText(char).width;
                    currentIndex++;
                }
            });
        });
    }

    copy() {
        const newLayer = new TextCanvasLayer(this.name + ' (Copy)', this.canvas.width, this.canvas.height);
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        
        textObjects.forEach(textObject => {
            const newTextObjectId = textManager.createTextObject(textObject.text, textObject.x, textObject.y);
            textManager.assignToLayer(newTextObjectId, newLayer.id);
            textManager.setFont(newTextObjectId, textManager.getFont(textObject.id));
            const styles = textManager.getStylesForTextObject(textObject.id);
            styles.forEach(style => textManager.addStyle(newTextObjectId, style.startIndex, style.endIndex, style));
        });

        newLayer.render();
        return newLayer;
    }

    resize(width, height) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.drawImage(tempCanvas, 0, 0);

        this.render();
    }

    clear(){
        this.clearData();
        this.clearCanvas();
    }

    //ctxのみ
    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    //オブジェクト全てについて
    clearData() {        
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        textObjects.forEach(textObject => {
            textManager.deleteTextObject(textObject.id);
        });
    }
}