'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../src/relations.cjs');
const P = require('../src/prior.cjs');
const G = require('../src/graph.cjs');
const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-10, `${a} != ${b}`);
const h = probabilities => probabilities.reduce((sum,p) => p ? sum-p*Math.log2(p) : sum,0);
const parity = v => v.toString(2).split('1').length % 2 === 0 ? 1 : 0;
function fixtures() {
  let seed = 123456789;
  function rand() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
  const maps = [];
  for (let n=1;n<=8;n++) for (let trial=0;trial<30;trial++) {
    const size=2**n, range=Math.max(1,Math.floor(size/(trial%7+1)));
    maps.push({n,map:Array.from({length:size},()=>rand()%range)});
  }
  return maps;
}
const maps = fixtures();

test('independent seeded arbitrary maps: every parity, basis span, and weight spectrum', () => {
  let comparisons=0;
  for (const {n,map} of maps) {
    const expected=[];
    for (let mask=0;mask<map.length;mask++) {
      const labels=new Map(); let ok=true;
      for (let x=0;x<map.length;x++) {
        const value=parity(x&mask);
        if(labels.has(map[x]) && labels.get(map[x])!==value) {ok=false;break;}
        labels.set(map[x],value);
      }
      if(ok) expected.push(mask);
    }
    const result=R.space(map,n), spectrum=R.spectrum(result), expectedSet=new Set(expected);
    for(let mask=0;mask<map.length;mask++) {assert.equal(R.contains(result,mask),expectedSet.has(mask));comparisons++;}
    const span=new Set([0]);
    for(const mask of result.basis) for(const previous of [...span]) span.add(previous^mask);
    assert.deepEqual([...span].sort((a,b)=>a-b),expected);
    const weights=Array(n+1).fill(0);
    for(const mask of expected) weights[mask.toString(2).replaceAll('0','').length]++;
    assert.deepEqual(spectrum.weights,weights);
    const minimum=weights.findIndex((count,order)=>order>0&&count>0);
    assert.equal(spectrum.minimumOrder,minimum<0?null:minimum);
  }
  assert.equal(comparisons,15300);
});

test('independent seeded arbitrary maps: explicit posterior arrays verify all Bayesian fields', () => {
  let comparisons=0;
  for(const {n,map} of maps) for(const p of [0,.03,.25,.5,.77,.99,1]) {
    const groups=new Map();
    for(let x=0;x<map.length;x++) {
      let probability=1;
      for(let i=0;i<n;i++) probability*=((x>>>i)&1)?p:1-p;
      if(!groups.has(map[x])) groups.set(map[x],[]);
      groups.get(map[x]).push({x,probability});
    }
    let past=0,firstConditional=0,accuracy=0;
    const masses=[];
    for(const group of groups.values()) {
      const mass=group.reduce((sum,row)=>sum+row.probability,0);
      masses.push(mass);
      if(!mass) continue;
      past+=mass*h(group.map(row=>row.probability/mass));
      const q=group.reduce((sum,row)=>sum+((row.x&1)?row.probability:0),0)/mass;
      firstConditional+=mass*h([q,1-q]);
      accuracy+=Math.max(...group.map(row=>row.probability));
    }
    const actual=P.analyze(map,n,p);
    close(actual.currentEntropy,h(masses));close(actual.pastUncertainty,past);
    close(actual.firstBitInformation,h([p,1-p])-firstConditional);close(actual.mapAccuracy,accuracy);
    comparisons++;
  }
  assert.equal(comparisons,1680);
});

test('independent arbitrary graphs: direct path tracing and actual late evolution', () => {
  const tinyGraphs=[];
  for(const n of [1,2]) {
    const size=2**n;
    for(let code=0;code<size**size;code++) {
      let digits=code;
      const map=Array.from({length:size},()=>{const y=digits%size;digits=Math.floor(digits/size);return y;});
      tinyGraphs.push({n,map});
    }
  }
  assert.equal(tinyGraphs.length,260);
  for(const {n,map} of [...maps,...tinyGraphs]) {
    let maxDepth=0;
    const cycles=new Set(), cycleNodes=new Set();
    for(let start=0;start<map.length;start++) {
      const seen=new Map(), path=[];let x=start;
      while(!seen.has(x)) {seen.set(x,path.length);path.push(x);x=map[x];}
      const depth=seen.get(x), loop=path.slice(depth);
      maxDepth=Math.max(maxDepth,depth);cycles.add(Math.min(...loop));
      for(const node of loop) cycleNodes.add(node);
    }
    const masses=new Map();
    for(let start=0;start<map.length;start++) {
      let x=start;
      for(let t=0;t<maxDepth;t++) x=map[x];
      masses.set(x,(masses.get(x)||0)+1/map.length);
    }
    const actual=G.analyze(map,n);
    assert.equal(actual.maxDepth,maxDepth);assert.equal(actual.cycleCount,cycles.size);
    assert.equal(actual.cycleStates,cycleNodes.size);close(actual.eventualEntropy,h([...masses.values()]));
  }
});
