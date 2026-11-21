/* Express Media — right-side panel (PC only).
   It is never an empty box: Mobile TV shows the video's script, links and more Shorts of the channel;
   every section shows what it is, the newest approved content (articles / ads) and shortcuts to all other sections. */
(function(){
  var side,tm,LC={};
  var INFO={
    tv:['📺','Mobile TV','The newest news Short from our YouTube channel plays on the left, again and again.'],
    paper:['📰','E-Paper','Today\'s E-Paper is on the left — swipe or tap the pages. Download the PDF and share it.'],
    books:['📚','Book Shelf','Pick a book on the left — its video plays here on the right.'],
    article:['📝','Articles','Pick an article on the left — it opens large here on the right. Anyone can write one; it goes live after approval.'],
    shopping:['🛒','Shopping','Tap an ad on the left to see its details here. Use ＋ Add to post your own ad — it goes live after approval.'],
    events:['🎪','Events','Tap a poster on the left — details open here. Make and share your own greeting poster.'],
    newscard:['🗞️','News Card','Tap the card on the left, write your news, add a photo and share it as a ready-made news card.']
  };
  var TILES=[
    ['tv','📺','Mobile TV','Latest news Short'],['paper','📰','E-Paper','Today\'s newspaper'],['books','📚','Book Shelf','Books & video reviews'],
    ['article','📝','Articles','Read & write'],['shopping','🛒','Shopping','Buy & sell nearby'],['events','🎪','Events','Poster maker'],['newscard','🗞️','News Card','Share your news']
  ];
  function e(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function has(v){try{return v!=='newscard'||VIEWS.indexOf('newscard')>=0}catch(x){return true}}
  function go(v){try{window.show(v)}catch(x){}}
  function link(label,href,cls){var a=e('a','hm-btn'+(cls?' '+cls:''),label);a.href=href;a.target='_blank';a.rel='noopener';return a}
  function sec(title){var s=e('section','hm-s');s.appendChild(e('h3','',title));return s}
  function head(icon,title,sub,share){
    var h=e('div','sd-h'),b=e('b','',icon+' '+title);b.appendChild(e('small','',sub));h.appendChild(b);
    if(share){var sh=e('button','','⤴ Share');sh.type='button';sh.onclick=function(){var x=document.getElementById('ytShare');if(x)x.click()};h.appendChild(sh)}
    return h;
  }
  function tiles(cur){
    var s=sec('Explore Express Media'),g=e('div','hm-grid');
    TILES.forEach(function(t){
      if(!has(t[0]))return;
      var b=e('button','hm-tile'+(t[0]===cur?' on':''));b.type='button';
      b.appendChild(e('i','',t[1]));var w=e('span');w.appendChild(e('b','',t[2]));w.appendChild(e('small','',t[3]));b.appendChild(w);
      b.onclick=function(){go(t[0])};g.appendChild(b);
    });
    s.appendChild(g);return s;
  }
  /* newest approved items (public data, cached for a minute) */
  function recent(kind){
    var c=LC[kind];if(c&&Date.now()-c.t<60000)return Promise.resolve(c.rows);
    if(!window.CLOUD||!CLOUD.enabled)return Promise.resolve([]);
    return CLOUD.rest('submissions_list?kind=eq.'+kind+'&status=eq.approved&order=created_at.desc&limit=4&select=id,data',{})
      .then(function(r){var rows=Array.isArray(r)?r:[];LC[kind]={t:Date.now(),rows:rows};return rows}).catch(function(){return []});
  }
  function latest(kind,title,line1,line2,none,cta){
    var s=sec(title),box=e('div','hm-list');s.appendChild(box);
    box.appendChild(e('div','hm-skel'));box.appendChild(e('div','hm-skel'));
    recent(kind).then(function(rows){
      if(!box.isConnected)return;
      box.innerHTML='';
      if(!rows.length){var n=e('div','hm-none');n.appendChild(e('p','',none));var b=e('button','hm-btn red',cta);b.type='button';b.onclick=function(){go(kind==='article'?'article':'shopping')};n.appendChild(b);box.appendChild(n);return}
      rows.forEach(function(r){
        var d=r.data||{},row=e('button','hm-row');row.type='button';
        row.appendChild(e('b','',line1(d)||'Untitled'));var l2=line2(d);if(l2)row.appendChild(e('small','',l2));
        row.onclick=function(){go(kind==='article'?'article':'shopping')};box.appendChild(row);
      });
    });
    return s;
  }
  function tv(){
    var c=(window.YT&&YT.get&&YT.get())||{},now=(window.__ytNow&&window.__ytNow())||null,items=(window.__ytItems||[]).filter(function(x){return /^[\w-]{11}$/.test(x.id||'')});
    var nm=/^UC[\w-]{22}$/.test(c.channel||'')?'':(c.channel||''),t=(now&&now.title)||c.title||nm||'Express Media',s=(c.script||'').trim();
    var key=['tv',t,s,now&&now.id,items.map(function(x){return x.id}).join(',')].join('|');
    if(side._k===key)return;side._k=key;side.innerHTML='';
    side.appendChild(head('📺',t,'Now playing on Mobile TV',true));
    var hm=e('div','hm');
    if(s){var sc=sec('Script');sc.appendChild(e('div','sd-b hm-script',s));hm.appendChild(sc)}
    else hm.appendChild(e('p','hm-lead',INFO.tv[2]));
    var ln=e('div','hm-links');
    if(now&&now.id)ln.appendChild(link('▶ Watch on YouTube','https://www.youtube.com/shorts/'+now.id,'red'));
    if(c.channelId)ln.appendChild(link('🔔 Subscribe to the channel','https://www.youtube.com/channel/'+c.channelId+'?sub_confirmation=1'));
    if(ln.firstChild)hm.appendChild(ln);
    items=items.filter(function(x){return !now||x.id!==now.id});   /* the one playing now is already on the left */
    if(items.length){
      var vs=sec('More Shorts from our channel'),row=e('div','hm-vs');
      items.slice(0,8).forEach(function(it){
        var a=e('a','hm-v');a.href='https://www.youtube.com/shorts/'+it.id;a.target='_blank';a.rel='noopener';
        var im=e('img');im.alt='';im.loading='lazy';im.src='https://i.ytimg.com/vi/'+it.id+'/mqdefault.jpg';a.appendChild(im);a.appendChild(e('span','',it.title||''));row.appendChild(a);
      });
      vs.appendChild(row);hm.appendChild(vs);
    }
    hm.appendChild(tiles('tv'));side.appendChild(hm);
  }
  function panel(v){
    if(side._k===v)return;side._k=v;side.innerHTML='';
    var d=INFO[v]||INFO.paper;
    side.appendChild(head(d[0],d[1],'Express Media 24x7'));
    var hm=e('div','hm');hm.appendChild(e('p','hm-lead',d[2]));
    if(v==='paper'){
      var ln=e('div','hm-links'),b=e('button','hm-btn red','⬇ Download today\'s PDF');b.type='button';
      b.onclick=function(){try{window.downloadPdf()}catch(x){}};ln.appendChild(b);hm.appendChild(ln);
    }
    if(v==='article')hm.appendChild(latest('article','Latest articles',function(d){return d.title},function(d){return [d.name,d.role].filter(Boolean).join(' · ')},'No articles yet — be the first to write one.','✍ Write an article'));
    if(v==='shopping')hm.appendChild(latest('shopping','Latest ads',function(d){return [d.title,d.extra].filter(Boolean).join(' — ')},function(d){return [d.name,d.summary].filter(Boolean).join(' · ')},'No ads yet — post the first one.','＋ Post an ad'));
    hm.appendChild(tiles(v));side.appendChild(hm);
  }
  window.PCSide={update:function(v){
    side=side||document.getElementById('side');if(!side)return;clearInterval(tm);side._k='';
    if(v==='tv'){tv();tm=setInterval(tv,1500)}else panel(v);
  }};
})();
