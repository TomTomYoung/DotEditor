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

        this.container.addEventListener('mousedown', this.onMouseDown.bind(this));
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
        document.addEventListener('mouseup', this.onMouseUp.bind(this));
    }

    static getInstance() {
        if (!WindowManager.instance) {
            WindowManager.instance = new WindowManager();
        }
        return WindowManager.instance;
    }

    createWindow(x, y, width, height, id) {
        const win = new Window(x, y, width, height, id);
        this.windows.push(win);
        this.container.appendChild(win.element);
        return win;
    }


    //#region Style

    updateWindowsStyle(property, value) {
        this.windows.forEach(window => {
            //window自体のプロパティをセット
            window[property] = value;
            //styleに即適用
            window.element.style[property] = value;
        });
    }

    updateWindowsBarStyle(property, value) {
        this.windows.forEach(window => {

            //window自体のプロパティをセット
            window[property] = value;
            //styleに即適用
            //window.bar.style[property] = value;

            // barのstyleに即適用
            if (window.bar) {                
                window.bar.style[property] = value;
            } else {
                console.warn(`Bar element not found for window ${window.id}`);
            }            
        });
    }    


    setBarBackgroundColor(value) {
        if (/^#([0-9A-Fa-f]{3}){1,2}$/.test(value)) {
        //if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
            this.updateWindowsBarStyle('backgroundColor', value);
        } else {
            alert('Please enter a valid hex color (#RGB or #RRGGBB)');
            //alert('Please enter a valid hex color');
        }
    }        

    setBackgroundColor(value) {
        if (/^#([0-9A-Fa-f]{3}){1,2}$/.test(value)) {
        //if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
            this.updateWindowsStyle('backgroundColor', value);
        } else {
            alert('Please enter a valid hex color (#RGB or #RRGGBB)');
            //alert('Please enter a valid hex color');
        }
    }

    setBorderWidth(value) {
        if (/^\d+px$/.test(value)) {
            this.updateWindowsStyle('borderWidth', value);
        } else {
            alert('Please enter a valid border width (e.g., 1px)');
        }
    }

    setBorderStyle(value) {
        const validStyles = ['none', 'solid', 'dashed', 'dotted'];
        if (validStyles.includes(value)) {
            this.updateWindowsStyle('borderStyle', value);
        } else {
            alert('Please enter a valid border style (none, solid, dashed, or dotted)');
        }
    }

    setBorderColor(value) {
        if (/^#([0-9A-Fa-f]{3}){1,2}$/.test(value)) {
        //if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
            this.updateWindowsStyle('borderColor', value);
        } else {
            alert('Please enter a valid hex color (#RGB or #RRGGBB)');
            //alert('Please enter a valid hex color');
        }
    }




    //#endregion Style

    //#region ハンドラ

    onMouseDown(e) {                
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

            window.element.style.backgroundColor = window.backgroundColor;
            window.element.style.borderWidth = window.borderWidth;
            window.element.style.borderStyle = window.borderStyle;
            window.element.style.borderColor = window.borderColor;
        });
    }


    //#region Align

    //#region window id による整列

    //windowManager.arrangeWindowsHorizontally(['window1', 'window2', 'window3']);
    arrangeWindowsHorizontally(windowIds, originX = undefined, originY = undefined, width, gap) {        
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
                    if (gap !== undefined) {
                        currentX += gap;
                    } else {
                        //currentX += 10;  // Add a 10px gap between windows
                    }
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

    //#endregion window id による整列

    //#region window-contentに格納したdomのidによる整列

    arrangeWindowsHorizontallyByContentId(contentIds, originX = undefined, originY = undefined, width, gap) {
        let currentX = originX !== undefined ? originX : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.left || 0;
        const currentY = originY !== undefined ? originY : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.top || 0;
        
        contentIds.forEach((contentId, index) => {
            const window = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentId);
            if (window) {
                window.left = currentX;
                window.top = currentY;
    
                if (width !== undefined) {
                    window.width = width;
                }
           
                currentX += window.width;
                if (index < contentIds.length - 1 && gap !== undefined) {
                    currentX += gap;
                }
            }
        });
    }
    
    arrangeWindowsVerticallyByContentId(contentIds, originX = undefined, originY = undefined, width) {
        const currentX = originX !== undefined ? originX : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.left || 0;
        let currentY = originY !== undefined ? originY : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.top || 0;
        
        contentIds.forEach((contentId, index) => {
            const window = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentId);
            if (window) {
                window.left = currentX;
                window.top = currentY;
    
                if (width !== undefined) {
                    window.width = width;
                }
    
                currentY += window.height;
                if (index < contentIds.length - 1) {
                    currentY += 10;  // Add a 10px gap between windows
                }
            }
        });
    }
    
    arrangeWindowsVerticallyFoldedByContentId(contentIds, originX = undefined, originY = undefined, width) {
        const currentX = originX !== undefined ? originX : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.left || 0;
        let currentY = originY !== undefined ? originY : this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[0])?.top || 0;
        
        contentIds.forEach((contentId, index) => {
            const window = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentId);
            if (window) {
                window.left = currentX;
                window.top = currentY;
                
                window.width = width;
                window.fold();
    
                currentY += window.barHeight;
                if (index < contentIds.length - 1) {
                    currentY += 5;  // Add a smaller gap (5px) between folded windows
                }
            }
        });
    }
    
    dockWindowsHorizontallyByContentId(contentIds) {
        for (let i = 0; i < contentIds.length - 1; i++) {
            const leftWindow = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[i]);
            const rightWindow = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[i + 1]);
            
            if (leftWindow && rightWindow) {
                rightWindow.left = leftWindow.right;
                rightWindow.top = leftWindow.top;
                
                leftWindow.rightDock = rightWindow;
                rightWindow.leftDock = leftWindow;
            }
        }
    }
    
    dockWindowsVerticallyByContentId(contentIds) {
        for (let i = 0; i < contentIds.length - 1; i++) {
            const topWindow = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[i]);
            const bottomWindow = this.windows.find(w => w.element.querySelector('.window-content').firstElementChild?.id === contentIds[i + 1]);
            
            if (topWindow && bottomWindow) {
                bottomWindow.top = topWindow.bottom;
                bottomWindow.left = topWindow.left;
                
                topWindow.bottomDock = bottomWindow;
                bottomWindow.topDock = topWindow;
            }
        }
    }    

    //#endregion window-contentに格納したdomのidによる整列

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