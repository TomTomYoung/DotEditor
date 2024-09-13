export class SymbolManager {
    constructor() {
        this.symbols = new Map();
    }

    // シンボルを作成
    createSymbol(name, vectorObject) {
        if (this.symbols.has(name)) {
            throw new Error(`Symbol with name "${name}" already exists.`);
        }
        this.symbols.set(name, vectorObject.clone());
    }

    // シンボルを取得
    getSymbol(name) {
        return this.symbols.get(name);
    }

    // シンボルからインスタンスを作成
    createInstance(symbolName) {
        const symbol = this.getSymbol(symbolName);
        if (!symbol) {
            throw new Error(`Symbol with name "${symbolName}" does not exist.`);
        }
        return symbol.clone();
    }

    // シンボルを更新
    updateSymbol(name, newVectorObject) {
        if (!this.symbols.has(name)) {
            throw new Error(`Symbol with name "${name}" does not exist.`);
        }
        this.symbols.set(name, newVectorObject.clone());
    }

    // シンボルを削除
    deleteSymbol(name) {
        if (!this.symbols.has(name)) {
            throw new Error(`Symbol with name "${name}" does not exist.`);
        }
        this.symbols.delete(name);
    }

    // 登録されているシンボル名を取得
    getSymbolNames() {
        return Array.from(this.symbols.keys());
    }
}
