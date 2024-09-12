export class GuideManager {
    constructor() {
        this.guides = [];
        this.snapThreshold = 5; // スナップする距離の閾値
    }

    // ガイドを追加
    addGuide(x, y, orientation) {
        this.guides.push({ x, y, orientation });
    }

    // ガイドを削除
    removeGuide(index) {
        if (index >= 0 && index < this.guides.length) {
            this.guides.splice(index, 1);
        } else {
            throw new Error(`Guide at index "${index}" does not exist.`);
        }
    }

    // すべてのガイドを取得
    getGuides() {
        return this.guides;
    }

    // ガイドにスナップする
    snapToGuides(vectorObject) {
        const bounds = vectorObject.getBounds();
        let dx = 0, dy = 0;

        this.guides.forEach(guide => {
            if (guide.orientation === 'vertical') {
                if (Math.abs(bounds.x - guide.x) < this.snapThreshold) {
                    dx = guide.x - bounds.x;
                } else if (Math.abs(bounds.x + bounds.width - guide.x) < this.snapThreshold) {
                    dx = guide.x - (bounds.x + bounds.width);
                }
            } else if (guide.orientation === 'horizontal') {
                if (Math.abs(bounds.y - guide.y) < this.snapThreshold) {
                    dy = guide.y - bounds.y;
                } else if (Math.abs(bounds.y + bounds.height - guide.y) < this.snapThreshold) {
                    dy = guide.y - (bounds.y + bounds.height);
                }
            }
        });

        if (dx !== 0 || dy !== 0) {
            vectorObject.translate(dx, dy);
        }
    }

    // ガイドを描画
    drawGuides(ctx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 0, 255, 0.5)';
        ctx.lineWidth = 1;

        this.guides.forEach(guide => {
            ctx.beginPath();
            if (guide.orientation === 'vertical') {
                ctx.moveTo(guide.x, 0);
                ctx.lineTo(guide.x, ctx.canvas.height);
            } else {
                ctx.moveTo(0, guide.y);
                ctx.lineTo(ctx.canvas.width, guide.y);
            }
            ctx.stroke();
        });

        ctx.restore();
    }
}
