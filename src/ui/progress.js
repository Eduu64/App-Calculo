import {topics} from '../generators/index.js';
import {validateSpec} from '../generators/custom.js';

const key='calculo-intensivo-v1';
const seenKey='calculo-vistos-v1';
const ownKey='calculo-propios-v1';
export const SEEN_LIMIT=5000;
export const OWN_LIMIT=40;
export const day=()=>new Date().toLocaleDateString('sv-SE');
export function load(){
  try {return validate(JSON.parse(localStorage.getItem(key)));} catch {return [];}
}
export function validate(value){
  if(!value||value.version!==1||!Array.isArray(value.attempts)||value.attempts.length>2000) throw new Error('Formato de progreso inválido');
  if(!value.attempts.every(x=>x&&typeof x.ok==='boolean'&&Number.isInteger(x.topic)&&x.topic>=0&&x.topic<topics.length&&Number.isFinite(x.seconds)&&x.seconds>=0&&x.seconds<=86400&&/^\d{4}-\d\d-\d\d$/.test(x.day)&&typeof x.code==='string'&&x.code.length<=128)) throw new Error('Registro de intentos inválido');
  return value.attempts.map(({ok,topic,seconds,day,code})=>({ok,topic,seconds,day,code}));
}
export const save=attempts=>localStorage.setItem(key,JSON.stringify({version:1,attempts}));
export function streak(attempts){
  const dates=new Set(attempts.filter(x=>x.ok).map(x=>x.day)), d=new Date();
  if(!dates.has(day())) d.setDate(d.getDate()-1);
  let count=0;
  while(dates.has(d.toLocaleDateString('sv-SE'))){count++;d.setDate(d.getDate()-1);}
  return count;
}
export function review(attempts){
  const latest=new Map(), today=day();
  for(const record of attempts) latest.set(record.code,record);
  let candidate;
  for (const record of latest.values()) {
    if (record.ok || record.day >= today) continue;
    if (!candidate || record.day < candidate.day) candidate = record;
  }
  return candidate;
}

// Huella compacta (FNV-1a de 32 bits en base 36) de cada enunciado mostrado.
// Guardar huellas en vez de enunciados mantiene el almacenamiento y la RAM en
// unas decenas de kilobytes aunque se recuerden miles de ejercicios.
export function fingerprint(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++) h=Math.imul(h^text.charCodeAt(i),16777619);
  return (h>>>0).toString(36);
}
export function loadSeen(){
  try {
    const raw=localStorage.getItem(seenKey);
    if(typeof raw!=='string'||raw.length>SEEN_LIMIT*8) return new Set();
    return new Set(raw.split(',').filter(x=>/^[0-9a-z]{1,7}$/.test(x)).slice(-SEEN_LIMIT));
  } catch {return new Set();}
}
export function remember(seen,text){
  const hash=fingerprint(text), fresh=!seen.has(hash);
  seen.delete(hash);
  seen.add(hash);
  while(seen.size>SEEN_LIMIT) seen.delete(seen.values().next().value);
  return fresh;
}
export function saveSeen(seen){
  try {localStorage.setItem(seenKey,[...seen].join(','));} catch {}
}

export function loadOwn(){
  try {
    const list=JSON.parse(localStorage.getItem(ownKey));
    if(!Array.isArray(list)) return [];
    return list.slice(0,OWN_LIMIT).flatMap(item=>{
      try {
        if(typeof item?.id!=='string'||!/^[a-z0-9]{1,16}$/.test(item.id)) return [];
        return [{id:item.id,...validateSpec(item)}];
      } catch {return [];}
    });
  } catch {return [];}
}
export function saveOwn(list){
  localStorage.setItem(ownKey,JSON.stringify(list.slice(0,OWN_LIMIT)));
}
