// Shift grid based on input array
export function shiftGrid(grid, shiftArray, direction) {
    const layerManager = LayerManager.getInstance();
    const currentLayer = layerManager.getCurrentLayer(grid);
    
    if (direction === 'row') {
        for (let row = 0; row < currentLayer.cells.length; row++) {
            const shift = Math.floor(shiftArray[row % shiftArray.length]);
            currentLayer.cells[row] = [...currentLayer.cells[row].slice(-shift), ...currentLayer.cells[row].slice(0, -shift)];
        }
    } else {
        for (let col = 0; col < currentLayer.cells[0].length; col++) {
            const shift = Math.floor(shiftArray[col % shiftArray.length]);
            const column = currentLayer.cells.map(row => row[col]);
            const shiftedColumn = [...column.slice(-shift), ...column.slice(0, -shift)];
            currentLayer.cells.forEach((row, i) => row[col] = shiftedColumn[i]);
        }
    }
    grid.draw();
}

// Adjust color based on input array
export function adjustColor(grid, adjustArray, channel) {
    const layerManager = LayerManager.getInstance();
    const currentLayer = layerManager.getCurrentLayer(grid);
    
    for (let row = 0; row < currentLayer.cells.length; row++) {
        for (let col = 0; col < currentLayer.cells[0].length; col++) {
            const adjustment = Array.isArray(adjustArray[0]) 
                ? adjustArray[row % adjustArray.length][col % adjustArray[0].length]
                : adjustArray[(row * currentLayer.cells[0].length + col) % adjustArray.length];
            
            const color = currentLayer.cells[row][col];
            color[channel] = Math.max(0, Math.min(255, color[channel] + Math.floor(adjustment)));
        }
    }
    grid.draw();
}

// Generate 1D array
export function generateArray1D(type, size, param1, param2) {
    switch (type) {
        case 'linear':
            return Array.from({length: size}, (_, i) => param1 + (param2 - param1) * i / (size - 1));
        case 'gaussian':
            return Array.from({length: size}, (_, i) => {
                const x = -3 + 6 * i / (size - 1);
                return Math.exp(-0.5 * Math.pow((x - param1) / param2, 2));
            });
        case 'random':
            return Array.from({length: size}, () => Math.random() * (param2 - param1) + param1);
        case 'sine':
            return Array.from({length: size}, (_, i) => 
                param1 + param2 * Math.sin(2 * Math.PI * i / (size - 1))
            );
    }
}

// Generate 2D array
export function generateArray2D(type, size, param1, param2) {
    const sqrtSize = Math.ceil(Math.sqrt(size));
    return Array.from({length: sqrtSize}, () => generateArray1D(type, sqrtSize, param1, param2));
}