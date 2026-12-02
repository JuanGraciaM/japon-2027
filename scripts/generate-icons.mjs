import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Resvg } from '@resvg/resvg-js';
const svg=readFileSync('public/icons/icon.svg','utf8');
const data=svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
if(data&&createHash('sha256').update(Buffer.from(data[1],'base64')).digest('hex')!=='54d6800e8022fb3c803bef0c8264e2779d493c984961e64b4c84fba1128abea2')throw Error('Icon image checksum mismatch');
mkdirSync('public/icons',{recursive:true});
for (const size of [180,192,512]) {
 const img=new Resvg(svg,{fitTo:{mode:'width',value:size}}).render();
 writeFileSync('public/icons/icon-'+size+'.png',img.asPng());
}
writeFileSync('public/icons/maskable-512.png',new Resvg(svg,{fitTo:{mode:'width',value:512}}).render().asPng());
