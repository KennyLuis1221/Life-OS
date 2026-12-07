import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';

await mkdir('www', {recursive:true});
for (const file of ['vendor','manifest.webmanifest','version.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']) {
  await cp('../'+file,'www/'+file,{recursive:true});
}
const page = await readFile('../index.html','utf8');
await writeFile('www/index.html', page.replace('</head>','<script src="native.js"></script></head>'));
await build({entryPoints:['native.js'],bundle:true,outfile:'www/native.js',format:'iife'});
