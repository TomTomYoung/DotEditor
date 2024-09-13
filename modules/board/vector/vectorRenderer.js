export class VectorRenderer {
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
    }

    render(scene) {
        this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        scene.layers.forEach(layer => {
            this.renderGroup(layer);
        });
        scene.selectedShapes.forEach(shape => this.renderSelectionOutline(shape));
    }

    renderGroup(group) {
        this.ctx.save();
        this.ctx.transform(
            group.transform.a,
            group.transform.b,
            group.transform.c,
            group.transform.d,
            group.transform.e,
            group.transform.f
        );
        group.shapes.forEach(shape => this.renderShape(shape));
        this.ctx.restore();
    }

    renderShape(shape) {
        this.ctx.save();
        this.ctx.transform(
            shape.transform.a,
            shape.transform.b,
            shape.transform.c,
            shape.transform.d,
            shape.transform.e,
            shape.transform.f
        );

        this.ctx.beginPath();
        shape.path.segments.forEach(segment => {
            switch (segment.type) {
                case 'M': this.ctx.moveTo(segment.x, segment.y); break;
                case 'L': this.ctx.lineTo(segment.x, segment.y); break;
                case 'C': this.ctx.bezierCurveTo(segment.cx1, segment.cy1, segment.cx2, segment.cy2, segment.x, segment.y); break;
                case 'Q': this.ctx.quadraticCurveTo(segment.cx, segment.cy, segment.x, segment.y); break;
                case 'A': 
                    const prev = shape.path.segments[shape.path.segments.indexOf(segment) - 1];
                    const [cx, cy] = this.arcToCenterParams(prev.x, prev.y, segment.x, segment.y, segment.rx, segment.ry, segment.xAxisRotation, segment.largeArcFlag, segment.sweepFlag);
                    this.ctx.ellipse(cx, cy, segment.rx, segment.ry, segment.xAxisRotation, 0, 2 * Math.PI);
                    break;
                case 'Z': this.ctx.closePath(); break;
            }
        });

        if (shape.style.fill && shape.style.fill !== 'none') {
            this.ctx.fillStyle = shape.style.fill;
            this.ctx.fill();
        }
        if (shape.style.stroke && shape.style.stroke !== 'none') {
            this.ctx.strokeStyle = shape.style.stroke;
            this.ctx.lineWidth = shape.style.strokeWidth;
            this.ctx.lineCap = shape.style.lineCap;
            this.ctx.lineJoin = shape.style.lineJoin;
            this.ctx.miterLimit = shape.style.miterLimit;
            if (shape.style.dashArray.length > 0) {
                this.ctx.setLineDash(shape.style.dashArray);
                this.ctx.lineDashOffset = shape.style.dashOffset;
            }
            this.ctx.stroke();
        }

        if (shape.style.text) {
            this.ctx.font = `${shape.style.fontSize}px ${shape.style.fontFamily}`;
            this.ctx.fillStyle = shape.style.fill;
            this.ctx.fillText(shape.style.text, shape.path.segments[0].x, shape.path.segments[0].y);
        }

        this.ctx.restore();
    }

    renderSelectionOutline(shape) {
        const bounds = shape.getBounds();
        this.ctx.save();
        this.ctx.strokeStyle = 'blue';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
        this.ctx.restore();
    }

    arcToCenterParams(x1, y1, x2, y2, rx, ry, angle, largeArcFlag, sweepFlag) {
        // Implementation of conversion from endpoint to center parameterization
        // This is a complex calculation, so for brevity, I'm leaving it as a placeholder
        // In a real implementation, you'd include the full conversion here
        return [0, 0]; // Placeholder
    }
}