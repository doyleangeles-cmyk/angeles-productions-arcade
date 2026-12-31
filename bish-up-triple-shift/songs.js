/* The Bish-up songs. Each rule has its own song, in one or two versions. Every time a rule comes round
   the next version plays, picking up where it left off, so a whole shift hears more than the intros.
   To add a version, drop the MP3 beside this file and add its name to the list.
   If a song can't load, the built-in band (jazz.js) plays instead. */
const SONGS=(()=>{
const LIST={title:['clock-in-a','clock-in-b'],run:['duck-baby-a','duck-baby-b'],hold:['hold-that-door-a'],fight:['pillow-talk-a']},VOL=.5;
const au=new Audio();au.preload='auto';au.volume=0;
const turn={},at={},bad={},blob={};let key=null,file=null,want=0,blocked=false;
const quiet=()=>K.paused||document.hidden||document.getElementById('snd').getAttribute('aria-pressed')==='false';
const keep=()=>{if(file&&au.currentTime)at[file]=au.ended?0:au.currentTime};
function start(){const p=au.play();return p?p.then(()=>{blocked=false;return true},e=>{if(e.name==='NotAllowedError')blocked=true;return false}):Promise.resolve(true)}
function load(f){keep();file=f;au.src=blob[f]||f+'.mp3';const t=at[f]||0;if(t)au.addEventListener('loadedmetadata',()=>{if(file===f)try{au.currentTime=t}catch(e){}},{once:true});au.volume=0;want=VOL}
/* Once a song has started, keep a whole copy in memory: resuming partway needs that on hosts that can't send part of a file. */
au.addEventListener('playing',()=>{document.getElementById('tap').hidden=true;const f=file;if(!f||f in blob)return;blob[f]='';fetch(f+'.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{blob[f]=URL.createObjectURL(b)}).catch(()=>{delete blob[f]})});
function next(k){const L=LIST[k].filter(f=>!bad[f]);if(!L.length)return null;const i=turn[k]=((turn[k]??-1)+1)%L.length;return L[i]}
function play(k){if(k===key&&file&&!au.paused)return Promise.resolve(true);if(k===key&&file)return start();key=k;const f=next(k);if(!f){file=null;au.pause();if(JAZZ.TUNES[k])JAZZ.play(k);return Promise.resolve(false)}JAZZ.stop();load(f);return quiet()?Promise.resolve(false):start()}
au.addEventListener('ended',()=>{at[file]=0;const f=next(key);if(f){file=null;load(f);start()}});
au.addEventListener('error',()=>{if(!file)return;bad[file]=1;const k=key;file=null;key=null;play(k)});
setInterval(()=>{if(!file)return;if(quiet()){if(!au.paused){keep();au.pause()}return}if(au.paused&&!au.ended&&!blocked)start();if(au.volume<want)au.volume=Math.min(want,au.volume+.05)},60);
return{play,LIST,get state(){return{key,file,t:+au.currentTime.toFixed(1),paused:au.paused,vol:+au.volume.toFixed(2),bad:Object.keys(bad),blocked}}};
})();
