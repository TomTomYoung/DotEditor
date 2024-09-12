

// コンボリューションフィルター処理の実装
export function applyConvolutionFilter(cells, filter) {
    const rowCount = cells.length;
    const colCount = cells[0].length;
    const filterSize = filter.length;
    const padding = Math.floor(filterSize / 2);

    // 新しい配列を作成して結果を格納
    const result = Array(rowCount).fill().map(() => Array(colCount).fill(new Color(0, 0, 0, 0)));

    for (let y = 0; y < rowCount; y++) {
        for (let x = 0; x < colCount; x++) {
            let r = 0, g = 0, b = 0, a = 0;
            let filterSum = 0;

            for (let fy = 0; fy < filterSize; fy++) {
                for (let fx = 0; fx < filterSize; fx++) {
                    const imgY = y + fy - padding;
                    const imgX = x + fx - padding;

                    if (imgY >= 0 && imgY < rowCount && imgX >= 0 && imgX < colCount) {
                        const filterValue = filter[fy][fx];
                        const pixel = cells[imgY][imgX];
                        r += pixel.r * filterValue;
                        g += pixel.g * filterValue;
                        b += pixel.b * filterValue;
                        a += pixel.a * filterValue;
                        filterSum += filterValue;
                    }
                }
            }

            // フィルターの合計が0の場合、1で除算を避ける
            filterSum = filterSum === 0 ? 1 : filterSum;

            result[y][x] = new Color(
                Math.min(255, Math.max(0, Math.round(r / filterSum))),
                Math.min(255, Math.max(0, Math.round(g / filterSum))),
                Math.min(255, Math.max(0, Math.round(b / filterSum))),
                Math.min(255, Math.max(0, Math.round(a / filterSum)))
            );
        }
    }

    return result;
}

// フィルター定義
const filters = {
    gaussian3x3: [
        [1, 2, 1],
        [2, 4, 2],
        [1, 2, 1]
    ],
    gaussian5x5: [
        [1, 4, 6, 4, 1],
        [4, 16, 24, 16, 4],
        [6, 24, 36, 24, 6],
        [4, 16, 24, 16, 4],
        [1, 4, 6, 4, 1]
    ],
    sharpen: [
        [0, -1, 0],
        [-1, 5, -1],
        [0, -1, 0]
    ],
    edgeDetection: [
        [-1, -1, -1],
        [-1, 8, -1],
        [-1, -1, -1]
    ],
    emboss: [
        [-2, -1, 0],
        [-1, 1, 1],
        [0, 1, 2]
    ]
};

// フィルターをテキストエリアに出力する関数
export function outputFilterToTextArea(filterName) {
    const filter = filters[filterName];
    if (filter) {
        const filterText = filter.map(row => row.join(', ')).join('\n');
        document.getElementById('filterInput').value = filterText;
    }
}

// テキストエリアの入力からフィルターを解析する関数
export function parseFilterFromTextArea() {
    const filterText = document.getElementById('filterInput').value;
    const rows = filterText.split('\n');
    return rows.map(row => row.split(',').map(Number));
}

// フィルター処理を適用する関数
export function applyFilter() {
    const filter = parseFilterFromTextArea();
    const targetObj = getProcessSelectedTarget();

    if (targetObj && targetObj.type === 'layer') {
        const newCells = applyConvolutionFilter(targetObj.target.cells, filter);
        targetObj.target.cells = newCells;
        grid.draw();
    } else {
        alert('Please select a valid layer to apply the filter.');
    }
}


// ガウシアンフィルターを任意のサイズで生成する関数
export function generateGaussianFilter(size, sigma = 1) {
    if (size % 2 === 0) {
        throw new Error("Filter size must be odd");
    }

    const filter = [];
    const center = Math.floor(size / 2);

    for (let y = 0; y < size; y++) {
        filter[y] = [];
        for (let x = 0; x < size; x++) {
            const distance = Math.sqrt((y - center) ** 2 + (x - center) ** 2);
            filter[y][x] = Math.exp(-(distance ** 2) / (2 * sigma ** 2));
        }
    }

    // 正規化
    const sum = filter.flat().reduce((a, b) => a + b, 0);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            filter[y][x] /= sum;
        }
    }

    return filter;
}