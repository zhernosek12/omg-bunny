// Extracts base64 data URLs from the ASSETS object in index.html.
// Writes each entry to assets/img/<key>.<ext> and prints a JS manifest to stdout.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const m=html.match(/const ASSETS=(\{[\s\S]*?\});/);
if(!m)throw new Error('ASSETS object not found');
const ASSETS=eval('('+m[1]+')');
const outDir=path.join(root,'assets','img');
fs.mkdirSync(outDir,{recursive:true});
const manifest={};
for(const[k,url]of Object.entries(ASSETS)){
  const mm=/^data:image\/(\w+);base64,(.+)$/.exec(url);
  if(!mm)throw new Error('bad data url for '+k);
  const ext=mm[1]==='jpeg'?'jpg':mm[1];
  const file=`${k}.${ext}`;
  fs.writeFileSync(path.join(outDir,file),Buffer.from(mm[2],'base64'));
  manifest[k]=`assets/img/${file}`;
}
fs.writeFileSync(path.join(root,'assets','manifest.json'),JSON.stringify(manifest,null,2));
console.log(`wrote ${Object.keys(manifest).length} assets to ${outDir}`);
