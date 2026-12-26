const $=id=>document.getElementById(id);
const node=(tag,value,cls='')=>{const el=document.createElement(tag);el.textContent=value;el.className=cls;return el};
function row(parent,title,sub,action){
 const el=node('div','','row'),info=node('div','');
 info.append(node('h3',title),node('p',sub));
 el.append(info,action);$(parent).append(el);
}
function button(label,run,cls='alt'){
 const b=node('button',label,cls);b.type='button';b.onclick=run;return b;
}
const money=value=>value.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2});
window.addEventListener('unhandledrejection',e=>{$('error').textContent=e.reason.message||'Unable to complete this action.'});

const samples=['orchid-27-demo','pine-48-demo','cedar-63-demo'];
let key,iv,cipher;
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
function reset(){
 key=iv=cipher=null;
 $('plain').textContent='alex@example.invalid\n'+samples[$('record').selectedIndex];
 $('state').textContent='Sample record';$('record').disabled=false;$('seal').disabled=false;
 $('encoded').hidden=$('unlock').hidden=true;$('encoded').textContent='';
 $('inspect').textContent='Choose a sample and lock it to see the encrypted bytes.';
}
$('reset').onclick=$('record').onchange=reset;
$('seal').onclick=async()=>{
 $('record').disabled=$('reset').disabled=$('seal').disabled=true;
 try{
 key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 iv=crypto.getRandomValues(new Uint8Array(12));
 cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode($('plain').textContent));
 $('plain').textContent='••••••••••••••••';$('state').textContent='Locked';
 $('encoded').hidden=$('unlock').hidden=false;
 $('encoded').textContent='IV\n'+hex(iv)+'\n\nCiphertext + authentication tag\n'+hex(cipher);
 $('inspect').textContent=cipher.byteLength+' bytes including a 16-byte authentication tag.';
 }finally{$('reset').disabled=false}
};
$('unlock').onclick=async()=>{
 $('reset').disabled=true;
 try{
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);
 $('plain').textContent=new TextDecoder().decode(bytes);$('state').textContent='Decrypted';
 $('unlock').hidden=true;$('seal').disabled=false;
 $('inspect').textContent='Authentication tag verified. The sample has been restored.';
 }finally{$('reset').disabled=false}
};
reset();