(function(){
  var root=document.documentElement, KEY='modslib-theme';
  function apply(t){
    root.dataset.theme=t==='dark'?'dark':'light';
    var b=document.getElementById('theme-toggle');
    if(b){var d=root.dataset.theme==='dark';b.setAttribute('aria-pressed',d);b.textContent=d?'الوضع الفاتح':'الوضع الداكن';}
  }
  function saved(){try{return localStorage.getItem(KEY)||'light'}catch(e){return 'light'}}
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r})}
  function part(id,url){
    get(url).then(function(r){return r.text()}).then(function(h){document.getElementById(id).innerHTML=h;apply(root.dataset.theme)}).catch(console.error);
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest('#theme-toggle'))return;
    var t=root.dataset.theme==='dark'?'light':'dark';
    apply(t);try{localStorage.setItem(KEY,t)}catch(x){}
  });
  window.addEventListener('storage',function(e){if(e.key===KEY)apply(saved())});
  window.addEventListener('pageshow',function(){apply(saved())});
  part('site-header','/assets/header.html');
  part('site-footer','/assets/footer.html');
  get('/assets/sidebar.json').then(function(r){return r.json()}).then(function(items){
    var ul=document.createElement('ul');
    items.forEach(function(i){
      var li=document.createElement('li'),a=document.createElement('a');
      a.href=i.link;a.textContent=i.name;li.appendChild(a);ul.appendChild(li);
    });
    document.getElementById('site-sidebar').appendChild(ul);
  }).catch(console.error);
})();
;(function(){var s=document.createElement('script');s.src='/assets/ads.js';s.async=true;document.head.appendChild(s);})();
