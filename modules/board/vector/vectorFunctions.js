



// ブール演算の結果を表現するクラス
export class CompoundPath {
    constructor(paths, operation) {
        this.paths = paths;
        this.operation = operation;
    }

    draw(ctx) {
        ctx.beginPath();
        this.paths.forEach((path, index) => {
            path.draw(ctx);
            if (index === 0) {
                ctx.closePath();
            } else {
                switch (this.operation) {
                    case 'union':
                        ctx.closePath();
                        break;
                    case 'difference':
                        ctx.closePath();
                        ctx.moveTo(path.segments[0].point.x, path.segments[0].point.y);
                        break;
                    case 'intersection':
                        ctx.closePath();
                        break;
                }
            }
        });
        ctx.fill('evenodd');
    }
}


export class BooleanOperations {
    static union(path1, path2) {
        return this._performOperation(path1, path2, 'union');
    }

    static difference(path1, path2) {
        return this._performOperation(path1, path2, 'difference');
    }

    static intersection(path1, path2) {
        return this._performOperation(path1, path2, 'intersection');
    }

    static _performOperation(path1, path2, operation) {
        const result = new Path();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = Math.max(path1.getBoundingBox().width, path2.getBoundingBox().width);
        canvas.height = Math.max(path1.getBoundingBox().height, path2.getBoundingBox().height);

        ctx.fillStyle = 'black';
        path1.draw(ctx);
        ctx.globalCompositeOperation = operation === 'difference' ? 'destination-out' : 'source-over';
        path2.draw(ctx);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const index = (y * canvas.width + x) * 4;
                if (imageData.data[index + 3] > 0) {
                    result.addPoint(x, y, x, y, x, y);
                }
            }
        }

        return result;
    }
}

// グラデーションを表現するクラス
export class Gradient {
    constructor(type) {
        this.type = type; // 'linear' or 'radial'
        this.stops = [];
        this.startPoint = { x: 0, y: 0 };
        this.endPoint = { x: 1, y: 1 };
        this.startRadius = 0;
        this.endRadius = 1;
    }

    addColorStop(offset, color) {
        this.stops.push({ offset, color });
        this.stops.sort((a, b) => a.offset - b.offset);
    }

    setStartPoint(x, y) {
        this.startPoint = { x, y };
    }

    setEndPoint(x, y) {
        this.endPoint = { x, y };
    }

    setStartRadius(radius) {
        this.startRadius = radius;
    }

    setEndRadius(radius) {
        this.endRadius = radius;
    }

    //グラデーション作成のパラメータとしてバウンディングボックスを使用
    apply(ctx, bounds) {
        let gradient;
        if (this.type === 'linear') {
            gradient = ctx.createLinearGradient(
                bounds.x + this.startPoint.x * bounds.width,
                bounds.y + this.startPoint.y * bounds.height,
                bounds.x + this.endPoint.x * bounds.width,
                bounds.y + this.endPoint.y * bounds.height
            );
        } else if (this.type === 'radial') {
            const centerX = bounds.x + (this.startPoint.x + this.endPoint.x) / 2 * bounds.width;
            const centerY = bounds.y + (this.startPoint.y + this.endPoint.y) / 2 * bounds.height;
            const radius = Math.max(bounds.width, bounds.height) / 2;
            gradient = ctx.createRadialGradient(
                centerX, centerY, this.startRadius * radius,
                centerX, centerY, this.endRadius * radius
            );
        }

        this.stops.forEach(stop => {
            gradient.addColorStop(stop.offset, stop.color);
        });

        return gradient;
    }
}

// パターンフィルを表現するクラス
export class Pattern {
    constructor(image, repetition = 'repeat') {
        this.image = image;
        this.repetition = repetition;
    }

    apply(ctx) {
        return ctx.createPattern(this.image, this.repetition);
    }
}

// クリッピングパスを表現するクラス
export class ClippingPath {
    constructor(path) {
        this.path = path;
    }

    apply(ctx) {
        ctx.save();
        this.path.draw(ctx);
        ctx.clip();
    }

    release(ctx) {
        ctx.restore();
    }
}

// マスクを表現するクラス
export class Mask {
    constructor(path) {
        this.path = path;
    }

    apply(ctx, bounds) {
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = bounds.width;
        maskCanvas.height = bounds.height;
        const maskCtx = maskCanvas.getContext('2d');

        maskCtx.save();
        maskCtx.translate(-bounds.x, -bounds.y);
        this.path.draw(maskCtx);
        maskCtx.restore();

        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(maskCanvas, bounds.x, bounds.y);
        ctx.restore();
    }
}

// フィルター効果を表現するクラス
export class Filter {
    constructor(type, options) {
        this.type = type;
        this.options = options;
    }

    apply(ctx, bounds) {
        const imageData = ctx.getImageData(bounds.x, bounds.y, bounds.width, bounds.height);
        let newImageData;

        switch (this.type) {
            case 'blur':
                newImageData = this.applyBlur(imageData);
                break;
            case 'sharpen':
                newImageData = this.applySharpen(imageData);
                break;
            case 'grayscale':
                newImageData = this.applyGrayscale(imageData);
                break;
        }

        ctx.putImageData(newImageData, bounds.x, bounds.y);
    }

    applyBlur(imageData) {
        const { width, height, data } = imageData;
        const output = new ImageData(width, height);
        const radius = this.options.radius || 1;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let r = 0, g = 0, b = 0, a = 0, count = 0;

                for (let dy = -radius; dy <= radius; dy++) {
                    for (let dx = -radius; dx <= radius; dx++) {
                        const nx = Math.min(Math.max(x + dx, 0), width - 1);
                        const ny = Math.min(Math.max(y + dy, 0), height - 1);
                        const i = (ny * width + nx) * 4;

                        r += data[i];
                        g += data[i + 1];
                        b += data[i + 2];
                        a += data[i + 3];
                        count++;
                    }
                }

                const i = (y * width + x) * 4;
                output.data[i] = r / count;
                output.data[i + 1] = g / count;
                output.data[i + 2] = b / count;
                output.data[i + 3] = a / count;
            }
        }

        return output;
    }

    applySharpen(imageData) {
        const { width, height, data } = imageData;
        const output = new ImageData(width, height);
        const factor = this.options.factor || 1;
        const kernel = [
            0, -1, 0,
            -1, 5, -1,
            0, -1, 0
        ];

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let r = 0, g = 0, b = 0, a = 0;

                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const nx = Math.min(Math.max(x + kx, 0), width - 1);
                        const ny = Math.min(Math.max(y + ky, 0), height - 1);
                        const i = (ny * width + nx) * 4;
                        const k = (ky + 1) * 3 + (kx + 1);

                        r += data[i] * kernel[k];
                        g += data[i + 1] * kernel[k];
                        b += data[i + 2] * kernel[k];
                        a += data[i + 3] * kernel[k];
                    }
                }

                const i = (y * width + x) * 4;
                output.data[i] = Math.min(Math.max(r * factor, 0), 255);
                output.data[i + 1] = Math.min(Math.max(g * factor, 0), 255);
                output.data[i + 2] = Math.min(Math.max(b * factor, 0), 255);
                output.data[i + 3] = Math.min(Math.max(a * factor, 0), 255);
            }
        }

        return output;
    }

    applyGrayscale(imageData) {
        const { width, height, data } = imageData;
        const output = new ImageData(width, height);

        for (let i = 0; i < data.length; i += 4) {
            const gray = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
            output.data[i] = output.data[i + 1] = output.data[i + 2] = gray;
            output.data[i + 3] = data[i + 3];
        }

        return output;
    }
}