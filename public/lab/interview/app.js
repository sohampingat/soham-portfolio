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

const rounds=[
 ['Tell me about a feature you built.','Describe a technical decision you made on a team.','Defend a design decision you would make differently today.','Explain the situation, your own contribution and its outcome.'],
 ['What happens when you call a REST endpoint?','How would you prevent a retried payment request from being processed twice?','Two workers process the same event simultaneously. How would you make the outcome reliable?','Walk through a concrete request and describe the failure case.'],
 ['Describe a bug you found and how you fixed it.','How would you investigate a sudden increase in API latency?','Your release doubles tail latency without affecting average latency. How do you isolate the cause?','Include the measurement you would use to verify the fix.']
];
let level=1;
const answers=[];
function render(){
 const n=answers.length,done=n===3;
 $('step').textContent=done?'Session complete':'Round 0'+(n+1)+' / 03';
 $('progress').value=n;
 $('answer').hidden=done;
 $('question').textContent=done?'Three answers recorded. Review your notes below.':rounds[n][level];
 $('tip').textContent=done?'Review each answer for a specific example, a decision and a measurable result.':rounds[n][3];
 $('levels').replaceChildren();$('hint').hidden=done;
 if(!done)['Nervous · Give me a warm-up','Ready · Standard question','Confident · Challenge me'].forEach((title,i)=>{
  const b=button(title,()=>{level=i;render()},i===level?'choice':'choice alt');
  b.setAttribute('aria-pressed',String(i===level));b.disabled=!!$('text').value.trim();$('levels').append(b);
 });
 $('history').replaceChildren();
 if(!n)$('history').textContent='Completed rounds will appear here.';
 for(const a of answers)row('history',a.q,a.text,node('small',a.text.split(/\s+/).length+' words'));
 $('next').textContent=n===2?'Finish interview':'Next round';
}
$('text').oninput=()=>{for(const b of $('levels').children)b.disabled=!!$('text').value.trim()};
$('answer').onsubmit=e=>{e.preventDefault();const text=$('text').value.trim();if(!text||answers.length===3)return;answers.push({q:$('question').textContent,text});$('text').value='';render()};
$('reset').onclick=()=>{answers.length=0;level=1;$('text').value='';render()};
render();