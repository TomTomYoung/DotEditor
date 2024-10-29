
import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';
import { ToolManager } from '../../../tool/toolManager.js';


export class PaletteBase {
    constructor() {
        this.id = `palette_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this._colors = null;
        this.defaultColor = new Color(255, 255, 255, 255);
    }

    get colors() {
        return this._colors;
    }


    clearColors() {
        if (Array.isArray(this._colors[0])) {
            // 2D array
            this._colors = this._colors.map(row => 
                row.map(() => this.createColorObject(this.defaultColor))
            );
        } else {
            // 1D array
            this._colors = this._colors.map(() => 
                this.createColorObject(this.defaultColor)
            );
        }
    }    

    validateColors(colors) {
        // Check if colors is null/undefined
        if (colors == null) {
            throw new Error('Colors array cannot be null or undefined');
        }

        // Verify it's an array
        if (!Array.isArray(colors)) {
            throw new Error('Colors must be an array');
        }

        // Check for empty array
        if (colors.length === 0) {
            throw new Error('Colors array cannot be empty');
        }

        // Check if first element exists
        if (colors[0] == null) {
            throw new Error('Colors array contains null or undefined elements');
        }

        // Check dimensionality and validate elements
        if (Array.isArray(colors[0])) {
            // 2D array validation
            colors.forEach((row, index) => {
                // Check if row is null/undefined or not an array
                if (row == null || !Array.isArray(row)) {
                    throw new Error(`Invalid row at index ${index}: must be an array`);
                }

                // Check for empty rows
                if (row.length === 0) {
                    throw new Error(`Empty row at index ${index}`);
                }

                // Validate consistent row lengths (if first row exists)
                if (index > 0 && row.length !== colors[0].length) {
                    throw new Error(`Inconsistent row length at index ${index}`);
                }

                // Validate each color in the row
                row.forEach((color, colIndex) => {
                    if (color == null) {
                        throw new Error(`Null/undefined color at position [${index}][${colIndex}]`);
                    }
                    try {
                        this.validateColor(color);
                    } catch (e) {
                        throw new Error(`Invalid color at position [${index}][${colIndex}]: ${e.message}`);
                    }
                });
            });
        } else {
            // 1D array validation
            colors.forEach((color, index) => {
                if (color == null) {
                    throw new Error(`Null/undefined color at index ${index}`);
                }
                try {
                    this.validateColor(color);
                } catch (e) {
                    throw new Error(`Invalid color at index ${index}: ${e.message}`);
                }
            });
        }

        return true;
    }

    validateColor(color) {
        // Check for null/undefined
        if (color == null) {
            throw new Error('Color object cannot be null or undefined');
        }

        // Check for required properties
        if (!('r' in color) || !('g' in color) || !('b' in color)) {
            throw new Error('Color object must have r, g, and b properties');
        }

        // Ensure values are numbers and not null/undefined
        if (color.r == null || color.g == null || color.b == null) {
            throw new Error('Color values cannot be null or undefined');
        }

        // Check if values are numbers
        if (typeof color.r !== 'number' || typeof color.g !== 'number' || 
            typeof color.b !== 'number') {
            throw new Error('Color values must be numbers');
        }

        // Handle alpha channel
        if (!('a' in color)) {
            color.a = 255;
        } else if (color.a == null) {
            color.a = 255;
        } else if (typeof color.a !== 'number') {
            throw new Error('Alpha value must be a number');
        }

        // Validate value ranges
        if (color.r < 0 || color.r > 255 || 
            color.g < 0 || color.g > 255 || 
            color.b < 0 || color.b > 255 || 
            color.a < 0 || color.a > 255) {
            throw new Error('Color values must be between 0 and 255');
        }

        return true;
    }

    createColorObject(color) {
        // 色情報を標準化された形式にコピー
        return {
            r: color.r,
            g: color.g,
            b: color.b,
            a: color.a !== undefined ? color.a : 255
        };
    }

    copy() {
        const newPalette = new this.constructor();
        if (Array.isArray(this._colors[0])) {
            // 2次元配列の場合
            newPalette._colors = this._colors.map(row => 
                row.map(color => this.createColorObject(color))
            );
        } else {
            // 1次元配列の場合
            newPalette._colors = this._colors.map(color => 
                this.createColorObject(color)
            );
        }
        return newPalette;
    }

    clear() {
        this._colors = null;
    }
}

export class LinePalette extends PaletteBase {
    constructor(colors=null) {
        super();
        this._colors = [];
        
        this.setColors(colors);
    }

    //データのとっかえ
    setColors(colors) {
        if (this.validateColors(colors)) {
            this._colors = [...colors];
        }
    }

    //末尾に追加
    addColors(colors) {
        if (this.validateColors(colors)) {
            this._colors.push(...colors);
        }
    }

    sliceColors(start, end) {
        return this._colors.slice(start, end);
    }

    spliceColors(start, deleteCount, ...items) {
        if (items.length > 0 && !this.validateColors(items)) {
            throw new Error('Invalid colors in items array');
        }
        return this._colors.splice(start, deleteCount, ...items);
    }

    //間に挿入
    insertColors(colors, index) {
        if (this.validateColors(colors)) {
            if (index < 0 || index > this._colors.length) {
                throw new Error('Invalid index');
            }
            this._colors.splice(index, 0, ...colors);
        }
    }

    delColors(index, count = 1) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        this._colors.splice(index, count);
    }

    swapColors(index1, index2) {
        if (index1 < 0 || index1 >= this._colors.length ||
            index2 < 0 || index2 >= this._colors.length) {
            throw new Error('Invalid indices for swap operation');
        }

        // Use destructuring assignment for clean swap
        [this._colors[index1], this._colors[index2]] = 
        [this._colors[index2], this._colors[index1]];
    }

    //#region get/set

    getColorAt(index) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        return this._colors[index];
    }

    getColorsAt(index, count = 1) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        if (count < 1) {
            throw new Error('Count must be greater than 0');
        }
        
        // 要求された数が残りの色の数を超えている場合は、
        // 残りの色の数に制限する
        count = Math.min(count, this._colors.length - index);

        // count が 1 の場合は単一の Color オブジェクトを返す
        if (count === 1) {
            return this._colors[index];
        }
        
        // count が 1 より大きい場合は配列を返す
        return this._colors.slice(index, index + count);
    }    

    setColorAt(index, color) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }
        if (!(color instanceof Color)) {
            throw new Error('Color must be a Color instance');
        }
        this._colors[index] = color;
    }

    setColorsAt(index, colors) {
        if (!this.validateColors(colors)) {
            throw new Error('Invalid colors array');
        }
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Invalid index');
        }

        // 配列の末尾を超えて設定しようとした場合は、
        // 設定可能な範囲のみを設定する
        const insertCount = Math.min(colors.length, this._colors.length - index);
        for (let i = 0; i < insertCount; i++) {
            this._colors[index + i] = colors[i];
        }
    }    

    getColorAtRowCol(rowCount, colCount, rowIndex, colIndex) {
        const index = rowIndex * colCount + colIndex;
        return this.getColorAt(index);
    }

    setColorAtRowCol(rowCount, colCount, rowIndex, colIndex, color) {
        const index = rowIndex * colCount + colIndex;
        this.setColorAt(index, color);
    }

    getColorsAtRowCol(rowCount, colCount, rowIndex, colIndex, count = 1) {
        const startIndex = rowIndex * colCount + colIndex;
        return this.getColorsAt(startIndex, count);
    }

    setColorsAtRowCol(rowCount, colCount, rowIndex, colIndex, colors) {
        const startIndex = rowIndex * colCount + colIndex;
        this.setColorsAt(startIndex, colors);
    }

    getColorsRectAtRowCol(rowCount, colCount, rowIndex, colIndex, rectRowCount, rectColCount) {
        const result = Array(rectRowCount).fill().map(() => Array(rectColCount));
        for (let i = 0; i < rectRowCount; i++) {
            for (let j = 0; j < rectColCount; j++) {
                const index = (rowIndex + i) * colCount + (colIndex + j);
                if (index < this._colors.length) {
                    result[i][j] = this._colors[index];
                }
            }
        }
        return result;
    }

    setColorsRectAtRowCol(rowCount, colCount, rowIndex, colIndex, colors) {
        if (!Array.isArray(colors) || !Array.isArray(colors[0])) {
            throw new Error('Colors must be a 2D array');
        }
        for (let i = 0; i < colors.length; i++) {
            for (let j = 0; j < colors[i].length; j++) {
                const index = (rowIndex + i) * colCount + (colIndex + j);
                if (index < this._colors.length) {
                    this._colors[index] = colors[i][j];
                }
            }
        }
    }     

    //#endregion get/set

    //#region random

    randomPick() {
        if (this._colors.length === 0) {
            return null;
        }
        const randomIndex = Math.floor(Math.random() * this._colors.length);
        return this._colors[randomIndex];
    }

    // Optionally, add a variant that can pick multiple unique colors
    randomPickMultiple(count) {
        if (count <= 0) throw new Error('Count must be positive');
        if (count > this._colors.length) {
            throw new Error('Requested count exceeds available colors');
        }

        // Create copy of indices and shuffle
        const indices = Array.from({ length: this._colors.length }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        // Return requested number of colors
        return indices.slice(0, count).map(index => this._colors[index]);
    }

    //#endregion random    

    //#region shift and rotate

    rotateColors(count = 1) {
        if (this._colors.length <= 1) return; // Nothing to rotate
        
        // Normalize count to be within array length and positive
        count = ((count % this._colors.length) + this._colors.length) % this._colors.length;
        if (count === 0) return;

        // Perform rotation by splicing and concatenating
        const rotated = this._colors.splice(0, count);
        this._colors = this._colors.concat(rotated);
    }

    // Additional utility method for rotation
    rotateColorsRight(count = 1) {
        if (this._colors.length <= 1) return;
        
        // Convert right rotation to equivalent left rotation
        const leftRotationCount = this._colors.length - 
            (((count % this._colors.length) + this._colors.length) % this._colors.length);
        
        this.rotateColors(leftRotationCount);
    }    

    //shift後はデフォルト色で埋める
    shiftL(count = 1) {
        if (count <= 0 || this._colors.length === 0) return;
        
        // Ensure count doesn't exceed array length
        count = Math.min(count, this._colors.length);
        
        // Remove first count elements and add default colors at the end
        this._colors.splice(0, count);
        for (let i = 0; i < count; i++) {
            this._colors.push(this.createColorObject(this.defaultColor));
        }
    }

    //shift後はデフォルト色で埋める    
    shiftR(count = 1) {
        if (count <= 0 || this._colors.length === 0) return;
        
        // Ensure count doesn't exceed array length
        count = Math.min(count, this._colors.length);
        
        // Remove last count elements and add default colors at the beginning
        this._colors.splice(this._colors.length - count, count);
        const defaultColors = Array(count)
            .fill()
            .map(() => this.createColorObject(this.defaultColor));
        this._colors.unshift(...defaultColors);
    }    

    //#endregion shift and rotate

    //#region pop
    
    pop() {
        if (this._colors.length === 0) {
            throw new Error('Cannot pop from empty palette');
        }
        return this._colors.pop(); // 末尾要素を削除して返す
    }

    popAt(index) {
        if (index < 0 || index >= this._colors.length) {
            throw new Error('Index out of bounds');
        }
        // spliceで要素を削除して返す
        const [removed] = this._colors.splice(index, 1);
        return removed;
    }

    //Insertは削除前のindexに行う
    popAndInsert(removeIndex, insertIndex) {
        if (removeIndex < 0 || removeIndex >= this._colors.length) {
            throw new Error('Remove index out of bounds');
        }
        if (insertIndex < 0 || insertIndex > this._colors.length) { // 注意：insertは length まで許可
            throw new Error('Insert index out of bounds');
        }

        // 削除する要素を取得
        const removedColor = this._colors[removeIndex];

        // 削除
        this._colors.splice(removeIndex, 1);

        // 挿入位置の調整（削除によってインデックスがずれる場合）
        let adjustedInsertIndex = insertIndex;
        if (removeIndex < insertIndex) {
            adjustedInsertIndex--;
        }

        // 挿入
        this._colors.splice(adjustedInsertIndex, 0, removedColor);

        return removedColor; // 移動した要素を返す
    }

    // 以下はユーティリティとしてあると便利かもしれないメソッド
    
    // 後ろからn個取得して削除
    popMultiple(count) {
        if (count <= 0) {
            throw new Error('Count must be positive');
        }
        if (count > this._colors.length) {
            throw new Error('Not enough elements to pop');
        }
        return this._colors.splice(this._colors.length - count, count);
    }

    // 指定位置からn個取得して削除
    popMultipleAt(index, count) {
        if (count <= 0) {
            throw new Error('Count must be positive');
        }
        if (index < 0 || index + count > this._colors.length) {
            throw new Error('Invalid index range');
        }
        return this._colors.splice(index, count);
    }

    // 指定位置からn個取得して別の位置に挿入
    popAndInsertMultiple(removeIndex, count, insertIndex) {
        if (count <= 0) {
            throw new Error('Count must be positive');
        }
        if (removeIndex < 0 || removeIndex + count > this._colors.length) {
            throw new Error('Remove index range out of bounds');
        }
        if (insertIndex < 0 || insertIndex > this._colors.length) {
            throw new Error('Insert index out of bounds');
        }

        // 削除する要素を取得
        const removedColors = this._colors.splice(removeIndex, count);

        // 挿入位置の調整
        let adjustedInsertIndex = insertIndex;
        if (removeIndex < insertIndex) {
            adjustedInsertIndex -= count;
        }

        // 挿入
        this._colors.splice(adjustedInsertIndex, 0, ...removedColors);

        return removedColors; // 移動した要素を返す
    }
    
    //#endregion pop

}//LinePalette

//ジャグ許容
export class LinesPalette extends PaletteBase {
    constructor(colors = null) {
        super();
        this._colors = [];
        if (colors) {
            this.setColors(colors);
        }
    }

    // Override validateColors to allow jagged arrays
    validateColors(colors) {
        if (colors == null) {
            throw new Error('Colors array cannot be null or undefined');
        }
        if (!Array.isArray(colors)) {
            throw new Error('Colors must be an array');
        }
        if (colors.length === 0) {
            throw new Error('Colors array cannot be empty');
        }
        if (colors[0] == null) {
            throw new Error('Colors array contains null or undefined elements');
        }
        if (!Array.isArray(colors[0])) {
            throw new Error('Colors must be a 2D array');
        }
        // 2D array validation without consistent row length check
        colors.forEach((row, index) => {
            if (row == null || !Array.isArray(row)) {
                throw new Error(`Invalid row at index ${index}: must be an array`);
            }
            // No check for empty rows to allow empty rows if needed
            row.forEach((color, colIndex) => {
                if (color == null) {
                    throw new Error(`Null/undefined color at position [${index}][${colIndex}]`);
                }
                try {
                    this.validateColor(color);
                } catch (e) {
                    throw new Error(`Invalid color at position [${index}][${colIndex}]: ${e.message}`);
                }
            });
        });
        return true;
    }

    setColors(colors) {
        if (this.validateColors(colors)) {
            this._colors = colors.map(row => row.map(color => this.createColorObject(color)));
        }
    }

    //#region LinePalette-like methods for each row

    // Get color at specific row and index
    getColorAt(rowIndex, index) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, index);
        return this._colors[rowIndex][index];
    }

    // Set color at specific row and index
    setColorAt(rowIndex, index, color) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, index);
        this.validateColor(color);
        this._colors[rowIndex][index] = this.createColorObject(color);
    }

    // Add colors to a specific row
    addColors(rowIndex, colors) {
        this.validateRowIndex(rowIndex);
        if (this.validateColors([colors])) {
            this._colors[rowIndex].push(...colors.map(color => this.createColorObject(color)));
        }
    }

    // Insert colors into a specific row at a given index
    insertColors(rowIndex, colors, index) {
        this.validateRowIndex(rowIndex);
        if (index < 0 || index > this._colors[rowIndex].length) {
            throw new Error('Invalid index');
        }
        if (this.validateColors([colors])) {
            this._colors[rowIndex].splice(index, 0, ...colors.map(color => this.createColorObject(color)));
        }
    }

    // Delete colors from a specific row
    delColors(rowIndex, index, count = 1) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, index);
        this._colors[rowIndex].splice(index, count);
    }

    // Swap two colors in a specific row
    swapColors(rowIndex, index1, index2) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, index1);
        this.validateIndexInRow(rowIndex, index2);
        [this._colors[rowIndex][index1], this._colors[rowIndex][index2]] =
            [this._colors[rowIndex][index2], this._colors[rowIndex][index1]];
    }

    // Rotate colors in a specific row
    rotateColors(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (row.length <= 1) return;
        count = ((count % row.length) + row.length) % row.length;
        if (count === 0) return;
        const rotated = row.splice(0, count);
        this._colors[rowIndex] = row.concat(rotated);
    }

    // Rotate colors to the right in a specific row
    rotateColorsRight(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (row.length <= 1) return;
        const leftRotationCount = row.length - (((count % row.length) + row.length) % row.length);
        this.rotateColors(rowIndex, leftRotationCount);
    }

    // Shift colors to the left in a specific row
    shiftL(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0 || row.length === 0) return;
        count = Math.min(count, row.length);
        row.splice(0, count);
        for (let i = 0; i < count; i++) {
            row.push(this.createColorObject(this.defaultColor));
        }
    }

    // Shift colors to the right in a specific row
    shiftR(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0 || row.length === 0) return;
        count = Math.min(count, row.length);
        row.splice(row.length - count, count);
        const defaultColors = Array(count).fill().map(() => this.createColorObject(this.defaultColor));
        row.unshift(...defaultColors);
    }

    // Pop color from the end of a specific row
    pop(rowIndex) {
        this.validateRowIndex(rowIndex);
        if (this._colors[rowIndex].length === 0) {
            throw new Error('Cannot pop from empty row');
        }
        return this._colors[rowIndex].pop();
    }

    // Pop color at a specific index in a row
    popAt(rowIndex, index) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, index);
        return this._colors[rowIndex].splice(index, 1)[0];
    }

    // Pop color and insert it at a new index in the same row
    popAndInsert(rowIndex, removeIndex, insertIndex) {
        this.validateRowIndex(rowIndex);
        this.validateIndexInRow(rowIndex, removeIndex);
        if (insertIndex < 0 || insertIndex > this._colors[rowIndex].length) {
            throw new Error('Insert index out of bounds');
        }
        const [removedColor] = this._colors[rowIndex].splice(removeIndex, 1);
        this._colors[rowIndex].splice(insertIndex, 0, removedColor);
        return removedColor;
    }

    // Randomly pick a color from a specific row
    randomPick(rowIndex) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (row.length === 0) {
            return null;
        }
        const randomIndex = Math.floor(Math.random() * row.length);
        return row[randomIndex];
    }

    // Randomly pick multiple unique colors from a specific row
    randomPickMultiple(rowIndex, count) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0) throw new Error('Count must be positive');
        if (count > row.length) {
            throw new Error('Requested count exceeds available colors');
        }
        const indices = Array.from({ length: row.length }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        return indices.slice(0, count).map(index => row[index]);
    }

    //#endregion LinePalette-like methods for each row

    //#region Additional methods

    // Add a new row to the palette
    addRow(colors = []) {
        if (!Array.isArray(colors)) {
            throw new Error('Colors must be an array');
        }
        if (this.validateColors([colors])) {
            this._colors.push(colors.map(color => this.createColorObject(color)));
        }
    }

    // Insert a new row at a specific index
    insertRow(rowIndex, colors = []) {
        if (rowIndex < 0 || rowIndex > this._colors.length) {
            throw new Error('Invalid rowIndex');
        }
        if (!Array.isArray(colors)) {
            throw new Error('Colors must be an array');
        }
        if (this.validateColors([colors])) {
            this._colors.splice(rowIndex, 0, colors.map(color => this.createColorObject(color)));
        }
    }

    // Delete a row at a specific index
    deleteRow(rowIndex) {
        this.validateRowIndex(rowIndex);
        this._colors.splice(rowIndex, 1);
    }

    // Swap two rows
    swapRows(rowIndex1, rowIndex2) {
        this.validateRowIndex(rowIndex1);
        this.validateRowIndex(rowIndex2);
        [this._colors[rowIndex1], this._colors[rowIndex2]] =
            [this._colors[rowIndex2], this._colors[rowIndex1]];
    }

    // Get the number of rows
    get rowCount() {
        return this._colors.length;
    }

    // Get the length of a specific row
    getRowLength(rowIndex) {
        this.validateRowIndex(rowIndex);
        return this._colors[rowIndex].length;
    }

    // Clear colors in a specific row
    clearRow(rowIndex) {
        this.validateRowIndex(rowIndex);
        this._colors[rowIndex] = [];
    }

    // Clear all colors
    clearColors() {
        this._colors = [];
    }

    //#endregion Additional methods

    //#region Validation helpers

    validateRowIndex(rowIndex) {
        if (rowIndex < 0 || rowIndex >= this._colors.length) {
            throw new Error('Invalid rowIndex');
        }
    }

    validateIndexInRow(rowIndex, index) {
        if (index < 0 || index >= this._colors[rowIndex].length) {
            throw new Error('Invalid index in row');
        }
    }

    //#endregion Validation helpers
}

//ジャグは許容しない。
//削除操作はデフォルト色で埋める。
export class GridPalette extends PaletteBase {
    constructor(rowCount, colCount) {
        super();
        this._rowCount = rowCount;
        this._colCount = colCount;
        this._colors = Array(rowCount).fill().map(() => 
            Array(colCount).fill().map(() => this.createColorObject(this.defaultColor))
        );
    }

    get rowCount() {
        return this._rowCount;
    }

    get colCount() {
        return this._colCount;
    }

    setColors(colors) {
        if (this.validateColors(colors)) {
            if (colors.length !== this._rowCount || colors[0].length !== this._colCount) {
                throw new Error('Colors array dimensions must match grid size');
            }
            this._colors = colors.map(row => [...row]);
        }
    }

    clearColors() {
        this._colors = Array(this._rowCount).fill().map(() => 
            Array(this._colCount).fill().map(() => this.createColorObject(this.defaultColor))
        );
    }

    //#region validate

    validateGridIndex(rowIndex, colIndex) {
        if (rowIndex < 0 || rowIndex >= this._rowCount || 
            colIndex < 0 || colIndex >= this._colCount) {
            throw new Error('Invalid grid indices');
        }
        return true;
    }

    validateGridRange(rowIndex, colIndex, rowCount, colCount) {
        if (rowIndex < 0 || colIndex < 0 ||
            rowIndex + rowCount > this._rowCount ||
            colIndex + colCount > this._colCount) {
            throw new Error('Invalid grid range');
        }
        return true;
    }

    validateRowIndex(rowIndex) {
        if (rowIndex < 0 || rowIndex >= this._rowCount) {
            throw new Error('Invalid rowIndex');
        }
    }

    //#endregion validate

    //#region get/set

    getColorAt(rowIndex, colIndex) {
        this.validateGridIndex(rowIndex, colIndex);
        return this._colors[rowIndex][colIndex];
    }

    setColorAt(rowIndex, colIndex, color) {
        this.validateGridIndex(rowIndex, colIndex);
        if (!(color instanceof Color)) {
            throw new Error('Color must be a Color instance');
        }
        this._colors[rowIndex][colIndex] = color;
    }

    getColorsRect(rowIndex, colIndex, rowCount, colCount) {
        this.validateGridRange(rowIndex, colIndex, rowCount, colCount);
        return Array(rowCount).fill().map((_, i) =>
            Array(colCount).fill().map((_, j) =>
                this._colors[rowIndex + i][colIndex + j]
            )
        );
    }

    setColorsRect(rowIndex, colIndex, colors) {
        if (!Array.isArray(colors) || !Array.isArray(colors[0])) {
            throw new Error('Colors must be a 2D array');
        }
        const rowCount = colors.length;
        const colCount = colors[0].length;
        this.validateGridRange(rowIndex, colIndex, rowCount, colCount);
        
        for (let i = 0; i < rowCount; i++) {
            for (let j = 0; j < colCount; j++) {
                this._colors[rowIndex + i][colIndex + j] = colors[i][j];
            }
        }
    }

    //#endregion get/set

    // Row operations
    insertRow(rowIndex, count = 1) {
        if (rowIndex < 0 || rowIndex > this._rowCount) {
            throw new Error('Invalid row index');
        }
        const newRows = Array(count).fill().map(() =>
            Array(this._colCount).fill().map(() => new Color(0, 0, 0, 0))
        );
        this._colors.splice(rowIndex, 0, ...newRows);
        this._rowCount += count;
    }

    deleteRow(rowIndex, count = 1) {
        if (rowIndex < 0 || rowIndex + count > this._rowCount) {
            throw new Error('Invalid row range');
        }
        this._colors.splice(rowIndex, count);
        this._rowCount -= count;
    }

    // Column operations
    insertColumn(colIndex, count = 1) {
        if (colIndex < 0 || colIndex > this._colCount) {
            throw new Error('Invalid column index');
        }
        this._colors.forEach(row => {
            const newCols = Array(count).fill().map(() => new Color(0, 0, 0, 0));
            row.splice(colIndex, 0, ...newCols);
        });
        this._colCount += count;
    }

    deleteColumn(colIndex, count = 1) {
        if (colIndex < 0 || colIndex + count > this._colCount) {
            throw new Error('Invalid column range');
        }
        this._colors.forEach(row => {
            row.splice(colIndex, count);
        });
        this._colCount -= count;
    }    

    //#region 行全体

    // 行全体を取得
    getRow(rowIndex) {
        this.validateRowIndex(rowIndex);
        return [...this._colors[rowIndex]];
    }

    // 行全体を設定
    setRow(rowIndex, colors) {
        this.validateRowIndex(rowIndex);
        if (!Array.isArray(colors) || colors.length !== this._colCount) {
            throw new Error('Colors array must match column count');
        }
        for (let col = 0; col < this._colCount; col++) {
            this.setColorAt(rowIndex, col, colors[col]);
        }
    }

    // 行を交換
    swapRows(rowIndex1, rowIndex2) {
        this.validateRowIndex(rowIndex1);
        this.validateRowIndex(rowIndex2);
        [this._colors[rowIndex1], this._colors[rowIndex2]] =
            [this._colors[rowIndex2], this._colors[rowIndex1]];
    }

    // 行を回転
    rotateRows(count = 1) {
        if (this._rowCount <= 1) return;
        count = ((count % this._rowCount) + this._rowCount) % this._rowCount;
        if (count === 0) return;
        const rotated = this._colors.splice(0, count);
        this._colors = this._colors.concat(rotated);
    }

    rotateRowsRight(count = 1) {
        if (this._rowCount <= 1) return;
        const leftRotationCount = this._rowCount - (((count % this._rowCount) + this._rowCount) % this._rowCount);
        this.rotateRows(leftRotationCount);
    }

    // 行をシフト（デフォルト色で埋める）
    shiftRowsUp(count = 1) {
        if (count <= 0 || this._rowCount === 0) return;
        count = Math.min(count, this._rowCount);
        for (let row = 0; row < this._rowCount - count; row++) {
            this._colors[row] = this._colors[row + count];
        }
        for (let row = this._rowCount - count; row < this._rowCount; row++) {
            this._colors[row] = Array(this._colCount).fill().map(() => this.createColorObject(this.defaultColor));
        }
    }

    shiftRowsDown(count = 1) {
        if (count <= 0 || this._rowCount === 0) return;
        count = Math.min(count, this._rowCount);
        for (let row = this._rowCount - 1; row >= count; row--) {
            this._colors[row] = this._colors[row - count];
        }
        for (let row = 0; row < count; row++) {
            this._colors[row] = Array(this._colCount).fill().map(() => this.createColorObject(this.defaultColor));
        }
    }    


    //#endregion 行全体

    //#region Liner

    insertColors(colors, rowIndex, colIndex) {
        if (this.validateColors(colors)) {
            // colors は2次元配列であることを想定
            const rowCount = colors.length;
            const colCount = colors[0].length;

            if (rowIndex + rowCount > this._rowCount || 
                colIndex + colCount > this._colCount) {
                throw new Error('Colors array exceeds grid boundaries');
            }

            for (let i = 0; i < rowCount; i++) {
                for (let j = 0; j < colCount; j++) {
                    this._colors[rowIndex + i][colIndex + j] = colors[i][j];
                }
            }
        }
    }

    delColors(rowIndex, colIndex, rowCount = 1, colCount = 1) {
        this.validateGridIndex(rowIndex, colIndex);
        if (rowIndex + rowCount > this._rowCount || 
            colIndex + colCount > this._colCount) {
            throw new Error('Delete range exceeds grid boundaries');
        }

        for (let i = 0; i < rowCount; i++) {
            for (let j = 0; j < colCount; j++) {
                this._colors[rowIndex + i][colIndex + j] = new Color(0, 0, 0, 0);
            }
        }
    }    

    getColorAtRow(rowIndex, index) {
        return this.getColorAt(rowIndex, index);
    }

    setColorAtRow(rowIndex, index, color) {
        this.setColorAt(rowIndex, index, color);
    }

    addColors(rowIndex, colors) {
        this.validateRowIndex(rowIndex);
        if (this.validateColors([colors])) {
            if (colors.length + this._colCount > this._colCount) {
                throw new Error('Adding colors exceeds column count');
            }
            for (let i = 0; i < colors.length; i++) {
                this.setColorAt(rowIndex, this._colCount - colors.length + i, colors[i]);
            }
        }
    }

    swapColors(rowIndex, index1, index2) {
        this.validateRowIndex(rowIndex);
        if (index1 < 0 || index1 >= this._colCount ||
            index2 < 0 || index2 >= this._colCount) {
            throw new Error('Invalid indices for swap operation');
        }
        [this._colors[rowIndex][index1], this._colors[rowIndex][index2]] =
            [this._colors[rowIndex][index2], this._colors[rowIndex][index1]];
    }

    rotateColors(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (row.length <= 1) return;
        count = ((count % row.length) + row.length) % row.length;
        if (count === 0) return;
        const rotated = row.splice(0, count);
        this._colors[rowIndex] = row.concat(rotated);
    }

    rotateColorsRight(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (row.length <= 1) return;
        const leftRotationCount = row.length - (((count % row.length) + row.length) % row.length);
        this.rotateColors(rowIndex, leftRotationCount);
    }    

    shiftL(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0 || row.length === 0) return;
        count = Math.min(count, row.length);
        // 左にシフトしてデフォルト色で埋める
        for (let col = 0; col < row.length - count; col++) {
            this.setColorAt(rowIndex, col, this.getColorAt(rowIndex, col + count));
        }
        for (let col = row.length - count; col < row.length; col++) {
            this.setColorAt(rowIndex, col, this.createColorObject(this.defaultColor));
        }
    }

    shiftR(rowIndex, count = 1) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0 || row.length === 0) return;
        count = Math.min(count, row.length);
        // 右にシフトしてデフォルト色で埋める
        for (let col = row.length - 1; col >= count; col--) {
            this.setColorAt(rowIndex, col, this.getColorAt(rowIndex, col - count));
        }
        for (let col = 0; col < count; col++) {
            this.setColorAt(rowIndex, col, this.createColorObject(this.defaultColor));
        }
    }

    pop(rowIndex) {
        this.validateRowIndex(rowIndex);
        const lastColIndex = this._colCount - 1;
        const poppedColor = this.getColorAt(rowIndex, lastColIndex);
        this.setColorAt(rowIndex, lastColIndex, this.createColorObject(this.defaultColor));
        return poppedColor;
    }

    popAt(rowIndex, index) {
        this.validateRowIndex(rowIndex);
        if (index < 0 || index >= this._colCount) {
            throw new Error('Index out of bounds');
        }
        const poppedColor = this.getColorAt(rowIndex, index);
        this.setColorAt(rowIndex, index, this.createColorObject(this.defaultColor));
        return poppedColor;
    }

    popAndInsert(rowIndex, removeIndex, insertIndex) {
        this.validateRowIndex(rowIndex);
        if (removeIndex < 0 || removeIndex >= this._colCount ||
            insertIndex < 0 || insertIndex >= this._colCount) {
            throw new Error('Index out of bounds');
        }
        const color = this.getColorAt(rowIndex, removeIndex);
        // シフトして削除位置を埋める
        if (removeIndex < insertIndex) {
            for (let col = removeIndex; col < insertIndex; col++) {
                this.setColorAt(rowIndex, col, this.getColorAt(rowIndex, col + 1));
            }
        } else {
            for (let col = removeIndex; col > insertIndex; col--) {
                this.setColorAt(rowIndex, col, this.getColorAt(rowIndex, col - 1));
            }
        }
        this.setColorAt(rowIndex, insertIndex, color);
        return color;
    }

    randomPick(rowIndex) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        const randomIndex = Math.floor(Math.random() * row.length);
        return row[randomIndex];
    }

    randomPickMultiple(rowIndex, count) {
        this.validateRowIndex(rowIndex);
        const row = this._colors[rowIndex];
        if (count <= 0) throw new Error('Count must be positive');
        if (count > row.length) {
            throw new Error('Requested count exceeds available colors');
        }
        const indices = Array.from({ length: row.length }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        return indices.slice(0, count).map(index => row[index]);
    }

    //#endregion Liner

    resize(newRowCount, newColCount) {
        const newColors = Array(newRowCount).fill().map(() => 
            Array(newColCount).fill().map(() => new Color(0, 0, 0, 0))
        );
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this._rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this._colCount, newColCount); j++) {
                newColors[i][j] = this._colors[i][j];
            }
        }

        this._rowCount = newRowCount;
        this._colCount = newColCount;
        this._colors = newColors;
    }    

}//GridPalette



//配列直保持。シンプルなので残す。
export class PaletteDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `palettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));      
        this._colorCount = colorCount;
    }


    //eventDispatcherが振り分けてくる
    //tool, board, layerなどがハンドラをもつ。
    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
            // case 'RightClick':
            //     this.handleContextMenu(e, coordinate);
            //     break;
            // case 'LeftDrag':
            //     this.handleColorDrag(coordinate);
            //     break;
            // 他のパレット固有のアクションを追加...
        }
    }    

    handleColorSelection(coordinate) {

        // console.log('handleColorSelection');
        // console.log(coordinate);

        //const selectedColor = this.getColorAtCoordinate(coordinate);
        const selectedColor = this.getColorAtIndex(coordinate);

        console.log(selectedColor);

        if (selectedColor) {
            // 選択された色を現在の色として設定
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
            // 必要に応じて他の更新処理を行う
        }
    }

    handleContextMenu(e, coordinate) {
        e.preventDefault();
        // パレット固有のコンテキストメニューを表示
        // 例: 色の編集、削除など
    }

    handleColorDrag(coordinate) {
        // ドラッグ操作による色の並び替えなどの処理
    }

    getColorAtCoordinate(coordinate) {
        // 座標から色を取得する処理
        // この実装は、パレットの構造によって異なります
    }



    get colorCount() { return this._colorCount; }

    //BaseDataLayer
    getData() {
        return this.colors;
    }
    //BaseDataLayer
    setData(data) {
        if (Array.isArray(data) && data.every(color => color instanceof Color)) {
            this.setColors(data);
        }
    }
    //BaseDataLayer
    copyData() {
        return [...this.colors];
    }

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColors(colors) {
        this.colors = colors;
        this._colorCount = this.colors.length;
    }

    setColorAtIndex(index, color) {
        if (!this.isValidIndex(index)) return false;   
        this.colors[index] = color;
        return true;
    }

    getColorAtIndex(index) {
        if (!this.isValidIndex(index)) return null;
        return this.colors[index];
    }


    
    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        this.colors.forEach((color, index) => {
            const row = Math.floor(index / Math.ceil(Math.sqrt(this.colorCount)));
            const col = index % Math.ceil(Math.sqrt(this.colorCount));
            ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
            ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
        });
    }

    clear() {
        this.clearData();
    }

    clearData(){
        this.colors = this.colors.map(() => new Color(255, 255, 255, 0));
    }

    copy() {
        const newLayer = new PaletteDataLayer(`${this.name} (Copy)`, this.width, this.height, this.colorCount);
        newLayer.colors = [...this.colors];
        return super.applyProps(newLayer);
    }

    // データ構造的なresize
    // resize(newWidth, newHeight, newColorCount) {
    //     super.resize(newWidth, newHeight, Math.ceil(Math.sqrt(newColorCount)), Math.ceil(newColorCount / Math.ceil(Math.sqrt(newColorCount))));
    //     const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 255));
    //     for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
    //         newColors[i] = this.colors[i];
    //     }
    //     this.colors = newColors;
    //     this._colorCount = newColorCount;
    // }

    

}

export class PaletteCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, canvasWidth, canvasHeight, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, canvasWidth, canvasHeight, temp_rowCount, temp_colCount);

        this.id = `palettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        this.colors = Array(colorCount).fill(new Color(255, 255, 255, 0));   
        this._colorCount = colorCount;
    }

    get colorCount() { return this._colorCount; }

    //BaseDataLayer
    getData() {
        return this.colors;
    }

    //BaseDataLayer
    setData(data) {
        if (Array.isArray(data) && data.every(color => color instanceof Color)) {
            this.setColors(data);
        }
    }

    //BaseDataLayer
    copyData() {
        return [...this.colors];
    }    

    isValidIndex(index) {
        return index >= 0 && index < this.colorCount;
    }

    setColors(colors) {
        this.colors = colors;
        this._colorCount = this.colors.length;
        this.render();
    }

    setColorAtIndex(index, color) {
        if (!this.isValidIndex(index)) return false;   
        this.colors[index] = color;
        this.renderColor(index);
        return true;
    }

    getColorAtIndex(index) {
        if (!this.isValidIndex(index)) return null;
        return this.colors[index];
    }

    renderColor(index) {
        const row = Math.floor(index / this.colCount);
        const col = index % this.colCount;
        const color = this.colors[index];

        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(col * this.cellWidth, row * this.cellHeight, this.cellWidth, this.cellHeight);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.colors.forEach((_, index) => this.renderColor(index));
    }
    
    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }    
    
    clear() {
        this.clearData();
        this.clearCanvas();
        this.render();
    }

    clearData(){
        this.colors = this.colors.map(() => new Color(255, 255, 255, 255));
    }

    // clearCanvas(){
    //     this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);        
    // }

    copy() {
        const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.colorCount);
        newLayer.colors = [...this.colors];
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newColorCount) {
        const newRowCount = Math.ceil(Math.sqrt(newColorCount));
        const newColCount = Math.ceil(newColorCount / newRowCount);
        super.resize(newWidth, newHeight, newRowCount, newColCount);

        const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 255));
        for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
            newColors[i] = this.colors[i];
        }
        this.colors = newColors;
        this._colorCount = newColorCount;
        this.render();
    }
 
    // copy() {
    //     const newLayer = new PaletteCanvasLayer(`${this.name} (Copy)`, this.canvas.width, this.canvas.height, this.colorCount);
    //     newLayer.ctx.drawImage(this.canvas, 0, 0);
    //     newLayer.colors = [...this.colors];
    //     newLayer.blendMode = this.blendMode;
    //     newLayer.visible = this.visible;
    //     newLayer.opacity = this.opacity;
    //     return newLayer;
    // }

    // resize(newWidth, newHeight, newColorCount) {
    //     const tempCanvas = document.createElement('canvas');
    //     tempCanvas.width = this.canvas.width;
    //     tempCanvas.height = this.canvas.height;
    //     const tempCtx = tempCanvas.getContext('2d');
    //     tempCtx.drawImage(this.canvas, 0, 0);

    //     const newColors = Array(newColorCount).fill(new Color(255, 255, 255, 0));
    //     for (let i = 0; i < Math.min(this.colorCount, newColorCount); i++) {
    //         newColors[i] = this.colors[i];
    //     }
    //     this.colors = newColors;

    //     this.canvas.width = newWidth;
    //     this.canvas.height = newHeight;
    //     this._colorCount = newColorCount;

    //     this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
    //     this.render();
    // }


}



import { BaseLayer, BaseDataLayer, BaseCanvasLayer } from '../../layer/layer.js';
import { Color } from '../../../color.js';
import { GridMixin } from '../gridMixin.js';
import { ToolManager } from '../../../tool/toolManager.js';
import { LinePalette, GridPalette } from './palette.js';

export class PPaletteDataLayer extends GridMixin(BaseDataLayer) {
    constructor(name, width, height, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, width, height, temp_rowCount, temp_colCount);

        this.id = `ppalettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        // GridPaletteインスタンスを作成
        this.palette = new GridPalette(temp_rowCount, temp_colCount);
        // デフォルトの透明色で初期化
        this.palette.setColors(Array(temp_rowCount).fill().map(() => 
            Array(temp_colCount).fill(new Color(255, 255, 255, 0))
        ));
    }

    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
        }
    }    

    handleColorSelection(coordinate) {
        const row = Math.floor(coordinate / this.colCount);
        const col = coordinate % this.colCount;
        const selectedColor = this.palette.getColorAt(row, col);

        if (selectedColor) {
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
        }
    }

    // BaseDataLayerの実装
    getData() {
        return this.palette.colors;
    }

    setData(data) {
        if (Array.isArray(data) && Array.isArray(data[0])) {
            this.palette.setColors(data);
        }
    }

    copyData() {
        return this.palette.copy().colors;
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                const color = this.palette.getColorAt(row, col);
                ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
                ctx.fillRect(
                    col * this.cellWidth,
                    row * this.cellHeight,
                    this.cellWidth,
                    this.cellHeight
                );
            }
        }
    }

    clear() {
        this.palette = new GridPalette(this.rowCount, this.colCount);
    }

    copy() {
        const newLayer = new PPaletteDataLayer(
            `${this.name} (Copy)`,
            this.width,
            this.height,
            this.rowCount * this.colCount
        );
        newLayer.palette = this.palette.copy();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        super.resize(newWidth, newHeight, newRowCount, newColCount);
        const newPalette = new GridPalette(newRowCount, newColCount);
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this.rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this.colCount, newColCount); j++) {
                const color = this.palette.getColorAt(i, j);
                newPalette.setColorAt(i, j, color);
            }
        }
        
        this.palette = newPalette;
    }
}

export class PPaletteCanvasLayer extends GridMixin(BaseCanvasLayer) {
    constructor(name, canvasWidth, canvasHeight, colorCount) {
        const temp_rowCount = Math.ceil(Math.sqrt(colorCount));
        const temp_colCount = temp_rowCount;
        super(name, canvasWidth, canvasHeight, temp_rowCount, temp_colCount);

        this.id = `ppalettelayer_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        this.layerType = 'palette';
        this.classStructure = 'layer';

        // GridPaletteインスタンスを作成
        this.palette = new GridPalette(temp_rowCount, temp_colCount);
        // デフォルトの透明色で初期化
        this.palette.setColors(Array(temp_rowCount).fill().map(() => 
            Array(temp_colCount).fill(new Color(255, 255, 255, 0))
        ));
    }

    handleLayerAction(action, e, coordinate) {
        switch (action) {
            case 'LeftClick':
            case 'LeftDown':
                this.handleColorSelection(coordinate);
                break;
        }
    }    

    handleColorSelection(coordinate) {
        const row = Math.floor(coordinate / this.colCount);
        const col = coordinate % this.colCount;
        const selectedColor = this.palette.getColorAt(row, col);

        if (selectedColor) {
            const toolManager = ToolManager.getInstance();
            toolManager.setCurrentColor(selectedColor);
            toolManager.updateCurrentToolDisplay();
            toolManager.updateColorPicker(selectedColor);
        }
    }

    // BaseDataLayerの実装
    getData() {
        return this.palette.colors;
    }

    setData(data) {
        if (Array.isArray(data) && Array.isArray(data[0])) {
            this.palette.setColors(data);
            this.render();
        }
    }

    copyData() {
        return this.palette.copy().colors;
    }

    renderColor(row, col) {
        const color = this.palette.getColorAt(row, col);
        this.ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${color.a / 255})`;
        this.ctx.fillRect(
            col * this.cellWidth,
            row * this.cellHeight,
            this.cellWidth,
            this.cellHeight
        );
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let row = 0; row < this.rowCount; row++) {
            for (let col = 0; col < this.colCount; col++) {
                this.renderColor(row, col);
            }
        }
    }

    draw(ctx, layerHolder) {
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        ctx.drawImage(this.canvas, 0, 0);
    }

    clear() {
        this.palette = new GridPalette(this.rowCount, this.colCount);
        this.clearCanvas();
        this.render();
    }

    copy() {
        const newLayer = new PPaletteCanvasLayer(
            `${this.name} (Copy)`,
            this.canvas.width,
            this.canvas.height,
            this.rowCount * this.colCount
        );
        newLayer.palette = this.palette.copy();
        newLayer.render();
        return super.applyProps(newLayer);
    }

    resize(newWidth, newHeight, newRowCount, newColCount) {
        // キャンバスの内容を一時保存
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);

        // 基底クラスのリサイズを実行
        super.resize(newWidth, newHeight, newRowCount, newColCount);

        // 新しいパレットを作成
        const newPalette = new GridPalette(newRowCount, newColCount);
        
        // 既存の色をコピー
        for (let i = 0; i < Math.min(this.rowCount, newRowCount); i++) {
            for (let j = 0; j < Math.min(this.colCount, newColCount); j++) {
                const color = this.palette.getColorAt(i, j);
                newPalette.setColorAt(i, j, color);
            }
        }
        
        this.palette = newPalette;

        // キャンバスの内容を新しいサイズに合わせて描画し直す
        this.ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
        this.render();
    }
}

