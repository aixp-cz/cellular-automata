'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const D = require('../src/code-distance.cjs');
const C = require('../src/core.cjs');
const R = require('../src/relations.cjs');
const A = require('../src/algebra.cjs');

test('code-distance recursion predicts every enumerable power-of-two rule-90 world', () => {
  for(const n of [1,2,4,8,16]) for(let t=0;t<=Math.ceil(n/2)+1;t++) {
    const actual=R.spectrum(R.space(C.evolvedMap(90,n,t),n)).minimumOrder;
    assert.equal(D.minimumOrder90(n,t),actual,`n${n}/t${t}`);
  }
});
test('distance prediction also matches independently enumerated matrix-image codes up to n128', () => {
  for(const n of [32,64,128]) for(let remaining=2;remaining<=12;remaining+=2) {
    const t=(n-remaining)/2, columns=A.power(A.columns(90,n),t), basis=[];
    for(const column of columns) if(A.rank([...basis,column])>basis.length) basis.push(column);
    assert.equal(basis.length,remaining);
    const words=[0n];
    for(const row of basis) {const length=words.length;for(let i=0;i<length;i++)words.push(words[i]^row);}
    let minimum=Infinity;
    for(const word of words) if(word) minimum=Math.min(minimum,word.toString(2).replaceAll('0','').length);
    assert.equal(D.minimumOrder90(n,t),minimum,`n${n}/t${t}`);
  }
});
test('distance formula rejects non-power-of-two rings and invalid times', () => {
  for(const n of [0,3,12,1.5]) assert.throws(()=>D.minimumOrder90(n,1),RangeError);
  assert.throws(()=>D.minimumOrder90(16,-1),RangeError);
});
