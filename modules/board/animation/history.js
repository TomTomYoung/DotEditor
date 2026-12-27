// Callers capture immutable snapshots. A new edit discards the redo branch.
export class History {
    constructor(limit = 50) {
        this.limit = limit;
        this.clear();
    }
    clear() {
        this.past = [];
        this.future = [];
    }
    record(state) {
        this.past.push(state);
        if (this.past.length > this.limit) this.past.shift();
        this.future.length = 0;
    }
    move(state, redo = false) {
        const [from, to] = redo ? [this.future, this.past] : [this.past, this.future];
        if (!from.length) return state;
        to.push(state);
        return from.pop();
    }
}
export function snapshotProject(p) {
    // Images and recipes are shared until edited. Never copy each canvas for a key change.
    return {
        ...p,
        layers: p.layers.map((l) => ({
            ...l,
            base: { ...l.base },
            frames: l.frames.map((f) => ({ ...f, key: f.key && { ...f.key } })),
        })),
    };
}
