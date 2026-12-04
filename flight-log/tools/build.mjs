import {copyFile,mkdir,readdir,readFile,unlink,writeFile} from 'node:fs/promises';
import {build,context} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {packAstronaut} from './astronaut.mjs';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const assets=['art/astronaut.webp','art/universe/stars.webp','art/universe/galaxy-nebula.webp','art/universe/asteroid.webp','art/standing-orbit.webp','art/seated-orbit.webp','third-party-notices.txt'];
const keep=new Set([...assets,'models/astronaut.glb','index.html','site.js','site.css']);
const options={entryPoints:['src/site.jsx'],external:['./art/*'],bundle:true,outdir:'dist',format:'esm',splitting:true,chunkNames:'modules/[name]-[hash]',minify:true,jsx:'automatic',metafile:true,define:{'process.env.NODE_ENV':'"production"'}};
await mkdir('dist/models',{recursive:true});
await mkdir('dist/art/universe',{recursive:true});
for(const path of assets)await copyFile('public/'+path,'dist/'+path);
await writeFile('dist/models/astronaut.glb',packAstronaut(await readFile('public/models/astronaut.glb')));

async function shell() {
  const result=await build({entryPoints:['src/firstPaint.jsx'],bundle:true,write:false,platform:'node',packages:'external',format:'cjs',jsx:'automatic'});
  const sandbox={module:{exports:{}},require:createRequire(import.meta.url)};
  vm.runInNewContext(result.outputFiles[0].text,sandbox);
  const html=(await readFile('public/index.html','utf8')).replace('<!--home-->',()=>sandbox.module.exports.default);
  await writeFile('dist/index.html',html);
}
await shell();
if(process.argv.includes('--serve')){
  const ctx=await context(options);await ctx.watch();
  const {port}=await ctx.serve({servedir:'dist',host:'127.0.0.1',port:Number(process.env.PORT||4173)});
  console.log('Portfolio preview at http://127.0.0.1:'+port);
}else{
  const result=await build(options);
  for(const file of Object.keys(result.metafile.outputs))keep.add(file.slice('dist/'.length));
  // dist is generated output. Keep source assets under public/ and asserts/.
  async function prune(directory=''){
    for(const file of await readdir('dist/'+directory,{withFileTypes:true})){
      const name=directory+file.name;
      if(file.isDirectory())await prune(name+'/');
      else if(!keep.has(name))await unlink('dist/'+name);
    }
  }
  await prune();
  console.log('Built static portfolio in dist/');
}
