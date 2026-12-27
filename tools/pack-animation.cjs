// Run after installing esbuild locally. The normal editor needs no build.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const sample = fs.readFileSync(path.join(root, 'samples/Explosion-15.png')).toString('base64');
const icons = fs.readFileSync(path.join(root, 'samples/Spell-objects.png')).toString('base64');
const art = fs.readFileSync(path.join(root, 'samples/Battle-art.png')).toString('base64');
const strikes = fs.readFileSync(path.join(root, 'samples/Strikes-art.png')).toString('base64');
const dir = 'modules/board/animation/';
const worker = esbuild.buildSync({
    absWorkingDir: root,
    entryPoints: [dir + 'sketch-worker.js'],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2020',
    charset: 'utf8',
}).outputFiles[0].text;
const code = esbuild
    .buildSync({
        absWorkingDir: root,
        entryPoints: [dir + 'studio.js'],
        bundle: true,
        write: false,
        format: 'iife',
        target: 'es2020',
        legalComments: 'inline',
        charset: 'utf8',
    })
    .outputFiles[0].text.replace('samples/Explosion-15.png', 'data:image/png;base64,' + sample)
    .replace('samples/Strikes-art.png', 'data:image/png;base64,' + strikes)
    .replace('samples/Battle-art.png', 'data:image/png;base64,' + art)
    .replace('samples/Spell-objects.png', 'data:image/png;base64,' + icons);
if (!code.includes(sample) || !code.includes(icons) || !code.includes(art) || !code.includes(strikes))
    throw Error('Sample was not embedded');
const html = read('animation.html')
    .replace(
        '<body>',
        process.argv.includes('--painted-strikes')
            ? '<body data-painted-strikes>'
            : process.argv.includes('--quick-strikes')
              ? '<body data-quick-strikes>'
              : process.argv.includes('--image-effects')
                ? '<body data-pictures>'
                : process.argv.includes('--explosions')
                  ? '<body data-explosions>'
                  : process.argv.includes('--node-samples')
                    ? '<body data-node-samples>'
                    : process.argv.includes('--nodes')
                      ? '<body data-nodes>'
                      : process.argv.includes('--sketch')
                        ? '<body data-sketch>'
                        : process.argv.includes('--gallery')
                          ? '<body data-gallery>'
                          : '<body>',
    )
    .replace(/<link[^>]*sketch\.css[^>]*>/, () => '<style>' + read(dir + 'sketch.css') + '</style>')
    .replace(/<link[^>]*nodes\.css[^>]*>/, () => '<style>' + read(dir + 'nodes.css') + '</style>')
    .replace(/<link[^>]*studio\.css[^>]*>/, () => '<style>' + read(dir + 'studio.css') + '</style>')
    .replace(/<a[^>]*id="compareEffects"[^>]*>[^<]*<\/a>/, '')
    .replace(/<a[^>]*id="editor"[^>]*>[\s\S]*?<\/a\s*>/, '<span>DotEditor</span>')
    .replace(
        /<script[^>]*studio\.js[^>]*><\/script>/,
        () =>
            '<script type="text/plain" id="skWorker">' +
            worker.replace(/<\/script/gi, '<\\/script') +
            '</script><script>' +
            code.replace(/<\/script/gi, '<\\/script') +
            '</script>',
    );
if (html.includes('id="editor"') || html.includes('src="modules/') || html.includes('href="modules/'))
    throw Error('Missing inline assets');
fs.writeFileSync(process.argv[2] || 'DotEditor-Animation.html', html);
