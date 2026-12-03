import { cp, mkdir } from 'node:fs/promises';
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
const options = {
  entryPoints: ['src/site.jsx'], external: ['./art/*'], bundle: true, outfile: 'dist/site.js',
  loader: { '.webp': 'dataurl' }, minify: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }
};
if (process.argv.includes('--serve')) {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: Number(process.env.PORT || 4173) });
  console.log('Portfolio preview at http://127.0.0.1:' + port);
} else {
  await build(options);
  console.log('Built static portfolio in dist/');
}
