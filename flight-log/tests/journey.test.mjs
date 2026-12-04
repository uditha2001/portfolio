import test from 'node:test';
import assert from 'node:assert/strict';
import {sections,readRoute,enter,journey} from '../src/journey.js';
const go=(state,route)=>journey(state,{type:'navigate',route});
const finish=state=>journey(state,{type:'complete',generation:state.generation});

test('all five section routes focus once and restore the universe',()=>{
  for(const {id} of sections){
    const selection=go(enter('universe'),id);
    assert.equal(selection.phase,'focusing');
    assert.equal(go(selection,id),selection);
    assert.equal(finish(selection).phase,'section');
    assert.equal(go(finish(selection),'universe').phase,'map');
    assert.equal(enter(readRoute('#/'+id)).route,id);
  }
});
test('home and universe reverse safely during an interrupted transition',()=>{
  const opening=go(enter('home'),'universe');
  const closing=go(opening,'home');
  assert.equal(journey(closing,{type:'complete',generation:opening.generation}),closing);
  assert.equal(finish(closing).phase,'home');
  assert.equal(finish(go(closing,'universe')).phase,'map');
});
test('direct links and unknown hashes resolve to reachable content',()=>{
  assert.equal(enter(readRoute('#skills')).phase,'section');
  assert.equal(readRoute('#galaxy'),'universe');
  assert.equal(readRoute('#unknown'),'home');
});
