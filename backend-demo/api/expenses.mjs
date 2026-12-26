import {reply,body,string,array,error} from '../lib/http.mjs';
export async function calculate(actions){
// VendorsService from expense-manager/backend/platform-api, compiled for the browser.
class VendorsService {
  constructor(adapters){Object.assign(this,adapters)}

  async list(ctx , input ) {
 return withRequestTransaction(this.prisma, ctx, async (tx) => {
 return this.vendors.list(tx, input);
 });
  }

  async getById(ctx , input ) {
 return withRequestTransaction(this.prisma, ctx, async (tx) => {
 return this.vendors.findById(tx, input);
 });
  }

  async create(ctx , input , idem ) {
 return withRequestTransaction(this.prisma, ctx, async (tx) => {
 const started = await this.idempotency.begin(tx, {
 tenantId: ctx.tenantId ,
 idempotencyKey: idem.idempotencyKey,
 requestMethod: idem.requestMethod,
 requestPath: idem.requestPath,
 requestHash: idem.requestHash,
 createdBy: ctx.principal?.userId ?? null
 });

 if (started.kind === 'replay') {
 return started.record.responseBody ;
 }

 const idemRecord = { id: started.record.id, version: started.record.version };

 const created = await this.vendors.create(tx, {
 tenantId: ctx.tenantId ,
 canonicalName: normalizeVendorName(input.canonicalName),
 displayName: input.displayName.trim(),
 vendorCode: input.vendorCode ?? null,
 status: input.status,
 countryCode: normalizeCountryCode(input.countryCode),
 createdBy: ctx.principal?.userId ?? null
 });

 await this.vendors.appendStatusHistory(tx, {
 tenantId: ctx.tenantId ,
 vendorId: created.id,
 status: created.status,
 reason: 'vendor_created',
 changedBy: ctx.principal?.userId ?? null
 });

 await this.writeVendorSideEffects(tx, ctx, {
 actionType: 'vendor.created',
 entityId: created.id,
 before: null,
 after: created
 });

 await this.idempotency.complete(tx, {
 id: idemRecord.id,
 version: idemRecord.version,
 responseStatusCode: 201,
 responseBody: { ...created } ,
 updatedBy: ctx.principal?.userId ?? null
 });

 return created;
 });
  }

  async update(ctx , input , idem ) {
 return withRequestTransaction(this.prisma, ctx, async (tx) => {
 const current = await this.vendors.findById(tx, { id: input.id });
 if (!current) {
 throw new AppError('VENDOR_NOT_FOUND', 404, 'Vendor not found');
 }

 const started = await this.idempotency.begin(tx, {
 tenantId: ctx.tenantId ,
 idempotencyKey: idem.idempotencyKey,
 requestMethod: idem.requestMethod,
 requestPath: idem.requestPath,
 requestHash: idem.requestHash,
 createdBy: ctx.principal?.userId ?? null
 });

 if (started.kind === 'replay') {
 return started.record.responseBody ;
 }

 const idemRecord = { id: started.record.id, version: started.record.version };

 const updated = await this.vendors.update(tx, {
 id: input.id,
 version: input.version,
 displayName: input.displayName.trim(),
 countryCode: normalizeCountryCode(input.countryCode),
 updatedBy: ctx.principal?.userId ?? null
 });

 await this.writeVendorSideEffects(tx, ctx, {
 actionType: 'vendor.updated',
 entityId: updated.id,
 before: current,
 after: updated
 });

 await this.idempotency.complete(tx, {
 id: idemRecord.id,
 version: idemRecord.version,
 responseStatusCode: 200,
 responseBody: { ...updated } ,
 updatedBy: ctx.principal?.userId ?? null
 });

 return updated;
 });
  }

  async changeStatus(
 ctx ,
 input ,
 idem
  ) {
 return withRequestTransaction(this.prisma, ctx, async (tx) => {
 const current = await this.vendors.findById(tx, { id: input.id });
 if (!current) {
 throw new AppError('VENDOR_NOT_FOUND', 404, 'Vendor not found');
 }

 const started = await this.idempotency.begin(tx, {
 tenantId: ctx.tenantId ,
 idempotencyKey: idem.idempotencyKey,
 requestMethod: idem.requestMethod,
 requestPath: idem.requestPath,
 requestHash: idem.requestHash,
 createdBy: ctx.principal?.userId ?? null
 });

 if (started.kind === 'replay') {
 return started.record.responseBody ;
 }

 const idemRecord = { id: started.record.id, version: started.record.version };

 const updated = await this.vendors.changeStatus(tx, {
 id: input.id,
 version: input.version,
 status: input.status,
 updatedBy: ctx.principal?.userId ?? null
 });

 await this.vendors.appendStatusHistory(tx, {
 tenantId: ctx.tenantId ,
 vendorId: updated.id,
 status: updated.status,
 reason: input.reason ?? null,
 changedBy: ctx.principal?.userId ?? null
 });

 await this.writeVendorSideEffects(tx, ctx, {
 actionType: 'vendor.status_changed',
 entityId: updated.id,
 before: current,
 after: updated
 });

 await this.idempotency.complete(tx, {
 id: idemRecord.id,
 version: idemRecord.version,
 responseStatusCode: 200,
 responseBody: { ...updated } ,
 updatedBy: ctx.principal?.userId ?? null
 });

 return updated;
 });
  }

 async writeVendorSideEffects(
 tx ,
 ctx ,
 input





  ) {
 await this.audit.insert(tx, {
 tenantId: ctx.tenantId ,
 entityType: 'vendor',
 entityId: input.entityId,
 actionType: input.actionType,
 actorUserId: ctx.principal?.userId ?? null,
 actorContext: {
 supportMode: ctx.authorization?.supportMode ?? false,
 supportModeExpiresAt: ctx.authorization?.supportModeExpiresAt ?? null,
 supportModeReason: ctx.authorization?.supportModeReason ?? null,
 delegatedByUserId: ctx.authorization?.delegatedByUserId ?? null,
 delegationId: ctx.authorization?.delegationId ?? null,
 authzVersion: ctx.authorization?.authzVersion ?? null
 },
 sourceChannel: 'http',
 evidence: {
 before: input.before,
 after: input.after
 },
 correlationId: ctx.correlationId,
 beforeHash: input.before ? await hashJson(input.before) : null,
 afterHash: await hashJson(input.after)
 });

 await this.outbox.insert(tx, {
 tenantId: ctx.tenantId ,
 aggregateType: 'vendor',
 aggregateId: input.entityId,
 eventType: input.actionType,
 eventVersion: 1,
 payload: {
 vendorId: input.entityId,
 actionType: input.actionType,
 after: input.after
 },
 createdBy: ctx.principal?.userId ?? null,
 metadata: {
 actorUserId: ctx.principal?.userId ?? null,
 supportMode: ctx.authorization?.supportMode ?? false,
 supportModeExpiresAt: ctx.authorization?.supportModeExpiresAt ?? null,
 supportModeReason: ctx.authorization?.supportModeReason ?? null,
 authzVersion: ctx.authorization?.authzVersion ?? null,
 correlationId: ctx.correlationId
 },
 correlationId: ctx.correlationId
 });

 await this.events.append(tx, {
 tenantId: ctx.tenantId ,
 streamType: 'vendor',
 streamId: input.entityId,
 eventType: input.actionType,
 eventVersion: 1,
 payload: {
 before: input.before,
 after: input.after
 },
 payloadHash: await hashJson({
 before: input.before,
 after: input.after
 }),
 actorUserId: ctx.principal?.userId ?? null,
 causationId: null,
 correlationId: ctx.correlationId
 });
  }
}

function normalizeVendorName(value ) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeCountryCode(value ) {
  if (!value) return null;
  return value.trim().toUpperCase();
}



async function hashJson(value){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
class AppError extends Error{constructor(code,status,message){super(message)}}
const db={vendors:[],events:[],audit:[],history:[],outbox:[],keys:{}};
let queue=Promise.resolve();
function withRequestTransaction(store,ctx,fn){
 const work=queue.then(async()=>{const tx=structuredClone(store);const value=await fn(tx);Object.assign(store,tx);return value});
 queue=work.catch(()=>{});return work;
}
function change(tx,body){
 const index=tx.vendors.findIndex(v=>v.id===body.id);
 if(index<0||tx.vendors[index].version!==body.version)throw Error('This vendor has changed. Please retry.');
 return tx.vendors[index]={...tx.vendors[index],...body,version:body.version+1};
}
const service=new VendorsService({
 prisma:db,
 vendors:{
  list:tx=>tx.vendors,findById:(tx,{id})=>tx.vendors.find(v=>v.id===id),
  create(tx,body){
   if(tx.vendors.some(v=>v.canonicalName===body.canonicalName))throw Error('Vendor already exists.');
   const vendor={...body,id:crypto.randomUUID(),version:1};tx.vendors.push(vendor);return vendor;
  },
  update:change,changeStatus:change,appendStatusHistory:(tx,data)=>tx.history.push(data)
 },
 idempotency:{
  begin:(tx,{idempotencyKey:id})=>tx.keys[id]?{kind:'replay',record:tx.keys[id]}:{kind:'new',record:{id,version:1}},
  complete:(tx,data)=>{tx.keys[data.id]=data}
 },
 audit:{insert:(tx,data)=>tx.audit.push(data)},outbox:{insert:(tx,data)=>tx.outbox.push(data)},events:{append:(tx,data)=>tx.events.push(data)}
});
const ctx={tenantId:'lab',principal:{userId:'visitor'}};
const token=()=>({idempotencyKey:crypto.randomUUID()});
const add=name=>service.create(ctx,{displayName:name,canonicalName:name,status:'active',countryCode:'IN'},token());

const ids=new Map();
for(const action of array(actions,50)){
 if(!action||typeof action!=='object')throw Error('Invalid action');
 const name=string(action.name,54);
 if(action.type==='create'){
   const vendor=await add(name);ids.set(name,vendor.id);
 }else if(action.type==='status'){
   if(!['active','inactive','suspended'].includes(action.status))throw Error('Invalid status');
   const vendor=db.vendors.find(v=>v.id===ids.get(name));if(!vendor)throw Error('Unknown vendor');
   await service.changeStatus(ctx,{id:vendor.id,version:vendor.version,status:action.status},token());
 }else throw Error('Invalid action');
}
return {vendors:await service.list(ctx,{}),audit:db.events.map(e=>({type:e.eventType,name:e.payload.after.displayName,version:e.payload.after.version,status:e.payload.after.status,hash:e.payloadHash}))};
}
const example=[{type:'create',name:'Maple Transit'},{type:'create',name:'Lumen Office'},{type:'status',name:'Maple Transit',status:'suspended'}];
export async function GET(){return reply({mode:'stateless vendor-service demo',example:await calculate(example),usage:'POST JSON {"actions":[{"type":"create","name":"Example"},{"type":"status","name":"Example","status":"suspended"}]}'})}
export async function POST(req){try{return reply(await calculate((await body(req)).actions))}catch{return error()}}
