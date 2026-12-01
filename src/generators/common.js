import {latex,notation} from '../core/expr.js';
export const tex = latex;
export const pm = a => '\\begin{bmatrix}'+a.map(r=>Array.isArray(r)?r.join('&'):r).join('\\\\')+'\\end{bmatrix}';
export function task(kind,prompt,answer,steps,check,extra={}){
  const solution=extra.solution??(kind==='expr'?notation(answer):typeof answer==='string'?answer:JSON.stringify(answer));
  return {kind,prompt,answer,steps,check,...extra,solution};
}
