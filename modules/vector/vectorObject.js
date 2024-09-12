


//SVG
//gradation, transform, clipping, mask, filter
export class SVGPath {
    constructor() {
        this.segments = [];
        this.closed = false;
        this.fillColor = null;       // 塗りつぶしの色
        this.strokeColor = null;     // 外枠の色
        this.strokeWidth = 1;        // 外枠の幅
        this.opacity = 1.0;          // 透明度
        this.strokeLinecap = 'butt'; // 線の端の形状
        this.strokeLinejoin = 'miter'; // 線の接合部分の形状
        this.dashArray = null;       // 破線パターン
        this.dashOffset = 0;         // 破線オフセット
        this.fillRule = 'nonzero';   // 塗りつぶしルール
        this.id = null;              // SVG要素のID
        this.class = null;           // SVG要素のクラス
        this.dataAttributes = {};    // カスタムデータ属性        
    }

    // 基本的なパス構築メソッド
    moveTo(x, y) {
        this.segments.push({ type: 'M', x, y });
    }

    lineTo(x, y) {
        this.segments.push({ type: 'L', x, y });
    }

    horizontalLineTo(x) {
        this.segments.push({ type: 'H', x });
    }

    verticalLineTo(y) {
        this.segments.push({ type: 'V', y });
    }    

    curveTo(cx1, cy1, cx2, cy2, x, y) {
        this.segments.push({ type: 'C', cx1, cy1, cx2, cy2, x, y });
    }

    smoothCurveTo(cx2, cy2, x, y) {
        this.segments.push({ type: 'S', cx2, cy2, x, y });
    }    

    quadraticCurveTo(cx, cy, x, y) {
        this.segments.push({ type: 'Q', cx, cy, x, y });
    }

    smoothQuadraticCurveTo(x, y) {
        this.segments.push({ type: 'T', x, y });
    }    

    arcTo(rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y) {
        this.segments.push({ type: 'A', rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y });
    }

    closePath() {
        this.segments.push({ type: 'Z' });
        this.closed = true;
    }

    // SVG文字列への変換
    toSVGString() {
        return this.segments.map(segment => {
            switch (segment.type) {
                case 'M':
                    return `M ${segment.x} ${segment.y}`;
                case 'L':
                    return `L ${segment.x} ${segment.y}`;
                case 'H':
                    return `H ${segment.x}`;
                case 'V':
                    return `V ${segment.y}`;
                case 'C':
                    return `C ${segment.cx1},${segment.cy1} ${segment.cx2},${segment.cy2} ${segment.x},${segment.y}`;
                case 'S':
                    return `S ${segment.cx2},${segment.cy2} ${segment.x},${segment.y}`;
                case 'Q':
                    return `Q ${segment.cx},${segment.cy} ${segment.x},${segment.y}`;
                case 'T':
                    return `T ${segment.x} ${segment.y}`;
                case 'A':
                    return `A ${segment.rx},${segment.ry} ${segment.xAxisRotation} ${segment.largeArcFlag},${segment.sweepFlag} ${segment.x},${segment.y}`;
                case 'Z':
                    return `Z`;
                default:
                    return '';
            }
        }).join(' ');
    }

    // SVG文字列からSVGPathを生成
    static fromSVGString(svgString) {
        const path = new SVGPath();
        const commands = svgString.match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/g);

        commands.forEach(command => {
            const type = command[0];
            const args = command.slice(1).trim().split(/[ ,]+/).map(Number);

            switch (type) {
                case 'M':
                    path.moveTo(args[0], args[1]);
                    break;
                case 'L':
                    path.lineTo(args[0], args[1]);
                    break;
                case 'H':
                    path.horizontalLineTo(args[0]);
                    break;
                case 'V':
                    path.verticalLineTo(args[0]);
                    break;
                case 'C':
                    path.curveTo(args[0], args[1], args[2], args[3], args[4], args[5]);
                    break;
                case 'S':
                    path.smoothCurveTo(args[0], args[1], args[2], args[3]);
                    break;
                case 'Q':
                    path.quadraticCurveTo(args[0], args[1], args[2], args[3]);
                    break;
                case 'T':
                    path.smoothQuadraticCurveTo(args[0], args[1]);
                    break;
                case 'A':
                    path.arcTo(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
                    break;
                case 'Z':
                    path.closePath();
                    break;
            }
        });

        return path;
    }

    // SVG要素からSVGPathを生成
    static fromSVGElement(svgElement) {
        const pathData = svgElement.getAttribute('d');
        return SVGPath.fromSVGString(pathData);
    }

    // SVG要素としてエクスポート
    // toSVGElement() {
    //     const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    //     pathElement.setAttribute('d', this.toSVGString());
    //     return pathElement;
    // }

    toSVGElement() {
        const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        pathElement.setAttribute('d', this.toSVGString());
        if (this.fillColor) pathElement.setAttribute('fill', this.fillColor);
        if (this.strokeColor) pathElement.setAttribute('stroke', this.strokeColor);
        if (this.strokeWidth) pathElement.setAttribute('stroke-width', this.strokeWidth);
        if (this.opacity !== 1.0) pathElement.setAttribute('opacity', this.opacity);
        if (this.strokeLinecap !== 'butt') pathElement.setAttribute('stroke-linecap', this.strokeLinecap);
        if (this.strokeLinejoin !== 'miter') pathElement.setAttribute('stroke-linejoin', this.strokeLinejoin);
        if (this.dashArray) pathElement.setAttribute('stroke-dasharray', this.dashArray);
        if (this.dashOffset) pathElement.setAttribute('stroke-dashoffset', this.dashOffset);
        if (this.fillRule !== 'nonzero') pathElement.setAttribute('fill-rule', this.fillRule);
        if (this.id) pathElement.setAttribute('id', this.id);
        if (this.class) pathElement.setAttribute('class', this.class);
        for (const [key, value] of Object.entries(this.dataAttributes)) {
            pathElement.setAttribute(key, value);
        }
        return pathElement;
    }


    // パスの変換
    transform(matrix) {
        this.segments.forEach(segment => {
            if (segment.x !== undefined) {
                const point = matrix.transformPoint({ x: segment.x, y: segment.y });
                segment.x = point.x;
                segment.y = point.y;
            }
            if (segment.cx1 !== undefined) {
                const control1 = matrix.transformPoint({ x: segment.cx1, y: segment.cy1 });
                segment.cx1 = control1.x;
                segment.cy1 = control1.y;
            }
            if (segment.cx2 !== undefined) {
                const control2 = matrix.transformPoint({ x: segment.cx2, y: segment.cy2 });
                segment.cx2 = control2.x;
                segment.cy2 = control2.y;
            }
        });
    }

    // パスのクローンを作成
    // clone() {
    //     const newPath = new SVGPath();
    //     newPath.segments = JSON.parse(JSON.stringify(this.segments));
    //     newPath.closed = this.closed;
    //     return newPath;
    // }

    clone() {
        const newPath = new SVGPath();
        newPath.segments = JSON.parse(JSON.stringify(this.segments));
        newPath.closed = this.closed;
        newPath.fillColor = this.fillColor;
        newPath.strokeColor = this.strokeColor;
        newPath.strokeWidth = this.strokeWidth;
        newPath.opacity = this.opacity;
        newPath.strokeLinecap = this.strokeLinecap;
        newPath.strokeLinejoin = this.strokeLinejoin;
        newPath.dashArray = this.dashArray;
        newPath.dashOffset = this.dashOffset;
        newPath.fillRule = this.fillRule;
        newPath.id = this.id;
        newPath.class = this.class;
        newPath.dataAttributes = { ...this.dataAttributes };
        return newPath;
    }

    // パスのバウンディングボックスを取得
    getBoundingBox() {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.segments.forEach(segment => {
            if (segment.x !== undefined) {
                minX = Math.min(minX, segment.x);
                maxX = Math.max(maxX, segment.x);
                minY = Math.min(minY, segment.y);
                maxY = Math.max(maxY, segment.y);
            }
        });
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
}

//boolean, anchor, hit, 
export class Path {
    constructor() {
        this.segments = [];
        this.closed = false;
        this.fillColor = null;
        this.strokeColor = null;
        this.strokeWidth = 1;
    }

    addPoint(x, y, handleInX, handleInY, handleOutX, handleOutY) {
        this.segments.push({
            point: { x, y },
            handleIn: { x: handleInX, y: handleInY },
            handleOut: { x: handleOutX, y: handleOutY }
        });
    }

    addAnchorPoint(index, x, y) {
        if (index < 0 || index > this.segments.length) return;

        const newSegment = {
            point: { x, y },
            handleIn: { x: x - 10, y },
            handleOut: { x: x + 10, y }
        };

        if (index === this.segments.length) {
            this.segments.push(newSegment);
        } else {
            const prevSegment = this.segments[index];
            const nextSegment = this.segments[(index + 1) % this.segments.length];

            const midX = (prevSegment.point.x + nextSegment.point.x) / 2;
            const midY = (prevSegment.point.y + nextSegment.point.y) / 2;
            prevSegment.handleOut = { x: (prevSegment.point.x + midX) / 2, y: (prevSegment.point.y + midY) / 2 };
            nextSegment.handleIn = { x: (nextSegment.point.x + midX) / 2, y: (nextSegment.point.y + midY) / 2 };

            this.segments.splice(index + 1, 0, newSegment);
        }
    }

    removeAnchorPoint(index) {
        if (index < 0 || index >= this.segments.length) return;
        if (this.segments.length <= 2) return;

        this.segments.splice(index, 1);

        const prevIndex = (index - 1 + this.segments.length) % this.segments.length;
        const nextIndex = index % this.segments.length;
        const prevSegment = this.segments[prevIndex];
        const nextSegment = this.segments[nextIndex];

        const midX = (prevSegment.point.x + nextSegment.point.x) / 2;
        const midY = (prevSegment.point.y + nextSegment.point.y) / 2;
        prevSegment.handleOut = { x: (prevSegment.point.x + midX) / 2, y: (prevSegment.point.y + midY) / 2 };
        nextSegment.handleIn = { x: (nextSegment.point.x + midX) / 2, y: (nextSegment.point.y + midY) / 2 };
    }

    moveAnchorPoint(index, newX, newY) {
        if (index < 0 || index >= this.segments.length) return;

        const segment = this.segments[index];
        const dx = newX - segment.point.x;
        const dy = newY - segment.point.y;

        segment.point = { x: newX, y: newY };
        segment.handleIn.x += dx;
        segment.handleIn.y += dy;
        segment.handleOut.x += dx;
        segment.handleOut.y += dy;
    }

    moveHandle(index, isInHandle, newX, newY) {
        if (index < 0 || index >= this.segments.length) return;

        const segment = this.segments[index];
        if (isInHandle) {
            segment.handleIn = { x: newX, y: newY };
            const dx = segment.point.x - newX;
            const dy = segment.point.y - newY;
            segment.handleOut = { x: segment.point.x + dx, y: segment.point.y + dy };
        } else {
            segment.handleOut = { x: newX, y: newY };
            const dx = segment.point.x - newX;
            const dy = segment.point.y - newY;
            segment.handleIn = { x: segment.point.x + dx, y: segment.point.y + dy };
        }
    }

    draw(ctx) {
        if (this.segments.length < 2) return;

        ctx.beginPath();
        ctx.moveTo(this.segments[0].point.x, this.segments[0].point.y);

        for (let i = 1; i < this.segments.length; i++) {
            const prev = this.segments[i - 1];
            const curr = this.segments[i];
            ctx.bezierCurveTo(
                prev.handleOut.x, prev.handleOut.y,
                curr.handleIn.x, curr.handleIn.y,
                curr.point.x, curr.point.y
            );
        }

        if (this.closed) {
            const first = this.segments[0];
            const last = this.segments[this.segments.length - 1];
            ctx.bezierCurveTo(
                last.handleOut.x, last.handleOut.y,
                first.handleIn.x, first.handleIn.y,
                first.point.x, first.point.y
            );
            ctx.closePath();
        }

        if (this.fillColor) {
            ctx.fillStyle = this.fillColor;
            ctx.fill();
        }

        if (this.strokeColor) {
            ctx.strokeStyle = this.strokeColor;
            ctx.lineWidth = this.strokeWidth;
            ctx.stroke();
        }
    }

    isPointInside(x, y) {
        let inside = false;
        for (let i = 0, j = this.segments.length - 1; i < this.segments.length; j = i++) {
            const xi = this.segments[i].point.x, yi = this.segments[i].point.y;
            const xj = this.segments[j].point.x, yj = this.segments[j].point.y;
            
            const intersect = ((yi > y) !== (yj > y))
                && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    getBoundingBox() {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.segments.forEach(segment => {
            minX = Math.min(minX, segment.point.x, segment.handleIn.x, segment.handleOut.x);
            minY = Math.min(minY, segment.point.y, segment.handleIn.y, segment.handleOut.y);
            maxX = Math.max(maxX, segment.point.x, segment.handleIn.x, segment.handleOut.x);
            maxY = Math.max(maxY, segment.point.y, segment.handleIn.y, segment.handleOut.y);
        });
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }

    translate(dx, dy) {
        this.segments.forEach(segment => {
            segment.point.x += dx;
            segment.point.y += dy;
            segment.handleIn.x += dx;
            segment.handleIn.y += dy;
            segment.handleOut.x += dx;
            segment.handleOut.y += dy;
        });
    }
}

// VectorShape クラスの拡張
export class VectorShape {
    constructor(path, style) {
        this.path = path;
        this.style = style || { 
            stroke: 'black', 
            fill: 'none', 
            strokeWidth: 1,
            opacity: 1,
            lineCap: 'butt',
            lineJoin: 'miter',
            miterLimit: 10,
            dashArray: [],
            dashOffset: 0
        };
        this.transform = new DOMMatrix();
        this.id = Math.random().toString(36).substr(2, 9);
    }

    applyTransform(matrix) {
        this.transform = matrix.multiply(this.transform);
    }

    clone() {
        const newShape = new VectorShape(this.path.clone(), JSON.parse(JSON.stringify(this.style)));
        newShape.transform = this.transform.clone();
        return newShape;
    }

    getBoundingBox() {
        const pathBounds = this.path.getBoundingBox();
        const topLeft = this.transform.transformPoint({ x: pathBounds.x, y: pathBounds.y });
        const bottomRight = this.transform.transformPoint({ x: pathBounds.x + pathBounds.width, y: pathBounds.y + pathBounds.height });
        return {
            x: topLeft.x,
            y: topLeft.y,
            width: bottomRight.x - topLeft.x,
            height: bottomRight.y - topLeft.y
        };
    }
}

// VectorGroup クラス
export class VectorGroup {
    constructor(shapes = []) {
        this.shapes = shapes;
        this.transform = new DOMMatrix();
        this.id = Math.random().toString(36).substr(2, 9);
    }

    addShape(shape) {
        this.shapes.push(shape);
    }

    removeShape(shape) {
        const index = this.shapes.indexOf(shape);
        if (index !== -1) {
            this.shapes.splice(index, 1);
        }
    }

    applyTransform(matrix) {
        this.transform = matrix.multiply(this.transform);
    }

    clone() {
        const newGroup = new VectorGroup(this.shapes.map(shape => shape.clone()));
        newGroup.transform = this.transform.clone();
        return newGroup;
    }

    getBoundingBox() {
        if (this.shapes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.shapes.forEach(shape => {
            const bounds = shape.getBoundingBox();
            minX = Math.min(minX, bounds.x);
            minY = Math.min(minY, bounds.y);
            maxX = Math.max(maxX, bounds.x + bounds.width);
            maxY = Math.max(maxY, bounds.y + bounds.height);
        });

        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
}