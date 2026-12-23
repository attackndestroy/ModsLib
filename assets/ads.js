(function(){
  'use strict';

  var POPUNDER_SRC = 'https://accountut.com/1/5dcbc48828059421881a9fb4cc6cbce5';
  var SOCIALBAR_SRC = 'https://bellnewyork.org/14/b1ba7f77f910a4b42aa63b1b0f9fe466';
  var HEADER_AD_SRC = 'https://bellnewyork.org/21/2d6b46676c10234a8731ba94f0111059';
  var HEADER_AD_ID  = 'container-2d6b46676c10234a8731ba94f0111059';
  var BANNER_KEY = '28d1f1f838ea883f1f7fc0d4733ebba6';
  var BANNER_SRC = 'https://bellnewyork.org/22/28d1f1f838ea883f1f7fc0d4733ebba6';
  var SMARTLINK_URL = 'https://asiafilm.org/4/e8c46683980a85375e353bb396c96303';

  // CSS
  var css=document.createElement('style');
  css.textContent =
    '.ad-header{max-width:760px;margin:8px auto;text-align:center;min-height:60px;padding:0 8px}'+
    '.ad-banner320{width:320px;max-width:100%;height:50px;margin:12px auto;overflow:hidden;position:relative}'+
    '.ad-banner320 iframe{position:absolute!important;top:0!important;right:0!important;width:320px!important;height:50px!important;border:0!important;transform-origin:top right!important}';
  document.head.appendChild(css);

  // 1) track.js
  (function(){
    var s=document.createElement('script');
    s.src='/assets/track.js'; s.async=true;
    s.onerror=function(){};
    document.head.appendChild(s);
  })();

  // 2) popunder — مرة واحدة بالجلسة
  (function(){
    var once=false;
    try{once=!!sessionStorage.getItem('__pu');}catch(e){}
    if(once)return;
    var s=document.createElement('script');
    s.setAttribute('data-cfasync','false'); s.src=POPUNDER_SRC;
    document.head.appendChild(s);
    try{sessionStorage.setItem('__pu','1');}catch(e){}
  })();

  // 3) socialbar
  (function(){
    var s=document.createElement('script');
    s.setAttribute('data-cfasync','false'); s.src=SOCIALBAR_SRC;
    document.head.appendChild(s);
  })();

  // 4) header ad — بعد #site-header
  function mountHeaderAd(){
    if(document.getElementById(HEADER_AD_ID))return true;
    var h=document.getElementById('site-header');
    if(!h||!h.textContent.trim())return false;
    var d=document.createElement('div');
    d.id=HEADER_AD_ID; d.className='ad-header';
    h.parentNode.insertBefore(d,h.nextSibling);
    var s=document.createElement('script');
    s.async=true; s.setAttribute('fetchpriority','high');
    s.setAttribute('data-cfasync','false'); s.src=HEADER_AD_SRC;
    document.head.appendChild(s);
    return true;
  }
  (function waitHeader(){ if(!mountHeaderAd())setTimeout(waitHeader,150); })();

  // 5) banner 320×50
  function fitBanner(el){
    var f=el.querySelector('iframe'); if(!f)return;
    var w=el.clientWidth; if(!w)return;
    if(w>=320){f.style.transform='';el.style.height='50px';return;}
    var sc=w/320;
    f.style.transform='scale('+sc+')';
    el.style.height=Math.round(50*sc)+'px';
  }
  function mountBanner(el){
    if(el.dataset.loaded)return;
    el.dataset.loaded='1';
    window.atOptions={key:BANNER_KEY,format:'iframe',height:50,width:320,params:{}};
    var s=document.createElement('script');
    s.setAttribute('data-cfasync','false'); s.src=BANNER_SRC;
    el.appendChild(s);
    new MutationObserver(function(){
      if(el.querySelector('iframe'))fitBanner(el);
    }).observe(el,{childList:true,subtree:true});
    var i=0;(function poll(){fitBanner(el);if(++i<20)setTimeout(poll,300);})();
  }
  document.querySelectorAll('.ad-banner320').forEach(mountBanner);
  new MutationObserver(function(ms){
    ms.forEach(function(m){m.addedNodes.forEach(function(nd){
      if(nd.nodeType!==1)return;
      if(nd.classList&&nd.classList.contains('ad-banner320'))mountBanner(nd);
      if(nd.querySelectorAll)nd.querySelectorAll('.ad-banner320').forEach(mountBanner);
    });});
  }).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('resize',function(){
    document.querySelectorAll('.ad-banner320').forEach(fitBanner);
  });

  // 6) smartlink على أزرار التحميل
  function attachSL(btn){
    if(btn.dataset.sl)return;
    btn.dataset.sl='1';
    btn.addEventListener('click',function(e){
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      var href=btn.getAttribute('href'); if(!href)return;
      var win=null;
      try{win=window.open(href,'_blank');}catch(x){}
      if(win){try{win.opener=null;}catch(x){}}
      else{
        var a=document.createElement('a');
        a.href=href;a.target='_blank';a.rel='noopener noreferrer';
        document.body.appendChild(a);a.click();document.body.removeChild(a);
      }
      location.href=SMARTLINK_URL;
    });
  }
  document.querySelectorAll('a.download').forEach(attachSL);
  new MutationObserver(function(ms){
    ms.forEach(function(m){m.addedNodes.forEach(function(nd){
      if(nd.nodeType!==1)return;
      if(nd.matches&&nd.matches('a.download'))attachSL(nd);
      if(nd.querySelectorAll)nd.querySelectorAll('a.download').forEach(attachSL);
    });});
  }).observe(document.body,{childList:true,subtree:true});

})();