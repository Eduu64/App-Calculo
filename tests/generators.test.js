import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generate,topics} from '../src/generators/index.js';
import {grade} from '../src/verifiers/index.js';
import {parse,evaluate,derivative} from '../src/core/expr.js';
for(const [index,topic] of topics.entries()) test(topic.name,()=>{
  const keys=Object.keys(topic.variants);
  for(let i=0;i<2000;i++){
    const sub=keys[i%keys.length],level=1+Math.floor(i/keys.length)%5;
    const e=generate(String(i),level,index,sub);
    assert.equal(e.options.length,4);
    assert.equal(e.options.filter(option=>option.correct).length,1);
    assert.equal(new Set(e.options.map(option=>option.math??option.text)).size,4);
    for(const option of e.options) assert.equal(grade(e,option.input),option.correct,e.code);
    assert.ok(grade(e,e.solution), JSON.stringify([e.code,e.prompt,e.solution]));
    if(i%131===0) {
      const replay=Number(e.code.split(':').at(-1));
      assert.deepEqual(generate(e.seed,e.level,e.index,e.sub,new Set(),replay),e);
    }
  }
});
test('Analizador y equivalencia',()=>{
  assert.equal(evaluate(parse('-2^2')), -4);
  assert.equal(evaluate(parse('2^3^2')), 512);
  assert.equal(evaluate(derivative(parse('x^2*sin(x)')),{x:0}),0);
  assert.throws(()=>parse('alert(1)'));
  assert.ok(grade({kind:'primitive',answer:parse('2*x')},'x^2+2*C'));
  assert.ok(!grade({kind:'primitive',answer:parse('2*x')},'x^2+C*x'));
  assert.ok(grade({kind:'array',answer:[[0.5,2],[3,4]]},'[[1/2,2],[3,4]]'));
});

test('Rota por todos los subapartados de integrales antes de repetir familia',()=>{
  for(const index of [4,5,6]){
    const seen=new Map([[index,new Set()]]);
    const used=seen.get(index);
    for(let i=0;i<Object.keys(topics[index].variants).length;i++){
      const e=generate(String(i),3,index,null,new Set(),null,seen);
      assert.ok(!used.has(e.sub));
      used.add(e.sub);
    }
    assert.notEqual(generate('vuelta',3,index,null,new Set(),null,seen).sub,[...used].at(-1));
  }
});
