import { BaseLayer } from '../layer/layer.js';
import { BaseDataLayer } from '../layer/layer.js';


//DataとしてImg要素を持つ
export class RasterDataLayer extends BaseDataLayer {
    constructor(name = "", width, height) {
        super(name);
        this.layerType = 'raster';
        

        this.width = width;
        this.height = height;
        this.image = new Image(width, height);
        this.imageLoaded = false;
    }

    getData() {
        return this.image;
    }

    setData(imageData) {
        if (imageData instanceof Image) {
            this.image = imageData;
            this.width = this.image.width;
            this.height = this.image.height;
            this.imageLoaded = true;
        } else if (typeof imageData === 'string') {
            this.image.src = imageData;
            this.image.onload = () => {
                this.width = this.image.width;
                this.height = this.image.height;
                this.imageLoaded = true;
            };
        } else {
            console.error('Invalid image data');
        }
    }

    //#region setDataFrom

    setDataFromURL(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.setData(img);
                resolve();
            };
            img.onerror = reject;
            img.src = url;
        });
    }

    setDataFromFile(file) {
        return new Promise((resolve, reject) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.setDataFromURL(e.target.result).then(resolve).catch(reject);
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            } else {
                reject(new Error('Invalid file type. Please select an image file.'));
            }
        });
    }

    setDataFromCanvas(canvas) {
        this.setData(canvas.toDataURL());
    }

    setDataFromImageData(imageData) {
        const canvas = document.createElement('canvas');
        canvas.width = imageData.width;
        canvas.height = imageData.height;
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imageData, 0, 0);
        this.setDataFromCanvas(canvas);
    }

    setDataFromBlob(blob) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(blob);
            this.setDataFromURL(url)
                .then(() => {
                    URL.revokeObjectURL(url);
                    resolve();
                })
                .catch((error) => {
                    URL.revokeObjectURL(url);
                    reject(error);
                });
        });
    }

    async setDataFromClipboard() {
        try {
            const items = await navigator.clipboard.read();
            for (const item of items) {
                for (const type of item.types) {
                    if (type.startsWith('image/')) {
                        const blob = await item.getType(type);
                        await this.setDataFromBlob(blob);
                        return;
                    }
                }
            }
            throw new Error('No image found in clipboard');
        } catch (error) {
            console.error('Failed to read from clipboard:', error);
            throw error;
        }
    }

    //#endregion setDataFrom

    copyData() {
        const copiedImage = new Image(this.width, this.height);
        copiedImage.src = this.image.src;
        return copiedImage;
    }

    draw(ctx, layerHolder) {

        if(!this.visible){return;}

        if (this.imageLoaded) {
            ctx.globalAlpha = this.opacity;
            ctx.globalCompositeOperation = this.blendMode;
            ctx.drawImage(this.image, 0, 0, this.width, this.height);
        }
    }

    clear() {
        this.image = new Image(this.width, this.height);
        this.imageLoaded = false;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        if (this.imageLoaded) {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = width;
            tempCanvas.height = height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(this.image, 0, 0, width, height);
            this.image.src = tempCanvas.toDataURL();
        }
    }

    copy() {
        const copiedLayer = new RasterDataLayer(`${this.name} (Copy)`, this.width, this.height);
        copiedLayer.setData(this.copyData());
        return super.applyProps(copiedLayer);
    }
}


//仕様１
//元来Canvas系はDataとCanvasをもち、DataをCanvasに描き込むrenderを持つが、
//このクラスだけは例外としてDataを持たない
//仕様２
//Data相当としてimageDataを返すようにする。
export class RasterCanvasLayer extends BaseLayer {
    constructor(name, width, height) {        
        super(name);
        this.layerType = 'raster';
        
        //独自のcanvasを持つ（gridやpaletteはデータのみでcanvasを持たない）
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');        

        // 内部データの追加
        this.imageData = this.ctx.createImageData(width, height);        
    }

    // データ取得メソッドの統一
    async getData() {
        return this.imageData;
    }

    async setData(data) {
        if (data instanceof ImageData) {
            this.imageData = data;
            this.ctx.putImageData(this.imageData, 0, 0);
            return;
        }
        throw new Error('Invalid data type. Expected ImageData.');
    }    

    get x(){ return this._x; }
    get y(){ return this._y; }
    get width() { return this.canvas.width; }
    get height() { return this.canvas.height; }

    get getCanvas(){
        return this.canvas;        
    }
    
    get getContext(){
        return this.ctx;
    }

    //#region setFrom

    // 画像設定メソッドの統一
    async setImage(source) {
        try {
            let img;
            if (source instanceof Image) {
                img = source;
            } else if (source instanceof Blob) {
                img = await this.createImageFromBlob(source);
            } else if (typeof source === 'string') {
                img = await this.createImageFromURL(source);
            } else {
                throw new Error('Unsupported source type');
            }

            // キャンバスに描画
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
            
            // 内部データの更新
            this.imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

        } catch (error) {
            console.error('Error setting image:', error);
            throw error;
        }
    }

    // ヘルパーメソッド
    createImageFromBlob(blob) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(blob);
            img.onload = () => {
                URL.revokeObjectURL(url);
                resolve(img);
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load image from blob'));
            };
            img.src = url;
        });
    }

    createImageFromURL(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to load image from URL'));
            img.src = url;
        });
    }



    async setFromImage(image) {
        return this.setImage(image);
    }

    async setFromURL(url) {
        return this.setImage(url);
    }

    async setFromFile(file) {
        if (!file.type.startsWith('image/')) {
            throw new Error('Invalid file type. Please select an image file.');
        }
        return this.setImage(file);
    }

    async setFromCanvas(canvas) {
        const imageData = canvas.getContext('2d').getImageData(
            0, 0, canvas.width, canvas.height
        );
        return this.setData(imageData);
    }

    async setFromImageData(imageData) {
        return this.setData(imageData);
    }

    async setFromBlob(blob) {
        if (!blob.type.startsWith('image/')) {
            throw new Error('Invalid blob type. Expected image blob.');
        }
        return this.setImage(blob);
    }

    async setFromClipboard(e) {
        const items = e.clipboardData?.items;
        if (!items) {
            throw new Error('No clipboard data available');
        }

        for (const item of items) {
            if (item.type.startsWith('image/')) {
                const blob = item.getAsFile();
                return this.setFromBlob(blob);
            }
        }
        throw new Error('No image found in clipboard');
    }

    // setFromImage(image) {
    //     this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height);
    // }

    // setFromURL(url) {
    //     return new Promise((resolve, reject) => {
    //         const img = new Image();
    //         img.onload = () => {
    //             this.setFromImage(img);
    //             resolve();
    //         };
    //         img.onerror = reject;
    //         img.src = url;
    //     });
    // }

    // setFromFile(file) {
    //     return new Promise((resolve, reject) => {
    //         if (file.type.startsWith('image/')) {
    //             const reader = new FileReader();
    //             reader.onload = (e) => {
    //                 this.setFromURL(e.target.result).then(resolve).catch(reject);
    //             };
    //             reader.onerror = reject;
    //             reader.readAsDataURL(file);
    //         } else {
    //             reject(new Error('Invalid file type. Please select an image file.'));
    //         }
    //     });
    // }

    // setFromCanvas(canvas) {
    //     this.ctx.drawImage(canvas, 0, 0, this.canvas.width, this.canvas.height);
    // }

    // setFromImageData(imageData) {
    //     this.ctx.putImageData(imageData, 0, 0);
    // }

    // setFromBlob(blob) {
    //     return new Promise((resolve, reject) => {
    //         const url = URL.createObjectURL(blob);
    //         this.setFromURL(url)
    //             .then(() => {
    //                 URL.revokeObjectURL(url);
    //                 resolve();
    //             })
    //             .catch((error) => {
    //                 URL.revokeObjectURL(url);
    //                 reject(error);
    //             });
    //     });
    // }

    // async setFromClipboard() {
    //     try {
    //         const items = await navigator.clipboard.read();
    //         for (const item of items) {
    //             for (const type of item.types) {
    //                 if (type.startsWith('image/')) {
    //                     const blob = await item.getType(type);
    //                     await this.setFromBlob(blob);
    //                     return;
    //                 }
    //             }
    //         }
    //         throw new Error('No image found in clipboard');
    //     } catch (error) {
    //         console.error('Failed to read from clipboard:', error);
    //         throw error;
    //     }
    // }

    //#endregion

    //#region getAs

    getAsDataURL(type = 'image/png', quality = 0.92) {
        return this.canvas.toDataURL(type, quality);
    }

    getAsBlob(type = 'image/png', quality = 0.92) {
        return new Promise(resolve => {
            this.canvas.toBlob(blob => resolve(blob), type, quality);
        });
    }

    getAsImageData() {
        return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    }

    getAsBase64(type = 'image/png', quality = 0.92) {
        return this.getAsDataURL(type, quality).split(',')[1];
    }

    async getAsFile(filename = 'image.png', type = 'image/png', quality = 0.92) {
        const blob = await this.getAsBlob(type, quality);
        return new File([blob], filename, { type });
    }

    getAsBitmapImage() {
        return createImageBitmap(this.canvas);
    }

    async copyToClipboard() {
        try {
            const blob = await this.getAsBlob();
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type]: blob })
            ]);
            console.log('Image copied to clipboard');
        } catch (err) {
            console.error('Failed to copy image to clipboard:', err);
        }
    }

    getPixelData(x, y) {
        const imageData = this.ctx.getImageData(x, y, 1, 1);
        return imageData.data;
    }

    getCanvas() {
        return this.canvas;
    }

    getContext() {
        return this.ctx;
    }
    
    //#endregion getAs

    draw(ctx, layerHolder) {
        
        if(!this.visible){return;}

        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
        ctx.restore();
    }

    // フィルター適用メソッド
    applyFilter(filterCallback) {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const filteredData = filterCallback(imageData);
        this.ctx.putImageData(filteredData, 0, 0);
        this.imageData = filteredData;
    }

    clear(){
        this.clearCanvas();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.imageData = this.ctx.createImageData(this.canvas.width, this.canvas.height);
    }

    // resize(width, height) {
    //     const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    //     this.canvas.width = width;
    //     this.canvas.height = height;
    //     this.ctx.putImageData(imageData, 0, 0);
    // }

    resize(width, height) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.drawImage(tempCanvas, 0, 0, width, height);
        this.imageData = this.ctx.getImageData(0, 0, width, height);
    }

}