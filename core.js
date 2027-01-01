/* JS TASKER PRO - shared helpers */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r4=n=>Math.round((+n||0)*1e4)/1e4;
const usd=n=>'$'+(Math.round((+n||0)*100)/100).toFixed(2);
const usd4=n=>'$'+r4(n).toString();
const now=()=>Date.now();
const dayNo=(S,t)=>Math.floor((t+(S&&S.tzOff!=null?S.tzOff:6)*3600000)/86400000);const dayUsed=(u,k,S)=>(u&&u[k+'D']===dayNo(S,now()))?(u[k+'N']||0):0;
const DAY=864e5;
const ago=t=>{const m=Math.max(0,(now()-t)/6e4|0);return m<1?'just now':m<60?m+'m ago':m<1440?(m/60|0)+'h ago':(m/1440|0)+'d ago'};
const P={
 sync:'M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5',home:'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',plus:'M12 5v14M5 12h14',wallet:'M3 7h16a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l12-3v3M17 13h2',
 down:'M12 4v12m0 0l-5-5m5 5l5-5M5 20h14',up:'M12 20V8m0 0l-5 5m5-5l5 5M5 4h14',mail:'M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM3 7l9 6 9-6',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',users:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M21 20a6 6 0 00-4-5.6',
 bell:'M6 9a6 6 0 1112 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 004 0',menu:'M4 6h16M4 12h16M4 18h16',x:'M6 6l12 12M18 6L6 18',back:'M15 5l-7 7 7 7',hist:'M9 4h6v3H9zM7 5H6a1 1 0 00-1 1v14a1 1 0 001 1h12a1 1 0 001-1V6a1 1 0 00-1-1h-1M12 18v-6m0 0l-3 3m3-3l3 3',
 list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',clock:'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3',
 chat:'M21 12a8 8 0 01-11.7 7L4 20l1.2-4.3A8 8 0 1121 12z',info:'M12 8h.01M11 12h1v5h1M12 21a9 9 0 100-18 9 9 0 000 18z',out:'M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 16l-4-4 4-4M6 12h10',
 star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',check:'M5 13l4 4L19 7',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',copy:'M9 9h10v10H9zM5 15V5h10',
 gift:'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2 0-4-1-4-3s3-2 4 3c1-5 4-5 4-3s-2 3-4 3',cog:'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z',
 ticket:'M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z',search:'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',pin:'M12 17v5M8 3h8l-1 7 3 3H6l3-3z',
 tag:'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',cash:'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6z',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',download:'M12 3v12M7 10l5 5 5-5M5 21h14',lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',moon:'M20 14A8 8 0 0110 4a8 8 0 1010 10z'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]||P.info}"/></svg>`;

const CATC=['#ef4444','#0ea5e9','#111827','#2563eb','#d946ef','#16a34a','#f59e0b','#8b5cf6','#14b8a6','#e11d48','#0891b2','#7c3aed','#ca8a04'];
const catColor=(c,list)=>CATC[Math.max(0,(list||[]).indexOf(c))%CATC.length];
const DEFAULTS={
 appName:'JS TASKER PRO',welcome:'Complete simple tasks, grow your channels and earn real money.',
 ticker:'Welcome to JS TASKER PRO  •  Post tasks, complete tasks, get paid  •  Deposits and withdrawals are reviewed manually',
 about:'Welcome to JS TASKER PRO - do simple tasks and earn dollars every day!\n\nLooking for simple online work that takes only a few minutes? JS TASKER PRO brings you easy micro tasks that you can do from your phone, anytime, anywhere.\n\nWatch YouTube videos, subscribe to channels, join Telegram channels and groups, use Telegram bots, follow social media pages and much more. No experience needed. Finish the task, submit your proof, and once it is approved you get paid. No waiting a whole month for your money.\n\nJS TASKER PRO is built for both workers and buyers. Workers can earn real money from small tasks in their free time. Buyers, creators and small businesses can promote their YouTube channel, Telegram channel, Facebook page, website or business at a very low cost and get real engagement from real people.\n\nWe bring buyers and workers together on one trusted platform. Buyers check every submitted task and approve only the correct work, so your money stays safe. Workers get the right payment for honest work.\n\nJS TASKER PRO is a global micro job marketplace where small tasks create big opportunities for everyone.',
 terms:'## Your Account\n- Sign up with your own Gmail and verify it.\n- Give your real phone number and country. One phone number can be used by one account only.\n- Use only one account per person. A second account on the same phone gets a warning and more accounts are locked.\n- Keep your password private. You are responsible for everything done from your account.\n- Your Gmail and phone number are never shown to other users.\n- Hiding your real country with a VPN or proxy is not allowed and can stop your access.\n## Doing Tasks\n- Complete tasks honestly and exactly as the instructions say.\n- Upload exactly the number of screenshots the task asks for.\n- Fake, edited or reused proofs lead to a permanent ban.\n- If your proof is rejected you can appeal once before the appeal time ends.\n## Posting Tasks\n- New tasks are checked by our team before they go live.\n- Write clear instructions for workers.\n- Review proofs fairly. A rejection needs a clear reason.\n- Proofs that are not reviewed in time are approved automatically and the worker is paid.\n## Deposits and Withdrawals\n- Deposits and withdrawals are processed manually, so please be patient.\n- A Transaction ID can be used only once. Use the correct one.\n- Deposit balance is for creating tasks. Only earned balance can be withdrawn.\n- If a withdraw request is not handled in time, the money returns to your balance.\n## Fees\n- Small fees apply to deposits, tasks and withdrawals.\n- From each task price, a small part goes to the platform fee and the referral program. You always see the amount you will earn before you start a task.\n## Referral Program\n- Invite friends with your referral link. When a friend you invited completes a task, a share of that task price is added to your earnings.\n- Every worker earns the same amount for a task whether or not they were invited by someone.\n- Fake accounts and self-referrals are not allowed. Their referral commission can be stopped.\n## Fair Use\n- Do not spam, cheat or abuse bugs.\n- We may lock, pause, ban or remove accounts that break these rules.\n## Privacy and Changes\n- We use your Gmail only to verify your account and to reset your password.\n- These rules may change. Using the app means you accept the latest version.',
 maint:false,apkUrl:'',chatOn:false,botLink:'https://t.me/YourSupportBot',
 verifyOn:true,gdA:true,gdB:false,lbEvery:'10m',delMax:0.05,adjShow:true,verifyFee:1,bnOn:true,ipWarn:true,vpnGate:true,phLock:true,phMax:2,vpMsg:'Your network location ({net}) does not match your account country ({acc}). Turn off VPN and try again.',swMsg:'Another account is using this phone. Only one account per person is allowed. If you keep using more accounts, your accounts may be locked.',lkMsg:'Our system detected unusual activity, so your account has been temporarily locked. Please contact support.',bnSec:4,hbCreate:true,hbInvite:true,hbLead:true,bnD1:3,bnP1:2,bnD2:7,bnP2:4,bnD3:30,bnP3:12,verifyFrom:'dep',kycWd:false,
 depRate:130,wdRate:123,minDep:1,minWd:1,wdPerDay:3,depPerDay:3,tzOff:6,crCap:'Welcome to JS TASKER PRO. Thank you for creating a task with us and for being part of our community.',depCap:'Due to a high number of deposit requests, processing may take a little longer. Please be patient. Thank you for your cooperation.',wdCap:'Due to a high number of withdrawal requests, processing may take a little longer. Please be patient. Thank you for your cooperation.',depShotCap:'Upload a clear screenshot of your payment. The Transaction ID and amount must be visible.',
 editMax:3,blkMax:20,apAutoD:2,depFeePct:1,taskFeePct:5,workerFeePct:2,wdFeePct:10,
 refOn:true,refPct:10,refBonusOn:true,refNeed:10,refBonus:0.05,refCap:'Join JS TASKER PRO and earn money by completing tasks! {link}',
 boost:0.5,topJob:0.5,wdDays:3,resSlots:1,resMin:20,appealD:1,refundD:2,maxAcc:2,wdWaitH:24,wdMax:100,refDepPct:0,wdLateMsg:'Due to the high volume of withdrawal requests, your withdrawal could not be processed in time. We are sorry for the delay and thank you for staying with us. Your amount has been refunded to your account. Please try again.',minP1:0.01,minP2:0.02,minP3:0.03,
 catsV:2,
 cats:['YouTube','Telegram','TikTok','Facebook','Instagram','Fiverr','Google','Website','App','X (Twitter)','WhatsApp','LinkedIn','Pinterest'],
 types:[{id:'yt_watch',cat:'YouTube',name:'Watch video',min:0.01,pm:0.005,mins:[3,6,10]},{id:'yt_sub',cat:'YouTube',name:'Subscribe to channel',min:0.02,pm:0,mins:[]},{id:'yt_like',cat:'YouTube',name:'Like / comment',min:0.01,pm:0,mins:[]},
  {id:'tg_ch',cat:'Telegram',name:'Join channel',min:0.015,pm:0,mins:[]},{id:'tg_gr',cat:'Telegram',name:'Join group',min:0.015,pm:0,mins:[]},{id:'tg_bot',cat:'Telegram',name:'Bot refer',min:0.025,pm:0,mins:[]},
  {id:'tt_fol',cat:'TikTok',name:'Follow account',min:0.015,pm:0,mins:[]},{id:'tt_like',cat:'TikTok',name:'Like / comment',min:0.01,pm:0,mins:[]},
  {id:'fb_page',cat:'Facebook',name:'Like / follow page',min:0.015,pm:0,mins:[]},{id:'fb_post',cat:'Facebook',name:'Like / comment post',min:0.01,pm:0,mins:[]},
  {id:'ig_fol',cat:'Instagram',name:'Follow account',min:0.015,pm:0,mins:[]},{id:'ig_like',cat:'Instagram',name:'Like / comment',min:0.01,pm:0,mins:[]},
  {id:'fv_reg',cat:'Fiverr',name:'Sign up with my link',min:0.08,pm:0,mins:[]},{id:'fv_save',cat:'Fiverr',name:'Save / like a gig',min:0.02,pm:0,mins:[]},{id:'fv_fol',cat:'Fiverr',name:'Follow seller',min:0.02,pm:0,mins:[]},{id:'fv_rev',cat:'Fiverr',name:'Review a gig',min:0.15,pm:0,mins:[]},
  {id:'gg_map',cat:'Google',name:'Google Maps review',min:0.1,pm:0,mins:[]},{id:'gg_inst',cat:'Google',name:'Play Store install',min:0.05,pm:0,mins:[]},{id:'gg_rev',cat:'Google',name:'Play Store review',min:0.1,pm:0,mins:[]},
  {id:'ws_visit',cat:'Website',name:'Visit website',min:0.01,pm:0.004,mins:[1,2,3]},{id:'ws_reg',cat:'Website',name:'Sign up on website',min:0.05,pm:0,mins:[]},{id:'ws_form',cat:'Website',name:'Fill a form',min:0.04,pm:0,mins:[]},
  {id:'ap_inst',cat:'App',name:'Install and open app',min:0.05,pm:0,mins:[]},{id:'ap_reg',cat:'App',name:'Install and register',min:0.08,pm:0,mins:[]},{id:'ap_use',cat:'App',name:'Use app for some minutes',min:0.02,pm:0.01,mins:[2,5,10]},
  {id:'x_fol',cat:'X (Twitter)',name:'Follow account',min:0.015,pm:0,mins:[]},{id:'x_like',cat:'X (Twitter)',name:'Like / repost',min:0.01,pm:0,mins:[]},
  {id:'wa_ch',cat:'WhatsApp',name:'Join channel',min:0.015,pm:0,mins:[]},{id:'wa_gr',cat:'WhatsApp',name:'Join group',min:0.02,pm:0,mins:[]},
  {id:'li_fol',cat:'LinkedIn',name:'Follow page',min:0.02,pm:0,mins:[]},{id:'li_like',cat:'LinkedIn',name:'Like / comment',min:0.015,pm:0,mins:[]},
  {id:'pn_fol',cat:'Pinterest',name:'Follow account',min:0.01,pm:0,mins:[]},{id:'pn_save',cat:'Pinterest',name:'Save a pin',min:0.01,pm:0,mins:[]}],
 methods:[{id:'bkash',name:'Bkash',col:'#fbcfe8',num:'01XXXXXXXXX',bonus:0,on:true},{id:'nagad',name:'Nagad',col:'#fed7aa',num:'01XXXXXXXXX',bonus:0,on:true},{id:'rocket',name:'Rocket',col:'#e9d5ff',num:'01XXXXXXXXX',bonus:0,on:true},{id:'binance',name:'Binance',col:'#fef08a',num:'Binance Pay ID 000000',bonus:0,on:true},{id:'usdt',name:'USDT',col:'#bbf7d0',num:'USDT (TRC20) wallet address',bonus:0,on:true}],
 workerOpts:[100,200,500,1000,2000],dayOpts:[3,5,10],
 ptsOn:false,adMax:10,adPts:10,adGap:20,pcCreate:1,pcCreateOn:true,pcDone:0.5,pcDoneOn:true,pcDep:1,pcDepOn:false,pcWd:1,pcWdOn:false,ptPer:1,ptNames:{'1':'JS 1'},
 socTg:'',socFb:'',socX:'',socYt:'',stJobs:0,stMembers:0,stDone:0,stPaid:0,activity:'',
 pgPrivacy:'## What we collect\n- Your Gmail, used to verify your account and reset your password.\n- Your phone number and country, chosen when you register.\n- Your activity in the app: tasks, proofs, deposits and withdrawal requests.\n- Basic device and network details, such as your approximate country and device type.\n## How we use it\n- To run your account, pay workers and keep the app safe.\n- To find fake, duplicate and VPN accounts and protect honest users.\n- We never sell your data to anyone.\n## Your control\n- Your Gmail and phone number are never shown to other users.\n- Contact support to ask for your account to be removed.',
 pgFaq:'## How do I earn?\nComplete tasks and upload the required proof. When it is approved, the money is added to your earned balance.\n## How do I get paid?\nOpen Withdraw, choose a method and send a request. Requests are reviewed manually.\n## How do I post tasks?\nAdd funds to your deposit balance, then tap Create Task and follow the steps.\n## What if my proof is rejected?\nYou can appeal once before the appeal time ends. Our team will review it.\n## Is it free to join?\nYes. Creating an account is free. Verify your Gmail and you can start right away.\n## How do I add funds?\nOpen Deposit, choose a method, send the payment and submit the details. We check it and add it to your balance.\n## How does referral work?\nShare your invite link. When your friend joins and completes tasks, you earn a commission.\n## Can I use more than one account?\nNo. One person can have one account. Extra accounts can be banned.\n## How do I know my proof was reviewed?\nYou get a notification when the buyer approves or rejects it.\n## Who do I contact for help?\nUse the Support link at the bottom of the page.\n## I forgot my password\nOn the login page tap Forgot password and enter your Gmail. We send you a link to set a new one.',
 pgRefund:'## Task money\n- Money held for a task that is closed or removed is returned to your deposit balance.\n- Unused slots are refunded after the review and appeal time ends.\n## Deposits\n- Deposits are used to fund tasks and go to your deposit balance. They cannot be withdrawn.\n- A wrong or unused Transaction ID is not credited.\n## Fees\n- Fees that were already charged for a completed task, boost or top job are not refunded.\n## Other requests\n- Contact support for any other refund request.',
 pgContact:'## Need help?\n- Open a ticket from the Tickets page after logging in.\n- Message us on Telegram using the buttons below.\n## Before you write\n- Keep your JS ID ready. It helps us find your account faster.'
};
Object.assign(DEFAULTS,typeMaps(DEFAULTS.types));
const withDefaults=s=>Object.assign({},DEFAULTS,s||{});
const minPrice=(set,shots)=>set['minP'+shots]||0.01;
function genJsId(){const a=new Uint32Array(2);(window.crypto||{getRandomValues:x=>{x[0]=Math.random()*4294967296;x[1]=Math.random()*4294967296}}).getRandomValues(a);return String(1+a[0]%9)+String(a[1]%10000000).padStart(7,'0')}
const defName=id=>'User'+String(id).slice(-4);
const pwErr=(pw,un)=>(String(pw).length<6||!/[a-z]/.test(pw)||!/[A-Z]/.test(pw))?'Password must be at least 6 characters with a capital and a small letter':(String(pw).toLowerCase()===String(un).toLowerCase()?'Password cannot be the same as your username':'');
const linkKey=u=>String(u||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/[?#].*$/,'').replace(/\/+$/,'');
function hash64(s){let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b+c,2246822519)^(b>>>13)}return 'p'+(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')+s.length.toString(16)}
function typeMaps(ts){const a={},b={};(ts||[]).forEach(t=>{a[t.id]=+t.min||0;if(+t.pm>0)b[t.id]=+t.pm});return{tMin:a,tPm:b}}
const typeOf=(set,id)=>(set.types||[]).find(t=>t.id===id);
const typeMin=(set,id,mins)=>{const m=set.tMin||{},p=set.tPm||{};return r4(p[id]>0?p[id]*(mins||0):(m[id]||0))};
const minFor=(set,id,mins,shots)=>Math.max(minPrice(set,shots),typeMin(set,id,mins));
const capOf=(t,s)=>{const r=Math.max(0,+((s&&s.resSlots)??1)),m=+((s&&s.resMin)??20);return(t.workers>=m&&t.workers>r)?t.workers-r:t.workers};
const refundDays=s=>{const a=+((s&&s.appealD)??1),r=+((s&&s.refundD)??2);return r>a?r:a+1};
const taskCost=(set,price,workers,days,boost,top)=>r4(price*workers*(1+set.taskFeePct/100)+(boost?set.boost:0)+(top?set.topJob*days:0));
const ptCost=(s,k)=>(s&&s.ptsOn&&s['pc'+k+'On'])?(+s['pc'+k]||0):0;
const ptTodayOf=(u,S)=>(u&&u.ptDay===dayNo(S,now()))?r4(+u.ptToday||0):0;
const ptAllOf=(u,S)=>r4((u&&u.ptAll&&+u.ptAll[String(S.ptPer||1)])||0);
const ptPerName=(S,p)=>(S.ptNames&&S.ptNames[p])||('JS '+p);
const tsms=v=>v&&v.toMillis?v.toMillis():(+v||0);
for(let n=1;n<=20;n++){DEFAULTS['lvT'+n]=25*n;DEFAULTS['lvD'+n]=n;DEFAULTS['lvA'+n]=Math.round(n*10)/100;DEFAULTS['lvO'+n]=true}DEFAULTS.lvOn=true;
const lvOf=(m,s)=>{let n=0;while(n<20&&(m.done||0)>=(+s['lvT'+(n+1)]||0)&&(m.depTot||0)>=(+s['lvD'+(n+1)]||0))n++;return n};
const lvNext=(m,s)=>{const n=lvOf(m,s)+1;return n>20?null:{n,t:+s['lvT'+n]||0,d:+s['lvD'+n]||0,a:(s.lvOn&&s['lvO'+n])?(+s['lvA'+n]||0):0}};
const level=done=>1+Math.floor((done||0)/10);
const USER_RE=/^[a-z0-9_]{3,20}$/;
const jsFmt=n=>String(n).padStart(4,'0');
let BZ=0,BT=null,BT2=null,BT3=null;function busy(on,msg){const b=document.getElementById('busy');if(on){BZ++;if(BZ===1){BT=setTimeout(()=>{let e=document.getElementById('busy');if(!e){e=document.createElement('div');e.id='busy';document.body.appendChild(e)}e.innerHTML='<div class="bz"><i class="spn"></i><span></span></div>';e.querySelector('span').textContent='Loading…';e.className='on';
 BT2=setTimeout(()=>{const s=e.querySelector('span');if(s&&BZ>0)s.textContent='Slow connection… still trying'},12000);
 BT3=setTimeout(()=>{const z=e.querySelector('.bz');if(z&&BZ>0&&!z.querySelector('button')){z.insertAdjacentHTML('beforeend','<button class="btn sm" style="margin-left:12px">Hide</button>');z.querySelector('button').onclick=()=>{e.className='';toast('If you were paying or submitting, check History before trying again.')}}},25000)},150)}}else{BZ=Math.max(0,BZ-1);if(BZ===0){clearTimeout(BT);clearTimeout(BT2);clearTimeout(BT3);if(b)b.className=''}}}
function netOk(){if(typeof navigator!=='undefined'&&navigator.onLine===false){toast('No internet connection. Please check your network and try again.','err');return false}return true}
(function(){let hideT=0;const GL='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',CL='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M9 5.5A6 6 0 0 1 18 10a4 4 0 0 1 2.4 7.2M6.5 18H17M4.6 15A4 4 0 0 1 6 7.2"/></svg>';
 function show(kind){let b=document.getElementById('netbar');if(!b){b=document.createElement('div');b.id='netbar';document.body.appendChild(b)}b.className=kind;b.innerHTML=(kind==='on'?GL:CL)+'<span>'+(kind==='on'?'Back online':'No internet connection')+'</span>';document.body.classList.add('offbar')}
 function hide(){const b=document.getElementById('netbar');if(b)b.remove();document.body.classList.remove('offbar')}
 // Android Chrome already shows its own offline and back-online bars in a normal tab, so we skip ours there (no double bar)
 function native(){const u=navigator.userAgent||'';const app=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;return !app&&/Android/.test(u)&&/Chrome\//.test(u)&&!/SamsungBrowser|OPR\/|EdgA|Firefox|Vivaldi|UCBrowser/.test(u)}
 function off(){if(native())return;clearTimeout(hideT);show('off')}
 function on(){clearTimeout(hideT);if(!document.getElementById('netbar'))return;show('on');hideT=setTimeout(hide,2500)}
 window.addEventListener('offline',off);window.addEventListener('online',on);
 const init=()=>{if(navigator.onLine===false)off()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();
function toast(t,k){let b=$('#toasts');if(!b){b=document.createElement('div');b.id='toasts';document.body.appendChild(b)}if([...b.children].some(x=>x.textContent===t&&!x.classList.contains('out')))return;const e=document.createElement('div');e.className='toast '+(k||'');e.textContent=t;b.appendChild(e);setTimeout(()=>e.classList.add('out'),2600);setTimeout(()=>e.remove(),3000)}
function modal(html,onok,okText){const m=document.createElement('div');m.className='modal';m.innerHTML='<div class="mbox">'+html+'<div class="mbtn"><button class="btn" data-m="x">Cancel</button><button class="btn pri" data-m="ok">'+(okText||'OK')+'</button></div></div>';document.body.appendChild(m);m.onclick=async e=>{const a=e.target.dataset.m;if(a==='x'||e.target===m)m.remove();if(a==='ok'){const r=await onok(m);if(r!==false)m.remove()}}}
function showImg(src){const m=document.createElement('div');m.className='modal';m.innerHTML='<img src="'+src+'" style="max-width:100%;max-height:85vh;border-radius:12px">';m.onclick=()=>m.remove();document.body.appendChild(m)}
function compressImage(file,cb,max){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const k=Math.min(1,(max||720)/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.6,d=c.toDataURL('image/jpeg',q);while(d.length>260000&&q>.25){q-=.1;d=c.toDataURL('image/jpeg',q)}cb(d)};im.onerror=()=>toast('Could not read image','err');im.src=r.result};r.readAsDataURL(file)}
function pickImage(cb){const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.onchange=()=>{const f=fi.files[0];if(f)compressImage(f,cb)};fi.click()}
const copyText=t=>{try{navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(x){}a.remove()}toast('Copied','ok')};

// ---------- avatars ----------
const AVS=[
 {b:['#7c3aed','#a78bfa'],skin:'#f1c9a5',hair:'#2b1b12',shirt:'#fbbf24',st:'short'},
 {b:['#0ea5e9','#67e8f9'],skin:'#c68642',hair:'#1b1b1b',shirt:'#f43f5e',st:'long'},
 {b:['#f97316','#fdba74'],skin:'#8d5524',hair:'#111827',shirt:'#22c55e',st:'curly'},
 {b:['#10b981','#6ee7b7'],skin:'#e0ac69',hair:'#3b2a1f',shirt:'#6366f1',st:'cap'},
 {b:['#ec4899','#f9a8d4'],skin:'#f1c9a5',hair:'#7c2d12',shirt:'#0ea5e9',st:'bun'},
 {b:['#4f46e5','#818cf8'],skin:'#c68642',hair:'#e5e7eb',shirt:'#10b981',st:'scarf'},
 {b:['#14b8a6','#5eead4'],skin:'#8d5524',hair:'#0f172a',shirt:'#f59e0b',st:'beard'},
 {b:['#ef4444','#fca5a5'],skin:'#e0ac69',hair:'#92400e',shirt:'#1d4ed8',st:'bob'},
 {b:['#84cc16','#d9f99d'],skin:'#f1c9a5',hair:'#f59e0b',shirt:'#7c3aed',st:'spiky'},
 {b:['#3b82f6','#93c5fd'],skin:'#c68642',hair:'#ffffff',shirt:'#0f766e',st:'kufi'}];
const _avc={};
function avSvg(i){const c=AVS[((i%10)+10)%10],h=c.hair,k=c.skin;let back='',front='';
 const fringe='<path d="M20 28C20 15 44 15 44 28C40 22 24 22 20 28Z" fill="'+h+'"/>';
 switch(c.st){
  case 'short':front=fringe;break;
  case 'long':back='<rect x="17" y="18" width="30" height="36" rx="13" fill="'+h+'"/>';front=fringe;break;
  case 'curly':front=[[22,22],[28,16],[36,16],[42,22],[20,29],[44,29]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6.5" fill="'+h+'"/>').join('');break;
  case 'cap':front='<path d="M19 28C19 13 45 13 45 28Z" fill="'+h+'"/><rect x="29" y="26" width="19" height="4" rx="2" fill="'+h+'"/>';break;
  case 'bun':front=fringe+'<circle cx="32" cy="13" r="5.5" fill="'+h+'"/>';break;
  case 'scarf':back='<ellipse cx="32" cy="32" rx="18" ry="21" fill="'+h+'"/>';front='<path d="M19 28C21 15 43 15 45 28C41 22 23 22 19 28Z" fill="'+h+'"/>';break;
  case 'beard':front=fringe+'<path d="M20.5 32C20.5 48 43.5 48 43.5 32C40 39 24 39 20.5 32Z" fill="'+h+'"/>';break;
  case 'bob':back='<rect x="18" y="19" width="28" height="25" rx="11" fill="'+h+'"/>';front=fringe;break;
  case 'spiky':front='<path d="M20 28L22 13L27 21L32 11L37 21L42 13L44 28C40 22 24 22 20 28Z" fill="'+h+'"/>';break;
  case 'kufi':front='<path d="M20 24C20 11 44 11 44 24Z" fill="'+h+'"/><path d="M22 20h20" stroke="'+c.b[0]+'" stroke-width="1.6"/>';break}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c.b[0]+'"/><stop offset="1" stop-color="'+c.b[1]+'"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/>'+back+'<path d="M8 66C8 51 20 46 32 46C44 46 56 51 56 66Z" fill="'+c.shirt+'"/><rect x="28" y="38" width="8" height="10" rx="3" fill="'+k+'"/><ellipse cx="32" cy="30" rx="12" ry="13" fill="'+k+'"/>'+front+'<circle cx="27.5" cy="31" r="1.7" fill="#1f2937"/><circle cx="36.5" cy="31" r="1.7" fill="#1f2937"/><path d="M28 37Q32 40.5 36 37" stroke="#1f2937" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>'}
const avUri=i=>_avc[i]||(_avc[i]='data:image/svg+xml;utf8,'+encodeURIComponent(avSvg(i)).replace(/'/g,'%27'));
const avIdx=u=>(u&&u.av!=null&&u.av>=0)?(u.av%10):(((u&&u.jsNum)||0)%10);
const rateOf=L=>{let a=0,r=0;(L||[]).forEach(s=>{if(s.status==='approved')a++;else if(s.status==='rejected')r++});return{a,r,n:a+r,pct:a+r?Math.round(a/(a+r)*100):null}};
const avatar=(u,cls,st)=>'<div class="av '+(cls||'')+'" style="background-image:url(\''+((u&&u.pic)?u.pic:avUri(avIdx(u)))+'\');'+(st||'')+'"></div>';
function avatarFromFile(f){return new Promise((res,rej)=>{const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{const S=112,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);let q=.7,d=c.toDataURL('image/jpeg',q);while(d.length>14000&&q>.25){q-=.12;d=c.toDataURL('image/jpeg',q)}URL.revokeObjectURL(url);res(d)}catch(e){rej(e)}};im.onerror=()=>rej(new Error('bad image'));im.src=url})}

// ---- ads: test provider. In the Android app a native AdMob plugin replaces JSAds.ready / JSAds.show ----
window.JSAds=window.JSAds||{test:true,ready:function(){return true},show:function(){return new Promise(function(res){
 var el=document.createElement('div');el.className='adov';el.innerHTML='<div class="adbox"><div class="adtag">TEST AD</div><h3>This is a test ad</h3><p>Real ads will appear here later.</p><div class="adct">Reward in <b id="adn">5</b>s</div><button class="btn pri blk" id="adok" disabled>Get points</button><button class="btn ghost blk" id="adx" style="margin-top:8px">Close</button></div>';
 document.body.appendChild(el);var n=5,done=false,t=setInterval(function(){n--;var b=el.querySelector('#adn');if(b)b.textContent=Math.max(0,n);if(n<=0){clearInterval(t);var ok=el.querySelector('#adok');if(ok)ok.disabled=false;var ct=el.querySelector('.adct');if(ct)ct.textContent='Done. You can collect your points.'}},1000);
 function end(v){if(done)return;done=true;clearInterval(t);el.remove();res(v)}
 el.querySelector('#adok').onclick=function(){end({ok:true})};el.querySelector('#adx').onclick=function(){end({ok:false,reason:n>0?'early':'closed'})}})}};

function bnPk(s){return [1,2,3].map(i=>({d:+s['bnD'+i]||0,p:+s['bnP'+i]||0})).filter(x=>x.d>0&&x.p>0)}

/* Countries and location zones */
const COUNTRIES=('AF Afghanistan|AL Albania|DZ Algeria|AD Andorra|AO Angola|AG Antigua and Barbuda|AR Argentina|AM Armenia|AU Australia|AT Austria|AZ Azerbaijan|BS Bahamas|BH Bahrain|BD Bangladesh|BB Barbados|BY Belarus|BE Belgium|BZ Belize|BJ Benin|BT Bhutan|BO Bolivia|BA Bosnia and Herzegovina|BW Botswana|BR Brazil|BN Brunei|BG Bulgaria|BF Burkina Faso|BI Burundi|CV Cabo Verde|KH Cambodia|CM Cameroon|CA Canada|CF Central African Republic|TD Chad|CL Chile|CN China|CO Colombia|KM Comoros|CG Congo|CD DR Congo|CR Costa Rica|CI Ivory Coast|HR Croatia|CU Cuba|CY Cyprus|CZ Czechia|DK Denmark|DJ Djibouti|DM Dominica|DO Dominican Republic|EC Ecuador|EG Egypt|SV El Salvador|GQ Equatorial Guinea|ER Eritrea|EE Estonia|SZ Eswatini|ET Ethiopia|FJ Fiji|FI Finland|FR France|GA Gabon|GM Gambia|GE Georgia|DE Germany|GH Ghana|GR Greece|GD Grenada|GT Guatemala|GN Guinea|GW Guinea-Bissau|GY Guyana|HT Haiti|HN Honduras|HK Hong Kong|HU Hungary|IS Iceland|IN India|ID Indonesia|IR Iran|IQ Iraq|IE Ireland|IL Israel|IT Italy|JM Jamaica|JP Japan|JO Jordan|KZ Kazakhstan|KE Kenya|KI Kiribati|XK Kosovo|KW Kuwait|KG Kyrgyzstan|LA Laos|LV Latvia|LB Lebanon|LS Lesotho|LR Liberia|LY Libya|LI Liechtenstein|LT Lithuania|LU Luxembourg|MO Macao|MG Madagascar|MW Malawi|MY Malaysia|MV Maldives|ML Mali|MT Malta|MH Marshall Islands|MR Mauritania|MU Mauritius|MX Mexico|FM Micronesia|MD Moldova|MC Monaco|MN Mongolia|ME Montenegro|MA Morocco|MZ Mozambique|MM Myanmar|NA Namibia|NR Nauru|NP Nepal|NL Netherlands|NZ New Zealand|NI Nicaragua|NE Niger|NG Nigeria|KP North Korea|MK North Macedonia|NO Norway|OM Oman|PK Pakistan|PW Palau|PS Palestine|PA Panama|PG Papua New Guinea|PY Paraguay|PE Peru|PH Philippines|PL Poland|PT Portugal|PR Puerto Rico|QA Qatar|RO Romania|RU Russia|RW Rwanda|KN Saint Kitts and Nevis|LC Saint Lucia|VC Saint Vincent|WS Samoa|SM San Marino|ST Sao Tome and Principe|SA Saudi Arabia|SN Senegal|RS Serbia|SC Seychelles|SL Sierra Leone|SG Singapore|SK Slovakia|SI Slovenia|SB Solomon Islands|SO Somalia|ZA South Africa|KR South Korea|SS South Sudan|ES Spain|LK Sri Lanka|SD Sudan|SR Suriname|SE Sweden|CH Switzerland|SY Syria|TW Taiwan|TJ Tajikistan|TZ Tanzania|TH Thailand|TL Timor-Leste|TG Togo|TO Tonga|TT Trinidad and Tobago|TN Tunisia|TR Turkey|TM Turkmenistan|TV Tuvalu|UG Uganda|UA Ukraine|AE United Arab Emirates|GB United Kingdom|US United States|UY Uruguay|UZ Uzbekistan|VU Vanuatu|VA Vatican City|VE Venezuela|VN Vietnam|YE Yemen|ZM Zambia|ZW Zimbabwe').split('|').map(x=>({c:x.slice(0,2),n:x.slice(3)}));
const CO_NAME={};COUNTRIES.forEach(x=>{CO_NAME[x.c]=x.n});
const coName=c=>CO_NAME[c]||c||'';
const ZN_DEF=[
 {id:'asia',n:'Asia',c:'AF,AM,AZ,BH,BD,BT,BN,KH,CN,GE,HK,IN,ID,IR,IQ,IL,JP,JO,KZ,KW,KG,LA,LB,MO,MY,MV,MN,MM,NP,KP,OM,PK,PS,PH,QA,SA,SG,KR,LK,SY,TW,TJ,TH,TL,TR,TM,AE,UZ,VN,YE'},
 {id:'west',n:'USA & Western',c:'US,CA,GB,AU,NZ,IE'},
 {id:'africa',n:'Africa',c:'DZ,AO,BJ,BW,BF,BI,CV,CM,CF,TD,KM,CG,CD,CI,DJ,EG,GQ,ER,SZ,ET,GA,GM,GH,GN,GW,KE,LS,LR,LY,MG,MW,ML,MR,MU,MA,MZ,NA,NE,NG,RW,ST,SN,SC,SL,SO,ZA,SS,SD,TZ,TG,TN,UG,ZM,ZW'},
 {id:'euw',n:'Europe West',c:'GB,IE,FR,DE,NL,BE,LU,CH,AT,ES,PT,IT,DK,SE,NO,FI,IS,MT,AD,MC,LI,SM,VA'},
 {id:'eue',n:'Europe East',c:'PL,CZ,SK,HU,RO,BG,UA,BY,MD,RU,RS,HR,SI,BA,ME,MK,AL,XK,LT,LV,EE,GR,CY'},
 {id:'muslim',n:'Muslim Countries',c:'AF,DZ,AZ,BH,BD,BN,TD,KM,DJ,EG,GM,GN,ID,IR,IQ,JO,KZ,KW,KG,LB,LY,MY,MV,ML,MR,MA,NE,OM,PK,PS,QA,SA,SN,SL,SO,SD,SY,TJ,TN,TR,TM,AE,UZ,YE'},
 {id:'latam',n:'Latin America',c:'MX,GT,BZ,HN,SV,NI,CR,PA,CU,DO,HT,JM,CO,VE,EC,PE,BO,BR,PY,UY,AR,CL,GY,SR,PR'}];
const zoneList=S=>S&&Array.isArray(S.zones)&&S.zones.length?S.zones:ZN_DEF;
const zoneOf=(S,id)=>zoneList(S).find(z=>z.id===id)||null;
const zoneCodes=(S,id)=>{const z=zoneOf(S,id);return z?String(z.c).split(',').filter(Boolean):COUNTRIES.map(x=>x.c)};
/* Can a member from country co see task t? No country or International = everyone */
const coOk=(t,co,S)=>{if(!co)return true;if(t.hc&&t.hc.indexOf(co)>=0)return false;if(!t.zn||t.zn==='intl')return true;const z=zoneOf(S,t.zn);return !z||String(z.c).split(',').indexOf(co)>=0};

const DIAL_S='AF93 AL355 DZ213 AD376 AO244 AG1268 AR54 AM374 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 CV238 KH855 CM237 CA1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1473 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 RO40 RU7 RW250 KN1869 LC1758 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1868 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 YE967 ZM260 ZW263'.split(' ');const DIAL={};DIAL_S.forEach(x=>{DIAL[x.slice(0,2)]='+'+x.slice(2)});
const dial=c=>DIAL[c]||'';
const flag=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'';
