export class AlignmentManager {
    static alignLeft(objects) {
        if (objects.length === 0) return;
        const leftMost = Math.min(...objects.map(obj => obj.getBoundingBox().x));
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(leftMost - bbox.x, 0);
        });
    }

    static alignCenter(objects) {
        if (objects.length === 0) return;
        const center = objects.reduce((sum, obj) => {
            const bbox = obj.getBoundingBox();
            return sum + (bbox.x + bbox.width / 2);
        }, 0) / objects.length;
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(center - (bbox.x + bbox.width / 2), 0);
        });
    }

    static alignRight(objects) {
        if (objects.length === 0) return;
        const rightMost = Math.max(...objects.map(obj => {
            const bbox = obj.getBoundingBox();
            return bbox.x + bbox.width;
        }));
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(rightMost - (bbox.x + bbox.width), 0);
        });
    }

    static alignTop(objects) {
        if (objects.length === 0) return;
        const topMost = Math.min(...objects.map(obj => obj.getBoundingBox().y));
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(0, topMost - bbox.y);
        });
    }

    static alignMiddle(objects) {
        if (objects.length === 0) return;
        const middle = objects.reduce((sum, obj) => {
            const bbox = obj.getBoundingBox();
            return sum + (bbox.y + bbox.height / 2);
        }, 0) / objects.length;
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(0, middle - (bbox.y + bbox.height / 2));
        });
    }

    static alignBottom(objects) {
        if (objects.length === 0) return;
        const bottomMost = Math.max(...objects.map(obj => {
            const bbox = obj.getBoundingBox();
            return bbox.y + bbox.height;
        }));
        objects.forEach(obj => {
            const bbox = obj.getBoundingBox();
            obj.translate(0, bottomMost - (bbox.y + bbox.height));
        });
    }

    static distributeHorizontally(objects) {
        if (objects.length < 3) return;
        objects.sort((a, b) => a.getBoundingBox().x - b.getBoundingBox().x);
        const first = objects[0].getBoundingBox();
        const last = objects[objects.length - 1].getBoundingBox();
        const totalWidth = last.x + last.width - first.x;
        const gap = totalWidth / (objects.length - 1);

        for (let i = 1; i < objects.length - 1; i++) {
            const bbox = objects[i].getBoundingBox();
            const targetX = first.x + i * gap;
            objects[i].translate(targetX - bbox.x, 0);
        }
    }

    static distributeVertically(objects) {
        if (objects.length < 3) return;
        objects.sort((a, b) => a.getBoundingBox().y - b.getBoundingBox().y);
        const first = objects[0].getBoundingBox();
        const last = objects[objects.length - 1].getBoundingBox();
        const totalHeight = last.y + last.height - first.y;
        const gap = totalHeight / (objects.length - 1);

        for (let i = 1; i < objects.length - 1; i++) {
            const bbox = objects[i].getBoundingBox();
            const targetY = first.y + i * gap;
            objects[i].translate(0, targetY - bbox.y);
        }
    }
}