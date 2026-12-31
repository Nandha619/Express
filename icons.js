/* Owner studios: swap the emoji in buttons / headings for one line-icon set (icons live in polish.css).
   Only UI chrome is touched — never inputs, options, post text or the video canvas. */
(function(){
'use strict';
var MAP={'📺':'tv','🗞':'paper','📰':'paper','📚':'book','📥':'inbox','⚙':'gear','🎬':'film','🏠':'home','⬆':'up','⬇':'down','📤':'share',
'🎨':'palette','🖼':'card','🏷':'tag','👁':'eye','🗑':'trash','💾':'save','🌐':'globe','📡':'radio','🗂':'folder','📝':'file','🛒':'cart','🎪':'cal',
'✏':'pen','✍':'pen','↻':'refresh','➕':'plus','＋':'plus','🎤':'mic','⚡':'zap','📅':'cal','📍':'pin','📞':'phone','🔗':'link','▶':'play','📷':'camera','✎':'pen','🔇':'mute','🔊':'volume'};
var SEL='button,summary,h1,h2,h3,h4,legend,label,a,.nav-icon,span,i,b';
var RE=new RegExp('^\\s*('+Object.keys(MAP).join('|')+')\\uFE0F?\\s*','u');
function fix(t){
  var p=t.parentElement;if(!p||!p.matches(SEL)||p.closest('[contenteditable],textarea,select,.rb-body'))return;
  var m=RE.exec(t.nodeValue);if(!m)return;
  var ic=document.createElement('i');ic.className='ic i-'+MAP[m[1]];ic.setAttribute('aria-hidden','true');
  var rest=t.nodeValue.slice(m[0].length);
  if(rest.trim())ic.className+=' ic-gap';
  p.insertBefore(ic,t);t.nodeValue=rest;
}
function walk(n){
  if(n.nodeType===3){fix(n);return}
  if(n.nodeType!==1)return;
  var w=document.createTreeWalker(n,4),a=[],x;while((x=w.nextNode()))a.push(x);a.forEach(fix);
}
function start(){
  walk(document.body);
  new MutationObserver(function(l){l.forEach(function(r){
    if(r.type==='characterData')fix(r.target);else r.addedNodes.forEach(walk)})})
  .observe(document.body,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
