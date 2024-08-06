

//#region Tool

// 基底ツールクラス
class BaseTool {
    constructor(name) {
        this.name = name;   
        this.describe = '';
        this.functions = {};
        this.actionTypes = null;
        // this.actionMethods = {
        //     leftClick: null,
        //     rightClick: null,
        //     leftMove: null,
        //     rightMove: null,
        //     leftDrag: null,
        //     rightDrag: null,
        //     leftOver: null,
        //     rightOver: null,
        //     //wheelScroll: null,  // ホイールスクロール用
        //     wheelScrollUp: null,    // ホイール上スクロール用
        //     wheelScrollDown: null,   // ホイール下スクロール用
        //     wheelClick: null,    // ホイールクリック用
        //     wheelDragStart: null,  // ホイールドラッグ開始
        //     wheelDrag: null,       // ホイールドラッグ中
        //     wheelDragEnd: null     // ホイールドラッグ終了            
        // };        

        this.actionMethods = {};

        const buttons = ['Left', 'Right', 'Wheel'];
        const actions = ['Down', 'Up', 'Click', 'DoubleClick', 'Drag', 'DragStart', 'DragEnd', 'Move', 'Over', 'ScrollUp', 'ScrollDown'];
        const modifiers = ['', 'Ctrl', 'Shift', 'Alt', 'CtrlShift', 'CtrlAlt', 'ShiftAlt', 'CtrlShiftAlt'];
    
        buttons.forEach(button => {
            actions.forEach(action => {
                modifiers.forEach(modifier => {
                    const methodName = `${modifier}${button}${action}`;
                    this.actionMethods[methodName] = null;
                });
            });
        });
    
        // 特別なケース：Move と Over はボタンに依存しない
        ['Move', 'Over'].forEach(action => {
            modifiers.forEach(modifier => {
                const methodName = `${modifier}${action}`;
                this.actionMethods[methodName] = null;
            });
        });        

        this.isDragging = false;
        this.isWheelDragging = false;
        this.lastClickTime = 0;
        this.doubleClickDelay = 300; // ミリ秒      
        this.mouseDownTime = 0;
        this.mouseDownPosition = null;  
    }

    addFunction(name, func, description = '') {
        this.functions[name] = new ToolFunction(name, func, description);
    }

    //操作（マウス操作など）と実行関数の接続
    //Toolに存在するメソッドが優先
    //なければToolManagerのメソッドを取りに行く
    setActionMethod(action, functionName) {
        if (this.functions[functionName]) {
            this.actionMethods[action] = this.functions[functionName];
        } else {
            const globalFunction = ToolManager.getInstance().getGlobalFunction(functionName);
            if (globalFunction) {
                this.actionMethods[action] = globalFunction;
            }
        }
    }

    executeAction(action, e, grid, cellCoordinate) {
        const method = this.actionMethods[action];
        if (method) {
            method.execute(e, grid, cellCoordinate);
        }
    }    

    init(){
        //例えばラインツールで始点を選択した後に別のツールに切り替えたとき
        //ラインツールの始点を削除したりする時に使う。
        //それをしない場合、別のツールから戻ってきた時に始点情報が残っている。
    }

    finalize(){
        //終了時
    }


    //#region handle

    //#region botu
    // handleMouseDown(e, grid, cell) {
    //     //e.preventDefault();
    //     if (e.button === 0) {
    //         this.executeAction('leftClick', e, grid, cell);
    //         this.isDragging = true;
    //     } else if (e.button === 2) {
    //         this.executeAction('rightClick', e, grid, cell);
    //         this.isDragging = true;
    //     }
    // }

    // handleMouseMove(e, grid, cell) {
    //     //e.preventDefault();
    //     if (this.isDragging) {
    //         if (e.buttons === 1) {  // 左ボタンドラッグ
    //             this.executeAction('leftDrag', e, grid, cell);
    //         } else if (e.buttons === 2) {  // 右ボタンドラッグ
    //             this.executeAction('rightDrag', e, grid, cell);
    //         }
    //     } else {
    //         if (e.buttons === 0) {  // ボタンが押されていない場合
    //             this.executeAction('leftOver', e, grid, cell);
    //         }
    //     }
    // }

    // handleMouseUp(e, grid, cell) {
    //     //e.preventDefault();
    //     this.isDragging = false;
    //     if (e.button === 0) {
    //         this.executeAction('leftMove', e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction('rightMove', e, grid, cell);
    //     }
    // }    

    // handleMouseDown(e, grid, cell) {
    //     //e.preventDefault();
    //     if (e.button === 0) {
    //         this.executeAction('leftClick', e, grid, cell);
    //         this.isDragging = true;
    //     } else if (e.button === 1) {  // ホイールクリック
    //         this.executeAction('wheelClick', e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction('rightClick', e, grid, cell);
    //         this.isDragging = true;
    //     }
    // }

    // handleMouseMove(e, grid, cell) {
    //     //e.preventDefault();
    //     if (this.isDragging) {
    //         if (e.buttons === 1) {  // 左ボタンドラッグ
    //             this.executeAction('leftDrag', e, grid, cell);
    //         } else if (e.buttons === 2) {  // 右ボタンドラッグ
    //             this.executeAction('rightDrag', e, grid, cell);
    //         }
    //     } else {
    //         if (e.buttons === 0) {  // ボタンが押されていない場合
    //             this.executeAction('leftOver', e, grid, cell);
    //         }
    //     }
    // }

    // handleMouseUp(e, grid, cell) {
    //     //e.preventDefault();
    //     this.isDragging = false;
    //     if (e.button === 0) {
    //         this.executeAction('leftMove', e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction('rightMove', e, grid, cell);
    //     }
    // }

    // handleWheel(e, grid, cell) {
    //     if (e.deltaY < 0) {
    //         // ホイールを上に回した（ズームイン）
    //         this.executeAction('wheelScrollUp', e, grid, cell);
    //     } else {
    //         // ホイールを下に回した（ズームアウト）
    //         this.executeAction('wheelScrollDown', e, grid, cell);
    //     }
    // }

    // handleWheel(e, grid, cell) {
    //     this.executeAction('wheelScroll', e, grid, cell);
    // }    

    // handleMouseDown(e, grid, cell) {
    //     if (e.button === 0) {
    //         this.executeAction('leftClick', e, grid, cell);
    //         this.isDragging = true;
    //     } else if (e.button === 1) {  // ホイールクリック
    //         this.executeAction('wheelClick', e, grid, cell);
    //         this.isWheelDragging = true;
    //         this.executeAction('wheelDragStart', e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction('rightClick', e, grid, cell);
    //         this.isDragging = true;
    //     }
    // }

    // handleMouseMove(e, grid, cell) {
    //     if (this.isDragging) {
    //         if (e.buttons === 1) {  // 左ボタンドラッグ
    //             this.executeAction('leftDrag', e, grid, cell);
    //         } else if (e.buttons === 2) {  // 右ボタンドラッグ
    //             this.executeAction('rightDrag', e, grid, cell);
    //         }
    //     } else if (this.isWheelDragging) {
    //         this.executeAction('wheelDrag', e, grid, cell);
    //     } else {
    //         if (e.buttons === 0) {  // ボタンが押されていない場合
    //             this.executeAction('leftOver', e, grid, cell);
    //         }
    //     }
    // }

    // handleMouseUp(e, grid, cell) {
    //     if (e.button === 0) {
    //         this.executeAction('leftMove', e, grid, cell);
    //         this.isDragging = false;
    //     } else if (e.button === 1) {  // ホイールボタン
    //         this.executeAction('wheelDragEnd', e, grid, cell);
    //         this.isWheelDragging = false;
    //     } else if (e.button === 2) {
    //         this.executeAction('rightMove', e, grid, cell);
    //         this.isDragging = false;
    //     }
    // }

    // handleWheel(e, grid, cell) {
    //     if (e.deltaY < 0) {
    //         this.executeAction('wheelScrollUp', e, grid, cell);
    //     } else {
    //         this.executeAction('wheelScrollDown', e, grid, cell);
    //     }
    // }
    //#endregion botu

    // handleMouseDown(e, grid, cell) {
    //     const currentTime = new Date().getTime();
    //     const isDoubleClick = (currentTime - this.lastClickTime) < this.doubleClickDelay;
    //     this.lastClickTime = currentTime;

    //     const modifier = this.getModifierKey(e);

    //     if (e.button === 0) {
    //         if (isDoubleClick) {
    //             this.executeAction(`${modifier}LeftDoubleClick`, e, grid, cell);
    //         } else {
    //             this.executeAction(`${modifier}LeftDown`, e, grid, cell);
    //         }
    //         this.isDragging = true;
    //     } else if (e.button === 1) {
    //         if (isDoubleClick) {
    //             this.executeAction(`${modifier}WheelDoubleClick`, e, grid, cell);
    //         } else {
    //             this.executeAction(`${modifier}WheelDown`, e, grid, cell);
    //         }
    //         this.isWheelDragging = true;
    //         this.executeAction(`${modifier}WheelDragStart`, e, grid, cell);
    //     } else if (e.button === 2) {
    //         if (isDoubleClick) {
    //             this.executeAction(`${modifier}RightDoubleClick`, e, grid, cell);
    //         } else {
    //             this.executeAction(`${modifier}RightDown`, e, grid, cell);
    //         }
    //         this.isDragging = true;
    //     }
    // }

    //#region 仕様
    // 現在の仕様を言語化すると以下のようになります：

    // 1. マウス操作の基本イベント:
    //    - MouseDown: ボタンが押された瞬間
    //    - MouseMove: マウスが動いている間
    //    - MouseUp: ボタンが離された瞬間
    //    - Wheel: マウスホイールが回転した時
    
    // 2. マウスボタンの種類:
    //    - 左ボタン (button === 0)
    //    - 中ボタン/ホイール (button === 1)
    //    - 右ボタン (button === 2)
    
    // 3. 特殊なイベント:
    //    - Click: MouseDownとMouseUpが短時間・短距離で行われた場合
    //    - DoubleClick: 二回連続のClickが短時間で行われた場合
    //    - Drag: MouseDownの後、一定以上の距離を移動してMouseUpした場合
    //    - DragStart: ドラッグ開始時（ホイールのみ）
    //    - DragEnd: ドラッグ終了時（ホイールのみ）
    
    // 4. モディファイアキーの対応:
    //    - Ctrl, Shift, Alt, およびそれらの組み合わせに対応
    
    // 5. イベントの発火順序:
    //    - MouseDown時: [Modifier]ButtonDown
    //    - MouseMove時: 
    //      - ドラッグ中: [Modifier]ButtonDrag
    //      - 非ドラッグ時: [Modifier]Move
    //    - MouseUp時: 
    //      - [Modifier]ButtonUp
    //      - クリックと判定された場合: [Modifier]ButtonClick または [Modifier]ButtonDoubleClick
    //      - ホイールの場合: [Modifier]WheelDragEnd（ドラッグ終了時）
    
    // 6. クリックとドラッグの判定:
    //    - 時間閾値（200ミリ秒）と距離閾値（5ピクセル）を用いて判定
    //    - これらの閾値以内のMouseUp操作をクリックと判定
    
    // 7. ダブルクリックの判定:
    //    - 前回のクリックからの経過時間がdoubleClickDelay以内の場合、ダブルクリックと判定
    
    // 8. ホイールスクロール:
    //    - 上方向と下方向のスクロールを区別
    
    // この仕様により、マウス操作の細かな違いを区別し、様々な操作に対して個別の処理を行うことが可能になっています。
    //#endregion 仕様

    handleMouseDown(e, grid, cell) {
        const currentTime = new Date().getTime();
        this.mouseDownTime = currentTime;
        this.mouseDownPosition = { x: e.clientX, y: e.clientY };

        const modifier = this.getModifierKey(e);

        if (e.button === 0) {
            this.executeAction(`${modifier}LeftDown`, e, grid, cell);
            this.isDragging = true;
        } else if (e.button === 1) {
            this.executeAction(`${modifier}WheelDown`, e, grid, cell);
            this.isWheelDragging = true;
            this.executeAction(`${modifier}WheelDragStart`, e, grid, cell);
        } else if (e.button === 2) {
            this.executeAction(`${modifier}RightDown`, e, grid, cell);
            this.isDragging = true;
        }
    }    

    handleMouseMove(e, grid, cell) {
        const modifier = this.getModifierKey(e);

        if (this.isDragging) {
            if (e.buttons === 1) {
                this.executeAction(`${modifier}LeftDrag`, e, grid, cell);
            } else if (e.buttons === 2) {
                this.executeAction(`${modifier}RightDrag`, e, grid, cell);
            }
        } else if (this.isWheelDragging) {
            this.executeAction(`${modifier}WheelDrag`, e, grid, cell);
        } else {
            if (e.buttons === 0) {
                this.executeAction(`${modifier}Move`, e, grid, cell);
            }
        }
    }

    // handleMouseUp(e, grid, cell) {
    //     const modifier = this.getModifierKey(e);

    //     if (e.button === 0) {
    //         this.executeAction(`${modifier}LeftUp`, e, grid, cell);
    //         this.isDragging = false;
    //     } else if (e.button === 1) {
    //         this.executeAction(`${modifier}WheelUp`, e, grid, cell);
    //         this.isWheelDragging = false;
    //         this.executeAction(`${modifier}WheelDragEnd`, e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction(`${modifier}RightUp`, e, grid, cell);
    //         this.isDragging = false;
    //     }
    // }

    // handleMouseUp(e, grid, cell) {
    //     const currentTime = new Date().getTime();
    //     const timeDiff = currentTime - this.mouseDownTime;
    //     const modifier = this.getModifierKey(e);

    //     // クリックとドラッグを区別するための閾値（例：200ミリ秒）
    //     const clickThreshold = 200;

    //     // マウスの移動距離を計算
    //     const distanceX = Math.abs(e.clientX - this.mouseDownPosition.x);
    //     const distanceY = Math.abs(e.clientY - this.mouseDownPosition.y);
    //     const distanceThreshold = 5; // ピクセル単位の閾値

    //     const isClick = timeDiff < clickThreshold && distanceX < distanceThreshold && distanceY < distanceThreshold;

    //     if (e.button === 0) {
    //         this.executeAction(`${modifier}LeftUp`, e, grid, cell);

    //         console.log("up");
    //         console.log("isClick:"+isClick);
    //         console.log("timeDiff:"+timeDiff);
    //         console.log("this.doubleClickDelay:"+this.doubleClickDelay);

    //         if (isClick) {

    //             console.log("isClick:"+isClick);
    //             console.log("timeDiff < this.doubleClickDelay:"+(timeDiff < this.doubleClickDelay));

    //             if (timeDiff < this.doubleClickDelay) {

    //                 console.log("doubleclick");
            
    //                 this.executeAction(`${modifier}LeftDoubleClick`, e, grid, cell);
    //             } else {
            
    //                 console.log("click");
            
    //                 this.executeAction(`${modifier}LeftClick`, e, grid, cell);
    //             }
    //         }
    //         this.isDragging = false;
    //     } else if (e.button === 1) {
    //         this.executeAction(`${modifier}WheelUp`, e, grid, cell);
    //         if (isClick) {
    //             if (timeDiff < this.doubleClickDelay) {
    //                 this.executeAction(`${modifier}WheelDoubleClick`, e, grid, cell);
    //             } else {
    //                 this.executeAction(`${modifier}WheelClick`, e, grid, cell);
    //             }
    //         }
    //         this.isWheelDragging = false;
    //         this.executeAction(`${modifier}WheelDragEnd`, e, grid, cell);
    //     } else if (e.button === 2) {
    //         this.executeAction(`${modifier}RightUp`, e, grid, cell);
    //         if (isClick) {
    //             if (timeDiff < this.doubleClickDelay) {
    //                 this.executeAction(`${modifier}RightDoubleClick`, e, grid, cell);
    //             } else {
    //                 this.executeAction(`${modifier}RightClick`, e, grid, cell);
    //             }
    //         }
    //         this.isDragging = false;
    //     }

    //     this.mouseDownTime = 0;
    //     this.mouseDownPosition = null;
    // }

    handleMouseUp(e, grid, cell) {
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - this.mouseDownTime;
        const modifier = this.getModifierKey(e);

        const clickThreshold = 200;
        const distanceX = Math.abs(e.clientX - this.mouseDownPosition.x);
        const distanceY = Math.abs(e.clientY - this.mouseDownPosition.y);
        const distanceThreshold = 5;

        const isClick = timeDiff < clickThreshold && distanceX < distanceThreshold && distanceY < distanceThreshold;

        if (e.button === 0) {
            this.executeAction(`${modifier}LeftUp`, e, grid, cell);

            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    //console.log("doubleclick");
                    this.executeAction(`${modifier}LeftDoubleClick`, e, grid, cell);
                    this.lastClickTime = 0; // ダブルクリック後はリセット
                } else {
                    //console.log("click");
                    this.executeAction(`${modifier}LeftClick`, e, grid, cell);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        } else if (e.button === 1) {
            this.executeAction(`${modifier}WheelUp`, e, grid, cell);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    //console.log("wheel doubleclick");
                    this.executeAction(`${modifier}WheelDoubleClick`, e, grid, cell);
                    this.lastClickTime = 0;
                } else {
                    //console.log("wheel click");
                    this.executeAction(`${modifier}WheelClick`, e, grid, cell);
                    this.lastClickTime = currentTime;
                }
            }
            this.isWheelDragging = false;
            this.executeAction(`${modifier}WheelDragEnd`, e, grid, cell);
        } else if (e.button === 2) {
            this.executeAction(`${modifier}RightUp`, e, grid, cell);
            if (isClick) {
                const timeSinceLastClick = currentTime - this.lastClickTime;
                
                if (timeSinceLastClick < this.doubleClickDelay) {
                    //console.log("right doubleclick");
                    this.executeAction(`${modifier}RightDoubleClick`, e, grid, cell);
                    this.lastClickTime = 0;
                } else {
                    //console.log("right click");
                    this.executeAction(`${modifier}RightClick`, e, grid, cell);
                    this.lastClickTime = currentTime;
                }
            }
            this.isDragging = false;
        }

        this.mouseDownTime = 0;
        this.mouseDownPosition = null;
    }    

    handleWheel(e, grid, cell) {

        //ここまできてる
        //console.log("handleWheel");

        const modifier = this.getModifierKey(e);

        if (e.deltaY < 0) {
            //console.log("WheelScrollUp");
            this.executeAction(`${modifier}WheelScrollUp`, e, grid, cell);
        } else {
            //console.log("WheelScrollDown");
            this.executeAction(`${modifier}WheelScrollDown`, e, grid, cell);
        }
    }

    getModifierKey(e) {
        if (e.ctrlKey && e.shiftKey && e.altKey) return 'CtrlShiftAlt';
        if (e.ctrlKey && e.shiftKey) return 'CtrlShift';
        if (e.ctrlKey && e.altKey) return 'CtrlAlt';
        if (e.shiftKey && e.altKey) return 'ShiftAlt';
        if (e.ctrlKey) return 'Ctrl';
        if (e.shiftKey) return 'Shift';
        if (e.altKey) return 'Alt';
        return '';
    }    

    //#endregion handle
}

class BaseColorTool extends BaseTool{
    constructor(name, color = new Color(0, 0, 0)) {
        super(name);

        this.currentColor = color;
    }    

    setColor(color) {
        this.currentColor = color;
    }

    getColor() {
        return this.currentColor;
    }    
}


//#region Color

// ポイントツール
class PointTool extends BaseColorTool {
    constructor() {
        super('point');        
        this.actionTypes = ['leftClick', 'rightClick'];        
        this.addFunction('setBlack', this.setBlack.bind(this), 'Set cell color to black');
        this.addFunction('pickColor', this.pickColor.bind(this), 'Pick color from grid');            
    }

    init(){
        this.setActionMethod('leftClick', 'setBlack');
        this.setActionMethod('rightClick', 'pickColor');
    }

    setBlack(e, grid, cellCoordinate) {
        grid.setColorAtIndex(cellCoordinate.row, cellCoordinate.col, new Color(0, 0, 0));
    }

    pickColor(e, grid, cellCoordinate) {
        const color = grid.getColorAtIndex(cellCoordinate.row, cellCoordinate.col);        
        this.currentColor = color;
    }    


    // マウスムーブとマウスアップは特に動作しない
    handleMouseMove(e, grid, cellCoordinate) {}
    handleMouseUp(e, grid, cellCoordinate) {}
}

// ペンツール
class PenTool extends BaseColorTool {
    constructor() {
        super('pen');
    }

    handleMouseDown(e, grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(e, grid, cell) {
        grid.isDrawing = false;
    }
}

// 消しゴムツール
class EraserTool extends BaseColorTool {
    constructor() {
        super('eraser', new Color(255, 255, 255, 0));
    }

    handleMouseDown(e, grid, cell) {        
        grid.setColorAtIndex(cell.row, cell.col, this.getColor());        
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            if (cell.row !== grid.lastCell.row || cell.col !== grid.lastCell.col) {
                grid.drawLine(grid.lastCell, cell);
                grid.lastCell = cell;                
            }
        }
    }

    handleMouseUp(e, grid, cell) {
        grid.isDrawing = false;
    }
}

// 線ツール
class LineTool extends BaseColorTool {
    constructor() {
        super('line');
        this.startCell = null;
    }

    init(){
        this.startCell = null;
    }

    handleMouseDown(e, grid, cell) {
        if (!this.startCell) {
            this.startCell = cell;
        } else {
            grid.drawLine(this.startCell, cell);
            this.startCell = null;            
        }
    }
}

// 塗りつぶしツール
class FillTool extends BaseColorTool {
    constructor() {
        super('fill');
    }

    handleMouseDown(e, grid, cell) {
        this.fill(grid, cell.row, cell.col);                
    }

    fill(grid, row, col) {
        const targetColor = grid.getColorAtIndex(row, col);
        const newColor = grid.toolManager.getCurrentColor();
        const stack = [[row, col]];

        while (stack.length > 0) {
            const [r, c] = stack.pop();
            if (r < 0 || r >= grid.rowCount || c < 0 || c >= grid.colCount) continue;
            if (!grid.colorEquals(grid.getColorAtIndex(r, c), targetColor)) continue;

            grid.setColorAtIndex(r, c, newColor);

            stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
        }

        //grid.draw();
    }    
}

//#endregion Color

//#region スポイト
class EyedropperTool extends BaseTool {
    constructor() {
        super('eyedropper');
    }

    handleMouseDown(e, grid, cell) {
        const pickedColor = grid.getColorAtIndex(cell.row, cell.col);
        if (pickedColor) {
            this.setColor(pickedColor);
            // ToolManagerの現在の色を更新
            // スポイト自体がツールなので、この色はスポイトにセットされる。
            grid.toolManager.setCurrentColor(pickedColor);
            // カラーピッカーの表示を更新（もしあれば）
            this.updateColorPicker(pickedColor);
        }
    }

    // マウスムーブとマウスアップは特に動作しない
    handleMouseMove(e, grid, cell) {}
    handleMouseUp(e, grid, cell) {}

    // カラーピッカーの表示を更新するメソッド
    updateColorPicker(color) {
        const colorPicker = document.getElementById('colorPicker');
        if (colorPicker) {
            colorPicker.value = colorToHex(color);
        }
    }
}

// // スポイトツールの実装
// class Eyedropper extends Tool {
//     constructor() {
//         super('eyedropper');
//     }

//     use(grid, x, y) {
//         const color = grid.getColorAtIndex(y, x);
//         if (color) {
//             ToolManager.getInstance().setCurrentColor(color);
//             ToolManager.getInstance().updateCurrentToolDisplay();
//         }
//     }
// }

//#endregion スポイト

//#region 選択ツール

// 選択ツール
// class SelectionTool extends BaseTool {
//     constructor() {
//         super('selection');
//     }

//     handleMouseDown(grid, cell) {
//         grid.selectionManager.startSelection(cell.row, cell.col);
//         grid.draw();
//     }

//     handleMouseMove(grid, cell) {
//         if (grid.selectionManager.isSelecting) {
//             grid.selectionManager.updateSelection(cell.row, cell.col);
//             grid.draw();
//         }
//     }

//     handleMouseUp(grid, cell) {
//         grid.selectionManager.endSelection();
//         grid.draw();
//     }
// }


// 矩形選択ツール
class RectangleSelectionTool extends BaseTool {
    constructor() {
        super('rectangleSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(e, grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(e, grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 個別セル選択ツール
class IndividualSelectionTool extends BaseTool {
    constructor() {
        super('individualSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(e, grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(e, grid, cell) {
        grid.selectionManager.endSelection();
    }
}

// 塗りつぶし選択ツール
class FillSelectionTool extends BaseColorTool {
    constructor() {
        super('fillSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
        grid.selectionManager.endSelection();
    }
}

// 投げ縄選択ツール
class LassoSelectionTool extends BaseTool {
    constructor() {
        super('lassoSelection');
    }

    handleMouseDown(e, grid, cell) {
        grid.selectionManager.startSelection(cell.row, cell.col);
    }

    handleMouseMove(e, grid, cell) {
        grid.selectionManager.updateSelection(cell.row, cell.col);
    }

    handleMouseUp(e, grid, cell) {
        grid.selectionManager.endSelection();
    }
}

//#endregion 選択ツール

//#region スタンプ
class StampTool extends BaseTool {
    constructor() {
        super('stamp');
        this.stampData = null;
    }

    setStampData(data) {
        this.stampData = data;
    }

    handleMouseDown(e, grid, cell) {
        if (!this.stampData) return;

        const stampRows = this.stampData.length;
        const stampCols = this.stampData[0].length;
        const startRow = cell.row - Math.floor(stampRows / 2);
        const startCol = cell.col - Math.floor(stampCols / 2);

        for (let i = 0; i < stampRows; i++) {
            for (let j = 0; j < stampCols; j++) {
                const gridRow = startRow + i;
                const gridCol = startCol + j;
                if (grid.isValidIndex(gridRow, gridCol)) {
                    grid.setColorAtIndex(gridRow, gridCol, this.stampData[i][j]);
                }
            }
        }
    }
}

//#endregion スタンプ

//#region DOM

// DOMPickerTool クラスを定義
class GridCanvasDOMPickerTool extends BaseTool {
    constructor() {
        super('domPicker');
        this.isActive = true;
    }

    handleMouseDown(e, grid, cell) {
        if (!this.isActive) return;

        const rect = grid.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const element = document.elementFromPoint(x, y);
        this.showElementInfo(element);
    }

    handleMouseMove(e, grid, cell) {
        // マウス移動時の処理（必要に応じて実装）
    }

    handleMouseUp(e, grid, cell) {
        // マウスアップ時の処理（必要に応じて実装）
    }

    activate() {
        this.isActive = true;
        grid.canvas.style.cursor = 'crosshair';
    }

    deactivate() {
        this.isActive = false;
        grid.canvas.style.cursor = 'default';
    }

    showElementInfo(element) {
        const info = {
            tag: element.tagName,
            id: element.id,
            classes: element.className,
            text: element.textContent.slice(0, 50) // 最初の50文字のみ
        };

        // 情報表示用のモーダルまたはポップアップを作成
        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <h3>Element Info</h3>
            <p><strong>Tag:</strong> ${info.tag}</p>
            <p><strong>ID:</strong> ${info.id}</p>
            <p><strong>Classes:</strong> ${info.classes}</p>
            <p><strong>Text:</strong> ${info.text}...</p>
        `;
        infoDiv.style.position = 'absolute';
        infoDiv.style.top = '10px';
        infoDiv.style.right = '10px';
        infoDiv.style.backgroundColor = 'white';
        infoDiv.style.border = '1px solid black';
        infoDiv.style.padding = '10px';
        infoDiv.style.zIndex = '1000';

        document.body.appendChild(infoDiv);

        // 5秒後に情報を消す
        setTimeout(() => {
            document.body.removeChild(infoDiv);
        }, 5000);
    }
}

class DOMPickerTool extends BaseTool {
    constructor() {
        super('domPicker');
        this.isActive = false;        
    }

    init(){
        this.activate();
    }

    finalize(){
        this.deactivate();
    }

    activate() {
        this.isActive = true;
        document.body.style.cursor = 'crosshair';
        document.addEventListener('click', this.handleClick, true);
    }

    deactivate() {
        this.isActive = false;
        document.body.style.cursor = 'default';
        document.removeEventListener('click', this.handleClick, true);
    }


    handleClick = (e) => {
        if (!this.isActive) return;

        e.preventDefault();
        e.stopPropagation();

        const element = document.elementFromPoint(e.clientX, e.clientY);
        this.showElementInfo(element, e);
    }

    showElementInfo(element, event) {
        const computedStyle = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        const info = {
            // 既存の情報...
            tag: element.tagName,
            id: element.id,
            classes: element.className,
            text: element.textContent.slice(0, 50),
            margin: {
                top: computedStyle.marginTop,
                right: computedStyle.marginRight,
                bottom: computedStyle.marginBottom,
                left: computedStyle.marginLeft
            },
            padding: {
                top: computedStyle.paddingTop,
                right: computedStyle.paddingRight,
                bottom: computedStyle.paddingBottom,
                left: computedStyle.paddingLeft
            },
            boundingClientRect: {
                top: rect.top,
                right: rect.right,
                bottom: rect.bottom,
                left: rect.left,
                width: rect.width,
                height: rect.height
            },
            offset: {
                x: element.offsetLeft,
                y: element.offsetTop,
                width: element.offsetWidth,
                height: element.offsetHeight
            },
            client: {
                width: element.clientWidth,
                height: element.clientHeight
            },
            scroll: {
                width: element.scrollWidth,
                height: element.scrollHeight,
                top: element.scrollTop,
                left: element.scrollLeft
            },
            parent: element.parentElement ? `${element.parentElement.tagName}${element.parentElement.id ? '#'+element.parentElement.id : ''}` : 'None',
            children: Array.from(element.children).map(child => `${child.tagName}${child.id ? '#'+child.id : ''}`).join(', ') || 'None',
            eventOffset: {
                x: event.offsetX,
                y: event.offsetY
            },
            display: computedStyle.display,
            position: computedStyle.position,
            zIndex: computedStyle.zIndex,

            // 新しい情報...
            visibility: computedStyle.visibility,
            opacity: computedStyle.opacity,
            overflow: computedStyle.overflow,
            boxSizing: computedStyle.boxSizing,
            flexboxInfo: computedStyle.display.includes('flex') ? {
                flexDirection: computedStyle.flexDirection,
                justifyContent: computedStyle.justifyContent,
                alignItems: computedStyle.alignItems,
                flexWrap: computedStyle.flexWrap,
            } : null,
            gridInfo: computedStyle.display.includes('grid') ? {
                gridTemplateColumns: computedStyle.gridTemplateColumns,
                gridTemplateRows: computedStyle.gridTemplateRows,
            } : null,
            transform: computedStyle.transform,
            transition: computedStyle.transition,
            animation: computedStyle.animation,
            fontInfo: {
                family: computedStyle.fontFamily,
                size: computedStyle.fontSize,
                weight: computedStyle.fontWeight,
                style: computedStyle.fontStyle,
            },
            colorInfo: {
                color: computedStyle.color,
                backgroundColor: computedStyle.backgroundColor,
            },
            eventListeners: Object.keys(element).filter(key => key.startsWith('on')),
            attributes: Array.from(element.attributes).map(attr => `${attr.name}="${attr.value}"`).join(', '),
            dataset: JSON.stringify(element.dataset),
            ariaAttributes: Array.from(element.attributes)
                .filter(attr => attr.name.startsWith('aria-'))
                .map(attr => `${attr.name}="${attr.value}"`)
                .join(', '),
            role: element.getAttribute('role') || 'None',
            tabIndex: element.tabIndex,
        };

        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <h3>Element Info</h3>
            <p><strong>Tag:</strong> ${info.tag}</p>
            <p><strong>ID:</strong> ${info.id}</p>
            <p><strong>Classes:</strong> ${info.classes}</p>
            <p><strong>Text:</strong> ${info.text}...</p>
            <p><strong>Margin:</strong> 
               ${info.margin.top} ${info.margin.right} ${info.margin.bottom} ${info.margin.left}</p>
            <p><strong>Padding:</strong> 
               ${info.padding.top} ${info.padding.right} ${info.padding.bottom} ${info.padding.left}</p>
            <p><strong>BoundingClientRect:</strong><br>
               top: ${info.boundingClientRect.top.toFixed(2)}, right: ${info.boundingClientRect.right.toFixed(2)},<br>
               bottom: ${info.boundingClientRect.bottom.toFixed(2)}, left: ${info.boundingClientRect.left.toFixed(2)},<br>
               width: ${info.boundingClientRect.width.toFixed(2)}, height: ${info.boundingClientRect.height.toFixed(2)}</p>
            <p><strong>Offset:</strong> x: ${info.offset.x}, y: ${info.offset.y},<br>
               width: ${info.offset.width}, height: ${info.offset.height}</p>
            <p><strong>Client:</strong> width: ${info.client.width}, height: ${info.client.height}</p>
            <p><strong>Scroll:</strong> width: ${info.scroll.width}, height: ${info.scroll.height},<br>
               top: ${info.scroll.top}, left: ${info.scroll.left}</p>
            <p><strong>Event Offset:</strong> x: ${info.eventOffset.x}, y: ${info.eventOffset.y}</p>
            <p><strong>Display:</strong> ${info.display}</p>
            <p><strong>Position:</strong> ${info.position}</p>
            <p><strong>Z-Index:</strong> ${info.zIndex}</p>
            <p><strong>Visibility:</strong> ${info.visibility}</p>
            <p><strong>Opacity:</strong> ${info.opacity}</p>
            <p><strong>Overflow:</strong> ${info.overflow}</p>
            <p><strong>Box Sizing:</strong> ${info.boxSizing}</p>
            ${info.flexboxInfo ? `
                <p><strong>Flexbox Info:</strong><br>
                   Direction: ${info.flexboxInfo.flexDirection},<br>
                   Justify Content: ${info.flexboxInfo.justifyContent},<br>
                   Align Items: ${info.flexboxInfo.alignItems},<br>
                   Wrap: ${info.flexboxInfo.flexWrap}</p>
            ` : ''}
            ${info.gridInfo ? `
                <p><strong>Grid Info:</strong><br>
                   Template Columns: ${info.gridInfo.gridTemplateColumns},<br>
                   Template Rows: ${info.gridInfo.gridTemplateRows}</p>
            ` : ''}
            <p><strong>Transform:</strong> ${info.transform}</p>
            <p><strong>Transition:</strong> ${info.transition}</p>
            <p><strong>Animation:</strong> ${info.animation}</p>
            <p><strong>Font:</strong> ${info.fontInfo.size} ${info.fontInfo.family} ${info.fontInfo.weight} ${info.fontInfo.style}</p>
            <p><strong>Color:</strong> ${info.colorInfo.color}</p>
            <p><strong>Background Color:</strong> ${info.colorInfo.backgroundColor}</p>
            <p><strong>Event Listeners:</strong> ${info.eventListeners.join(', ')}</p>
            <p><strong>Attributes:</strong> ${info.attributes}</p>
            <p><strong>Dataset:</strong> ${info.dataset}</p>
            <p><strong>ARIA Attributes:</strong> ${info.ariaAttributes}</p>
            <p><strong>Role:</strong> ${info.role}</p>
            <p><strong>Tab Index:</strong> ${info.tabIndex}</p>
            <p><strong>Parent:</strong> ${info.parent}</p>
            <p><strong>Children:</strong> ${info.children}</p>
        `;
        Object.assign(infoDiv.style, {
            position: 'fixed',
            top: '10px',
            right: '10px',
            backgroundColor: 'white',
            border: '1px solid black',
            padding: '10px',
            zIndex: '10000',
            maxWidth: '500px',
            overflowY: 'auto',
            maxHeight: '80vh',
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
            lineHeight: '1.4'
        });

        document.body.appendChild(infoDiv);

        setTimeout(() => {
            document.body.removeChild(infoDiv);
        }, 20000);  // 20秒間表示
    }
}

//#endregion DOM


// RectPen tool
class RectPen extends BaseTool {
    constructor() {
        super('rectPen');
        this.width = 3;
        this.height = 3;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawRect(grid);
    }

    drawRect(grid) {
        const startX = this.origin.x - Math.floor(this.width / 2);
        const startY = this.origin.y - Math.floor(this.height / 2);

        for (let y = startY; y < startY + this.height; y++) {
            for (let x = startX; x < startX + this.width; x++) {
                if (this.mode === 'fill' || 
                    y === startY || y === startY + this.height - 1 || 
                    x === startX || x === startX + this.width - 1) {
                    grid.setColorAtIndex(y, x, this.getColor());
                }
            }
        }
    }
}

// CirclePen tool
class CirclePen extends BaseTool {
    constructor() {
        super('circlePen');
        this.radius = 2;
        this.origin = { x: 0, y: 0 };
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.origin = { x: cell.col, y: cell.row };
        this.drawCircle(grid);
    }

    drawCircle(grid) {
        let x = this.radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            if (this.mode === 'fill') {
                for (let i = -x; i <= x; i++) {
                    grid.setColorAtIndex(this.origin.y + y, this.origin.x + i, this.getColor());
                    grid.setColorAtIndex(this.origin.y - y, this.origin.x + i, this.getColor());
                }
                for (let i = -y; i <= y; i++) {
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x + x, this.getColor());
                    grid.setColorAtIndex(this.origin.y + i, this.origin.x - x, this.getColor());
                }
            } else {
                this.setPixel(grid, this.origin.x + x, this.origin.y + y);
                this.setPixel(grid, this.origin.x + y, this.origin.y + x);
                this.setPixel(grid, this.origin.x - y, this.origin.y + x);
                this.setPixel(grid, this.origin.x - x, this.origin.y + y);
                this.setPixel(grid, this.origin.x - x, this.origin.y - y);
                this.setPixel(grid, this.origin.x - y, this.origin.y - x);
                this.setPixel(grid, this.origin.x + y, this.origin.y - x);
                this.setPixel(grid, this.origin.x + x, this.origin.y - y);
            }

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }

    setPixel(grid, x, y) {
        grid.setColorAtIndex(y, x, this.getColor());
    }
}

// DRectPen tool
class DRectPen extends BaseTool {
    constructor() {
        super('dRectPen');
        this.startCell = null;
        this.endCell = null;
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.startCell = cell;
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            this.endCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(e, grid, cell) {
        this.endCell = cell;
        this.drawRect(grid);
        this.startCell = null;
        this.endCell = null;
    }

    drawPreview(grid) {
        if (this.startCell && this.endCell) {
            const ctx = grid.ctx;
            const startX = Math.min(this.startCell.col, this.endCell.col) * grid.cellWidth;
            const startY = Math.min(this.startCell.row, this.endCell.row) * grid.cellHeight;
            const width = Math.abs(this.endCell.col - this.startCell.col + 1) * grid.cellWidth;
            const height = Math.abs(this.endCell.row - this.startCell.row + 1) * grid.cellHeight;

            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(startX, startY, width, height);
        }
    }

    drawRect(grid) {
        const minCol = Math.min(this.startCell.col, this.endCell.col);
        const maxCol = Math.max(this.startCell.col, this.endCell.col);
        const minRow = Math.min(this.startCell.row, this.endCell.row);
        const maxRow = Math.max(this.startCell.row, this.endCell.row);

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                if (this.mode === 'fill' || 
                    row === minRow || row === maxRow || 
                    col === minCol || col === maxCol) {
                    grid.setColorAtIndex(row, col, this.getColor());
                }
            }
        }
    }
}

// DCirclePen tool
class DCirclePen extends BaseTool {
    constructor() {
        super('dCirclePen');
        this.centerCell = null;
        this.radiusCell = null;
        this.mode = 'fill'; // 'fill' or 'outline'
    }

    handleMouseDown(e, grid, cell) {
        this.centerCell = cell;
    }

    handleMouseMove(e, grid, cell) {
        if (grid.isDrawing) {
            this.radiusCell = cell;
            grid.draw(); // Redraw the grid to show the preview
            this.drawPreview(grid);
        }
    }

    handleMouseUp(e, grid, cell) {
        this.radiusCell = cell;
        this.drawCircle(grid);
        this.centerCell = null;
        this.radiusCell = null;
    }

    drawPreview(grid) {
        if (this.centerCell && this.radiusCell) {
            const ctx = grid.ctx;
            const centerX = (this.centerCell.col + 0.5) * grid.cellWidth;
            const centerY = (this.centerCell.row + 0.5) * grid.cellHeight;
            const radius = Math.sqrt(
                Math.pow((this.radiusCell.col - this.centerCell.col) * grid.cellWidth, 2) +
                Math.pow((this.radiusCell.row - this.centerCell.row) * grid.cellHeight, 2)
            );

            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }

    drawCircle(grid) {
        const radius = Math.round(Math.sqrt(
            Math.pow(this.radiusCell.col - this.centerCell.col, 2) +
            Math.pow(this.radiusCell.row - this.centerCell.row, 2)
        ));

        let x = radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            if (this.mode === 'fill') {
                for (let i = -x; i <= x; i++) {
                    grid.setColorAtIndex(this.centerCell.row + y, this.centerCell.col + i, this.getColor());
                    grid.setColorAtIndex(this.centerCell.row - y, this.centerCell.col + i, this.getColor());
                }
                for (let i = -y; i <= y; i++) {
                    grid.setColorAtIndex(this.centerCell.row + i, this.centerCell.col + x, this.getColor());
                    grid.setColorAtIndex(this.centerCell.row + i, this.centerCell.col - x, this.getColor());
                }
            } else {
                this.setPixel(grid, this.centerCell.col + x, this.centerCell.row + y);
                this.setPixel(grid, this.centerCell.col + y, this.centerCell.row + x);
                this.setPixel(grid, this.centerCell.col - y, this.centerCell.row + x);
                this.setPixel(grid, this.centerCell.col - x, this.centerCell.row + y);
                this.setPixel(grid, this.centerCell.col - x, this.centerCell.row - y);
                this.setPixel(grid, this.centerCell.col - y, this.centerCell.row - x);
                this.setPixel(grid, this.centerCell.col + y, this.centerCell.row - x);
                this.setPixel(grid, this.centerCell.col + x, this.centerCell.row - y);
            }

            y += 1;
            err += 1 + 2 * y;
            if (2 * (err - x) + 1 > 0) {
                x -= 1;
                err += 1 - 2 * x;
            }
        }
    }

    setPixel(grid, x, y) {
        grid.setColorAtIndex(y, x, this.getColor());
    }
}

// FilterPen tool
class FilterPen extends BaseTool {
    constructor() {
        super('filterPen');
        this.width = 3;
        this.height = 3;
        this.filterCells = [
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9],
            [1/9, 1/9, 1/9]
        ]; // Default: box blur
        this.mode = 'single'; // 'single' or 'multiple'
    }

    handleMouseDown(e, grid, cell) {
        this.applyFilter(grid, cell);
    }

    applyFilter(grid, cell) {
        const startX = cell.col - Math.floor(this.width / 2);
        const startY = cell.row - Math.floor(this.height / 2);

        if (this.mode === 'single') {
            this.applySingleFilter(grid, startX, startY);
        } else {
            this.applyMultipleFilter(grid, startX, startY);
        }
    }

    applySingleFilter(grid, startX, startY) {
        let newColor = new Color(0, 0, 0, 0);

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const gridX = startX + x;
                const gridY = startY + y;
                if (grid.isValidIndex(gridY, gridX)) {
                    const cellColor = grid.getColorAtIndex(gridY, gridX);
                    const weight = this.filterCells[y][x];
                    newColor.r += cellColor.r * weight;
                    newColor.g += cellColor.g * weight;
                    newColor.b += cellColor.b * weight;
                    newColor.a += cellColor.a * weight;
                }
            }
        }

        newColor.r = Math.round(newColor.r);
        newColor.g = Math.round(newColor.g);
        newColor.b = Math.round(newColor.b);
        newColor.a = Math.round(newColor.a);

        grid.setColorAtIndex(startY + Math.floor(this.height / 2), startX + Math.floor(this.width / 2), newColor);
    }

    applyMultipleFilter(grid, startX, startY) {
        const tempGrid = Array(this.height).fill().map(() => Array(this.width).fill(new Color(0, 0, 0, 0)));

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                tempGrid[y][x] = this.applySingleFilterToCell(grid, startX + x, startY + y);
            }
        }

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                grid.setColorAtIndex(startY + y, startX + x, tempGrid[y][x]);
            }
        }
    }

    applySingleFilterToCell(grid, centerX, centerY) {
        let newColor = new Color(0, 0, 0, 0);

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const gridX = centerX + x - Math.floor(this.width / 2);
                const gridY = centerY + y - Math.floor(this.height / 2);
                if (grid.isValidIndex(gridY, gridX)) {
                    const cellColor = grid.getColorAtIndex(gridY, gridX);
                    const weight = this.filterCells[y][x];
                    newColor.r += cellColor.r * weight;
                    newColor.g += cellColor.g * weight;
                    newColor.b += cellColor.b * weight;
                    newColor.a += cellColor.a * weight;
                }
            }
        }

        newColor.r = Math.round(newColor.r);
        newColor.g = Math.round(newColor.g);
        newColor.b = Math.round(newColor.b);
        newColor.a = Math.round(newColor.a);

        return newColor;
    }
}

//#region View

// class MagnifierTool extends BaseTool {
//     constructor() {
//         super('magnifier');
//         this.isZoomingIn = true;
//         this.zoomFactor = 1.2;
//     }

//     handleMouseDown(e, grid, cell) {
//         const viewManager = ViewManager.getInstance(grid);
//         const rect = grid.canvas.getBoundingClientRect();

//         // マウスの位置をキャンバス上の座標に変換
//         const canvasX = e.clientX - rect.left;
//         const canvasY = e.clientY - rect.top;

//         // キャンバス座標をグリッド座標に変換
//         const gridX = canvasX / viewManager.viewport.scale + viewManager.viewport.x;
//         const gridY = canvasY / viewManager.viewport.scale + viewManager.viewport.y;

//         const factor = this.isZoomingIn ? this.zoomFactor : 1 / this.zoomFactor;
//         viewManager.zoom(factor, gridX, gridY);
//         viewManager.updateViewportInfo();

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseMove(e, grid, cell) {
//         // マウスの移動中は特に何もしない
//     }

//     handleMouseUp(e, grid, cell) {
//         // マウスを離した時も特に何もしない
//     }

//     toggleZoomMode() {
//         this.isZoomingIn = !this.isZoomingIn;
//     }

//     setZoomFactor(factor) {
//         if (factor > 1) {
//             this.zoomFactor = factor;
//         }
//     }
// }

class ZoomTool extends BaseTool {
    constructor() {
        super('zoom');
        this.zoomFactor = 1.1;
        this.actionTypes = ['LeftClick','RightClick','WheelScrollUp','WheelScrollDown'];
        // this.addFunction('zoomIn', ToolFunctions.zoomIn.bind(this), 'Zoom in');
        // this.addFunction('zoomOut', ToolFunctions.zoomOut.bind(this), 'Zoom out');
    }

    init() {
        this.initFunctions();
    }

    initFunctions(){
        this.setActionMethod('LeftClick', 'zoomIn');
        this.setActionMethod('RightClick', 'zoomOut');
        this.setActionMethod('WheelScrollUp', 'zoomIn');
        this.setActionMethod('WheelScrollDown', 'zoomOut');        
    }

    // zoomIn(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    // zoomOut(e, grid, cell) {
    //     const viewManager = ViewManager.getInstance(grid);
    //     const rect = grid.canvas.getBoundingClientRect();
    //     const mouseX = e.clientX - rect.left;
    //     const mouseY = e.clientY - rect.top;
    //     viewManager.zoom(1 / this.zoomFactor, mouseX, mouseY);
    //     viewManager.updateViewportInfo();
    // }

    setZoomFactor(factor) {
        if (factor > 1) {
            ToolFunctions.zoomFactor = factor;
        }
    }    

    initZoomFactor(){
        ToolFunctions.zoomFactor = 1.1;
    }
}

class PanTool extends BaseTool {
    constructor() {
        super('pan');
        this.actionTypes = ['LeftDown','LeftDrag','LeftUp','WheelDragStart', 'WheelDrag', 'WheelDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDown', 'startPan');
        this.setActionMethod('LeftDrag', 'pan');
        this.setActionMethod('LeftUp', 'endPan');
        this.setActionMethod('WheelDragStart', 'startPan');
        this.setActionMethod('WheelDrag', 'pan');
        this.setActionMethod('WheelDragEnd', 'endPan');
    }
}

class RotationTool extends BaseTool {
    constructor() {
        super('rotation');
        this.actionTypes = ['WheelScrollUp', 'LeftDragStart', 'LeftDrag', 'LeftDragEnd'];
    }

    init() {
        this.setActionMethod('LeftDragStart', 'startRotate');
        this.setActionMethod('LeftDrag', 'rotate');
        this.setActionMethod('LeftDragEnd', 'endRotate');
        this.setActionMethod('WheelScrollUp', 'wheelRotate')
    }
}


// class PanTool extends BaseTool {
//     constructor() {
//         super('pan');
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }

//     handleMouseDown(e, grid, cell) {
//         this.isPanning = true;
//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;
//     }

//     handleMouseMove(e, grid, cell) {
//         if (!this.isPanning) return;

//         const viewManager = ViewManager.getInstance(grid);
//         const dx = e.clientX - this.lastClientX;
//         const dy = e.clientY - this.lastClientY;

//         // ViewManager のスケールを考慮してパン量を調整
//         const scaledDx = dx / viewManager.viewport.scale;
//         const scaledDy = dy / viewManager.viewport.scale;

//         viewManager.pan(-scaledDx, -scaledDy);
//         viewManager.updateViewportInfo();

//         this.lastClientX = e.clientX;
//         this.lastClientY = e.clientY;

//         // grid.draw(); // グリッドを再描画
//     }

//     handleMouseUp(e, grid, cell) {
//         this.isPanning = false;
//         this.lastClientX = null;
//         this.lastClientY = null;
//     }
// }

// class RotationTool extends BaseTool {
//     constructor() {
//         super('rotation');
//         this.startAngle = 0;
//     }

//     handleMouseDown(e, grid, cell) {
//         const rect = grid.canvas.getBoundingClientRect();
//         const centerX = rect.left + rect.width / 2;
//         const centerY = rect.top + rect.height / 2;
//         this.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//     }

//     handleMouseMove(e, grid, cell) {
//         if (grid.isDrawing) {
//             const rect = grid.canvas.getBoundingClientRect();
//             const centerX = rect.left + rect.width / 2;
//             const centerY = rect.top + rect.height / 2;
//             const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
//             const rotationAngle = currentAngle - this.startAngle;
            
//             viewManager.rotate(rotationAngle);
//             viewManager.updateViewportInfo();
            
//             this.startAngle = currentAngle;
//         }
//     }

//     handleMouseUp(e, grid, cell) {
//         grid.isDrawing = false;
//     }
// }

//#endregion View








// ToolManager クラス


//#endregion Tool

class ToolFunction {
    constructor(name, func, description = '') {
        this.name = name;
        this.func = func;
        this.description = description;
    }

    execute(e, grid, cellCoordinate) {
        return this.func(e, grid, cellCoordinate);
    }
}

class ToolManager {
    constructor() {
        if (ToolManager.instance) {
            return ToolManager.instance;
        }
        
        this.tools = {
            point: new PointTool(),

            pen: new PenTool(),
            eraser: new EraserTool(),
            line: new LineTool(),
            fill: new FillTool(),            
            eyedropper: new EyedropperTool(),

            rectangleSelection: new RectangleSelectionTool(),
            individualSelection: new IndividualSelectionTool(),
            fillSelection: new FillSelectionTool(),
            lassoSelection: new LassoSelectionTool(),        
            stamp: new StampTool(),
            
            zoom: new ZoomTool(),
            pan: new PanTool(),
            rotate: new RotationTool(),

            domPicker: new DOMPickerTool()
        };
        this.currentTool = this.tools.pen;
        this.globalFunctions = {};
        this.initGlobalFunctions();
        ToolManager.instance = this;
    }

    static getInstance() {
        if (!ToolManager.instance) {
            ToolManager.instance = new ToolManager();
        }
        return ToolManager.instance;
    }

    initGlobalFunctions(){        
        // 既存のパン関連の関数登録
        this.registerGlobalFunction('startPan', ToolFunctions.startPan, 'Start panning');
        this.registerGlobalFunction('pan', ToolFunctions.pan, 'Pan the view');
        this.registerGlobalFunction('endPan', ToolFunctions.endPan, 'End panning');

        // ズーム関連の関数登録
        this.registerGlobalFunction('zoomIn', ToolFunctions.zoomIn, 'Zoom in');
        this.registerGlobalFunction('zoomOut', ToolFunctions.zoomOut, 'Zoom out');

        // 回転関連の関数登録
        this.registerGlobalFunction('startRotate', ToolFunctions.startRotate, 'Start rotating');
        this.registerGlobalFunction('rotate', ToolFunctions.rotate, 'Rotate the view');
        this.registerGlobalFunction('endRotate', ToolFunctions.endRotate, 'End rotating');            
    }

    registerGlobalFunction(name, func, description = '') {
        this.globalFunctions[name] = new ToolFunction(name, func, description);
    }

    getGlobalFunction(name) {
        return this.globalFunctions[name];
    }    

    registerTool(tool) {
        this.tools[tool.name] = tool;
    }

    getTool(name) {
        return this.tools[name];
    }
    
    //#region get/set
    setCurrentTool(toolName) {
        if (this.tools[toolName]) {
            this.currentTool.finalize();
            this.tools[toolName].init();
            this.currentTool = this.tools[toolName];
        }
    }

    getCurrentTool() {
        return this.currentTool;
    }

    setCurrentColor(color) {
        this.currentTool.setColor(color);
    }

    getCurrentColor() {
        return this.currentTool.getColor();
    }

    //#endregion get/set

    //ハンドラでやってもよいが、拡張考えるならマネージャー
    updateToolButtonStates() {
        const currentTool = this.getCurrentTool().name;
        document.querySelectorAll('.toolSelectButton').forEach(button => {
            const toolName = button.dataset.tool;
            button.classList.toggle('active', toolName === currentTool);
        });
        this.updateCurrentToolDisplay();
    }    

    updateCurrentToolDisplay() {
        const toolInfoElement = document.getElementById('currentToolInfo');
        const toolName = this.currentTool.name;
        const describe = this.currentTool.describe;

        let color = null;
        let colorDisplay = '';
        if(this.currentTool instanceof BaseColorTool){
            color = this.currentTool.getColor();
            if (color) {
                colorDisplay = `RGB(${color.r}, ${color.g}, ${color.b})`;
                if (color.a !== undefined) {
                    colorDisplay += `, A: ${color.a}`;
                }
            }
        }                

        let html = `
            <strong>Current Tool:</strong> ${toolName}<br>
            <strong>Description:</strong> ${describe}<br>
            `;
        
        if(colorDisplay){
            html += `<strong>Color:</strong> ${colorDisplay}`;
        }
        if(color){
            html += `<div id="colorPreview" style="width: 20px; height: 20px; background-color: rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})"></div>`;
        }

        //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        const actionTypes = this.currentTool.actionTypes;
        if(actionTypes){
            actionTypes.forEach(actionType => {
                html += `
                    <div>
                        <label for="${actionType}Method">${actionType}:</label>
                        <select id="${actionType}Method"></select>
                    </div>
                `;
            });
        }

        toolInfoElement.innerHTML = html;
        this.setupMethodSelectors(this.currentTool);        
    }    

    // createOptionsList(tool) {
    //     const options = [];
        
    //     // デフォルトのオプションを追加
    //     options.push(`<option value="">Select a method</option>`);

    //     // ツール固有の関数を追加
    //     for (const [name, func] of Object.entries(tool.functions)) {
    //         options.push(`<option value="${name}">${name} - ${func.description}</option>`);
    //     }
        
    //     // グローバル関数を追加
    //     for (const [name, func] of Object.entries(this.globalFunctions)) {
    //         options.push(`<option value="${name}">${name} - ${func.description} (Global)</option>`);
    //     }
        
    //     return options.join('');
    // }//createOptionsList

    createOptionsList(tool, actionType) {
        const options = [];
        
        // デフォルトのオプションを追加
        options.push(`<option value="">Select a method</option>`);
    
        const currentMethod = tool.actionMethods[actionType];
    
        // ツール固有の関数を追加
        for (const [name, func] of Object.entries(tool.functions)) {
            const selected = currentMethod && currentMethod.name === name ? 'selected' : '';
            options.push(`<option value="${name}" ${selected}>${name} - ${func.description}</option>`);
        }
        
        // グローバル関数を追加
        for (const [name, func] of Object.entries(this.globalFunctions)) {
            const selected = currentMethod && currentMethod.name === name ? 'selected' : '';
            options.push(`<option value="${name}" ${selected}>${name} - ${func.description} (Global)</option>`);
        }
        
        return options.join('');
    }    

    // setupMethodSelectors(tool) {
        
    //     //const actionTypes = ['leftClick', 'rightClick', 'leftMove', 'rightMove', 'leftDrag', 'rightDrag', 'leftOver', 'rightOver'];
        
    //     const actionTypes = tool.actionTypes;
    //     if(!actionTypes){return;}

    //     actionTypes.forEach(actionType => {
    //         const selector = document.getElementById(`${actionType}Method`);
    //         if (selector) {
    //             selector.innerHTML = this.createOptionsList(tool, actionType);
                
    //             selector.addEventListener('change', (e) => {
    //                 if (e.target.value) {
    //                     tool.setActionMethod(actionType, e.target.value);
    //                 } else {
    //                     tool.setActionMethod(actionType, null); // メソッドをクリア
    //                 }
    //             });
    //         }
    //     });        
    // }//setupMethodSelectors

    setupMethodSelectors(tool) {
        const actionTypes = tool.actionTypes;
        if(!actionTypes) return;
    
        actionTypes.forEach(actionType => {
            const selector = document.getElementById(`${actionType}Method`);
            if (selector) {
                selector.innerHTML = this.createOptionsList(tool, actionType);
                
                selector.addEventListener('change', (e) => {
                    if (e.target.value) {
                        tool.setActionMethod(actionType, e.target.value);
                    } else {
                        tool.setActionMethod(actionType, null); // メソッドをクリア
                    }
                });
            }
        });        
    }//setupMethodSelectors

}

class ToolFunctions {

    static rotationSensitivity = 0.01;
    static rotationSnapAngle = Math.PI / 12;
    static lastX = 0;
    static lastY = 0;
    static startAngle = 0;
    static zoomFactor = 1.1;

    static startPan(e, grid, cell) {
        ToolFunctions.lastX = e.clientX;
        ToolFunctions.lastY = e.clientY;
    }

    static pan(e, grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const dx = e.clientX - ToolFunctions.lastX;
        const dy = e.clientY - ToolFunctions.lastY;
        viewManager.pan(-dx / viewManager.viewport.scale, -dy / viewManager.viewport.scale);
        viewManager.updateViewportInfo();
        ToolFunctions.lastX = e.clientX;
        ToolFunctions.lastY = e.clientY;
    }

    static endPan(e, grid, cell) {
        // パン操作終了時の処理（必要であれば）
    }

    static zoomIn(e, grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const rect = grid.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(ToolFunctions.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo();
    }

    static zoomOut(e, grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const rect = grid.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        viewManager.zoom(1 / ToolFunctions.zoomFactor, mouseX, mouseY);
        viewManager.updateViewportInfo();
    }

    static startRotate(e, grid, cell) {
        const rect = grid.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        ToolFunctions.startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    }

    static rotate(e, grid, cell) {
        const viewManager = ViewManager.getInstance(grid);
        const rect = grid.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const rotationAngle = currentAngle - ToolFunctions.startAngle;
        
        viewManager.rotate(rotationAngle);
        viewManager.updateViewportInfo();
        
        ToolFunctions.startAngle = currentAngle;
    }

    static endRotate(e, grid, cell) {
        // 回転操作終了時の処理（必要であれば）
    }

    static wheelRotate(e, grid, cell) {

        console.log('wheelRotate');
        
        e.preventDefault(); // デフォルトのスクロール動作を防止
        const viewManager = ViewManager.getInstance(grid);
        
        let rotationAngle = e.deltaY * ToolFunctions.rotationSensitivity;
        
        // Shiftキーが押されている場合、スナップを適用
        if (e.shiftKey) {
            rotationAngle = Math.round(rotationAngle / ToolFunctions.rotationSnapAngle) * ToolFunctions.rotationSnapAngle;
        }
        
        viewManager.rotate(rotationAngle);
        viewManager.updateViewportInfo();
    }    
}//ToolFunctions


// ToolFunctions.lastX = 0;
// ToolFunctions.lastY = 0;
// ToolFunctions.startAngle = 0;
// ToolFunctions.zoomFactor = 1.1;


