const $=s=>document.querySelector(s);
function h(t,p={},...k){const e=document.createElement(t);for(const a in p){if(a.startsWith('on'))e[a]=p[a];else if(a==='class')e.className=p[a];else e.setAttribute(a,p[a])}for(const c of k.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
let sound=false,db,assets,me,names={},unames={},pics={},bgs={},follows={},posts=[],tab='feed',feedMode='fy',viewing=null,chatWith=null,unsub=null,feedKey='';
const nm=i=>names[i]||'someone',un=i=>unames[i]||nm(i).toLowerCase().replace(/\W/g,''),av=i=>pics[i]?h('img',{class:'av',src:pics[i],alt:''}):h('div',{class:'av'},nm(i)[0].toUpperCase());
const fing=i=>(follows[i]||[]).filter(x=>x in names),fers=i=>Object.keys(follows).filter(k=>k in names&&fing(k).includes(i));
const friend=i=>fing(me).includes(i)&&fing(i).includes(me);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const tabs=[['feed','⌂','Home'],['people','◎','Friends'],['+'],['inbox','✉','Inbox'],['me','●','Profile']];
function nav(){$('#nav').replaceChildren(...tabs.map(([k,ic,l])=>k=='+'?h('button',{class:'plus',onclick:compose,'aria-label':'Post'},'+'):h('button',{class:tab==k?'on':'',onclick:()=>go(k)},h('i',{},ic),l)))}
function go(k,arg){tab=k;viewing=k=='me'?(arg||me):null;chatWith=k=='chat'?arg:null;if(unsub){unsub();unsub=null}feedKey='';nav();render()}
function render(){({feed:feedV,people:peopleV,inbox:inboxV,me:profV,chat:chatV})[tab]($('#main'))}
function vid(src){const v=h('video',{src,loop:'',muted:'',playsinline:''});v.muted=true;return v}
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;e.isIntersecting?(v.muted=!sound,v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})):v.pause()}),{threshold:.6});
function feedV(m){const list=feedMode=='fy'?posts:posts.filter(p=>fing(me).includes(p.by)),key=feedMode+list.map(p=>p.id).join();
 if(key===feedKey){list.forEach(upd);return}feedKey=key;const f=h('div',{id:'feed'});
 if(!list.length)f.append(h('div',{class:'empty'},feedMode=='fy'?'No loops yet. Tap + to post the first one.':'Follow people to fill this tab.'));
 list.forEach(p=>{const v=vid(p.v);io.observe(v);const c=h('section',{class:'post',id:'p'+p.id},v,
  h('div',{class:'cap'},h('b',{onclick:()=>go('me',p.by)},'@'+un(p.by)),h('div',{},p.cap||'')),
  h('div',{class:'acts'},h('div',{onclick:()=>go('me',p.by),style:'cursor:pointer'},av(p.by)),
   h('button',{'data-k':'lk',onclick:()=>toggle(p.id,'lk'),'aria-label':'Like'},'♥',h('small')),
   h('button',{onclick:()=>comments(p.id),'aria-label':'Comments'},'💬',h('small',{'data-c':''})),
   h('button',{'data-k':'rp',onclick:()=>toggle(p.id,'rp'),'aria-label':'Repost'},'⟳',h('small'))));
  v.ondblclick=e=>{const r=c.getBoundingClientRect();c.append(Object.assign(h('div',{class:'pop',style:`left:${e.clientX-r.left}px;top:${e.clientY-r.top}px`},'♥'),{onanimationend(){this.remove()}}));if(!(p.lk||[]).includes(me))toggle(p.id,'lk')};
  f.append(c);upd(p)});
 m.replaceChildren(f,h('button',{class:'icon snd','aria-label':'Sound',onclick:e=>{sound=!sound;e.currentTarget.textContent=sound?'🔊':'🔇';document.querySelectorAll('#feed video').forEach(v=>{v.muted=!sound;if(!v.paused)v.play().catch(()=>{})})}},sound?'🔊':'🔇'),h('div',{class:'top'},h('button',{class:feedMode=='fl'?'on':'',onclick:()=>{feedMode='fl';render()}},'Following'),h('button',{class:feedMode=='fy'?'on':'',onclick:()=>{feedMode='fy';render()}},'For You')))}
function upd(p){const c=$('#p'+p.id);if(!c)return;for(const k of['lk','rp']){const b=c.querySelector(`[data-k=${k}]`),a=p[k]||[];b.classList.toggle('on',a.includes(me));b.querySelector('small').textContent=a.length}c.querySelector('[data-c]').textContent=p.nc||0}
async function toggle(id,k){const p=posts.find(x=>x.id==id),a=p[k]||[];await db.collection('posts').doc(id).update({[k]:a.includes(me)?a.filter(x=>x!=me):[...a,me]})}
function compose(){if(!assets){$('#main').append(h('div',{class:'sheet'},h('p',{},'Posting videos isn’t available for your account on this page.')));return}
 let stream=null,face='user',rec=null,chunks=[];
 const pv=h('video',{autoplay:'',muted:'',playsinline:'',class:'cam'});pv.muted=true;
 const st=h('p',{class:'camtip'},'Tap to record'),file=h('input',{type:'file',accept:'video/*',hidden:''});
 const stop=()=>{stream&&stream.getTracks().forEach(t=>t.stop());stream=null},close=()=>{if(rec){rec.onstop=null;rec.stop();rec=null}stop();s.remove()};
 async function open(){stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:true});pv.srcObject=stream;pv.classList.toggle('mirror',face=='user')}catch(e){st.textContent='Camera isn’t available here. Upload a video instead.'}}
 const recBtn=h('button',{class:'rec','aria-label':'Record',onclick:()=>{if(rec){rec.stop();return}if(!stream)return;chunks=[];const mt=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));rec=new MediaRecorder(stream,{...(mt?{mimeType:mt}:{}),videoBitsPerSecond:2500000,audioBitsPerSecond:96000});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{rec=null;recBtn.classList.remove('on');review(new Blob(chunks,{type:(chunks[0]?.type||'video/webm').split(';')[0]}))};rec.start(1000);recBtn.classList.add('on');st.textContent='Recording… tap to stop';setTimeout(()=>rec&&rec.stop(),60000)}});
 file.onchange=()=>{const f=file.files[0];if(!f)return;review(new Blob([f],{type:/^video\/(mp4|webm)$/.test(f.type)?f.type:'video/mp4'}))};
 const s=h('div',{class:'full cam-wrap'},pv,
  h('div',{class:'camtop'},h('button',{class:'icon',onclick:close,'aria-label':'Back'},'‹'),h('button',{class:'icon',onclick:()=>{face=face=='user'?'environment':'user';open()},'aria-label':'Flip camera'},'⟲')),
  h('div',{class:'cambar'},h('button',{class:'icon',onclick:()=>file.click(),'aria-label':'Upload from device'},'▣'),recBtn,h('span',{style:'width:46px'})),st,file);
 function review(b){stop();const v=vid(URL.createObjectURL(b));v.className='cam';v.play().catch(()=>{});let song=null;const au=new Audio();au.loop=true;const keep=h('input',{type:'checkbox',checked:''}),mi=h('input',{type:'file',accept:'audio/*',hidden:''}),ml=h('span',{style:'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},'No music'),mb=h('button',{type:'button',class:'ghost',onclick:()=>song?setSong(null):mi.click()},'♪ Add music');
  const setSong=f=>{song=f;au.pause();if(f){au.src=URL.createObjectURL(f);v.muted=!keep.checked;v.currentTime=0;au.currentTime=0;au.play().catch(()=>{});v.play().catch(()=>{})}else v.muted=false;ml.textContent=f?'♪ '+f.name:'No music';mb.textContent=f?'Remove':'♪ Add music'};
  mi.onchange=()=>mi.files[0]&&setSong(mi.files[0]);keep.onchange=()=>{v.muted=!!song&&!keep.checked};
  const cap=h('input',{placeholder:'Describe your loop',maxlength:'300'}),msg=h('p',{style:'margin:0;text-align:center;text-shadow:0 1px 4px #000'});
  s.replaceChildren(v,h('div',{class:'camtop'},h('button',{class:'icon',onclick:()=>{au.pause();s.remove();compose()},'aria-label':'Retake'},'‹')),
   h('div',{class:'cambar col'},h('div',{class:'mus'},ml,mb),h('label',{class:'mus'},keep,'Keep original sound'),mi,cap,h('button',{class:'btn',onclick:async e=>{const t=e.target;t.disabled=true;msg.textContent='Posting…';
    try{au.pause();let up=b;if(song){msg.textContent='Adding music… 0%';up=await mix(b,song,keep.checked,f=>msg.textContent='Adding music… '+Math.round(f*100)+'%');msg.textContent='Posting…'}
     if(up.size>32e6)throw{message:'That video is over 32 MB. Pick or record a shorter one.'};const r=await assets.upload(up);await db.collection('posts').doc(uid()).set({by:me,v:r.url,a:r.id,cap:cap.value,t:Date.now(),lk:[],rp:[],nc:0});s.remove();go('feed')}catch(x){msg.textContent=x?.message?.includes('32 MB')?x.message:'Upload failed ('+(x?.code||x?.message||'unknown error')+'). Try again.';t.disabled=false}}},'Post'),msg))}
 $('#app').append(s);open()}
async function mix(vb,ab,keep,onp){const v=document.createElement('video');v.src=URL.createObjectURL(vb);v.playsInline=true;await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=()=>j({message:'could not read video'})});
 const a=new Audio(URL.createObjectURL(ab));a.loop=true;const W=v.videoWidth||720,H=v.videoHeight||1280,sc=Math.min(1,1280/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const g=c.getContext('2d');
 const ac=new AudioContext(),dst=ac.createMediaStreamDestination();ac.createMediaElementSource(a).connect(dst);if(keep)ac.createMediaElementSource(v).connect(dst);else v.muted=true;
 const ms=new MediaStream([...c.captureStream(30).getVideoTracks(),...dst.stream.getAudioTracks()]),mt=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));
 const rec=new MediaRecorder(ms,{...(mt?{mimeType:mt}:{}),videoBitsPerSecond:2500000}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);const done=new Promise(r=>rec.onstop=r);
 let raf;const draw=()=>{g.drawImage(v,0,0,c.width,c.height);if(isFinite(v.duration))onp(v.currentTime/v.duration);raf=requestAnimationFrame(draw)};
 await ac.resume();rec.start(1000);await Promise.all([v.play(),a.play()]);draw();await new Promise(r=>v.onended=r);
 cancelAnimationFrame(raf);a.pause();rec.stop();await done;ac.close();return new Blob(ch,{type:(ch[0]?.type||'video/webm').split(';')[0]})}
function viewPost(id){const p=posts.find(x=>x.id==id);if(!p)return;const v=vid(p.v);v.className='cam';v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
 const bar=h('div',{class:'cambar col'}),close=()=>{v.pause();s.remove()},rf=h('input',{type:'file',accept:'video/*',hidden:''});
 v.onclick=()=>v.paused?v.play():v.pause();
 const s=h('div',{class:'full cam-wrap'},v,h('div',{class:'camtop'},h('button',{class:'icon',onclick:close,'aria-label':'Back'},'‹'),
  p.by==me?h('button',{class:'icon',onclick:()=>menu(),'aria-label':'Options'},'⋯'):null),bar,rf);
 const info=()=>bar.replaceChildren(h('div',{style:'text-shadow:0 1px 4px #000'},h('b',{},'@'+un(p.by)),h('div',{},p.cap||''),h('small',{},'♥ '+(p.lk||[]).length+'   💬 '+(p.nc||0)+'   ⟳ '+(p.rp||[]).length)),
   p.by!=me&&(p.rp||[]).includes(me)?h('button',{class:'ghost',onclick:async()=>{await toggle(p.id,'rp');close()}},'Remove repost'):null);
 const menu=()=>bar.replaceChildren(h('button',{class:'btn',onclick:edit},'Edit caption'),h('button',{class:'ghost',onclick:()=>rf.click()},'Replace video'),
   h('button',{class:'ghost',style:'color:#FF6B6F;border-color:#FF6B6F',onclick:askDel},'Delete video'),h('button',{class:'ghost',onclick:info},'Cancel'));
 const edit=()=>{const c=h('input',{value:p.cap||'',maxlength:'300'});bar.replaceChildren(c,h('button',{class:'btn',onclick:async()=>{await db.collection('posts').doc(p.id).update({cap:c.value});p.cap=c.value;info()}},'Save'),h('button',{class:'ghost',onclick:info},'Cancel'))};
 rf.onchange=async()=>{const f=rf.files[0];if(!f)return;const note=h('p',{style:'margin:0;text-align:center'},'Uploading…');bar.replaceChildren(note);
  try{if(f.size>32e6)throw{message:'That video is over 32 MB.'};const r=await assets.upload(new Blob([f],{type:/^video\/(mp4|webm)$/.test(f.type)?f.type:'video/mp4'}));const old=p.a;
   await db.collection('posts').doc(p.id).update({v:r.url,a:r.id});if(old)assets.delete(old).catch(()=>{});p.v=r.url;p.a=r.id;v.src=r.url;v.play().catch(()=>{});info()}
  catch(x){note.textContent='Replace failed ('+(x?.message||x?.code||'unknown error')+').';setTimeout(info,2500)}};
 const askDel=()=>bar.replaceChildren(h('p',{style:'margin:0;text-align:center;text-shadow:0 1px 4px #000'},'Delete this video for good?'),
   h('button',{class:'btn',style:'background:#E5484D;box-shadow:none',onclick:async e=>{e.target.disabled=true;e.target.textContent='Deleting…';await delPost(p);close()}},'Delete forever'),h('button',{class:'ghost',onclick:info},'Keep it'));
 info();$('#app').append(s)}
async function delPost(p){const cc=db.collection('posts/'+p.id+'/c'),cs=await cc.get();for(const d of cs.docs)await cc.doc(d.id).delete().catch(()=>{});if(p.a&&assets)await assets.delete(p.a).catch(()=>{});await db.collection('posts').doc(p.id).delete()}
function comments(pid){const list=h('div'),inp=h('input',{placeholder:'Add a comment',maxlength:'500'});
 const s=h('div',{class:'sheet'},h('h3',{},'Comments'),list,h('form',{onsubmit:async e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;inp.value='';
  await db.collection('posts/'+pid+'/c').doc(uid()).set({by:me,x:t,t:Date.now()});const p=posts.find(x=>x.id==pid);db.collection('posts').doc(pid).update({nc:(p?.nc||0)+1})}},inp),
  h('button',{class:'ghost',style:'margin-top:10px',onclick:()=>{u();s.remove()}},'Close'));
 const u=db.collection('posts/'+pid+'/c').orderBy('t').limit(200).onSnapshot(q=>{const d=q.docs.map(x=>x.data());
  list.replaceChildren(...(d.length?d.map(c=>h('div',{class:'row'},av(c.by),h('span',{},h('b',{},nm(c.by)),h('br'),c.x))):[h('p',{class:'empty'},'Be the first to comment.')]))});
 $('#main').append(s)}
function fbtn(i){if(i==me)return null;const on=fing(me).includes(i);
 return h('button',{class:on?'ghost':'btn',onclick:async()=>{const a=fing(me);await db.collection('follows').doc(me).set({ids:on?a.filter(x=>x!=i):[...a,i]})}},on?(friend(i)?'Friends':'Following'):(fing(i).includes(me)?'Follow back':'Follow'))}
function personRow(i){return h('div',{class:'row'},av(i),h('span',{onclick:()=>go('me',i),style:'cursor:pointer'},h('b',{},nm(i)),' ',friend(i)?h('span',{class:'badge'},'Friends'):null),fbtn(i))}
function peopleV(m){const res=h('div'),q=h('input',{placeholder:'Search people on Loop'});
 const run=()=>{const s=q.value.toLowerCase(),r=Object.keys(names).filter(i=>i!=me&&nm(i).toLowerCase().includes(s));res.replaceChildren(...(r.length?r.map(personRow):[h('p',{class:'empty'},'No one found.')]))};
 q.oninput=run;m.replaceChildren(h('div',{class:'scroll'},h('h2',{},'Friends'),q,res));run()}
function inboxV(m){const ids=[...new Set([...fing(me),...fers(me)])];
 m.replaceChildren(h('div',{class:'scroll'},h('h2',{},'Inbox'),...(ids.length?ids.map(i=>h('div',{class:'row',style:'cursor:pointer',onclick:()=>go('chat',i)},av(i),h('span',{},h('b',{},nm(i))),friend(i)?h('span',{class:'badge'},'Friends'):null)):[h('p',{class:'empty'},'Follow someone to start a chat.')])))}
function chatV(m){const cid=[me,chatWith].sort().join('_'),box=h('div',{class:'msgs'}),inp=h('input',{placeholder:'Message '+nm(chatWith),maxlength:'1000'});
 const wrap=h('div',{class:'scroll'},h('button',{class:'ghost',onclick:()=>go('inbox')},'‹ Inbox'),h('h2',{},nm(chatWith)),box,
  h('form',{onsubmit:async e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;inp.value='';await db.collection('chats/'+cid+'/m').doc(uid()).set({by:me,x:t,t:Date.now()})}},inp));
 m.replaceChildren(wrap);unsub=db.collection('chats/'+cid+'/m').orderBy('t').limit(300).onSnapshot(q=>{box.replaceChildren(...q.docs.map(d=>{const x=d.data();return h('div',{class:'m'+(x.by==me?' mine':'')},x.x)}));wrap.scrollTop=wrap.scrollHeight})}
function profV(m){const i=viewing,mine=posts.filter(p=>p.by==i||(p.rp||[]).includes(i)),fr=fing(i).filter(x=>fing(x).includes(i)).length,likes=posts.filter(p=>p.by==i).reduce((n,p)=>n+(p.lk||[]).length,0);
 m.replaceChildren(h('div',{class:'scroll center'},i==me?h('button',{class:'ghost gear',onclick:settings,'aria-label':'Settings'},'⚙'):h('button',{class:'ghost gear',style:'left:14px;right:auto',onclick:()=>go('feed')},'‹ Back'),h('div',{class:'banner',style:bgs[i]?`background-image:url("${bgs[i]}")`:''}),(a=>(a.style.cssText='width:104px;height:104px;font-size:40px;margin:-52px auto 8px;border:4px solid var(--bg);position:relative',a))(av(i)),h('h2',{style:'margin:0'},nm(i)),h('div',{style:'color:var(--mute)'},'@'+un(i)),
  h('div',{class:'stats'},...[[fing(i).length,'Following'],[fers(i).length,'Followers'],[fr,'Friends'],[likes,'Likes']].map(([n,l])=>h('div',{},h('b',{},n),l))),
  fbtn(i),i!=me?h('button',{class:'ghost',style:'margin-left:8px',onclick:()=>go('chat',i)},'Message'):null,
  h('div',{class:'grid'},...mine.map(p=>{const v=vid(p.v);v.style.cursor='pointer';v.onclick=()=>viewPost(p.id);return v})),mine.length?null:h('p',{class:'empty'},'No loops yet.')))}
async function hash(pw,salt){const E=new TextEncoder(),k=await crypto.subtle.importKey('raw',E.encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:E.encode(salt),iterations:150000,hash:'SHA-256'},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function auth(msg,mode='new'){const isNew=mode=='new',u=h('input',{placeholder:'username',maxlength:'20',autocapitalize:'none',autocomplete:'username'}),n=h('input',{placeholder:'Display name',maxlength:'30'}),pw=h('input',{type:'password',placeholder:'Password',autocomplete:isNew?'new-password':'current-password'}),st=h('p',{class:'empty',style:'padding:0'},msg||'');
 $('#nav').hidden=true;
 $('#main').replaceChildren(h('form',{id:'gate',onsubmit:async e=>{e.preventDefault();const v=u.value.trim().toLowerCase(),p=pw.value,d=n.value.trim();
  if(!/^[a-z0-9_]{3,20}$/.test(v)){st.textContent='Usernames use 3–20 letters, numbers or _.';return}
  if(p.length<6){st.textContent='Passwords need at least 6 characters.';return}
  if(isNew&&d.length<2){st.textContent='Display name needs at least 2 characters.';return}
  st.textContent=isNew?'Creating your account…':'Signing in…';
  try{const ref=db.collection('accounts').doc(v),snap=await ref.get();
   if(isNew){if(snap.exists){st.textContent='That username is taken.';return}const salt=crypto.randomUUID();await ref.set({dn:d,salt,h:await hash(p,salt),t:Date.now()});names[v]=d;unames[v]=v}
   else if(!snap.exists||snap.data().h!==await hash(p,snap.data().salt)){st.textContent='Wrong username or password.';return}
   me=v;try{localStorage.setItem('loop:me',v)}catch(x){}start()}catch(x){st.textContent='Something went wrong. Try again.'}}},
  h('div',{class:'logo'},'loop'),
  h('div',{class:'seg'},h('button',{type:'button',class:isNew?'on':'',onclick:()=>auth('','new')},'Create account'),h('button',{type:'button',class:isNew?'':'on',onclick:()=>auth('','in')},'Sign in')),
  u,isNew?n:null,pw,isNew?h('p',{style:'margin:0;color:var(--mute);font-size:13px'},'Your username can’t be changed later.'):null,h('button',{class:'btn'},isNew?'Create account':'Sign in'),st))}
function signOut(msg){try{localStorage.removeItem('loop:me')}catch(e){}me=null;started=false;if(unsub){unsub();unsub=null}tab='feed';feedKey='';auth(msg||'','in')}
function pick(k){const inp=h('input',{type:'file',accept:'image/*',hidden:''}),b=h('button',{type:'button',class:'ghost',style:'display:block;margin:6px 0 14px',onclick:()=>inp.click()},k=='pf'?'Change photo':'Change background');
 inp.onchange=async()=>{const f=inp.files[0];if(!f)return;if(!assets){b.textContent='Uploads aren’t available for your account';return}b.textContent='Uploading…';
  try{const r=await assets.upload(f);await db.collection('accounts').doc(me).update({[k]:r.url,[k+'a']:r.id});b.textContent='Saved ✓'}catch(e){b.textContent='Upload failed. Try a smaller image.'}};return h('div',{},b,inp)}
function settings(){const dn=h('input',{value:nm(me),maxlength:'30'}),st=h('p',{class:'empty',style:'padding:8px 0'}),del=h('div');
 const s=h('div',{class:'full scroll'},h('div',{class:'fullhead'},h('button',{class:'ghost',onclick:()=>s.remove(),'aria-label':'Back'},'‹ Back'),h('h2',{style:'margin:0'},'Settings')),h('label',{},'Username'),h('input',{value:'@'+un(me),disabled:''}),
  h('p',{style:'color:var(--mute);font-size:13px;margin:4px 0 14px'},'Usernames can’t be changed.'),h('label',{},'Profile picture'),pick('pf'),h('label',{},'Profile background'),pick('bg'),h('label',{},'Display name'),dn,h('p'),
  h('button',{class:'btn',onclick:async()=>{const v=dn.value.trim();if(v.length<2){st.textContent='Use at least 2 characters.';return}await db.collection('accounts').doc(me).update({dn:v});st.textContent='Display name saved.'}},'Save'),
  h('button',{class:'ghost',style:'margin-left:8px',onclick:()=>s.remove()},'Close'),h('button',{class:'ghost',style:'margin-left:8px',onclick:()=>{s.remove();signOut()}},'Sign out'),st,h('hr',{style:'border:0;border-top:1px solid var(--line);margin:18px 0'}),del);
 const ask=()=>del.replaceChildren(h('button',{class:'ghost',style:'color:#E5484D;border-color:#E5484D',onclick:sure},'Delete account'));
 const sure=()=>del.replaceChildren(h('p',{},'This permanently deletes your profile, loops, comments, likes, messages and follows from Loop’s servers. It can’t be undone.'),
  h('button',{class:'btn',style:'background:#E5484D;box-shadow:none',onclick:async e=>{const b=e.target;b.disabled=true;b.textContent='Deleting…';try{await wipe();s.remove()}catch(x){st.textContent='Delete stopped partway. Tap again to finish.';b.disabled=false;b.textContent='Delete forever'}}},'Delete forever'),
  h('button',{class:'ghost',style:'margin-left:8px',onclick:ask},'Keep my account'));
 ask();$('#app').append(s)}
async function wipe(){const P=db.collection('posts');
 for(const p of posts){const cc=db.collection('posts/'+p.id+'/c'),cs=await cc.where('by','==',me).get();for(const d of cs.docs)await cc.doc(d.id).delete();
  if(p.by==me){if(p.a&&assets)await assets.delete(p.a).catch(()=>{});await P.doc(p.id).delete()}
  else if((p.lk||[]).includes(me)||(p.rp||[]).includes(me))await P.doc(p.id).update({lk:(p.lk||[]).filter(x=>x!=me),rp:(p.rp||[]).filter(x=>x!=me)})}
 for(const i of new Set([...Object.keys(names),...Object.keys(follows)])){if(i==me)continue;const c=db.collection('chats/'+[me,i].sort().join('_')+'/m'),q=await c.where('by','==',me).get();for(const d of q.docs)await c.doc(d.id).delete()}
 await db.collection('follows').doc(me).delete().catch(()=>{});const ac=(await db.collection('accounts').doc(me).get()).data()||{};for(const a of[ac.pfa,ac.bga])if(a&&assets)await assets.delete(a).catch(()=>{});
 await db.collection('accounts').doc(me).delete();
 signOut('Your account was deleted.')}
let started=false;function start(){if(started)return;started=true;$('#nav').hidden=false;nav();render()}
(async()=>{const t=setTimeout(()=>{if(!db)$('#gate').replaceChildren(h('div',{class:'logo'},'loop'),h('p',{class:'empty'},'Open Loop while signed in to claude.ai to join.'))},10000);
 let user;try{[db,user,assets]=await Promise.all(['db','user','assets'].map(n=>claude.use(n)))}catch(e){}
 if(!db||!user)return;try{me=localStorage.getItem('loop:me')}catch(e){}clearTimeout(t);
 db.collection('accounts').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;names={};unames={};pics={};bgs={};s.docs.forEach(d=>{const x=d.data(),ok=u=>/^(\/_blob\/|https:\/\/)[^"'()\\\s]+$/.test(u||'');names[d.id]=x.dn;unames[d.id]=d.id;if(ok(x.pf))pics[d.id]=x.pf;if(ok(x.bg))bgs[d.id]=x.bg});if(!started){if(me&&names[me])start();else if(!document.querySelector('form#gate'))auth()}if(started&&tab!='chat')render()});
 db.collection('posts').orderBy('t','desc').limit(80).onSnapshot(s=>{posts=s.docs.map(d=>({id:d.id,...d.data()}));if(started&&(tab=='feed'||tab=='me'))render()});
 db.collection('follows').onSnapshot(s=>{follows={};s.docs.forEach(d=>follows[d.id]=d.data().ids||[]);if(started&&tab!='chat')render()});
})();
