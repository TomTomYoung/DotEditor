class TextDataLayer extends BaseLayer {
    constructor(name = "") {
        super(name);
        this.layerType = 'text';
        this.classIdentifier = 'layer';

        // テキスト要素のデータを保持する
        this.textElements = [];
        this.font = '16px Arial';
        this.fillColor = '#000000';
        this.textAlign = 'left';
        this.textBaseline = 'top';
    }

    // テキスト要素を追加
    addTextElement(text, x, y) {
        const newTextElement = {
            text: text,
            x: x,
            y: y,
            font: this.font,
            fillColor: this.fillColor,
            textAlign: this.textAlign,
            textBaseline: this.textBaseline,
        };
        this.textElements.push(newTextElement);
        return newTextElement;
    }

    // テキスト要素を削除
    removeTextElement(index) {
        if (index >= 0 && index < this.textElements.length) {
            this.textElements.splice(index, 1);
        }
    }

    // テキスト要素を編集
    editTextElement(index, newText) {
        if (index >= 0 && index < this.textElements.length) {
            this.textElements[index].text = newText;
        }
    }

    // レイヤーの描画処理 (LayerBoardから呼び出される)
    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        this.textElements.forEach(textElement => {
            ctx.font = textElement.font;
            ctx.fillStyle = textElement.fillColor;
            ctx.textAlign = textElement.textAlign;
            ctx.textBaseline = textElement.textBaseline;
            ctx.fillText(textElement.text, textElement.x, textElement.y);
        });
    }

    // レイヤーのクリア
    clear() {
        this.textElements = [];
    }

    // レイヤーのリサイズ (リサイズが必要な場合)
    resize(width, height) {
        // TextLayerの場合、基本的にはリサイズは不要だが、
        // 必要に応じてテキスト要素の位置を調整する場合はここで処理を行う
    }

    // レイヤーを複製
    copy() {
        const newLayer = new TextDataLayer(`${this.name} (Copy)`);
        newLayer.textElements = JSON.parse(JSON.stringify(this.textElements));
        newLayer.font = this.font;
        newLayer.fillColor = this.fillColor;
        newLayer.textAlign = this.textAlign;
        newLayer.textBaseline = this.textBaseline;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }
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