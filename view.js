

// canvasを操作する
class ViewManager {
    constructor(grid) {
        if (ViewManager.instance) {
            return ViewManager.instance;
        }
        ViewManager.instance = this;
        
        this.grid = grid;
        this.viewport = {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0
        };
        this.originalState = {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0
        };
    }

    static getInstance(grid) {
        if (!ViewManager.instance) {
            ViewManager.instance = new ViewManager(grid);
        }
        return ViewManager.instance;
    }

    rotate(angle) {
        this.viewport.rotation += angle;
        this.grid.draw();
    }

    zoom(factor, centerX, centerY) {
        const oldScale = this.viewport.scale;
        this.viewport.scale *= factor;
        
        // Adjust pan to keep the center point stationary
        this.viewport.x += (centerX / oldScale - centerX / this.viewport.scale);
        this.viewport.y += (centerY / oldScale - centerY / this.viewport.scale);
        
        this.grid.draw();
    }

    pan(dx, dy) {
        this.viewport.x += dx / this.viewport.scale;
        this.viewport.y += dy / this.viewport.scale;
        this.grid.draw();
    }

    reset() {
        this.viewport = {...this.originalState};
        this.grid.draw();
    }

    // applyTransform(ctx) {
    //     ctx.save();
    //     ctx.scale(this.viewport.scale, this.viewport.scale);
    //     ctx.translate(-this.viewport.x, -this.viewport.y);
    // }
    // applyTransform(ctx) {
    //     ctx.save();
    //     ctx.translate(this.grid.width / 2, this.grid.height / 2);
    //     ctx.rotate(this.viewport.rotation);
    //     ctx.scale(this.viewport.scale, this.viewport.scale);        
    //     ctx.translate(-this.grid.width / 2 - this.viewport.x, -this.grid.height / 2 - this.viewport.y);
    // }    

    applyTransform(ctx) {
        ctx.save();
        ctx.scale(this.viewport.scale, this.viewport.scale);
        ctx.translate(-this.viewport.x, -this.viewport.y);
        ctx.translate(this.grid.width / 2, this.grid.height / 2);
        ctx.rotate(this.viewport.rotation);
        ctx.translate(-this.grid.width / 2, -this.grid.height / 2);
    }    

    restoreTransform(ctx) {
        ctx.restore();
    }

    getViewportParams() {
        return {
            x: this.viewport.x.toFixed(2),
            y: this.viewport.y.toFixed(2),
            scale: this.viewport.scale.toFixed(2),
            rotation: (this.viewport.rotation * 180 / Math.PI).toFixed(2) // Convert to degrees
        };
    }    

    updateViewportInfo() {
        const params = this.getViewportParams();
        document.getElementById('viewportX').textContent = params.x;
        document.getElementById('viewportY').textContent = params.y;
        document.getElementById('viewportScale').textContent = params.scale;
        document.getElementById('viewportRotation').textContent = params.rotation;
    }    
}