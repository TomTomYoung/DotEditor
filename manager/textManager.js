

// class TextObject {
//     constructor(text = '', x = 0, y = 0) {
//         this.text = text;

//         //ここでのx,yは文字列の左下座標
//         this.x = x;
//         this.y = y;
//         this.styles = [];
//     }

//     addStyle(startIndex, endIndex, style) {
//         this.styles.push({ start: startIndex, end: endIndex, ...style });
//     }

//     insertText(index, newText) {
//         this.text = this.text.slice(0, index) + newText + this.text.slice(index);
//         this.adjustStyles(index, newText.length);
//     }

//     deleteText(startIndex, endIndex) {
//         const deleteLength = endIndex - startIndex;
//         this.text = this.text.slice(0, startIndex) + this.text.slice(endIndex);
//         this.adjustStyles(startIndex, -deleteLength);
//     }

//     adjustStyles(index, changeLength) {
//         this.styles = this.styles.filter(style => !(style.start >= index && style.end <= index + changeLength));
//         this.styles.forEach(style => {
//             if (style.start > index) {
//                 style.start += changeLength;
//             }
//             if (style.end > index) {
//                 style.end = Math.max(style.end + changeLength, index);
//             }
//         });
//     }

//     getStyleAt(index) {
//         return this.styles.filter(style => style.start <= index && style.end > index);
//     }
// }


class TextObject {
    constructor(id, text, x, y) {
        this.id = id;
        this.text = text;
        this.x = x;
        this.y = y;
    }

    setText(newText) {
        this.text = newText;
    }    

    addChar(index, char) {
        this.text = this.text.slice(0, index) + char + this.text.slice(index);
    }

    insertChar(index, char) {
        this.addChar(index, char);
    }

    delChar(index) {
        if (index > 0 && index <= this.text.length) {
            this.text = this.text.slice(0, index - 1) + this.text.slice(index);
        }
    }

    addText(index, text) {
        this.text = this.text.slice(0, index) + text + this.text.slice(index);
    }

    insertText(index, text) {
        this.addText(index, text);
    }

    delText(startIndex, endIndex) {
        if (startIndex >= 0 && endIndex <= this.text.length && startIndex < endIndex) {
            this.text = this.text.slice(0, startIndex) + this.text.slice(endIndex);
        }
    }    
}

//TextObjectを管理する
//textごとにfont, style, caret位置をマッチングさせるのはこいつである。
//レイヤーはレイヤーマネージャーの管轄だから関知しない。
class TextManager {
    static instance = null;

    constructor() {
        if (TextManager.instance) {
            return TextManager.instance;
        }
        TextManager.instance = this;

        this.textObjects = new Map(); // TextObject ID to TextObject
        this.layerAssignments = new Map(); // TextObject ID to Layer ID
        this.styles = new Map(); // TextObject ID to array of style objects
        this.fonts = new Map(); // TextObject ID to font string
    }

    static getInstance() {
        if (!TextManager.instance) {
            TextManager.instance = new TextManager();
        }
        return TextManager.instance;
    }

    //#region text

    setText(textObjectId, newText) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            textObject.setText(newText);
            this.notifyTextChanged(textObjectId);
        }
    }

    addChar(textObjectId, index, char) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            textObject.addChar(index, char);
            this.notifyTextChanged(textObjectId);
        }
    }

    insertChar(textObjectId, index, char) {
        this.addChar(textObjectId, index, char);
    }

    delChar(textObjectId, index) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            textObject.delChar(index);
            this.notifyTextChanged(textObjectId);
        }
    }

    addText(textObjectId, index, text) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            textObject.addText(index, text);
            this.notifyTextChanged(textObjectId);
        }
    }

    insertText(textObjectId, index, text) {
        this.addText(textObjectId, index, text);
    }

    delText(textObjectId, startIndex, endIndex) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            textObject.delText(startIndex, endIndex);
            this.notifyTextChanged(textObjectId);
        }
    }

    notifyTextChanged(textObjectId) {
        // テキストが変更されたことを通知するメソッド
        // 例えば、関連するレイヤーの再描画をトリガーするなど
    }

    //#endregion text

    createTextObject(text, x, y) {
        const id = this.generateUniqueId();
        const textObject = new TextObject(id, text, x, y);
        this.textObjects.set(id, textObject);
        return id;
    }

    assignToLayer(textObjectId, layerId) {
        this.layerAssignments.set(textObjectId, layerId);
    }

    getLayerForTextObject(textObjectId) {
        return this.layerAssignments.get(textObjectId);
    }

    setFont(textObjectId, font) {
        this.fonts.set(textObjectId, font);
    }

    getFont(textObjectId) {
        return this.fonts.get(textObjectId) || '16px Arial'; // デフォルトフォント
    }

    addStyle(textObjectId, startIndex, endIndex, style) {
        if (!this.styles.has(textObjectId)) {
            this.styles.set(textObjectId, []);
        }
        this.styles.get(textObjectId).push({ startIndex, endIndex, ...style });
    }

    getStylesForTextObject(textObjectId) {
        return this.styles.get(textObjectId) || [];
    }

    getTextObjectsForLayer(layerId) {
        return Array.from(this.layerAssignments.entries())
            .filter(([textObjectId, assignedLayerId]) => assignedLayerId === layerId)
            .map(([textObjectId]) => this.textObjects.get(textObjectId));
    }

    updateTextObject(textObjectId, updates) {
        const textObject = this.textObjects.get(textObjectId);
        if (textObject) {
            Object.assign(textObject, updates);
        }
    }

    deleteTextObject(textObjectId) {
        this.textObjects.delete(textObjectId);
        this.layerAssignments.delete(textObjectId);
        this.styles.delete(textObjectId);
        this.fonts.delete(textObjectId);
    }

    generateUniqueId() {
        return 'text_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }


    getTextObjectAtPosition(layerId, x, y, ctx) {
        const textObjects = this.getTextObjectsForLayer(layerId);

        for (const textObject of textObjects) {
            const font = this.getFont(textObject.id);
            ctx.font = font;
            const textWidth = ctx.measureText(textObject.text).width;
            const textHeight = parseInt(font); // 簡易的な高さ計算

            if (x >= textObject.x && x <= textObject.x + textWidth &&
                y >= textObject.y - textHeight && y <= textObject.y) {
                return textObject;
            }
        }

        return null;
    }

    // getCaretIndexFromPosition(textObjectId, x) {
    //     const textObject = this.textObjects.get(textObjectId);
    //     const font = this.getFont(textObjectId);
    //     const ctx = document.createElement('canvas').getContext('2d');
    //     ctx.font = font;

    //     let totalWidth = 0;
    //     for (let i = 0; i < textObject.text.length; i++) {
    //         const charWidth = ctx.measureText(textObject.text[i]).width;
    //         if (totalWidth + charWidth / 2 > x) {
    //             return i;
    //         }
    //         totalWidth += charWidth;
    //     }

    //     return textObject.text.length;
    // }

    // // テキストの測定をTextManagerで行う新しいメソッド
    // measureText(textObjectId, text) {
    //     const font = this.getFont(textObjectId);
    //     const ctx = document.createElement('canvas').getContext('2d');
    //     ctx.font = font;
    //     return ctx.measureText(text);
    // }   
    
    



    // getCaretIndexFromPosition(textObjectId, x, y) {
    //     const textObject = this.textObjects.get(textObjectId);
    //     const font = this.getFont(textObjectId);
    //     const ctx = document.createElement('canvas').getContext('2d');
    //     ctx.font = font;

    //     const lines = textObject.text.split('\n');
    //     const lineHeight = parseInt(font);
    //     const lineIndex = Math.floor(y / lineHeight);

    //     if (lineIndex >= lines.length) {
    //         return textObject.text.length;
    //     }

    //     const line = lines[lineIndex];
    //     let totalWidth = 0;
    //     for (let i = 0; i < line.length; i++) {
    //         const charWidth = ctx.measureText(line[i]).width;
    //         if (totalWidth + charWidth / 2 > x) {
    //             return textObject.text.split('\n').slice(0, lineIndex).join('\n').length + lineIndex + i;
    //         }
    //         totalWidth += charWidth;
    //     }

    //     return textObject.text.split('\n').slice(0, lineIndex + 1).join('\n').length + lineIndex;
    // }    

    measureText(textObjectId, text) {
        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;
        const lines = text.split('\n');
        return {
            width: Math.max(...lines.map(line => ctx.measureText(line).width)),
            height: parseInt(font) * lines.length
        };
    }

    getCaretIndexFromPosition(textObjectId, x, y) {
        const textObject = this.textObjects.get(textObjectId);
        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;
    
        const lines = textObject.text.split('\n');
        const lineHeight = parseInt(font);
        
        // y座標が負の場合やテキスト範囲外の場合を処理
        if (y < 0) return 0;
        const maxY = lines.length * lineHeight;
        if (y >= maxY) return textObject.text.length;
    
        const lineIndex = Math.floor(y / lineHeight);
    
        if (lineIndex >= lines.length) {
            return textObject.text.length;
        }
    
        const line = lines[lineIndex];
        let totalWidth = 0;
        for (let i = 0; i < line.length; i++) {
            const charWidth = ctx.measureText(line[i]).width;
            if (totalWidth + charWidth / 2 > x) {
                return textObject.text.split('\n').slice(0, lineIndex).join('\n').length + lineIndex + i;
            }
            totalWidth += charWidth;
        }
    
        return textObject.text.split('\n').slice(0, lineIndex + 1).join('\n').length + lineIndex;
    }
    

    applyStyles(ctx, styles) {
        styles.forEach(style => {
            if (style.color) ctx.fillStyle = style.color;
            if (style.font) ctx.font = style.font;
            // 他のスタイルプロパティも適用可能
        });
    }

    getCaretPositionFromCoordinate(layerId, x, y) {
        const textObject = this.getTextObjectAtPosition(layerId, x, y);
        if (textObject) {
            return this.getCaretIndexFromPosition(textObject.id, x - textObject.x);
        }
        return null;
    }

    isPointInTextObject(textObjectId, x, y) {
        const textObject = this.textObjects.get(textObjectId);
        if (!textObject) return false;

        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;
        const textWidth = ctx.measureText(textObject.text).width;
        const textHeight = parseInt(font); // 簡易的な高さ計算

        return x >= textObject.x && x <= textObject.x + textWidth &&
               y >= textObject.y - textHeight && y <= textObject.y;
    }    

}
