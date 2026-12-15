import { readFileSync } from 'node:fs';
import { createESMConfig } from '../../scripts/rollup/base-config.mjs';
import { string } from 'rollup-plugin-string';

// Core package needs to handle .svg files as text
const svgPlugin = string({
  include: '**/*.svg',
});

// Next to every .svg.js chunk, emit:
// - the plain .svg file, so CDNs serve dist/svgs/tokens/branded/BTC.svg
// - a declaration file, so TypeScript consumers can deep-import raw SVG
//   strings without implicit-any errors,
//   e.g. `import btc from '@web3icons/core/svgs/tokens/branded/BTC.svg.js'`
const svgFilesPlugin = {
  name: 'svg-files',
  generateBundle(_, bundle) {
    for (const [fileName, chunk] of Object.entries(bundle)) {
      if (!fileName.endsWith('.svg.js')) continue;
      this.emitFile({
        type: 'asset',
        fileName: fileName.replace(/\.js$/, ''),
        source: readFileSync(chunk.facadeModuleId, 'utf-8'),
      });
      this.emitFile({
        type: 'asset',
        fileName: fileName.replace(/\.js$/, '.d.ts'),
        source: 'declare const svg: string\nexport default svg\n',
      });
    }
  },
};

const config = createESMConfig({
  input: 'src/index.ts',
  outputDir: 'dist',
  external: ['@web3icons/common'],
  generateDeclarations: true,
});

// Add SVG loader plugin
config.plugins.push(svgPlugin, svgFilesPlugin);

export default config;
