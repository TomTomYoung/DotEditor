

class BaseLayer {
    constructor(name) {
        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.name = name;
        this.layerType = '';
        this.visible = true;
        this.opacity = 1;
        this.blendMode = 'normal';
    }

    draw(ctx, grid) { throw new Error("Method 'draw()' must be implemented."); }
    clear() { throw new Error("Method 'clear()' must be implemented."); }
    resize(width, height) { throw new Error("Method 'resize()' must be implemented."); }
}

class GridLayer extends BaseLayer{
    constructor(width, height, rowCount, colCount, name = "") {
        super(name);

        this.id = `layer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

        this.layerType = 'grid';
        this.classIdentifier = 'layer';

        this.cells = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(255, 255, 255, 0)));
        this.name = name;

        this.blendMode = 'normal';
        this.visible = true;
        this.opacity = 1;
        this.locked = false;

        this.isSquareCell = true;
        this._width = width;
        this._height = height;
        this.rowCount = rowCount;
        this.colCount = colCount;
        this._cellWidth = width/colCount;  // 初期値、後で調整可能
        this._cellHeight = height/rowCount; // 初期値、後で調整可能        
    }

    //#region get / set

    get width(){
        return this._width;
    }
    get height(){
        return this._height;
    }

    get lowerEdge() {
        const cw = this.width / this.colCount;
        const ch = this.height / this.rowCount;
        return Math.min(cw, ch);
    }

    get cellWidth() {
        return this.isSquareCell ? this.lowerEdge : this._cellWidth;
    }

    get cellHeight() {
        return this.isSquareCell ? this.lowerEdge : this._cellHeight;
    }    

    get gridWidth() { return this.cellWidth * this.colCount; }
    get gridHeight() { return this.cellHeight * this.rowCount; }    

    //#endregion get / set

    isValidIndex(row, col) {
        return row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount;
    }

    setColorAtIndex(row, col, color) {
        if (!this.isValidIndex(row, col)) return false;   
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            this.cells[row][col] = color;
        }
    }

    getColorAtIndex(row, col) {
        if (!this.isValidIndex(row, col)) return null;
        if (row >= 0 && row < this.rowCount && col >= 0 && col < this.colCount) {
            return this.cells[row][col];
        }
        return null;
    }


    drawCell(row, col, color) {
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        const cellWidth = this.cellWidth;
        const cellHeight = this.cellHeight;

        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.cells[row][col];                        
                if (color.a > 0) {
                    ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                    ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
                }
            }
        }        
    }
    

    clear() {
        this.cells = this.cells.map(row => row.map(() => new Color(255, 255, 255, 0)));
    }

    rename(newName) {
        this.name = newName;
    }

    copy() {
        const newLayer = new GridLayer(this.width, this.height, this.cells.length, this.cells[0].length, `${this.name} (Copy)`);
        newLayer.cells = JSON.parse(JSON.stringify(this.cells));
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        newLayer.opacity = this.opacity;
        return newLayer;
    }

    resize(newRowCount, newColCount) {
        const newCells = Array(newRowCount).fill().map(() => Array(newColCount).fill(new Color(255, 255, 255, 0)));
        for (let row = 0; row < Math.min(this.rowCount, newRowCount); row++) {
            for (let col = 0; col < Math.min(this.colCount, newColCount); col++) {
                newCells[row][col] = this.cells[row][col];
            }
        }
        this.cells = newCells;
        this.rowCount = newRowCount;
        this.colCount = newColCount;
    }

    toggleVisibility() {
        this.visible = !this.visible;
    }

    setOpacity(opacity) {
        this.opacity = Math.max(0, Math.min(1, opacity));
    }


}



class RasterLayer extends BaseLayer {
    constructor(width, height, name) {
        super(name);
        this.layerType = 'raster';
        this.classIdentifier = 'layer';

        //独自のcanvasを持つ（gridやpaletteはデータのみでcanvasを持たない）
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');        
    }

    draw(ctx, layerBoard) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);

        console.log('raster');
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    resize(width, height) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.putImageData(imageData, 0, 0);
    }
}

class VectorLayer extends BaseLayer {
    constructor(name) {
        super(name);
        this.layerType = 'vector';
        this.classIdentifier = 'layer';
        this.shapes = [];

        //独自のcanvasを持つ
        //描画が重たい場合、やれるときにレンダリングして転写するだけにしておく。
        //データのみもち、Boardで一斉に計算した時の負荷を想定すべき。
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d'); 

        // 初期描画
        this.renderToCanvas();
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        //this.shapes.forEach(shape => shape.draw(ctx));

        // Canvasに描画済みの内容を転写
        ctx.drawImage(this.canvas, 0, 0);
    }

    //this.canvasにthis.shapesを描画
    renderToCanvas() {
        // キャンバスをクリア
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // ベクターシェイプをキャンバスに描画
        this.shapes.forEach(shape => shape.draw(this.ctx));
    }    

    clear() {
        this.shapes = [];
        this.renderToCanvas(); // キャンバスもクリア
    }

    resize(width, height) {
        // Canvasのサイズ変更と再描画
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.putImageData(imageData, 0, 0);
        
        // 必要に応じてベクター形状のスケーリング
        // スケーリング処理を追加する場合はここに記述
        this.renderToCanvas(); // サイズ変更後に再描画
    }

    addShape(shape) {
        this.shapes.push(shape);
        this.renderToCanvas(); // シェイプ追加後に再描画
    }
}

class PaletteLayer extends BaseLayer {
    constructor(width, height, colors = [], name) {
        super(name);
        this.layerType = 'palette';
        this.classIdentifier = 'layer';
        this.width = width;
        this.height = height;
        this.colors = colors;
        this.selectedColor = null;
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        const cellWidth = this.width / Math.ceil(Math.sqrt(this.colors.length));
        const cellHeight = this.height / Math.ceil(Math.sqrt(this.colors.length));

        this.colors.forEach((color, index) => {
            const x = (index % Math.ceil(Math.sqrt(this.colors.length))) * cellWidth;
            const y = Math.floor(index / Math.ceil(Math.sqrt(this.colors.length))) * cellHeight;
            ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
            ctx.fillRect(x, y, cellWidth, cellHeight);
        });
    }

    clear() {
        this.colors = [];
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    addColor(color) {
        this.colors.push(color);
    }

    removeColor(index) {
        this.colors.splice(index, 1);
    }

    selectColor(index) {
        this.selectedColor = this.colors[index];
    }
}



class ThreeDLayer extends BaseLayer {
    constructor(name, width, height) {
        super(name);
        this.layerType = '3d';
        this.classIdentifier = 'layer';

        this.width = width;
        this.height = height;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);

        //レンダラはキャンバス相当のオブジェクト
        this.renderer = new THREE.WebGLRenderer({ alpha: true });
        this.renderer.setSize(width, height);
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        this.renderer.render(this.scene, this.camera);
        ctx.drawImage(this.renderer.domElement, 0, 0);
    }

    clear() {
        while(this.scene.children.length > 0){ 
            this.scene.remove(this.scene.children[0]); 
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    addObject(object) {
        this.scene.add(object);
    }

    removeObject(object) {
        this.scene.remove(object);
    }

    addSampleCube() {
        // キューブのジオメトリを作成
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        
        // マテリアルを作成（ここでは単色の青を使用）
        const material = new THREE.MeshBasicMaterial({ color: 0x0000ff });
        
        // メッシュを作成（ジオメトリとマテリアルを組み合わせる）
        const cube = new THREE.Mesh(geometry, material);
        
        // シーンにキューブを追加
        this.scene.add(cube);
        
        // カメラの位置を設定
        this.camera.position.z = 5;
        
        // アニメーション関数
        const animate = () => {
            requestAnimationFrame(animate);
            
            // キューブを回転
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
            
            // シーンをレンダリング
            this.renderer.render(this.scene, this.camera);
        };
        
        // アニメーションを開始
        animate();
    }
}

class AnimationLayer extends BaseLayer {
    constructor(name, width, height, fps = 24) {
        super(name);
        this.layerType = 'animation';
        this.classIdentifier = 'layer';

        this.width = width;
        this.height = height;
        this.fps = fps;
        this.frames = [];
        this.currentFrame = 0;
        this.isPlaying = false;
        this.lastFrameTime = 0;
    }

    draw(ctx, layerBoar) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        if (this.frames.length > 0) {
            ctx.drawImage(this.frames[this.currentFrame], 0, 0);
        }

        if (this.isPlaying) {
            const currentTime = Date.now();
            if (currentTime - this.lastFrameTime > 1000 / this.fps) {
                this.currentFrame = (this.currentFrame + 1) % this.frames.length;
                this.lastFrameTime = currentTime;
            }
        }
    }

    clear() {
        this.frames = [];
        this.currentFrame = 0;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        // Resize all frames
        this.frames = this.frames.map(frame => {
            const resizedFrame = document.createElement('canvas');
            resizedFrame.width = width;
            resizedFrame.height = height;
            resizedFrame.getContext('2d').drawImage(frame, 0, 0, width, height);
            return resizedFrame;
        });
    }

    addFrame(frame) {
        this.frames.push(frame);
    }

    removeFrame(index) {
        this.frames.splice(index, 1);
    }

    play() {
        this.isPlaying = true;
        this.lastFrameTime = Date.now();
    }

    pause() {
        this.isPlaying = false;
    }

    setFPS(fps) {
        this.fps = fps;
    }
}

class TextLayer extends BaseLayer {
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
        const newLayer = new TextLayer(`${this.name} (Copy)`);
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



class LayerGroup {
    constructor(name = "New Group") {
        this.id = `group_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'group';
        this.classIdentifier = 'layer';
        
        this.name = name;
        this.layers = [];
        this.visible = true;
        this.expanded = true;
        this.locked = false;
    }

    draw(ctx, layerBoard) {
        if (this.visible) {
            this.layers.forEach(layer => layer.draw(ctx, layerBoard));
        }
    }

    clear() {
        this.layers.forEach(layer => layer.clear());
    }    

    rename(newName) {
        this.name = newName;
    }

    copy() {
        const newGroup = new LayerGroup(`${this.name} (Copy)`);
        newGroup.layers = this.layers.map(layer => layer.copy());
        newGroup.visible = this.visible;
        newGroup.expanded = this.expanded;
        return newGroup;
    }

    resize(width, height) {
        this.layers.forEach(layer => layer.resize(width, height));
    }

    toggleVisibility() {
        this.visible = !this.visible;
    }

    setOpacity(opacity) {
        this.opacity = Math.max(0, Math.min(1, opacity));
        this.layers.forEach(layer => layer.setOpacity(opacity));
    }



    addLayer(layer) {
        this.layers.push(layer);
    }

    removeLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            return this.layers.splice(index, 1)[0];
        }
        return null;
    }

    removeLayerById(id) {
        this.layers = this.layers.filter(layer => layer.id !== id);
    }    

    //#region move
    moveLayerUp(index) {
        if (index > 0 && index < this.layers.length) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        }
    }

    moveLayerDown(index) {
        if (index >= 0 && index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        }
    }

    moveLayerUpById(id) {
        const index = this.layers.findIndex(layer => layer.id === id);
        if (index > 0) {
            [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        }
    }

    moveLayerDown(id) {
        const index = this.layers.findIndex(layer => layer.id === id);
        if (index < this.layers.length - 1) {
            [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        }
    }
    //#endregion move
}

//#region レイヤーハンドラ

function handleClearLayers() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layerManager.clearLayers(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleClearCurrentLayer() {
    const layerManager = LayerManager.getInstance();
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layerManager.clearCurrentLayer(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleRemoveLayer(){    
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    currentLayerBoard.removeLayer(currentLayerBoard.currentLayerId);
}

//draw不要操作
//Layer以外のリネームができても良い
//ただし下手な場合分けは機能不全を起こす
function handleRenameCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);
    const newName = prompt('新しいレイヤー名を入力してください:');
    if (newName) {
        layerManager.renameLayer(currentLayerBoard, currentLayerId, newName);
        layerManager.updateLayerList(currentLayerBoard);
    }
}

//ブレンドモードによってはdrawが必要
function handleCopyCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);

    //const currentId = layerManager.currentLayerId;
    const { layer, layerId } = layerManager.copyLayer(currentLayerBoard, currentLayerId);
    if (!layerId) {
        layerManager.updateLayerList(currentLayerBoard);
        currentLayerBoard.draw();
    }

    //やってもやらいでも
    //layerManager.setCurrentLayer(currentLayerBoard, layer)
}

function handleMergeCurrentLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();

    const currentLayer = layerManager.getCurrentLayer(currentLayerBoard);
    const currentLayerId = lcurrentLayer.id;
    const {parent, index} = layerManager.findParent(currentLayerBoard, currentLayerId);
    //const parentId = parentLayer.id;

    // let index = -1;
    // if(parentLayer){
    //     index = parentLayer.layers.indexOf(currentLayer);
    // }
    // else{
    //     //最上位
    //     index = currentGrid.layers.indexOf(currentLayer);
    // }

    if (index > 0) {
        if (layerManager.mergeLayers(currentLayerBoard, layerManager.getPrev(currentLayerBoard, currentLayerId).id, currentLayerId)) {
            layerManager.updateLayerList(currentLayerBoard);
            currentLayerBoard.draw();
        }
    } else {
        alert('最上位のレイヤーは統合できません。');
    }
}

function handleShowOnlySelectedLayer() {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    const currentLayerId = layerManager.getCurrentLayerId(currentLayerBoard);

    currentLayerBoard.layers.forEach((layer, index) => {
        layer.visible = (layerManager.layers[index].id=== currentLayerId);
    });
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleBlendModeSelect(e, layer){
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    layer.blendMode = e.target.value;
    currentLayerBoard.draw();
}

function handleOpacitySlider(e, id){
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.setLayerOpacity(currentLayerBoard, id, parseFloat(e.target.value));
    currentLayerBoard.draw();
}

//GUI構築はupdateLayerListが行う
function handleMoveLayerUp(id) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerUp(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleMoveLayerDown(id) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    layerManager.moveLayerDown(currentLayerBoard, id);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();
}

function handleToggleLayerVisibility(element, layerIndex) {
    const currentLayerBoard = LayerBoardManager.getInstance().getCurrentLayerBoard();
    const layerManager = LayerManager.getInstance();
    element.classList.toggle('closed');
    
    //layerIndexはトグルボタンが対応するレイヤーのインデックス。
    //この値はupdateLayerListしか知らない。
    layerManager.toggleLayerVisibility(currentLayerBoard, layerIndex);
    layerManager.updateLayerList(currentLayerBoard);
    currentLayerBoard.draw();

    //AIへ。
    //currentLayerは選択中のレイヤーであって
    //Visibilityのオンオフは選択に関係ない
    // const currentIndex = layerManager.currentLayerIndex;
    // layerManager.toggleLayerVisibility(currentIndex);
    // layerManager.updateLayerList();
    // grid.draw();

    //AIへ。
    //ターゲットがなんであろうがトグルボタンはオンオフされる
    //それについては反応しなければならないので場合分けすんな
    // const targetObj = getSelectedTarget();
    // if (targetObj && targetObj.type === 'layer') {
    //     //targetObj.target.visible = !targetObj.target.visible;
    //     const currentIndex = layerManager.currentLayerIndex;
    //     layerManager.toggleLayerVisibility(currentIndex);

    //     layerManager.updateLayerList();
    //     grid.draw();
    // }
}

//#endregion

