(function(){
  var box=document.getElementById('mod');
  var m=location.pathname.match(/\/(\d{4})\/(\d+)(?:\.html)?\/?$/);
  var year=m&&+m[1], n=m&&+m[2];
  function el(tag,props){return Object.assign(document.createElement(tag),props)}
  function missing(msg){
    box.replaceChildren(el('h1',{textContent:msg}),el('a',{className:'btn',href:'/index.html',textContent:'العودة إلى الرئيسية'}));
    document.title=msg+' - ModsLib';
  }
  if(!m)return missing('غير موجود');
  fetch('/data/'+year+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(list){
    var mod=list.find(function(x){return Number(x.n)===n});
    if(!mod)return missing('غير موجود');
    document.title=mod.t+' - ModsLib';
    var img=el('img',{className:'thumb',alt:mod.t,width:533,height:300});
    img.onerror=function(){img.onerror=null;img.src='/image/0.png'};
    img.src=mod.p||'/image/0.png';
    box.replaceChildren(img,el('div',{className:'ad-banner320'}),el('h1',{textContent:mod.t}));
    if(mod.d)box.appendChild(el('p',{className:'desc',textContent:mod.d}));
    if(mod.l)box.appendChild(el('a',{
      className:'btn primary download',
      href:'/download.html?l='+n+'&y='+year,
      target:'_blank',
      rel:'noopener noreferrer',
      textContent:'تحميل المود'
    }));
  }).catch(function(){missing('تعذّر تحميل البيانات')});
})();