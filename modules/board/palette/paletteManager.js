export class PaletteManager {
    constructor() {
        if (PaletteManager.instance) {
            return PaletteManager.instance;
        }
        PaletteManager.instance = this;
        this.paletteObjects = new Map();
        this.layerAssignments = new Map();
    }

    static getInstance() {
        if (!PaletteManager.instance) {
            PaletteManager.instance = new PaletteManager();
        }
        return PaletteManager.instance;
    }

    createPaletteObject(colors, rows, cols) {
        const id = this.generateUniqueId();
        const paletteObject = new PaletteObject(id, colors, rows, cols);
        this.paletteObjects.set(id, paletteObject);
        return id;
    }

    getPaletteObject(id) {
        return this.paletteObjects.get(id);
    }

    updatePaletteObject(id, colors) {
        const paletteObject = this.getPaletteObject(id);
        if (paletteObject) {
            paletteObject.colors = colors;
        }
    }

    deletePaletteObject(id) {
        this.paletteObjects.delete(id);
        this.layerAssignments.delete(id);
    }

    assignToLayer(paletteObjectId, layerId) {
        this.layerAssignments.set(paletteObjectId, layerId);
    }

    getPaletteObjectForLayer(layerId) {
        const paletteObjectId = Array.from(this.layerAssignments.entries())
            .find(([id, assignedLayerId]) => assignedLayerId === layerId)?.[0];
        return this.getPaletteObject(paletteObjectId);
    }

    generateUniqueId() {
        return 'palette_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}