// GUIManager: 全体のGUI管理を担当するシングルトン
class GUIManager {
    constructor() {
        if (GUIManager.instance) {
            return GUIManager.instance;
        }
        GUIManager.instance = this;
        this.windowManager = WindowManager.getInstance();
        this.initializeGUI();
    }

    static getInstance() {
        if (!GUIManager.instance) {
            GUIManager.instance = new GUIManager();
        }
        return GUIManager.instance;
    }

    initializeGUI() {

        //createWindowForElement(elementId, title)

        this.createWindowForElement('guiControls', 'GUI Controls');

        this.createWindowForElement('inputControls', 'Input Controls');
        this.createWindowForElement('outputControls', 'Output Controls');
        this.createWindowForElement('gridContainer', 'Grid');
        this.createWindowForElement('paletteContainer', 'Palette');
        
        this.createWindowForElement('viewControls', 'View Controls');
        this.createWindowForElement('layerControls', 'Layer Controls');        
        this.createWindowForElement('gridControls', 'Grid Controls');

        this.createWindowForElement('paletteControls', 'Palette Controls');
        this.createWindowForElement('toolControls', 'Tool Controls');
        this.createWindowForElement('processingControls', 'Processing Controls');
        this.createWindowForElement('transformControls', 'Transform Controls');

        this.defaultAlign();
    }

    defaultAlign(){
        this.windowManager.arrangeWindowsVerticallyFolded(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
             'paletteControls','toolControls','processingControls','transformControls'  ],
            0,0,250);
        this.windowManager.arrangeWindowsHorizontally(
            ['guiControls', 'gridContainer', 'paletteContainer']);

        this.windowManager.dockWindowsVertically(
            ['guiControls', 'inputControls','outputControls','viewControls','layerControls','gridControls',
                'paletteControls','toolControls','processingControls','transformControls'  ])
        // this.windowManager.dockWindowsHorizontally(
        //     ['inputControls', 'gridContainer', 'paletteContainer']);
    }

    createWindowForElement(elementId, title) {
        const element = document.getElementById(elementId);        
        if (element) {
            const rect = element.getBoundingClientRect();
            const window = this.windowManager.createWindow(
                elementId,
                rect.left,
                rect.top,
                rect.width,
                rect.height
            );
            window.setTitle(title);
            window.setContent(element);
        }
    }
}

// WindowManager: ウィンドウの管理を担当するシングルトン
class WindowManager {
    constructor() {
        if (WindowManager.instance) {
            return WindowManager.instance;
        }
        WindowManager.instance = this;
        this.container = document.getElementById('mainContainer');
        this.windows = [];
        this.activeWindow = null;
        this.isDragging = false;
        this.isResizing = false;
        this.resizeDirection = '';
        this.offsetX = 0;
        this.offsetY = 0;
        this.dockingThreshold = 20;

        this.resizeBarVisibility = true;
        this.resizeEnabled = true;

        // this.container.addEventListener('mousedown', (e)=>this.onMouseDown(e).bind(this));
        // document.addEventListener('mousemove', (e)=>this.onMouseMove(e).bind(this));
        // document.addEventListener('mouseup', (e)=>this.onMouseUp(e).bind(this));

        this.container.addEventListener('mousedown', this.onMouseDown.bind(this));
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
        document.addEventListener('mouseup', this.onMouseUp.bind(this));

        // this.container.addEventListener('mousedown', this.onMouseDown.bind(this));
        // document.addEventListener('mousemove', this.onMouseMove.bind(this), { passive: false });
        // document.addEventListener('mouseup', this.onMouseUp.bind(this));
        // this.container.addEventListener('selectstart', this.onSelectStart.bind(this));
        // this.container.addEventListener('selectionchange', this.onSelectionChange.bind(this));
        // this.container.addEventListener('dragstart', this.onDragstart.bind(this));
        // this.container.addEventListener('drag', this.onDrag.bind(this));
    }

    static getInstance() {
        if (!WindowManager.instance) {
            WindowManager.instance = new WindowManager();
        }
        return WindowManager.instance;
    }

    createWindow(id, x, y, width, height) {
        const win = new Window(id, x, y, width, height);
        this.windows.push(win);
        this.container.appendChild(win.element);
        return win;
    }



    //#region ハンドラ

    // onSelectStart(e) {
    //     //e.preventDefault();
    //     // if (!e || !e.target) {
    //     //     console.error('WindowManager.onSelectStart : イベントオブジェクトまたはターゲットが無効です');
    //     //     return;
    //     // }             

    //     console.log("onSelectStart");
    //     return false;
    // }

    // onSelectionChange(e){
    //     console.log("onSelectionchange");
    //     e.preventDefault();
    // }

    // onDragstart(e){
    //     console.log("onDragstart");
    //     //e.preventDefault();
    // }

    // onDrag(e){
    //     console.log("onDrag");
    //     //e.preventDefault();
    // }

    onMouseDown(e) {        
        //e.preventDefault();
        if (!e || !e.target) {
            console.error('WindowManager.onMouseDown : イベントオブジェクトまたはターゲットが無効です');
            return;
        }        
        const windowElement = e.target.closest('.window');
        if (!windowElement) return;

        const win = this.windows.find(w => w.element === windowElement);
        if (!win) return;

        this.activeWindow = win;
        this.bringToFront(win);

        if (e.target.classList.contains('window-bar')) {
            this.isDragging = true;
            this.offsetX = e.clientX - win.left;
            this.offsetY = e.clientY - win.top;
        } else if (e.target.classList.contains('resize-bar')) {       
            this.isResizing = true;
            this.resizeDirection = e.target.classList.contains('right-resize') ? 'right' : 'bottom';
            this.offsetX = e.clientX;
            this.offsetY = e.clientY;
        }  else {
           // ウィンドウ内部でのクリックの場合、何もしない
           return;
        }
    }

    onMouseMove(e) {
        // console.log("onMouseMove");
        // e.preventDefault();
        if (!e || !e.target) {
            console.error('WindowManager.onMouseMove : イベントオブジェクトまたはターゲットが無効です');
            return;
        }              
        if (this.isDragging) {
            this.dragWindow(e);
        } else if (this.isResizing) {
            this.resizeWindow(e);
        } else {            
            //ウィンドウ内部でのクリックの場合、何もしない
            return;
        }
    }

    onMouseUp(e) {        
        this.isDragging = false;
        this.isResizing = false;
        this.activeWindow = null;
    }

    //#endregion ハンドラ

    //#region Dragger

    dragWindow(e) {
        const win = this.activeWindow;
        const newX = e.clientX - this.offsetX;
        const newY = e.clientY - this.offsetY;

        win.left = newX;
        win.top = newY;

        this.checkDocking(win);
    }

    //#endregion Dragger

    //#region Resize

    setResizeBarVisibility(visible) {
        this.resizeBarVisibility = visible;
        this.updateWindowState();
    }

    setResizeEnabled(enabled) {
        this.resizeEnabled = enabled;
        this.updateWindowState();        
    }


    resizeWindow(e) {
        const win = this.activeWindow;
        if (this.resizeDirection === 'right') {
            const newWidth = e.clientX - win.left;
            win.width = Math.max(100, newWidth);
        } else if (this.resizeDirection === 'bottom') {
            const newHeight = e.clientY - win.top;
            win.height = Math.max(100, newHeight);
        }
    }

    //#endregion Resize


    checkDocking(win) {
        if (win.leftDock) win.leftDock.rightDock = null;
        if (win.topDock) win.topDock.bottomDock = null;
        win.leftDock = null;
        win.topDock = null;
    
        for (let i = 0; i < this.windows.length; i++) {
            const other = this.windows[i];
            if (other === win) continue;
    
            if (other.right + this.dockingThreshold > win.left && win.left > other.right &&
                other.top < win.top && win.top < other.bottom) {
                win.leftDock = other;
                other.rightDock = win;
                win.left = other.right;
            } else if (other.bottom + this.dockingThreshold > win.top && win.top > other.bottom &&
                other.left < win.left && win.left < other.right) {
                win.topDock = other;
                other.bottomDock = win;
                win.top = other.bottom;
            }
        }
    }

    bringToFront(win) {
        const maxZ = Math.max(...this.windows.map(w => parseInt(w.element.style.zIndex) || 0));
        win.element.style.zIndex = maxZ + 1;
    }

    removeWindow(id) {
        const index = this.windows.findIndex(w => w.id === id);
        if (index !== -1) {
            const win = this.windows[index];
            win.remove();
            this.windows.splice(index, 1);
        }
    }

    toggleFold(id) {
        const win = this.windows.find(w => w.id === id);
        if (win) {
            win.toggleFold();
        }
    }

    // New method to get window dimensions
    getWindowDimensions(windowId) {
        const window = this.windows.find(w => w.id === windowId);
        if (window) {
            return {
                width: window.width,
                height: window.height
            };
        }
        return null;
    }



    updateWindowState() {
        this.windows.forEach(window => {
            const rightResizeBar = window.element.querySelector('.right-resize');
            const bottomResizeBar = window.element.querySelector('.bottom-resize');

            // if (rightResizeBar) rightResizeBar.style.display = this.resizeBarVisibility ? 'block' : 'none';
            // if (bottomResizeBar) bottomResizeBar.style.display = this.resizeBarVisibility ? 'block' : 'none';


            //Enable優先
            //!Enableならnoneであり、非表示かつResize不可
            //Enableかつ!Visibleなら非表示かつResize可能
            if (rightResizeBar) {
                if(this.resizeEnabled){
                    rightResizeBar.style.display='block';
                    rightResizeBar.style.opacity = this.resizeBarVisibility ? '1' : '0';
                }else{
                    rightResizeBar.style.display='none';
                }                
            }
            if (bottomResizeBar) {
                if(this.resizeEnabled){
                    bottomResizeBar.style.display='block';
                    bottomResizeBar.style.opacity = this.resizeBarVisibility ? '1' : '0';
                }else{
                    bottomResizeBar.style.display='none';
                }                            
            }            
        });
    }


    //#region Align

    //windowManager.arrangeWindowsHorizontally(['window1', 'window2', 'window3']);
    // New method to arrange windows horizontally
    // arrangeWindowsHorizontally(windowIds) {
    //     let currentX = 0;
    //     windowIds.forEach((id, index) => {
    //         const window = this.windows.find(w => w.id === id);
    //         if (window) {
    //             window.left = currentX;
    //             window.top = 0;  // Align all windows to the top
    //             currentX += window.width;
    //             if (index < windowIds.length - 1) {
    //                 currentX += 10;  // Add a 10px gap between windows
    //             }
    //         }
    //     });
    // }

    // // New method to arrange windows vertically
    // arrangeWindowsVertically(windowIds) {
    //     let currentY = 0;
    //     windowIds.forEach((id, index) => {
    //         const window = this.windows.find(w => w.id === id);
    //         if (window) {
    //             window.left = 0;  // Align all windows to the left
    //             window.top = currentY;
    //             currentY += window.height;
    //             if (index < windowIds.length - 1) {
    //                 currentY += 10;  // Add a 10px gap between windows
    //             }
    //         }
    //     });
    // }

    // arrangeWindowsHorizontally(windowIds, width) {
    //     let currentX = 0;
    //     windowIds.forEach((id, index) => {
    //         const window = this.windows.find(w => w.id === id);
    //         if (window) {
    //             window.left = currentX;
    //             window.top = 0;  // Align all windows to the top

    //             // Resize the window if a width is provided
    //             if (width !== undefined) {
    //                 window.width = width;
    //             }

    //             currentX += window.width;
    //             if (index < windowIds.length - 1) {
    //                 currentX += 10;  // Add a 10px gap between windows
    //             }
    //         }
    //     });
    // }

    // arrangeWindowsVertically(windowIds, height) {
    //     let currentY = 0;
    //     windowIds.forEach((id, index) => {
    //         const window = this.windows.find(w => w.id === id);
    //         if (window) {
    //             window.left = 0;  // Align all windows to the left
    //             window.top = currentY;

    //             // Resize the window if a height is provided
    //             if (height !== undefined) {
    //                 window.height = height;
    //             }

    //             currentY += window.height;
    //             if (index < windowIds.length - 1) {
    //                 currentY += 10;  // Add a 10px gap between windows
    //             }
    //         }
    //     });
    // }

    // //畳んで並べる
    // arrangeWindowsVerticallyFolded(windowIds) {
    //     let currentY = 0;
    //     windowIds.forEach((id, index) => {
    //         const window = this.windows.find(w => w.id === id);
    //         if (window) {
    //             window.left = 0;  // Align all windows to the left
    //             window.top = currentY;
                
    //             // Fold the window if it's not the first one
    //             if (index > 0) {
    //                 window.fold();
    //             } else {
    //                 window.unfold();  // Ensure the first window is unfolded
    //             }

    //             currentY += window.isFolded ? window.barHeight : window.height;
    //             if (index < windowIds.length - 1) {
    //                 currentY += 5;  // Add a smaller gap (5px) between folded windows
    //             }
    //         }
    //     });
    // }

    //windowManager.arrangeWindowsHorizontally(['window1', 'window2', 'window3']);
    arrangeWindowsHorizontally(windowIds, originX = undefined, originY = undefined, width) {
        let currentX = originX !== undefined ? originX : this.windows.find(w => w.id === windowIds[0])?.left || 0;
        const currentY = originY !== undefined ? originY : this.windows.find(w => w.id === windowIds[0])?.top || 0;
        
        windowIds.forEach((id, index) => {
            const window = this.windows.find(w => w.id === id);
            if (window) {
                window.left = currentX;
                window.top = currentY;

                if (width !== undefined) {
                    window.width = width;
                }

                currentX += window.width;
                if (index < windowIds.length - 1) {
                    currentX += 10;  // Add a 10px gap between windows
                }
            }
        });
    }

    arrangeWindowsVertically(windowIds, originX = undefined, originY = undefined, width) {
        const currentX = originX !== undefined ? originX : this.windows.find(w => w.id === windowIds[0])?.left || 0;
        let currentY = originY !== undefined ? originY : this.windows.find(w => w.id === windowIds[0])?.top || 0;
        windowIds.forEach((id, index) => {
            const window = this.windows.find(w => w.id === id);
            if (window) {
                window.left = currentX;
                window.top = currentY;

                if (width !== undefined) {
                    window.width = width;
                }

                currentY += window.height;
                if (index < windowIds.length - 1) {
                    currentY += 10;  // Add a 10px gap between windows
                }
            }
        });
    }
    //畳んで並べる
    arrangeWindowsVerticallyFolded(windowIds, originX = undefined, originY = undefined, width) {
        const currentX = originX !== undefined ? originX : this.windows.find(w => w.id === windowIds[0])?.left || 0;
        let currentY = originY !== undefined ? originY : this.windows.find(w => w.id === windowIds[0])?.top || 0;
        windowIds.forEach((id, index) => {
            const window = this.windows.find(w => w.id === id);
            if (window) {
                window.left = currentX;
                window.top = currentY;
                
                window.width = width;
                window.fold();

                currentY += window.barHeight
                if (index < windowIds.length - 1) {
                    currentY += 5;  // Add a smaller gap (5px) between folded windows
                }
            }
        });
    }

    dockWindowsHorizontally(windowIds) {
        for (let i = 0; i < windowIds.length - 1; i++) {
          const leftWindow = this.windows.find(w => w.id === windowIds[i]);
          const rightWindow = this.windows.find(w => w.id === windowIds[i + 1]);
          
          if (leftWindow && rightWindow) {
            rightWindow.left = leftWindow.right;
            rightWindow.top = leftWindow.top;
            
            leftWindow.rightDock = rightWindow;
            rightWindow.leftDock = leftWindow;
          }
        }
      }
    
    dockWindowsVertically(windowIds) {
    for (let i = 0; i < windowIds.length - 1; i++) {
        const topWindow = this.windows.find(w => w.id === windowIds[i]);
        const bottomWindow = this.windows.find(w => w.id === windowIds[i + 1]);
        
        if (topWindow && bottomWindow) {
        bottomWindow.top = topWindow.bottom;
        bottomWindow.left = topWindow.left;
        
        topWindow.bottomDock = bottomWindow;
        bottomWindow.topDock = topWindow;
        }
    }
    }

    //#endregion Align

    //#region measure

    getMaxWidthWindowId(windowIds) {
        let maxWidth = -Infinity;
        let maxWidthWindowId = null;

        windowIds.forEach(id => {
            const window = this.windows.find(w => w.id === id);
            if (window && window.width > maxWidth) {
                maxWidth = window.width;
                maxWidthWindowId = window.id;
            }
        });

        return maxWidthWindowId;
    }

    getMaxHeightWindowId(windowIds) {
        let maxHeight = -Infinity;
        let maxHeightWindowId = null;

        windowIds.forEach(id => {
            const window = this.windows.find(w => w.id === id);
            if (window && window.height > maxHeight) {
                maxHeight = window.height;
                maxHeightWindowId = window.id;
            }
        });

        return maxHeightWindowId;
    }    

    getMinWidthWindowId(windowIds) {
        let minWidth = Infinity;
        let minWidthWindowId = null;

        windowIds.forEach(id => {
            const window = this.windows.find(w => w.id === id);
            if (window && window.width < minWidth) {
                minWidth = window.width;
                minWidthWindowId = window.id;
            }
        });

        return minWidthWindowId;
    }

    getMinHeightWindowId(windowIds) {
        let minHeight = Infinity;
        let minHeightWindowId = null;

        windowIds.forEach(id => {
            const window = this.windows.find(w => w.id === id);
            if (window && window.height < minHeight) {
                minHeight = window.height;
                minHeightWindowId = window.id;
            }
        });

        return minHeightWindowId;
    }    

    //#endregion measure

}

class Window {
    constructor(id, x, y, width, height) {
        this.id = id;
        this._x = x;
        this._y = y;
        this._width = width;
        this._height = height;
        this.element = null;
        this.isFolded = false;
        this.barHeight = 30;
        this.topDock = null;
        this.rightDock = null;
        this.bottomDock = null;
        this.leftDock = null;
        this.createWindowElement();
        this.applyStyles();

        this.windowManager = WindowManager.getInstance();
    }

    createWindowElement() {
        this.element = document.createElement('div');
        this.element.className = 'window';

        const bar = document.createElement('div');
        bar.className = 'window-bar';
        bar.innerHTML = `<span>Window ${this.id}</span><span><button onclick="windowManager.toggleFold('${this.id}')">▼</button><button onclick="windowManager.removeWindow('${this.id}')">✖</button></span>`;
        this.element.appendChild(bar);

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
    }

    applyStyles() {
        const styles = {
            window: {
                position: 'absolute',
                backgroundColor: '#f0f0f0',
                border: '1px solid #999',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',
                // overflow: 'scroll',
                overflow: 'hidden',
                left: `${this._x}px`,
                top: `${this._y}px`,
                width: `${this._width}px`,
                height: `${this._height}px`,

                //パディングがあればスクロールバーは出現する
                paddingBottom: '20px'
            },

            windowBar: {
                // width: '100%',
                backgroundColor: '#ddd',
                cursor: 'move',
                userSelect: 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            },


            //スクロール担当
            innerWindow: {
                // display: 'flex',
                
                width:'100%',
                height:'100%',
                
                // position: 'absolute',
                // backgroundColor: '#f0f0f0',
                // border: '1px solid #999',
                // boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',                

                minWidth: '100px',
                minHeight: '100px',          
                // width: '100px',
                // height: '100px',                  
                // position: 'absolute',
                // backgroundColor: '#f0f0f0',
                // overflow: 'scroll',
                // overflow: 'hidden',
                overflowX: 'scroll',
                overflowY: 'scroll',

                //marginBottom: '50px'
                
            },            
            //flex担当
            windowContent: {
                // flexShrink: '0',
                display: 'flex',
                flexDirection: 'column',


                // minWidth: '100px',
                // minHeight: '100px',          
                // width: '200px',
                // height: '100px',      

                // width: '100%',
                // height: '100%',
                // overflow: 'scroll',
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
            }
        };

        Object.assign(this.element.style, styles.window);
        Object.assign(this.element.querySelector('.window-bar').style, styles.windowBar);
        Object.assign(this.element.querySelector('.window-content').style, styles.windowContent);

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
            this.element.style.paddingBottom = '0px';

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
            this.element.style.paddingBottom = '20px';

            const innerWindow = this.element.querySelector('.inner-window');
            innerWindow.style.display = 'block';
            // const windowContent = this.element.querySelector('.window-content');
            // windowContent.style.display = 'block';

            this.element.style.height = `${this._height}px`;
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

    remove() {
        if (this.topDock) this.topDock.bottomDock = null;
        if (this.rightDock) this.rightDock.leftDock = null;
        if (this.bottomDock) this.bottomDock.topDock = null;
        if (this.leftDock) this.leftDock.rightDock = null;
        this.element.remove();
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

    get right() { return this._x + this._width; }
    get bottom() { return this._y + (this.isFolded ? this.barHeight : this._height); }

    get width() { return this._width; }
    set width(value) {
        this._width = value;
        this.element.style.width = `${this._width}px`;
        this.updateDockedWindows();
    }

    get height() { return this._height; }
    set height(value) {
        this._height = value;
        if (!this.isFolded) {
            this.element.style.height = `${this._height}px`;
        }
        this.updateDockedWindows();
    }
}