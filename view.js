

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
            scale: 1
        };
        this.originalState = {
            x: 0,
            y: 0,
            scale: 1
        };
    }

    static getInstance(grid) {
        if (!ViewManager.instance) {
            ViewManager.instance = new ViewManager(grid);
        }
        return ViewManager.instance;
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

    applyTransform(ctx) {
        ctx.save();
        ctx.scale(this.viewport.scale, this.viewport.scale);
        ctx.translate(-this.viewport.x, -this.viewport.y);
    }

    restoreTransform(ctx) {
        ctx.restore();
    }
}