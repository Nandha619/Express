/* Express Media — right-side explainer panel (PC only). TV: the video's script. Others: hint. */
(function(){
  var side,tm,H={
    paper:['📰','E-Paper','Today\'s E-Paper is on the left. Tap ⬇ to download the PDF and share it.'],
    books:['📚','Book Shelf','Pick a book on the left — its video plays here on the right.'],
    article:['📝','Articles','Pick an article on the left — it opens large here on the right.'],
    shopping:['🛒','Shopping','Tap an ad on the left to see its details here. Use ＋ Add to post your own ad.'],
    events:['🎪','Events','Tap an event on the left — details open here. Make and share your own poster.'],
    newscard:['🗞️','News Card','UPCOMING · விரைவில்']
  };
  function e(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function tv(){
    var c=(window.YT&&YT.get&&YT.get())||{},t=c.title||c.channel||'Express Media',s=(c.script||'').trim();
    var key=t+'|'+s;if(side._k===key)return;side._k=key;side.innerHTML='';
    var h=e('div','sd-h');var b=e('b','','📺 '+t);b.appendChild(e('small','','Script'));h.appendChild(b);
    var sh=e('button','','⤴ Share');sh.type='button';sh.onclick=function(){var x=document.getElementById('ytShare');if(x)x.click()};h.appendChild(sh);
    var body=e('div','sd-b',s||'No script for this video yet.');side.append(h,body);
  }
  function hint(v){
    var d=H[v]||H.paper;if(side._k===v)return;side._k=v;side.innerHTML='';
    var w=e('div','sd-empty');w.appendChild(e('i','',d[0]));w.appendChild(e('b','',d[1]));w.appendChild(e('div','',d[2]));side.appendChild(w);
  }
  window.PCSide={update:function(v){
    side=side||document.getElementById('side');if(!side)return;clearInterval(tm);side._k='';
    if(v==='tv'){tv();tm=setInterval(tv,1500)}else hint(v);
  }};
})();
