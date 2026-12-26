export const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function body(req){
 if(!req.headers.get('content-type')?.includes('application/json'))throw Error('Use application/json.');
 if(Number(req.headers.get('content-length')||0)>65536)throw Error('Payload too large.');
 const raw=await req.text();if(raw.length>65536)throw Error('Payload too large.');
 return JSON.parse(raw);
}
export function string(s,max=80){if(typeof s!=='string'||!s.trim()||s.trim().length>max)throw Error('Invalid text field.');return s.trim()}
export function amount(n,allowZero=false){if(typeof n!=='number'||!Number.isFinite(n)||n<(allowZero?0:.01)||n>9999999||Math.abs(n*100-Math.round(n*100))>1e-5)throw Error('Invalid amount.');return n}
export function array(a,max=100){if(!Array.isArray(a)||a.length>max)throw Error('Invalid list.');return a}
export const error=()=>reply({error:'Invalid request. Check the API documentation and limits.'},400);
