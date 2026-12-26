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
// Adapted from sohampingat/split-app-backend/server-unified.js.
// Keep the original expense and payment handlers scoped to one tab.
const routes={};
const app={post(name,fn){routes[name]=fn}};
function post(path,body){
 let result;
 routes[path]({body},{status(){return this},json(data){result=data}});
 if(!result.success)throw Error(result.message);
 return result.data;
}
let expenses = [];
let payments = []; // Track completed payments
let idCounter = 1;
let paymentIdCounter = 1;

// ===== HELPER FUNCTIONS =====

function normalizeName(name) {
  if (!name || typeof name !== 'string') return name;
  // Trim whitespace and convert to proper case (first letter uppercase, rest lowercase)
  return name.trim().toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

function getAllPeople() {
  const peopleSet = new Set();
  expenses.forEach(expense => {
    peopleSet.add(normalizeName(expense.paid_by));
    expense.split_among.forEach(split => peopleSet.add(normalizeName(split.person)));
  });
  return Array.from(peopleSet);
}

function calculatePersonBalance(personName) {
  let totalPaid = 0;
  let totalShare = 0;
  const normalizedPersonName = normalizeName(personName);
  
  expenses.forEach(expense => {
    if (normalizeName(expense.paid_by) === normalizedPersonName) {
      totalPaid += expense.amount;
    }
    const personSplit = expense.split_among.find(split => normalizeName(split.person) === normalizedPersonName);
    if (personSplit) {
      totalShare += personSplit.share;
    }
  });
  
  return {
    total_paid: Math.round(totalPaid * 100) / 100,
    total_share: Math.round(totalShare * 100) / 100,
    balance: Math.round((totalPaid - totalShare) * 100) / 100
  };
}

function calculateSettlements() {
  const people = getAllPeople();
  const balances = Object.create(null);
  
  people.forEach(person => {
    const balance = calculatePersonBalance(person);
    balances[person] = balance.balance;
  });
  
  // Apply completed payments to balances
  payments.forEach(payment => {
    const normalizedFrom = normalizeName(payment.from);
    const normalizedTo = normalizeName(payment.to);
    
    if (balances[normalizedFrom] !== undefined) {
      balances[normalizedFrom] += payment.amount; // Reduce debt
    }
    if (balances[normalizedTo] !== undefined) {
      balances[normalizedTo] -= payment.amount; // Reduce what they're owed
    }
  });
  
  const settlements = [];
  const creditors = [];
  const debtors = [];
  
  Object.entries(balances).forEach(([person, balance]) => {
    if (balance > 0.005) {
      creditors.push({ person, amount: balance });
    } else if (balance < -0.005) {
      debtors.push({ person, amount: Math.abs(balance) });
    }
  });
  
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);
  
  let i = 0, j = 0;
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const settlementAmount = Math.min(creditor.amount, debtor.amount);
    
    if (settlementAmount > 0.005) {
      settlements.push({
        from: debtor.person,
        to: creditor.person,
        amount: Math.round(settlementAmount * 100) / 100
      });
    }
    
    creditor.amount -= settlementAmount;
    debtor.amount -= settlementAmount;
    
    if (creditor.amount <= 0.005) i++;
    if (debtor.amount <= 0.005) j++;
  }
  
  return settlements;
}

app.post('/expenses', (req, res) => {
  try {
    const { amount, description, paid_by, split_among, split_type = 'equal' } = req.body;
    
    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required and must be positive'
      });
    }
    
    if (!description || description.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      });
    }
    
    if (!paid_by || paid_by.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Paid by is required'
      });
    }
    
    if (!split_among || !Array.isArray(split_among) || split_among.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Split among is required and must be a non-empty array'
      });
    }
    
    let finalSplitAmong;
    
    if (split_type === 'custom') {
      // Handle custom splits - split_among should already be in {person, share} format
      finalSplitAmong = split_among.map(split => ({
        person: normalizeName(split.person),
        share: Number(split.share)
      }));
      
      // Validate total
      const totalCustom = finalSplitAmong.reduce((sum, split) => sum + split.share, 0);
      if (Math.abs(totalCustom - amount) > 0.01) {
        return res.status(400).json({
          success: false,
          message: `Custom split amounts (₹${totalCustom}) must equal the total expense amount (₹${amount})`
        });
      }
    } else {
      // Calculate equal splits
      const cents=Math.round(amount*100);
      finalSplitAmong=split_among.map((person,i)=>({
        person:normalizeName(person),
        share:(Math.floor(cents/split_among.length)+Number(i<cents%split_among.length))/100
      }));
    }
    const expense = {
      id: idCounter++,
      amount: Number(amount),
      description: description.trim(),
      paid_by: normalizeName(paid_by.trim()),
      split_among: finalSplitAmong,
      split_type: split_type,
      category: req.body.category || 'General',
      date: new Date(),
      createdAt: new Date()
    };
    
    expenses.push(expense);
    
    res.status(201).json({
      success: true,
      data: expense,
      message: 'Expense added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding expense',
      error: error.message
    });
  }
});

app.post('/payments', (req, res) => {
  try {
    const { from, to, amount, description } = req.body;
    
    // Validation
    if (!from || !to || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'From, to, and positive amount are required'
      });
    }
    
    if (normalizeName(from) === normalizeName(to)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay yourself'
      });
    }
    
    const payment = {
      id: paymentIdCounter++,
      from: normalizeName(from.trim()),
      to: normalizeName(to.trim()),
      amount: Number(amount),
      description: description ? description.trim() : `Payment from ${normalizeName(from)} to ${normalizeName(to)}`,
      date: new Date(),
      createdAt: new Date()
    };
    
    payments.push(payment);
    
    res.status(201).json({
      success: true,
      data: payment,
      message: 'Payment recorded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error recording payment',
      error: error.message
    });
  }
});


const key='sp-split-v1';
let actions=[];
try{actions=JSON.parse(sessionStorage.getItem(key)||'[]')}catch{}
function render(){
 expenses=[];payments=[];idCounter=paymentIdCounter=1;
 for(const [path,body] of actions)post(path,body);
 try{sessionStorage.setItem(key,JSON.stringify(actions))}catch{}
 $('sum').textContent=money(expenses.reduce((sum,e)=>sum+e.amount,0));
 $('history').replaceChildren();$('dues').replaceChildren();
 const due=calculateSettlements();
 for(const item of due)row('dues',item.from+' → '+item.to,money(item.amount),button('Mark paid',()=>{actions.push(['/payments',item]);render()}));
 if(!due.length)$('dues').textContent=expenses.length?'All settled.':'Add a bill to calculate payments.';
 for(const [path,item] of actions.slice().reverse())row('history',path==='/expenses'?item.description:'Payment recorded',item.paid_by?'Paid by '+item.paid_by:item.from+' → '+item.to,node('b',money(item.amount),'number'));
 $('undo').disabled=!actions.length;
 if(!actions.length)$('history').textContent='Your ledger is empty.';
}
$('undo').onclick=()=>{actions.pop();render()};
$('sample').onclick=()=>{
 for(const [description,amount,paid_by] of [['Lunch',900,'Mira'],['Cab ride',240,'Dev']])actions.push(['/expenses',{description,amount,paid_by,split_among:['Mira','Dev','Sam']}]);
 render();
};
$('method').onchange=()=>{$('custom').hidden=$('method').value==='equal'};
$('bill').onsubmit=e=>{
 e.preventDefault();$('error').textContent='';
 const description=$('what').value.trim(),amount=Number($('amount').value),paid_by=$('payer').value.trim();
 const names=$('group').value.split(',').map(normalizeName),split_type=$('method').value;
 if(!description||!paid_by||names.some(n=>!n)||new Set(names).size!==names.length||names.length>30)return $('error').textContent='Enter a description, payer and up to 30 distinct names.';
 let split_among=names;
 if(split_type==='custom'){
 const shares=$('shares').value.split(',').map(s=>s.trim());
 if(shares.length!==names.length||shares.some(s=>!/^\d+(\.\d{1,2})?$/.test(s))||shares.reduce((a,s)=>a+Math.round(+s*100),0)!==Math.round(amount*100))return $('error').textContent='Enter one share per person, totaling the bill amount.';
 split_among=names.map((person,i)=>({person,share:+shares[i]}));
 }
 actions.push(['/expenses',{description,amount,paid_by,split_among,split_type}]);render();$('what').value=$('amount').value='';
};
render();