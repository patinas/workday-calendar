import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {copy} from '../src/i18n.js';

const css=(await readFile(new URL('../public/style.css',import.meta.url),'utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
const build=await readFile(new URL('../scripts/build.js',import.meta.url),'utf8');

// Every rule in the stylesheet as {media, selectors, decl}; rules inside @media carry the query.
function parseRules(text,media=''){
 const rules=[];let i=0;
 while(i<text.length){
  const open=text.indexOf('{',i);if(open<0)break;
  const head=text.slice(i,open).trim();let depth=1,j=open+1;
  while(depth&&j<text.length){if(text[j]==='{')depth++;else if(text[j]==='}')depth--;j++;}
  const body=text.slice(open+1,j-1);
  if(head.startsWith('@media'))rules.push(...parseRules(body,head));
  else{
   const decl={};
   for(const part of body.split(';')){const k=part.indexOf(':');if(k>0)decl[part.slice(0,k).trim()]=part.slice(k+1).trim();}
   rules.push({media,selectors:head.split(',').map(s=>s.trim()),decl});
  }
  i=j;
 }
 return rules;
}
const rules=parseRules(css);
const tokens=rules.find(r=>r.selectors.includes(':root')).decl;
const resolve=value=>String(value).replace(/var\((--[a-z-]+)\)/g,(_,name)=>{assert.ok(tokens[name],`token ${name} is not declared in :root`);return tokens[name];});
// The value a selector ends up with outside media queries (later rules win, as in the cascade for equal selectors).
function declared(selector,property){
 let value;
 for(const r of rules)if(!r.media&&r.selectors.includes(selector)&&r.decl[property]!==undefined)value=r.decl[property];
 return value;
}
function colourOf(selector,property){
 const raw=declared(selector,property)??(property==='background'?declared(selector,'background-color'):undefined);
 if(raw===undefined)return null;
 const hex=resolve(raw).match(/#[0-9a-f]{3,8}\b/i);
 assert.ok(hex,`${selector} ${property}: ${raw} is not a hex colour`);
 let h=hex[0].slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');
 return [0,2,4].map(k=>parseInt(h.slice(k,k+2),16));
}
const luminance=rgb=>{const [r,g,b]=rgb.map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4;});return 0.2126*r+0.7152*g+0.0722*b;};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
// Every string in a language's copy, nested objects and lists included, as [dotted key, text].
const strings=(node,prefix='')=>Object.entries(node).flatMap(([key,value])=>typeof value==='object'?strings(value,prefix+key+'.'):[[prefix+key,String(value)]]);
const px=value=>{const m=String(value).match(/(-?[\d.]+)(px|rem|em)\b/);return m?parseFloat(m[1])*(m[2]==='px'?1:16):null;};

test('text and control colours meet WCAG AA, computed from the :root tokens',()=>{
 const paper=['body','background'],surface=['.panel','background'],panel=['.result','background'];
 const pairs=[
  [['body','color'],paper,4.5],[['body','color'],surface,4.5],
  [['.hero p','color'],paper,4.5],[['.hero .scope','color'],paper,4.5],
  [['.brand-tool','color'],paper,4.5],[['.language-label','color'],paper,4.5],
  [['.help','color'],surface,4.5],[['.note','color'],surface,4.5],[['.note','color'],paper,4.5],
  [['.notice','color'],paper,4.5],[['.info p','color'],paper,4.5],[['.legal p','color'],paper,4.5],
  [['footer','color'],paper,4.5],[['.tabs button','color'],surface,4.5],
  [['button.primary','color'],['button.primary','background'],4.5],[['button.primary','color'],['.primary:hover','background'],4.5],
  [['.result','color'],panel,4.5],[['.result h2','color'],panel,4.5],[['.metrics span','color'],panel,4.5],[['.currency','color'],panel,4.5],
  [['.error','color'],['.error','background'],4.5],
  [['input:disabled','color'],['input:disabled','background'],4.5],
  [['body','color'],['.week input:checked+span','background'],4.5],[['body','color'],['.actions button:hover','background'],4.5],
  [['select','border'],surface,3],[['select','border'],paper,3],[['.week span','border'],surface,3],
  [[':focus-visible','outline'],paper,3],[[':focus-visible','outline'],surface,3]
 ];
 let checked=0;
 for(const [fg,bg,need] of pairs){
  const text=colourOf(...fg),behind=colourOf(...bg);
  if(!text||!behind)continue;
  const ratio=contrast(text,behind);checked++;
  assert.ok(ratio>=need,`${fg.join(' ')} on ${bg.join(' ')} is ${ratio.toFixed(2)}:1, needs ${need}:1`);
 }
 assert.ok(checked>=pairs.length-4,`only ${checked} of ${pairs.length} colour pairs still exist in the stylesheet`);
});

test('no text under 12px at any width',()=>{
 for(const r of rules)for(const property of ['font-size','font']){
  const value=r.decl[property];if(value===undefined)continue;
  const sizes=value.includes('clamp(')?[px(value.match(/clamp\(([^,]+),/)[1])]:[px(value)];
  for(const size of sizes)assert.ok(size===null||size>=12,`${r.selectors.join(',')} ${r.media} sets ${property}:${value}`);
 }
});

test('no label is set in capitals or letter-spaced',()=>{
 for(const r of rules){
  assert.notEqual(r.decl['text-transform'],'uppercase',`${r.selectors.join(',')} is uppercase`);
  assert.doesNotMatch(r.decl['font-variant']??'',/small-caps/,`${r.selectors.join(',')} is small caps`);
  const spacing=r.decl['letter-spacing'];
  if(spacing!==undefined)assert.ok(parseFloat(spacing)<=0.03,`${r.selectors.join(',')} is letter-spaced ${spacing}`);
 }
});

test('the hero opens on its heading and keeps the scope line under the intro',()=>{
 assert.ok(build.includes('<section class="hero"><h1>${t.title}</h1><p>${t.intro}</p><p class="scope">${t.tag}</p></section>'),'the hero is heading, intro, scope line, in that order');
 assert.ok(!build.includes('class="eyebrow"'),'no eyebrow above the heading');
 for(const lang of ['en','da'])assert.ok(copy[lang].tag.trim(),`${lang} scope line is kept`);
});

test('no middle-dot meta strings, dashes or arrows in copy and templates',()=>{
 const tells=/ \u00b7 |[\u2014\u2013]|[\u2190-\u21ff\u2794\u279c]/;
 for(const lang of ['en','da'])for(const [key,value] of strings(copy[lang]))assert.doesNotMatch(value,tells,`${lang}.${key}`);
 // The terms page is legal text and is not reworded: its year range keeps the en dash.
 const templates=build.replace('Supported years: 1900\u20132099.','').replace('Underst\u00f8ttede \u00e5r: 1900\u20132099.','');
 for(const [n,line] of templates.split('\n').entries()){const found=line.match(tells);assert.ok(!found,`scripts/build.js line ${n+1}: "${found&&line.slice(Math.max(0,found.index-30),found.index+30)}"`);}
});

test('standalone links and controls are at least 44px tall',()=>{
 const targets=['nav a','.privacy-settings','.info .panel>a','.legal .more a','summary','.check','button.primary','.actions button','header select','select','.tabs button'];
 for(const selector of targets){
  const height=px(declared(selector,'min-height'));
  assert.ok(height>=44,`${selector} has min-height ${declared(selector,'min-height')}`);
 }
 assert.ok(px(declared('.week span','height'))>=44&&px(declared('.week span','width'))>=44,'weekday chips are 44px squares');
 for(const r of rules)if(r.media)for(const property of ['min-height','height']){
  const value=r.decl[property];
  if(value!==undefined&&r.selectors.some(s=>/select|button|summary|nav a|\.check|\.week span|\.privacy-settings/.test(s)))assert.ok(px(value)>=44,`${r.selectors.join(',')} ${r.media} shrinks to ${value}`);
 }
 assert.ok(build.includes('<a href="/${l}/guide/">${t.guide}</a><a href="/${l}/method/">${t.sources}</a>'),'guide and method links are two 44px targets with no dot between them');
});

test('a disabled field looks disabled',()=>{
 assert.notEqual(resolve(declared('input:disabled','background')),resolve(declared('select','background')));
 assert.equal(declared('input:disabled','cursor'),'not-allowed');
});

test('every control shows an instant keyboard focus ring',()=>{
 const ring=declared(':focus-visible','outline');
 assert.match(ring,/^[3-9]px solid var\(--clay\)$/);
 for(const r of rules){
  if(r.selectors.some(s=>s.includes('focus')))continue;
  assert.doesNotMatch(r.decl.outline??'',/^(none|0)/,`${r.selectors.join(',')} removes the outline`);
  assert.doesNotMatch(r.decl.transition??'',/all|outline/,`${r.selectors.join(',')} animates the ring`);
 }
});

test('long words and tables cannot push a phone screen sideways',()=>{
 for(const root of ['html','body'])assert.equal(declared(root,'overflow-x'),'clip');
 assert.equal(declared('h1','overflow-wrap'),'break-word');
 assert.equal(declared('h1','min-width'),'0');
 const phone=rules.filter(r=>r.media&&/max-width:\s*(380|760)px/.test(r.media));
 assert.ok(phone.some(r=>r.selectors.includes('td:first-child')&&r.decl['white-space']==='normal'),'first table column may wrap on phones');
});

test('English and Danish copy stay in step',()=>{
 assert.deepEqual(strings(copy.en).map(([key])=>key).sort(),strings(copy.da).map(([key])=>key).sort());
 for(const lang of ['en','da'])for(const [key,value] of strings(copy[lang]))assert.ok(value.trim(),`${lang}.${key} is empty`);
});

test('nothing is parked off-screen: the skip link is clipped until it has focus',()=>{
 for(const r of rules)for(const property of ['left','right','margin-left','text-indent']){
  const value=px(r.decl[property]);
  assert.ok(value===null||value>-1000,`${r.selectors.join(',')} sets ${property}:${r.decl[property]}`);
 }
 assert.equal(declared('.skip-link:not(:focus)','clip-path'),'inset(50%)');
});
