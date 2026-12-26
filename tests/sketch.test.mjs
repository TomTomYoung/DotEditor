import test from 'node:test';
import assert from 'node:assert/strict';
import { compileSketch } from '../modules/board/animation/sketch-language.js';
import { validateSketch } from '../modules/board/animation/sketch.js';
import { examples } from '../modules/board/animation/sketch-examples.js';

test('setup runs once and arrays, functions and draw state persist between frames', () => {
    const results = [],
        globals = { width: 32, frameCount: 1 };
    const draw = compileSketch(
        `
        float[] x = new float[4];
        float twice(float n) { return 2*n; }
        void setup() {
          for (int i=0; i<x.length; ++i) x[i]=width/2;
        }
        void draw(){
          x[0]+=frameCount;
          for(int i=0;i<4;i++){
            if(i==1) continue;
            if(i>2) break;
            log(twice(x[i]));
          }
        }
    `,
        { log: (n) => results.push(n) },
        globals,
    );
    draw();
    globals.frameCount++;
    draw();
    assert.deepEqual(results, [34, 32, 38, 32]);
});
test('precedence, branches, short-circuit, local scopes, functions and color', () => {
    const results = [];
    const draw = compileSketch(
        `
        int n=8;
        int fact(int n){ return n<=1?1:n*fact(n-1); }
        void draw(){
            if(true || missing) {int n=0; while (n<3) n++; log(n);}
            log(n);log(fact(5));log(1+2*3-6/2);log(#ABCDEF);
        }
    `,
        { log: (n) => results.push(n) },
        {},
    );
    draw();
    assert.deepEqual(results, [3, 8, 120, 4, '#ABCDEF']);
});
test('line locations, array limits, recursion guard and runaway loop guard', () => {
    const run = (code) => () => compileSketch('void draw(){\n' + code + '\n}', {}, {})();
    assert.throws(run('missing();'), /2 行目/);
    assert.throws(run('float a=;'), /2 行目/);
    assert.throws(run('int[] a=new int[2];a[2]=0;'), /添字/);
    assert.throws(run('draw();'), /深すぎ/);
    assert.throws(run('while(true){}'), /計算量/);
    assert.throws(run('window.document;'), /length/);
    assert.throws(run('constructor();'), /未定義/);
});
test('recipe validation leaves presets intact and rejects invalid frame budgets', () => {
    examples.forEach((r) => assert.deepEqual(validateSketch(r), r));
    assert.throws(() => validateSketch({ ...examples[0], count: 301 }));
    assert.throws(() => validateSketch({ ...examples[0], w: 1024, h: 1024 }));
    assert.throws(() => validateSketch({ ...examples[0], values: { bad: {} } }));
});
