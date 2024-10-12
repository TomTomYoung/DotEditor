// GridDrawMethod.js




export class GridDrawMethod {
    static drawCell({ ctx, row, col, color, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawSquareCell, drawBorder = false, lineColor = 'black' }) {
        drawMethod({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor });
    }

    static drawSquareCell({ ctx, row, col, color, cellWidth, cellHeight, drawBorder, lineColor }) {
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
        
        // console.log('drawSquareCell');
        // console.log(row, col);
        // console.log(color, cellWidth);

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

    static drawGridLine({ ctx, x0, y0, x1, y1, color, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawSquareCell, drawBorder = false, lineColor = 'black' }) {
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



    // static drawEdge({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, drawMethod = GridDrawMethod.drawEdgeLine, lineColor = 'black', lineWidth = 1, ...additionalParams }) {
    //     drawMethod({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth, ...additionalParams });
    // }

    // static drawEdgeLine({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
    //     const startX = (startCol + 0.5) * cellWidth;
    //     const startY = (startRow + 0.5) * cellHeight;
    //     const endX = (endCol + 0.5) * cellWidth;
    //     const endY = (endRow + 0.5) * cellHeight;

    //     ctx.beginPath();
    //     ctx.moveTo(startX, startY);
    //     ctx.lineTo(endX, endY);
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawEdgeArc({ ctx, centerRow, centerCol, radius, startAngle, endAngle, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
    //     const centerX = (centerCol + 0.5) * cellWidth;
    //     const centerY = (centerRow + 0.5) * cellHeight;
    //     const radiusPixels = radius * Math.min(cellWidth, cellHeight);

    //     ctx.beginPath();
    //     ctx.arc(centerX, centerY, radiusPixels, startAngle, endAngle);
        
    //     if (fill) {
    //         ctx.fillStyle = fillColor;
    //         ctx.fill();
    //     }

    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawEdgeQuadraticCurve({ ctx, startRow, startCol, controlRow, controlCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
    //     const startX = (startCol + 0.5) * cellWidth;
    //     const startY = (startRow + 0.5) * cellHeight;
    //     const controlX = (controlCol + 0.5) * cellWidth;
    //     const controlY = (controlRow + 0.5) * cellHeight;
    //     const endX = (endCol + 0.5) * cellWidth;
    //     const endY = (endRow + 0.5) * cellHeight;

    //     ctx.beginPath();
    //     ctx.moveTo(startX, startY);
    //     ctx.quadraticCurveTo(controlX, controlY, endX, endY);
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawEdgeBezierCurve({ ctx, startRow, startCol, control1Row, control1Col, control2Row, control2Col, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth }) {
    //     const startX = (startCol + 0.5) * cellWidth;
    //     const startY = (startRow + 0.5) * cellHeight;
    //     const control1X = (control1Col + 0.5) * cellWidth;
    //     const control1Y = (control1Row + 0.5) * cellHeight;
    //     const control2X = (control2Col + 0.5) * cellWidth;
    //     const control2Y = (control2Row + 0.5) * cellHeight;
    //     const endX = (endCol + 0.5) * cellWidth;
    //     const endY = (endRow + 0.5) * cellHeight;

    //     ctx.beginPath();
    //     ctx.moveTo(startX, startY);
    //     ctx.bezierCurveTo(control1X, control1Y, control2X, control2Y, endX, endY);
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawEdgeRect({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
    //     const startX = startCol * cellWidth;
    //     const startY = startRow * cellHeight;
    //     const width = (endCol - startCol + 1) * cellWidth;
    //     const height = (endRow - startRow + 1) * cellHeight;

    //     if (fill) {
    //         ctx.fillStyle = fillColor;
    //         ctx.fillRect(startX, startY, width, height);
    //     }

    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.strokeRect(startX, startY, width, height);
    // }

    // static drawEdgeEllipse({ ctx, centerRow, centerCol, radiusX, radiusY, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
        
    //     const centerX = (centerCol + 0.5) * cellWidth;
    //     const centerY = (centerRow + 0.5) * cellHeight;
    //     const radiusXPixels = radiusX * cellWidth;
    //     const radiusYPixels = radiusY * cellHeight;


    //     console.log('drawEdgeEllipse');
    //     console.log(centerCol);
    //     console.log(cellWidth);
    //     console.log(centerX);
    //     console.log(radiusXPixels);

    //     ctx.beginPath();
    //     ctx.ellipse(centerX, centerY, radiusXPixels, radiusYPixels, 0, 0, 2 * Math.PI);
        
    //     if (fill) {
    //         ctx.fillStyle = fillColor;
    //         ctx.fill();
    //     }

    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawEdgePolygon({ ctx, points, cellWidth, cellHeight, lineColor, lineWidth, fill = false, fillColor = 'black' }) {
    //     if (points.length < 3) return;

    //     ctx.beginPath();
    //     const startX = (points[0].col + 0.5) * cellWidth;
    //     const startY = (points[0].row + 0.5) * cellHeight;
    //     ctx.moveTo(startX, startY);

    //     for (let i = 1; i < points.length; i++) {
    //         const x = (points[i].col + 0.5) * cellWidth;
    //         const y = (points[i].row + 0.5) * cellHeight;
    //         ctx.lineTo(x, y);
    //     }

    //     ctx.closePath();

    //     if (fill) {
    //         ctx.fillStyle = fillColor;
    //         ctx.fill();
    //     }

    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }


    static createMethodSpecificParams(method, points, options) {

        console.log('createMethodSpecificParams');
        console.log(method);

        switch (method) {
            case GridDrawMethod.drawEdgeLine:
            case GridDrawMethod.drawEdgeRect:
                if (points.length < 2) return {};
                const lcp = points.slice(-2);
                return {
                    startRow: lcp[0].row,
                    startCol: lcp[0].col,
                    endRow: lcp[lcp.length - 1].row,
                    endCol: lcp[lcp.length - 1].col,
                    fill: options.fill || false,
                    fillColor: options.fillColor || 'black',
                };
            case GridDrawMethod.drawEdgeEllipse:                
                const [minRow, maxRow] = this.getMinMax(points, 'row');
                const [minCol, maxCol] = this.getMinMax(points, 'col');
                const centerRow = (minRow + maxRow) / 2;
                const centerCol = (minCol + maxCol) / 2;
                const radiusX = (maxCol - minCol) / 2;
                const radiusY = (maxRow - minRow) / 2;
                return { centerRow, centerCol, radiusX, radiusY };
            case GridDrawMethod.drawEdgeArc:
                if (points.length < 3) return {};
                const ccp = points.slice(-3);
                const center = GridDrawMethod.calculateArcCenter(ccp[0], ccp[Math.floor(ccp.length / 2)], ccp[ccp.length - 1]);
                const radius = GridDrawMethod.calculateDistance(center, ccp[0]);
                const startAngle = Math.atan2(ccp[0].row - center.row, ccp[0].col - center.col);
                const endAngle = Math.atan2(ccp[ccp.length - 1].row - center.row, ccp[ccp.length - 1].col - center.col);
                return { centerRow: center.row, centerCol: center.col, radius, startAngle, endAngle };
            case GridDrawMethod.drawEdgeQuadraticCurve:
            case GridDrawMethod.drawEdgeQuadraticBezierCurve:
                if (points.length < 3) return {};
                const qcp = points.slice(-3);
                return {
                    startRow: qcp[0].row,
                    startCol: qcp[0].col,
                    controlRow: qcp[Math.floor(qcp.length / 2)].row,
                    controlCol: qcp[Math.floor(qcp.length / 2)].col,
                    endRow: qcp[qcp.length - 1].row,
                    endCol: qcp[qcp.length - 1].col
                };
            case GridDrawMethod.drawEdgeBezierCurve:
            case GridDrawMethod.drawEdgeCubicCurve:
                if (points.length < 4) return {};
                const bcp = points.slice(-3);
                return {
                    startRow: bcp[0].row,
                    startCol: bcp[0].col,
                    control1Row: bcp[Math.floor(bcp.length / 3)].row,
                    control1Col: bcp[Math.floor(bcp.length / 3)].col,
                    control2Row: bcp[Math.floor(bcp.length * 2 / 3)].row,
                    control2Col: bcp[Math.floor(bcp.length * 2 / 3)].col,
                    endRow: bcp[bcp.length - 1].row,
                    endCol: bcp[bcp.length - 1].col
                };
            case GridDrawMethod.drawEdgePolygon:
                return { points };
            case GridDrawMethod.drawBSpline:
                return {
                    points,
                    degree: options.degree || 3,
                    numSegments: options.numSegments || 100,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                };
            case GridDrawMethod.drawHermiteSpline:
                return {
                    points,
                    tangents: options.tangents || null,
                    numSegments: options.numSegments || 16,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                };
            case GridDrawMethod.drawCardinalSpline:
                return {
                    points,
                    tension: options.tension || 0.5,
                    numSegments: options.numSegments || 16,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                };
            case GridDrawMethod.drawNURBS:
                return {
                    points,
                    weights: options.weights || points.map(() => 1),
                    degree: options.degree || 3,
                    numSegments: options.numSegments || 100,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                };
            default:
                console.error('Unsupported edge method:', method);
                return {};
        }

    }

    static calculateArcCenter(startCell, midCell, endCell) {
        // Simple circle center calculation, can be improved for better accuracy
        const x1 = startCell.col, y1 = startCell.row;
        const x2 = midCell.col, y2 = midCell.row;
        const x3 = endCell.col, y3 = endCell.row;

        const ma = (y2 - y1) / (x2 - x1);
        const mb = (y3 - y2) / (x3 - x2);

        const centerX = (ma * mb * (y1 - y3) + mb * (x1 + x2) - ma * (x2 + x3)) / (2 * (mb - ma));
        const centerY = -1 / ma * (centerX - (x1 + x2) / 2) + (y1 + y2) / 2;

        return { row: Math.round(centerY), col: Math.round(centerX) };
    }

    static calculateDistance(cell1, cell2) {
        return Math.sqrt(Math.pow(cell1.row - cell2.row, 2) + Math.pow(cell1.col - cell2.col, 2));
    }    
    

    static drawEdge(params) {

        console.log('params');
        console.log(params);
        
        const { drawMethod = GridDrawMethod.drawEdgeLine } = params;
        drawMethod(params);
    }

    static drawEdgeLine({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1 }) {
        
        console.log('drawEdgeLine');
        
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

    static drawEdgeArc({ ctx, centerRow, centerCol, radius, startAngle, endAngle, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1, fill = false, fillColor = 'black' }) {
        
        console.log('drawEdgeArc');
        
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

    //二次曲線
    static drawEdgeQuadraticCurve({ ctx, startRow, startCol, controlRow, controlCol, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1 }) {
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

    //三次曲線
    static drawEdgeCubicCurve({ ctx, startRow, startCol, control1Row, control1Col, control2Row, control2Col, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1 }) {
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

    //二次ベジェ
    static drawEdgeQuadraticBezierCurve({ ctx, startRow, startCol, controlRow, controlCol, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1 }) {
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
    
    //三次ベジェ
    static drawEdgeBezierCurve({ ctx, startRow, startCol, control1Row, control1Col, control2Row, control2Col, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1 }) {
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

    static drawEdgeRect({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1, fill = false, fillColor = 'black' }) {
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

    static drawEdgeEllipse({ ctx, centerRow, centerCol, radiusX, radiusY, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1, fill = false, fillColor = 'black' }) {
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

    static drawEdgePolygon({ ctx, points, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1, fill = false, fillColor = 'black' }) {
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




    static drawBSpline({ ctx, points, degree = 3, numSegments = 100, lineColor = 'blue', lineWidth = 2 }) {
        const n = points.length - 1;
        const knots = [];
    
        // Generate knot vector
        for (let i = 0; i <= points.length + degree; i++) {
            if (i < degree) {
                knots.push(0);
            } else if (i <= points.length) {
                knots.push(i - degree);
            } else {
                knots.push(points.length - degree + 1);
            }
        }
    
        function bspline(t) {
            let x = 0;
            let y = 0;
    
            for (let i = 0; i <= n; i++) {
                const coeff = N(i, degree, t);
                x += coeff * points[i][0];
                y += coeff * points[i][1];
            }
    
            return [x, y];
        }
    
        function N(i, d, t) {
            if (d === 0) {
                return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
            } else {
                const w1 = (t - knots[i]) / (knots[i + d] - knots[i]);
                const w2 = (knots[i + d + 1] - t) / (knots[i + d + 1] - knots[i + 1]);
                return (isNaN(w1 * N(i, d - 1, t)) ? 0 : w1 * N(i, d - 1, t)) +
                       (isNaN(w2 * N(i + 1, d - 1, t)) ? 0 : w2 * N(i + 1, d - 1, t));
            }
        }
    
        ctx.beginPath();
        let [x0, y0] = bspline(knots[degree]);
        ctx.moveTo(x0, y0);
    
        for (let i = 1; i <= numSegments; i++) {
            const t = (i * (knots[n + 1] - knots[degree])) / numSegments + knots[degree];
            const [x, y] = bspline(t);
            ctx.lineTo(x, y);
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
    //エルミート
    static drawHermiteSpline({ ctx, points, tangents = null, numSegments = 16, lineColor = 'blue', lineWidth = 2 }) {
        if (!tangents) {
            tangents = points.map((p, i) => (i === 0 || i === points.length - 1) ? [0, 0] : [(points[i + 1][0] - points[i - 1][0]) / 2, (points[i + 1][1] - points[i - 1][1]) / 2]);
        }
    
        const splinePoints = hermiteSpline(points, tangents, numSegments);
    
        function hermiteSpline(points, tangents, numSegments) {
            const result = [];
            for (let i = 0; i < points.length - 1; i++) {
                const p0 = points[i];
                const p1 = points[i + 1];
                const t0 = tangents[i];
                const t1 = tangents[i + 1];
    
                for (let t = 0; t <= numSegments; t++) {
                    const s = t / numSegments;
                    const s2 = s * s;
                    const s3 = s2 * s;
    
                    const h00 = 2 * s3 - 3 * s2 + 1;
                    const h10 = s3 - 2 * s2 + s;
                    const h01 = -2 * s3 + 3 * s2;
                    const h11 = s3 - s2;
    
                    const x = h00 * p0[0] + h10 * t0[0] + h01 * p1[0] + h11 * t1[0];
                    const y = h00 * p0[1] + h10 * t0[1] + h01 * p1[1] + h11 * t1[1];
    
                    result.push([x, y]);
                }
            }
            return result;
        }
    
        ctx.beginPath();
        ctx.moveTo(splinePoints[0][0], splinePoints[0][1]);
        for (let i = 1; i < splinePoints.length; i++) {
            ctx.lineTo(splinePoints[i][0], splinePoints[i][1]);
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    //カーディナル
    static drawCardinalSpline({ ctx, points, tension = 0.5, numSegments = 16, lineColor = 'blue', lineWidth = 2 }) {
        const splinePoints = cardinalSpline(points, tension, numSegments);
    
        function cardinalSpline(points, tension, numSegments) {
            const result = [];
            for (let i = 0; i < points.length - 1; i++) {
                const p0 = i > 0 ? points[i - 1] : points[i];
                const p1 = points[i];
                const p2 = points[i + 1];
                const p3 = i !== points.length - 2 ? points[i + 2] : points[i + 1];
    
                for (let t = 0; t <= numSegments; t++) {
                    const s = t / numSegments;
                    const s2 = s * s;
                    const s3 = s2 * s;
    
                    const m1 = [
                        tension * (p2[0] - p0[0]),
                        tension * (p2[1] - p0[1])
                    ];
                    const m2 = [
                        tension * (p3[0] - p1[0]),
                        tension * (p3[1] - p1[1])
                    ];
    
                    const a = 2 * s3 - 3 * s2 + 1;
                    const b = s3 - 2 * s2 + s;
                    const c = s3 - s2;
                    const d = -2 * s3 + 3 * s2;
    
                    const x = a * p1[0] + b * m1[0] + c * m2[0] + d * p2[0];
                    const y = a * p1[1] + b * m1[1] + c * m2[1] + d * p2[1];
    
                    result.push([x, y]);
                }
            }
            return result;
        }
    
        ctx.beginPath();
        ctx.moveTo(splinePoints[0][0], splinePoints[0][1]);
        for (let i = 1; i < splinePoints.length; i++) {
            ctx.lineTo(splinePoints[i][0], splinePoints[i][1]);
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
        
    //NURBS
    static drawNURBS({ ctx, points, weights, degree = 3, numSegments = 100, lineColor = 'blue', lineWidth = 2 }) {
        const n = points.length - 1;
        const m = n + degree + 1;
        const knots = [];
    
        // Generate knot vector
        for (let i = 0; i <= m; i++) {
            if (i <= degree) {
                knots.push(0);
            } else if (i >= m - degree) {
                knots.push(n - degree + 1);
            } else {
                knots.push(i - degree);
            }
        }
    
        function N(i, k, t) {
            if (k === 0) {
                return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
            } else {
                const den1 = knots[i + k] - knots[i];
                const den2 = knots[i + k + 1] - knots[i + 1];
                const a = den1 !== 0 ? (t - knots[i]) / den1 : 0;
                const b = den2 !== 0 ? (knots[i + k + 1] - t) / den2 : 0;
                return a * N(i, k - 1, t) + b * N(i + 1, k - 1, t);
            }
        }
    
        ctx.beginPath();
    
        for (let s = 0; s <= numSegments; s++) {
            const t = (s / numSegments) * (knots[n + 1] - knots[degree]) + knots[degree];
            let x = 0;
            let y = 0;
            let w = 0;
            for (let i = 0; i <= n; i++) {
                const basis = N(i, degree, t) * weights[i];
                x += basis * points[i][0];
                y += basis * points[i][1];
                w += basis;
            }
            if (s === 0) {
                ctx.moveTo(x / w, y / w);
            } else {
                ctx.lineTo(x / w, y / w);
            }
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    

}





