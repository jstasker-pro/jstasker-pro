/* JS TASKER PRO - Firebase backend (Auth + Firestore). Users sign in with username + password
   (stored as hidden email username@users.jstasker.app). The admin signs in with a real email. */
(function(){
const cfg=window.FIREBASE_CONFIG||{};
const configured=!!cfg.apiKey&&String(cfg.apiKey).indexOf('PASTE')!==0&&!!cfg.projectId&&String(cfg.projectId).indexOf('PASTE')!==0&&typeof firebase!=='undefined';
const B={mode:'firebase',configured};window.Backend=B;
B.ready=Promise.resolve();
if(!configured){B.watch=()=>()=>{};B.onAuth=cb=>{setTimeout(()=>cb(null),0);return()=>{}};B.adm={onAuth:cb=>{setTimeout(()=>cb(null),0);return()=>{}},watch:()=>()=>{}};return}
firebase.initializeApp(cfg);
const auth=firebase.auth(),db=firebase.firestore(),FV=firebase.firestore.FieldValue;
// helps on mobile networks that block or stall the streaming connection (falls back to plain requests)
try{db.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(e){console.warn('firestore settings',e)}
const DOM='@users.jstasker.app';
const col=n=>db.collection(n);const D=(c,id)=>col(c).doc(id);
const isUser=u=>!!(u&&u.email&&u.email.endsWith(DOM));
// Gmail: dots and +tags all reach the same inbox, so one canonical form = one account per mailbox
const normEm=e=>{e=String(e||'').trim().toLowerCase().replace('@googlemail.com','@gmail.com');if(e.endsWith('@gmail.com')){let l=e.slice(0,-10);if(l.includes('+'))return '';l=l.replace(/\./g,'');return /^[a-z0-9]{6,30}$/.test(l)?l+'@gmail.com':''}return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)?e:''};
let AUTHN=0;
const isAdminAcct=async()=>{try{await D('alog','_probe').get();return true}catch(e){return false}};
const uid=()=>auth.currentUser.uid;
const mapDoc=d=>Object.assign({id:d.id},d.data());
const rid=()=>col('x').doc().id;
const settings=async()=>{const s=await D('settings','app').get();return withDefaults(s.exists?s.data():{})};
const myDoc=async()=>{const s=await D('users',uid()).get();if(!s.exists)throw new Error('Profile not found');return Object.assign({uid:s.id},s.data())};
const genCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=a[Math.floor(Math.random()*a.length)];return 'JS'+s};
// ---------- auth ----------
B.onAuth=cb=>auth.onAuthStateChanged(u=>{const n=++AUTHN;if(!u||!u.email)return cb(null);if(u.email.endsWith(DOM))return cb({uid:u.uid,username:u.email.split('@')[0]});cb({uid:u.uid,username:u.email,email:u.email});isAdminAcct().then(adm=>{if(adm&&n===AUTHN&&auth.currentUser&&auth.currentUser.uid===u.uid)cb(null)}).catch(()=>{})});
B.ensureProfile=async()=>{const u=auth.currentUser;if(!u||!u.email)return;const dom=u.email.endsWith(DOM);if(!dom&&!u.emailVerified)return;if(!dom&&await isAdminAcct())return;let ref=null;try{ref=localStorage.getItem('jsp_ref_'+u.uid)}catch(e){}await createProfile(u.uid,dom?u.email.split('@')[0]:u.email,ref);try{localStorage.removeItem('jsp_ref_'+u.uid)}catch(e){}};
const devId=()=>{try{let d=localStorage.getItem('jsp_dev');if(!d||d.length<16){d='d'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('jsp_dev',d)}return d}catch(e){return 'd'+Math.random().toString(36).slice(2)+Date.now().toString(36)}};
const CPF={};
function createProfile(id,username,ref){return CPF[id]||(CPF[id]=createProfile0(id,username,ref).finally(()=>{delete CPF[id]}))}
async function createProfile0(id,username,ref){
 const ex=await D('users',id).get();
 if(ex.exists){const d=ex.data();if(d.name&&d.username&&String(d.name).toLowerCase()===String(d.username).toLowerCase()){const nm=defName(d.jsId);try{await D('users',id).update({name:nm});await D('lb',id).set({name:nm},{merge:true});if(d.refBy)await D('refs',id).update({name:nm}).catch(()=>{})}catch(e){console.warn('rename',e)}}return}
 let referrer=null;if(ref){try{const c=await D('codes',String(ref).toUpperCase()).get();if(c.exists&&c.data().uid!==id)referrer=c.data().uid}catch(e){}}
 for(let attempt=0;attempt<6;attempt++){
  const jsId=genJsId(),code=genCode(),t=now(),nm=defName(jsId);
  const user={uid:id,name:nm,username,jsId,jsNum:+jsId,bio:'',phone:'',av:Math.floor(Math.random()*10),pic:'',dep:0,earn:0,verified:false,done:0,spent:0,totalEarn:0,refBy:referrer,code,createdAt:t,banned:false,terms:true,dev:devId()};
  const dv=D('devs',devId()),dsn=await dv.get();const b=db.batch();if(dsn.exists)b.update(dv,{n:(dsn.data().n||0)+1});else b.set(dv,{n:1});b.set(D('users',id),user);b.set(D('jsid',jsId),{uid:id});b.set(D('codes',code),{uid:id});if(referrer)b.set(D('refs',id),{by:referrer,name:nm,at:t});b.set(D('lb',id),{uid:id,name:nm,jsId,earn:0,buyer:0,ref:0,verified:false});
  try{await b.commit();return}catch(e){try{if((await D('users',id).get()).exists)return}catch(x){}if(attempt===5)throw e}
 }}
B.register=async(email,pass,ref)=>{let cred;const em=normEm(email);if(!em.endsWith('@gmail.com'))throw new Error('Please use a valid Gmail address (example@gmail.com). Plus (+) addresses are not allowed.');{const e=pwErr(pass,em.split('@')[0]);if(e)throw new Error(e)}{const S=await settings();const dd=await D('devs',devId()).get().catch(()=>null);if(dd&&dd.exists&&(dd.data().n||0)>=(S.maxAcc||2))throw new Error('Too many accounts have been created on this device.')}try{cred=await auth.createUserWithEmailAndPassword(em,pass)}catch(e){
 if(e.code==='auth/email-already-in-use')throw new Error('This Gmail is already registered. Please log in or use Forgot password.');if(e.code==='auth/invalid-email')throw new Error('Please use a valid Gmail address.');if(e.code==='auth/weak-password')throw new Error('Password must be at least 6 characters.');if(e.code==='auth/operation-not-allowed')throw new Error('Sign-up is not enabled yet (owner: enable Email/Password in Firebase Authentication).');throw new Error('Could not register: '+(e.code||e.message))}
 try{if(ref)localStorage.setItem('jsp_ref_'+cred.user.uid,String(ref))}catch(e){}
 try{await cred.user.sendEmailVerification()}catch(e){console.warn('verify mail',e)}};
B.login=async(who,pass)=>{let cred;const raw=String(who||'').trim().toLowerCase(),isEm=raw.includes('@'),em=isEm?normEm(raw):raw+DOM;if(!em)throw new Error('Wrong Gmail or password.');try{cred=await auth.signInWithEmailAndPassword(em,pass)}catch(e){
 if(['auth/invalid-credential','auth/wrong-password','auth/user-not-found','auth/invalid-email'].includes(e.code))throw new Error('Wrong Gmail or password.');if(e.code==='auth/too-many-requests')throw new Error('Too many attempts. Try again later.');throw new Error('Could not log in: '+(e.code||e.message))}
 };
// ---- email helpers (free Firebase emails) ----
B.accInfo=()=>{const u=auth.currentUser;if(!u||!u.email)return null;const dom=u.email.endsWith(DOM);return{email:dom?'':u.email,verified:!!u.emailVerified,legacy:dom}};
B.resetPassword=async e=>{const em=normEm(e);if(!em||em.endsWith(DOM))throw new Error('Enter the Gmail address you signed up with.');try{await auth.sendPasswordResetEmail(em)}catch(x){const c=x.code||'';if(c==='auth/too-many-requests')throw new Error('Too many requests. Please try again later.');if(c==='auth/invalid-email')throw new Error('Enter a valid Gmail address.');if(c!=='auth/user-not-found')throw new Error('Could not send the email: '+(c||x.message))}};
B.resendVerify=async()=>{const u=auth.currentUser;if(!u)throw new Error('Not logged in');try{await u.sendEmailVerification()}catch(x){if((x.code||'')==='auth/too-many-requests')throw new Error('Please wait a few minutes before asking again.');throw new Error('Could not send the email: '+(x.code||x.message))}};
B.accReload=async()=>{const u=auth.currentUser;if(u){await u.reload();if(u.emailVerified)await u.getIdToken(true)}};
B.logout=()=>auth.signOut();
// ---------- watchers ----------
const Q={
 settings:()=>D('settings','app'),
 me:()=>D('users',uid()),
 tasks:()=>col('tasks').where('status','==','active').limit(300),
 myTasks:()=>col('tasks').where('owner','==',uid()),
 mySubs:()=>col('subs').where('uid','==',uid()),
 ownerSubs:()=>col('subs').where('owner','==',uid()),
 deps:()=>col('deposits').where('uid','==',uid()),
 wds:()=>col('withdraws').where('uid','==',uid()),
 notifs:()=>col('notifs').where('uid','==',uid()),
 hist:()=>col('hist').where('uid','==',uid()),
 lb:()=>col('lb').limit(150),
 tickets:()=>col('tickets').where('uid','==',uid()),
 refs:()=>col('refs').where('by','==',uid()),
 reflogs:()=>col('reflogs').where('to','==',uid()).where('claimed','==',false),
 a_users:()=>col('users').orderBy('createdAt','desc').limit(500),
 a_tasks:()=>col('tasks').orderBy('created','desc').limit(300),
 a_subs:()=>col('subs').orderBy('at','desc').limit(60),
 a_deps:()=>col('deposits').orderBy('at','desc').limit(150),
 a_wds:()=>col('withdraws').orderBy('at','desc').limit(150),
 a_tickets:()=>col('tickets').orderBy('at','desc').limit(100),
 a_reports:()=>col('reports').orderBy('at','desc').limit(100),
 a_alog:()=>col('alog').orderBy('at','desc').limit(150),
 a_appeals:()=>col('subs').where('ap','==','open')};
const rdKey=()=>'jsp_rd_'+new Date().toISOString().slice(0,10);const RD=n=>{try{localStorage.setItem(rdKey(),String((+localStorage.getItem(rdKey())||0)+n))}catch(e){}};B.reads=()=>{try{return +localStorage.getItem(rdKey())||0}catch(e){return 0}};
B.watch=(n,cb)=>{let q;try{q=Q[n]()}catch(e){return()=>{}}
 return q.onSnapshot(s=>{RD(s.docChanges?s.docChanges().length:1);if(n==='settings')cb(withDefaults(s.exists?s.data():{}));else if(n==='me')cb(s.exists?Object.assign({uid:s.id},s.data()):null);else cb(s.docs.map(mapDoc))},e=>{console.warn('watch '+n,e.code);if(n==='settings')cb(withDefaults());else if(n==='me')cb(null);else cb([])})};
// ---------- user actions ----------
const hist=(b,k,t,a,st)=>{b.set(D('hist',rid()),{uid:uid(),k,t,a:r4(a),st:st||'approved',at:now()})};
const notifTo=(b,to,t)=>{b.set(D('notifs',rid()),{uid:to,from:uid(),t:String(t).slice(0,280),at:now(),read:false})};
B.refBonus=async()=>{const s=await col('reflogs').where('to','==',uid()).where('kind','==','bonus').get();RD(s.size);return s.docs.map(d=>d.data().from)};
B.myRef=async()=>{const u=await myDoc();if(!u.refBy)return null;const [r,l]=await Promise.all([D('refs',u.uid).get(),D('lb',u.refBy).get()]);RD(2);const x=l.exists?l.data():{};return{name:x.name||'',jsId:x.jsId||'',at:r.exists?(r.data().at||u.createdAt):u.createdAt}};
B.syncLb=async()=>{try{const u=await myDoc();const refs=await col('refs').where('by','==',u.uid).get();await D('lb',u.uid).set({uid:u.uid,name:u.name,jsId:u.jsId,earn:r4(u.totalEarn||0),buyer:r4(u.spent||0),ref:refs.size,verified:!!u.verified,av:(u.av!=null?u.av:(u.jsNum||0)%10),pic:u.pic||''})}catch(e){console.warn('lb',e.code)}};
const lbLater=()=>setTimeout(()=>B.syncLb(),600);
B.createTask=async f=>{const S=await settings(),u=await myDoc();if(u.banned)throw new Error('Account suspended');{const mn=minFor(S,f.tid,f.mins,f.shots);if(!(f.tid in (S.tMin||{})))throw new Error('Task type not available');if(!(f.price>0)||f.price<mn-1e-9)throw new Error('Price is too low. Minimum for this task is '+usd(mn)+' per worker')}
 const lk=linkKey(f.link);{const q=await col('tasks').where('lk','==',lk).get().catch(()=>null);if(q&&q.docs.some(d=>{const x=d.data();return x.status==='active'||x.status==='review'}))throw new Error('A task with this link is already running. Please use a different link.')}
 const cost=taskCost(S,f.price,f.workers,f.days,f.boost,f.top);if(cost>u.dep+1e-9)throw new Error('Not enough deposit balance. Need '+usd(cost));
 const id=rid(),t=now(),b=db.batch();
 b.set(D('tasks',id),{id,owner:u.uid,ownerName:u.name,ownerJs:u.jsId,title:f.title,desc:f.desc,cat:f.cat,tid:f.tid,tname:f.tname||'',mins:f.mins||0,link:f.link,lk,price:f.price,workers:f.workers,done:0,pending:0,days:f.days,shots:f.shots,note:!!f.note,vo:!!f.vo,status:'review',created:t,expiry:t+f.days*DAY,cost,pinned:false,top:!!f.top,bst:!!f.boost,boostUntil:0,hasEx:!!f.ex});if(f.ex)b.set(D('taskex',id),{owner:u.uid,img:f.ex});
 b.update(D('users',u.uid),{dep:FV.increment(-cost),spent:FV.increment(cost),op:{type:'task',id,amt:cost}});hist(b,'spend','Task submitted for approval: '+f.title,cost);await b.commit();lbLater();return id};
B.getEx=async id=>{const d=await D('taskex',id).get();return d.exists?(d.data().img||''):''};
B.editTask=async(id,workers,price)=>{const S=await settings(),u=await myDoc(),ts=await D('tasks',id).get(),t=ts.data();if(t.owner!==u.uid)throw new Error('Not your task');if(workers<t.workers||price<t.price)throw new Error('You can only increase workers and price');
 const amt=r4((workers*price-t.workers*t.price)*(1+S.taskFeePct/100));if(amt>u.dep+1e-9)throw new Error('Not enough deposit balance. Need '+usd(amt));const b=db.batch();
 b.update(D('tasks',id),{workers,price,cost:r4(t.cost+amt)});b.update(D('users',u.uid),{dep:FV.increment(-amt),spent:FV.increment(amt),op:{type:'edit',id,amt}});hist(b,'spend','Edited task: '+t.title,amt);await b.commit();lbLater()};
B.closeTask=async id=>{const S=await settings(),u=await myDoc(),t=(await D('tasks',id).get()).data();if(!t||t.owner!==u.uid||(t.status!=='active'&&t.status!=='closing'))throw new Error('Cannot close this task');if(now()<t.expiry+refundDays(S)*DAY)throw new Error('Refund opens '+new Date(t.expiry+refundDays(S)*DAY).toLocaleString());
 const amt=r4(Math.max(0,(t.workers-t.done-t.pending-(t.aph||0))*t.price)),b=db.batch();b.update(D('tasks',id),{status:'closed'});b.update(D('users',u.uid),{dep:FV.increment(amt),op:{type:'close',id,amt}});hist(b,'refund','Task finished, refund: '+t.title,amt);await b.commit();return amt};
B.closeReq=async(id,why)=>{const u=await myDoc(),t=(await D('tasks',id).get()).data();if(!t||t.owner!==u.uid||t.status!=='active')throw new Error('Cannot close this task');{const q=await col('subs').where('owner','==',u.uid).where('taskId','==',id).where('status','==','pending').limit(1).get();if(!q.empty)throw new Error('Review all waiting proofs first')}why=(why||'').trim();if(why.length<5)throw new Error('Write the reason (at least 5 characters)');await D('tasks',id).update({status:'closing',creason:why.slice(0,200),creq:now()});};
B.closeCancel=async id=>{await D('tasks',id).update({status:'active'})};
B.submitProof=async(t,imgs,text)=>{const u=await myDoc();if(u.banned)throw new Error('Account suspended');if(t.owner===u.uid)throw new Error('You cannot do your own task');const id=t.id+'_'+u.uid;
 if((await D('subs',id).get().catch(()=>({exists:false}))).exists)throw new Error('You already submitted this task');
 const S0=await settings(),fresh=(await D('tasks',t.id).get()).data();if(!fresh||fresh.status!=='active'||fresh.expiry<=now()||fresh.done+fresh.pending+(fresh.hold||0)>=capOf(fresh,S0))throw new Error('No slots left');if(fresh.vo&&!u.verified)throw new Error('Verified workers only');
 const hs=imgs.map(hash64);if(new Set(hs).size!==hs.length)throw new Error('Each screenshot must be different');
 const b=db.batch();hs.forEach(h=>b.set(D('proofs',h),{uid:u.uid,sid:id,at:now()}));b.set(D('subs',id),{id,hs,taskId:t.id,taskTitle:t.title,price:t.price,uid:u.uid,user:u.name,jsId:u.jsId,owner:t.owner,status:'pending',paid:false,text:text||'',imgs,at:now(),dueAt:now()+t.days*DAY,reason:''});
 b.update(D('tasks',t.id),{pending:FV.increment(1)});notifTo(b,t.owner,'New proof submitted for "'+t.title+'"');try{await b.commit()}catch(e){if(e&&e.code==='permission-denied')throw new Error('One of these screenshots was already used. Please upload your own new screenshot.');throw e}};
B.appeal=async(id,msg)=>{const S=await settings(),s=(await D('subs',id).get()).data();if(!s||s.uid!==uid()||s.status!=='rejected'||s.ap)throw new Error('You cannot appeal this');const t=(await D('tasks',s.taskId).get()).data();if(!t||(t.status!=='active'&&t.status!=='closing')||now()>t.expiry+S.appealD*DAY)throw new Error('The appeal period for this task has ended');const b=db.batch();b.update(D('subs',id),{ap:'open',apMsg:String(msg).slice(0,300)});b.update(D('tasks',s.taskId),{aph:FV.increment(1)});await b.commit()};
B.report=async(taskId,reason)=>{const u=await myDoc();try{await D('reports',taskId+'_'+u.uid).set({taskId,uid:u.uid,user:u.name,reason:String(reason).slice(0,200),at:now()})}catch(e){if(e&&e.code==='permission-denied')throw new Error('You already reported this task');throw e}};
B.review=async(id,status,reason)=>{const s=(await D('subs',id).get()).data();if(s.owner!==uid()||s.status!=='pending')throw new Error('Already reviewed');if(status==='rejected'&&(reason||'').trim().length<3)throw new Error('Please write a reason');if(status==='rejected'){const S=await settings(),t=(await D('tasks',s.taskId).get()).data();if(t&&now()>t.expiry+S.appealD*DAY)throw new Error('The review period for this task has ended. Unreviewed proofs are paid automatically.')}
 const b=db.batch();if(status==='approved'){b.update(D('subs',id),{status:'approved'});notifTo(b,s.uid,'Your proof for "'+s.taskTitle+'" was approved.')}else{b.update(D('subs',id),{status:'rejected',reason});b.update(D('tasks',s.taskId),{pending:FV.increment(-1),hold:FV.increment(1)});notifTo(b,s.uid,'Your proof for "'+s.taskTitle+'" was rejected: '+reason+'. You can appeal until the task review period ends.')}await b.commit()};
B.claimSub=async id=>{const ss=await D('subs',id).get();if(!ss.exists)return;const s=ss.data();if(s.uid!==uid()||s.paid||s.status==='rejected')return;if(!(s.status==='approved'||now()>s.dueAt+2000))return;
 const S=await settings(),u=await myDoc(),net=r4(s.price*(1-S.workerFeePct/100)),auto=s.status!=='approved',b=db.batch();
 b.update(D('subs',id),{paid:true,imgs:[],status:'approved'});b.update(D('tasks',s.taskId),{pending:FV.increment(-1),done:FV.increment(1)});
 b.update(D('users',u.uid),{earn:FV.increment(net),totalEarn:FV.increment(net),done:FV.increment(1),op:{type:'claim',id,amt:net}});hist(b,'earn','Task approved: '+s.taskTitle,net);if(auto)notifTo(b,u.uid,'Auto-approved (buyer did not review in time): '+s.taskTitle);
 if(u.refBy&&S.refOn){b.set(D('reflogs',id),{kind:'pct',sub:id,to:u.refBy,from:u.uid,amt:r4(s.price*S.refPct/100),claimed:false,at:now()});
  if(S.refBonusOn&&u.done+1>=S.refNeed){const bs=await D('reflogs','bonus_'+u.uid).get().catch(()=>({exists:true}));if(!bs.exists)b.set(D('reflogs','bonus_'+u.uid),{kind:'bonus',to:u.refBy,from:u.uid,amt:S.refBonus,claimed:false,at:now()})}}
 await b.commit();lbLater()};
B.claimRef=async id=>{const ls=await D('reflogs',id).get();if(!ls.exists)return;const l=ls.data();if(l.to!==uid()||l.claimed)return;const b=db.batch();
 b.update(D('reflogs',id),{claimed:true});b.update(D('users',uid()),{earn:FV.increment(l.amt),totalEarn:FV.increment(l.amt),op:{type:'ref',id,amt:l.amt}});hist(b,'ref',l.kind==='bonus'?'Referral bonus':'Referral commission',l.amt);await b.commit();lbLater()};
B.reqDeposit=async d=>{const S=await settings(),u=await myDoc(),dn=dayNo(S,now()),used=dayUsed(u,'dp',S);if(used>=S.depPerDay)throw new Error('Daily deposit request limit reached');const id='trx_'+String(d.trx).toLowerCase(),b=db.batch();b.set(D('deposits',id),Object.assign({uid:u.uid,user:u.name,jsId:u.jsId,status:'pending',at:now()},d));b.update(D('users',u.uid),{op:{type:'dep',id,amt:d.amt},dpD:dn,dpN:used+1});try{await b.commit()}catch(e){if(e&&e.code==='permission-denied')throw new Error('This Transaction ID was already used, or the daily limit is reached. Also check your phone date and time.');throw e}};
B.expireWd=async(w,msg)=>{const u=await myDoc(),b=db.batch();b.update(D('withdraws',w.id),{status:'expired',note:'Auto-refunded'});b.update(D('users',u.uid),{earn:FV.increment(w.amt),op:{type:'wdref',id:w.id,amt:w.amt},wdOpen:''});b.set(D('notifs',rid()),{uid:u.uid,from:'system',t:String(msg||'').slice(0,280),at:now(),read:false});await b.commit()};
B.reqWithdraw=async w=>{const S=await settings(),u=await myDoc();if(S.wdMax>0&&w.amt>S.wdMax)throw new Error('Maximum per withdraw is '+usd(S.wdMax));if(now()<(u.createdAt||0)+(S.wdWaitH||0)*3600000)throw new Error('New accounts can withdraw after '+Math.ceil(((u.createdAt||0)+(S.wdWaitH||0)*3600000-now())/3600000)+' hour(s)');if(S.kycWd&&!u.verified)throw new Error('Verify your account first');if(w.amt>u.earn+1e-9)throw new Error('Not enough earned balance');if(u.wdOpen)throw new Error('You already have a pending withdraw. Wait until it is approved or rejected.');
 const dn=dayNo(S,now()),used=dayUsed(u,'wd',S);if(used>=S.wdPerDay)throw new Error('Daily withdraw limit reached');const id=rid(),b=db.batch();b.set(D('withdraws',id),Object.assign({uid:u.uid,user:u.name,jsId:u.jsId,status:'pending',at:now()},w));b.update(D('users',u.uid),{earn:FV.increment(-w.amt),op:{type:'wd',id,amt:w.amt},wdD:dn,wdN:used+1,wdOpen:id});try{await b.commit()}catch(e){if(e&&e.code==='permission-denied')throw new Error('Withdraw was refused. Check your phone date and time, the daily limit, and that no other withdraw is pending.');throw e}};
B.payVerify=async()=>{const S=await settings(),u=await myDoc();if(!S.verifyOn)throw new Error('Verification is off');const k=S.verifyFrom==='earn'?'earn':'dep';if(u[k]<S.verifyFee-1e-9)throw new Error('Not enough '+(k==='dep'?'deposit':'earned')+' balance');
 const b=db.batch();const p={verified:true,op:{type:'verify',id:'v',amt:S.verifyFee}};p[k]=FV.increment(-S.verifyFee);b.update(D('users',u.uid),p);hist(b,'spend','Account verification',S.verifyFee);await b.commit();lbLater()};
B.saveProfile=async p=>{await D('users',uid()).update(p);lbLater()};
B.setPassword=async p=>{if(p.length<6)throw new Error('Password must be at least 6 characters.');try{await auth.currentUser.updatePassword(p)}catch(e){if(e.code==='auth/requires-recent-login')throw new Error('For security, please log out and log in again, then change your password.');throw e}};
B.ticketNew=async(sub,msg,rec)=>{const u=await myDoc();const d={uid:u.uid,user:u.name,sub,status:'open',at:now(),msgs:[{by:'user',t:msg,at:now()}]};if(rec)d.rec={u:String(rec.u||'').slice(0,40),id:String(rec.id||'').slice(0,20)};const r=await col('tickets').add(d);return r.id};
B.ticketReply=async(id,t)=>{await D('tickets',id).update({msgs:FV.arrayUnion({by:'user',t,at:now()}),status:'open'})};
B.markRead=async()=>{const s=await col('notifs').where('uid','==',uid()).get();const b=db.batch();let n=0;s.forEach(d=>{if(!d.data().read){b.update(d.ref,{read:true});n++}});if(n)await b.commit()};
B.pruneHist=async cutoff=>{const s=await col('hist').where('uid','==',uid()).get();const old=s.docs.filter(d=>(d.data().at||0)<cutoff);for(let i=0;i<old.length;i+=400){const b=db.batch();old.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}};
// ---------- admin ----------
const adminHist=(b,u,k,t,a)=>b.set(D('hist',rid()),{uid:u,k,t,a:r4(a),st:'approved',at:now()});
const adminNotif=(b,u,t)=>b.set(D('notifs',rid()),{uid:u,from:'admin',t:String(t).slice(0,280),at:now(),read:false});
B.adm={
 login:async(e,p)=>{if(e.endsWith(DOM))throw new Error('Wrong email or password.');try{await auth.signInWithEmailAndPassword(e,p)}catch(x){if(['auth/invalid-credential','auth/wrong-password','auth/user-not-found','auth/invalid-email'].includes(x.code))throw new Error('Wrong email or password.');throw new Error('Could not sign in: '+(x.code||x.message))}},
 loginGoogle:async()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await auth.signInWithPopup(p)}catch(x){const c=x.code||'';if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request')throw new Error('Sign-in was cancelled.');if(c==='auth/popup-blocked')throw new Error('The popup was blocked. Allow popups for this site and try again.');if(c==='auth/unauthorized-domain')throw new Error('Add this website in Firebase: Authentication, Settings, Authorized domains.');if(c==='auth/operation-not-allowed')throw new Error('Turn on Google in Firebase: Authentication, Sign-in method.');throw new Error('Could not sign in: '+(c||x.message))}},
 onAuth:cb=>auth.onAuthStateChanged(async u=>{if(!u||!u.email||u.email.endsWith(DOM))return cb(null);const ok=await isAdminAcct();cb(ok?{email:u.email}:null)}),
 logout:()=>auth.signOut(),
 watch:(n,cb)=>B.watch('a_'+n,cb),
 approveDep:async(id,credit)=>{await db.runTransaction(async tx=>{const r=D('deposits',id),s=await tx.get(r);const d=s.data();if(!d||d.status!=='pending')throw new Error('Already processed');tx.update(r,{status:'approved',credit});tx.update(D('users',d.uid),{dep:FV.increment(credit)});adminHist(tx,d.uid,'dep','Deposit via '+d.method,credit);adminNotif(tx,d.uid,'Deposit approved: '+usd(credit)+' added to your deposit balance.')})},
 rejectDep:async(id,why)=>{await db.runTransaction(async tx=>{const r=D('deposits',id),s=await tx.get(r);const d=s.data();if(!d||d.status!=='pending')throw new Error('Already processed');tx.update(r,{status:'rejected',note:why});adminNotif(tx,d.uid,'Deposit rejected: '+why)})},
 payWd:async id=>{await db.runTransaction(async tx=>{const r=D('withdraws',id),s=await tx.get(r);const d=s.data();if(!d||d.status!=='pending')throw new Error('Already processed');tx.update(r,{status:'paid'});tx.update(D('users',d.uid),{wdOpen:''});adminNotif(tx,d.uid,'Withdraw paid: '+usd(d.net)+' via '+d.method);adminHist(tx,d.uid,'wd','Withdraw via '+d.method,d.amt)})},
 expireWd:async(id,msg)=>{await db.runTransaction(async tx=>{const r=D('withdraws',id),s=await tx.get(r);const d=s.data();if(!d||d.status!=='pending')return;tx.update(r,{status:'expired',note:'Auto-refunded'});tx.update(D('users',d.uid),{earn:FV.increment(d.amt),wdOpen:''});adminNotif(tx,d.uid,msg)})},
 rejectWd:async(id,why)=>{await db.runTransaction(async tx=>{const r=D('withdraws',id),s=await tx.get(r);const d=s.data();if(!d||d.status!=='pending')throw new Error('Already processed');tx.update(r,{status:'rejected',note:why});tx.update(D('users',d.uid),{earn:FV.increment(d.amt),wdOpen:''});adminNotif(tx,d.uid,'Withdraw rejected: '+why+'. The amount was refunded.')})},
 approveTask:async id=>{await db.runTransaction(async tx=>{const r=D('tasks',id),s=await tx.get(r);const t=s.data();if(!t||t.status!=='review')throw new Error('Already processed');const n=now();tx.update(r,{status:'active',created:n,expiry:n+t.days*DAY,boostUntil:t.bst?n+DAY:0});adminNotif(tx,t.owner,'Your task "'+t.title+'" was approved and is now live.')})},
 approveClose:async id=>{await db.runTransaction(async tx=>{const r=D('tasks',id),s=await tx.get(r);const t=s.data();if(!t||t.status!=='closing')throw new Error('Already processed');const amt=r4(Math.max(0,(t.workers-t.done-t.pending-(t.aph||0))*t.price));tx.update(r,{status:'closed'});tx.update(D('users',t.owner),{dep:FV.increment(amt)});adminHist(tx,t.owner,'refund','Task closed, refund: '+t.title,amt);adminNotif(tx,t.owner,'Your request to close "'+t.title+'" was approved. '+usd(amt)+' was refunded to your deposit balance.')})},
 declineClose:async(id,why)=>{await db.runTransaction(async tx=>{const r=D('tasks',id),s=await tx.get(r);const t=s.data();if(!t||t.status!=='closing')throw new Error('Already processed');tx.update(r,{status:'active'});adminNotif(tx,t.owner,'Your request to close "'+t.title+'" was declined: '+why+'. The task is live again.')})},
 rejectTask:async(id,why)=>{await db.runTransaction(async tx=>{const r=D('tasks',id),s=await tx.get(r);const t=s.data();if(!t||t.status!=='review')throw new Error('Already processed');tx.update(r,{status:'rejected',reason:why});tx.update(D('users',t.owner),{dep:FV.increment(t.cost),spent:FV.increment(-t.cost)});adminHist(tx,t.owner,'refund','Task rejected, refund: '+t.title,t.cost);adminNotif(tx,t.owner,'Your task "'+t.title+'" was rejected: '+why+'. Full amount '+usd(t.cost)+' was refunded to your deposit balance.')})},
 setUser:async(u,p)=>{await D('users',u).update(p);if('verified' in p)await D('lb',u).set({verified:p.verified},{merge:true}).catch(()=>{})},
 newJsId:async uid=>{for(let i=0;i<8;i++){const id=genJsId();const r=D('jsid',id);if((await r.get()).exists)continue;const old=(await D('users',uid).get()).data();const b=db.batch();b.set(r,{uid});b.update(D('users',uid),{jsId:id,jsNum:+id});b.set(D('lb',uid),{jsId:id},{merge:true});if(old&&old.jsId&&String(old.jsId).length===8)b.delete(D('jsid',old.jsId));await b.commit();return id}throw new Error('Try again')},
 adjust:async(u,f,delta,note)=>{const b=db.batch();const p={};p[f]=FV.increment(delta);b.update(D('users',u),p);adminNotif(b,u,'Balance adjusted by admin: '+(delta>=0?'+':'-')+usd(Math.abs(delta))+(note?' ('+note+')':''));adminHist(b,u,'adj','Admin adjustment',delta);await b.commit()},
 taskPatch:(id,p)=>D('tasks',id).update(p),
 deleteTask:async id=>{const t=(await D('tasks',id).get()).data();if(!t)return;const live=t.status==='active'||t.status==='closing';const amt=live?r4(Math.max(0,(t.workers-t.done-t.pending-(t.aph||0))*t.price)):0;const b=db.batch();if(amt>0)b.update(D('users',t.owner),{dep:FV.increment(amt)});adminNotif(b,t.owner,'Your task "'+t.title+'" was removed by admin.'+(amt>0?' Refund: '+usd(amt):''));b.update(D('tasks',id),{status:'closed',removed:true});await b.commit()},
 forcePay:id=>D('subs',id).update({status:'approved'}),
 saveSettings:p=>D('settings','app').set(p,{merge:true}),
 notify:async(u,t)=>{const b=db.batch();adminNotif(b,u,t);await b.commit()},
 ticketReply:async(id,t)=>{const k=(await D('tickets',id).get()).data();const b=db.batch();b.update(D('tickets',id),{msgs:FV.arrayUnion({by:'admin',t,at:now()})});adminNotif(b,k.uid,'Support replied to your ticket: '+k.sub);await b.commit()},
 ticketClose:id=>D('tickets',id).update({status:'closed'}),
 initCounter:n=>D('meta','counter').set({n}),
 ensureSettings:async()=>{const s=await D('settings','app').get();const cur=s.exists?s.data():{};const miss={};Object.keys(DEFAULTS).forEach(k=>{if(!(k in cur))miss[k]=DEFAULTS[k]});if(s.exists&&(cur.catsV||1)<DEFAULTS.catsV){const cats=(cur.cats||[]).slice(),types=(cur.types||[]).slice();DEFAULTS.cats.forEach(c=>{if(!cats.includes(c))cats.push(c)});DEFAULTS.types.forEach(t=>{if(!types.some(x=>x.id===t.id))types.push(t)});Object.assign(miss,{cats,types,catsV:DEFAULTS.catsV},typeMaps(types))}if(Object.keys(miss).length)await D('settings','app').set(miss,{merge:true})}};
B.adm.resolveAppeal=async(id,ok,why)=>{await db.runTransaction(async tx=>{const r=D('subs',id),s=await tx.get(r),x=s.data();if(!x||x.ap!=='open')throw new Error('Already processed');const tr=D('tasks',x.taskId),ts=await tx.get(tr),t=ts.exists?ts.data():null;
 if(ok){if(!t)throw new Error('Task no longer exists');tx.update(r,{status:'approved',ap:'won'});tx.update(tr,{pending:FV.increment(1),hold:FV.increment(-1),aph:FV.increment(-1)});adminNotif(tx,x.uid,'Your appeal for "'+x.taskTitle+'" was accepted. Your payment is on the way.')}
 else{tx.update(r,{ap:'lost'});if(t){tx.update(tr,{hold:FV.increment(-1),aph:FV.increment(-1)});if(t.status==='closed'){tx.update(D('users',t.owner),{dep:FV.increment(x.price)});adminHist(tx,t.owner,'refund','Rejected proof refund: '+x.taskTitle,x.price)}}adminNotif(tx,x.uid,'Your appeal for "'+x.taskTitle+'" was not accepted.'+(why?' '+why:''))}})};
B.adm.settleDue=async(tasks,subs,S,users)=>{let nt=0,np=0;const n0=now();const bn=new Set((users||[]).filter(u=>u.banned).map(u=>u.uid));
 for(const x of subs.filter(s=>!s.paid&&!bn.has(s.uid)&&s.status!=='rejected'&&(s.status==='approved'||n0>s.dueAt)).slice(0,60)){try{np+=await db.runTransaction(async tx=>{const r=D('subs',x.id),ss=await tx.get(r),s=ss.data();if(!s||s.paid||s.status==='rejected'||!(s.status==='approved'||now()>s.dueAt))return 0;const ur=D('users',s.uid),us=await tx.get(ur),u=us.data();if(!u||u.banned)return 0;const tr=D('tasks',s.taskId),ts=await tx.get(tr);const net=r4(s.price*(1-S.workerFeePct/100)),auto=s.status!=='approved';let bs=null;if(u.refBy&&S.refOn&&S.refBonusOn&&(u.done||0)+1>=S.refNeed)bs=await tx.get(D('reflogs','bonus_'+s.uid));
  tx.update(r,{paid:true,imgs:[],status:'approved'});if(ts.exists)tx.update(tr,{pending:FV.increment(-1),done:FV.increment(1)});tx.update(ur,{earn:FV.increment(net),totalEarn:FV.increment(net),done:FV.increment(1)});adminHist(tx,s.uid,'earn','Task approved: '+s.taskTitle,net);if(auto)adminNotif(tx,s.uid,'Auto-approved (buyer did not review in time): '+s.taskTitle);
  if(u.refBy&&S.refOn){tx.set(D('reflogs',s.id),{kind:'pct',sub:s.id,to:u.refBy,from:s.uid,amt:r4(s.price*S.refPct/100),claimed:false,at:now()});if(bs&&!bs.exists)tx.set(D('reflogs','bonus_'+s.uid),{kind:'bonus',to:u.refBy,from:s.uid,amt:S.refBonus,claimed:false,at:now()})}return 1})}catch(e){console.warn('pay',e)}}
 for(const x of tasks.filter(t=>(t.status==='active'||t.status==='closing')&&n0>=t.expiry+refundDays(S)*DAY).slice(0,40)){try{nt+=await db.runTransaction(async tx=>{const r=D('tasks',x.id),s=await tx.get(r),t=s.data();if(!t||(t.status!=='active'&&t.status!=='closing')||now()<t.expiry+refundDays(S)*DAY)return 0;const amt=r4(Math.max(0,(t.workers-t.done-t.pending-(t.aph||0))*t.price));tx.update(r,{status:'closed'});tx.update(D('users',t.owner),{dep:FV.increment(amt)});adminHist(tx,t.owner,'refund','Task finished, refund: '+t.title,amt);adminNotif(tx,t.owner,'Your task "'+t.title+'" has finished. '+usd(amt)+' of the unused budget was refunded to your deposit balance.');return 1})}catch(e){console.warn('settle',e)}}
 return {nt,np}};
B.adm.reportData=async st=>{const m=q=>q.get().then(x=>x.docs.map(d=>Object.assign({id:d.id},d.data())));const [deps,wds,tasks,refl]=await Promise.all([m(col('deposits')),m(col('withdraws')),m(col('tasks').where('created','>=',st)),m(col('reflogs').where('at','>=',st))]);return{deps,wds,tasks,refl}};
B.adm.userHistory=async u=>{const m=q=>q.limit(100).get().then(x=>{RD(x.size);return x.docs.map(d=>{const o=mapDoc(d);delete o.imgs;delete o.img;return o})});const [deps,wds,tasks,subs,refl]=await Promise.all([m(col('deposits').where('uid','==',u)),m(col('withdraws').where('uid','==',u)),m(col('tasks').where('owner','==',u)),m(col('subs').where('uid','==',u)),m(col('reflogs').where('to','==',u))]);return{uid:u,deps,wds,tasks,subs,refl}};
B.adm.listAll=async n=>{const x=await col(n).get();RD(x.size);return x.docs.map(d=>{const o=mapDoc(d);delete o.img;return o})};
B.adm.delReport=id=>D('reports',id).delete();
B.adm.depRef=async id=>{const d=(await D('deposits',id).get()).data();if(!d||d.status!=='approved')return;const S=await settings();if(!S.refOn||!(S.refDepPct>0))return;const u=(await D('users',d.uid).get()).data();if(!u||!u.refBy)return;const amt=r4((d.credit||0)*S.refDepPct/100);if(amt<=0)return;await D('reflogs','dep_'+id).set({from:d.uid,to:u.refBy,kind:'dep',amt,claimed:false,at:now()})};
const logE=(act,target,amt)=>D('alog',rid()).set({by:(auth.currentUser||{}).email||'admin',act,target:String(target||'').slice(0,200),amt:amt||0,at:now()}).catch(()=>{});
B.adm.workStats=async u=>{const s=await col('subs').where('uid','==',u).limit(300).get();RD(s.size);return s.docs.map(d=>({status:d.data().status}))};
B.adm.moveAccount=async(from,to)=>{if(from===to)throw new Error('Choose two different accounts');await db.runTransaction(async tx=>{const fr=D('users',from),tr=D('users',to);const [f,t]=await Promise.all([tx.get(fr),tx.get(tr)]);if(!f.exists||!t.exists)throw new Error('Account not found');const a=f.data(),c=t.data();if(c.banned)throw new Error('The new account is banned');if(a.wdOpen)throw new Error('The old account has a pending withdraw. Pay or reject it first.');const dp=r4(a.dep||0),er=r4(a.earn||0);tx.update(tr,{dep:FV.increment(dp),earn:FV.increment(er)});tx.update(fr,{dep:0,earn:0,banned:true,movedTo:to});adminNotif(tx,to,'Your old account balance was moved here: deposit '+usd(dp)+', earned '+usd(er));adminHist(tx,to,'adj','Balance moved from old account',dp+er)})};
{const L={moveAccount:['Account moved',a=>a[0]+' to '+a[1]],approveDep:['Deposit approved',(a)=>a[0],(a)=>a[1]],rejectDep:['Deposit rejected',a=>a[0]+' - '+a[1]],payWd:['Withdraw paid',a=>a[0]],rejectWd:['Withdraw rejected',a=>a[0]+' - '+a[1]],approveTask:['Task approved',a=>a[0]],rejectTask:['Task rejected',a=>a[0]+' - '+a[1]],resolveAppeal:['Appeal '+'decided',a=>a[0]+(a[1]?' accepted':' rejected')],deleteTask:['Task removed',a=>a[0]],approveClose:['Close approved',a=>a[0]],declineClose:['Close declined',a=>a[0]+' - '+a[1]],forcePay:['Proof force-approved',a=>a[0]],adjust:['Balance adjusted',a=>a[0]+' '+a[1]+(a[3]?' ('+a[3]+')':''),a=>a[2]],setUser:['User updated',a=>a[0]+' '+JSON.stringify(a[1])]};
 Object.keys(L).forEach(k=>{const f=B.adm[k],m=L[k];B.adm[k]=async function(){const r=await f.apply(this,arguments);const a=[].slice.call(arguments);logE(m[0],m[1](a),m[2]?m[2](a):0);if(k==='approveDep')B.adm.depRef(a[0]).catch(e=>console.warn('depref',e));return r}})}
// ---- double-click protection: an identical call that is still running (or finished <1s ago) is not run again ----
const dedupe=o=>{Object.keys(o).forEach(k=>{const f=o[k];if(typeof f!=='function'||f.constructor.name!=='AsyncFunction')return;const live={};o[k]=function(){let key;try{key=JSON.stringify([].slice.call(arguments)).slice(0,600)}catch(e){return f.apply(this,arguments)}if(live[key])return live[key];const p=f.apply(this,arguments);live[key]=p;const done=()=>setTimeout(()=>{delete live[key]},1000);p.then(done,done);return p}})};
dedupe(B);dedupe(B.adm);
})();
