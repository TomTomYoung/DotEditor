







class TextDataLayer extends BaseLayer {
    constructor(name = "") {
        super(name);
        this.layerType = 'text';
        this.classIdentifier = 'layer';

        //テキスト要素のデータを保持する
        // this.textElements = [];
        // this.font = '16px Arial';
        // this.fillColor = '#000000';
        // this.textAlign = 'left';
        // this.textBaseline = 'top';


        this.lines = [''];//行ごとに保持
        this.font = '16px Arial';
        this.color = 'black';
        this.position = { x: 0, y: 0 };
        this.lineHeight = 20;
        this.history = [];
        this.historyIndex = -1;        

    }


    draw(ctx) {
        ctx.font = this.font;
        ctx.fillStyle = this.color;
        this.lines.forEach((line, index) => {
            ctx.fillText(line, this.position.x, this.position.y + index * this.lineHeight);
        });
    }

    setText(text) {
        this.addToHistory();
        this.lines = text.split('\n');
    }

    getText() {
        return this.lines.join('\n');
    }

    insertCharAtCaret(char, row, col) {
        this.addToHistory();
        if (char === '\n') {
            const currentLine = this.lines[row];
            this.lines[row] = currentLine.slice(0, col);
            this.lines.splice(row + 1, 0, currentLine.slice(col));
        } else {
            this.lines[row] = this.lines[row].slice(0, col) + char + this.lines[row].slice(col);
        }
    }

    removeCharAtCaret(row, col) {
        this.addToHistory();
        if (col === 0) {
            if (row > 0) {
                const currentLine = this.lines[row];
                this.lines[row - 1] += currentLine;
                this.lines.splice(row, 1);
            }
        } else {
            this.lines[row] = this.lines[row].slice(0, col - 1) + this.lines[row].slice(col);
        }
    }

    getCaretPositionFromCoordinate(x, y) {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = this.font;
        const row = Math.floor((y - this.position.y) / this.lineHeight);
        if (row < 0 || row >= this.lines.length) return { row: this.lines.length - 1, col: this.lines[this.lines.length - 1].length };
        const line = this.lines[row];
        for (let i = 0; i <= line.length; i++) {
            const width = ctx.measureText(line.slice(0, i)).width;
            if (x < this.position.x + width) {
                return { row, col: i };
            }
        }
        return { row, col: line.length };
    }

    setFont(font) {
        this.font = font;
    }

    setColor(color) {
        this.color = color;
    }

    addToHistory() {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(JSON.stringify(this.lines));
        this.historyIndex++;
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.lines = JSON.parse(this.history[this.historyIndex]);
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.lines = JSON.parse(this.history[this.historyIndex]);
        }
    }

    clear() {
        this.addToHistory();
        this.lines = [''];
        this.position = { x: 0, y: 0 };
        this.historyIndex = 0;
        this.history = [JSON.stringify(this.lines)];
    }

    resize(width, height) {
        // TextDataLayerの場合、サイズ自体は変更しないが、
        // 表示位置を調整することができます
        this.position = {
            x: Math.min(this.position.x, width - 10),  // 10pxのマージンを確保
            y: Math.min(this.position.y, height - this.lineHeight)
        };

        // テキストが新しいサイズに収まるように調整
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = this.font;
        this.lines = this.lines.map(line => {
            let newLine = '';
            for (let char of line) {
                if (ctx.measureText(newLine + char).width > width - 20) {  // 20pxのマージンを確保
                    break;
                }
                newLine += char;
            }
            return newLine;
        });

        this.addToHistory();
    }

    copy() {
        const newLayer = new TextDataLayer(`${this.name} (Copy)`);
        newLayer.lines = [...this.lines];
        newLayer.font = this.font;
        newLayer.color = this.color;
        newLayer.position = {...this.position};
        newLayer.lineHeight = this.lineHeight;
        newLayer.history = this.history.map(h => JSON.parse(JSON.stringify(h)));
        newLayer.historyIndex = this.historyIndex;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }


    // // テキスト要素を追加
    // addTextElement(text, x, y) {
    //     const newTextElement = {
    //         text: text,
    //         x: x,
    //         y: y,
    //         font: this.font,
    //         fillColor: this.fillColor,
    //         textAlign: this.textAlign,
    //         textBaseline: this.textBaseline,
    //     };
    //     this.textElements.push(newTextElement);
    //     return newTextElement;
    // }

    // // テキスト要素を削除
    // removeTextElement(index) {
    //     if (index >= 0 && index < this.textElements.length) {
    //         this.textElements.splice(index, 1);
    //     }
    // }

    // // テキスト要素を編集
    // editTextElement(index, newText) {
    //     if (index >= 0 && index < this.textElements.length) {
    //         this.textElements[index].text = newText;
    //     }
    // }

    // // レイヤーの描画処理 (LayerBoardから呼び出される)
    // draw(ctx, layerBoard) {
    //     ctx.globalAlpha = this.opacity;
    //     ctx.globalCompositeOperation = this.blendMode;
    //     this.textElements.forEach(textElement => {
    //         ctx.font = textElement.font;
    //         ctx.fillStyle = textElement.fillColor;
    //         ctx.textAlign = textElement.textAlign;
    //         ctx.textBaseline = textElement.textBaseline;
    //         ctx.fillText(textElement.text, textElement.x, textElement.y);
    //     });
    // }

    // // レイヤーのクリア
    // clear() {
    //     this.textElements = [];
    // }

    // // レイヤーのリサイズ (リサイズが必要な場合)
    // resize(width, height) {
    //     // TextLayerの場合、基本的にはリサイズは不要だが、
    //     // 必要に応じてテキスト要素の位置を調整する場合はここで処理を行う
    // }

    // // レイヤーを複製
    // copy() {
    //     const newLayer = new TextDataLayer(`${this.name} (Copy)`);
    //     newLayer.textElements = JSON.parse(JSON.stringify(this.textElements));
    //     newLayer.font = this.font;
    //     newLayer.fillColor = this.fillColor;
    //     newLayer.textAlign = this.textAlign;
    //     newLayer.textBaseline = this.textBaseline;
    //     newLayer.blendMode = this.blendMode;
    //     newLayer.visible = this.visible;
    //     newLayer.opacity = this.opacity;
    //     return newLayer;
    // }
}

class TextCanvasLayer extends BaseLayer {
    constructor(name = "", width, height) {
        super(name);
        this.layerType = 'text';
        this.classIdentifier = 'layer';
        this.textElements = [];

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

    redraw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.textElements.forEach(textElement => {
            this.ctx.font = textElement.font;
            this.ctx.fillStyle = textElement.fillColor;
            this.ctx.textAlign = textElement.textAlign;
            this.ctx.textBaseline = textElement.textBaseline;
            this.ctx.fillText(textElement.text, textElement.x, textElement.y);
        });
    }

    clear() {
        this.textElements = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    copy() {
        const newLayer = new TextCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height);
        newLayer.textElements = JSON.parse(JSON.stringify(this.textElements));
        newLayer.ctx.drawImage(this.canvas, 0, 0);
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}