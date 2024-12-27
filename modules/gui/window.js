// window.js

import { WindowManager } from './windowManager.js';


export class Window {

    static indexCount = 0;

    constructor(x, y, width, height, name, id) {
        
        //現状windowにbarとinnerWindowを格納し、
        //innerWindowがスクロールを担当する
        //おそらくその兼ね合いでinnerWindowがbarのheight分押しやられる
        //そうするとwidthのスクロールバーがちょうど見えなくなる。
        //windowのheightはbarHeight+innerWindowのheightであるが
        //windowのbottomを求めるならpaddingBottomをたさなければならない。
        //逐一getBoundingClientRectすれば良い可能性もある。

        //気をつけるべきは
        //this.height(barHeight+this._height)
        //this.bottom
        //windowのstyle(padding)
        //fold, unfold
        //dock

        this.barHeight = 30;
        
        //this.paddingBottom = 30;
        this.paddingBottom = 0;

        //this.id = id;
        this.indexId = `window${Window.indexCount}`;  
        Window.indexCount++;

        this.name = name;

        this.id = id || name + `_window_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        this._x = x;
        this._y = y - this.barHeight;
        this._width = width;
        this._height = height;

        this.element = null;
        this.isFolded = false;
        
        this.topDock = null;
        this.rightDock = null;
        this.bottomDock = null;
        this.leftDock = null;

        //Window
        this.backgroundColor = '#ffffff';
        //this.border = '1px solid #999';
        
        this.borderWidth = '1px';
        this.borderStyle = 'solid';
        this.borderColor = '#999';        

        //Bar
        this.barBackgroundColor = '#ddd';

        //StatusBar
        this.statusBarHeight = 30;
        this.statusBarBackgroundColor = '#ddd';

        //thisクラス専用エレメント。なんならこっちが本体。
        this.createWindowElement();
        this.applyStyles();


        this.windowManager = WindowManager.getInstance();
    }

    get bar(){
        return this.element.querySelector('.window-bar');
    }

    //#region get/set
    get width(){
        return this._width;
    }
    set width(value) {
        this._width = value;
        //this.element.style.width = `${this._width}px`;
        this.element.style.width = `${this.width}px`;
        this.updateDockedWindows();
    }    
    get height(){
        return (this.isFolded ? this.barHeight : this._height+this.barHeight);
    }

    set height(value) {
        this._height = value-this.barHeight;
        this.element.style.height = `${this.height}px`;
        // if (!this.isFolded) {
        //     this.element.style.height = `${this.height}px`;
        // }
        this.updateDockedWindows();
    }    

    get left() { return this._x; }
    set left(value) {
        this._x = value;
        this.element.style.left = `${this._x}px`;
        this.updateDockedWindows();
    }

    get top() { return this._y; }
    set top(value) {
        this._y = value;
        this.element.style.top = `${this._y}px`;
        this.updateDockedWindows();
    }

    get right() { return this._x + this.width; }
    get bottom() { 
        //return this._y + (this.isFolded ? this.barHeight : this.height + this.paddingBottom); 
        return this._y + (this.isFolded ? this.barHeight : this.height);

        // return this._y + this.height; 
        //return this._y + (this.isFolded ? this.barHeight : this.height); 
    }


    //#endregion get/set

    createWindowElement() {
        this.element = document.createElement('div');
        this.element.className = 'window';
    
        //#region bar

        const bar = document.createElement('div');
        bar.className = 'window-bar';
    
        // タイトルを追加
        const titleSpan = document.createElement('span');
        //これしないとバーのドラッグイベント邪魔する
        titleSpan.style.pointerEvents = 'none';
        titleSpan.textContent = `Window ${this.id}`;
        bar.appendChild(titleSpan);
    
        // ボタンのコンテナ
        const buttonContainer = document.createElement('span');
        
        // 折りたたみボタン
        const foldButton = document.createElement('button');
        foldButton.textContent = '▼';
        foldButton.addEventListener('click', () => {
            this.toggleFold();
        });
    
        // 閉じるボタン
        const closeButton = document.createElement('button');
        closeButton.textContent = '✖';
        closeButton.addEventListener('click', () => {
            this.windowManager.removeWindow(this.id);
        });
    
        buttonContainer.appendChild(foldButton);
        buttonContainer.appendChild(closeButton);
        bar.appendChild(buttonContainer);
    
        // バーをウィンドウに追加
        this.element.appendChild(bar);

        //#endregion bar
    
        const innerWindow = document.createElement('div');
        innerWindow.className = 'inner-window';
        this.element.appendChild(innerWindow);
    
        const windowContent = document.createElement('div');
        windowContent.className = 'window-content';
        innerWindow.appendChild(windowContent);
    
        const rightResize = document.createElement('div');
        rightResize.className = 'resize-bar right-resize';
        this.element.appendChild(rightResize);
    
        const bottomResize = document.createElement('div');
        bottomResize.className = 'resize-bar bottom-resize';
        this.element.appendChild(bottomResize);


        // --- ステータスバー追加 ---
        const statusBar = document.createElement('div');
        statusBar.className = 'window-status-bar';
        statusBar.textContent = 'ステータスバー';
        this.element.appendChild(statusBar);

    }    

    //Window CSS
    applyStyles() {
        const styles = {
            window: {
                display: 'flex',
                flexDirection: 'column',
                position: 'absolute',
                // backgroundColor: '#f0f0f0',
                // backgroundColor: '#ffffff',

                backgroundColor: `${this.backgroundColor}`,
                borderWidth: `${this.borderWidth}`,
                borderStyle: `${this.borderStyle}`,
                borderColor: `${this.borderColor}`,
                
                //border: '1px solid #999',
                //boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',
                // overflow: 'scroll',
                //overflow: 'hidden',
                left: `${this._x}px`,
                top: `${this._y}px`,
                width: `${this.width}px`,
                height: `${this.height}px`,

                //パディングがあればスクロールバーは出現する
                //paddingBottom: `${this.paddingBottom}px`,
            },

            windowBar: {
                // width: '100%',

                height: `${this.barHeight}px`,               
                //backgroundColor: '#ddd',
                backgroundColor: `${this.barBackgroundColor}`,
                cursor: 'move',
                userSelect: 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            },

            //スクロール担当
            innerWindow: {
                width:'100%',
                height:'100%',
                minWidth: '100px',
                minHeight: '100px',          
                overflowX: 'scroll',
                overflowY: 'scroll',
            },            
            //flex担当
            windowContent: {
                display: 'flex',
                flexDirection: 'column',
            },
            resizeBar: {
                position: 'absolute',
                backgroundColor: '#ccc'
            },
            rightResize: {
                top: '0',
                right: '0',
                width: '5px',
                height: '100%',
                cursor: 'e-resize'
            },
            bottomResize: {
                bottom: '0',
                left: '0',
                width: '100%',
                height: '5px',
                cursor: 's-resize'
            },

            // --- ここでステータスバーのスタイルを定義 ---
            windowStatusBar: {
                // position や配置を固定にしたいなら absolute にして bottom:0 などをつける
                // ここでは単純に最下部に表示する用の例として書きます

                height: `${this.statusBarHeight}px`,  
                backgroundColor: `${this.statusBarBackgroundColor}`,
                borderTop: '1px solid #ccc',
                padding: '2px 8px',
                fontSize: '12px',

                // 下部に固定したい場合（window の中で）
                // position: 'absolute',
                // bottom: '0',
                // left: '0',
                // right: '0',
            },            
        };

        Object.assign(this.element.style, styles.window);
        Object.assign(this.element.querySelector('.window-bar').style, styles.windowBar);
        Object.assign(this.element.querySelector('.window-content').style, styles.windowContent);
        Object.assign(this.element.querySelector('.window-status-bar').style, styles.windowStatusBar);

        const innerWindow = this.element.querySelector('.inner-window');
        Object.assign(innerWindow.style, styles.innerWindow);

        const rightResizeBar = this.element.querySelector('.right-resize');
        Object.assign(rightResizeBar.style, styles.resizeBar, styles.rightResize);

        const bottomResizeBar = this.element.querySelector('.bottom-resize');
        Object.assign(bottomResizeBar.style, styles.resizeBar, styles.bottomResize);
    }

    setTitle(title) {
        const titleSpan = this.element.querySelector('.window-bar span');
        titleSpan.textContent = title;
    }

    setContent(element) {
        const windowContent = this.element.querySelector('.window-content');
        windowContent.appendChild(element);
    }

    //#region fold

    // toggleFold() {
    //     this.isFolded = !this.isFolded;
    //     const content = this.element.querySelector('.window-content');
    //     const foldButton = this.element.querySelector('.window-bar button');
    //     if (this.isFolded) {
    //         content.style.display = 'none';
    //         this.element.style.height = `${this.barHeight}px`;
    //         foldButton.textContent = '▲';
    //     } else {
    //         content.style.display = 'block';
    //         this.element.style.height = `${this._height}px`;
    //         foldButton.textContent = '▼';
    //     }
    //     this.updateDockedWindows();
    // }


    fold() {
        if (!this.isFolded) {
            this.isFolded = true;

            //これないとスクロールバーがでない
            //this.element.style.paddingBottom = '0px';

            const innerWindow = this.element.querySelector('.inner-window');
            innerWindow.style.display = 'none';            
            // const windowContent = this.element.querySelector('.window-content');
            // windowContent.style.display = 'none';

            this.element.style.height = `${this.barHeight}px`;
            const foldButton = this.element.querySelector('.window-bar button');
            foldButton.textContent = '▲';
            this.updateDockedWindows();
        }
    }

    unfold() {
        if (this.isFolded) {
            this.isFolded = false;

            //これないとスクロールバーがでない
            //this.element.style.paddingBottom = `${this.paddingBottom}px`;

            const innerWindow = this.element.querySelector('.inner-window');
            innerWindow.style.display = 'block';
            // const windowContent = this.element.querySelector('.window-content');
            // windowContent.style.display = 'block';

            this.element.style.height = `${this.height}px`;
            const foldButton = this.element.querySelector('.window-bar button');
            foldButton.textContent = '▼';
            this.updateDockedWindows();
        }
    }

    toggleFold() {
        if (this.isFolded) {
            this.unfold();
        } else {
            this.fold();
        }
    }

    //#endregion fold

    //#region dock

    updateDockedWindows() {
        if (this.rightDock) {
            this.rightDock.left = this.right;
            this.rightDock.top = this.top;
        }
        if (this.bottomDock) {
            this.bottomDock.left = this.left;
            this.bottomDock.top = this.bottom;
        }
    }

    updateDOM(){

        

        // const newStatus = {
        //     // height: `${this.statusBarHeight}px`,  
        //     // backgroundColor: `${this.statusBarBackgroundColor}`,
        //     // borderTop: '1px solid #ccc',
        //     // padding: '2px 8px',
        //     // fontSize: '12px',
        //     textContent:'ステータスバー',
        // };
            
        // Object.assign(this.element.querySelector('.window-status-bar').style, styles.windowStatusBar);


        const win = this.element;
        const statusBar = win.querySelector('.window-status-bar');
        
        console.log(win);

        if(!win){return;}
        statusBar.textContent = `this.element.style.zIndex: ${win.style.zIndex}`;

    }

    //#endregion dock

    remove() {
        if (this.topDock) this.topDock.bottomDock = null;
        if (this.rightDock) this.rightDock.leftDock = null;
        if (this.bottomDock) this.bottomDock.topDock = null;
        if (this.leftDock) this.leftDock.rightDock = null;
        this.element.remove();
    }

}