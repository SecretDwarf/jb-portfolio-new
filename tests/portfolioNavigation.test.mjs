import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sneekePreviewUrl,isSneekePreview,withoutSneeke,toggleView} from '../src/portfolioNavigation.mjs';
test('Sneeke link opens on the homepage and closing preserves unrelated URL state',()=>{
 const url=new URL(sneekePreviewUrl+'&source=portfolio#intro','https://www.jacobbriggs.us');
 assert.equal(isSneekePreview(url),true);
 assert.equal(isSneekePreview(new URL('/portfolio?play=sneeke',url)),false);
 assert.equal(isSneekePreview(new URL('/?play=unrelated',url)),false);
 assert.deepEqual(withoutSneeke(url),{pathname:'/',search:'?source=portfolio',hash:'#intro'});
 assert.equal(isSneekePreview(withoutSneeke(url)),false);
});
test('the selected design toggles back to Minimalist',()=>{
 for(const mode of ['arcade','studio','minimal']){
  assert.equal(toggleView('minimal',mode),mode);
  assert.equal(toggleView(mode,mode),'minimal');
 }
 assert.equal(toggleView('arcade','studio'),'studio');
});
