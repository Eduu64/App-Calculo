const key='calculo-intensivo-v1';
export const day=()=>new Date().toLocaleDateString('sv-SE');
export function load(){
  try {return validate(JSON.parse(localStorage.getItem(key)));} catch {return [];}
}
export function validate(value){
  if(!value||value.version!==1||!Array.isArray(value.attempts)||value.attempts.length>2000) throw new Error('Formato de progreso inválido');
  if(!value.attempts.every(x=>x&&typeof x.ok==='boolean'&&Number.isInteger(x.topic)&&x.topic>=0&&x.topic<16&&Number.isFinite(x.seconds)&&x.seconds>=0&&x.seconds<=86400&&/^\d{4}-\d\d-\d\d$/.test(x.day)&&typeof x.code==='string'&&x.code.length<=128)) throw new Error('Registro de intentos inválido');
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
  const latest=new Map(), now=Date.now();
  for(const record of attempts) latest.set(record.code,record);
  let candidate;
  for (const record of latest.values()) {
    if (record.ok || !(now - new Date(record.day + 'T00:00:00').getTime() >= 86400000)) continue;
    if (!candidate || record.day < candidate.day) candidate = record;
  }
  return candidate;
}
