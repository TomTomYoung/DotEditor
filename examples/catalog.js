import { demos } from './demos.js';
import { processing } from './processing.js';
import { interfaces } from './interfaces.js';
import { effects } from './effects.js';
import { maps } from './maps.js';
import { objects } from './objects.js';
import { people } from './people.js';
import { basics } from './basics.js';
import { hinata } from './hinata.js';
import { isolate } from './kit.js';
export const examples = [hinata];
export async function example(id, part = null) {
    const item = examples.find((x) => x.id === id);
    if (!item) throw Error('作例が見つかりません');
    const p = await item.build();
    return part == null ? p : isolate(p, Number(part));
}
examples.push(...basics);
examples.push(...people);
examples.push(...objects);
examples.push(...maps);
examples.push(...effects);
examples.push(...interfaces);
examples.push(...processing);
examples.push(...demos);
