




export class TextObject {
    constructor(id, text, x, y) {
        this.id = id;
        this.text = text;
        this.x = x;
        this.y = y;
    }


    get lines(){
        return this.text.split('\n');
    }

    get linesCount(){
        this.lines.length;
    }

    //#region text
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

    //#endregion text
}

//TextObjectを管理する
//textごとにfont, style, caret位置をマッチングさせるのはこいつである。
//レイヤーはレイヤーマネージャーの管轄だから関知しない。
export class TextManager {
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

    generateUniqueId() {
        return 'text_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    createTextObject(text, x, y) {
        const id = this.generateUniqueId();
        const textObject = new TextObject(id, text, x, y);
        this.textObjects.set(id, textObject);
        return id;
    }

    //#region map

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
        //ctx.fontは文字列でスタイルが指定される。
        return this.fonts.get(textObjectId) || '16px Arial'; // デフォルトフォント
    }

    getFontSize(textObjectId){
        const font = this.getFont(textObjectId);        
        //正規表現でpx前の数値のみとる。第二引数は基数。
        const fontSize = parseInt(font.match(/\d+px/)[0], 10); 
        //実際にはparseIntが数値のみ抽出するし、
        //fontにはサイズ以外に数字が無いと考えるならparseIntだけでも問題ない可能性がある。
        //const fontSize = parseInt(font);
        return fontSize;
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

    //#endregion map

    applyStyles(ctx, styles) {
        styles.forEach(style => {
            if (style.color) ctx.fillStyle = style.color;
            if (style.font) ctx.font = style.font;
            // 他のスタイルプロパティも適用可能
        });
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



    //Caretが存在する行のlinesにおけるIndex
    getCaretLinesIndex(textObjectId, caretIndex){
        const textObject = this.textObjects.get(textObjectId);
        if(!textObject){
            console.warn(`getCaretLinesIndex : textObject was lost, textObjectId : ${textObjectId}`);
        }
        const startIndex = 0;
        const endIndex = Math.max(0, Math.min(caretIndex, textObject.text.length));

        const linesIndex = textObject.text.substr(startIndex, endIndex).split('\n').length - 1;
        return linesIndex;
    }

    //Caretが存在する行の先頭のtextにおけるIndex
    getCaretLinesStartIndex(textObjectId, caretIndex){
        const textObject = this.textObjects.get(textObjectId);
        if(!textObject){
            console.warn(`getCaretLinesStartIndex : textObject was lost, textObjectId : ${textObjectId}`);
        }        
        const startIndex = 0;
        const endIndex = Math.max(0, Math.min(caretIndex, textObject.text.length));

        const currentLineStartIndex = textObject.text.substr(startIndex, endIndex).lastIndexOf('\n') + 1;
        return currentLineStartIndex;
    }   

    //Caret行のテキスト
    getCaretLineText(textObjectId, caretIndex){
        const lines = this.getLines(textObjectId);
        const linesIndex = this.getCaretLinesIndex(textObjectId, caretIndex);
        const lineText = lines[linesIndex];
        return lineText;
    }

    //Caret行における、Caretの位置X
    getCaretLineX(textObjectId, caretIndex){
        const textObject = this.textObjects.get(textObjectId);
        if(!textObject){
            console.warn(`getCaretLineX : textObject was lost, textObjectId : ${textObjectId}`);
        }

        //linesのindex
        const linesIndex = this.getCaretLinesIndex(textObject.id, caretIndex);        

        //行のテキスト
        const lineText = lines[linesIndex];      
        //行のキャレットまでのテキスト
        const lineTextToCaret = textObject.text.substr(0, textObject.text.indexOf(lineText)).length;


    }



    getLines(textObjectId){
        const textObject = this.textObjects.get(textObjectId);
        const text = textObject.text;
        const lines = text.split('\n');
        return lines;
    }

    getLinesCount(textObjectId){
        const lines = this.getLines(textObjectId)
        return lines.length;
    }

    //#region measure

    measureMaxWidth(textObjectId){
        const lines = this.getLines(textObjectId)
        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;
        return Math.max(...lines.map(line => ctx.measureText(line).width));
    }

    getLineHeight(textObjectId) {
        const fontSize = this.getFontSize(textObjectId);
        // 行の高さは通常、フォントサイズの約1.2〜1.5倍
        return fontSize * 1.2;
    }  

    measureTotalHeight(textObjectId){
        const linesCount = this.getLinesCount(textObjectId);
        //const fontSize = this.getFontSize(textObjectId);
        const lineHeight = this.getLineHeight(textObjectId);
        return lineHeight * linesCount;
    }

    measureText(textObjectId) {
        const lines = this.getLines(textObjectId)
        const linesCount = lines.length;

        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;

        //const fontSize = this.getFontSize(textObjectId);
        const lineHeight = this.getLineHeight(textObjectId);
                
        return {
            width: Math.max(...lines.map(line => ctx.measureText(line).width)),
            height: lineHeight * linesCount
        };
    }    

    //#endregion measure


    getTextObjectAtPosition(layerId, x, y) {
        const textObjects = this.getTextObjectsForLayer(layerId);
        if(!textObjects){
            console.warn(`layerID: ${layerId} was lost`);
        }

        for (const textObject of textObjects) {
            if(!textObject){
                console.warn(`layerID:${layerId}, textObject was lost`);
            }            
            
            if(this.hitTextObject(textObject.id, x, y)){
                return textObject;
            }
        }
        return null;
    }

    hitTextObject(textObjectId, x, y){
        const textObject = this.textObjects.get(textObjectId);
        const measure = this.measureText(textObjectId);
        const textWidth = measure.width;
        const textHeight= measure.height;
        
        if (textObject.x <= x && x <= textObject.x + textWidth &&
            textObject.y <= y && y <= textObject.y + textHeight) {
            return true;
        }
        return false;
    }


    //caretIndex=文字列[]のindexを返す
    //tx, ty : textObjectの左上が原点
    getCaretIndexFromPosition(textObjectId, tx, ty) {
        const textObject = this.textObjects.get(textObjectId);
        const font = this.getFont(textObjectId);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = font;
    
        const lines = this.getLines(textObjectId);
        const linesCount = lines.length;
        const maxLineIndex = linesCount-1;
        const lineHeight = this.getLineHeight(textObjectId);
        const totalHeight = this.measureTotalHeight(textObjectId);
        
        // y座標が負の場合やテキスト範囲外の場合を処理
        if (ty < 0) return 0;        
        if (ty >= totalHeight) return textObject.text.length;
    
        const lineIndex = Math.floor(ty / lineHeight);
        if (lineIndex > maxLineIndex) {
            return textObject.text.length;
        }
    

        //行ごと
        const line = lines[lineIndex];
        if(!line){
            console.warn(`line is lost, line : ${lines} lineIndex : ${lineIndex}`)
        }

        let totalWidth = 0;
        for (let i = 0; i < line.length; i++) {
            const charWidth = ctx.measureText(line[i]).width;
            //xがある文字より左である=見つけた
            if (totalWidth + charWidth / 2 > tx) {
                return lines.slice(0, lineIndex).join('\n').length + i;
                //split('\n'):改行による分割
                //slice: 0, lineIndexまで取り出す。
                //join('\n'):改行による再結合
                //join('\n').length:再結合文字列の長さ
                //return textObject.text.split('\n').slice(0, lineIndex).join('\n').length + lineIndex + i;
            }
            totalWidth += charWidth;
        }    
        return lines.slice(0, lineIndex + 1).join('\n').length;
        //return textObject.text.split('\n').slice(0, lineIndex + 1).join('\n').length + lineIndex;
    }
    
    getCaretPositionFromCoordinate(layerId, x, y) {
        const textObject = this.getTextObjectAtPosition(layerId, x, y);
        if (textObject) {
            return this.getCaretIndexFromPosition(textObject.id, x - textObject.x, y - textObject.y);
        }
        return null;
    }

}
