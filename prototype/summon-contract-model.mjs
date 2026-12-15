// In-memory contract model; JSON data only. No real auth or database.
const clone=x=>JSON.parse(JSON.stringify(x));
export function createModel(initial,pick){
 let rights=clone(initial),requests=new Map();
 return function execute(auth,op,id,requestId){
 if(!auth?.uid||auth.provider!=='google.com')throw Error('UNAUTHENTICATED');
 if(!['receive','redeposit','redeem','result'].includes(op))throw Error('INVALID_OPERATION');
 const r=rights.find(x=>x.id===id&&x.ownerUid===auth.uid);if(!r)throw Error('NOT_FOUND');
 if(op==='result')return clone(r.result??null);
 if(typeof requestId!=='string'||!requestId||requestId.length>128)throw Error('INVALID_REQUEST');
 const key=JSON.stringify([auth.uid,requestId]),old=requests.get(key);
 if(old){if(old.op!==op||old.id!==id)throw Error('REQUEST_CONFLICT');return clone(old.response);}
 const from=op==='receive'?'stored':'ready',to=op==='receive'?'ready':op==='redeposit'?'stored':'redeemed';
 if(r.state!==from)throw Error('INVALID_STATE');
 if(to==='stored'&&rights.filter(x=>x.ownerUid===auth.uid&&x.state==='stored').length>=12)throw Error('CAPACITY');
 const next={...r,state:to};if(op==='redeem'){const result=pick();if(!result?.gemId||!result?.prizeId)throw Error('INVALID_RESULT');next.result=clone(result);}
 const response=clone(next);rights=rights.map(x=>x===r?next:x);requests.set(key,{op,id,response});return clone(response);
 };
}
