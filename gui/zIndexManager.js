class ZIndexManager {
    constructor() {
        if (ZIndexManager.instance) {
            return ZIndexManager.instance;
        }
        ZIndexManager.instance = this;

        this.baseIndex = 100;  // 基準となるz-index値
        this.increment = 10;   // 各レイヤー間の増分
        this.domWindows = [];     // 管理するウィンドウの配列
    }

    static getInstance() {
        if (!ZIndexManager.instance) {
            ZIndexManager.instance = new ZIndexManager();
        }
        return ZIndexManager.instance;
    }

    // ウィンドウを最前面に移動
    bringToFront(domWindow) {
        const index = this.domWindows.indexOf(domWindow);
        if (index !== -1) {
            this.domWindows.splice(index, 1);
        }
        this.domWindows.push(domWindow);
        this.updateZIndices();
    }

    // 全てのウィンドウのz-indexを更新
    updateZIndices() {
        if (this.domWindows.length * this.increment + this.baseIndex > Number.MAX_SAFE_INTEGER) {
            this.rebaseIndices();
        }
        
        this.domWindows.forEach((window, index) => {

            //console.log('Updating zIndex for window:', window);

            window.style.zIndex = this.baseIndex + index * this.increment;
        });
    }

    // z-indexの基準値をリセット
    rebaseIndices() {
        this.baseIndex = 100;
        this.updateZIndices();
    }

    // 新しいウィンドウを追加
    addWindow(domWindow) {

        //console.log('Adding window:', domWindow);

        this.domWindows.push(domWindow);
        this.updateZIndices();
    }

    // ウィンドウを削除
    removeWindow(domWindow) {
        const index = this.domWindows.indexOf(domWindow);
        if (index !== -1) {
            this.domWindows.splice(index, 1);
            this.updateZIndices();
        }
    }
}