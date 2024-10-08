// GridDrawMethod.js




export class GridDrawMethod {
    static drawCell({ ctx, row, col, color, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawSquareCell, drawBorder = false, lineColor = 'black' }) {
        drawMethod({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor });
    }

    static drawSquareCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.strokeRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
        }
    }

    static drawCircularCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        const centerX = (col + 0.5) * cellWidth;
        const centerY = (row + 0.5) * cellHeight;
        const radius = Math.min(cellWidth, cellHeight) / 2;

        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.stroke();
        }
    }

    static drawDiamondCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.beginPath();
        ctx.moveTo(col * cellWidth + cellWidth / 2, row * cellHeight);
        ctx.lineTo((col + 1) * cellWidth, row * cellHeight + cellHeight / 2);
        ctx.lineTo(col * cellWidth + cellWidth / 2, (row + 1) * cellHeight);
        ctx.lineTo(col * cellWidth, row * cellHeight + cellHeight / 2);
        ctx.closePath();
        ctx.fill();
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.stroke();
        }
    }

    static drawHexagonCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        const a = cellWidth / 2;
        const b = cellHeight / 2;
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.beginPath();
        ctx.moveTo(col * cellWidth + a / 2, row * cellHeight);
        ctx.lineTo(col * cellWidth + a * 1.5, row * cellHeight);
        ctx.lineTo(col * cellWidth + cellWidth, row * cellHeight + b);
        ctx.lineTo(col * cellWidth + a * 1.5, row * cellHeight + cellHeight);
        ctx.lineTo(col * cellWidth + a / 2, row * cellHeight + cellHeight);
        ctx.lineTo(col * cellWidth, row * cellHeight + b);
        ctx.closePath();
        ctx.fill();
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.stroke();
        }
    }

    static drawStarCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor, spikes = 5 }) {
        const centerX = (col + 0.5) * cellWidth;
        const centerY = (row + 0.5) * cellHeight;
        const outerRadius = Math.min(cellWidth, cellHeight) / 2;
        const innerRadius = outerRadius / 2;

        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.stroke();
        }
    }

    static drawDotCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        const centerX = (col + 0.5) * cellWidth;
        const centerY = (row + 0.5) * cellHeight;
        const radius = Math.min(cellWidth, cellHeight) / 4;

        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        if (drawBorder) {
            ctx.strokeStyle = lineColor;
            ctx.stroke();
        }
    }

    static drawLine({ ctx, x0, y0, x1, y1, color, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawSquareCell, drawBorder = false, lineColor = 'black' }) {
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const sx = (x0 < x1) ? 1 : -1;
        const sy = (y0 < y1) ? 1 : -1;
        let err = dx - dy;

        while (true) {
            this.drawCell({ 
                ctx, 
                row: y0, 
                col: x0, 
                color, 
                cellWidth, 
                cellHeight,
                drawMethod,
                drawBorder,
                lineColor
            });

            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dx) {
                err += dx;
                y0 += sy;
            }
        }
    }

    static drawGradientCell({ ctx, row, col, color, cellWidth, cellHeight }) {
        const gradient = ctx.createRadialGradient(
            col * cellWidth + cellWidth / 2,
            row * cellHeight + cellHeight / 2,
            0,
            col * cellWidth + cellWidth / 2,
            row * cellHeight + cellHeight / 2,
            cellWidth / 2
        );
        gradient.addColorStop(0, `rgba(${color.r},${color.g},${color.b},${color.a / 255})`);
        gradient.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
    }

    static drawTexturedCell({ ctx, row, col, cellWidth, cellHeight, textureUrl }) {
        const img = new Image();
        img.src = textureUrl;
        img.onload = () => {
            const pattern = ctx.createPattern(img, 'repeat');
            ctx.fillStyle = pattern;
            ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
        };
    }



    static drawEdge({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawEdgeLine, lineColor = 'black', lineWidth = 1, ...additionalParams }) {
        drawMethod({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth, ...additionalParams });
    }

    static drawEdgeLine({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
        const startX = (startCol + 0.5) * cellWidth;
        const startY = (startRow + 0.5) * cellHeight;
        const endX = (endCol + 0.5) * cellWidth;
        const endY = (endRow + 0.5) * cellHeight;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static drawEdgeArc({ ctx, centerRow, centerCol, radius, startAngle, endAngle, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
        const centerX = (centerCol + 0.5) * cellWidth;
        const centerY = (centerRow + 0.5) * cellHeight;
        const radiusPixels = radius * Math.min(cellWidth, cellHeight);

        ctx.beginPath();
        ctx.arc(centerX, centerY, radiusPixels, startAngle, endAngle);
        
        if (fill) {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static drawEdgeQuadraticCurve({ ctx, startRow, startCol, controlRow, controlCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
        const startX = (startCol + 0.5) * cellWidth;
        const startY = (startRow + 0.5) * cellHeight;
        const controlX = (controlCol + 0.5) * cellWidth;
        const controlY = (controlRow + 0.5) * cellHeight;
        const endX = (endCol + 0.5) * cellWidth;
        const endY = (endRow + 0.5) * cellHeight;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(controlX, controlY, endX, endY);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static drawEdgeBezierCurve({ ctx, startRow, startCol, control1Row, control1Col, control2Row, control2Col, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
        const startX = (startCol + 0.5) * cellWidth;
        const startY = (startRow + 0.5) * cellHeight;
        const control1X = (control1Col + 0.5) * cellWidth;
        const control1Y = (control1Row + 0.5) * cellHeight;
        const control2X = (control2Col + 0.5) * cellWidth;
        const control2Y = (control2Row + 0.5) * cellHeight;
        const endX = (endCol + 0.5) * cellWidth;
        const endY = (endRow + 0.5) * cellHeight;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(control1X, control1Y, control2X, control2Y, endX, endY);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static drawEdgeRect({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
        const startX = startCol * cellWidth;
        const startY = startRow * cellHeight;
        const width = (endCol - startCol + 1) * cellWidth;
        const height = (endRow - startRow + 1) * cellHeight;

        if (fill) {
            ctx.fillStyle = fillColor;
            ctx.fillRect(startX, startY, width, height);
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(startX, startY, width, height);
    }

    static drawEdgeEllipse({ ctx, centerRow, centerCol, radiusX, radiusY, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
        const centerX = (centerCol + 0.5) * cellWidth;
        const centerY = (centerRow + 0.5) * cellHeight;
        const radiusXPixels = radiusX * cellWidth;
        const radiusYPixels = radiusY * cellHeight;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusXPixels, radiusYPixels, 0, 0, 2 * Math.PI);
        
        if (fill) {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    static drawEdgePolygon({ ctx, points, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
        if (points.length < 3) return;

        ctx.beginPath();
        const startX = (points[0].col + 0.5) * cellWidth;
        const startY = (points[0].row + 0.5) * cellHeight;
        ctx.moveTo(startX, startY);

        for (let i = 1; i < points.length; i++) {
            const x = (points[i].col + 0.5) * cellWidth;
            const y = (points[i].row + 0.5) * cellHeight;
            ctx.lineTo(x, y);
        }

        ctx.closePath();

        if (fill) {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }


}





