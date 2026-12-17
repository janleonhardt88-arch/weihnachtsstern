'use strict';
(async () => {
 const el = id => document.getElementById(id);
 const video = el('video');
 const confirmAfterMs = 8000;
 let key, info, objectURL, active;
 const base = new URL('./', location.href);
 const fragment = location.hash.slice(1);
 const failure = text => { el('message').textContent = text; };
 if (window.self !== window.top || !/^[\w-]{43}$/.test(fragment)) {
   failure('Dieser Film ist ein persönliches Geschenk. Bitte scanne den QR-Code auf deiner Karte, um ihn zu öffnen.');
   return;
 }
 if (!window.crypto?.subtle) {
   failure('Bitte öffne den Link in einem aktuellen Browser wie Safari oder Chrome.');
   return;
 }
 async function openPart(name,label,signal) {
   const response = await fetch(new URL(name,base), {credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal,cache:name==='gruss.bin'?'no-cache':'default'});
   if (!response.ok) throw new Error('Download');
   const bytes = new Uint8Array(await response.arrayBuffer());
   return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),additionalData:new TextEncoder().encode(label)},key,bytes.subarray(12));
 }
 function offerRetry(action) {
   el('retry').onclick=action;
   el('retry').hidden=false;
   el('retry').focus();
 }
 async function greeting() {
   el('retry').hidden=true;
   el('message').textContent='Einen kleinen Moment …';
   try {
     const raw = Uint8Array.from(atob(fragment.replace(/-/g,'+').replace(/_/g,'/')+'='),ch=>ch.charCodeAt(0));
     key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
     raw.fill(0);
     info = JSON.parse(new TextDecoder().decode(await openPart('gruss.bin','gruss/1')));
     if (!info.parts.length || !info.parts.every(p=>/^[0-9a-f]{32}\.bin$/.test(p))) throw new Error('Format');
   } catch(e) {
     if(e.name==='OperationError') return failure('Dieser Schlüssel passt nicht. Bitte scanne die Karte erneut.');
     failure('Der Gruß konnte nicht geladen werden. Bitte prüfe deine Verbindung.');
     offerRetry(greeting);
     return;
   }
   // Auch der bereits verschlüsselte Gruß ohne eigenes opening bleibt gültig.
   el('opening').textContent=info.opening || 'Ich habe euch ein paar Erinnerungen zu Weihnachten eingepackt.';
   el('message').textContent=info.notice;
   el('wish').textContent=info.closing;
   el('signature').textContent=info.signature;
   for (const id of ['opening','wish','signature','actions']) el(id).hidden=false;
 }
 function loading(on) {
   el('waiting').hidden=!on;
   el('actions').hidden=on;
 }
 function showFilm(){
   document.body.classList.add('playing');
   el('screen').hidden=false;
   for(const id of ['welcome','actions','waiting','tap','error']) el(id).hidden=true;
   video.play().catch(()=>{if(!el('screen').hidden && video.paused)el('tap').hidden=false;});
 }
 function back(){
   video.pause();
   document.body.classList.remove('playing');
   el('screen').hidden=true;
   el('welcome').hidden=false;
   el('startLabel').textContent=video.ended?'Noch einmal ansehen':'Film fortsetzen';
   loading(false);
   el('start').focus({preventScroll:true});
 }
 function progress(n){
   const percent = Math.floor(n*100/info.bytes);
   el('progress').value=percent;
   el('progressText').textContent='Film wird geladen … '+percent+' %';
 }
 async function start() {
   if (active) return;
   if (objectURL) {
     if (video.ended) video.currentTime=0;
     showFilm();return;
   }
   const ctl = new AbortController();
   const started=performance.now();
   active=ctl;
   el('retry').hidden=true;
   el('error').hidden=true;
   loading(true);progress(0);
   let count=0,next=0;
   const pieces=[];
   async function load(){
     while(next<info.parts.length && !ctl.signal.aborted){
       const i=next++;
       const data=await openPart(info.parts[i],'film/'+info.id+'/'+i,ctl.signal);
       if(ctl.signal.aborted)return;
       pieces[i]=new Blob([data]);
       count+=data.byteLength;progress(count);
     }
   }
   try{
     await Promise.all([load(),load()]);
     if (ctl.signal.aborted)return;
     if (count!==info.bytes)throw new Error('Incomplete');
     objectURL=URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}));
     video.src=objectURL;
     el('download').href=objectURL;
     if(performance.now()-started>=confirmAfterMs || document.hidden){
       loading(false);
       el('startLabel').textContent='Film starten';
       el('start').focus();
     }else showFilm();
   }catch(e){
     if(ctl.signal.aborted)return;
     ctl.abort();
     el('waiting').hidden=true;
     el('error').textContent='Der Film konnte nicht vollständig geladen werden. Bitte prüfe deine Verbindung.';
     el('error').hidden=false;
     offerRetry(start);
   }finally{
     if(active===ctl)active=null;
   }
 }
 el('start').onclick=start;
 el('cancel').onclick=()=>{active?.abort();active=null;loading(false);};
 el('back').onclick=back;
 video.onplay=()=>{el('tap').hidden=true;};
 video.onerror=()=>{el('tap').textContent='Dein Browser kann den Film nicht abspielen. Über „Film speichern“ kannst du ihn herunterladen.';el('tap').hidden=false;};
 window.addEventListener('hashchange',()=>location.reload());
 await greeting();
})();
