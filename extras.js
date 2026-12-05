/* extras.js - load AFTER the main script in index.html */
(function(){
var $=function(i){return document.getElementById(i)};
function rd(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- styles ---------- */
var st=document.createElement("style");
st.textContent=
".vp{position:fixed;left:5vw;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:6;display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.06);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);animation:card .45s ease}"+
".vp[hidden]{display:none}"+
".vp button{width:34px;height:34px;padding:0;display:grid;place-items:center;border-radius:10px}"+
".vp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"+
".vp .w{transition:opacity .2s,transform .2s;transform-origin:left center}.vp .x{opacity:0;transition:opacity .2s}"+
".vp.m .w{opacity:0;transform:scale(.6)}.vp.m .x{opacity:1}"+
".vp input{-webkit-appearance:none;appearance:none;width:110px;height:4px;border-radius:2px;outline:none;cursor:pointer;background:linear-gradient(90deg,var(--ink) var(--v,40%),var(--line) var(--v,40%))}"+
".vp input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:var(--ink);border:0;transition:transform .15s}"+
".vp input::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--ink);border:0}"+
".vp input:hover::-webkit-slider-thumb,.vp input:active::-webkit-slider-thumb{transform:scale(1.35)}"+
".eq{display:flex;align-items:flex-end;gap:2px;height:14px}.eq i{width:3px;height:3px;border-radius:2px;background:var(--dim);transition:height .3s}"+
".vp.on .eq i{animation:eq .9s ease-in-out infinite}.vp.on.m .eq i{animation-play-state:paused}"+
".eq i:nth-child(2){animation-delay:.2s!important}.eq i:nth-child(3){animation-delay:.4s!important}"+
"@keyframes eq{0%,100%{height:3px}50%{height:14px}}"+
".nud{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--faint);font-size:12px}"+
".nud .fx{padding:2px 9px;font-size:13px}.np.nolyr .nud{display:none}"+
".lyr div{transition:opacity .3s,color .3s}"+
"@media(max-width:820px){.vp{left:50%;transform:translateX(-50%);animation:none}}"+
"@media(prefers-reduced-motion:reduce){.eq i{animation:none!important}}";
document.head.appendChild(st);

/* ---------- player UI ---------- */
var vp=document.createElement("div");vp.className="vp";vp.id="vp";vp.hidden=true;
vp.innerHTML='<button class="fx tx" id="vmute" type="button" aria-label="mute"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg></button><input id="vol" type="range" min="0" max="100" step="1" aria-label="volume"><span class="eq"><i></i><i></i><i></i></span>';
document.body.appendChild(vp);

var au=new Audio(),vol=parseFloat(rd("vol","0.4")),muted=rd("muted","0")==="1";
au.loop=true;au.preload="auto";
if(isNaN(vol))vol=.4;
function paint(){
  au.volume=muted?0:vol;
  vp.classList.toggle("m",muted||vol===0);
  $("vol").value=Math.round(vol*100);$("vol").style.setProperty("--v",Math.round(vol*100)+"%");
  $("vmute").setAttribute("aria-label",muted?"unmute":"mute");
}
$("vol").addEventListener("input",function(){vol=this.value/100;if(vol>0)muted=false;wr("vol",vol);wr("muted",muted?"1":"0");paint()});
$("vmute").addEventListener("click",function(){muted=!muted;wr("muted",muted?"1":"0");paint()});
paint();

/* ---------- audio: 30s iTunes preview clip looped (full tracks can't be streamed legally) ---------- */
var unlocked=false,cur=null,tok=0,fade,URLS={};
function norm(t){return (t||"").toLowerCase().replace(/[\(\[].*?[\)\]]/g,"").replace(/[^a-z0-9]+/g," ").trim()}
function findPreview(s){
  var key=s.track_id;
  if(URLS[key]!==undefined)return Promise.resolve(URLS[key]);
  var a1=s.artist.split(";")[0].trim(),t=norm(cleanTitle(s.song)||s.song),a=norm(a1);
  return fetch("https://itunes.apple.com/search?media=music&entity=song&limit=10&term="+encodeURIComponent((cleanTitle(s.song)||s.song)+" "+a1))
    .then(function(r){return r.json()})
    .then(function(j){
      var best=null,r=j.results||[],i,x;
      for(i=0;i<r.length;i++){x=r[i];if(x.previewUrl&&norm(x.trackName)===t&&norm(x.artistName).indexOf(a)>-1){best=x;break}}
      if(!best)for(i=0;i<r.length;i++){x=r[i];if(x.previewUrl&&norm(x.trackName).indexOf(t)>-1&&norm(x.artistName).indexOf(a)>-1){best=x;break}}
      return URLS[key]=best?best.previewUrl:null;
    }).catch(function(){return null});
}
function fadeTo(to,ms,done){
  clearInterval(fade);var from=au.volume,t0=Date.now();
  fade=setInterval(function(){
    var k=Math.min(1,(Date.now()-t0)/ms);au.volume=Math.max(0,Math.min(1,from+(to-from)*k));
    if(k>=1){clearInterval(fade);if(done)done()}
  },30);
}
function stop(){cur=null;tok++;fadeTo(0,400,function(){au.pause();vp.classList.remove("on")})}
function play(s){
  if(!s){if(cur)stop();vp.hidden=true;return}
  vp.hidden=false;
  if(cur===s.track_id)return;
  cur=s.track_id;var my=++tok;
  findPreview(s).then(function(u){
    if(my!==tok||!unlocked)return;
    if(!u){fadeTo(0,300,function(){au.pause();vp.classList.remove("on")});return}
    fadeTo(0,250,function(){
      au.src=u;au.currentTime=0;
      var p=au.play();
      if(p&&p.then)p.then(function(){if(my!==tok)return;vp.classList.add("on");fadeTo(muted?0:vol,900)}).catch(function(){});
    });
  });
}
var pend=null,_set=window.setSpotify;
window.setSpotify=function(s){_set(s);pend=s;if(unlocked)play(s);else vp.hidden=!s};
function unlock(){if(unlocked)return;unlocked=true;if(pend){cur=null;play(pend)}}
$("splash").addEventListener("click",unlock);
$("splash").addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" ")unlock()});
document.addEventListener("pointerdown",unlock,{once:true});
document.addEventListener("visibilitychange",function(){if(!document.hidden&&unlocked&&cur&&au.paused&&!vp.hidden){var p=au.play();if(p&&p.catch)p.catch(function(){})}});

/* ---------- stale-update guard + clock calibration ----------
   Lanyard's REST poll can return an OLD song after the websocket already showed the new one,
   which made the card jump to "end of song". Old/ended data is now ignored, and your device
   clock offset vs Discord is measured on each song change and applied to the timestamps. */
var skew=parseInt(rd("skew","0"),10)||0,_apply=window.apply;
function shift(t){if(t&&!t._k){t.start+=skew;if(t.end)t.end+=skew;t._k=1}}
window.apply=function(d){
  var x=spotifyOf(d),now=Date.now();
  if(x){
    var raw=x.timestamps.start;
    if(sp&&sp.track_id!==x.track_id){
      if(raw+skew<sp.timestamps.start)return;
      var age=now-raw;
      if(Math.abs(age)<120000){skew=age-600;wr("skew",skew)}
    }
    shift(d.spotify&&d.spotify.timestamps);
    (d.activities||[]).forEach(function(a){if(a.type===2)shift(a.timestamps)});
    shift(x.timestamps);
    if(x.timestamps.end&&x.timestamps.end<now-1500){
      if(sp)return;
      d.spotify=null;
      d.activities=(d.activities||[]).filter(function(a){return a.type!==2});
    }
  }
  _apply(d);
};

/* ---------- lyrics: stricter, multi-step lookup so it finds the right synced version ---------- */
window.getLyrics=function(s){
  var key=s.track_id;
  if(LYRIC_CACHE[key]){lines=LYRIC_CACHE[key];lastKey="";return}
  if(!CONFIG.spotify.lyrics){LYRIC_CACHE[key]=[];return}
  var a1=s.artist.split(";")[0].trim(),dur=Math.round((s.timestamps.end-s.timestamps.start)/1000),
      ct=cleanTitle(s.song)||s.song,E=encodeURIComponent,b="https://lrclib.net/api/";
  var failed=false,retried=false;
  function done(l,keep){if(!keep)LYRIC_CACHE[key]=l;if(sp&&sp.track_id===key){lines=l;lastKey=""}}
  function syn(j){return j&&j.syncedLyrics?j:null}
  var tries=[
    function(){return getJSON(b+"get?track_name="+E(s.song)+"&artist_name="+E(a1)+"&album_name="+E(s.album||"")+"&duration="+dur).then(syn)},
    function(){return getJSON(b+"get?track_name="+E(ct)+"&artist_name="+E(a1)+"&duration="+dur).then(syn)},
    function(){return getJSON(b+"search?track_name="+E(ct)+"&artist_name="+E(a1)).then(function(l){return pickSynced(l,dur)})},
    function(){return getJSON(b+"search?q="+E(ct+" "+a1)).then(function(l){return pickSynced(l,dur)})}
  ];
  (function next(i){
    if(i>=tries.length){
      if(failed&&!retried){retried=true;done([],true);return setTimeout(function(){if(sp&&sp.track_id===key)next(0)},4000)}
      return done([]);
    }
    tries[i]().then(function(j){j?done(parseLrc(j.syncedLyrics)):next(i+1)},function(){failed=true;next(i+1)});
  })(0);
};

/* lyric timing nudge (saved), for any clock drift between your device and Discord */
CONFIG.spotify.lyricsOffset=parseInt(rd("lofs",CONFIG.spotify.lyricsOffset||0),10)||0;
var nud=document.createElement("div");nud.className="nud";
nud.innerHTML='<button class="fx tx" type="button" id="lm" aria-label="lyrics earlier">&minus;</button><span id="lv"></span><button class="fx tx" type="button" id="lp" aria-label="lyrics later">+</button>';
$("np").appendChild(nud);
function lv(){var o=CONFIG.spotify.lyricsOffset;$("lv").textContent="lyrics sync "+(o>=0?"+":"")+(o/1000).toFixed(2)+"s"}
function bump(d){CONFIG.spotify.lyricsOffset+=d;wr("lofs",CONFIG.spotify.lyricsOffset);lastKey="";lv()}
$("lm").addEventListener("click",function(){bump(-250)});
$("lp").addEventListener("click",function(){bump(250)});
lv();

/* ---------- shared view counter (counts once per browser session) ---------- */
(function(){
  var el=$("views"),c=rd("viewsCache",null),counted=false;
  function show(n){el.textContent=Number(n).toLocaleString("en-GB")+(Number(n)===1?" view":" views")}
  if(c)show(c);else el.textContent="";
  try{counted=sessionStorage.getItem("counted")==="1"}catch(e){}
  fetch("https://abacus.jasoncameron.dev/"+(counted?"get":"hit")+"/kamz-about-calipack/views")
    .then(function(r){return r.json()})
    .then(function(j){
      if(j&&typeof j.value==="number"){show(j.value);wr("viewsCache",j.value);try{sessionStorage.setItem("counted","1")}catch(e){}}
    }).catch(function(){});
})();
})();
