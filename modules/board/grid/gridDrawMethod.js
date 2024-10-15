// GridDrawMethod.js




export class GridDrawMethod {


    //#region drawCell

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

    //#endregion drawCell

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
        if (!method) {
            console.error("Method is undefined in createMethodSpecificParams", options);
            return { isReadyToDraw: false };
        }
        console.log('createMethodSpecificParams');
        console.log(method);

        switch (method) {
            case GridDrawMethod.drawEdgeLine:{

                console.log('drawEdgeLine if前');
                
                if (points.length < 2) return {};
                
                console.log('drawEdgeLine if後');
                console.table(points);

                const cp = points.slice(-2);

                return {
                    startRow: cp[0].row,
                    startCol: cp[0].col,
                    endRow: cp[1].row,
                    endCol: cp[1].col,
                    isReadyToDraw: true
                };
            }

            case GridDrawMethod.drawEdgeRect:{                
                if (points.length < 2) return {};
                return {
                    startRow: points[0].row,
                    startCol: points[0].col,
                    endRow: points[points.length - 1].row,
                    endCol: points[points.length - 1].col,
                    isReadyToDraw: true,
                    fill: options.fill || false,
                    fillColor: options.fillColor || 'black',
                };
            }
            case GridDrawMethod.drawEdgeEllipse:{
                const [minRow, maxRow] = GridDrawMethod.getMinMax(points, 'row');
                const [minCol, maxCol] = GridDrawMethod.getMinMax(points, 'col');
                const centerRow = (minRow + maxRow) / 2;
                const centerCol = (minCol + maxCol) / 2;
                const radiusX = (maxCol - minCol) / 2;
                const radiusY = (maxRow - minRow) / 2;
                return { 
                    centerRow,
                    centerCol,
                    radiusX,
                    radiusY,
                    isReadyToDraw: true
                };
            }
            case GridDrawMethod.drawEdgeArc:{
                if (points.length < 3) return {};

                const cp = points.slice(-3);
                // const sp = options.lastDrawingCell || cp[0];
                // const center = GridDrawMethod.calculateArcCenter(sp, cp[1], cp[2]);

                const sp = options.lastDrawingCell || cp[0];
                const center = GridDrawMethod.calculateCircleFromDiameter(sp, cp[2]);

                const radius = GridDrawMethod.calculateDistance(center, sp);

                // console.log('GridDrawMethod.drawEdgeArc');
                // console.log('center', center);
                // console.log('radius', radius);

                // //console.log(points);
                // console.table(points);                                
                // console.log(cp);

                const startAngle = Math.atan2(sp.row - center.row, sp.col - center.col);
                const endAngle = Math.atan2(cp[2].row - center.row, cp[2].col - center.col);
                
                return {
                    centerRow: center.row,
                    centerCol: center.col,
                    radius,
                    startAngle,
                    endAngle,
                    isReadyToDraw: true
                };
            }
            case GridDrawMethod.drawEdgeQuadraticCurve:
            case GridDrawMethod.drawEdgeQuadraticBezierCurve:{
                // if (points.length < 3) return {};
                // if(options.lastDrawingCellIndex)return{}
                // if(points.length - options.lastDrawingCellIndex < 2)return{}
                // const cp = points.slice(-3);
                // const sp = options.lastDrawingCell || cp[0];
                // return {
                //     startRow: sp.row,
                //     startCol: sp.col,
                //     controlRow: cp[1].row,
                //     controlCol: cp[1].col,
                //     endRow: cp[2].row,
                //     endCol: cp[2].col
                // };

                if (points.length < 3) return {};                
                let startPoint, controlPoint, endPoint;        
                if (options.lastDrawingCellIndex) {
                    // 前回の描画から新しい点が十分に追加されているか確認
                    // if (points.length - options.lastDrawingCellIndex < 2) return {};
                    
                    // console.log('drawEdgeQuadraticBezierCurve');
                    // console.log('options.segmentCount', options.segmentCount);
                    // console.log('points.length', points.length);
                    // console.log('options.lastDrawingCellIndex', options.lastDrawingCellIndex);

                    const newPointsCount = points.length -1 - options.lastDrawingCellIndex;


                    if (newPointsCount < options.segmentCount) {
                        console.log('Not enough new points');
                        console.log('options.segmentCount', options.segmentCount);
                        console.log('points.length', points.length);
                        console.log('options.lastDrawingCellIndex', options.lastDrawingCellIndex);

                        return {
                          isReadyToDraw: false,
                          reason: 'Not enough new points'
                        };
                    }

                    const cp = points.slice(-(newPointsCount+1));
                    startPoint = options.lastDrawingCell || points[options.lastDrawingCellIndex] || cp[0];
                    controlPoint = cp[Math.floor(cp.length / 2)];      
                    //controlPoint = cp[cp.length - 2];                                        
                    endPoint = cp[cp.length - 1];                   

                    // console.log('cp', cp);
                    // console.log('newPointsCount', newPointsCount);
                    // console.log('startPoint', startPoint);
                    // console.log('controlPoint', controlPoint);
                    // console.log('endPoint', endPoint);
                    

                    // startPoint = options.lastDrawingCell || points[options.lastDrawingCellIndex];
                    // //controlPoint = points[Math.floor(points.length / 2)];
                    // controlPoint = points[points.length - 2];                    
                    // endPoint = points[points.length - 1];
                } else {

                    console.log('初回描画時や lastDrawingCellIndex が設定されていない場合');
                    console.log('lastDrawingCellIndex', options.lastDrawingCellIndex);

                    // 初回描画時や lastDrawingCellIndex が設定されていない場合
                    const cp = points.slice(-3);
                    startPoint = options.lastDrawingCell || cp[0];
                    controlPoint = cp[1];
                    endPoint = cp[2];
                }
            
                return {
                    startRow: startPoint.row,
                    startCol: startPoint.col,
                    controlRow: controlPoint.row,
                    controlCol: controlPoint.col,
                    endRow: endPoint.row,
                    endCol: endPoint.col,
                    isReadyToDraw: true
                };                
            }
            case GridDrawMethod.drawEdgeBezierCurve:
            case GridDrawMethod.drawEdgeCubicCurve:
                if (points.length < 4) return {};
                const bcp = points.slice(-4);
                return {
                    startRow: bcp[0].row,
                    startCol: bcp[0].col,
                    control1Row: bcp[1].row,
                    control1Col: bcp[1].col,
                    control2Row: bcp[2].row,
                    control2Col: bcp[2].col,
                    endRow: bcp[3].row,
                    endCol: bcp[3].col,
                    isReadyToDraw: true
                };
            case GridDrawMethod.drawEdgePolygon:
                return {
                    points,
                    isReadyToDraw: true
                 };
            case GridDrawMethod.drawBSpline:
                return {
                    points,
                    degree: options.degree || 3,
                    numSegments: options.numSegments || 10,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                    isReadyToDraw: true
                };
            case GridDrawMethod.drawHermiteSpline:
                return {
                    points,
                    tangents: options.tangents || null,
                    numSegments: options.numSegments || 16,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                    isReadyToDraw: true
                };
            case GridDrawMethod.drawCardinalSpline:
                return {
                    points,
                    tension: options.tension || 0.5,
                    numSegments: options.numSegments || 16,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                    isReadyToDraw: true
                };
            case GridDrawMethod.drawNURBS:
                return {
                    points,
                    weights: options.weights || points.map(() => 1),
                    degree: options.degree || 3,
                    numSegments: options.numSegments || 10,
                    lineColor: options.lineColor || 'blue',
                    lineWidth: options.lineWidth || 2,
                    isReadyToDraw: true
                };
            default:
                console.error('Unsupported edge method:', method);
                return {};
        }

    }

    static getMinMax(points, prop) {
        const values = points.map(p => p[prop]);
        return [Math.min(...values), Math.max(...values)];
    }


    //#region 円と円周

    //2つの直線の垂直二等分線の交点を計算して円の中心を求めています。
    // static calculateArcCenter(startCell, midCell, endCell) {
    //     // Simple circle center calculation, can be improved for better accuracy
    //     const x1 = startCell.col, y1 = startCell.row;
    //     const x2 = midCell.col, y2 = midCell.row;
    //     const x3 = endCell.col, y3 = endCell.row;

    //     //傾き
    //     const ma = (y2 - y1) / (x2 - x1);
    //     const mb = (y3 - y2) / (x3 - x2);

    //     const centerX = (ma * mb * (y1 - y3) + mb * (x1 + x2) - ma * (x2 + x3)) / (2 * (mb - ma));
    //     const centerY = -1 / ma * (centerX - (x1 + x2) / 2) + (y1 + y2) / 2;

    //     return { row: centerY, col: centerX };
    //     //return { row: Math.round(centerY), col: Math.round(centerX) };
    // }

    //2つの直線の垂直二等分線の交点を計算して円の中心を求めています。
    //ゼロ除算対応
    // static calculateArcCenter(startCell, midCell, endCell) {
    //     const x1 = startCell.col, y1 = startCell.row;
    //     const x2 = midCell.col, y2 = midCell.row;
    //     const x3 = endCell.col, y3 = endCell.row;
    
    //     // 傾きを計算
    //     const ma = (x2 - x1) !== 0 ? (y2 - y1) / (x2 - x1) : Number.MAX_VALUE; // x2 - x1 が 0 の場合に非常に大きな値を代入
    //     const mb = (x3 - x2) !== 0 ? (y3 - y2) / (x3 - x2) : Number.MAX_VALUE; // x3 - x2 が 0 の場合に非常に大きな値を代入
    
    //     // 分母が 0 になる場合の処理
    //     if (Math.abs(mb - ma) < 1e-10) {
    //         // mb - ma がゼロに非常に近い場合、特殊なケース（平行な場合など）
    //         // ここでは円の中心を単純に平均点にする
    //         const centerX = (x1 + x2 + x3) / 3;
    //         const centerY = (y1 + y2 + y3) / 3;
    //         return { row: centerY, col: centerX };
    //     }
    
    //     // 円の中心を計算
    //     const centerX = (ma * mb * (y1 - y3) + mb * (x1 + x2) - ma * (x2 + x3)) / (2 * (mb - ma));
    //     const centerY = -1 / ma * (centerX - (x1 + x2) / 2) + (y1 + y2) / 2;
    
    //     return { row: centerY, col: centerX };
    // }    

    static calculateArcCenter(startCell, midCell, endCell) {
        const x1 = startCell.col, y1 = startCell.row;
        const x2 = midCell.col, y2 = midCell.row;
        const x3 = endCell.col, y3 = endCell.row;
    
        const a = x1 - x2;
        const b = y1 - y2;
        const c = x1 - x3;
        const d = y1 - y3;
    
        const e = ((x1 ** 2 - x2 ** 2) + (y1 ** 2 - y2 ** 2)) / 2.0;
        const f = ((x1 ** 2 - x3 ** 2) + (y1 ** 2 - y3 ** 2)) / 2.0;
    
        const denominator = a * d - b * c;
    
        if (Math.abs(denominator) < 1e-10) {
            // 3点がほぼ一直線上にある場合、中心を平均点とする
            const centerX = (x1 + x2 + x3) / 3;
            const centerY = (y1 + y2 + y3) / 3;
            return { row: centerY, col: centerX };
        }
    
        const centerX = (d * e - b * f) / denominator;
        const centerY = (-c * e + a * f) / denominator;
    
        return { row: centerY, col: centerX };
    }

    //3点が円周上
    static calculateArcCenter3p(startCell, midCell, endCell) {
        // 3点の座標
        const x1 = startCell.col, y1 = startCell.row;
        const x2 = midCell.col, y2 = midCell.row;
        const x3 = endCell.col, y3 = endCell.row;
    
        // 分母の計算
        const denominator = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
    
        // 分母が 0 の場合（点が一直線上にある場合）は中心を計算できない
        if (Math.abs(denominator) < 1e-10) {
            throw new Error("3点は一直線上にあるため、円を定義できません。");
        }
    
        // 中心の x 座標 (h) の計算
        const h = (
            (x2 * x2 + y2 * y2) * (y1 - y3) +
            (x1 * x1 + y1 * y1) * (y3 - y2) +
            (x3 * x3 + y3 * y3) * (y2 - y1)
        ) / denominator;
    
        // 中心の y 座標 (k) の計算
        const k = (
            (x2 * x2 + y2 * y2) * (x3 - x1) +
            (x1 * x1 + y1 * y1) * (x2 - x3) +
            (x3 * x3 + y3 * y3) * (x1 - x2)
        ) / denominator;
    
        // 結果を返す
        return { row: k, col: h };
    }

    //円を2点定義。2点は直径の両端
    static calculateCircleFromDiameter(point1, point2) {
        // 2点の座標
        const x1 = point1.col, y1 = point1.row;
        const x2 = point2.col, y2 = point2.row;
    
        // 円の中心を計算（2点の中点）
        const centerX = (x1 + x2) / 2;
        const centerY = (y1 + y2) / 2;
    
        // 半径を計算（2点間の距離の半分）
        const radius = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / 2;
    
        // 結果を返す
        return {row: centerY, col: centerX};
    }

    static calculateDistance(cell1, cell2) {

        // console.log('cell1', cell1);
        // console.log('cell2', cell2);        
        // console.log('Math.pow(cell1.row - cell2.row, 2', Math.pow(cell1.row - cell2.row, 2));
        // console.log('Math.pow(cell1.col - cell2.col, 2)',Math.pow(cell1.col - cell2.col, 2));
        // console.log('Math.sqrt(Math.pow(cell1.row - cell2.row, 2) + Math.pow(cell1.col - cell2.col, 2))', Math.sqrt(Math.pow(cell1.row - cell2.row, 2) + Math.pow(cell1.col - cell2.col, 2)));

        return Math.sqrt(Math.pow(cell1.row - cell2.row, 2) + Math.pow(cell1.col - cell2.col, 2));
    }    

    //#endregion 円と円周
    
    static drawEdge(params) {

        console.log('params');
        console.log(params);
        
        const { edgeMethod = GridDrawMethod.drawEdgeLine } = params;
        edgeMethod(params);


        // なんかぐちゃぐちゃしてたら以下の操作消えた
        //drawMethodにedgeMethod代入するのはbaseParams作るときにやってる
        // const { edgeMethod = GridDrawMethod.drawEdgeLine } = params;
        // edgeMethod(params);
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

        // console.log('centerCol', centerCol, centerRow);
        // console.log('cellWidth', cellWidth, cellHeight);                
        // console.log('centerX', centerX, centerY);
        // console.log(radiusPixels);
        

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

    static drawEdgeRect({ ctx, startRow, startCol, endRow, endCol, cellWidth, cellHeight, lineColor = 'black', lineWidth = 1, fill = false, fillColor = 'black' }) {
        
        console.log('drawEdgeRect');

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


    // static drawBSpline({ ctx, points, cellWidth, cellHeight, degree = 3, numSegments = 100, lineColor = 'blue', lineWidth = 2 }) {
    //     const n = points.length - 1;
    //     const knots = [];
    //     const m = n + degree + 1;
    
    //     // ノットベクトルの生成
    //     for (let i = 0; i <= m; i++) {
    //         if (i <= degree) {
    //             knots.push(0);
    //         } else if (i <= n) {
    //             knots.push(i - degree);
    //         } else {
    //             knots.push(n - degree + 1);
    //         }
    //     }    
    
    //     function bspline(t) {
    //         let x = 0;
    //         let y = 0;
    
    //         for (let i = 0; i <= n; i++) {
    //             const coeff = N(i, degree, t);
    //             x += coeff * points[i][0];
    //             y += coeff * points[i][1];
    //         }
    
    //         return [x, y];
    //     }
    
    //     function N(i, d, t) {
    //         if (d === 0) {
    //             return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
    //         } else {
    //             const denom1 = knots[i + d] - knots[i];
    //             const denom2 = knots[i + d + 1] - knots[i + 1];
    //             let term1 = 0, term2 = 0;
    
    //             if (denom1 !== 0) {
    //                 term1 = (t - knots[i]) / denom1 * N(i, d - 1, t);
    //             }
    //             if (denom2 !== 0) {
    //                 term2 = (knots[i + d + 1] - t) / denom2 * N(i + 1, d - 1, t);
    //             }
    //             return term1 + term2;
    //         }
    //     }
    
    //     ctx.beginPath();
    //     const tmin = knots[degree];
    //     const tmax = knots[knots.length - degree - 1];
    //     let [x0, y0] = bspline(tmin);

    //     console.log('bspline');
    //     console.log('knots', knots);        
    //     console.log('x,y', x0, y0);

    //     ctx.moveTo(x0, y0);
    
    //     for (let i = 1; i <= numSegments; i++) {
    //         const t = tmin + (i / numSegments) * (tmax - tmin);
    //         const [x, y] = bspline(t);
    //         ctx.lineTo(x * cellWidth, y * cellHeight);
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // static drawBSpline({ ctx, points, cellWidth, cellHeight, degree = 3, numSegments = 100, lineColor = 'blue', lineWidth = 2 }) {
    //     const n = points.length - 1;
    //     const knots = [];
    
    //     // Generate knot vector
    //     for (let i = 0; i <= points.length + degree; i++) {
    //         if (i < degree) {
    //             knots.push(0);
    //         } else if (i <= points.length) {
    //             knots.push(i - degree);
    //         } else {
    //             knots.push(points.length - degree + 1);
    //         }
    //     }
    
    //     function bspline(t) {
    //         let x = 0;
    //         let y = 0;
    
    //         for (let i = 0; i <= n; i++) {
    //             const coeff = N(i, degree, t);
    //             x += coeff * points[i][0];
    //             y += coeff * points[i][1];
    //         }
    
    //         return [x, y];
    //     }
    
    //     function N(i, d, t) {
    //         if (d === 0) {
    //             return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
    //         } else {
    //             const w1 = (t - knots[i]) / (knots[i + d] - knots[i]);
    //             const w2 = (knots[i + d + 1] - t) / (knots[i + d + 1] - knots[i + 1]);
    //             return (isNaN(w1 * N(i, d - 1, t)) ? 0 : w1 * N(i, d - 1, t)) +
    //                    (isNaN(w2 * N(i + 1, d - 1, t)) ? 0 : w2 * N(i + 1, d - 1, t));
    //         }
    //     }
    
    //     ctx.beginPath();
    //     let [x0, y0] = bspline(knots[degree]);


    //     console.log('bspline');
    //     console.log('knots', knots);        
    //     console.log('x,y', x0, y0);

    //     ctx.moveTo(x0 * cellWidth, y0 * cellHeight);
    
    //     for (let i = 1; i <= numSegments; i++) {
    //         const t = (i * (knots[n + 1] - knots[degree])) / numSegments + knots[degree];
    //         const [x, y] = bspline(t);
    //         ctx.lineTo(x * cellWidth, y * cellHeight);
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }
        
    // static drawBSpline({ ctx, points, cellWidth, cellHeight, degree = 3, numSegments = 100, lineColor = 'blue', lineWidth = 2 }) {
    //     const n = points.length - 1;
    //     const d = degree;
    //     const k = d + 1;
    //     const m = n + k + 1; // ノットベクトルの総数
    
    //     // ノットベクトルの生成
    //     const knots = [];
    //     for (let i = 0; i < m; i++) {
    //         knots.push(i);
    //     }
    
    //     // Bスプライン基底関数
    //     function N(i, k, t) {
    //         if (k === 1) {
    //             return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
    //         } else {
    //             const denom1 = knots[i + k - 1] - knots[i];
    //             const denom2 = knots[i + k] - knots[i + 1];
    //             let al = 0;
    //             let ar = 0;
    //             if (denom1 !== 0) {
    //                 al = ((t - knots[i]) / denom1) * N(i, k - 1, t);
    //             }
    //             if (denom2 !== 0) {
    //                 ar = ((knots[i + k] - t) / denom2) * N(i + 1, k - 1, t);
    //             }
    //             return al + ar;
    //         }
    //     }
    
    //     // Bスプライン曲線の計算
    //     function bspline(t) {
    //         let x = 0;
    //         let y = 0;
    
    //         for (let i = 0; i <= n; i++) {
    //             const coeff = N(i, k, t);
    //             x += coeff * points[i][0];
    //             y += coeff * points[i][1];
    //         }
    
    //         return [x, y];
    //     }
    
    //     // t の範囲を設定
    //     const tStart = knots[k - 1];
    //     const tEnd = knots[m - k];
    //     const tIncrement = (tEnd - tStart) / numSegments;
    
    //     ctx.beginPath();
    //     const [x0, y0] = bspline(tStart);
    //     ctx.moveTo(x0 * cellWidth, y0 * cellHeight);
    
    //     for (let i = 1; i <= numSegments; i++) {
    //         const t = tStart + i * tIncrement;
    //         const [x, y] = bspline(t);
    //         ctx.lineTo(x * cellWidth, y * cellHeight);
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }
    
    static drawBSpline({ ctx, points, cellWidth, cellHeight, degree = 3, numSegments = 10, lineColor = 'blue', lineWidth = 2 }) {
        const n = Math.floor(points.length - 1);  // 整数化
        const knots = [];
        const m = Math.floor(n + degree + 1);  // 整数化
    
        // ノットベクトルの生成
        for (let i = 0; i <= m; i++) {
            if (i <= degree) {
                knots.push(0);
            } else if (i <= n) {
                knots.push(Math.floor(i - degree));  // 整数化
            } else {
                knots.push(Math.floor(n - degree + 1));  // 整数化
            }
        }    
    
        function bspline(t) {
            let x = 0;
            let y = 0;
    
            for (let i = 0; i <= n; i++) {
                const coeff = N(Math.floor(i), degree, t);  // 整数化

                // console.log('coeff', coeff);
                // console.table(points);

                x += coeff * points[Math.floor(i)].col;  // 整数化
                y += coeff * points[Math.floor(i)].row;  // 整数化

                // console.log('x', x);
                // console.log('y', y);
            }
    
            return [x, y];
        }
    
        function N(i, d, t) {
            i = Math.floor(i);  // 整数化
            d = Math.floor(d);  // 整数化
    
            if (d === 0) {
                return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
            } else {
                const denom1 = knots[i + d] - knots[i];
                const denom2 = knots[i + d + 1] - knots[i + 1];
                let term1 = 0, term2 = 0;
    
                if (denom1 !== 0) {
                    term1 = ((t - knots[i]) / denom1) * N(i, d - 1, t);
                }
                if (denom2 !== 0) {
                    term2 = ((knots[i + d + 1] - t) / denom2) * N(i + 1, d - 1, t);
                }
                return term1 + term2;
            }
        }
    
        ctx.beginPath();
        const tmin = Math.floor(knots[degree]);  // 整数化
        const tmax = Math.floor(knots[knots.length - degree - 1]);  // 整数化
        let [x0, y0] = bspline(tmin);
    
        console.log('bspline');
        console.log('knots', knots);        
        console.log('x0,y0', x0, y0);
    
        ctx.moveTo(Math.floor(x0 * cellWidth), Math.floor(y0 * cellHeight));  // 整数化
    
        for (let i = 1; i < numSegments; i++) {
            const t = tmin + (i / numSegments) * (tmax - tmin);
            const [x, y] = bspline(t);

            console.log('x,y', x, y);
            ctx.lineTo(Math.floor(x * cellWidth), Math.floor(y * cellHeight));  // 整数化
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
        


    //#region Spline

    // Bスプライン曲線を描画する関数
    // static drawBSpline({ctx, points, cellWidth, cellHeight, degree = 3, numSegments = 10, lineColor = 'blue', lineWidth = 2}) {
    //     // 制御点を Vector インスタンスに変換
    //     //let spline_cp = points.map(p => new Vector(p[0], p[1]));
    //     let spline_cp = points.map(p => new Vector(p.col, p.row));

    //     // 解像度を計算
    //     const resolution = 1.0 / numSegments;

    //     // 既存の PxSpline 関数を使用してスプライン曲線上の点を計算
    //     const splinePoints = GridDrawMethod.PxSpline(spline_cp, degree, resolution);

    //     console.table(splinePoints);

    //     // Canvas に描画
    //     ctx.beginPath();
    //     if (splinePoints.length > 0) {
    //         // 最初の点に移動
    //         ctx.moveTo(splinePoints[0].x*cellWidth, splinePoints[0].y*cellHeight);

    //         // 残りの点を結ぶ
    //         for (let i = 1; i < splinePoints.length; i++) {
    //             ctx.lineTo(splinePoints[i].x*cellWidth, splinePoints[i].y*cellHeight);
    //         }
    //     }

    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // 標準Bスプライン（新版）
    static PxSpline(spline_cp, degree, resolution) {
        let d = degree;
        let knots = GridDrawMethod.make_knots_b(spline_cp, degree);
        return GridDrawMethod.PxSplineWithKnots(spline_cp, knots, degree, resolution);
    }

    static PxSplineWithKnots(spline_cp, knots, degree, resolution) {
        let n = spline_cp.length;
        let d = degree;
        let k = d + 1;
        let m = n + d + 1; // ノットの個数

        let ret = [];
        for (let t = knots[d]; t < knots[m - d - 1]; t += resolution) {
            let v = GridDrawMethod.Bx(spline_cp, knots, k, t);
            ret.push(v);
        }

        // ノットの終端値 t = knots[m - d - 1] を追加する場合
        // let v = Bx(spline_cp, knots, k, knots[m - d - 1]);
        // ret.push(v);

        return ret;
    }

    // ノットベクトルの生成
    static make_knots_b(spline_cp, degree) {
        let n = spline_cp.length;
        let d = degree;
        let m = n + d + 1;

        let knots = [];
        for (let i = 0; i < m; i++) {
            knots[i] = i;
        }
        return knots;
    }

    static Bx(spline_cp, knots, degree, t) {
        degree = Math.floor(degree); 
        let sum = new Vector(0, 0);
        for (let i = 0; i < spline_cp.length; i++) {
            let v = spline_cp[i].copy();
            let val = GridDrawMethod.Nik(knots, i, degree, t);

            console.log('v前', v);
            console.log('val前', val);

            v.mult(val);

            console.log('v後', v);
            console.log('val後', val);

            sum.add(v);
        }
        return sum;
    }

    // static Nik(knots, i, k, t) {
    //     if (k === 1) {
    //         // 特別に最終区間の処理をする場合はここでする
    //         // 開スプラインのNikO関数を参照
    //         if (knots[i] <= t && t < knots[i + 1]) {
    //             return 1;
    //         } else {
    //             return 0;
    //         }
    //     }

    //     let al = 0;
    //     if (knots[i + k - 1] - knots[i] !== 0) {
    //         al = ((t - knots[i]) / (knots[i + k - 1] - knots[i])) * GridDrawMethod.Nik(knots, i, k - 1, t);
    //     }
    //     let ar = 0;
    //     if (knots[i + k] - knots[i + 1] !== 0) {
    //         ar = ((knots[i + k] - t) / (knots[i + k] - knots[i + 1])) * GridDrawMethod.Nik(knots, i + 1, k - 1, t);
    //     }
    //     return al + ar;
    // }

    static Nik(knots, i, k, t) {
        i = Math.floor(i);  // i を整数に変換
        k = Math.floor(k);  // k を整数に変換
    
        if (k === 1) {
            // 特別に最終区間の処理をする場合はここでする
            if (knots[i] <= t && t < knots[i + 1]) {
                return 1;
            } else {
                return 0;
            }
        }
    
        let al = 0;
        if (knots[i + k - 1] - knots[i] !== 0) {
            al = ((t - knots[i]) / (knots[i + k - 1] - knots[i])) * GridDrawMethod.Nik(knots, i, k - 1, t);
        }
        let ar = 0;
        if (knots[i + k] - knots[i + 1] !== 0) {
            ar = ((knots[i + k] - t) / (knots[i + k] - knots[i + 1])) * GridDrawMethod.Nik(knots, i + 1, k - 1, t);
        }
        return al + ar;
    }
    

    // 開スプライン
    // 両端点を通る開スプライン（端点を通過させるために両端のノットを重ねる）
    static CalcuOpenSpline(spline_cp, degree, accuracy) {
        let knots = GridDrawMethod.make_knots_o(spline_cp, degree);
        return GridDrawMethod.OSpline(spline_cp, knots, degree, accuracy);
    }

    // 開スプライン用ノットの生成
    static make_knots_o(spline_cp, degree) {
        let cp_count = spline_cp.length;
        let n = cp_count - 1;
        let d = degree;
        let m = n + d + 1;

        let q = [];
        // 始端のノットを重ねる
        for (let i = 0; i <= d; i++) {
            q[i] = 0;
        }
        // 内部ノットを等間隔に配置
        for (let i = 0; i <= n - d; i++) {
            q[d + 1 + i] = i + 1;
        }
        // 終端のノットを重ねる
        for (let i = m - d; i <= m; i++) {
            q[i] = n - d + 1;
        }
        return q;
    }

    // 開スプラインの計算
    static OSpline(spline_cp, knots, degree, accuracy) {
        let ret = [];
        let m = knots.length - 1;
        let d = degree;

        for (let t = knots[d]; t < knots[m - d]; t += accuracy) {
            let v = GridDrawMethod.Ox(spline_cp, knots, degree, t);
            ret.push(v);
        }
        // 終端の点を追加
        let v = GridDrawMethod.Ox(spline_cp, knots, degree, knots[m - d]);
        ret.push(v);
        return ret;
    }

    static Ox(spline_cp, knots, degree, t) {
        let sum = new Vector(0, 0);
        for (let i = 0; i < spline_cp.length; i++) {
            let v = spline_cp[i].copy();
            let val = GridDrawMethod.NikO(knots, degree, i, degree, t);
            v.mult(val);
            sum.add(v);
        }
        return sum;
    }

    static NikO(knots, degree, i, k, t) {
        let m = knots.length - 1;
        let d = degree;

        if (k === 0) {
            // 最終区間の処理
            if (i === m - d - 1) {
                if (knots[m - d - 1] <= t && t <= knots[m - d]) {
                    return 1;
                } else {
                    return 0;
                }
            }
            // 通常区間
            else if (knots[i] <= t && t < knots[i + 1]) {
                return 1;
            } else {
                return 0;
            }
        }

        let al = 0;
        if (knots[i + k] - knots[i] !== 0) {
            al = ((t - knots[i]) / (knots[i + k] - knots[i])) * GridDrawMethod.NikO(knots, degree, i, k - 1, t);
        }
        let ar = 0;
        if (knots[i + k + 1] - knots[i + 1] !== 0) {
            ar = ((knots[i + k + 1] - t) / (knots[i + k + 1] - knots[i + 1])) * GridDrawMethod.NikO(knots, degree, i + 1, k - 1, t);
        }
        return al + ar;
    }

    // 周期的スプライン
    static CalcuCyclicSpline(spline_cp, degree, accuracy) {
        let d = degree;
        let n = spline_cp.length - 1;

        let new_vectors = GridDrawMethod.SetUPCyclicVectors(spline_cp, degree);
        let knots = GridDrawMethod.make_knots_cyclic(spline_cp, degree);
        return GridDrawMethod.PxSplineWithKnots(new_vectors, knots, degree, accuracy);
    }

    // 一時的に座標を追加（計算用）
    static SetUPCyclicVectors(spline_cp, degree) {
        let d = degree;
        let ret = spline_cp.map(v => v.copy());

        // 追加分
        for (let i = 0; i < d; i++) {
            ret.push(spline_cp[i].copy());
        }
        return ret;
    }

    static make_knots_cyclic(spline_cp, degree) {
        let n = spline_cp.length - 1;
        let d = degree;

        let knots = [];
        let totalKnots = n + 2 * d + 2;

        // 最初の部分
        for (let i = 0; i <= n + 1; i++) {
            knots[i] = i;
        }

        // 後半の部分
        for (let i = 1; i <= 2 * d; i++) {
            knots[n + 1 + i] = knots[n + i] + (knots[i] - knots[i - 1]);
        }

        return knots;
    }

    // 周期スプラインの計算（knot省略）
    static Cx(spline_cp, degree, t) {
        let knots = GridDrawMethod.make_knots_cyclic(spline_cp, degree);
        return GridDrawMethod.Ox(spline_cp, knots, degree, t);
    }


    //#endregion Spline

    

    static drawHermiteSpline({ ctx, points, tangents = null, numSegments = 16, cellWidth = 1, cellHeight = 1, lineColor = 'blue', lineWidth = 2 }) {
        console.log('drawHermiteSpline called with:', { points, tangents, numSegments, cellWidth, cellHeight });
        
        if (!tangents) {
            tangents = points.map((p, i) => (i === 0 || i === points.length - 1) ? { row: 0, col: 0 } : {
                col: (points[i + 1].col - points[i - 1].col) / 2,
                row: (points[i + 1].row - points[i - 1].row) / 2
            });
        }
    
        const splinePoints = GridDrawMethod.hermiteSpline(points, tangents, numSegments);
        console.log('Generated splinePoints:', splinePoints);  // スプラインのポイントを出力
    
        ctx.beginPath();
        ctx.moveTo(Math.floor(splinePoints[0].col * cellWidth), Math.floor(splinePoints[0].row * cellHeight));
        console.log('Initial moveTo:', { x: splinePoints[0].col * cellWidth, y: splinePoints[0].row * cellHeight });
    
        for (let i = 1; i < splinePoints.length; i++) {
            ctx.lineTo(Math.floor(splinePoints[i].col * cellWidth), Math.floor(splinePoints[i].row * cellHeight));
            console.log('lineTo:', { x: splinePoints[i].col * cellWidth, y: splinePoints[i].row * cellHeight });
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
    static hermiteSpline(points, tangents, numSegments) {
        const result = [];
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            const t0 = tangents[i];
            const t1 = tangents[i + 1];
    
            console.log('Processing segment:', { p0, p1, t0, t1 });
    
            for (let t = 0; t <= numSegments; t++) {
                const s = t / numSegments;
                const s2 = s * s;
                const s3 = s2 * s;
    
                const h00 = 2 * s3 - 3 * s2 + 1;
                const h10 = s3 - 2 * s2 + s;
                const h01 = -2 * s3 + 3 * s2;
                const h11 = s3 - s2;
    
                const col = h00 * Math.floor(p0.col) + h10 * Math.floor(t0.col) + h01 * Math.floor(p1.col) + h11 * Math.floor(t1.col);
                const row = h00 * Math.floor(p0.row) + h10 * Math.floor(t0.row) + h01 * Math.floor(p1.row) + h11 * Math.floor(t1.row);
    
                console.log(`Segment ${i}, t=${t}:`, { col, row });
    
                result.push({ col, row });
            }
        }
        return result;
    }
    
    
    static drawCardinalSpline({ ctx, points, tension = 0.5, numSegments = 16, cellWidth = 1, cellHeight = 1, lineColor = 'blue', lineWidth = 2 }) {
        console.log('drawCardinalSpline called with:', { points, tension, numSegments, cellWidth, cellHeight });
        
        const splinePoints = GridDrawMethod.cardinalSpline(points, tension, numSegments);
        console.log('Generated splinePoints:', splinePoints);  // スプラインのポイントを出力
    
        ctx.beginPath();
        ctx.moveTo(Math.floor(splinePoints[0].col * cellWidth), Math.floor(splinePoints[0].row * cellHeight));
        console.log('Initial moveTo:', { x: splinePoints[0].col * cellWidth, y: splinePoints[0].row * cellHeight });
    
        for (let i = 1; i < splinePoints.length; i++) {
            ctx.lineTo(Math.floor(splinePoints[i].col * cellWidth), Math.floor(splinePoints[i].row * cellHeight));
            console.log('lineTo:', { x: splinePoints[i].col * cellWidth, y: splinePoints[i].row * cellHeight });
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
    static cardinalSpline(points, tension, numSegments) {
        const result = [];
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = i > 0 ? points[i - 1] : points[i];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = i !== points.length - 2 ? points[i + 2] : points[i + 1];
    
            console.log('Processing segment:', { p0, p1, p2, p3 });
    
            for (let t = 0; t <= numSegments; t++) {
                const s = t / numSegments;
                const s2 = s * s;
                const s3 = s2 * s;
    
                const m1 = {
                    col: tension * (Math.floor(p2.col) - Math.floor(p0.col)),
                    row: tension * (Math.floor(p2.row) - Math.floor(p0.row))
                };
                const m2 = {
                    col: tension * (Math.floor(p3.col) - Math.floor(p1.col)),
                    row: tension * (Math.floor(p3.row) - Math.floor(p1.row))
                };
    
                const a = 2 * s3 - 3 * s2 + 1;
                const b = s3 - 2 * s2 + s;
                const c = s3 - s2;
                const d = -2 * s3 + 3 * s2;
    
                const col = a * Math.floor(p1.col) + b * m1.col + c * m2.col + d * Math.floor(p2.col);
                const row = a * Math.floor(p1.row) + b * m1.row + c * m2.row + d * Math.floor(p2.row);
    
                console.log(`Segment ${i}, t=${t}:`, { col, row });
    
                result.push({ col, row });
            }
        }
        return result;
    }
    
    

    static drawNURBS({ ctx, points, weights, degree = 3, numSegments = 10, cellWidth = 1, cellHeight = 1, lineColor = 'blue', lineWidth = 2 }) {
        console.log('drawNURBS called with:', { points, weights, degree, numSegments, cellWidth, cellHeight });
    
        const n = Math.floor(points.length - 1);
        const m = Math.floor(n + degree + 1);
        const knots = [];
    
        // ノットベクトルの生成
        for (let i = 0; i <= m; i++) {
            if (i <= degree) {
                knots.push(0);
            } else if (i >= m - degree) {
                knots.push(Math.floor(n - degree + 1));
            } else {
                knots.push(Math.floor(i - degree));
            }
        }
    
        function N(i, k, t) {
            i = Math.floor(i);
            k = Math.floor(k);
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
            let col = 0;
            let row = 0;
            let w = 0;
            for (let i = 0; i <= n; i++) {
                const basis = N(Math.floor(i), degree, t) * weights[i];
                col += basis * Math.floor(points[i].col);
                row += basis * Math.floor(points[i].row);
                w += basis;
            }
            if (s === 0) {
                ctx.moveTo(Math.floor((col / w) * cellWidth), Math.floor((row / w) * cellHeight));
                console.log('Initial moveTo:', { col: col / w, row: row / w });
            } else {
                ctx.lineTo(Math.floor((col / w) * cellWidth), Math.floor((row / w) * cellHeight));
                console.log('lineTo:', { col: col / w, row: row / w });
            }
        }
    
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
    
  
            



    // static drawHermiteSpline({ ctx, points, tangents = null, numSegments = 16, lineColor = 'blue', lineWidth = 2 }) {
    //     if (!tangents) {
    //         tangents = points.map((p, i) => (i === 0 || i === points.length - 1) ? [0, 0] : [(points[i + 1][0] - points[i - 1][0]) / 2, (points[i + 1][1] - points[i - 1][1]) / 2]);
    //     }
    
    //     const splinePoints = hermiteSpline(points, tangents, numSegments);
    
    //     function hermiteSpline(points, tangents, numSegments) {
    //         const result = [];
    //         for (let i = 0; i < points.length - 1; i++) {
    //             const p0 = points[i];
    //             const p1 = points[i + 1];
    //             const t0 = tangents[i];
    //             const t1 = tangents[i + 1];
    
    //             for (let t = 0; t <= numSegments; t++) {
    //                 const s = t / numSegments;
    //                 const s2 = s * s;
    //                 const s3 = s2 * s;
    
    //                 const h00 = 2 * s3 - 3 * s2 + 1;
    //                 const h10 = s3 - 2 * s2 + s;
    //                 const h01 = -2 * s3 + 3 * s2;
    //                 const h11 = s3 - s2;
    
    //                 const x = h00 * p0[0] + h10 * t0[0] + h01 * p1[0] + h11 * t1[0];
    //                 const y = h00 * p0[1] + h10 * t0[1] + h01 * p1[1] + h11 * t1[1];
    
    //                 result.push([x, y]);
    //             }
    //         }
    //         return result;
    //     }
    
    //     ctx.beginPath();
    //     ctx.moveTo(splinePoints[0][0], splinePoints[0][1]);
    //     for (let i = 1; i < splinePoints.length; i++) {
    //         ctx.lineTo(splinePoints[i][0], splinePoints[i][1]);
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }

    // //カーディナル
    // static drawCardinalSpline({ ctx, points, tension = 0.5, numSegments = 16, lineColor = 'blue', lineWidth = 2 }) {
    //     const splinePoints = cardinalSpline(points, tension, numSegments);
    
    //     function cardinalSpline(points, tension, numSegments) {
    //         const result = [];
    //         for (let i = 0; i < points.length - 1; i++) {
    //             const p0 = i > 0 ? points[i - 1] : points[i];
    //             const p1 = points[i];
    //             const p2 = points[i + 1];
    //             const p3 = i !== points.length - 2 ? points[i + 2] : points[i + 1];
    
    //             for (let t = 0; t <= numSegments; t++) {
    //                 const s = t / numSegments;
    //                 const s2 = s * s;
    //                 const s3 = s2 * s;
    
    //                 const m1 = [
    //                     tension * (p2[0] - p0[0]),
    //                     tension * (p2[1] - p0[1])
    //                 ];
    //                 const m2 = [
    //                     tension * (p3[0] - p1[0]),
    //                     tension * (p3[1] - p1[1])
    //                 ];
    
    //                 const a = 2 * s3 - 3 * s2 + 1;
    //                 const b = s3 - 2 * s2 + s;
    //                 const c = s3 - s2;
    //                 const d = -2 * s3 + 3 * s2;
    
    //                 const x = a * p1[0] + b * m1[0] + c * m2[0] + d * p2[0];
    //                 const y = a * p1[1] + b * m1[1] + c * m2[1] + d * p2[1];
    
    //                 result.push([x, y]);
    //             }
    //         }
    //         return result;
    //     }
    
    //     ctx.beginPath();
    //     ctx.moveTo(splinePoints[0][0], splinePoints[0][1]);
    //     for (let i = 1; i < splinePoints.length; i++) {
    //         ctx.lineTo(splinePoints[i][0], splinePoints[i][1]);
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }
        
    // //NURBS
    // static drawNURBS({ ctx, points, weights, degree = 3, numSegments = 10, lineColor = 'blue', lineWidth = 2 }) {
    //     const n = points.length - 1;
    //     const m = n + degree + 1;
    //     const knots = [];
    
    //     // Generate knot vector
    //     for (let i = 0; i <= m; i++) {
    //         if (i <= degree) {
    //             knots.push(0);
    //         } else if (i >= m - degree) {
    //             knots.push(n - degree + 1);
    //         } else {
    //             knots.push(i - degree);
    //         }
    //     }
    
    //     function N(i, k, t) {
    //         if (k === 0) {
    //             return (knots[i] <= t && t < knots[i + 1]) ? 1 : 0;
    //         } else {
    //             const den1 = knots[i + k] - knots[i];
    //             const den2 = knots[i + k + 1] - knots[i + 1];
    //             const a = den1 !== 0 ? (t - knots[i]) / den1 : 0;
    //             const b = den2 !== 0 ? (knots[i + k + 1] - t) / den2 : 0;
    //             return a * N(i, k - 1, t) + b * N(i + 1, k - 1, t);
    //         }
    //     }
    
    //     ctx.beginPath();
    
    //     for (let s = 0; s <= numSegments; s++) {
    //         const t = (s / numSegments) * (knots[n + 1] - knots[degree]) + knots[degree];
    //         let x = 0;
    //         let y = 0;
    //         let w = 0;
    //         for (let i = 0; i <= n; i++) {
    //             const basis = N(i, degree, t) * weights[i];
    //             x += basis * points[i][0];
    //             y += basis * points[i][1];
    //             w += basis;
    //         }
    //         if (s === 0) {
    //             ctx.moveTo(x / w, y / w);
    //         } else {
    //             ctx.lineTo(x / w, y / w);
    //         }
    //     }
    
    //     ctx.strokeStyle = lineColor;
    //     ctx.lineWidth = lineWidth;
    //     ctx.stroke();
    // }
    

}


    //ベクトルクラスの定義
    class Vector {
        constructor(x, y) {
            this.x = x;
            this.y = y;
        }

        copy() {
            return new Vector(this.x, this.y);
        }

        mult(scalar) {
            this.x *= scalar;
            this.y *= scalar;
        }

        add(v) {
            this.x += v.x;
            this.y += v.y;
        }
    }





