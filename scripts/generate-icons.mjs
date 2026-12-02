import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
const svg=readFileSync('public/icons/icon.svg','utf8');
mkdirSync('public/icons',{recursive:true});
for (const size of [180,192,512]) {
 const img=new Resvg(svg,{fitTo:{mode:'width',value:size}}).render();
 writeFileSync('public/icons/icon-'+size+'.png',img.asPng());
}
const mask=svg.replace('<circle cx=', '<g transform="translate(51.2 51.2) scale(.8)"><circle cx=').replace('</svg>','</g></svg>');
writeFileSync('public/icons/maskable-512.png',new Resvg(mask,{fitTo:{mode:'width',value:512}}).render().asPng());
