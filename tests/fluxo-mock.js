// Teste de fluxo com um Firebase falso em memória
const fs=require('fs');
let src=fs.readFileSync(require('path').join(__dirname,'..','public','app.js'),'utf8');
// troca o carregamento do SDK pelo mock
src=src.replace(/const V='10\.12\.2'[\s\S]*?FB=\{\.\.\.A0,\.\.\.A1,\.\.\.A2\};/,'FB=global.MOCK;');
const els={};
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',textContent:'',value:'',style:{},dataset:{},classList:{add(){},remove(){}}}),querySelector:()=>null,createElement:()=>({classList:{add(){},remove(){}},style:{},setAttribute(){}}),body:{appendChild(){}},addEventListener(){}};
global.window=global;global.requestAnimationFrame=f=>setTimeout(f,0);global.confirm=()=>true;
global.FIREBASE_CONFIG={apiKey:'x'};global.ADMIN_EMAILS=['Chefe@uset.com.br'];
// ---- mock ----
const DB={};let idc=1;const subs=[];
const clone=o=>JSON.parse(JSON.stringify(o));
const fire=()=>setTimeout(()=>subs.forEach(s=>s()),0);
const ST={__ts:1};
const resolve=d=>{const o={};for(const k in d)o[k]=(d[k]===ST)?{toMillis:()=>Date.now()+idc++}:d[k];return o};
const AUTH={currentUser:null,cbs:[]};const users={};
global.MOCK={
 initializeApp:()=>({}),getAuth:()=>AUTH,initializeFirestore:()=>({}),getFirestore:()=>({}),persistentLocalCache:()=>0,persistentMultipleTabManager:()=>0,
 collection:(db,n)=>({col:n}),doc:(a,n,id)=>a.col?{col:a.col,id:'d'+(idc++)}:{col:n,id},
 serverTimestamp:()=>ST,
 addDoc:async(c,d)=>{const id='d'+(idc++);(DB[c.col]=DB[c.col]||{})[id]=resolve(d);fire();return{id}},
 setDoc:async(r,d)=>{(DB[r.col]=DB[r.col]||{})[r.id]=resolve(d);fire()},
 updateDoc:async(r,d)=>{if(!DB[r.col]||!DB[r.col][r.id])throw{code:'not-found'};const o=DB[r.col][r.id],v=resolve(d);for(const k in v){if(k.includes('.')){const [a,b]=k.split('.');o[a]=o[a]||{};o[a][b]=v[k]}else o[k]=v[k]}fire()},
 deleteDoc:async r=>{delete (DB[r.col]||{})[r.id];fire()},
 getDoc:async r=>{const v=(DB[r.col]||{})[r.id];return{exists:()=>!!v,data:()=>v}},
 writeBatch:()=>{const ops=[];return{set:(r,d)=>ops.push(()=>MOCK.setDoc(r,d)),update:(r,d)=>ops.push(()=>MOCK.updateDoc(r,d)),delete:r=>ops.push(()=>MOCK.deleteDoc(r)),commit:async()=>{for(const o of ops)await o()}}},
 onSnapshot:(ref,cb)=>{const f=ref.id?()=>{const v=(DB[ref.col]||{})[ref.id];cb({exists:()=>!!v,data:()=>v&&clone(v)})}:()=>cb({docs:Object.entries(DB[ref.col]||{}).map(([id,v])=>({id,data:()=>clone(v)}))});subs.push(f);setTimeout(f,0);return()=>{subs.splice(subs.indexOf(f),1)}},
 onAuthStateChanged:(a,cb)=>{AUTH.cbs.push(cb);setTimeout(()=>cb(AUTH.currentUser),0)},
 createUserWithEmailAndPassword:async(a,m,p)=>{if(users[m])throw{code:'auth/email-already-in-use'};const u={uid:'u'+(idc++),email:m,emailVerified:false,reload:async()=>{},getIdToken:async()=>''};users[m]={u,p};AUTH.currentUser=u;AUTH.cbs.forEach(c=>c(u));return{user:u}},
 signInWithEmailAndPassword:async(a,m,p)=>{const x=users[m];if(!x||x.p!==p)throw{code:'auth/invalid-credential'};AUTH.currentUser=x.u;AUTH.cbs.forEach(c=>c(x.u))},
 signOut:async()=>{AUTH.currentUser=null;AUTH.cbs.forEach(c=>c(null))},
 sendEmailVerification:async()=>{},sendPasswordResetEmail:async()=>{},
};
eval(src+';global.T={S,render,go,delAsk,prodStatsV,newAcc,doLogin,logout,checkVerified,act,reqForm,apr,den,approveUser,evForm,stForm,itForm,matForm,gasCalc,tgp};');
const wait=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const set=(id,v)=>{document.getElementById(id).value=v};
(async()=>{const S=T.S;await wait();
 console.log('1 tela inicial:',S.screen);
 // admin cria conta
 T.newAcc();set('n','Chefe');set('m','chefe@uset.com.br');set('pw','123456');await okM();await wait();
 console.log('2 admin sem verificação:',S.screen);
 AUTH.currentUser.emailVerified=true;await T.checkVerified();await wait(60);
 console.log('3 admin verificado:',S.screen,'admin=',S.me&&S.me.admin,'materiais=',S.mats.length);
 // evento, stand, item
 T.evForm();set('a','Feira Teste');set('b','Marcos');set('c','Pav 1');set('d','2026-12-20');set('f','2026-12-15');await okM();await wait();
 const e=S.ev[0];T.stForm(e.id);set('a','Stand X1');await okM();await wait();
 const st=S.ev[0].stands[0];
 T.itForm(e.id,st.id,0);set('m','0');set('a','testeira');set('w','6');set('h','2');set('q','2');set('l','https://drive.google.com/x');T.tgp('imp');T.tgp('adh');T.tgp('con');await okM();await wait();
 T.itForm(e.id,st.id,1);set('m','4');set('a','placa');set('w','1');set('h','1');set('q','1');set('l','');set('sh','1');T.tgp('las');T.tgp('con');await okM();await wait();
 let it=S.ev[0].stands[0].items[0];
 console.log('4 evento/stand/itens:',S.ev.length,S.ev[0].stands.length,S.ev[0].stands[0].items.length,'item m2=',it.m2,'s=',it.s.join(','));
 await T.logout();await wait();
 // funcionário
 T.newAcc();set('n','Carlos');set('m','carlos@x.com');set('pw','abcdef');T.tgp('imp');await okM();await wait(60);
 console.log('5 funcionário novo:',S.screen);
 await T.logout();await wait();
 document.getElementById('le').value='chefe@uset.com.br';document.getElementById('lp').value='123456';await T.doLogin();await wait(60);
 const pendU=S.users.find(u=>!u.ok);console.log('6 admin vê pendente:',pendU&&pendU.name,'pend()=',S.req.length+S.users.filter(u=>!u.ok&&u.email!='chefe@uset.com.br').length);
 T.approveUser(pendU.id);await wait();await T.logout();await wait();
 document.getElementById('le').value='carlos@x.com';document.getElementById('lp').value='abcdef';await T.doLogin();await wait(60);
 console.log('7 funcionário aprovado:',S.screen,S.me&&S.me.funcs);
 it=S.ev[0].stands[0].items[0];T.act(e.id,st.id,it.id,0,'and');await wait();T.act(e.id,st.id,it.id,0,'feito');await wait();
 it=S.ev[0].stands[0].items[0];console.log('8 após iniciar/concluir:',it.s.join(','),'lastStep=',DB.items[it.id].lastStep);
 T.reqForm('refacao',e.id,st.id,it.id,1);set('mo','6');set('to','0');set('ob','sumiu');await okM();await wait();
 console.log('9 pedido criado:',Object.keys(DB.requests||{}).length);
 await T.logout();await wait();
 document.getElementById('le').value='chefe@uset.com.br';document.getElementById('lp').value='123456';await T.doLogin();await wait(60);
 console.log('10 admin vê pedidos:',S.req.length);set('tg0','0');set('rp0','');await T.apr(0);await wait();console.log('10b sem responsável, pedido continua:',S.req.length);
 const fu=S.users.find(u=>!u.admin&&u.ok);set('rp0',fu.id);await T.apr(0);await wait();
 console.log('10c responsável gravado:',Object.values(DB.refs).map(r=>r.respName+'('+r.resp+')').join(','));
 it=S.ev[0].stands[0].items[0];console.log('11 após autorizar:',it.s.join(','),'refações=',S.ev[0].refs.length,'pedidos=',S.req.length);
 const g=T.gasCalc();console.log('12 gastos:',JSON.stringify(g.T),Object.entries(g.A).map(([k,v])=>S.mats.find(m=>m.id==k).name+':'+JSON.stringify(v)).join(' | '));
 T.go('gas');T.go('adm');T.go('home');console.log('13 telas renderizam ok');
 const cnt=()=>['events','stands','items','refs','requests'].map(k=>k+'='+Object.keys(DB[k]||{}).length).join(' ');
 it=S.ev[0].stands[0].items[0];T.act(e.id,st.id,it.id,0,'and');await wait();T.act(e.id,st.id,it.id,0,'feito');await wait();console.log('13a doneBy:',JSON.stringify(DB.items[it.id].doneBy&&Object.keys(DB.items[it.id].doneBy).map(k=>k+':'+DB.items[it.id].doneBy[k].name)));
 console.log('13b produção:',T.prodStatsV().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,300));
 console.log('14 antes:',cnt());
 S.evId=e.id;S.stId=st.id;T.go('st');T.delAsk('it',S.ev[0].stands[0].items[1].id);await okM();await wait();console.log('15 após excluir item:',cnt());
 T.delAsk('st',st.id);await okM();await wait();console.log('16 após excluir stand:',cnt(),'tela=',S.screen);
 T.delAsk('ev',e.id);await okM();await wait();console.log('17 após excluir evento:',cnt(),'tela=',S.screen);
 process.exit(0)})().catch(e=>{console.error('FALHOU',e);process.exit(1)});
