

// // canvasを操作する
// class ViewManager {
//     constructor(grid) {
//         if (ViewManager.instance) {
//             return ViewManager.instance;
//         }
//         ViewManager.instance = this;
        
//         this.grid = grid;
//         this.viewport = {
//             x: 0,
//             y: 0,
//             scale: 1,
//             rotation: 0
//         };
//         this.originalState = {
//             x: 0,
//             y: 0,
//             scale: 1,
//             rotation: 0
//         };
//     }

//     static getInstance(grid) {
//         if (!ViewManager.instance) {
//             ViewManager.instance = new ViewManager(grid);
//         }
//         return ViewManager.instance;
//     }

//     rotate(angle) {
//         this.viewport.rotation += angle;
//         this.grid.draw();
//     }

//     zoom(factor, centerX, centerY) {
//         const oldScale = this.viewport.scale;
//         this.viewport.scale *= factor;
//         // Adjust pan to keep the center point stationary
//         this.viewport.x += (centerX / oldScale - centerX / this.viewport.scale);
//         this.viewport.y += (centerY / oldScale - centerY / this.viewport.scale);        
//         this.grid.draw();
//     }

//     pan(dx, dy) {
//         this.viewport.x += dx / this.viewport.scale;
//         this.viewport.y += dy / this.viewport.scale;
//         this.grid.draw();
//     }

//     reset() {
//         this.viewport = {...this.originalState};
//         this.grid.draw();
//     }

//     // applyTransform(ctx) {
//     //     ctx.save();
//     //     ctx.scale(this.viewport.scale, this.viewport.scale);
//     //     ctx.translate(-this.viewport.x, -this.viewport.y);
//     // }
//     // applyTransform(ctx) {
//     //     ctx.save();
//     //     ctx.translate(this.grid.width / 2, this.grid.height / 2);
//     //     ctx.rotate(this.viewport.rotation);
//     //     ctx.scale(this.viewport.scale, this.viewport.scale);        
//     //     ctx.translate(-this.grid.width / 2 - this.viewport.x, -this.grid.height / 2 - this.viewport.y);
//     // }    

//     applyTransform(ctx) {
//         ctx.save();
//         ctx.scale(this.viewport.scale, this.viewport.scale);
//         ctx.translate(-this.viewport.x, -this.viewport.y);
//         ctx.translate(this.grid.width / 2, this.grid.height / 2);
//         ctx.rotate(this.viewport.rotation);
//         ctx.translate(-this.grid.width / 2, -this.grid.height / 2);
//     }    

//     restoreTransform(ctx) {
//         ctx.restore();
//     }

//     getViewportParams() {
//         return {
//             x: this.viewport.x.toFixed(2),
//             y: this.viewport.y.toFixed(2),
//             scale: this.viewport.scale.toFixed(2),
//             rotation: (this.viewport.rotation * 180 / Math.PI).toFixed(2) // Convert to degrees
//         };
//     }    

//     updateViewportInfo() {
//         const params = this.getViewportParams();
//         document.getElementById('viewportX').textContent = params.x;
//         document.getElementById('viewportY').textContent = params.y;
//         document.getElementById('viewportScale').textContent = params.scale;
//         document.getElementById('viewportRotation').textContent = params.rotation;
//     }    
// }


// class ViewManager {
//     constructor(grid) {
//         this.grid = grid;
//         this.viewport = {
//             x: 0,
//             y: 0,
//             scale: 1,
//             rotation: 0
//         };
//         this.minScale = 0.1;
//         this.maxScale = 10;
//         this.animationDuration = 300; // ミリ秒
//     }

//     zoom(factor, centerX, centerY) {
//         const oldScale = this.viewport.scale;
//         this.viewport.scale = Math.max(this.minScale, Math.min(this.maxScale, this.viewport.scale * factor));
        
//         // ズームの中心点を維持
//         this.viewport.x += (centerX / oldScale - centerX / this.viewport.scale);
//         this.viewport.y += (centerY / oldScale - centerY / this.viewport.scale);
        
//         this.limitPan();
//         this.grid.draw();
//     }

//     zoomTo(scale, centerX, centerY, animate = false) {
//         const startScale = this.viewport.scale;
//         const endScale = Math.max(this.minScale, Math.min(this.maxScale, scale));
        
//         if (animate) {
//             this.animate(
//                 progress => {
//                     const currentScale = startScale + (endScale - startScale) * progress;
//                     this.zoom(currentScale / this.viewport.scale, centerX, centerY);
//                 },
//                 this.animationDuration
//             );
//         } else {
//             this.zoom(endScale / this.viewport.scale, centerX, centerY);
//         }
//     }

//     pan(dx, dy) {
//         this.viewport.x += dx / this.viewport.scale;
//         this.viewport.y += dy / this.viewport.scale;
//         this.limitPan();
//         this.grid.draw();
//     }

//     panTo(x, y, animate = false) {
//         const startX = this.viewport.x;
//         const startY = this.viewport.y;
        
//         if (animate) {
//             this.animate(
//                 progress => {
//                     this.viewport.x = startX + (x - startX) * progress;
//                     this.viewport.y = startY + (y - startY) * progress;
//                     this.limitPan();
//                     this.grid.draw();
//                 },
//                 this.animationDuration
//             );
//         } else {
//             this.viewport.x = x;
//             this.viewport.y = y;
//             this.limitPan();
//             this.grid.draw();
//         }
//     }

//     rotate(angle) {
//         this.viewport.rotation = (this.viewport.rotation + angle) % (2 * Math.PI);
//         this.grid.draw();
//     }

//     rotateTo(angle, animate = false) {
//         const startAngle = this.viewport.rotation;
//         const endAngle = angle % (2 * Math.PI);
        
//         if (animate) {
//             this.animate(
//                 progress => {
//                     this.viewport.rotation = startAngle + (endAngle - startAngle) * progress;
//                     this.grid.draw();
//                 },
//                 this.animationDuration
//             );
//         } else {
//             this.viewport.rotation = endAngle;
//             this.grid.draw();
//         }
//     }

//     reset(animate = false) {
//         if (animate) {
//             const startX = this.viewport.x;
//             const startY = this.viewport.y;
//             const startScale = this.viewport.scale;
//             const startRotation = this.viewport.rotation;
            
//             this.animate(
//                 progress => {
//                     this.viewport.x = startX * (1 - progress);
//                     this.viewport.y = startY * (1 - progress);
//                     this.viewport.scale = startScale + (1 - startScale) * progress;
//                     this.viewport.rotation = startRotation * (1 - progress);
//                     this.grid.draw();
//                 },
//                 this.animationDuration
//             );
//         } else {
//             this.viewport = { x: 0, y: 0, scale: 1, rotation: 0 };
//             this.grid.draw();
//         }
//     }

//     limitPan() {
//         const maxPanX = (this.grid.width / this.viewport.scale - this.grid.width) / 2;
//         const maxPanY = (this.grid.height / this.viewport.scale - this.grid.height) / 2;
//         this.viewport.x = Math.max(-maxPanX, Math.min(maxPanX, this.viewport.x));
//         this.viewport.y = Math.max(-maxPanY, Math.min(maxPanY, this.viewport.y));
//     }

//     animate(updateFunc, duration) {
//         const startTime = Date.now();
//         const animate = () => {
//             const progress = Math.min(1, (Date.now() - startTime) / duration);
//             updateFunc(progress);
//             if (progress < 1) {
//                 requestAnimationFrame(animate);
//             }
//         };
//         requestAnimationFrame(animate);
//     }

//     applyTransform(ctx) {
//         ctx.save();
//         ctx.translate(this.grid.width / 2, this.grid.height / 2);
//         ctx.scale(this.viewport.scale, this.viewport.scale);
//         ctx.rotate(this.viewport.rotation);
//         ctx.translate(-this.grid.width / 2 - this.viewport.x, -this.grid.height / 2 - this.viewport.y);
//     }

//     restoreTransform(ctx) {
//         ctx.restore();
//     }

//     screenToGridCoordinate(screenX, screenY) {
//         const centerX = this.grid.width / 2;
//         const centerY = this.grid.height / 2;
        
//         // スクリーン座標を原点中心に移動
//         let x = screenX - centerX;
//         let y = screenY - centerY;
        
//         // 回転を元に戻す
//         const cos = Math.cos(-this.viewport.rotation);
//         const sin = Math.sin(-this.viewport.rotation);
//         const rotatedX = x * cos - y * sin;
//         const rotatedY = x * sin + y * cos;
        
//         // スケールを適用し、パンを考慮
//         x = rotatedX / this.viewport.scale + this.viewport.x + centerX;
//         y = rotatedY / this.viewport.scale + this.viewport.y + centerY;
        
//         // グリッドのセル座標に変換
//         return {
//             col: Math.floor(x / this.grid.cellWidth),
//             row: Math.floor(y / this.grid.cellHeight)
//         };
//     }

//     gridToScreenCoordinate(col, row) {
//         const centerX = this.grid.width / 2;
//         const centerY = this.grid.height / 2;
        
//         // グリッド座標をピクセル座標に変換
//         let x = col * this.grid.cellWidth - this.viewport.x - centerX;
//         let y = row * this.grid.cellHeight - this.viewport.y - centerY;
        
//         // スケールを適用
//         x *= this.viewport.scale;
//         y *= this.viewport.scale;
        
//         // 回転を適用
//         const cos = Math.cos(this.viewport.rotation);
//         const sin = Math.sin(this.viewport.rotation);
//         const rotatedX = x * cos - y * sin;
//         const rotatedY = x * sin + y * cos;
        
//         // 画面中心に戻す
//         return {
//             x: rotatedX + centerX,
//             y: rotatedY + centerY
//         };
//     }

//     isVisible(col, row) {
//         const { x, y } = this.gridToScreenCoordinate(col, row);
//         return x >= 0 && x < this.grid.width && y >= 0 && y < this.grid.height;
//     }


//     getViewportParams() {
//         return {
//             x: this.viewport.x.toFixed(2),
//             y: this.viewport.y.toFixed(2),
//             scale: this.viewport.scale.toFixed(2),
//             rotation: (this.viewport.rotation * 180 / Math.PI).toFixed(2) // Convert to degrees
//         };
//     }        
    
//     updateViewportInfo() {
//         const params = this.getViewportParams();
//         document.getElementById('viewportX').textContent = params.x;
//         document.getElementById('viewportY').textContent = params.y;
//         document.getElementById('viewportScale').textContent = params.scale;
//         document.getElementById('viewportRotation').textContent = params.rotation;
//     }        
// }




class ViewManager {
    constructor(grid) {
        this.grid = grid;
        this.viewport = {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0
        };
        this.minScale = 0.1;
        this.maxScale = 10;
        this.animationDuration = 300; // ミリ秒
    }

    zoom(factor, centerX, centerY) {
        const oldScale = this.viewport.scale;
        this.viewport.scale = Math.max(this.minScale, Math.min(this.maxScale, this.viewport.scale * factor));
        
        // ズームの中心点を維持
        this.viewport.x += (centerX / oldScale - centerX / this.viewport.scale);
        this.viewport.y += (centerY / oldScale - centerY / this.viewport.scale);
        
        this.limitPan();
        this.grid.draw();
    }

    zoomTo(scale, centerX, centerY, animate = false) {
        const startScale = this.viewport.scale;
        const endScale = Math.max(this.minScale, Math.min(this.maxScale, scale));
        
        if (animate) {
            this.animate(
                progress => {
                    const currentScale = startScale + (endScale - startScale) * progress;
                    this.zoom(currentScale / this.viewport.scale, centerX, centerY);
                },
                this.animationDuration
            );
        } else {
            this.zoom(endScale / this.viewport.scale, centerX, centerY);
        }
    }

    pan(dx, dy) {
        this.viewport.x += dx / this.viewport.scale;
        this.viewport.y += dy / this.viewport.scale;
        this.limitPan();
        this.grid.draw();
    }

    panTo(x, y, animate = false) {
        const startX = this.viewport.x;
        const startY = this.viewport.y;
        
        if (animate) {
            this.animate(
                progress => {
                    this.viewport.x = startX + (x - startX) * progress;
                    this.viewport.y = startY + (y - startY) * progress;
                    this.limitPan();
                    this.grid.draw();
                },
                this.animationDuration
            );
        } else {
            this.viewport.x = x;
            this.viewport.y = y;
            this.limitPan();
            this.grid.draw();
        }
    }

    rotate(angle) {
        this.viewport.rotation = (this.viewport.rotation + angle) % (2 * Math.PI);
        this.grid.draw();
    }

    rotateTo(angle, animate = false) {
        const startAngle = this.viewport.rotation;
        const endAngle = angle % (2 * Math.PI);
        
        if (animate) {
            this.animate(
                progress => {
                    this.viewport.rotation = startAngle + (endAngle - startAngle) * progress;
                    this.grid.draw();
                },
                this.animationDuration
            );
        } else {
            this.viewport.rotation = endAngle;
            this.grid.draw();
        }
    }

    reset(animate = false) {
        if (animate) {
            const startX = this.viewport.x;
            const startY = this.viewport.y;
            const startScale = this.viewport.scale;
            const startRotation = this.viewport.rotation;
            
            this.animate(
                progress => {
                    this.viewport.x = startX * (1 - progress);
                    this.viewport.y = startY * (1 - progress);
                    this.viewport.scale = startScale + (1 - startScale) * progress;
                    this.viewport.rotation = startRotation * (1 - progress);
                    this.grid.draw();
                },
                this.animationDuration
            );
        } else {
            this.viewport = { x: 0, y: 0, scale: 1, rotation: 0 };
            this.grid.draw();
        }
    }

    limitPan() {
        const maxPanX = (this.grid.width / this.viewport.scale - this.grid.width) / 2;
        const maxPanY = (this.grid.height / this.viewport.scale - this.grid.height) / 2;
        this.viewport.x = Math.max(-maxPanX, Math.min(maxPanX, this.viewport.x));
        this.viewport.y = Math.max(-maxPanY, Math.min(maxPanY, this.viewport.y));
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

    applyTransform(ctx) {
        ctx.save();
        ctx.translate(this.grid.width / 2, this.grid.height / 2);
        ctx.scale(this.viewport.scale, this.viewport.scale);
        ctx.rotate(this.viewport.rotation);
        ctx.translate(-this.grid.width / 2 - this.viewport.x, -this.grid.height / 2 - this.viewport.y);
    }

    restoreTransform(ctx) {
        ctx.restore();
    }

    screenToGridCoordinate(screenX, screenY) {
        const centerX = this.grid.width / 2;
        const centerY = this.grid.height / 2;
        
        // スクリーン座標を原点中心に移動
        let x = screenX - centerX;
        let y = screenY - centerY;
        
        // 回転を元に戻す
        const cos = Math.cos(-this.viewport.rotation);
        const sin = Math.sin(-this.viewport.rotation);
        const rotatedX = x * cos - y * sin;
        const rotatedY = x * sin + y * cos;
        
        // スケールを適用し、パンを考慮
        x = rotatedX / this.viewport.scale + this.viewport.x + centerX;
        y = rotatedY / this.viewport.scale + this.viewport.y + centerY;
        
        // グリッドのセル座標に変換
        return {
            col: Math.floor(x / this.grid.cellWidth),
            row: Math.floor(y / this.grid.cellHeight)
        };
    }

    gridToScreenCoordinate(col, row) {
        const centerX = this.grid.width / 2;
        const centerY = this.grid.height / 2;
        
        // グリッド座標をピクセル座標に変換
        let x = col * this.grid.cellWidth - this.viewport.x - centerX;
        let y = row * this.grid.cellHeight - this.viewport.y - centerY;
        
        // スケールを適用
        x *= this.viewport.scale;
        y *= this.viewport.scale;
        
        // 回転を適用
        const cos = Math.cos(this.viewport.rotation);
        const sin = Math.sin(this.viewport.rotation);
        const rotatedX = x * cos - y * sin;
        const rotatedY = x * sin + y * cos;
        
        // 画面中心に戻す
        return {
            x: rotatedX + centerX,
            y: rotatedY + centerY
        };
    }

    isVisible(col, row) {
        const { x, y } = this.gridToScreenCoordinate(col, row);
        return x >= 0 && x < this.grid.width && y >= 0 && y < this.grid.height;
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

