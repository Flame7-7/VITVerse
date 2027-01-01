import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

// The Bun function is transported as a single base64 command argument.
await build({
  entryPoints: ['railway.js'], bundle: true, platform: 'node', format: 'esm',
  minify: true, outfile: 'railway-build.ts',
  plugins: [{
    name: 'compact-dashboard',
    setup(builder) {
      builder.onLoad({ filter: /\.html$/ }, async ({ path }) => {
        const html = gzipSync(await readFile(path)).toString('base64')
        return { contents: "import {gunzipSync} from 'node:zlib'; export default gunzipSync(Buffer.from('" + html + "','base64')).toString()" }
      })
    },
  }],
})
