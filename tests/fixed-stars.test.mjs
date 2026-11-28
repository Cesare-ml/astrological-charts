import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

const bundle=await build({stdin:{contents:`export {createFixedStarRing} from './src/lib/renderers/moduli/fixed-stars.renderer';`,
  resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm',target:'es2022'});
const {createFixedStarRing}=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);

test('markers preserve identities and true positions while magnitude controls visible size',()=>{
  const group=createFixedStarRing([{id:1,longitude:0,magnitude:-1},{id:2,longitude:90,magnitude:4},{id:3,longitude:180,magnitude:null}],0,2);
  assert.equal(group.userData.chartInteractionRole,'fixed-stars');
  assert.deepEqual(group.children.map(item=>[item.userData.fixedStarId,item.userData.trueLongitude]),[[1,0],[2,90],[3,180]]);
  group.children.forEach(item=>item.geometry.computeBoundingBox());
  const width=item=>item.geometry.boundingBox.max.x-item.geometry.boundingBox.min.x;
  assert.ok(width(group.children[0])>width(group.children[2]));
  assert.ok(width(group.children[2])>width(group.children[1]));
  assert.ok(Math.abs(group.children[0].position.x+2)<.2);
  group.children.forEach(item=>{item.geometry.dispose();item.material.dispose();});
});

test('conjunct markers have distinct display positions without changing source longitudes',()=>{
  const group=createFixedStarRing(Array.from({length:4},(_,i)=>({id:i+1,longitude:45,magnitude:2})),0,2);
  assert.equal(new Set(group.children.map(item=>`${item.position.x.toFixed(4)},${item.position.y.toFixed(4)}`)).size,4);
  assert.ok(group.children.every(item=>item.userData.trueLongitude===45));
  group.children.forEach(item=>{item.geometry.dispose();item.material.dispose();});
});

test('invalid records, duplicate ids and excess markers are bounded',()=>{
  const input=[null,{id:0,longitude:0,magnitude:0},{id:1,longitude:360,magnitude:0},
    {id:2,longitude:3,magnitude:NaN},{id:3,longitude:3,magnitude:null},{id:3,longitude:4,magnitude:2},
    ...Array.from({length:80},(_,i)=>({id:i+4,longitude:i*4,magnitude:2}))];
  const group=createFixedStarRing(input,0,2);
  assert.equal(group.children.length,32);
  assert.equal(group.children[0].userData.fixedStarId,3);
  assert.equal(new Set(group.children.map(item=>item.userData.fixedStarId)).size,32);
  assert.equal(createFixedStarRing(input,0,NaN).children.length,0);
  group.children.forEach(item=>{item.geometry.dispose();item.material.dispose();});
});

test('a dense catalogue still produces bounded finite positions',()=>{
  const group=createFixedStarRing(Array.from({length:200},(_,i)=>({id:i+1,longitude:45,magnitude:1})),0,2);
  assert.equal(group.children.length,32);
  assert.ok(group.children.every(item=>Number.isFinite(item.position.x) && Number.isFinite(item.position.y)));
  group.children.forEach(item=>{item.geometry.dispose();item.material.dispose();});
});
