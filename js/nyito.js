/* Nyitófilm – 2026 karácsonya.
   Betöltéskor teljes képernyőn elindul a karácsonyi film: álló kijelzőn (telefon) az álló, fekvőn (gép) a fekvő változat – csak az egyik töltődik le.
   Használat bármelyik oldalunkon, a <head>-ben:  <script src="https://szamosmajor.hu/js/nyito.js"></script>
   - Egy látogatónak 12 óránként egyszer indul, nem minden kattintásnál. A data-mindig jelölővel (karacsony/ oldal) mindig elindul.
   - 2027. január 6. után magától kikapcsol.
   - Ha a link egyenesen az űrlapra visz (#erdekel, #contact…), nem indul el, hogy az érdeklődőt ne tartsa fel.
   - Próba: ?film=1 mindig elindítja, ?film=0 kikapcsolja.
   Statisztika: Vercel Web Analytics (süti nélkül). Események: film_indult, film_hang, film_25/50/75, film_vegig, film_kihagyva, film_hiba. */
(function(){
'use strict';
var VEGE=new Date('2027-01-06T23:59:59+01:00'),SZUNET=12*36e5,KULCS='nyito-karacsony-2026';
var me=document.currentScript,alap=new URL('../',me.src).href,mindig=me.hasAttribute('data-mindig');
var D=document,H=D.documentElement,q=new URLSearchParams(location.search),proba=q.get('film');

/* ── statisztika ── */
window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
/* személyes adat (név, e-mail, telefon, kód a linkben) ne kerüljön a statisztikába: csak az utm_ jelölések maradnak */
va('beforeSend',function(e){try{var u=new URL(e.url),t=[];u.searchParams.forEach(function(v,k){if(k.indexOf('utm_')!==0)t.push(k);});t.forEach(function(k){u.searchParams.delete(k);});u.hash='';e.url=u.toString();}catch(x){}return e;});
if(!D.querySelector('script[src*="/_vercel/insights/"]')){var a=D.createElement('script');a.defer=true;a.src='/_vercel/insights/script.js';D.head.appendChild(a);}
function mer(nev,adat){try{va('event',{name:nev,data:adat||{}});}catch(x){}}

/* ── induljon-e ── */
function lattaMar(){try{return Date.now()-(+localStorage.getItem(KULCS)||0)<SZUNET;}catch(x){return false;}}
if(proba==='0')return;
if(proba!=='1'){
  if(!mindig&&new Date()>VEGE)return;
  if(!mindig&&(lattaMar()||location.hash.length>1))return;
  var c=navigator.connection;
  if(!mindig&&((c&&(c.saveData||/2g/.test(c.effectiveType||'')))||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)))return;
}

/* ── megjelenés ── */
var st=D.createElement('style');
st.textContent='html.nyito-be{overflow:hidden!important;background:#0e160e}html.nyito-be>body{visibility:hidden}html.nyito-ki>body{visibility:visible}'+
'#nyito{position:fixed;inset:0;z-index:2147483000;background:#0e160e;overflow:hidden;opacity:1;transition:opacity .7s ease;cursor:auto;-webkit-tap-highlight-color:transparent;font-family:"Cormorant Garamond",Georgia,serif}'+
'#nyito.el{opacity:0;pointer-events:none}#nyito *{box-sizing:border-box}'+
'#nyito .hatter{position:absolute;inset:-6%;background-size:cover;background-position:center;filter:blur(28px) brightness(.45)}'+
'#nyito video{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block;background:#0e160e}'+
'#nyito button{cursor:pointer;font:500 19px/1 "Cormorant Garamond",Georgia,serif;letter-spacing:.02em;color:#f7f0e6;background:rgba(14,22,14,.62);border:1px solid rgba(247,240,230,.42);border-radius:999px;min-height:48px;padding:0 22px;display:inline-flex;align-items:center;gap:10px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:background .25s,border-color .25s}'+
'#nyito button:hover{background:rgba(14,22,14,.85);border-color:rgba(247,240,230,.8)}#nyito button:focus-visible{outline:2px solid #e7c98a;outline-offset:3px}'+
'#nyito svg{width:20px;height:20px;flex:none}'+
'#nyito .ki{position:absolute;z-index:2;top:calc(18px + env(safe-area-inset-top));right:calc(18px + env(safe-area-inset-right))}'+
'#nyito .hang{position:absolute;z-index:2;right:calc(18px + env(safe-area-inset-right));bottom:calc(24px + env(safe-area-inset-bottom))}'+
'#nyito .hang.hiv{animation:nyh 2.6s ease-in-out 3}@keyframes nyh{50%{box-shadow:0 0 0 7px rgba(231,201,138,.20)}}'+
'#nyito .sav{position:absolute;z-index:2;left:0;right:0;bottom:0;height:3px;background:rgba(247,240,230,.14)}#nyito .sav i{display:block;height:100%;width:0;background:#e7c98a}'+
'@media(prefers-reduced-motion:reduce){#nyito,#nyito *{animation:none!important;transition:none!important}}';
D.head.appendChild(st);H.classList.add('nyito-be');

var N=D.createElement('div');N.id='nyito';N.setAttribute('role','dialog');N.setAttribute('aria-modal','true');N.setAttribute('aria-label','Karácsonyi film');
var IK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
    NEMA=IK+'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span>Hanggal nézem</span>',
    SZOL=IK+'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/></svg><span>Hang ki</span>';
N.innerHTML='<div class="hatter"></div><video muted playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>'+
'<button type="button" class="ki"><span>Kihagyom</span>'+IK+'<path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" class="hang hiv">'+NEMA+'</button><div class="sav"><i></i></div>';
H.appendChild(N);
var V=N.querySelector('video'),kiB=N.querySelector('.ki'),haB=N.querySelector('.hang'),sav=N.querySelector('.sav i'),hat=N.querySelector('.hatter');
V.muted=true;V.defaultMuted=true;
var nezet='',vege=false,elindult=false,jel={},zart=0;
function melyik(){return innerHeight>innerWidth?'allo':'fekvo';}
function forras(){
  var uj=melyik();if(uj===nezet)return;
  var t=V.currentTime||0,megy=elindult;nezet=uj;
  var u=alap+'video/karacsony-2026-'+uj;V.poster=u+'.jpg';hat.style.backgroundImage='url("'+u+'.jpg")';V.src=u+'.mp4';
  if(megy){V.addEventListener('loadedmetadata',function f(){V.removeEventListener('loadedmetadata',f);V.currentTime=t;});indit();}
}
/* kitölti a képernyőt, de oldalanként legfeljebb 5%-ot vág le, hogy a feliratok sose lógjanak ki */
function meret(){
  var w=nezet==='allo'?1080:1920,h=nezet==='allo'?1920:1080,b=Math.min(innerWidth/w,innerHeight/h),t=Math.max(innerWidth/w,innerHeight/h),s=Math.min(t,b/.9);
  V.style.width=Math.ceil(w*s)+'px';V.style.height=Math.ceil(h*s)+'px';
}
function indit(){var p=V.play();if(p&&p.catch)p.catch(function(){if(!V.muted){V.muted=true;hangKep();var r=V.play();if(r&&r.catch)r.catch(function(){});}});}
function hangKep(){haB.innerHTML=V.muted?NEMA:SZOL;haB.setAttribute('aria-pressed',String(!V.muted));}
function mp(){return Math.round(V.currentTime||0);}
function zar(ok){
  if(vege)return;vege=true;
  try{localStorage.setItem(KULCS,String(Date.now()));}catch(x){}
  if(ok==='vegig')mer('film_vegig',{nezet:nezet,hang:V.muted?'nem':'igen'});
  else if(ok==='kihagyva')mer('film_kihagyva',{nezet:nezet,masodperc:mp()});
  else mer('film_hiba',{nezet:nezet,ok:ok});
  H.classList.add('nyito-ki');N.classList.add('el');clearInterval(zart);
  var v0=V.volume,n=0,l=setInterval(function(){n++;try{V.volume=Math.max(0,v0*(1-n/12));}catch(x){}if(n>=12)clearInterval(l);},50);
  if(D.body)D.body.inert=false;
  setTimeout(function(){V.pause();V.removeAttribute('src');V.load();N.remove();H.classList.remove('nyito-be','nyito-ki');D.removeEventListener('keydown',gomb,true);removeEventListener('resize',at);
    window.dispatchEvent(new CustomEvent('nyito:vege',{detail:ok}));},720);
}
function gomb(e){if(e.key==='Escape'){e.preventDefault();zar('kihagyva');}else if(e.key==='Tab'){var x=[kiB,haB],i=x.indexOf(D.activeElement);e.preventDefault();x[(i+1)%2].focus();}}
function at(){forras();meret();}
kiB.addEventListener('click',function(){zar('kihagyva');});
haB.addEventListener('click',function(){
  haB.classList.remove('hiv');V.muted=!V.muted;hangKep();
  if(!V.muted){V.volume=1;if(!jel.hang){jel.hang=1;mer('film_hang',{nezet:nezet,masodperc:mp()});if(V.currentTime<9)V.currentTime=0;}indit();}
});
V.addEventListener('playing',function(){if(!elindult){elindult=true;mer('film_indult',{nezet:nezet});}});
V.addEventListener('timeupdate',function(){
  var p=V.duration?V.currentTime/V.duration:0;sav.style.width=(p*100)+'%';
  [25,50,75].forEach(function(s){if(p*100>=s&&!jel[s]){jel[s]=1;mer('film_'+s,{nezet:nezet});}});
});
V.addEventListener('ended',function(){zar('vegig');});
V.addEventListener('error',function(){if(!vege&&V.getAttribute('src'))zar('betoltes');});
D.addEventListener('keydown',gomb,true);addEventListener('resize',at);
/* ha lassú a net: 8 másodpercig várunk az indulásra, 10-et egy megakadásnál, aztán jön az oldal; a filmoldalon (data-mindig), ahová kifejezetten a filmért jönnek, 20-20 másodpercig */
var varInd=mindig?20:8,varMeg=mindig?20:10;
var utolso=0,all=0;zart=setInterval(function(){
  if(D.hidden)return;
  if(elindult&&V.paused&&!V.ended)indit();
  if(V.currentTime===utolso){if(++all>=(elindult?varMeg:varInd))zar('lassu');}else{all=0;utolso=V.currentTime;}
},1000);
D.addEventListener('visibilitychange',function(){if(vege)return;if(D.hidden)V.pause();else indit();});
at();indit();
function torzs(){if(D.body&&!vege)D.body.inert=true;}
torzs();D.addEventListener('DOMContentLoaded',torzs);
})();
