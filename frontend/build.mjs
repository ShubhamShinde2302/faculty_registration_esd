import { rollup } from 'rollup';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import replace from '@rollup/plugin-replace';
import { transform } from 'sucrase';
import fs from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve('../src/main/resources/static');
await fs.mkdir(outDir, { recursive: true });

const cssChunks = [];

function jsxAndCssPlugin() {
  return {
    name: 'jsx-and-css',
    transform(code, id) {
      if (id.endsWith('.css')) {
        cssChunks.push(code);
        return { code: '', map: null };
      }
      if (id.endsWith('.jsx')) {
        const result = transform(code, {
          transforms: ['jsx'],
          jsxRuntime: 'automatic',
          production: true,
        });
        return { code: result.code, map: null };
      }
      return null;
    },
  };
}

const bundle = await rollup({
  input: 'src/main.jsx',
  plugins: [
    replace({
      preventAssignment: true,
      'process.env.NODE_ENV': JSON.stringify('production'),
    }),
    jsxAndCssPlugin(),
    resolve({ extensions: ['.mjs', '.js', '.jsx', '.json'] }),
    commonjs(),
  ],
});

await bundle.write({
  file: path.join(outDir, 'app.js'),
  format: 'iife',
  name: 'FacultyRegistrationApp',
});
await bundle.close();

await fs.writeFile(path.join(outDir, 'style.css'), cssChunks.join('\n'), 'utf8');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Faculty registration · Academic ERP</title>
    <link rel="stylesheet" href="/style.css" />
    <script defer src="/app.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
console.log('Built React bundle to', outDir);
