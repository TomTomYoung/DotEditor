

export class DrawingManager {

    constructor() {
        if (DrawingManager.instance) {
            return DrawingManager.instance;
        }
        DrawingManager.instance = this;
    }

    
}