

import { ToolManager } from './toolManager.js';
import { ToolFunction } from './toolFunctions.js';
import { Color, colorToHex, colorToPicker, hexToPicker, colorToFillStyle, fillStyleToColor } from '../color.js';
import { Board } from '../board/layerBoard/board.js';
import { PixelDataLayer, PixelCanvasLayer } from '../board/grid/pixel/pixelLayer.js';
import { RasterCanvasLayer } from '../board/raster/rasterLayer.js';
import { GridDrawMethod } from '../board/grid/gridDrawMethod.js';

import { RasterBrushTool } from './rasterTool.js';




export class TextureBrushTool extends RasterBrushTool {
    constructor() {
        super('textureBrush');
        this.actionTypes = ['LeftDown', 'LeftDrag', 'LeftUp'];

        // 内蔵テクスチャの生成
        this.builtInTextures = {
            'round': BrushTextureGenerator.createCircleTexture({size:64, hardness:0.2}),
            'soft-round': BrushTextureGenerator.createCircleTexture({size:64, hardness:0.2}),
            'hard-round': BrushTextureGenerator.createCircleTexture({size:64, hardness:0.8}),
            'square': BrushTextureGenerator.createSquareTexture({size:64, hardness:0.5}),
            'dots': BrushTextureGenerator.createDotTexture({size:64, dotSize:2, spacing:4}),
            'cross': BrushTextureGenerator.createCrossTexture({size:64, thickness:2}),
            'noise': BrushTextureGenerator.createNoiseTexture({size:64, density:0.3}),

            'stripe':BrushTextureGenerator.createStripeTexture({size:64, stripeWidth:4, color:'#000000', backgroundColor:'#FFFFFF'}),
            'checker':BrushTextureGenerator.createCheckerboardTexture({size:64, squareSize:8, color1:'#000000', color2:'#FFFFFF'}),
            'gradient':BrushTextureGenerator.createGradientTexture({size:64, colorStart:'#FF0000', colorEnd:'#0000FF', vertical:false}),
            'radial-checker':BrushTextureGenerator.createRadialCheckerboardTexture({size:64, segments:8, color1:'#000000', color2:'#FFFFFF'})
        };

        this.initialOptions = {
            type : 'round',
            hardness : 0.5,
            size : 64,
            spacing : 0.1,
            rotation : 0,
            scale : 1.0,
            randomizeRotation : false,
            dotSize:2,
            thickness:2,
            angle:45,
            density:0.3,
            stripeWidth:4,
            squareSize:8,
            segments:8,
            color:this.currentColor,
            backgroundColor:this.subColor,
            color1:this.currentColor,
            color2:this.subColor,
            colorStart:this.currentColor,
            colorEnd:this.subColor,
        }



        // 現在のテクスチャ
        this.texture = this.builtInTextures['round'];
        //this.texture = this.builtInTextures['soft-round'];
        //this.textureSpacing = 0.1; // テクスチャの配置間隔（ストロークの長さに対する比率）
        //this.textureRotation = 0; // テクスチャの回転角度
        //this.textureScale = 1.0; // テクスチャのスケール
        //this.randomizeRotation = false; // テクスチャの回転をランダム化するかどうか
        
        this.addFunction('startTexturedStroke', this.startTexturedStroke.bind(this), 'Start Textured Stroke');
        this.addFunction('continueTexturedStroke', this.continueTexturedStroke.bind(this), 'Continue Textured Stroke');
        this.addFunction('endTexturedStroke', this.endTexturedStroke.bind(this), 'End Textured Stroke');
    }

    init() {
        super.init();

        this.setActionMethod('LeftDown', 'startTexturedStroke', this.toolOptions);
        this.setActionMethod('LeftDrag', 'continueTexturedStroke', this.toolOptions);

        // this.setActionMethod('LeftDown', 'startTexturedStroke', {
        //     spacing: this.textureSpacing,
        //     rotation: this.textureRotation,
        //     scale: this.textureScale,
        //     randomize: this.randomizeRotation
        // });
        // this.setActionMethod('LeftDrag', 'continueTexturedStroke', {
        //     spacing: this.textureSpacing,
        //     rotation: this.textureRotation,
        //     scale: this.textureScale,
        //     randomize: this.randomizeRotation
        // });

        this.setActionMethod('LeftUp', 'endTexturedStroke');

        // ToolManager.getInstance().setToolOptions(this, this.initialOptions);
        // this.toolOptions(this.initialOptions);

        //コピー
        this.toolOptions = { ...this.initialOptions };
    }

    // テクスチャのロード
    setTexture(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.texture = img;
                resolve(img);
            };
            img.onerror = reject;
            img.src = imageUrl;
        });
    }

    startTexturedStroke(e, layerHolder, coordinate, options) {
        if (!this.texture || !(layerHolder.getCurrentLayer() instanceof RasterCanvasLayer)) return;
        
        console.log('startTexturedStroke', options);

        this.isDrawing = true;
        this.prevPoint = coordinate;

        const layer = layerHolder.getCurrentLayer();
        this.drawTexturedStroke(layer, coordinate, coordinate, options);

        layerHolder.draw();
    }

    continueTexturedStroke(e, layerHolder, coordinate, options) {
        if (!this.isDrawing || !this.prevPoint) return;
        
        const layer = layerHolder.getCurrentLayer();
        this.drawTexturedStroke(layer, this.prevPoint, coordinate, options);
        this.prevPoint = coordinate;

        layerHolder.draw();

        //console.log('continueTexturedStroke', layerHolder);
    }

    drawTexturedStroke(layer, start, end, options) {

        //console.log('drawTexturedStroke : ', options);

        // console.log('start : ', start);
        // console.log('end : ', end);
        
        // console.log('layer : ', layer);        
        // console.log('layer.ctx : ', layer.ctx);
        // console.log('drawTexturedStroke', this.texture);
        // if (this.texture instanceof HTMLCanvasElement) {
        //     const ctx = this.texture.getContext('2d');
        //     const imageData = ctx.getImageData(0, 0, this.texture.width, this.texture.height);
            
        //     // サンプルとして中央のピクセルの色を確認
        //     const centerX = Math.floor(this.texture.width / 2);
        //     const centerY = Math.floor(this.texture.height / 2);
        //     const centerIndex = (centerY * this.texture.width + centerX) * 4;
            
        //     console.log('Texture color at center:', {
        //         r: imageData.data[centerIndex],
        //         g: imageData.data[centerIndex + 1],
        //         b: imageData.data[centerIndex + 2],
        //         a: imageData.data[centerIndex + 3]
        //     });
        // }


        const ctx = layer.ctx;
        const distance = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        
        // テクスチャの配置間隔を計算
        const spacing = distance * options.spacing;
        const count = Math.floor(distance / spacing);

        console.log('Stroke params:', {
            distance,
            spacing,
            count,
            start,
            end,
            options
        });        
        
        for (let i = 0; i <= count; i++) {
            const t = i / count;
            const x = start.x + (end.x - start.x) * t;
            const y = start.y + (end.y - start.y) * t;
            
            ctx.save();
            ctx.translate(x, y);
            
            // テクスチャの回転を設定
            let rotation = options.rotation;
            if (options.randomizeRotation) {
                rotation += Math.random() * Math.PI * 2;
            } else {
                rotation += angle;
            }
            ctx.rotate(rotation);
            
            // テクスチャのスケールと不透明度を設定
            const scale = options.scale * (this.pressureSensitive ? (end.pressure || 1) : 1);
            ctx.scale(scale, scale);
            
            // テクスチャを描画
            ctx.globalAlpha = this.opacity;
            ctx.globalCompositeOperation = 'source-over';
            
            const width = this.texture.width * scale;
            const height = this.texture.height * scale;
            ctx.drawImage(
                this.texture,
                -width / 2,
                -height / 2,
                width,
                height
            );
            
            ctx.restore();
        }
    }

    endTexturedStroke() {
        this.isDrawing = false;
        this.prevPoint = null;
    }

    updateTexture(){
        this.wtiteBuiltInTexture(this.texture);
    }

    generateBuiltInTexture(){
        switch (this.toolOptions.type) {
            case 'round':
                BrushTextureGenerator.createCircleTexture(this.toolOptions);
                break;
            case 'soft-round':
            case 'hard-round':
                BrushTextureGenerator.createCircleTexture({size:this.toolOptions.size, hardness:type === 'soft-round' ? 0.2 : 0.8, color:this.toolOptions.color});
                break;
            case 'square':
                BrushTextureGenerator.createSquareTexture(this.toolOptions);
                break;
            case 'dots':
                BrushTextureGenerator.createDotTexture(this.toolOptions);
                break;
            case 'cross':
                BrushTextureGenerator.createCrossTexture(this.toolOptions);
                break;
            case 'noise':
                BrushTextureGenerator.createNoiseTexture(this.toolOptions);
                break;

            case 'stripe':
                BrushTextureGenerator.createStripeTexture(this.toolOptions);
                break;
            case 'checker':
                BrushTextureGenerator.createCheckerboardTexture(this.toolOptions);
                break;                                    
            case 'gradient':
                BrushTextureGenerator.createGradientTexture(this.toolOptions);
                break;
            case 'radial-checker':
                BrushTextureGenerator.createRadialCheckerboardTexture(this.toolOptions);
                break;                                                    
        }
    };   

    wtiteBuiltInTexture(canvas){
        switch (this.toolOptions.type) {
            case 'round':
                BrushTextureGenerator.createCircleTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'soft-round':
            case 'hard-round':
                BrushTextureGenerator.createCircleTexture({canvas, size:this.toolOptions.size, hardness:this.toolOptions.type === 'soft-round' ? 0.2 : 0.8, color:this.toolOptions.color});
                break;
            case 'square':
                BrushTextureGenerator.createSquareTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'dots':
                BrushTextureGenerator.createDotTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'cross':
                BrushTextureGenerator.createCrossTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'noise':
                BrushTextureGenerator.createNoiseTextureReusable({canvas, ...this.toolOptions});
                break;

            case 'stripe':
                BrushTextureGenerator.createStripeTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'checker':
                BrushTextureGenerator.createCheckerboardTextureReusable({canvas, ...this.toolOptions});
                break;                                    
            case 'gradient':
                BrushTextureGenerator.createGradientTextureReusable({canvas, ...this.toolOptions});
                break;
            case 'radial-checker':
                BrushTextureGenerator.createRadialCheckerboardTextureReusable({canvas, ...this.toolOptions});
                break;                  
        }
    };    

    // generateBuiltInTexture({type, size, hardness}){
    //     switch (type) {
    //         case 'round':
    //             BrushTextureGenerator.createCircleTexture({size, hardness, color:'#000000'});
    //             break;
    //         case 'soft-round':
    //         case 'hard-round':
    //             BrushTextureGenerator.createCircleTexture({size, hardness:type === 'soft-round' ? 0.2 : 0.8, color:'#000000'});
    //             break;
    //         case 'square':
    //             BrushTextureGenerator.createSquareTexture({size, hardness, color:'#000000'});
    //             break;
    //         case 'dots':
    //             BrushTextureGenerator.createDotTexture({size, dotSize:2, spacing:4, color:'#000000'});
    //             break;
    //         case 'cross':
    //             BrushTextureGenerator.createCrossTexture({size, thickness:2, angle:45, color:'#000000'});
    //             break;
    //         case 'noise':
    //             BrushTextureGenerator.createNoiseTexture({size, density:0.3, color:'#000000'});
    //             break;
    //     }
    // };   

    // wtiteBuiltInTexture(canvas, {type, size, hardness}){
    //     switch (type) {
    //         case 'round':
    //             BrushTextureGenerator.createCircleTextureReusable({canvas, size, hardness, color:'#000000'});
    //             break;
    //         case 'soft-round':
    //         case 'hard-round':
    //             BrushTextureGenerator.createCircleTextureReusable({canvas, size, hardness:type === 'soft-round' ? 0.2 : 0.8, color:'#000000'});
    //             break;
    //         case 'square':
    //             BrushTextureGenerator.createSquareTextureReusable({canvas, size, hardness, color:'#000000'});
    //             break;
    //         case 'dots':
    //             BrushTextureGenerator.createDotTextureReusable({canvas, size, dotSize:2, spacing:4, color:'#000000'});
    //             break;
    //         case 'cross':
    //             BrushTextureGenerator.createCrossTextureReusable({canvas, size, thickness:2, angle:45, color:'#000000'});
    //             break;
    //         case 'noise':
    //             BrushTextureGenerator.createNoiseTextureReusable({canvas, size, density:0.3, color:'#000000'});
    //             break;
    //     }
    // };    

    getFunctionOptionsUI(methodName) {
        return (optionsContainer, functionOptions, optionUpdateCallback) => {
            // コンテナをクリア
            optionsContainer.innerHTML = '';
    
            //#region DOMの部

            //#region Draw method セレクタの作成
            const drawMethodContainer = document.createElement('div');
            drawMethodContainer.className = 'control-container';
            const drawMethodLabel = document.createElement('label');
            drawMethodLabel.textContent = 'Draw Method:';
            const drawMethodSelect = document.createElement('select');
            
            const methodOptions = [
                { value: 'drawSquareCell', text: 'Square', method: GridDrawMethod.drawSquareCell },
                { value: 'drawCircularCell', text: 'Circle', method: GridDrawMethod.drawCircularCell },
                { value: 'drawDiamondCell', text: 'Diamond', method: GridDrawMethod.drawDiamondCell },
                { value: 'drawStarCell', text: 'Star', method: GridDrawMethod.drawStarCell }
            ];
    
            methodOptions.forEach(option => {
                const optionElement = document.createElement('option');
                optionElement.value = option.value;
                optionElement.textContent = option.text;
                optionElement.selected = functionOptions.drawMethod === option.method;
                drawMethodSelect.appendChild(optionElement);
            });
    
            drawMethodLabel.appendChild(drawMethodSelect);
            drawMethodContainer.appendChild(drawMethodLabel);
            //#endregion Draw method セレクタの作成
    
            //#region Border thickness スライダーの作成
            const thicknessContainer = document.createElement('div');
            thicknessContainer.className = 'control-container';
            const thicknessLabel = document.createElement('label');
            thicknessLabel.textContent = 'Border Thickness: ';
            const thicknessValue = document.createElement('span');
            thicknessValue.textContent = functionOptions.thickness || '1';
            thicknessValue.style.marginLeft = '10px';
            const thicknessInput = document.createElement('input');
            thicknessInput.type = 'range';
            thicknessInput.min = '1';
            thicknessInput.max = '10';
            thicknessInput.step = '1';
            thicknessInput.value = functionOptions.thickness || '1';
    
            thicknessLabel.appendChild(thicknessInput);
            thicknessLabel.appendChild(thicknessValue);
            thicknessContainer.appendChild(thicknessLabel);
            //#endregion Border thickness スライダーの作成
    
            //#region Draw border チェックボックスの作成
            const borderContainer = document.createElement('div');
            borderContainer.className = 'control-container';
            const borderLabel = document.createElement('label');
            borderLabel.textContent = 'Draw Border: ';
            const borderCheckbox = document.createElement('input');
            borderCheckbox.type = 'checkbox';
            borderCheckbox.checked = functionOptions.drawBorder;
            
            borderLabel.appendChild(borderCheckbox);
            borderContainer.appendChild(borderLabel);
            //#endregion Draw border チェックボックスの作成
    
            //#region Line color 入力の作成
            const colorContainer = document.createElement('div');
            colorContainer.className = 'control-container';
            const colorLabel = document.createElement('label');
            colorLabel.textContent = 'Border Color: ';
            const colorInput = document.createElement('input');
            colorInput.type = 'color';
            colorInput.value = functionOptions.lineColor || '#000000';
            
            colorLabel.appendChild(colorInput);
            colorContainer.appendChild(colorLabel);
            //#endregion Line color 入力の作成
    
            //#region スタイルの追加
            const style = document.createElement('style');
            style.textContent = `
                .control-container {
                    margin: 10px 0;
                    display: flex;
                    align-items: center;
                }
                .control-container label {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                input[type="range"] {
                    width: 150px;
                }
            `;
            optionsContainer.appendChild(style);
            //#endregion スタイルの追加

            //#endregion DOMの部
    
            //#region イベントリスナーの設定
            let updateTimeout;
            
            drawMethodSelect.addEventListener('change', (e) => {
                const selectedOption = methodOptions.find(opt => opt.value === e.target.value);
                if (selectedOption) {
                    e.stopPropagation();
                    optionUpdateCallback({ drawMethod: selectedOption.method });
                }
            });
    
            thicknessInput.addEventListener('input', (e) => {
                e.stopPropagation();
                thicknessValue.textContent = e.target.value;
                clearTimeout(updateTimeout);
                updateTimeout = setTimeout(() => {
                    optionUpdateCallback({ thickness: parseInt(e.target.value) });
                }, 100);
            });
    
            borderCheckbox.addEventListener('change', (e) => {
                e.stopPropagation();
                optionUpdateCallback({ drawBorder: e.target.checked });
            });
    
            colorInput.addEventListener('change', (e) => {
                e.stopPropagation();
                optionUpdateCallback({ lineColor: e.target.value });
            });
            //#endregion イベントリスナーの設定
    
            // すべての要素をメインコンテナに追加
            optionsContainer.appendChild(drawMethodContainer);
            optionsContainer.appendChild(thicknessContainer);
            optionsContainer.appendChild(borderContainer);
            optionsContainer.appendChild(colorContainer);
        };
    }

    
    getToolOptionsUI(container, options, optionUpdateCallback) {
        container.innerHTML = '';

        const textureSelectorDiv = document.createElement('div');
        textureSelectorDiv.className = 'texture-selector';

        const textureLabel = document.createElement('label');
        textureLabel.textContent = 'Texture Type:';

        const textureSelect = document.createElement('select');
        textureSelect.id = 'textureType';

        const textureOptions = [
            { value: 'round', text: 'Round'},
            { value: 'soft-round', text: 'Soft Round' },
            { value: 'hard-round', text: 'Hard Round' },
            { value: 'square', text: 'Square' },
            { value: 'dots', text: 'Dots' },
            { value: 'cross', text: 'Cross' },
            { value: 'noise', text: 'Noise' },
            { value: 'stripe', text: 'Stripe' },
            { value: 'checker', text: 'Checker' },
            { value: 'gradient', text: 'Gradient' },
            { value: 'checker-radial', text: 'CheckerRadial' }

        ];

        textureOptions.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.text;
            textureSelect.appendChild(option);
        });

        const previewDiv = document.createElement('div');
        previewDiv.className = 'brush-preview';

        const previewCanvas = document.createElement('canvas');
        previewCanvas.id = 'brushPreview';
        previewCanvas.width = 64;
        previewCanvas.height = 64;

        // 再利用するCanvasを初期化
        this.sharedCanvas = this.sharedCanvas || document.createElement('canvas');
        this.sharedCanvas.width = 64;
        this.sharedCanvas.height = 64;

        //#region DOMの部

        const textureControlsDiv = document.createElement('div');
        textureControlsDiv.className = 'texture-controls';

        //#region hardness
        const hardnessLabel = document.createElement('label');
        hardnessLabel.textContent = 'Hardness:';
        const hardnessInput = document.createElement('input');
        hardnessInput.type = 'range';
        hardnessInput.id = 'hardness';
        hardnessInput.min = '0';
        hardnessInput.max = '1';
        hardnessInput.step = '0.1';
        hardnessInput.value = this.toolOptions.hardness || this.initialOptions.hardness || '0.5';
        const hardnessValue = document.createElement('span');
        hardnessValue.textContent = hardnessInput.value;
        hardnessLabel.appendChild(hardnessValue);
        hardnessLabel.appendChild(hardnessInput);

        //#endregion hardness

        //#region size
        const sizeLabel = document.createElement('label');
        sizeLabel.textContent = 'Size:';
        const sizeInput = document.createElement('input');
        sizeInput.type = 'range';
        sizeInput.id = 'size';
        sizeInput.min = '1';
        sizeInput.max = '100';
        sizeInput.value = this.toolOptions.size || this.initialOptions.size || '64';
        const sizeValue = document.createElement('span');
        sizeValue.textContent = sizeInput.value;
        sizeLabel.appendChild(sizeInput);
        sizeLabel.appendChild(sizeValue);
        //#endregion size

        //#region spacing
        const spacingLabel = document.createElement('label');
        spacingLabel.textContent = 'Spacing: ';
        const spacingInput = document.createElement('input');
        spacingInput.type = 'range';
        spacingInput.id = 'spacing';
        spacingInput.min = '0.1';
        spacingInput.max = '2';
        spacingInput.step = '0.1';
        spacingInput.value = this.toolOptions.spacing||this.initialOptions.spacing||0.1;
        const spacingValue = document.createElement('span');
        spacingValue.textContent = spacingInput.value;
        spacingLabel.appendChild(spacingValue);
        spacingLabel.appendChild(spacingInput);
        
        //#endregion spacing

        //#region rotation
        const rotationLabel = document.createElement('label');
        rotationLabel.textContent = 'Rotation: ';  
        const rotationInput = document.createElement('input');
        rotationInput.type = 'range';   
        rotationInput.id = 'rotation';
        rotationInput.min = '0';
        rotationInput.max = '1';
        rotationInput.step = '0.1';                   
        rotationInput.value = this.toolOptions.rotation||this.initialOptions.rotation||0;
        const rotationValue = document.createElement('span');        
        rotationValue.textContent = rotationInput.value;
        rotationLabel.appendChild(rotationValue);
        rotationLabel.appendChild(rotationInput);
        
        //#endregion rotation

        //#region scale
        const scaleLabel = document.createElement('label');
        scaleLabel.textContent = 'Scale: ';  
        const scaleInput = document.createElement('input');
        scaleInput.type = 'range';   
        scaleInput.id = 'scale';
        scaleInput.min = '0';
        scaleInput.max = '1';
        scaleInput.step = '0.1';  
        scaleInput.value = this.toolOptions.scale||this.initialOptions.scale||1.0;
        const scaleValue = document.createElement('span');        
        scaleValue.textContent = rotationInput.value;
        scaleLabel.appendChild(scaleValue);        
        scaleLabel.appendChild(scaleInput);
        
        //#endregion scale

        //#region randomRot
        const randomLabel = document.createElement('label');
        const randomCheckbox = document.createElement('input');
        randomCheckbox.type = 'checkbox';
        randomCheckbox.id = 'randomizeRotation';
        randomCheckbox.checked = this.toolOptions.randomizeRotation||this.initialOptions.randomizeRotation||false;
        randomLabel.appendChild(document.createTextNode('Random Rotation'));
        randomLabel.appendChild(randomCheckbox);

        //#endregion randomRot

        // 要素の組み立て
        textureSelectorDiv.appendChild(textureLabel);
        textureSelectorDiv.appendChild(textureSelect);
        previewDiv.appendChild(previewCanvas);
        textureControlsDiv.appendChild(hardnessLabel);
        textureControlsDiv.appendChild(sizeLabel);
        textureControlsDiv.appendChild(spacingLabel);
        textureControlsDiv.appendChild(rotationLabel);
        textureControlsDiv.appendChild(scaleLabel);        
        textureControlsDiv.appendChild(randomLabel);

        container.appendChild(textureSelectorDiv);
        container.appendChild(previewDiv);
        container.appendChild(textureControlsDiv);

        //#endregion DOMの部

        const updatePreview = () => {
            const previewCtx = previewCanvas.getContext('2d');
            previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
            previewCtx.drawImage(this.sharedCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
        };

        // `updatePreview` 専属のデバウンスタイマー
        let previewTimeout = null;
        let previewDelay = 100;
        //previewDelayミリ秒間に複数実行されるとpreviewTimeoutがリセットされる。
        //最後に実行がpreviewDelayミリ秒後に正式に実行される。

        const updatePreviewDebounce = () => {
            // 既存のタイマーをキャンセル
            clearTimeout(previewTimeout);
            // 新しいタイマーをセット
            previewTimeout = setTimeout(() => {
                const previewCtx = previewCanvas.getContext('2d');
                previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
                previewCtx.drawImage(this.sharedCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
            }, previewDelay);
        };

        const generateTexture = ({type, size, hardness}) => {
            // const ctx = this.sharedCanvas.getContext('2d');
            // ctx.clearRect(0, 0, this.sharedCanvas.width, this.sharedCanvas.height);

            switch (type) {
                case 'round':
                    BrushTextureGenerator.createCircleTextureReusable({canvas:this.sharedCanvas, size, hardness, color:'#000000'});
                    break;
                case 'soft-round':
                case 'hard-round':
                    BrushTextureGenerator.createCircleTextureReusable({canvas:this.sharedCanvas, size, hardness:type === 'soft-round' ? 0.2 : 0.8, color:'#000000'});
                    break;
                case 'square':
                    BrushTextureGenerator.createSquareTextureReusable({canvas:this.sharedCanvas, size, hardness, color:'#000000'});
                    break;
                case 'dots':
                    BrushTextureGenerator.createDotTextureReusable({canvas:this.sharedCanvas, size, dotSize:2, spacing:4, color:'#000000'});
                    break;
                case 'cross':
                    BrushTextureGenerator.createCrossTextureReusable({canvas:this.sharedCanvas, size, thickness:2, angle:45, color:'#000000'});
                    break;
                case 'noise':
                    BrushTextureGenerator.createNoiseTextureReusable({canvas:this.sharedCanvas, size, density:0.3, color:'#000000'});
                    break;
            }

            //updatePreview();
        };

        // `generateTexture` 専属のデバウンスタイマー
        let generateTextureTimeout = null;
        let generateTextureDelay = 100; // 適切な遅延時間を設定

        const generateTextureDebounce = ({type, size, hardness}) => {
            // 既存のタイマーをキャンセル
            clearTimeout(generateTextureTimeout);

            // 新しいタイマーをセット
            generateTextureTimeout = setTimeout(() => {
                this.wtiteBuiltInTexture(this.sharedCanvas);

                // switch (type) {
                //     case 'round':

                //         console.log('generateTextureDebounce', hardness);

                //         BrushTextureGenerator.createCircleTextureReusable({canvas:this.sharedCanvas, size, hardness, color:'#000000'});                    
                //         break;
                //     case 'soft-round':
                //     case 'hard-round':
                //         BrushTextureGenerator.createCircleTextureReusable({canvas:this.sharedCanvas, size, hardness:type === 'soft-round' ? 0.2 : 0.8, color:'#000000'});
                //         break;
                //     case 'square':
                //         BrushTextureGenerator.createSquareTextureReusable({canvas:this.sharedCanvas, size, hardness, color:'#000000'});
                //         break;
                //     case 'dots':
                //         BrushTextureGenerator.createDotTextureReusable({canvas:this.sharedCanvas, size, dotSize:2, spacing:4, color:'#000000'});
                //         break;
                //     case 'cross':
                //         BrushTextureGenerator.createCrossTextureReusable({canvas:this.sharedCanvas, size, thickness:2, angle:45, color:'#000000'});
                //         break;
                //     case 'noise':
                //         BrushTextureGenerator.createNoiseTextureReusable({canvas:this.sharedCanvas, size, density:0.3, color:'#000000'});
                //         break;
                // }

                updatePreview(); // デバウンス後にプレビューも更新                
                this.updateTexture();

            }, generateTextureDelay);
        };

        textureSelect.addEventListener('change', () => {
            const type = textureSelect.value;            
            optionUpdateCallback({ type:type });            
            generateTextureDebounce(this.toolOptions);
        });

        hardnessInput.addEventListener('input', () => {

            // const type = textureSelect.value;
            // const size = parseInt(sizeInput.value);
            
            const hardness = parseFloat(hardnessInput.value);
            hardnessValue.textContent = hardness.toFixed(1);
                                    
            //こいつはupdateCurrentToolDisplayを呼ぶ->呼ばなくなった
            optionUpdateCallback({ hardness: hardness });            

            //こいつは本来updateCurrentToolDisplayの仕事
            generateTextureDebounce(this.toolOptions);

            //generateTextureDebounce({type, size, hardness});            
            // generateTexture(type, size, hardness);
            // updatePreview();
            //ToolManager.getInstance().updateCurrentToolDisplay();
        });

        sizeInput.addEventListener('input', () => {            
            const size = parseInt(sizeInput.value);
            sizeValue.textContent = size;            
            optionUpdateCallback({ size: size });            
            generateTextureDebounce(this.toolOptions);
        });

        spacingInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            spacingValue.textContent = value.toFixed(1);            
            optionUpdateCallback({ spacing: value });
            generateTextureDebounce(this.toolOptions);
        });        

        rotationInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            rotationValue.textContent = value.toFixed(1);
            optionUpdateCallback({ rotation: value });
        });     
        
        scaleInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            scaleValue.textContent = value.toFixed(1);
            optionUpdateCallback({ scale: value });
        });             

        randomCheckbox.addEventListener('change', (e) => {
            optionUpdateCallback({ randomizeRotation: e.target.checked });
        });        

        // 初期プレビューの表示
        //generateTexture({type:'soft-round', size:64, hardness:0.5});
        //generateTexture(this.toolOptions);

        this.wtiteBuiltInTexture(this.sharedCanvas);
        updatePreview();
    }

    // // Debounce関数
    // debounce(func, delay) {
    //     let timeout;
    //     return function (...args) {
    //         clearTimeout(timeout);
    //         timeout = setTimeout(() => func(...args), delay);
    //     };
    // }


}



class BrushTextureGenerator {
    // returnするタイプ（builtinで使ってます)
    static createCircleTexture({size = 64, hardness = 0.5, color = '#000000'}) {

        if(color instanceof Color){color = colorToHex(color);}

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        const center = size / 2;
        const radius = size / 2;
        const gradient = ctx.createRadialGradient(
            center, center, 0,
            center, center, radius
        );

        const midPoint = Math.max(0, Math.min(1, 1 - hardness));
        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    }

    // 再利用可能なCanvasを使用する改良版
    static createCircleTextureReusable({canvas, size = 64, hardness = 0.5, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const center = size / 2;
        const radius = size / 2;
        const gradient = ctx.createRadialGradient(
            center, center, 0,
            center, center, radius
        );

        const midPoint = Math.max(0, Math.min(1, 1 - hardness));

        console.log('hardness', hardness);
        console.log('midPoint', midPoint);

        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    static createSquareTexture({size = 64, hardness = 0.5, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, size, size);
        const midPoint = Math.max(0, Math.min(1, 1 - hardness));
        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        return canvas;
    }

    static createSquareTextureReusable({canvas, size = 64, hardness = 0.5, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, size, size);
        const midPoint = Math.max(0, Math.min(1, 1 - hardness));
        gradient.addColorStop(0, color);
        gradient.addColorStop(midPoint, color);
        gradient.addColorStop(1, 'transparent');

        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    }

    static createDotTexture({size = 64, dotSize = 2, spacing = 4, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = color;
        for (let y = 0; y < size; y += spacing) {
            for (let x = 0; x < size; x += spacing) {
                ctx.beginPath();
                ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        return canvas;
    }

    static createDotTextureReusable({canvas, size = 64, dotSize = 2, spacing = 4, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = color;
        for (let y = 0; y < size; y += spacing) {
            for (let x = 0; x < size; x += spacing) {
                ctx.beginPath();
                ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    static createCrossTexture({size = 64, thickness = 2, angle = 45, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.translate(size / 2, size / 2);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.translate(-size / 2, -size / 2);

        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;

        // 斜めの線を描画
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size, size);
        ctx.moveTo(size, 0);
        ctx.lineTo(0, size);
        ctx.stroke();

        return canvas;
    }

    static createCrossTextureReusable({canvas, size = 64, thickness = 2, angle = 45, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, size, size);
        ctx.save();

        ctx.translate(size / 2, size / 2);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.translate(-size / 2, -size / 2);

        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;

        // 斜めの線を描画
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size, size);
        ctx.moveTo(size, 0);
        ctx.lineTo(0, size);
        ctx.stroke();

        ctx.restore();
    }

    static createNoiseTexture({size = 64, density = 0.3, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const imageData = ctx.createImageData(size, size);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            if (Math.random() < density) {
                const rgb = parseInt(color.slice(1), 16);
                data[i] = (rgb >> 16) & 255; // R
                data[i + 1] = (rgb >> 8) & 255; // G
                data[i + 2] = rgb & 255; // B
                data[i + 3] = 255 * Math.random(); // A
            }
        }

        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    static createNoiseTextureReusable({canvas, size = 64, density = 0.3, color = '#000000'}) {
        if(color instanceof Color){color = colorToHex(color);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, size, size);

        const imageData = ctx.createImageData(size, size);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            if (Math.random() < density) {
                const rgb = parseInt(color.slice(1), 16);
                data[i] = (rgb >> 16) & 255; // R
                data[i + 1] = (rgb >> 8) & 255; // G
                data[i + 2] = rgb & 255; // B
                data[i + 3] = 255 * Math.random(); // A
            }
        }

        ctx.putImageData(imageData, 0, 0);
    }



    static createStripeTexture({size = 64, stripeWidth = 4, color = '#000000', backgroundColor = '#FFFFFF'}) {
        if(color instanceof Color){color = colorToHex(color);}
        if(backgroundColor instanceof Color){backgroundColor = colorToHex(backgroundColor);}

        console.log('createStripeTexture');

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, size, size);
    
        ctx.fillStyle = color;
        for (let x = 0; x < size; x += stripeWidth * 2) {
            ctx.fillRect(x, 0, stripeWidth, size);
        }
    
        return canvas;
    }

    static createStripeTextureReusable({canvas, size = 64, stripeWidth = 4, color = '#000000', backgroundColor = '#FFFFFF'}) {
        if(color instanceof Color){color = colorToHex(color);}
        if(backgroundColor instanceof Color){backgroundColor = colorToHex(backgroundColor);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        ctx.clearRect(0, 0, size, size);
    
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, size, size);
    
        ctx.fillStyle = color;
        for (let x = 0; x < size; x += stripeWidth * 2) {
            ctx.fillRect(x, 0, stripeWidth, size);
        }
    }   
    
    static createCheckerboardTexture({size = 64, squareSize = 8, color1 = '#000000', color2 = '#FFFFFF'}) {
        if(color1 instanceof Color){color1 = colorToHex(color1);}
        if(color2 instanceof Color){color2 = colorToHex(color2);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        for (let y = 0; y < size; y += squareSize) {
            for (let x = 0; x < size; x += squareSize) {
                ctx.fillStyle = (x / squareSize + y / squareSize) % 2 === 0 ? color1 : color2;
                ctx.fillRect(x, y, squareSize, squareSize);
            }
        }
    
        return canvas;
    }

    static createCheckerboardTextureReusable({canvas, size = 64, squareSize = 8, color1 = '#000000', color2 = '#FFFFFF'}) {
        if(color1 instanceof Color){color1 = colorToHex(color1);}
        if(color2 instanceof Color){color2 = colorToHex(color2);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        ctx.clearRect(0, 0, size, size);
    
        for (let y = 0; y < size; y += squareSize) {
            for (let x = 0; x < size; x += squareSize) {
                ctx.fillStyle = (x / squareSize + y / squareSize) % 2 === 0 ? color1 : color2;
                ctx.fillRect(x, y, squareSize, squareSize);
            }
        }
    }
    
    
    static createGradientTexture({size = 64, colorStart = '#FF0000', colorEnd = '#0000FF', vertical = false}) {
        if(colorStart instanceof Color){colorStart = colorToHex(colorStart);}
        if(colorEnd instanceof Color){colorEnd = colorToHex(colorEnd);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        const gradient = vertical
            ? ctx.createLinearGradient(0, 0, 0, size)
            : ctx.createLinearGradient(0, 0, size, 0);
    
        gradient.addColorStop(0, colorStart);
        gradient.addColorStop(1, colorEnd);
    
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    
        return canvas;
    }

    static createGradientTextureReusable({canvas, size = 64, colorStart = '#FF0000', colorEnd = '#0000FF', vertical = false}) {
        if(colorStart instanceof Color){colorStart = colorToHex(colorStart);}
        if(colorEnd instanceof Color){colorEnd = colorToHex(colorEnd);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        ctx.clearRect(0, 0, size, size);
    
        const gradient = vertical
            ? ctx.createLinearGradient(0, 0, 0, size)
            : ctx.createLinearGradient(0, 0, size, 0);
    
        gradient.addColorStop(0, colorStart);
        gradient.addColorStop(1, colorEnd);
    
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
    }    
    
    static createRadialCheckerboardTexture({size = 64, segments = 8, color1 = '#000000', color2 = '#FFFFFF'}) {
        if(color1 instanceof Color){color1 = colorToHex(color1);}
        if(color2 instanceof Color){color2 = colorToHex(color2);}
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        const center = size / 2;
        const radius = size / 2;
    
        for (let i = 0; i < segments; i++) {
            const startAngle = (i / segments) * Math.PI * 2;
            const endAngle = ((i + 1) / segments) * Math.PI * 2;
    
            ctx.fillStyle = i % 2 === 0 ? color1 : color2;
            ctx.beginPath();
            ctx.moveTo(center, center);
            ctx.arc(center, center, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fill();
        }
    
        return canvas;
    }
    
    static createRadialCheckerboardTextureReusable({canvas, size = 64, segments = 8, color1 = '#000000', color2 = '#FFFFFF'}) {
        if(color1 instanceof Color){color1 = colorToHex(color1);}
        if(color2 instanceof Color){color2 = colorToHex(color2);}
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
    
        ctx.clearRect(0, 0, size, size);
    
        const center = size / 2;
        const radius = size / 2;
    
        for (let i = 0; i < segments; i++) {
            const startAngle = (i / segments) * Math.PI * 2;
            const endAngle = ((i + 1) / segments) * Math.PI * 2;
    
            ctx.fillStyle = i % 2 === 0 ? color1 : color2;
            ctx.beginPath();
            ctx.moveTo(center, center);
            ctx.arc(center, center, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fill();
        }
    }


}