import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

await mkdir('dist/assets',{ recursive:true });
await cp('public','dist',{ recursive:true });
await build({
  entryPoints: ['src/styles/index.css'],
  bundle: true,
  minify: true,
  outfile: 'dist/style.css',
  // Keep the URLs relative to the bundle. Font files are copied to dist/assets below.
  external: ['*.woff2'],
});
const assets = await readdir('public/assets');
for (const [family, weights] of [['barlow', [400, 600, 700]], ['barlow-semi-condensed', [600]]]) {
  const pkg = 'node_modules/@fontsource/' + family;
  for (const weight of weights) {
    const name = family + '-' + weight + '.woff2';
    await cp(pkg + '/files/' + family + '-latin-' + weight + '-normal.woff2', 'dist/assets/' + name);
    assets.push(name);
  }
  await cp(pkg + '/LICENSE', 'dist/assets/' + family + '-LICENSE.txt');
  assets.push(family + '-LICENSE.txt');
}
for (const family of ['roboto', 'roboto-condensed']) {
  const pkg = 'node_modules/@fontsource-variable/' + family;
  const name = family + '-cyrillic';
  await cp(pkg + '/files/' + name + '-wght-normal.woff2', 'dist/assets/' + name + '.woff2');
  await cp(pkg + '/LICENSE', 'dist/assets/' + family + '-LICENSE.txt');
  assets.push(name + '.woff2', family + '-LICENSE.txt');
}
await build({ entryPoints:['src/theme.js'],bundle:true,format:'iife',minify:true,outfile:'dist/theme.js' });
await build({ entryPoints:['src/main.js'],bundle:true,format:'esm',minify:true,outfile:'dist/app.js',legalComments:'eof' });
const musicFont = 'node_modules/@vexflow-fonts/bravura';
await cp(musicFont + '/bravura.woff2', 'dist/assets/bravura.woff2');
await cp(musicFont + '/LICENSE.txt', 'dist/assets/bravura-LICENSE.txt');
await cp('node_modules/three/LICENSE','dist/assets/three-LICENSE.txt');
assets.push('bravura.woff2', 'bravura-LICENSE.txt', 'three-LICENSE.txt');
const files = ['index.html','style.css','theme.js','app.js',...assets.sort().map(f=>'assets/'+f)];
const hash=createHash('sha256');
for (const file of files) hash.update(await readFile('dist/'+file));
const version=hash.digest('hex').slice(0,12);
await writeFile('dist/sw.js',`
const prefix = 'flute-study-' + self.registration.scope + '-';
const cacheName = prefix + '${version}';
const files = ${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  const scope=new URL(self.registration.scope);
  if (url.origin!==scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path=url.pathname.slice(scope.pathname.length) || 'index.html';
  if (!files.includes(path)) return;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(new URL(path,scope))).then(hit=>hit || fetch(event.request)));
});
`);
