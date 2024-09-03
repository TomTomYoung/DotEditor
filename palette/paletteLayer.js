class PaletteDataLayer extends BaseLayer {
    constructor(name, width, height, colors = []) {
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

    clear(){
        this.clearData();
    }
    
    clearData() {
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

    copy() {
        const newLayer = new PaletteDataLayer(`${this.name} (Copy)`, this.width, this.height, [...this.colors]);
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }    
}

class PaletteCanvasLayer extends BaseLayer {
    constructor(name, width, height, colors = []) {
        super(name);
        this.layerType = 'palette';
        this.classIdentifier = 'layer';

        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
        
        this.colors = colors;
        this.render();
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    render() {
        const cellWidth = this.canvas.width / Math.ceil(Math.sqrt(this.colors.length));
        const cellHeight = this.canvas.height / Math.ceil(Math.sqrt(this.colors.length));

        this.colors.forEach((color, index) => {
            const x = (index % Math.ceil(Math.sqrt(this.colors.length))) * cellWidth;
            const y = Math.floor(index / Math.ceil(Math.sqrt(this.colors.length))) * cellHeight;
            this.ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a / 255})`;
            this.ctx.fillRect(x, y, cellWidth, cellHeight);
        });
    }

    clear(){
        this.clearData();
        this.clearCanvas();
    }

    clearCanvas(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    clearData() {
        this.colors = [];        
    }

    copy() {
        const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, [...this.colors]);
        newLayer.ctx.drawImage(this.canvas, 0, 0);
        newLayer.opacity = this.opacity;
        newLayer.blendMode = this.blendMode;
        newLayer.visible = this.visible;
        return newLayer;
    }
}