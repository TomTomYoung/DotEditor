
import { BaseTool } from '../../tool/tool.js';




export class TextLayerTool extends BaseTool {
    constructor() {
        super('textLayerTool');
        this.actionTypes = ['LeftClick', 'KeyDown'];
        this.caretPosition = 0;
        this.selectedRange = null;
    }

    init() {
        this.setActionMethod('LeftClick', 'setCaret');
        this.setActionMethod('KeyDown', 'handleKeyInput');
    }

    setCaret(e, layerBoard, coordinate) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof TextLayer) {
            this.caretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate);
            this.selectedRange = null;
            layerBoard.draw();
        }
    }

    handleKeyInput(e, layerBoard) {
        const currentLayer = layerBoard.getCurrentLayer();
        if (currentLayer instanceof TextLayer) {
            if (e.key === 'Backspace') {
                currentLayer.removeCharAtCaret(this.caretPosition);
                this.caretPosition = Math.max(0, this.caretPosition - 1);
            } else if (e.key.length === 1) {
                currentLayer.insertCharAtCaret(e.key, this.caretPosition);
                this.caretPosition++;
            } else if (e.key === 'ArrowLeft') {
                this.caretPosition = Math.max(0, this.caretPosition - 1);
            } else if (e.key === 'ArrowRight') {
                this.caretPosition = Math.min(currentLayer.getText().length, this.caretPosition + 1);
            }
            layerBoard.draw();
        }
    }
}

export class TextTool extends BaseTool {
    constructor() {
        super('textTool');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'LeftDoubleClick', 'Move', 'KeyDown', 'KeyUp'];
        
        this.isObjectMode = true;
        this.isEditMode = false;
        
        this.currentTextObjectId = null;
        this.caretPosition = 0;

        this.dragStartPosition = null;

        this.lastKeyPressTime = 0;
        this.keyPressDelay = 50; // ミリ秒単位でのキー入力の遅延        

        this.addFunction('handleMouseDown', this.handleMouseDown.bind(this));
        this.addFunction('handleMouseDrag', this.handleMouseDrag.bind(this));
        this.addFunction('handleMouseUp', this.handleMouseUp.bind(this));
        this.addFunction('handleDoubleClick', this.handleDoubleClick.bind(this));                
        this.addFunction('handleMouseMove', this.handleMouseMove.bind(this));
        this.addFunction('handleKeyDown', this.handleKeyDown.bind(this));
        this.addFunction('handleKeyUp', this.handleKeyUp.bind(this));
        
    }

    init() {
        this.setActionMethod('LeftDown', 'handleMouseDown');
        this.setActionMethod('LeftDrag', 'handleMouseDrag');        
        this.setActionMethod('LeftUp', 'handleMouseUp');     
        this.setActionMethod('LeftDoubleClick', 'handleDoubleClick');
        this.setActionMethod('Move', 'handleMouseMove');   
        this.setActionMethod('KeyDown', 'handleKeyDown');
        this.setActionMethod('KeyUp', 'handleKeyUp');
    }

    get currentTextObject(){
        const textManager = TextManager.getInstance();
        return textManager.textObjects.get(this.currentTextObjectId);
    }

    handleMouseDown(e, layerBoard, coordinate) {
        const textManager = TextManager.getInstance();
        const currentLayer = layerBoard.getCurrentLayer();
        if (!(currentLayer instanceof BaseTextLayer)) {
            console.warn("Current layer is not a BaseTextLayer");
            return;
        }

        const clickedTextObject = textManager.getTextObjectAtPosition(currentLayer.id, coordinate.x, coordinate.y);

        if(clickedTextObject && !this.isObjectMode && !this.isEditMode){
            this.isObjectMode = true;
            this.isEditMode = false;
            this.currentTextObjectId = clickedTextObject.id;
        //Hit & Object mode            
        } else if(clickedTextObject && this.isObjectMode && !this.isEditMode){

            console.log("Hit & Object mode");

            this.currentTextObjectId = clickedTextObject.id;
            this.dragStartPosition = {
                x: coordinate.x - clickedTextObject.x,
                y: coordinate.y - clickedTextObject.y
            };            
            
        //Hit & Edit mode
        } else if (clickedTextObject && !this.isObjectMode && this.isEditMode) {

            console.log("Hit & Edit mode");
            
            this.currentTextObjectId = clickedTextObject.id;
            this.caretPosition = textManager.getCaretIndexFromPosition(
                clickedTextObject.id, coordinate.x - clickedTextObject.x, coordinate.y - clickedTextObject.y);
            
        //なんのモードでもない時に外した->新規作成
        } else if(!clickedTextObject && !this.isObjectMode && !this.isEditMode){

            console.log("なんのモードでもない時に外した");

            const newTextObjectId = textManager.createTextObject('', coordinate.x, coordinate.y);
            textManager.assignToLayer(newTextObjectId, currentLayer.id);
            this.currentTextObjectId = newTextObjectId;
            this.caretPosition = 0;

            this.isObjectMode =false;
            this.isEditMode = true;
        //Object mode中に外した
        } else if(!clickedTextObject && this.isObjectMode && !this.isEditMode) {
                
            console.log("Object mode中に外した");

            this.isObjectMode =false;
            this.isEditMode = false;

        //Edit mode中に外した->Object modeに
        } else if(!clickedTextObject && !this.isObjectMode && this.isEditMode) {

            console.log("Edit mode中に外した");

            this.isObjectMode = false;
            this.isEditMode = false;
            this.currentTextObjectId = null;
        }

        //currentLayer.ctxに描画
        if (currentLayer instanceof TextCanvasLayer) {
            currentLayer.clearCanvas();
            currentLayer.render();
        }
        layerBoard.surfaceLayer.clearCanvas();
        //layerBoard.surfaceLayerに描画
        this.drawCaret(layerBoard.surfaceLayer);
        this.drawTextObjectBorder(layerBoard.surfaceLayer);
        //board.ctxに全部統合
        layerBoard.draw();
    }

    handleDoubleClick(e, layerBoard, coordinate){
        const textManager = TextManager.getInstance();
        const currentLayer = layerBoard.getCurrentLayer();
        if (!(currentLayer instanceof BaseTextLayer)) {
            console.warn("Current layer is not a BaseTextLayer");
            return;
        }

        const clickedTextObject = textManager.getTextObjectAtPosition(currentLayer.id, coordinate.x, coordinate.y);

        if(clickedTextObject){
            this.isObjectMode = false;
            this.isEditMode = true;

            this.currentTextObjectId = clickedTextObject.id;
            this.caretPosition = textManager.getCaretIndexFromPosition(
                clickedTextObject.id, coordinate.x - clickedTextObject.x, coordinate.y - clickedTextObject.y);     
            layerBoard.surfaceLayer.clearCanvas();
            //layerBoard.surfaceLayerに描画
            this.drawCaret(layerBoard.surfaceLayer);
            this.drawTextObjectBorder(layerBoard.surfaceLayer);
            //board.ctxに全部統合
            layerBoard.draw();                       
        }        
    }    

    handleMouseDrag = (e, layerBoard) => {

        console.log('handleMouseDrag');
        console.log('isObjectMode :', this.isObjectMode);
        console.log('currentTextObject :', this.currentTextObject);
        console.log('dragStartPosition :', this.dragStartPosition);

        if (this.isObjectMode && this.currentTextObject && this.dragStartPosition) {

            console.log('if handleMouseDrag');

            const currentLayer = layerBoard.getCurrentLayer();            
            if (!(currentLayer instanceof TextCanvasLayer)) return;

            const newX = e.offsetX - this.dragStartPosition.x;
            const newY = e.offsetY - this.dragStartPosition.y;

            this.currentTextObject.x = newX;
            this.currentTextObject.y = newY;

            if (currentLayer instanceof TextCanvasLayer) {
                currentLayer.clearCanvas();
                currentLayer.render();
            }
            layerBoard.surfaceLayer.clearCanvas();            
            this.drawCaret(layerBoard.surfaceLayer);
            this.drawTextObjectBorder(layerBoard.surfaceLayer);
            layerBoard.draw();
        }
    }    

    handleMouseMove(e, layerBoard, coordinate) {
        // カーソルスタイルの変更など、必要に応じて実装
    }    

    handleMouseUp(e, layrBoard){
        this.dragStartPosition = null;
    }

    handleKeyDown(e, layerBoard) {
        if (!this.isEditMode || !this.currentTextObjectId) return;

        const currentTime = Date.now();
        if (currentTime - this.lastKeyPressTime < this.keyPressDelay) {
            // 最後のキー入力からの経過時間が設定した遅延時間より短い場合、イベントを無視
            e.preventDefault();
            return;
        }
        this.lastKeyPressTime = currentTime;
        
        const textManager = TextManager.getInstance();
        const currentLayer = layerBoard.getCurrentLayer();

        let caretPositionChange = 0;

        if (e.key === 'Backspace') {
            if (this.caretPosition > 0) {
                textManager.delChar(this.currentTextObjectId, this.caretPosition);
                caretPositionChange = -1;
            }
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            const textObject = textManager.textObjects.get(this.currentTextObjectId);
            const lines = textObject.text.split('\n');
            const currentLineIndex = textObject.text.substr(0, this.caretPosition).split('\n').length - 1;
            const currentLineStart = textObject.text.substr(0, this.caretPosition).lastIndexOf('\n') + 1;
            const currentLineOffset = this.caretPosition - currentLineStart;
    
            if (e.key === 'ArrowDown' && currentLineIndex < lines.length - 1) {                
                //indexOfの第二引数から検索し、最初の改行\nのインデックス+1を次の行のインデックスとする。
                const nextLineStart = textObject.text.indexOf('\n', this.caretPosition) + 1;
                const nextLineEnd = textObject.text.indexOf('\n', nextLineStart);
                const nextLineLength = nextLineEnd === -1 ? textObject.text.length - nextLineStart : nextLineEnd - nextLineStart;
                this.caretPosition = Math.min(nextLineStart + currentLineOffset, nextLineStart + nextLineLength);
            } else if (e.key === 'ArrowUp' && currentLineIndex > 0) {
                const prevLineStart = textObject.text.substr(0, currentLineStart - 1).lastIndexOf('\n') + 1;
                const prevLineEnd = currentLineStart - 1;
                const prevLineLength = prevLineEnd - prevLineStart;
                this.caretPosition = Math.min(prevLineStart + currentLineOffset, prevLineEnd);
            }
                 
        } else if (e.key === 'Delete') {
            textManager.delChar(this.currentTextObjectId, this.caretPosition + 1);
        } else if (e.key === 'ArrowLeft') {
            if (this.caretPosition > 0) {
                caretPositionChange = -1;
            }
        } else if (e.key === 'ArrowRight') {
            const textObject = textManager.textObjects.get(this.currentTextObjectId);
            if (this.caretPosition < textObject.text.length) {
                caretPositionChange = 1;
            }
        } else if (e.key === 'Home') {
            this.caretPosition = 0;
        } else if (e.key === 'End') {
            const textObject = textManager.textObjects.get(this.currentTextObjectId);
            this.caretPosition = textObject.text.length;
        } else if (e.key === 'Enter') {
            textManager.addChar(this.currentTextObjectId, this.caretPosition, '\n');
            caretPositionChange = 1;
        } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
            textManager.addChar(this.currentTextObjectId, this.caretPosition, e.key);
            caretPositionChange = 1;
        }

        this.caretPosition += caretPositionChange;
        const textObject = textManager.textObjects.get(this.currentTextObjectId);
        this.caretPosition = Math.max(0, Math.min(this.caretPosition, textObject.text.length));

        if (currentLayer instanceof TextCanvasLayer) {
            currentLayer.clearCanvas();
            currentLayer.render();
        }

        layerBoard.surfaceLayer.clearCanvas();
        this.drawCaret(layerBoard.surfaceLayer);
        this.drawTextObjectBorder(layerBoard.surfaceLayer);
        layerBoard.draw();

        e.preventDefault();
    }    

    handleKeyUp(e, layerBoard) {
        // 必要に応じて実装
    }



    drawCaret(surfaceLayer) {
        if (!this.isEditMode || !this.currentTextObjectId) return;
    
        const textManager = TextManager.getInstance();
        const textObject = textManager.textObjects.get(this.currentTextObjectId);
        const font = textManager.getFont(textObject.id);
        const lineHeight = textManager.getLineHeight(textObject.id);
    
        const ctx = surfaceLayer.ctx;
        ctx.save();
        ctx.font = font;
    
        const lines = textManager.getLines(textObject.id);
        //caretlineのlinesにおけるindex
        const linesIndex = textManager.getCaretLinesIndex(textObject.id, this.caretPosition);
        //caretlineの先頭のtextにおけるindex
        const lineStartIndex = textManager.getCaretLinesStartIndex(textObject.id, this.caretPosition);        
        
        const lineText = lines[linesIndex];

        const caretX = textObject.x + ctx.measureText(
            lineText.substring(0, this.caretPosition - lineStartIndex)).width;
        const caretY = textObject.y + lineHeight * linesIndex;

        ctx.beginPath();
        ctx.moveTo(caretX, caretY);
        ctx.lineTo(caretX, caretY + lineHeight);
        ctx.strokeStyle = 'black';
        ctx.stroke();
        ctx.restore();
    }

    drawTextObjectBorder(surfaceLayer) {
        const textManager = TextManager.getInstance();
        const currentTextObject = textManager.textObjects.get(this.currentTextObjectId);

        if (!currentTextObject) return;
        
        const ctx = surfaceLayer.ctx;
        ctx.save();
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 1;
        
        let {width:textWidth, height:textHeight} = textManager.measureText(this.currentTextObjectId);

        ctx.strokeRect(
            currentTextObject.x - 2,
            currentTextObject.y - 2,
            textWidth + 4,
            textHeight + 4
        );
        ctx.restore();
    }        
    
}