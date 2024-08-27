
class TextObject {
    constructor(text = '', x = 0, y = 0) {
        this.text = text;

        //ここでのx,yは文字列の左下座標
        this.x = x;
        this.y = y;
        this.styles = [];
    }

    addStyle(startIndex, endIndex, style) {
        this.styles.push({ start: startIndex, end: endIndex, ...style });
    }

    insertText(index, newText) {
        this.text = this.text.slice(0, index) + newText + this.text.slice(index);
        this.adjustStyles(index, newText.length);
    }

    deleteText(startIndex, endIndex) {
        const deleteLength = endIndex - startIndex;
        this.text = this.text.slice(0, startIndex) + this.text.slice(endIndex);
        this.adjustStyles(startIndex, -deleteLength);
    }

    adjustStyles(index, changeLength) {
        this.styles = this.styles.filter(style => !(style.start >= index && style.end <= index + changeLength));
        this.styles.forEach(style => {
            if (style.start > index) {
                style.start += changeLength;
            }
            if (style.end > index) {
                style.end = Math.max(style.end + changeLength, index);
            }
        });
    }

    getStyleAt(index) {
        return this.styles.filter(style => style.start <= index && style.end > index);
    }
}

class BaseTextLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'text';
        this.classIdentifier = 'layer';
        this.textObjects = [];
    }

    //テンプレメソッド
    addTextObject(text, x, y) {
        const textObject = new TextObject(text, x, y);
        this.textObjects.push(textObject);
        const index = this.textObjects.length - 1;
        this.onTextObjectAdded(index);
        return index;
    }

    // onTextObjectAdded(index) {
    //     // デフォルトでは何もしない
    //     // canvas持ちはここでredrawする
    // }

    // addTextObject(text, x, y) {
    //     const textObject = new TextObject(text, x, y);
    //     this.textObjects.push(textObject);
    //     return this.textObjects.length - 1;  // 新しいテキストオブジェクトのインデックスを返す
    // }

    // setText(index, text) {
    //     if (this.textObjects[index]) {
    //         this.textObjects[index].text = text;
    //     }
    // }

    // addStyle(textIndex, startIndex, endIndex, style) {
    //     if (this.textObjects[textIndex]) {
    //         this.textObjects[textIndex].addStyle(startIndex, endIndex, style);
    //     }
    // }

    // insertText(textIndex, index, newText) {
    //     if (this.textObjects[textIndex]) {
    //         this.textObjects[textIndex].insertText(index, newText);
    //     }
    // }

    // deleteText(textIndex, startIndex, endIndex) {
    //     if (this.textObjects[textIndex]) {
    //         this.textObjects[textIndex].deleteText(startIndex, endIndex);
    //     }
    // }

    setText(index, text) {
        if (this.textObjects[index]) {
            this.textObjects[index].text = text;
            this.onTextUpdated(index);
        }
    }

    addStyle(textIndex, startIndex, endIndex, style) {
        if (this.textObjects[textIndex]) {
            this.textObjects[textIndex].addStyle(startIndex, endIndex, style);
            this.onStyleAdded(textIndex);
        }
    }

    insertText(textIndex, index, newText) {
        if (this.textObjects[textIndex]) {
            this.textObjects[textIndex].insertText(index, newText);
            this.onTextInserted(textIndex, index, newText);
        }
    }

    deleteText(textIndex, startIndex, endIndex) {
        if (this.textObjects[textIndex]) {
            this.textObjects[textIndex].deleteText(startIndex, endIndex);
            this.onTextDeleted(textIndex, startIndex, endIndex);
        }
    }
    
    renderTextObject(ctx, textObject) {
        let currentIndex = 0;
        const lines = textObject.text.split('\n');
        let y = textObject.y;

        lines.forEach(line => {
            let x = textObject.x;
            for (let i = 0; i < line.length; i++) {
                const styles = textObject.getStyleAt(currentIndex);
                this.applyStyles(ctx, styles);
                this.renderCharacter(ctx, line[i], x, y);
                x += this.getCharacterWidth(ctx, line[i]);
                currentIndex++;
            }
            y += this.getLineHeight(ctx);
            currentIndex++; // 改行文字のインデックスを考慮
        });
    }

    applyStyles(ctx, styles) {
        // デフォルトスタイルをセット
        ctx.font = this.getDefaultFont();
        ctx.fillStyle = 'black';
        ctx.textBaseline = 'alphabetic';

        styles.forEach(style => {
            if (style.font) ctx.font = style.font;
            if (style.color) ctx.fillStyle = style.color;
            if (style.baseline) ctx.textBaseline = style.baseline;
            // その他のスタイル（下線、斜体など）も適用可能
        });
    }

    getCaretPositionFromCoordinate(x, y) {
        // 実装は子クラスに委ねる
        throw new Error('Method getCaretPositionFromCoordinate must be implemented');
    }

    getTextObjectAtPosition(x, y) {
        for (let i = 0; i < this.textObjects.length; i++) {
            const textObject = this.textObjects[i];
            if (this.isPointInTextObject(x, y, textObject)) {
                const caretIndex = this.getCaretIndexFromPosition(textObject, x - textObject.x);
                return { textObject, index: i, caretIndex };
            }
        }
        return null;
    }

    getCaretIndexFromPosition(textObject, x) {
        const ctx = this.getContext();
        ctx.font = this.getDefaultFont();
        let totalWidth = 0;
        for (let i = 0; i < textObject.text.length; i++) {
            const charWidth = ctx.measureText(textObject.text[i]).width;
            if (totalWidth + charWidth / 2 > x) {
                return i;
            }
            totalWidth += charWidth;
        }
        return textObject.text.length;
    }

    isPointInTextObject(x, y, textObject) {
        // デフォルトの実装。子クラスでオーバーライド可能
        const ctx = this.getContext();
        ctx.font = this.getDefaultFont();
        const textWidth = ctx.measureText(textObject.text).width;
        const textHeight = this.getLineHeight(ctx);
        return x >= textObject.x && x <= textObject.x + textWidth &&
               y >= textObject.y - textHeight && y <= textObject.y;
    }    


    getDefaultFont() {
        return '16px Arial';
    }

    // フックメソッド：子クラスでオーバーライド可能
    // デフォルトでは何もしない
    // canvas持ちはここいらでredrawする
    onTextObjectAdded(index) {}
    onTextUpdated(index) {}
    onStyleAdded(textIndex) {}
    onTextInserted(textIndex, index, newText) {}
    onTextDeleted(textIndex, startIndex, endIndex) {}
    renderCharacter(ctx, char, x, y) {
        ctx.fillText(char, x, y);
    }
    getCharacterWidth(ctx, char) {
        return ctx.measureText(char).width;
    }
    getLineHeight(ctx) {
        return parseInt(ctx.font);
    }


    // 抽象メソッド：子クラスで必ず実装する必要がある
    getContext() {
        throw new Error('Method getContext must be implemented');
    }

    draw(ctx, layerBoard) {
        throw new Error('Method draw must be implemented');
    }

    clear() {
        throw new Error('Method clear must be implemented');
    }

    resize(width, height) {
        throw new Error('Method resize must be implemented');
    }    
}

// class TextDataLayer extends BaseTextLayer {
//     constructor(name) {
//         super(name);    
//     }

//     draw(ctx, layerBoard) {
//         this.textObjects.forEach(textObject => {
//             this.renderTextObject(ctx, textObject);
//         });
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
//                 ctx.fillText(line[i], x, y);
//                 x += ctx.measureText(line[i]).width;
//                 currentIndex++;
//             }
//             y += parseInt(ctx.font); // 行の高さとして使用
//             currentIndex++; // 改行文字のインデックスを考慮
//         });
//     }

//     applyStyles(ctx, styles) {
//         // デフォルトスタイルをセット
//         ctx.font = '16px Arial';
//         ctx.fillStyle = 'black';
//         ctx.textBaseline = 'alphabetic';

//         styles.forEach(style => {
//             if (style.font) ctx.font = style.font;
//             if (style.color) ctx.fillStyle = style.color;
//             if (style.baseline) ctx.textBaseline = style.baseline;
//             // その他のスタイル（下線、斜体など）も適用可能
//         });
//     }    

//     setText(text) {
//         this.addToHistory();
//         this.lines = text.split('\n');
//     }

//     getText() {
//         return this.lines.join('\n');
//     }

//     insertCharAtCaret(char, row, col) {
//         this.addToHistory();
//         if (char === '\n') {
//             const currentLine = this.lines[row];
//             this.lines[row] = currentLine.slice(0, col);
//             this.lines.splice(row + 1, 0, currentLine.slice(col));
//         } else {
//             this.lines[row] = this.lines[row].slice(0, col) + char + this.lines[row].slice(col);
//         }
//     }

//     removeCharAtCaret(row, col) {
//         this.addToHistory();
//         if (col === 0) {
//             if (row > 0) {
//                 const currentLine = this.lines[row];
//                 this.lines[row - 1] += currentLine;
//                 this.lines.splice(row, 1);
//             }
//         } else {
//             this.lines[row] = this.lines[row].slice(0, col - 1) + this.lines[row].slice(col);
//         }
//     }

//     getCaretPositionFromCoordinate(x, y) {
//         const ctx = document.createElement('canvas').getContext('2d');
//         ctx.font = this.font;
//         const row = Math.floor((y - this.position.y) / this.lineHeight);
//         if (row < 0 || row >= this.lines.length) return { row: this.lines.length - 1, col: this.lines[this.lines.length - 1].length };
//         const line = this.lines[row];
//         for (let i = 0; i <= line.length; i++) {
//             const width = ctx.measureText(line.slice(0, i)).width;
//             if (x < this.position.x + width) {
//                 return { row, col: i };
//             }
//         }
//         return { row, col: line.length };
//     }

//     getTextObjectAtPosition(x, y) {
//         for (let i = 0; i < this.textObjects.length; i++) {
//             const textObject = this.textObjects[i];
//             if (x >= textObject.x && x <= textObject.x + this.ctx.measureText(textObject.text).width &&
//                 y >= textObject.y - parseInt(this.ctx.font) && y <= textObject.y) {
//                 const caretIndex = this.getCaretIndexFromPosition(textObject, x - textObject.x);
//                 return { textObject, index: i, caretIndex };
//             }
//         }
//         return null;
//     }

//     getCaretIndexFromPosition(textObject, x) {
//         this.ctx.font = this.getDefaultFont();
//         let totalWidth = 0;
//         for (let i = 0; i < textObject.text.length; i++) {
//             const charWidth = this.ctx.measureText(textObject.text[i]).width;
//             if (totalWidth + charWidth / 2 > x) {
//                 return i;
//             }
//             totalWidth += charWidth;
//         }
//         return textObject.text.length;
//     }    

//     setFont(font) {
//         this.font = font;
//     }

//     setColor(color) {
//         this.color = color;
//     }

//     addToHistory() {
//         this.history = this.history.slice(0, this.historyIndex + 1);
//         this.history.push(JSON.stringify(this.lines));
//         this.historyIndex++;
//     }

//     undo() {
//         if (this.historyIndex > 0) {
//             this.historyIndex--;
//             this.lines = JSON.parse(this.history[this.historyIndex]);
//         }
//     }

//     redo() {
//         if (this.historyIndex < this.history.length - 1) {
//             this.historyIndex++;
//             this.lines = JSON.parse(this.history[this.historyIndex]);
//         }
//     }

//     clear() {
//         this.addToHistory();
//         this.lines = [''];
//         this.position = { x: 0, y: 0 };
//         this.historyIndex = 0;
//         this.history = [JSON.stringify(this.lines)];
//     }

//     resize(width, height) {
//         // TextDataLayerの場合、サイズ自体は変更しないが、
//         // 表示位置を調整することができます
//         this.position = {
//             x: Math.min(this.position.x, width - 10),  // 10pxのマージンを確保
//             y: Math.min(this.position.y, height - this.lineHeight)
//         };

//         // テキストが新しいサイズに収まるように調整
//         const ctx = document.createElement('canvas').getContext('2d');
//         ctx.font = this.font;
//         this.lines = this.lines.map(line => {
//             let newLine = '';
//             for (let char of line) {
//                 if (ctx.measureText(newLine + char).width > width - 20) {  // 20pxのマージンを確保
//                     break;
//                 }
//                 newLine += char;
//             }
//             return newLine;
//         });

//         this.addToHistory();
//     }

//     copy() {
//         const newLayer = new TextDataLayer(`${this.name} (Copy)`);
//         newLayer.lines = [...this.lines];
//         newLayer.font = this.font;
//         newLayer.color = this.color;
//         newLayer.position = {...this.position};
//         newLayer.lineHeight = this.lineHeight;
//         newLayer.history = this.history.map(h => JSON.parse(JSON.stringify(h)));
//         newLayer.historyIndex = this.historyIndex;
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         newLayer.opacity = this.opacity;
//         return newLayer;
//     }


//     // // テキスト要素を追加
//     // addTextElement(text, x, y) {
//     //     const newTextElement = {
//     //         text: text,
//     //         x: x,
//     //         y: y,
//     //         font: this.font,
//     //         fillColor: this.fillColor,
//     //         textAlign: this.textAlign,
//     //         textBaseline: this.textBaseline,
//     //     };
//     //     this.textElements.push(newTextElement);
//     //     return newTextElement;
//     // }

//     // // テキスト要素を削除
//     // removeTextElement(index) {
//     //     if (index >= 0 && index < this.textElements.length) {
//     //         this.textElements.splice(index, 1);
//     //     }
//     // }

//     // // テキスト要素を編集
//     // editTextElement(index, newText) {
//     //     if (index >= 0 && index < this.textElements.length) {
//     //         this.textElements[index].text = newText;
//     //     }
//     // }

//     // // レイヤーの描画処理 (LayerBoardから呼び出される)
//     // draw(ctx, layerBoard) {
//     //     ctx.globalAlpha = this.opacity;
//     //     ctx.globalCompositeOperation = this.blendMode;
//     //     this.textElements.forEach(textElement => {
//     //         ctx.font = textElement.font;
//     //         ctx.fillStyle = textElement.fillColor;
//     //         ctx.textAlign = textElement.textAlign;
//     //         ctx.textBaseline = textElement.textBaseline;
//     //         ctx.fillText(textElement.text, textElement.x, textElement.y);
//     //     });
//     // }

//     // // レイヤーのクリア
//     // clear() {
//     //     this.textElements = [];
//     // }

//     // // レイヤーのリサイズ (リサイズが必要な場合)
//     // resize(width, height) {
//     //     // TextLayerの場合、基本的にはリサイズは不要だが、
//     //     // 必要に応じてテキスト要素の位置を調整する場合はここで処理を行う
//     // }

//     // // レイヤーを複製
//     // copy() {
//     //     const newLayer = new TextDataLayer(`${this.name} (Copy)`);
//     //     newLayer.textElements = JSON.parse(JSON.stringify(this.textElements));
//     //     newLayer.font = this.font;
//     //     newLayer.fillColor = this.fillColor;
//     //     newLayer.textAlign = this.textAlign;
//     //     newLayer.textBaseline = this.textBaseline;
//     //     newLayer.blendMode = this.blendMode;
//     //     newLayer.visible = this.visible;
//     //     newLayer.opacity = this.opacity;
//     //     return newLayer;
//     // }
// }

// class TextCanvasLayer extends BaseTextLayer {
//     constructor(name, width, height) {
//         super(name);
//         // this.layerType = 'text';
//         // this.classIdentifier = 'layer';
//         // this.textElements = [];

//         this.canvas = document.createElement('canvas');
//         this.canvas.width = width;
//         this.canvas.height = height;
//         this.ctx = this.canvas.getContext('2d');
//     }

//     draw(ctx, layerBoard) {

//         console.log('textCanvasLayer.draw');
//         console.log(ctx);
        

//         ctx.globalAlpha = this.opacity;
//         ctx.globalCompositeOperation = this.blendMode;
//         ctx.drawImage(this.canvas, 0, 0);
//     }

//     redraw() {
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//         this.textObjects.forEach(textObject => {
//             this.renderTextObject(this.ctx, textObject);
//         });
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
//                 ctx.fillText(line[i], x, y);
//                 x += ctx.measureText(line[i]).width;
//                 currentIndex++;
//             }
//             y += parseInt(ctx.font); // 行の高さとして使用
//             currentIndex++; // 改行文字のインデックスを考慮
//         });
//     }

//     // renderText(ctx) {
//     //     let currentIndex = 0;
//     //     const lines = this.textObject.text.split('\n');
//     //     let y = 0;

//     //     lines.forEach(line => {
//     //         let x = 0;
//     //         for (let i = 0; i < line.length; i++) {
//     //             const styles = this.textObject.getStyleAt(currentIndex);
//     //             this.applyStyles(ctx, styles);
//     //             ctx.fillText(line[i], x, y);
//     //             x += ctx.measureText(line[i]).width;
//     //             currentIndex++;
//     //         }
//     //         y += parseInt(ctx.font); // 行の高さとして使用
//     //         currentIndex++; // 改行文字のインデックスを考慮
//     //     });
//     // }    

//     applyStyles(ctx, styles) {
//         // デフォルトスタイルをセット
//         ctx.font = '16px Arial';
//         ctx.fillStyle = 'black';
//         ctx.textBaseline = 'alphabetic';

//         styles.forEach(style => {
//             if (style.font) ctx.font = style.font;
//             if (style.color) ctx.fillStyle = style.color;
//             if (style.baseline) ctx.textBaseline = style.baseline;
//             // その他のスタイル（下線、斜体など）も適用可能
//         });
//     }    

//     // addTextObject(text, x, y) {
//     //     const index = super.addTextObject(text, x, y);
//     //     this.redraw();
//     //     return index;
//     // }

//     onTextObjectAdded(index) {
//         this.redraw();
//     }

//     setText(index, text) {
//         super.setText(index, text);
//         this.redraw();
//     }

//     addStyle(textIndex, startIndex, endIndex, style) {
//         super.addStyle(textIndex, startIndex, endIndex, style);
//         this.redraw();
//     }

//     insertText(textIndex, index, newText) {
//         super.insertText(textIndex, index, newText);
//         this.redraw();
//     }

//     deleteText(textIndex, startIndex, endIndex) {
//         super.deleteText(textIndex, startIndex, endIndex);
//         this.redraw();
//     }
//     clear() {
//         this.textElements = [];
//         this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
//     }

//     copy() {
//         const newLayer = new TextCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height);
//         newLayer.textElements = JSON.parse(JSON.stringify(this.textElements));
//         newLayer.ctx.drawImage(this.canvas, 0, 0);
//         newLayer.opacity = this.opacity;
//         newLayer.blendMode = this.blendMode;
//         newLayer.visible = this.visible;
//         return newLayer;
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

//     addText(text, x, y, font, color) {
//         this.textElements.push({ text, x, y, font, color });
//         this.redraw();
//     }
    
//     editText(index, newText) {
//         if (index >= 0 && index < this.textElements.length) {
//             this.textElements[index].text = newText;
//             this.redraw();
//         }
//     }
    
//     removeText(index) {
//         if (index >= 0 && index < this.textElements.length) {
//             this.textElements.splice(index, 1);
//             this.redraw();
//         }
//     }
    
//     setFont(index, font) {
//         if (index >= 0 && index < this.textElements.length) {
//             this.textElements[index].font = font;
//             this.redraw();
//         }
//     }
    
//     setColor(index, color) {
//         if (index >= 0 && index < this.textElements.length) {
//             this.textElements[index].color = color;
//             this.redraw();
//         }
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
//         const ctx = this instanceof TextCanvasLayer ? this.ctx : document.createElement('canvas').getContext('2d');
//         ctx.font = this.getDefaultFont(); // デフォルトのフォントを設定

//         const lines = closestObject.text.split('\n');
//         let totalHeight = 0;
//         let caretLine = lines.length - 1;
//         let caretIndex = closestObject.text.length;

//         for (let i = 0; i < lines.length; i++) {
//             const lineHeight = parseInt(ctx.font); // 簡略化のため、行の高さをフォントサイズとして使用
//             if (totalHeight + lineHeight > y - closestObject.y) {
//                 caretLine = i;
//                 break;
//             }
//             totalHeight += lineHeight;
//         }

//         const line = lines[caretLine];
//         let totalWidth = 0;

//         for (let i = 0; i < line.length; i++) {
//             const styles = closestObject.getStyleAt(caretIndex - (line.length - i));
//             this.applyStyles(ctx, styles);
//             const charWidth = ctx.measureText(line[i]).width;
//             if (totalWidth + charWidth / 2 > x - closestObject.x) {
//                 caretIndex -= line.length - i;
//                 break;
//             }
//             totalWidth += charWidth;
//         }

//         return {
//             textObjectIndex: closestObjectIndex,
//             caretIndex: caretIndex
//         };
//     }


//     getTextObjectAtPosition(x, y) {
//         for (let i = 0; i < this.textObjects.length; i++) {
//             const textObject = this.textObjects[i];
//             if (x >= textObject.x && x <= textObject.x + this.ctx.measureText(textObject.text).width &&
//                 y >= textObject.y - parseInt(this.ctx.font) && y <= textObject.y) {
//                 const caretIndex = this.getCaretIndexFromPosition(textObject, x - textObject.x);
//                 return { textObject, index: i, caretIndex };
//             }
//         }
//         return null;
//     }

//     getCaretIndexFromPosition(textObject, x) {
//         this.ctx.font = this.getDefaultFont();
//         let totalWidth = 0;
//         for (let i = 0; i < textObject.text.length; i++) {
//             const charWidth = this.ctx.measureText(textObject.text[i]).width;
//             if (totalWidth + charWidth / 2 > x) {
//                 return i;
//             }
//             totalWidth += charWidth;
//         }
//         return textObject.text.length;
//     }   

//     getDefaultFont() {
//         return '16px Arial'; // デフォルトのフォントを定義
//     }

//     // getCaretPositionFromCoordinate(x, y) {
//     //     // クリックされた位置に最も近いテキスト要素を見つける
//     //     let closestElement = null;
//     //     let minDistance = Infinity;
//     //     for (let element of this.textElements) {
//     //         const distance = Math.sqrt(Math.pow(x - element.x, 2) + Math.pow(y - element.y, 2));
//     //         if (distance < minDistance) {
//     //             minDistance = distance;
//     //             closestElement = element;
//     //         }
//     //     }

//     //     if (!closestElement) {
//     //         return null; // テキスト要素が見つからない場合
//     //     }

//     //     // 選択されたテキスト要素内でのキャレット位置を計算
//     //     this.ctx.font = closestElement.font;
//     //     const text = closestElement.text;
//     //     let totalWidth = 0;
//     //     let caretIndex = text.length;

//     //     for (let i = 0; i < text.length; i++) {
//     //         const charWidth = this.ctx.measureText(text[i]).width;
//     //         if (totalWidth + charWidth / 2 > x - closestElement.x) {
//     //             caretIndex = i;
//     //             break;
//     //         }
//     //         totalWidth += charWidth;
//     //     }

//     //     return {
//     //         elementIndex: this.textElements.indexOf(closestElement),
//     //         caretIndex: caretIndex
//     //     };
//     // }

//     // キャレット位置に基づいてテキストを挿入するメソッド
    
//     insertTextAtCaret(elementIndex, caretIndex, newText) {
//         if (elementIndex >= 0 && elementIndex < this.textElements.length) {
//             const element = this.textElements[elementIndex];
//             const before = element.text.slice(0, caretIndex);
//             const after = element.text.slice(caretIndex);
//             element.text = before + newText + after;
//             this.redraw();
//         }
//     }

//     // キャレット位置の文字を削除するメソッド
//     deleteCharAtCaret(elementIndex, caretIndex) {
//         if (elementIndex >= 0 && elementIndex < this.textElements.length) {
//             const element = this.textElements[elementIndex];
//             if (caretIndex > 0) {
//                 const before = element.text.slice(0, caretIndex - 1);
//                 const after = element.text.slice(caretIndex);
//                 element.text = before + after;
//                 this.redraw();
//             }
//         }
//     }
// }


class TextDataLayer extends BaseTextLayer {
    constructor(name) {
        super(name);
        this.history = [];
        this.historyIndex = -1;
    }

    getContext() {
        // TextDataLayerは実際のコンテキストを持たないので、
        // テキスト測定用の一時的なキャンバスコンテキストを返す
        return document.createElement('canvas').getContext('2d');
    }

    draw(ctx, layerBoard) {
        this.textObjects.forEach(textObject => {
            this.renderTextObject(ctx, textObject);
        });
    }

    clear() {
        this.textObjects = [];
        this.addToHistory();
    }

    resize(width, height) {
        // TextDataLayerの場合、サイズ変更は単にテキストオブジェクトの位置調整
        this.textObjects.forEach(textObject => {
            textObject.x = Math.min(textObject.x, width - 10);
            textObject.y = Math.min(textObject.y, height - this.getLineHeight(this.getContext()));
        });
        this.addToHistory();
    }

    // 履歴関連のメソッド
    addToHistory() {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(JSON.stringify(this.textObjects));
        this.historyIndex++;
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.textObjects = JSON.parse(this.history[this.historyIndex]);
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.textObjects = JSON.parse(this.history[this.historyIndex]);
        }
    }

    // フックメソッドのオーバーライド
    onTextObjectAdded(index) {
        this.addToHistory();
    }

    onTextUpdated(index) {
        this.addToHistory();
    }

    onStyleAdded(textIndex) {
        this.addToHistory();
    }

    onTextInserted(textIndex, index, newText) {
        this.addToHistory();
    }

    onTextDeleted(textIndex, startIndex, endIndex) {
        this.addToHistory();
    }

    copy() {
        const newLayer = new TextDataLayer(`${this.name} (Copy)`);
        newLayer.textObjects = JSON.parse(JSON.stringify(this.textObjects));
        newLayer.history = this.history.map(h => JSON.parse(JSON.stringify(h)));
        newLayer.historyIndex = this.historyIndex;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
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

    getContext() {
        return this.ctx;
    }

    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    clear() {
        this.textObjects = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    resize(width, height) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0, width, height);
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.drawImage(tempCanvas, 0, 0);
    }

    redraw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.textObjects.forEach(textObject => {
            this.renderTextObject(this.ctx, textObject);
        });
    }

    // フックメソッドのオーバーライド
    onTextObjectAdded(index) {
        this.redraw();
    }

    onTextUpdated(index) {
        this.redraw();
    }

    onStyleAdded(textIndex) {
        this.redraw();
    }

    onTextInserted(textIndex, index, newText) {
        this.redraw();
    }

    onTextDeleted(textIndex, startIndex, endIndex) {
        this.redraw();
    }

    copy() {
        const newLayer = new TextCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height);
        newLayer.textObjects = JSON.parse(JSON.stringify(this.textObjects));
        newLayer.ctx.drawImage(this.canvas, 0, 0);
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }

    getCaretPositionFromCoordinate(x, y) {
        // クリックされた位置に最も近いテキストオブジェクトを見つける
        let closestObject = null;
        let minDistance = Infinity;
        let closestObjectIndex = -1;

        this.textObjects.forEach((textObject, index) => {
            const distance = Math.sqrt(Math.pow(x - textObject.x, 2) + Math.pow(y - textObject.y, 2));
            if (distance < minDistance) {
                minDistance = distance;
                closestObject = textObject;
                closestObjectIndex = index;
            }
        });

        if (!closestObject) {
            return null; // テキストオブジェクトが見つからない場合
        }

        // 選択されたテキストオブジェクト内でのキャレット位置を計算
        const caretIndex = this.getCaretIndexFromPosition(closestObject, x - closestObject.x);

        return {
            textObjectIndex: closestObjectIndex,
            caretIndex: caretIndex
        };
    }
}
