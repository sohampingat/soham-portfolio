import {reply,body,string,amount,array,error} from '../lib/http.mjs';
export function calculate(actions){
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



function person(value){const s=normalizeName(string(value,28));if(['Constructor','Prototype','__proto__','ToString'].includes(s))throw Error('Invalid name');return s}
for(const action of array(actions,100)){
 if(!Array.isArray(action)||action.length!==2)throw Error('Invalid action');
 const [path,input]=action;if(!input||typeof input!=='object')throw Error('Invalid action');
 if(path==='/expenses'){
  const cost=amount(input.amount),description=string(input.description),paid_by=person(input.paid_by);
  const custom=input.split_type==='custom';
  if(input.split_type!==undefined && !['custom','equal'].includes(input.split_type))throw Error('Invalid split');
  const people=array(input.split_among,30);if(!people.length)throw Error('Missing participants');
  const names=people.map(p=>person(custom?p.person:p));
  if(new Set(names).size!==names.length)throw Error('Duplicate participant');
  const split_among=custom?people.map((p,i)=>({person:names[i],share:amount(p.share,true)})):names;
  if(custom&&split_among.reduce((s,p)=>s+Math.round(p.share*100),0)!==Math.round(cost*100))throw Error('Invalid shares');
  post(path,{amount:cost,description,paid_by,split_among,split_type:custom?'custom':'equal'});
 }else if(path==='/payments'){
  const from=person(input.from),to=person(input.to),paid=amount(input.amount);
  const due=calculateSettlements().find(s=>s.from===from&&s.to===to);
  if(!due||Math.round(paid*100)>Math.round(due.amount*100))throw Error('Payment exceeds settlement');
  post(path,{from,to,amount:paid});
 }else throw Error('Unknown action');
}
return {total:Math.round(expenses.reduce((s,e)=>s+e.amount,0)*100)/100,settlements:calculateSettlements(),expenses,payments};
}
const example=[['/expenses',{description:'Lunch',amount:900,paid_by:'Mira',split_among:['Mira','Dev','Sam']}]];
export function GET(){return reply({mode:'stateless',example:calculate(example),usage:'POST JSON {"actions":[["/expenses",{"amount":900,"description":"Lunch","paid_by":"Mira","split_among":["Mira","Dev","Sam"]}]]}'})}
export async function POST(req){try{return reply(calculate((await body(req)).actions))}catch{return error()}}
