


// class BaseTextLayer extends BaseLayer {
//     constructor(name) {
//         super(name);
//         this.layerType = 'text';
//         this.classIdentifier = 'layer';
//         this.textObjects = [];
//     }

//     //テンプレメソッド
//     addTextObject(text, x, y) {
//         const textObject = new TextObject(text, x, y);
//         this.textObjects.push(textObject);
//         const index = this.textObjects.length - 1;
//         this.onTextObjectAdded(index);
//         return index;
//     }

//     // onTextObjectAdded(index) {
//     //     // デフォルトでは何もしない
//     //     // canvas持ちはここでredrawする
//     // }

//     // addTextObject(text, x, y) {
//     //     const textObject = new TextObject(text, x, y);
//     //     this.textObjects.push(textObject);
//     //     return this.textObjects.length - 1;  // 新しいテキストオブジェクトのインデックスを返す
//     // }

//     // setText(index, text) {
//     //     if (this.textObjects[index]) {
//     //         this.textObjects[index].text = text;
//     //     }
//     // }

//     // addStyle(textIndex, startIndex, endIndex, style) {
//     //     if (this.textObjects[textIndex]) {
//     //         this.textObjects[textIndex].addStyle(startIndex, endIndex, style);
//     //     }
//     // }

//     // insertText(textIndex, index, newText) {
//     //     if (this.textObjects[textIndex]) {
//     //         this.textObjects[textIndex].insertText(index, newText);
//     //     }
//     // }

//     // deleteText(textIndex, startIndex, endIndex) {
//     //     if (this.textObjects[textIndex]) {
//     //         this.textObjects[textIndex].deleteText(startIndex, endIndex);
//     //     }
//     // }

//     setText(index, text) {
//         if (this.textObjects[index]) {
//             this.textObjects[index].text = text;
//             this.onTextUpdated(index);
//         }
//     }

//     addStyle(textIndex, startIndex, endIndex, style) {
//         if (this.textObjects[textIndex]) {
//             this.textObjects[textIndex].addStyle(startIndex, endIndex, style);
//             this.onStyleAdded(textIndex);
//         }
//     }

//     insertText(textIndex, index, newText) {
//         if (this.textObjects[textIndex]) {
//             this.textObjects[textIndex].insertText(index, newText);
//             this.onTextInserted(textIndex, index, newText);
//         }
//     }

//     deleteText(textIndex, startIndex, endIndex) {
//         if (this.textObjects[textIndex]) {
//             this.textObjects[textIndex].deleteText(startIndex, endIndex);
//             this.onTextDeleted(textIndex, startIndex, endIndex);
//         }
//     }
    
//     renderTextObject(ctx, textObject) {
//         let currentIndex = 0;
//         const lines = textObject.text.split('\n');
//         let y = textObject.y;

//         lines.forEach(line => {
//             let x = textObject.x;
//             for (let i = 0; i < line.length; i++) {
//                 const styles = textObject.getStyleAt(currentIndex);
//                 this.applyStyles(ctx, styles);
//                 this.renderCharacter(ctx, line[i], x, y);
//                 x += this.getCharacterWidth(ctx, line[i]);
//                 currentIndex++;
//             }
//             y += this.getLineHeight(ctx);
//             currentIndex++; // 改行文字のインデックスを考慮
//         });
//     }

//     applyStyles(ctx, styles) {
//         // デフォルトスタイルをセット
//         ctx.font = this.getDefaultFont();
//         ctx.fillStyle = 'black';
//         ctx.textBaseline = 'alphabetic';

//         styles.forEach(style => {
//             if (style.font) ctx.font = style.font;
//             if (style.color) ctx.fillStyle = style.color;
//             if (style.baseline) ctx.textBaseline = style.baseline;
//             // その他のスタイル（下線、斜体など）も適用可能
//         });
//     }

//     getCaretPositionFromCoordinate(x, y) {
//         // 実装は子クラスに委ねる
//         throw new Error('Method getCaretPositionFromCoordinate must be implemented');
//     }

//     getTextObjectAtPosition(x, y) {
//         for (let i = 0; i < this.textObjects.length; i++) {
//             const textObject = this.textObjects[i];
//             if (this.isPointInTextObject(x, y, textObject)) {
//                 const caretIndex = this.getCaretIndexFromPosition(textObject, x - textObject.x);
//                 return { textObject, index: i, caretIndex };
//             }
//         }
//         return null;
//     }

//     getCaretIndexFromPosition(textObject, x) {
//         const ctx = this.getContext();
//         ctx.font = this.getDefaultFont();
//         let totalWidth = 0;
//         for (let i = 0; i < textObject.text.length; i++) {
//             const charWidth = ctx.measureText(textObject.text[i]).width;
//             if (totalWidth + charWidth / 2 > x) {
//                 return i;
//             }
//             totalWidth += charWidth;
//         }
//         return textObject.text.length;
//     }

//     isPointInTextObject(x, y, textObject) {
//         // デフォルトの実装。子クラスでオーバーライド可能
//         const ctx = this.getContext();
//         ctx.font = this.getDefaultFont();
//         const textWidth = ctx.measureText(textObject.text).width;
//         const textHeight = this.getLineHeight(ctx);
//         return x >= textObject.x && x <= textObject.x + textWidth &&
//                y >= textObject.y - textHeight && y <= textObject.y;
//     }    


//     getDefaultFont() {
//         return '16px Arial';
//     }

//     // フックメソッド：子クラスでオーバーライド可能
//     // デフォルトでは何もしない
//     // canvas持ちはここいらでredrawする
//     onTextObjectAdded(index) {}
//     onTextUpdated(index) {}
//     onStyleAdded(textIndex) {}
//     onTextInserted(textIndex, index, newText) {}
//     onTextDeleted(textIndex, startIndex, endIndex) {}
//     renderCharacter(ctx, char, x, y) {
//         ctx.fillText(char, x, y);
//     }
//     getCharacterWidth(ctx, char) {
//         return ctx.measureText(char).width;
//     }
//     getLineHeight(ctx) {
//         return parseInt(ctx.font);
//     }


//     // 抽象メソッド：子クラスで必ず実装する必要がある
//     getContext() {
//         throw new Error('Method getContext must be implemented');
//     }

//     draw(ctx, layerBoard) {
//         throw new Error('Method draw must be implemented');
//     }

//     clear() {
//         throw new Error('Method clear must be implemented');
//     }

//     resize(width, height) {
//         throw new Error('Method resize must be implemented');
//     }    
// }

// class TextDataLayer extends BaseTextLayer {
//     constructor(name) {
//         super(name);
//         this.history = [];
//         this.historyIndex = -1;
//     }

//     getContext() {
//         // TextDataLayerは実際のコンテキストを持たないので、
//         // テキスト測定用の一時的なキャンバスコンテキストを返す
//         return document.createElement('canvas').getContext('2d');
//     }

//     draw(ctx, layerBoard) {
//         this.textObjects.forEach(textObject => {
//             this.renderTextObject(ctx, textObject);
//         });
//     }

//     clear() {
//         this.textObjects = [];
//         this.addToHistory();
//     }

//     resize(width, height) {
//         // TextDataLayerの場合、サイズ変更は単にテキストオブジェクトの位置調整
//         this.textObjects.forEach(textObject => {
//             textObject.x = Math.min(textObject.x, width - 10);
//             textObject.y = Math.min(textObject.y, height - this.getLineHeight(this.getContext()));
//         });
//         this.addToHistory();
//     }

//     // 履歴関連のメソッド
//     addToHistory() {
//         this.history = this.history.slice(0, this.historyIndex + 1);
//         this.history.push(JSON.stringify(this.textObjects));
//         this.historyIndex++;
//     }

//     undo() {
//         if (this.historyIndex > 0) {
//             this.historyIndex--;
//             this.textObjects = JSON.parse(this.history[this.historyIndex]);
//         }
//     }

//     redo() {
//         if (this.historyIndex < this.history.length - 1) {
//             this.historyIndex++;
//             this.textObjects = JSON.parse(this.history[this.historyIndex]);
//         }
//     }

//     // フックメソッドのオーバーライド
//     onTextObjectAdded(index) {
//         this.addToHistory();
//     }

//     onTextUpdated(index) {
//         this.addToHistory();
//     }

//     onStyleAdded(textIndex) {
//         this.addToHistory();
//     }

//     onTextInserted(textIndex, index, newText) {
//         this.addToHistory();
//     }

//     onTextDeleted(textIndex, startIndex, endIndex) {
//         this.addToHistory();
//     }

//     copy() {
//         const newLayer = new TextDataLayer(`${this.name} (Copy)`);
//         newLayer.textObjects = JSON.parse(JSON.stringify(this.textObjects));
//         newLayer.history = this.history.map(h => JSON.parse(JSON.stringify(h)));
//         newLayer.historyIndex = this.historyIndex;
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         newLayer.opacity = this.opacity;
//         return newLayer;
//     }
// }

// class TextCanvasLayer extends BaseTextLayer {
//     constructor(name, width, height) {
//         super(name);
//         this.canvas = document.createElement('canvas');
//         this.canvas.width = width;
//         this.canvas.height = height;
//         this.ctx = this.canvas.getContext('2d');
//     }

//     getContext() {
//         return this.ctx;
//     }

//     draw(ctx, layerBoard) {
//         ctx.globalAlpha = this.opacity;
//         ctx.globalCompositeOperation = this.blendMode;
//         ctx.drawImage(this.canvas, 0, 0);
//     }

//     clear() {
//         this.textObjects = [];
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//     }

//     resize(width, height) {
//         const tempCanvas = document.createElement('canvas');
//         tempCanvas.width = width;
//         tempCanvas.height = height;
//         const tempCtx = tempCanvas.getContext('2d');
//         tempCtx.drawImage(this.canvas, 0, 0, width, height);
//         this.canvas.width = width;
//         this.canvas.height = height;
//         this.ctx.drawImage(tempCanvas, 0, 0);
//     }

//     redraw() {
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//         this.textObjects.forEach(textObject => {
//             this.renderTextObject(this.ctx, textObject);
//         });
//     }

//     // フックメソッドのオーバーライド
//     onTextObjectAdded(index) {
//         this.redraw();
//     }

//     onTextUpdated(index) {
//         this.redraw();
//     }

//     onStyleAdded(textIndex) {
//         this.redraw();
//     }

//     onTextInserted(textIndex, index, newText) {
//         this.redraw();
//     }

//     onTextDeleted(textIndex, startIndex, endIndex) {
//         this.redraw();
//     }

//     copy() {
//         const newLayer = new TextCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height);
//         newLayer.textObjects = JSON.parse(JSON.stringify(this.textObjects));
//         newLayer.ctx.drawImage(this.canvas, 0, 0);
//         newLayer.opacity = this.opacity;
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         return newLayer;
//     }

//     getCaretPositionFromCoordinate(x, y) {
//         // クリックされた位置に最も近いテキストオブジェクトを見つける
//         let closestObject = null;
//         let minDistance = Infinity;
//         let closestObjectIndex = -1;

//         this.textObjects.forEach((textObject, index) => {
//             const distance = Math.sqrt(Math.pow(x - textObject.x, 2) + Math.pow(y - textObject.y, 2));
//             if (distance < minDistance) {
//                 minDistance = distance;
//                 closestObject = textObject;
//                 closestObjectIndex = index;
//             }
//         });

//         if (!closestObject) {
//             return null; // テキストオブジェクトが見つからない場合
//         }

//         // 選択されたテキストオブジェクト内でのキャレット位置を計算
//         const caretIndex = this.getCaretIndexFromPosition(closestObject, x - closestObject.x);

//         return {
//             textObjectIndex: closestObjectIndex,
//             caretIndex: caretIndex
//         };
//     }
// }



class BaseTextLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'text';
        this.classIdentifier = 'layer';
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

class TextDataLayer extends BaseTextLayer {
    constructor(name) {
        super(name);
    }

    draw(ctx, layerBoard) {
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
        this.clearObjects();
    }

    clearObjects() {
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        textObjects.forEach(textObject => {
            textManager.deleteTextObject(textObject.id);
        });
    }
}

class TextCanvasLayer extends BaseTextLayer {
    constructor(name, width, height) {
        super(name);
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
    }

    draw(ctx, layerBoard) {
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
        this.clearObjects();
        this.clearRect();
    }

    //ctxのみ
    clearRect(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    //オブジェクト全てについて
    clearObjects() {        
        const textManager = TextManager.getInstance();
        const textObjects = this.getTextObjectsForLayer();
        textObjects.forEach(textObject => {
            textManager.deleteTextObject(textObject.id);
        });
    }
}