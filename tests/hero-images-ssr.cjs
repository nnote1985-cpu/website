const fs=require('fs'),path=require('path'),Module=require('module'),ts=require('typescript'),assert=require('assert/strict');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const original=Module._load,root=path.resolve(__dirname,'..');
Module._load=function(id,parent,main){return original.call(this,id.startsWith('@/')?path.join(root,id.slice(2)):id,parent,main)};
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
require.extensions['.ts']=require.extensions['.tsx'];
require.extensions['.webp']=(m,f)=>{m.exports={src:'/'+path.relative(root,f).split(path.sep).join('/')}};
const Hero=require('../components/home/HeroExperience.tsx').default;
const {heroAssets}=require('../components/home/hero/assets.ts');
const slides=require('../public/hero/slides.json');
for(const {src} of slides){
  for(const variant of ['desktop','mobile']){
    const file=heroAssets[src][variant];
    assert(file.includes('/'+variant+'/'));
    assert(fs.statSync(path.join(root,file)).size < fs.statSync(path.join(root,'public',src)).size);
  }
}
const html=renderToStaticMarkup(React.createElement(Hero));
assert.equal((html.match(/<img /g)||[]).length,1);
assert(html.includes('srcSet="'+heroAssets[slides[0].src].mobile+'"'));
assert(html.includes('src="'+heroAssets[slides[0].src].desktop+'"'));
assert(html.includes('fetchPriority="high"'));
assert(!html.includes('/_next/image'));
assert(!html.includes('src="/hero/perspective1.webp"'));
console.log('PASS: static responsive hero, high priority opening image, optimized files for every slide');
