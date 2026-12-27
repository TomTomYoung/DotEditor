// Only one connection per tab. Keeping checkpoints and trimming them is atomic.
let opening;
export function database() {
    return (opening ??= new Promise((resolve, reject) => {
        const r = indexedDB.open('DotEditor-studio', 1);
        r.onupgradeneeded = () => {
            for (const name of ['drafts', 'library'])
                r.result.createObjectStore(name, { keyPath: 'id', autoIncrement: true });
        };
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
    }));
}
export async function store(name, action, read = false) {
    const db = await database();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(name, read ? 'readonly' : 'readwrite');
        tx.onabort = () => reject(tx.error || Error('保存を中断しました'));
        const req = action(tx.objectStore(name));
        tx.oncomplete = () => resolve(req?.result);
    });
}
export const records = (name) => store(name, (s) => s.getAll(), true);
export function checkpoint(item) {
    return store('drafts', (s) => {
        const req = s.add(item);
        const keys = s.getAllKeys();
        keys.onsuccess = () => keys.result.slice(0, -12).forEach((id) => s.delete(id));
        return req;
    });
}
