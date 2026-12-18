import assert from 'node:assert/strict';
import test from 'node:test';
import {readingBody,readingLanguages,readingNav} from '../scripts/reading-ui.js';

test('reading pages link to the same topic in both languages without script',()=>{
 for(const l of ['da','en']){
  const nav=readingLanguages(l,'guide/');
  for(const k of ['da','en'])assert.match(nav,new RegExp(`href="/${k}/guide/" lang="${k}" hreflang="${k}"${l===k?' aria-current="page"':''}`));
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1);
  assert.match(readingNav(l,'guide/'),new RegExp(`href="/${l}/guide/" aria-current="page"`));
  assert.match(readingNav(l,'guide/'),new RegExp(`href="/${l}/"`));
 }
});

test('reading frame preserves article HTML and keeps legal pages free of recommendations',()=>{
 const body='<article class="legal"><h1>Original</h1><p>Existing content</p></article>';
 for(const l of ['da','en']){
  const guide=readingBody(l,'guide/',body);
  assert.ok(guide.includes(body));
  assert.match(guide,/href="#article-content"/);
  assert.match(guide,/id="article-content" tabindex="-1"/);
  assert.match(guide,/<aside class="reading-related"/);
  for(const path of ['privacy/','terms/']){
   const legal=readingBody(l,path,body);assert.ok(legal.includes(body));assert.doesNotMatch(legal,/<aside/);
  }
 }
});
