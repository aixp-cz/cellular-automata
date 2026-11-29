'use strict';
const {spawn} = require('node:child_process');
const fs = require('node:fs'), path = require('node:path');
const assert = require('node:assert/strict');
const {documents} = require('../src/site-content.cjs');
const root = path.resolve(__dirname,'..');
(async()=>{
  const child = spawn(process.execPath,[path.join(__dirname,'serve.cjs')],{env:{...process.env,ATLAS_PORT:'4187'},windowsHide:true,stdio:['ignore','pipe','pipe']});
  try {
    await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('Preview server did not start')),10000);
      child.once('error',error=>{clearTimeout(timeout);reject(error);});
      child.once('exit',code=>{clearTimeout(timeout);reject(new Error(`Preview exited ${code}`));});
      child.stdout.once('data',()=>{clearTimeout(timeout);resolve();});
    });
    const checks=[];
    for(const url of ['/', '/lab.html', ...documents.flatMap(d=>['/'+d.file,'/'+d.source]), '/data/manifest.json','/data/measurements.csv','/evidence/prior-sensitivity.png']) {
      const response=await fetch('http://127.0.0.1:4187'+url);
      assert.equal(response.status,200,url);
      assert.equal(response.headers.get('x-content-type-options'),'nosniff');
      await response.arrayBuffer(); checks.push({url,status:200});
    }
    for(const url of ['/ABOUT_ME.md','/.git/config','/src/core.cjs','/web/reader.js','/%2e%2e/ABOUT_ME.md','/unknown.html']) {
      const response=await fetch('http://127.0.0.1:4187'+url);
      assert.equal(response.status,404,url);checks.push({url,status:404});
    }
    const head=await fetch('http://127.0.0.1:4187/lab.html',{method:'HEAD'});
    assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
    assert.equal((await fetch('http://127.0.0.1:4187/',{method:'POST'})).status,404);
    fs.writeFileSync(path.join(root,'evidence/server-checks.json'),JSON.stringify({checks,head:true,postDenied:true},null,2)+'\n');
    console.log(`${checks.length} preview routes verified; private files denied, HEAD and method restrictions passed.`);
  } finally {child.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
