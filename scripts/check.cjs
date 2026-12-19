'use strict';
// Run after building. These checks use only Node built-ins, no network or browser.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const file = (...parts) => path.join(root, ...parts);
const read = (...parts) => fs.readFileSync(file(...parts));
const tracks = fs.existsSync(file('native/music/groove.mp3'));
for (const [version, folder, ext] of [['desktop','assets','jpg'],['mobile','compact','webp']]) {
  const html = read('native/stage', version + '.html').toString('utf8');
  assert(html.startsWith('<!DOCTYPE html>'), 'Missing HTML document');
  assert(!/window\.test=|<!-- APP -->|\/\* STYLE \*\//.test(html),'Unexpected test code or missing bundles');
  assert(!/<(?:script|img|link|audio|video)\b[^>]*\b(?:href|src)=["'](?:https?:)?\/\//i.test(html), 'Network dependency in page');
  const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.equal(matches.length,1);
  new vm.Script(matches[0][1], {filename:version+'.js'});
  const images = fs.readdirSync(file('studio','compact')).filter(n=>n.endsWith('.webp'));
  assert(images.length>=9,'Incomplete textures');
  for(const name of images){
    const bytes = read('studio',folder,name.replace(/webp$/,ext));
    assert(html.includes(bytes.toString('base64')), 'Missing texture '+name);
  }
  if(tracks)assert(html.includes(read('native/music/groove.mp3').toString('base64')), 'Music missing');
  for (const id of ['stick','view','collection','memory','deck','postcard','music','stubs']) {
    assert(html.includes('id="'+id+'"'), 'Missing UI: '+id);
  }
  console.log(version+' OK · '+images.length+' textures · '+(tracks?'MP3 + music box':'music box'));
}
