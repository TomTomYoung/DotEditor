// modules/manager/viewManager.js

export class ViewManager {
    constructor() {
        if (ViewManager.instance) {
            return ViewManager.instance;
        }
        ViewManager.instance = this;

        this.viewports = new Map();
        this.minScale = 0.1;
        this.maxScale = 10;
        this.animationDuration = 300; // ミリ秒
    }
    
    static getInstance() {
        if (!ViewManager.instance) {
            ViewManager.instance = new ViewManager();
        }
        return ViewManager.instance;
    }

    // グリッドのビューポートを取得または作成
    getViewport(grid) {
        const id = grid.id;
        if (!this.viewports.has(id)) {
            this.viewports.set(id, {
                x: 0,
                y: 0,
                scale: 1,
                rotation: 0
            });
        }
        return this.viewports.get(id);
    }

    getViewportById(gridId) {
        if (!this.viewports.has(gridId)) {
            this.viewports.set(gridId, {
                x: 0,
                y: 0,
                scale: 1,
                rotation: 0
            });
        }
        return this.viewports.get(gridId);
    }

    zoom(grid, factor, centerX, centerY) {
        const viewport = this.getViewport(grid);
        const oldScale = viewport.scale;
        viewport.scale = Math.max(this.minScale, Math.min(this.maxScale, viewport.scale * factor));
        
        viewport.x += (centerX / oldScale - centerX / viewport.scale);
        viewport.y += (centerY / oldScale - centerY / viewport.scale);
        
        this.limitPan(grid);
        grid.draw();
    }

    zoomTo(grid, scale, centerX, centerY, animate = false) {
        const viewport = this.getViewport(grid);
        const startScale = viewport.scale;
        const endScale = Math.max(this.minScale, Math.min(this.maxScale, scale));
        
        if (animate) {
            this.animate(
                progress => {
                    const currentScale = startScale + (endScale - startScale) * progress;
                    this.zoom(grid, currentScale / this.viewport.scale, centerX, centerY);
                },
                this.animationDuration
            );
        } else {
            this.zoom(grid, endScale / this.viewport.scale, centerX, centerY);
        }
    }

    pan(grid, dx, dy) {
        const viewport = this.getViewport(grid);
        viewport.x += dx / viewport.scale;
        viewport.y += dy / viewport.scale;
        this.limitPan(grid);
        grid.draw();
    }



    panTo(grid, x, y, animate = false) {
        const viewport = this.getViewport(grid);
        const startX = viewport.x;
        const startY = viewport.y;
        
        if (animate) {
            this.animate(
                progress => {
                    viewport.x = startX + (x - startX) * progress;
                    viewport.y = startY + (y - startY) * progress;
                    this.limitPan(grid);
                    grid.draw();
                },
                this.animationDuration
            );
        } else {
            viewport.x = x;
            viewport.y = y;
            this.limitPan(grid);
            grid.draw();
        }
    }

    rotate(grid, angle) {
        const viewport = this.getViewport(grid);
        viewport.rotation = (viewport.rotation + angle) % (2 * Math.PI);
        grid.draw();
    }

    rotateTo(grid, angle, animate = false) {
        const viewport = this.getViewport(grid);
        const startAngle = viewport.rotation;
        const endAngle = angle % (2 * Math.PI);
        
        if (animate) {
            this.animate(
                progress => {
                    viewport.rotation = startAngle + (endAngle - startAngle) * progress;
                    grid.draw();
                },
                this.animationDuration
            );
        } else {
            viewport.rotation = endAngle;
            grid.draw();
        }
    }

    reset(grid, animate = false) {
        const viewport = this.getViewport(grid);
        if (animate) {
            const startX = viewport.x;
            const startY = viewport.y;
            const startScale = viewport.scale;
            const startRotation = viewport.rotation;
            
            this.animate(
                progress => {
                    viewport.x = startX * (1 - progress);
                    viewport.y = startY * (1 - progress);
                    viewport.scale = startScale + (1 - startScale) * progress;
                    viewport.rotation = startRotation * (1 - progress);
                    grid.draw();
                },
                this.animationDuration
            );
        } else {
            viewport.x = 0;
            viewport.y = 0;
            viewport.scale = 1;
            viewport.rotation = 0;
            grid.draw();
        }
    }

    limitPan(grid) {
        const viewport = this.getViewport(grid);
        const maxPanX = (grid.width / viewport.scale - grid.width) / 2;
        const maxPanY = (grid.height / viewport.scale - grid.height) / 2;
        viewport.x = Math.max(-maxPanX, Math.min(maxPanX, viewport.x));
        viewport.y = Math.max(-maxPanY, Math.min(maxPanY, viewport.y));
    }

    animate(updateFunc, duration) {
        const startTime = Date.now();
        const animate = () => {
            const progress = Math.min(1, (Date.now() - startTime) / duration);
            updateFunc(progress);
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }

    applyTransform(grid, ctx) {
        const viewport = this.getViewport(grid);
        ctx.save();
        ctx.translate(grid.width / 2, grid.height / 2);
        ctx.scale(viewport.scale, viewport.scale);
        ctx.rotate(viewport.rotation);
        ctx.translate(-grid.width / 2 - viewport.x, -grid.height / 2 - viewport.y);
    }

    restoreTransform(ctx) {
        ctx.restore();
    }

    screenToGridCoordinate(gridLayerBoard, screenX, screenY) {
        const viewport = this.getViewport(gridLayerBoard);
        const centerX = gridLayerBoard.width / 2;
        const centerY = gridLayerBoard.height / 2;
        
        let x = screenX - centerX;
        let y = screenY - centerY;
        
        const cos = Math.cos(-viewport.rotation);
        const sin = Math.sin(-viewport.rotation);
        const rotatedX = x * cos - y * sin;
        const rotatedY = x * sin + y * cos;
        
        x = rotatedX / viewport.scale + viewport.x + centerX;
        y = rotatedY / viewport.scale + viewport.y + centerY;
        
        return {
            col: Math.floor(x / gridLayerBoard.cellWidth),
            row: Math.floor(y / gridLayerBoard.cellHeight)
        };
    }

    gridToScreenCoordinate(grid, col, row) {
        const viewport = this.getViewport(grid);
        const centerX = grid.width / 2;
        const centerY = grid.height / 2;
        
        let x = col * grid.cellWidth - viewport.x - centerX;
        let y = row * grid.cellHeight - viewport.y - centerY;
        
        x *= viewport.scale;
        y *= viewport.scale;
        
        const cos = Math.cos(viewport.rotation);
        const sin = Math.sin(viewport.rotation);
        const rotatedX = x * cos - y * sin;
        const rotatedY = x * sin + y * cos;
        
        return {
            x: rotatedX + centerX,
            y: rotatedY + centerY
        };
    }

    isVisible(grid, col, row) {
        const { x, y } = this.gridToScreenCoordinate(grid, col, row);
        return x >= 0 && x < grid.width && y >= 0 && y < grid.height;
    }

    getViewportParamsById(gridId) {
        const viewport = this.getViewportById(gridId);
        return {
            x: viewport.x.toFixed(2),
            y: viewport.y.toFixed(2),
            scale: viewport.scale.toFixed(2),
            rotation: (viewport.rotation * 180 / Math.PI).toFixed(2)
        };
    }     

    getViewportParams(grid) {
        const viewport = this.getViewport(grid);
        return {
            x: viewport.x.toFixed(2),
            y: viewport.y.toFixed(2),
            scale: viewport.scale.toFixed(2),
            rotation: (viewport.rotation * 180 / Math.PI).toFixed(2)
        };
    }     

    updateViewportInfoById(gridId) {
        const params = this.getViewportParamsById(gridId);
        document.getElementById('viewportX').textContent = params.x;
        document.getElementById('viewportY').textContent = params.y;
        document.getElementById('viewportScale').textContent = params.scale;
        document.getElementById('viewportRotation').textContent = params.rotation;
    }       
    
    updateViewportInfo(grid) {
        const params = this.getViewportParams(grid);
        document.getElementById('viewportX').textContent = params.x;
        document.getElementById('viewportY').textContent = params.y;
        document.getElementById('viewportScale').textContent = params.scale;
        document.getElementById('viewportRotation').textContent = params.rotation;
    }   
}
