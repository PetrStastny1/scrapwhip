const fs=require('node:fs');
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
for(const f of fs.readdirSync('fonts').filter(f=>f.endsWith('.ttf')))GlobalFonts.registerFromPath('fonts/'+f,'Racing');
const parts=['core','art','arena','scene','title'];
const api=Function(parts.map(s=>fs.readFileSync('src/'+s+'.js','utf8')).join('\n')+'\nreturn {SW,Art,Scene,Title}')();
const A=api.Art(createCanvas);
module.exports={fs,createCanvas,loadImage,...api,A};
