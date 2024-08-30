




// class TextTool extends BaseTool {
//     constructor() {
//         super('textTool');
//         this.actionTypes = ['LeftDown', 'LeftUp', 'Move', 'KeyDown', 'KeyUp', 'DoubleClick'];
//         this.isObjectMode = true; // オブジェクトモードをデフォルトに
//         this.isEditing = false;
//         this.isShiftPressed = false;
//         this.currentTextObject = null;
//         this.caretPosition = { textObjectIndex: -1, caretIndex: 0 };
//         this.selectionStart = null;
//         this.selectionEnd = null;
//         this.isDragging = false;
//         this.dragStartPosition = { x: 0, y: 0 };

//         this.lastKeyPressTime = 0;
//         this.keyPressDelay = 50; // ミリ秒単位でのキー入力の遅延

//         //this.addFunction('handleClick', this.handleClick.bind(this));
//         //this.addFunction('handleMove', this.handleMove.bind(this));

//         this.addFunction('handleMouseDown', this.handleMouseDown.bind(this));
//         this.addFunction('handleMouseMove', this.handleMouseMove.bind(this));
//         this.addFunction('handleKeyDown', this.handleKeyDown.bind(this));
//         this.addFunction('handleKeyUp', this.handleKeyUp.bind(this));
//         this.addFunction('handleDoubleClick', this.handleDoubleClick.bind(this));
//     }

//     init() {
//         // this.setActionMethod('LeftClick', 'handleClick');
//         // this.setActionMethod('Move', 'handleMove');
//         this.setActionMethod('LeftDown', 'handleMouseDown');
//         this.setActionMethod('Move', 'handleMouseMove');
//         this.setActionMethod('KeyDown', 'handleKeyDown');
//         this.setActionMethod('KeyUp', 'handleKeyUp');
//         this.setActionMethod('DoubleClick', 'handleDoubleClick');
//     }


//     deleteChar(layer, offset) {
//         const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
//         if (textObject) {
//             const newIndex = this.caretPosition.caretIndex + offset;
//             const startIndex = Math.min(this.caretPosition.caretIndex, newIndex);
//             const endIndex = Math.max(this.caretPosition.caretIndex, newIndex);
//             layer.deleteText(this.caretPosition.textObjectIndex, startIndex, endIndex);
//             this.moveCaret(layer, offset);
//         }
//     }

//     insertText(layer, text) {
//         const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
//         if (textObject) {
//             layer.insertText(this.caretPosition.textObjectIndex, this.caretPosition.caretIndex, text);
//             this.moveCaret(layer, text.length);
//         }
//     }    


//     //#region font, style

//     getLineHeight(ctx) {
//         // フォントサイズを取得（デフォルトは16px）
//         const fontSize = parseInt(ctx.font) || 16;
//         // 行の高さは通常、フォントサイズの約1.2〜1.5倍
//         return fontSize * 1.2;
//     }

//     getStyleAtIndex(textObject, index) {
//         const styles = textObject.getStyleAt(index);
//         return styles.reduce((acc, style) => ({ ...acc, ...style }), {});
//     }

//     getDefaultStyle() {
//         return {
//             font: '16px Arial',
//             fillStyle: 'black',
//             textBaseline: 'alphabetic'
//         };
//     }

//     applyStyle(ctx, style) {
//         const defaultStyle = this.getDefaultStyle();
//         ctx.font = style.font || defaultStyle.font;
//         ctx.fillStyle = style.fillStyle || defaultStyle.fillStyle;
//         ctx.textBaseline = style.textBaseline || defaultStyle.textBaseline;
//     }

//     //#endregion font, style

//     //#region handle

//     // handleClick(e, layerBoard, coordinate) {
//     //     const currentLayer = layerBoard.getCurrentLayer();
//     //     if (currentLayer instanceof BaseTextLayer) {
//     //         const clickResult = currentLayer.getTextObjectAtPosition(coordinate.x, coordinate.y);

//     //         if (clickResult) {
//     //             this.currentTextObject = clickResult.textObject;
//     //             this.caretPosition = {
//     //                 textObjectIndex: clickResult.index,
//     //                 caretIndex: clickResult.caretIndex
//     //             };
//     //             this.isDragging = true;
//     //             this.dragStartPosition = { x: coordinate.x, y: coordinate.y };
//     //         } else {
//     //             // クリックした位置に新しいテキストオブジェクトを作成
//     //             const newTextObjectIndex = currentLayer.addTextObject('', coordinate.x, coordinate.y);
//     //             this.currentTextObject = currentLayer.textObjects[newTextObjectIndex];
//     //             this.caretPosition = {
//     //                 textObjectIndex: newTextObjectIndex,
//     //                 caretIndex: 0
//     //             };
//     //             this.isEditing = true;
//     //         }

//     //         if (!this.isShiftPressed) {
//     //             this.selectionStart = null;
//     //             this.selectionEnd = null;
//     //         } else if (!this.selectionStart) {
//     //             this.selectionStart = { ...this.caretPosition };
//     //         }
//     //         layerBoard.draw();
//     //         this.drawCaret(layerBoard);
//     //     }
//     // }

//     // handleMove(e, layerBoard, coordinate) {
//     //     const currentLayer = layerBoard.getCurrentLayer();
//     //     if (currentLayer instanceof BaseTextLayer) {
//     //         if (this.isDragging && this.currentTextObject) {
//     //             // テキストオブジェクトのドラッグ移動
//     //             const dx = coordinate.x - this.dragStartPosition.x;
//     //             const dy = coordinate.y - this.dragStartPosition.y;
//     //             this.currentTextObject.x += dx;
//     //             this.currentTextObject.y += dy;
//     //             this.dragStartPosition = { x: coordinate.x, y: coordinate.y };
//     //             layerBoard.draw();
//     //         } else if (this.isEditing && e.buttons === 1) {
//     //             // テキスト選択
//     //             const newCaretPosition = currentLayer.getCaretPositionFromCoordinate(coordinate.x, coordinate.y);
//     //             if (newCaretPosition) {
//     //                 this.caretPosition = newCaretPosition;
//     //                 if (!this.selectionStart) {
//     //                     this.selectionStart = { ...this.caretPosition };
//     //                 }
//     //                 this.selectionEnd = { ...this.caretPosition };
//     //                 layerBoard.draw();
//     //                 this.drawSelection(layerBoard);
//     //                 this.drawCaret(layerBoard);
//     //             }
//     //         }
//     //     }
//     // }

//     handleKeyDown(e, layerBoard) {

//         const currentTime = Date.now();
//         if (currentTime - this.lastKeyPressTime < this.keyPressDelay) {
//             // 最後のキー入力からの経過時間が設定した遅延時間より短い場合、イベントを無視
//             e.preventDefault();
//             return;
//         }
//         this.lastKeyPressTime = currentTime;

//         const currentLayer = layerBoard.getCurrentLayer();
//         if (this.isEditing && this.currentTextObject && currentLayer instanceof BaseTextLayer) {
//             if (e.key === 'Shift') {
//                 this.isShiftPressed = true;
//                 if (!this.selectionStart) {
//                     this.selectionStart = { ...this.caretPosition };
//                 }
//             } else if (e.key === 'Backspace') {
//                 if (this.selectionStart && this.selectionEnd) {
//                     this.deleteSelection(currentLayer);
//                 } else {
//                     this.deleteChar(currentLayer, -1);
//                 }
//             } else if (e.key === 'Delete') {
//                 if (this.selectionStart && this.selectionEnd) {
//                     this.deleteSelection(currentLayer);
//                 } else {
//                     this.deleteChar(currentLayer, 0);
//                 }
//             } else if (e.key === 'ArrowLeft') {
//                 this.moveCaret(currentLayer, -1);
//             } else if (e.key === 'ArrowRight') {
//                 this.moveCaret(currentLayer, 1);
//             } else if (e.key === 'Enter') {
//                 this.insertText(currentLayer, '\n');
//             } else if (e.key.length === 1) {
//                 if (this.selectionStart && this.selectionEnd) {
//                     this.deleteSelection(currentLayer);
//                 }
//                 this.insertText(currentLayer, e.key);
//             }
            
//             this.drawSelection(layerBoard);
//             this.drawTextObjectBorder(layerBoard.surfaceLayer);
//             this.drawCaret(layerBoard.surfaceLayer);
//             layerBoard.draw();
//         }
//     }

//     handleMouseDown(e, layerBoard, cell) {
//         //this.layerBoard = layerBoard;
//         const currentLayer = layerBoard.getCurrentLayer();
        
//         if (!(currentLayer instanceof BaseTextLayer)) {
//             console.warn("Current layer is not a TextLayer");
//             return;
//         }

//         const mouseX = e.offsetX;
//         const mouseY = e.offsetY;

//         // 既存のテキストオブジェクトをクリックしたかチェック
//         const clickedTextObject = this.getTextObjectAtPosition(layerBoard, mouseX, mouseY);

//         if (clickedTextObject) {
//             // 既存のテキストオブジェクトをクリックした場合
//             this.currentTextObject = clickedTextObject.textObject;

//             if (this.isObjectMode) {
//                 // オブジェクトモードの場合、ドラッグ開始
//                 this.dragStartPosition = {
//                     x: mouseX - this.currentTextObject.x,
//                     y: mouseY - this.currentTextObject.y
//                 };
//             } else {
//                 // エディットモードの場合、キャレット位置を設定
//                 this.caretPosition = {
//                     textObjectIndex: clickedTextObject.index,
//                     caretIndex: clickedTextObject.caretIndex
//                 };
//                 this.isEditing = true;
//             }
//         } else {
//             // 新しいテキストオブジェクトを作成
//             this.currentTextObject = {
//                 x: mouseX,
//                 y: mouseY,
//                 text: '',
//                 font: '16px Arial', // デフォルトフォント
//                 color: 'black' // デフォルト色
//             };
//             currentLayer.addTextObject(this.currentTextObject.text, mouseX, mouseY);
//             this.caretPosition = {
//                 textObjectIndex: currentLayer.textObjects.length - 1,
//                 caretIndex: 0
//             };
//             this.isEditing = true;
//             this.isObjectMode = false;
//         }

//         // テキストオブジェクトの枠を描画
//         this.drawTextObjectBorder(layerBoard.surfaceLayer);

//         // エディットモードの場合、キャレットを描画
//         if (this.isEditing) {
//             this.drawCaret(layerBoard.surfaceLayer);
//         }

//         // レイヤーボードを再描画
//         layerBoard.draw();

//         // マウスイベントリスナーを設定
//         document.addEventListener('mousemove', this.handleMouseMove);
//         document.addEventListener('mouseup', this.handleMouseUp);
//     }

//     handleMouseMove = (e, layerBoard) => {
//         if (this.isObjectMode && this.currentTextObject && this.dragStartPosition) {
//             const currentLayer = this.layerBoard.getCurrentLayer();
//             if (!(currentLayer instanceof TextCanvasLayer)) return;

//             const newX = e.offsetX - this.dragStartPosition.x;
//             const newY = e.offsetY - this.dragStartPosition.y;

//             this.currentTextObject.x = newX;
//             this.currentTextObject.y = newY;

//             this.layerBoard.draw();
//             this.drawTextObjectBorder(layerBoard.surfaceLayer);
//         }
//     }

//     handleMouseUp = () => {
//         this.dragStartPosition = null;
//         document.removeEventListener('mousemove', this.handleMouseMove);
//         document.removeEventListener('mouseup', this.handleMouseUp);
//     }



//     handleKeyUp(e, layerBoard) {
//         if (e.key === 'Shift') {
//             this.isShiftPressed = false;
//         }
//     }

//     handleDoubleClick(e, layerBoard, coordinate) {
//         const currentLayer = layerBoard.getCurrentLayer();
//         if (currentLayer instanceof BaseTextLayer) {
//             const clickResult = currentLayer.getTextObjectAtPosition(layerBoard, coordinate.x, coordinate.y);
//             if (clickResult) {
//                 this.currentTextObject = clickResult.textObject;
//                 this.caretPosition = {
//                     textObjectIndex: clickResult.index,
//                     caretIndex: clickResult.caretIndex
//                 };
//                 this.isEditing = true;
//                 this.selectionStart = { textObjectIndex: clickResult.index, caretIndex: 0 };
//                 this.selectionEnd = { textObjectIndex: clickResult.index, caretIndex: this.currentTextObject.text.length };
//                 layerBoard.draw();
//                 this.drawSelection(layerBoard);
//                 this.drawCaret(layerBoard.surfaceLayer);
//             }
//         }
//     }

//     //#endregion handle

//     // モード切り替えメソッド
//     toggleMode() {
//         this.isObjectMode = !this.isObjectMode;
//         this.isEditing = !this.isObjectMode;
//         // モード切り替え時に再描画
//         if (this.currentTextObject) {
//             this.layerBoard.draw();
//             this.drawTextObjectBorder(layerBoard.surfaceLayer);
//             if (this.isEditing) {
//                 this.drawCaret(layerBoard.surfaceLayer);
//             }
//         }
//     }

//     //#region caret
//     moveCaret(layer, offset) {
//         const textObject = layer.textObjects[this.caretPosition.textObjectIndex];
//         if (textObject) {
//             this.caretPosition.caretIndex = Math.max(0, Math.min(textObject.text.length, this.caretPosition.caretIndex + offset));
//         }
//     }

//     moveCaretVertically(layerBoard, direction) {
//         const currentLayer = layerBoard.getCurrentLayer();
//         if (currentLayer instanceof BaseTextLayer) {
//             const textObject = currentLayer.textObjects[this.caretPosition.textObjectIndex];
//             if (textObject) {
//                 const lines = textObject.text.split('\n');
//                 let currentLine = 0;
//                 let currentIndex = 0;
//                 for (let i = 0; i < lines.length; i++) {
//                     if (currentIndex + lines[i].length >= this.caretPosition.caretIndex) {
//                         currentLine = i;
//                         break;
//                     }
//                     currentIndex += lines[i].length + 1;
//                 }
//                 const targetLine = Math.max(0, Math.min(lines.length - 1, currentLine + direction));
//                 const xOffset = this.caretPosition.caretIndex - currentIndex;
//                 currentIndex = lines.slice(0, targetLine).reduce((sum, line) => sum + line.length + 1, 0);
//                 this.caretPosition.caretIndex = Math.min(currentIndex + Math.min(xOffset, lines[targetLine].length), textObject.text.length);
//             }
//         }
//     }

//     // キャレットを描画
//     drawCaret(surfaceLayer) {
//         if (!this.isEditing || !this.currentTextObject) return;

//         const ctx = surfaceLayer.ctx;
//         ctx.save();
//         ctx.fillStyle = 'black';

//         const textBeforeCaret = this.currentTextObject.text.substring(0, this.caretPosition.caretIndex);
//         const caretX = this.currentTextObject.x + ctx.measureText(textBeforeCaret).width;
//         const caretY = this.currentTextObject.y;

//         ctx.fillRect(caretX, caretY - parseInt(ctx.font), 1, parseInt(ctx.font));
//         ctx.restore();
//     }

//     // drawCaret(layerBoard) {
//     //     const ctx = layerBoard.ctx;
//     //     const currentLayer = layerBoard.getCurrentLayer();
//     //     if (currentLayer instanceof BaseTextLayer && this.caretPosition && this.caretPosition.textObjectIndex !== -1) {
//     //         const textObject = currentLayer.textObjects[this.caretPosition.textObjectIndex];
//     //         if (!textObject) return;

//     //         console.log(textObject);

//     //         ctx.save();
//     //         ctx.beginPath();

//     //         const lines = textObject.text.split('\n');
//     //         let currentIndex = 0;
//     //         let x = textObject.x;
//     //         let y = textObject.y;

//     //         for (let i = 0; i < lines.length; i++) {
//     //             if (currentIndex + lines[i].length >= this.caretPosition.caretIndex) {
//     //                 const preCaretText = lines[i].slice(0, this.caretPosition.caretIndex - currentIndex);
//     //                 ctx.font = this.getStyleAtIndex(textObject, this.caretPosition.caretIndex).font || '16px Arial';
//     //                 x += ctx.measureText(preCaretText).width;
//     //                 break;
//     //             }
//     //             currentIndex += lines[i].length + 1; // +1 for newline character
//     //             y += this.getLineHeight(ctx);
//     //         }

//     //         ctx.moveTo(x, y);
//     //         ctx.lineTo(x, y - this.getLineHeight(ctx));
//     //         ctx.strokeStyle = 'black';
//     //         ctx.stroke();
//     //         ctx.restore();
//     //     }
//     // }    



//     // deleteSelection(layer) {
//     //     if (this.selectionStart && this.selectionEnd) {
//     //         const start = this.getOrderedSelection().start;
//     //         const end = this.getOrderedSelection().end;

//     //         if (start.row === end.row) {
//     //             layer.lines[start.row] = layer.lines[start.row].slice(0, start.col) + layer.lines[start.row].slice(end.col);
//     //         } else {
//     //             layer.lines[start.row] = layer.lines[start.row].slice(0, start.col) + layer.lines[end.row].slice(end.col);
//     //             layer.lines.splice(start.row + 1, end.row - start.row);
//     //         }

//     //         this.caretPosition = { ...start };
//     //         this.selectionStart = null;
//     //         this.selectionEnd = null;
//     //     }
//     // }

//     //#endregion caret

//     // テキストオブジェクトの枠を描画
//     drawTextObjectBorder(surfaceLayer) {
//         if (!this.currentTextObject) return;
        
//         console.log('drawTextObjectBorder');
//         // console.log(layerBoard);
//         // console.log(layerBoard.surfaceLayer);

//         const ctx = surfaceLayer.ctx;
//         ctx.save();
//         ctx.strokeStyle = 'black';
//         ctx.lineWidth = 1;
        
//         const textWidth = ctx.measureText(this.currentTextObject.text).width;
//         const textHeight = parseInt(ctx.font); // 簡易的な高さ計算

//         console.log(this.currentTextObject);
//         console.log(this.currentTextObject.text);
//         console.log(textWidth);

//         ctx.strokeRect(
//             this.currentTextObject.x - 2,
//             this.currentTextObject.y - textHeight - 2,
//             textWidth + 4,
//             textHeight + 4
//         );
//         ctx.restore();
//     }    

//     //#region selection

//     getOrderedSelection() {
//         if (!this.selectionStart || !this.selectionEnd) return null;
//         if (this.selectionStart.row < this.selectionEnd.row ||
//             (this.selectionStart.row === this.selectionEnd.row && this.selectionStart.col <= this.selectionEnd.col)) {
//             return { start: this.selectionStart, end: this.selectionEnd };
//         } else {
//             return { start: this.selectionEnd, end: this.selectionStart };
//         }
//     }

//     deleteSelection(layer) {
//         if (this.selectionStart && this.selectionEnd) {
//             const startIndex = Math.min(this.selectionStart.caretIndex, this.selectionEnd.caretIndex);
//             const endIndex = Math.max(this.selectionStart.caretIndex, this.selectionEnd.caretIndex);
//             layer.deleteText(this.caretPosition.textObjectIndex, startIndex, endIndex);
//             this.caretPosition.caretIndex = startIndex;
//             this.selectionStart = null;
//             this.selectionEnd = null;
//         }
//     }

//     drawSelection(layerBoard) {
//         if (!this.selectionStart || !this.selectionEnd) return;

//         const ctx = layerBoard.surfaceLayer.ctx;
//         const currentLayer = layerBoard.getCurrentLayer();
//         if (currentLayer instanceof BaseTextLayer) {
//             ctx.save();
//             ctx.fillStyle = 'rgba(0, 0, 255, 0.2)';

//             const orderedSelection = this.getOrderedSelection();
//             const start = orderedSelection.start;
//             const end = orderedSelection.end;

//             for (let row = start.row; row <= end.row; row++) {
//                 let startX = currentLayer.position.x;
//                 let endX = currentLayer.position.x + ctx.measureText(currentLayer.lines[row]).width;

//                 if (row === start.row) {
//                     startX += ctx.measureText(currentLayer.lines[row].slice(0, start.col)).width;
//                 }
//                 if (row === end.row) {
//                     endX = currentLayer.position.x + ctx.measureText(currentLayer.lines[row].slice(0, end.col)).width;
//                 }

//                 const y = currentLayer.position.y + row * currentLayer.lineHeight;
//                 ctx.fillRect(startX, y, endX - startX, currentLayer.lineHeight);
//             }

//             ctx.restore();
//         }
//     }    

//     //#endregion selection


//     // ツールのアクティブ状態が変更されたときに呼ばれるメソッド
//     onActivate() {
//         // ツールがアクティブになったときの処理
//         this.isObjectMode = true;
//         this.isEditing = false;
//     }

//     onDeactivate() {
//         // ツールが非アクティブになったときの処理
//         this.currentTextObject = null;
//         this.isEditing = false;
//     }

//     getTextObjectAtPosition(layerBoard, x, y) {
//         const currentLayer = layerBoard.getCurrentLayer();
//         if (!(currentLayer instanceof TextCanvasLayer)) return null;

//         for (let i = 0; i < currentLayer.textObjects.length; i++) {
//             const textObject = currentLayer.textObjects[i];
//             const ctx = layerBoard.ctx;
//             ctx.font = textObject.font;
//             const textWidth = ctx.measureText(textObject.text).width;
//             const textHeight = parseInt(textObject.font); // 簡易的な高さ計算

//             if (x >= textObject.x && x <= textObject.x + textWidth &&
//                 y >= textObject.y - textHeight && y <= textObject.y) {
//                 const caretIndex = this.getCaretIndexFromPosition(layerBoard, textObject, x - textObject.x);
//                 return { textObject, index: i, caretIndex };
//             }
//         }
//         return null;
//     }

//     getCaretIndexFromPosition(layerBoard, textObject, x) {
//         const ctx = layerBoard.ctx;
//         ctx.font = textObject.font;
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


// }

class TextLayerTool extends BaseTool {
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

class TextTool extends BaseTool {
    constructor() {
        super('textTool');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp', 'Move', 'KeyDown', 'KeyUp'];
        
        this.isObjectMode = true;
        this.isEditing = false;
        
        this.currentTextObjectId = null;
        this.caretPosition = 0;

        this.dragStartPosition = null;

        this.lastKeyPressTime = 0;
        this.keyPressDelay = 50; // ミリ秒単位でのキー入力の遅延        

        this.addFunction('handleMouseDown', this.handleMouseDown.bind(this));
        this.addFunction('handleMouseDrag', this.handleMouseDrag.bind(this));
        this.addFunction('handleMouseUp', this.handleMouseUp.bind(this));
        this.addFunction('handleMouseMove', this.handleMouseMove.bind(this));
        this.addFunction('handleKeyDown', this.handleKeyDown.bind(this));
        this.addFunction('handleKeyUp', this.handleKeyUp.bind(this));
        //this.addFunction('handleDoubleClick', this.handleDoubleClick.bind(this));        
    }

    init() {
        this.setActionMethod('LeftDown', 'handleMouseDown');
        this.setActionMethod('LeftDrag', 'handleMouseDrag');        
        this.setActionMethod('LeftUp', 'handleMouseUp');     
        this.setActionMethod('Move', 'handleMouseMove');   
        this.setActionMethod('KeyDown', 'handleKeyDown');
        this.setActionMethod('KeyUp', 'handleKeyUp');
    }

    handleMouseDown(e, layerBoard, coordinate) {
        const textManager = TextManager.getInstance();
        const currentLayer = layerBoard.getCurrentLayer();
        if (!(currentLayer instanceof BaseTextLayer)) {
            console.warn("Current layer is not a BaseTextLayer");
            return;
        }

        const clickedTextObject = textManager.getTextObjectAtPosition(currentLayer.id, coordinate.x, coordinate.y);

        //Hit & Object mode
        if(clickedTextObject && this.isObjectMode){

            console.log("Hit & Object mode");

            this.dragStartPosition = {
                x: coordinate.x - clickedTextObject.x,
                y: coordinate.y - clickedTextObject.y
            };            
        
        //Hit & Edit mode
        } else if (clickedTextObject && this.isEditing) {

            console.log("Hit & Edit mode");
            
            this.currentTextObjectId = clickedTextObject.id;
            this.caretPosition = textManager.getCaretIndexFromPosition(
                clickedTextObject.id, coordinate.x - clickedTextObject.x, coordinate.y - clickedTextObject.y);
            
            // if(!this.isObjectMode){
            //     this.isObjectMode = true;
            //     this.isEditing = false;
            // }
        //Object mode中に外した->新規
        } else if(!clickedTextObject && this.isObjectMode) {
            
            console.log("Object mode中に外した");

            const newTextObjectId = textManager.createTextObject('', coordinate.x, coordinate.y);
            textManager.assignToLayer(newTextObjectId, currentLayer.id);
            this.currentTextObjectId = newTextObjectId;
            this.caretPosition = 0;
            this.isEditing = true;
        //Edit mode中に外した->Object modeに
        } else if(!clickedTextObject && !this.isObjectMode && this.isEditing) {

            console.log("Edit mode中に外した");

            this.isObjectMode = true;
            this.isEditing = false;
        }


        if (currentLayer instanceof TextCanvasLayer) {
            currentLayer.clearRect();
            currentLayer.render();
        }

        layerBoard.surfaceLayer.clearRect();
        this.drawCaret(layerBoard);
        this.drawTextObjectBorder(layerBoard);
        layerBoard.draw();
    }


    handleMouseDrag = (e, layerBoard) => {

        console.log('handleMouseDrag');

        if (this.isObjectMode && this.currentTextObject && this.dragStartPosition) {
            const currentLayer = this.layerBoard.getCurrentLayer();
            if (!(currentLayer instanceof TextCanvasLayer)) return;

            const newX = e.offsetX - this.dragStartPosition.x;
            const newY = e.offsetY - this.dragStartPosition.y;

            this.currentTextObject.x = newX;
            this.currentTextObject.y = newY;

            this.layerBoard.draw();
            this.drawTextObjectBorder(layerBoard.surfaceLayer);
        }
    }    

    handleMouseMove(e, layerBoard, coordinate) {
        // カーソルスタイルの変更など、必要に応じて実装
    }    

    handleMouseUp(e, layrBoard){
        this.dragStartPosition = null;
    }

    // handleKeyDown(e, layerBoard) {
    //     if (!this.isEditing || !this.currentTextObjectId) return;

    //     const textManager = TextManager.getInstance();
    //     const textObject = textManager.textObjects.get(this.currentTextObjectId);

    //     if (e.key === 'Backspace') {
    //         if (this.caretPosition > 0) {
    //             const newText = textObject.text.slice(0, this.caretPosition - 1) + textObject.text.slice(this.caretPosition);
    //             textManager.updateTextObject(this.currentTextObjectId, { text: newText });
    //             this.caretPosition--;
    //         }
    //     } else if (e.key.length === 1) {
    //         const newText = textObject.text.slice(0, this.caretPosition) + e.key + textObject.text.slice(this.caretPosition);
    //         textManager.updateTextObject(this.currentTextObjectId, { text: newText });
    //         this.caretPosition++;
    //     }

    //     layerBoard.draw();
    //     this.drawCaret(layerBoard);
    // }

    // handleKeyDown(e, layerBoard) {
    //     if (!this.isEditing || !this.currentTextObjectId) return;

    //     const currentTime = Date.now();
    //     if (currentTime - this.lastKeyPressTime < this.keyPressDelay) {
    //         // 最後のキー入力からの経過時間が設定した遅延時間より短い場合、イベントを無視
    //         e.preventDefault();
    //         return;
    //     }
    //     this.lastKeyPressTime = currentTime;

    //     const textManager = TextManager.getInstance();
    //     const textObject = textManager.textObjects.get(this.currentTextObjectId);
    //     const currentLayer = layerBoard.getCurrentLayer();

    //     let newText = textObject.text;
    //     let caretPositionChange = 0;

    //     if (e.key === 'Backspace') {
    //         if (this.caretPosition > 0) {
    //             newText = textObject.text.slice(0, this.caretPosition - 1) + textObject.text.slice(this.caretPosition);
    //             caretPositionChange = -1;
    //         }
    //     } else if (e.key === 'Delete') {
    //         if (this.caretPosition < textObject.text.length) {
    //             newText = textObject.text.slice(0, this.caretPosition) + textObject.text.slice(this.caretPosition + 1);
    //         }
    //     } else if (e.key === 'ArrowLeft') {
    //         if (this.caretPosition > 0) {
    //             caretPositionChange = -1;
    //         }
    //     } else if (e.key === 'ArrowRight') {
    //         if (this.caretPosition < textObject.text.length) {
    //             caretPositionChange = 1;
    //         }
    //     } else if (e.key === 'Home') {
    //         this.caretPosition = 0;
    //     } else if (e.key === 'End') {
    //         this.caretPosition = textObject.text.length;
    //     } else if (e.key === 'Enter') {
    //         newText = textObject.text.slice(0, this.caretPosition) + '\n' + textObject.text.slice(this.caretPosition);
    //         caretPositionChange = 1;
    //     } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
    //         newText = textObject.text.slice(0, this.caretPosition) + e.key + textObject.text.slice(this.caretPosition);
    //         caretPositionChange = 1;
    //     }

    //     if (newText !== textObject.text) {
    //         textManager.updateTextObject(this.currentTextObjectId, { text: newText });
    //     }

    //     this.caretPosition += caretPositionChange;
    //     this.caretPosition = Math.max(0, Math.min(this.caretPosition, newText.length));

    //     if (currentLayer instanceof TextCanvasLayer) {
    //         currentLayer.renderText();
    //     }
    //     layerBoard.draw();
    //     this.drawCaret(layerBoard);

    //     e.preventDefault();
    // }

    handleKeyDown(e, layerBoard) {
        if (!this.isEditing || !this.currentTextObjectId) return;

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
         
        // } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        //     const textObject = textManager.textObjects.get(this.currentTextObjectId);
        //     const lines = textObject.text.split('\n');
        //     const currentLineIndex = textObject.text.substr(0, this.caretPosition).split('\n').length - 1;
        //     const currentLineStart = textObject.text.substr(0, this.caretPosition).lastIndexOf('\n') + 1;
        //     const currentLineOffset = this.caretPosition - currentLineStart;

        //     if (e.key === 'ArrowDown' && currentLineIndex < lines.length - 1) {
        //         const nextLineStart = textObject.text.indexOf('\n', this.caretPosition) + 1;
        //         this.caretPosition = Math.min(nextLineStart + currentLineOffset, textObject.text.indexOf('\n', nextLineStart) === -1 ? textObject.text.length : textObject.text.indexOf('\n', nextLineStart));
        //     } else if (e.key === 'ArrowUp' && currentLineIndex > 0) {
        //         const prevLineStart = textObject.text.substr(0, currentLineStart - 1).lastIndexOf('\n') + 1;
        //         this.caretPosition = Math.min(prevLineStart + currentLineOffset, currentLineStart - 1);
        //     }            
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
            currentLayer.clearRect();
            currentLayer.render();
        }

        layerBoard.surfaceLayer.clearRect();
        this.drawCaret(layerBoard);
        this.drawTextObjectBorder(layerBoard.surfaceLayer);
        layerBoard.draw();

        e.preventDefault();
    }    

    handleKeyUp(e, layerBoard) {
        // 必要に応じて実装
    }

    handleDoubleClick(e, layerBoard){

    }

    // drawCaret(layerBoard) {
    //     if (!this.isEditing || !this.currentTextObjectId) return;

    //     const textManager = TextManager.getInstance();
    //     const textObject = textManager.textObjects.get(this.currentTextObjectId);
    //     const font = textManager.getFont(this.currentTextObjectId);
        
    //     layerBoard.surfaceLayer.clear();
    //     const ctx = layerBoard.surfaceLayer.ctx;
    //     //ctx.clearRect(0, 0, layerBoard.surfaceLayer.width, layerBoard.surfaceLayer.height);

    //     ctx.save();
    //     ctx.font = font;
    //     const caretX = textObject.x + textManager.measureText(this.currentTextObjectId, textObject.text.substring(0, this.caretPosition)).width;
    //     ctx.beginPath();
    //     ctx.moveTo(caretX, textObject.y);
    //     ctx.lineTo(caretX, textObject.y + 20);
    //     ctx.strokeStyle = 'black';
    //     ctx.stroke();
    //     ctx.restore();
    // }

    drawCaret(layerBoard) {
        if (!this.isEditing || !this.currentTextObjectId) return;
    
        const textManager = TextManager.getInstance();
        const textObject = textManager.textObjects.get(this.currentTextObjectId);
        const font = textManager.getFont(textObject.id);
        const lineHeight = textManager.getLineHeight(textObject.id);
    
        //layerBoard.surfaceLayer.clear();
        const ctx = layerBoard.surfaceLayer.ctx;
    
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

        console.log('linesIndex:', linesIndex);        
        console.log('lineStartIndex:', lineStartIndex);        
        console.log('caretPosition:', this.caretPosition);        
        console.log('caretX:', caretX);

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
        
        const {width:textWidth, height:textHeight} = textManager.measureText(this.currentTextObjectId);

        ctx.strokeRect(
            currentTextObject.x - 2,
            currentTextObject.y - 2,
            textWidth + 4,
            textHeight + 4
        );
        ctx.restore();
    }        
    
}